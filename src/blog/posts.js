/* =============================================================================
   posts.js — the Intentioned.tech blog format, shared by the listing, article
   and admin views (and the RSS feed generator in vite.config.js).

   An article is two things under public/posts/:
     1. <slug>.md     — YAML-ish front-matter + Markdown body
     2. index.json    — the manifest the listing reads (one entry per post)
   ========================================================================== */

export const POSTS_URL = '/posts';
export const MANIFEST_URL = `${POSTS_URL}/index.json`;

const FRONT_MATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/**
 * Posts copied from the Intentioned blog link to each other as
 * /post.html?slug=<slug> (Cloudflare Pages may first strip that to /post).
 * Returns the matching /blog path for such a URL, or null for anything else.
 */
export function legacyPostRedirect(path, search) {
  if (path !== '/post.html' && path !== '/post') return null;
  const slug = new URLSearchParams(search).get('slug');
  return slug ? `/blog/${encodeURIComponent(slug)}` : '/blog';
}

/** Accepts either a bare array or `{ posts: [...] }`, like the Intentioned blog. */
export function manifestPosts(data) {
  return Array.isArray(data) ? data : (data && data.posts) || [];
}

/** Published posts only: drafts never appear publicly. */
export function publishedPosts(data) {
  return manifestPosts(data).filter((p) => p && p.slug && !p.draft);
}

export async function fetchManifest() {
  const res = await fetch(MANIFEST_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Could not load posts manifest (${res.status})`);
  return res.json();
}

export async function fetchPostMarkdown(slug) {
  const res = await fetch(`${POSTS_URL}/${encodeURIComponent(slug)}.md`, { cache: 'no-cache' });
  if (!res.ok) throw new Error('Article content is missing.');
  return res.text();
}

/**
 * Pinned posts always lead; within each group, sort by date in the chosen
 * direction, breaking ties by title for a stable order.
 */
export function sortPosts(posts, dir = 'newest') {
  const mul = dir === 'oldest' ? 1 : -1;
  return posts.slice().sort((a, b) => {
    const pin = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
    if (pin) return pin;
    const d = (a.date || '').localeCompare(b.date || '');
    if (d) return d * mul;
    return (a.title || '').localeCompare(b.title || '');
  });
}

/** Splits a post file into its front-matter fields and Markdown body. */
export function parsePost(md) {
  const meta = {};
  const match = (md || '').match(FRONT_MATTER_RE);
  if (!match) return { meta, body: md || '' };
  match[1].split(/\r?\n/).forEach((line) => {
    const m = line.match(/^(\w+):\s*(.*)$/);
    if (!m) return;
    let value = m[2].trim();
    try { value = JSON.parse(value); } catch { /* bare strings and dates stay strings */ }
    meta[m[1]] = value;
  });
  return { meta, body: md.slice(match[0].length) };
}

/** Reduces Markdown to lowercase plain text for full-text search. */
export function plainText(md) {
  return parsePost(md).body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/** True when the query (already lowercased) hits the metadata or the body text. */
export function postMatches(post, query, bodyText) {
  if (!query) return true;
  const hay = [post.title, post.description, (post.tags || []).join(' '), post.author]
    .filter(Boolean).join(' ').toLowerCase();
  return hay.includes(query) || Boolean(bodyText && bodyText.includes(query));
}

export function hasTag(post, tag) {
  return (post.tags || []).some((t) => t.toLowerCase() === tag.toLowerCase());
}

export function readingTime(body) {
  const words = (body || '').trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}

export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function slugify(s) {
  return (s || '').toLowerCase().trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Serializes a post back to the Intentioned front-matter format. */
export function buildMarkdown(meta, body) {
  const fm = [
    '---',
    `title: ${JSON.stringify(meta.title)}`,
    `date: ${meta.date}`,
    `author: ${JSON.stringify(meta.author)}`,
    `description: ${JSON.stringify(meta.description)}`,
    `tags: [${meta.tags.map((t) => JSON.stringify(t)).join(', ')}]`,
    meta.cover ? `cover: ${JSON.stringify(meta.cover)}` : null,
    `pinned: ${meta.pinned ? 'true' : 'false'}`,
    `draft: ${meta.draft ? 'true' : 'false'}`,
    '---',
    '',
  ].filter((x) => x !== null).join('\n');
  return `${fm}\n${body.trim()}\n`;
}

/** Inserts or replaces this post's manifest entry, keeping the list newest-first. */
export function upsertManifest(list, meta) {
  const arr = manifestPosts(list).slice();
  const entry = {
    slug: meta.slug,
    title: meta.title,
    description: meta.description,
    date: meta.date,
    author: meta.author,
    tags: meta.tags,
    readingTime: meta.readingTime,
  };
  if (meta.cover) entry.cover = meta.cover;
  if (meta.pinned) entry.pinned = true;
  if (meta.draft) entry.draft = true;
  const i = arr.findIndex((p) => p.slug === meta.slug);
  if (i >= 0) arr[i] = entry; else arr.push(entry);
  arr.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return arr;
}
