import React from 'react';
import BlogList from './BlogList';
import BlogPost from './BlogPost';
import BlogAdmin from './BlogAdmin';
import './Blog.css';

/** Picks the blog view for a /blog… path: /blog, /blog/admin or /blog/<slug>. */
function Blog({ path, search }) {
  const rest = path.replace(/^\/blog\/?/, '').replace(/\/$/, '');
  if (!rest) return <BlogList search={search} />;
  if (rest === 'admin') return <BlogAdmin />;
  return <BlogPost slug={decodeURIComponent(rest)} />;
}

export default Blog;
