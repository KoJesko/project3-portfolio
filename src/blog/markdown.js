/* =============================================================================
   markdown.js — tiny, dependency-free Markdown -> HTML renderer.
   No CDN, no eval; HTML is escaped before transformation so it is safe to
   render under a strict Content-Security-Policy. Ported as an ES module from
   the Intentioned.tech blog (assets/js/markdown.js); keep the two in step.

   Supports: headings, bold, italic, inline code, links, images, fenced &
   indented code blocks, ordered/unordered lists, blockquotes, horizontal
   rules, simple GFM tables, and paragraphs.
   ========================================================================== */
// Private-use-area sentinels used to shield inline code spans from the other
// inline transforms. They never appear in real prose, so there is no risk of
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

function inline(text) {
  // Protect inline code spans first.
  const codes = [];
  text = text.replace(/`([^`]+)`/g, function (_, c) {
    codes.push('<code>' + c + '</code>');
    return SENT_L + (codes.length - 1) + SENT_R;
  });

  // Images: ![alt](url)
  text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
    function (_, alt, url, title) {
      const t = title ? ' title="' + title + '"' : '';
      return '<img src="' + safeUrl(url) + '" alt="' + alt + '"' + t + ' loading="lazy">';
    });

  // Links: [text](url)
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
    function (_, label, url, title) {
      const t = title ? ' title="' + title + '"' : '';
      const ext = /^https?:/i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
      return '<a href="' + safeUrl(url) + '"' + t + ext + '>' + label + '</a>';
    });

  // Bold, italic, strikethrough.
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  text = text.replace(/(^|[^_])_([^_\n]+)_/g, '$1<em>$2</em>');
  text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  // Restore code spans.
  text = text.replace(RESTORE_RE, function (_, i) { return codes[+i]; });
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
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function splitRow(line) {
  return line.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(c => c.trim());
}
