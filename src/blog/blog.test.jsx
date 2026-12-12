import React from 'react';
import { readFileSync } from 'node:fs';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mdToHtml } from './markdown';
import { buildFeed } from './feed';
import { buildMarkdown, parsePost, postMatches, publishedPosts, sortPosts, upsertManifest } from './posts';
import Blog from './Blog';

const manifest = JSON.parse(readFileSync('public/posts/index.json', 'utf8'));

describe('mdToHtml', () => {
  test('escapes raw HTML in posts', () => {
    const html = mdToHtml('<script>alert(1)</script> <img src=x onerror=alert(1)>');
    expect(html).not.toMatch(/<script|<img/);
    expect(html).toContain('&lt;script&gt;');
  });

  test('neutralises javascript: and data: links', () => {
    expect(mdToHtml('[a](javascript:alert(1))')).toContain('href="#"');
    expect(mdToHtml('![a](data:text/html,hi)')).toContain('src="#"');
  });

  test('quotes in link text or titles cannot break out of attributes', () => {
    const html = mdToHtml('![x" onerror="alert(1)](https://e.com/a.png)');
    expect(html).not.toContain('" onerror="');
  });

  // Regression: the link pass used to run over a generated <img> tag, so a "["
  // in alt text spliced <a href="..."> into the tag and the URL became attributes.
  test.each([
    '![x [y](z) w](https://e.com/x/onerror=location=name//)',
    '![a [b](https://e.com/x/onerror=location=name//)](z)',
  ])('generated tags cannot be spliced into each other: %s', (md) => {
    const box = document.createElement('div');
    box.innerHTML = mdToHtml(md);
    for (const el of box.querySelectorAll('*')) {
      const names = [...el.attributes].map((a) => a.name);
      expect(names.filter((n) => n.startsWith('on'))).toEqual([]);
      expect(names.every((n) => ['src', 'alt', 'title', 'loading', 'href', 'target', 'rel'].includes(n))).toBe(true);
    }
  });

  test('keeps badge links, URL underscores and emphasis in link text working', () => {
    const box = document.createElement('div');
    box.innerHTML = mdToHtml('[![CI](https://img.example/a_b_c.svg)](https://ci.example/x_y_z) and [**bold** link](/p)');
    const [badge, bold] = box.querySelectorAll('a');
    expect(badge.getAttribute('href')).toBe('https://ci.example/x_y_z');
    expect(badge.querySelector('img').getAttribute('src')).toBe('https://img.example/a_b_c.svg');
    expect(bold.querySelector('strong').textContent).toBe('bold');
  });

  test('renders common Markdown', () => {
    const html = mdToHtml('## Head\n\n**b** and `code`\n\n- one\n- two');
    expect(html).toContain('<h2>Head</h2>');
    expect(html).toContain('<strong>b</strong>');
    expect(html).toContain('<code>code</code>');
    expect(html).toContain('<ul><li>one</li><li>two</li></ul>');
  });
});

describe('post format', () => {
  test('pinned posts lead in both sort directions', () => {
    const posts = [
      { slug: 'a', date: '2026-01-01' },
      { slug: 'b', date: '2026-03-01' },
      { slug: 'p', date: '2025-01-01', pinned: true },
    ];
    expect(sortPosts(posts, 'newest').map((p) => p.slug)).toEqual(['p', 'b', 'a']);
    expect(sortPosts(posts, 'oldest').map((p) => p.slug)).toEqual(['p', 'a', 'b']);
  });

  test('front-matter round-trips through buildMarkdown and parsePost', () => {
    const meta = {
      title: 'Hello "world"', date: '2026-12-12', author: 'Ari Kotler', description: 'd',
      tags: ['linux', 'rust'], cover: '', pinned: true, draft: false,
    };
    const { meta: back, body } = parsePost(buildMarkdown(meta, 'Body text'));
    expect(back).toMatchObject({ title: 'Hello "world"', date: '2026-12-12', tags: ['linux', 'rust'], pinned: true, draft: false });
    expect(body.trim()).toBe('Body text');
  });

  test('upsertManifest replaces by slug and keeps newest first', () => {
    const list = [{ slug: 'old', date: '2026-01-01' }];
    const next = upsertManifest(list, { slug: 'new', title: 'N', date: '2026-06-01', tags: [], readingTime: '1 min read' });
    expect(next.map((p) => p.slug)).toEqual(['new', 'old']);
    const again = upsertManifest(next, { slug: 'old', title: 'Edited', date: '2026-01-01', tags: [], readingTime: '1 min read', draft: true });
    expect(again).toHaveLength(2);
    expect(again.find((p) => p.slug === 'old')).toMatchObject({ title: 'Edited', draft: true });
  });

  test('search matches metadata and body text', () => {
    const post = { title: 'GDPR by design', tags: ['privacy'] };
    expect(postMatches(post, 'gdpr')).toBe(true);
    expect(postMatches(post, 'privacy')).toBe(true);
    expect(postMatches(post, 'kill switch', 'the operator holds the kill switch')).toBe(true);
    expect(postMatches(post, 'nothing')).toBe(false);
  });

  test('every manifest entry has its Markdown file', () => {
    for (const p of manifest) {
      expect(() => readFileSync(`public/posts/${p.slug}.md`)).not.toThrow();
    }
  });
});

describe('RSS feed', () => {
  test('lists published posts with escaped fields and no drafts', () => {
    const xml = buildFeed([
      { slug: 'a', title: 'Tom & Jerry <3', date: '2026-01-02', tags: ['x'] },
      { slug: 'hidden', title: 'Secret', date: '2026-01-03', draft: true },
    ]);
    expect(xml).toContain('<title>Tom &amp; Jerry &lt;3</title>');
    expect(xml).toContain('<link>https://kojesko.dev/blog/a</link>');
    expect(xml).not.toContain('Secret');
  });

  test('builds from the real manifest', () => {
    const xml = buildFeed(manifest);
    expect((xml.match(/<item>/g) || []).length).toBe(publishedPosts(manifest).length);
  });
});

describe('blog pages', () => {
  beforeEach(() => {
    vi.spyOn(window, 'fetch').mockImplementation(async (url) => {
      const path = String(url);
      if (path === '/posts/index.json') return new Response(JSON.stringify(manifest));
      const m = path.match(/^\/posts\/(.+)\.md$/);
      if (m) return new Response(readFileSync(`public/posts/${decodeURIComponent(m[1])}.md`, 'utf8'));
      return new Response('', { status: 404 });
    });
  });
  afterEach(() => vi.restoreAllMocks());

  test('the listing shows every published post, pinned first', async () => {
    render(<Blog path="/blog" search="" />);
    const list = await screen.findAllByRole('heading', { level: 3 });
    const published = publishedPosts(manifest);
    expect(list).toHaveLength(published.length);
    expect(list[0]).toHaveTextContent(sortPosts(published)[0].title);
  });

  test('a tag in the URL filters the listing', async () => {
    render(<Blog path="/blog" search="?tag=privacy" />);
    await screen.findAllByRole('heading', { level: 3 });
    const expected = publishedPosts(manifest).filter((p) => (p.tags || []).includes('privacy'));
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(expected.length);
    expect(screen.getByRole('button', { name: /privacy/ })).toHaveAttribute('aria-pressed', 'true');
  });

  test('an article renders its Markdown', async () => {
    const post = publishedPosts(manifest)[0];
    render(<Blog path={`/blog/${post.slug}`} search="" />);
    expect(await screen.findByRole('heading', { level: 1, name: post.title })).toBeInTheDocument();
    expect(document.title).toContain(post.title);
  });

  test('an unknown slug shows not found', async () => {
    render(<Blog path="/blog/does-not-exist" search="" />);
    expect(await screen.findByText('Article not found.')).toBeInTheDocument();
  });

  test('the admin preview renders the body as you type', async () => {
    render(<Blog path="/blog/admin" search="" />);
    const panel = screen.getByRole('heading', { name: 'Live preview' }).parentElement;
    await userEvent.type(screen.getByLabelText(/^Body/), '**bold**');
    expect(within(panel).getByText('bold').tagName).toBe('STRONG');
  });
});
