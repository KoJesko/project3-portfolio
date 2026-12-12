/*
 * RSS 2.0 feed for the blog, built from posts/index.json. Ported from the
 * Intentioned.tech blog's functions/feed.xml.js, but run at build time by the
 * plugin in vite.config.js instead of per request: posts only change through
 * a commit, and every commit rebuilds the site.
 */
import { publishedPosts } from './posts.js';

export const SITE = 'https://kojesko.dev';
export const FEED_TITLE = 'Ari Kotler: Blog';
export const FEED_DESCRIPTION =
  'Notes from Ari Kotler (KoJesko) on privacy-first AI, local LLMs, Linux, and building things.';

function xmlEscape(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// RFC 822 date for pubDate; a date-only string counts as midnight UTC.
function rfc822(dateStr) {
  const iso = (dateStr || '').length === 10 ? `${dateStr}T00:00:00Z` : dateStr;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toUTCString();
}

export function buildFeed(manifest, site = SITE) {
  const posts = publishedPosts(manifest)
    .slice()
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const items = posts.map((p) => {
    const url = `${site}/blog/${encodeURIComponent(p.slug)}`;
    return [
      '  <item>',
      `    <title>${xmlEscape(p.title)}</title>`,
      `    <link>${xmlEscape(url)}</link>`,
      `    <guid isPermaLink="true">${xmlEscape(url)}</guid>`,
      p.date ? `    <pubDate>${rfc822(p.date)}</pubDate>` : '',
      p.author ? `    <dc:creator>${xmlEscape(p.author)}</dc:creator>` : '',
      `    <description>${xmlEscape(p.description || '')}</description>`,
      ...(p.tags || []).map((t) => `    <category>${xmlEscape(t)}</category>`),
      '  </item>',
    ].filter(Boolean).join('\n');
  });

  const lastBuild = posts.length ? rfc822(posts[0].date) : new Date().toUTCString();

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '<channel>',
    `  <title>${xmlEscape(FEED_TITLE)}</title>`,
    `  <link>${site}/blog</link>`,
    `  <description>${xmlEscape(FEED_DESCRIPTION)}</description>`,
    '  <language>en-us</language>',
    `  <lastBuildDate>${lastBuild}</lastBuildDate>`,
    `  <atom:link href="${site}/feed.xml" rel="self" type="application/rss+xml"/>`,
    ...items,
    '</channel>',
    '</rss>',
    '',
  ].join('\n');
}
