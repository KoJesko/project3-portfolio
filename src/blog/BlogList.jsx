import React, { useEffect, useMemo, useRef, useState } from 'react';
import SectionHeader from '../components/SectionHeader';
import { Link, navigate } from '../router';
import {
  fetchManifest,
  fetchPostMarkdown,
  formatDate,
  hasTag,
  plainText,
  postMatches,
  publishedPosts,
  sortPosts,
} from './posts';

export const BLOG_TITLE = 'Blog';
export const BLOG_SUBTITLE =
  'Notes on what I build: privacy-first AI, local LLMs, Linux, and the law that catches up with all of it.';

/** One listing card: meta line, title, description, tags. Mirrors the Intentioned card. */
function PostCard({ post }) {
  return (
    <Link to={`/blog/${encodeURIComponent(post.slug)}`} className={`card interactive-card blog-card ${post.pinned ? 'pinned' : ''}`}>
      <div className="blog-meta">
        {post.pinned && <span className="badge badge-featured">Pinned</span>}
        <span>{formatDate(post.date)}</span>
        {post.author && <><span aria-hidden="true">·</span><span>{post.author}</span></>}
        {post.readingTime && <><span aria-hidden="true">·</span><span>{post.readingTime}</span></>}
      </div>
      <h3 className="blog-card-title">{post.title}</h3>
      {post.description && <p className="blog-card-description">{post.description}</p>}
      {post.tags && post.tags.length > 0 && (
        <div className="skill-tag-list">
          {post.tags.map((t) => <span key={t} className="mini-tag">{t}</span>)}
        </div>
      )}
    </Link>
  );
}

function BlogList({ search }) {
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const query = params.get('q') || '';
  const activeTag = params.get('tag') || null;

  const [posts, setPosts] = useState(null);
  const [error, setError] = useState(null);
  const [sort, setSort] = useState('newest');
  // slug -> searchable plain text, filled in the background for full-text search.
  const [bodies, setBodies] = useState({});
  const bodiesStarted = useRef(false);

  useEffect(() => {
    document.title = `${BLOG_TITLE} | Ari Kotler`;
    fetchManifest()
      .then((data) => setPosts(publishedPosts(data)))
      .catch((err) => setError(err.message));
  }, []);

  // Warm the body index once the manifest is in, like the Intentioned blog does.
  useEffect(() => {
    if (!posts || bodiesStarted.current) return;
    bodiesStarted.current = true;
    Promise.all(posts.map(async (p) => {
      try {
        return [p.slug, plainText(await fetchPostMarkdown(p.slug))];
      } catch {
        return [p.slug, ''];   // a missing body just won't match content queries
      }
    })).then((pairs) => setBodies(Object.fromEntries(pairs)));
  }, [posts]);

  // Search and tag live in the URL so filtered views are shareable (?q= / ?tag=).
  const setFilters = (next) => {
    const p = new URLSearchParams();
    const q = 'q' in next ? next.q : query;
    const tag = 'tag' in next ? next.tag : activeTag;
    if (q) p.set('q', q);
    if (tag) p.set('tag', tag);
    const qs = p.toString();
    navigate(qs ? `/blog?${qs}` : '/blog', { replace: true });
  };

  const tagCounts = useMemo(() => {
    const counts = {};
    (posts || []).forEach((p) => (p.tags || []).forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
    return Object.entries(counts).sort(([a], [b]) => a.localeCompare(b));
  }, [posts]);

  const visible = useMemo(() => {
    if (!posts) return [];
    const q = query.trim().toLowerCase();
    let list = posts;
    if (activeTag) list = list.filter((p) => hasTag(p, activeTag));
    if (q) list = list.filter((p) => postMatches(p, q, bodies[p.slug]));
    return sortPosts(list, sort);
  }, [posts, query, activeTag, sort, bodies]);

  const filtering = Boolean(query.trim() || activeTag);

  return (
    <section id="blog" className="section blog">
      <div className="container">
        <SectionHeader title={BLOG_TITLE} subtitle={BLOG_SUBTITLE} />

        <div className="filter-toolbar" aria-label="Blog filters">
          <div className="blog-controls">
            <input
              type="search"
              className="filter-input"
              placeholder="Search title, tags, or content…"
              aria-label="Search articles"
              value={query}
              onChange={(e) => setFilters({ q: e.target.value })}
            />
            <select
              className="filter-input blog-sort"
              aria-label="Sort order"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
          {tagCounts.length > 0 && (
            <div className="tag-row" aria-label="Filter by tag">
              {tagCounts.map(([tag, n]) => {
                const on = Boolean(activeTag && activeTag.toLowerCase() === tag.toLowerCase());
                return (
                  <button
                    key={tag}
                    type="button"
                    className={`tag-chip ${on ? 'active' : ''}`}
                    aria-pressed={on}
                    onClick={() => setFilters({ tag: on ? null : tag })}
                  >
                    {tag} <span className="tag-chip-count">{n}</span>
                  </button>
                );
              })}
            </div>
          )}
          {filtering && posts && (
            <p className="blog-results" aria-live="polite">
              {visible.length} {visible.length === 1 ? 'article' : 'articles'} matching
              {activeTag && <> tag “{activeTag}”</>}
              {activeTag && query.trim() && ' +'}
              {query.trim() && <> “{query.trim()}”</>}
            </p>
          )}
        </div>

        {error && <p className="filter-empty">Failed to load articles. <small>{error}</small></p>}
        {!error && !posts && <p className="filter-empty">Loading articles…</p>}
        {posts && posts.length === 0 && <p className="filter-empty">No articles yet. Check back soon.</p>}
        {posts && posts.length > 0 && visible.length === 0 && (
          <p className="filter-empty">
            No matching articles. <Link to="/blog">Clear filters</Link>
          </p>
        )}

        <div className="blog-list" aria-live="polite">
          {visible.map((post) => <PostCard key={post.slug} post={post} />)}
        </div>

        <p className="blog-rss">
          <a href="/feed.xml">RSS feed</a>
        </p>
      </div>
    </section>
  );
}

export default BlogList;
