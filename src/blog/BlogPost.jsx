import React, { useEffect, useState } from 'react';
import { Link } from '../router';
import { mdToHtml } from './markdown';
import { fetchManifest, fetchPostMarkdown, formatDate, parsePost, publishedPosts, readingTime } from './posts';

function setMetaDescription(content) {
  let el = document.querySelector('meta[name="description"]');
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', 'description');
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function NotFound({ message }) {
  return (
    <>
      <Link to="/blog" className="blog-back">&larr; All articles</Link>
      <div className="filter-empty">
        <h2>Nothing here</h2>
        <p>{message}</p>
      </div>
    </>
  );
}

function BlogPost({ slug }) {
  // { status: 'loading' | 'ready' | 'missing', meta, html, message }
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    const originalDescription = document.querySelector('meta[name="description"]')?.getAttribute('content');

    (async () => {
      try {
        const meta = publishedPosts(await fetchManifest()).find((p) => p.slug === slug);
        if (!meta) throw new Error('Article not found.');
        const { body } = parsePost(await fetchPostMarkdown(slug));
        if (cancelled) return;
        document.title = `${meta.title} | Ari Kotler`;
        setMetaDescription(meta.description || '');
        // mdToHtml escapes all HTML in the post before applying Markdown, and
        // only lets http(s)/mailto/relative URLs through, so this is safe to inject.
        setState({ status: 'ready', meta, html: mdToHtml(body), minutes: meta.readingTime || readingTime(body) });
      } catch (err) {
        if (!cancelled) setState({ status: 'missing', message: err.message });
      }
    })();

    return () => {
      cancelled = true;
      if (originalDescription != null) setMetaDescription(originalDescription);
    };
  }, [slug]);

  const { status, meta } = state;

  return (
    <section className="section blog-article-section">
      <div className="container blog-article-container">
        {status === 'loading' && <p className="filter-empty">Loading article…</p>}
        {status === 'missing' && <NotFound message={state.message} />}
        {status === 'ready' && (
          <article className="blog-article">
            <Link to="/blog" className="blog-back">&larr; All articles</Link>
            <div className="blog-meta">
              {meta.pinned && <span className="badge badge-featured">Pinned</span>}
              <span>{formatDate(meta.date)}</span>
              {meta.author && <><span aria-hidden="true">·</span><span>{meta.author}</span></>}
              <span aria-hidden="true">·</span><span>{state.minutes}</span>
            </div>
            <h1 className="blog-article-title">{meta.title}</h1>
            {meta.tags && meta.tags.length > 0 && (
              <div className="skill-tag-list blog-article-tags">
                {meta.tags.map((t) => (
                  <Link key={t} to={`/blog?tag=${encodeURIComponent(t)}`} className="mini-tag">{t}</Link>
                ))}
              </div>
            )}
            {meta.cover && <img className="blog-cover" src={meta.cover} alt="" />}
            <div className="blog-prose" dangerouslySetInnerHTML={{ __html: state.html }} />
          </article>
        )}
      </div>
    </section>
  );
}

export default BlogPost;
