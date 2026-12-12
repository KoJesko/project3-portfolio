/* =============================================================================
   markdown.js — tiny, dependency-free Markdown -> HTML renderer.
   No CDN, no eval; HTML is escaped before transformation so it is safe to
   render under a strict Content-Security-Policy. Ported as an ES module from
   the Intentioned.tech blog (assets/js/markdown.js); keep the two in step.

   Supports: headings, bold, italic, inline code, links, images, fenced &
   indented code blocks, ordered/unordered lists, blockquotes, horizontal
   rules, simple GFM tables, and paragraphs.
   ========================================================================== */
// Private-use-area sentinels that stand in for generated HTML (code spans,
// images, links) while the other inline transforms run. They never appear in real prose, so there is no risk of
// colliding with ordinary text (e.g. a bare number like "in 5 minutes").
var SENT_L = '\uE000';
var SENT_R = '\uE001';
var RESTORE_RE = new RegExp(SENT_L + '(\\d+)' + SENT_R, 'g');

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Allow only http/https/mailto/relative links to avoid javascript: URLs.
function safeUrl(url) {
  const u = (url || '').trim();
  if (/^(https?:|mailto:|\/|#|\.\/|\.\.\/)/i.test(u)) return u;
  if (/^[\w.\-]+\.[a-z]{2,}(\/|$)/i.test(u)) return u; // bare domain
  return '#';
}

function emphasis(text) {
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  text = text.replace(/(^|[^_])_([^_\n]+)_/g, '$1<em>$2</em>');
  text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  return text;
}

function inline(text) {
  // Every piece of HTML this function generates is swapped for a placeholder
  // as soon as it's made, so no later regex pass can run over it. Without this,
  // the link pass could match a "[" inside an image's alt text and splice an
  // <a href="..."> into the <img> tag, letting the URL become attributes such
  // as onerror=. Placeholders are restored, innermost last, at the very end.
  const tokens = [];
  const stash = (html) => {
    tokens.push(html);
    return SENT_L + (tokens.length - 1) + SENT_R;
  };

  // Inline code spans: their contents get no other formatting.
  text = text.replace(/`([^`]+)`/g, function (_, c) {
    return stash('<code>' + c + '</code>');
  });

  // Images: ![alt](url "title"). Alt, URL and title end up inside attributes,
  // so they must not contain a placeholder: restoring one there would splice
  // generated markup (with its quotes) into the attribute. The character
  // classes below exclude the sentinels, so such input stays plain text.
  text = text.replace(/!\[([^\]\uE000\uE001]*)\]\(([^)\s\uE000\uE001]+)(?:\s+"([^"\uE000\uE001]*)")?\)/g,
    function (_, alt, url, title) {
      const t = title ? ' title="' + title + '"' : '';
      return stash('<img src="' + safeUrl(url) + '" alt="' + alt + '"' + t + ' loading="lazy">');
    });

  // Links: [text](url "title"). The label may hold image/code placeholders,
  // which is how [![badge](img)](link) works; it is emphasised before stashing.
  // The URL and title exclude sentinels for the same reason as images.
  text = text.replace(/\[([^\]]+)\]\(([^)\s\uE000\uE001]+)(?:\s+"([^"\uE000\uE001]*)")?\)/g,
    function (_, label, url, title) {
      const t = title ? ' title="' + title + '"' : '';
      const ext = /^https?:/i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
      return stash('<a href="' + safeUrl(url) + '"' + t + ext + '>' + emphasis(label) + '</a>');
    });

  text = emphasis(text);

  // Restore placeholders. A link token can contain an image or code token, so
  // repeat until none are left; each token only refers to earlier ones, so
  // this always terminates.
  let prev;
  do {
    prev = text;
    text = text.replace(RESTORE_RE, function (_, i) { return tokens[+i]; });
  } while (text !== prev);
  return text;
}

export function mdToHtml(md) {
  if (!md) return '';
  // Strip the sentinel characters from the input before anything else. They
  // are private-use codepoints so they never occur in real prose, but a post
  // containing them could otherwise forge a code-span placeholder and make
  // the restore pass splice in an unrelated span (or `undefined`).
  const src = escapeHtml(md.replace(/\r\n/g, '\n').replace(/[\uE000\uE001]/g, ''));
  const lines = src.split('\n');
  const out = [];
  let i = 0;

  function flushParagraph(buf) {
    if (buf.length) out.push('<p>' + inline(buf.join(' ')) + '</p>');
    buf.length = 0;
  }

  let para = [];
  while (i < lines.length) {
    let line = lines[i];

    // Fenced code block ``` or ~~~
    const fence = line.match(/^\s*(```|~~~)(.*)$/);
    if (fence) {
      flushParagraph(para);
      const marker = fence[1];
      const code = [];
      i++;
      while (i < lines.length && !lines[i].match(new RegExp('^\\s*' + marker))) {
        code.push(lines[i]); i++;
      }
      i++; // consume closing fence
      out.push('<pre><code>' + code.join('\n') + '</code></pre>');
      continue;
    }

    // Horizontal rule
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      flushParagraph(para); out.push('<hr>'); i++; continue;
    }

    // Headings
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      flushParagraph(para);
      const level = h[1].length;
      out.push('<h' + level + '>' + inline(h[2].trim()) + '</h' + level + '>');
      i++; continue;
    }

    // Blockquote (consume consecutive > lines)
    if (/^\s*&gt;\s?/.test(line)) {
      flushParagraph(para);
      const quote = [];
      while (i < lines.length && /^\s*&gt;\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^\s*&gt;\s?/, '')); i++;
      }
      out.push('<blockquote>' + mdToHtml(unescapeForNested(quote.join('\n'))) + '</blockquote>');
      continue;
    }

    // Tables (GFM): header | header  /  --- | ---
    if (/\|/.test(line) && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
      flushParagraph(para);
      const header = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /\|/.test(lines[i]) && lines[i].trim() !== '') {
        rows.push(splitRow(lines[i])); i++;
      }
      let t = '<table><thead><tr>' + header.map(c => '<th>' + inline(c) + '</th>').join('') + '</tr></thead><tbody>';
      t += rows.map(r => '<tr>' + r.map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('');
      t += '</tbody></table>';
      out.push(t);
      continue;
    }

    // Lists (unordered or ordered)
    if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
      flushParagraph(para);
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items = [];
      while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, '')); i++;
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push('<' + tag + '>' + items.map(it => '<li>' + inline(it) + '</li>').join('') + '</' + tag + '>');
      continue;
    }

    // Blank line ends a paragraph
    if (/^\s*$/.test(line)) { flushParagraph(para); i++; continue; }

    // Default: accumulate paragraph text
    para.push(line.trim());
    i++;
  }
  flushParagraph(para);
  return out.join('\n');
}

// Blockquote contents were already escaped once; un-escape so the nested
// render doesn't double-escape entities.
function unescapeForNested(s) {
  // &amp; goes last: decoding it first would turn an escaped "&amp;lt;"
  // (the author literally typed "&lt;") into "<" on the next step.
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function splitRow(line) {
  return line.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(c => c.trim());
}
