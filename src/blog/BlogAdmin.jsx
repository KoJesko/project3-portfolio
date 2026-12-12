import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../router';
import { mdToHtml } from './markdown';
import {
  MANIFEST_URL,
  buildMarkdown,
  fetchManifest,
  fetchPostMarkdown,
  formatDate,
  manifestPosts,
  parsePost,
  readingTime,
  slugify,
  upsertManifest,
} from './posts';

/*
 * Author tool, ported from the Intentioned.tech blog's admin.html.
 *
 * The site is static (Cloudflare Pages builds it from GitHub), so publishing
 * means writing public/posts/<slug>.md and public/posts/index.json into the
 * repo. Either download both and commit them yourself, or commit them through
 * the GitHub Contents API with a fine-grained token that stays in this browser.
 * The page has no login: anyone can draft here, but publishing needs the token.
 */

const REPO_POSTS_DIR = 'public/posts';
const LS = { owner: 'pf_gh_owner', repo: 'pf_gh_repo', branch: 'pf_gh_branch', token: 'pf_gh_token', author: 'pf_author' };
const DEFAULTS = { owner: 'KoJesko', repo: 'project3-portfolio', branch: 'main', author: 'Ari Kotler' };

// Fetch options a caller may set. `headers` is deliberately not on the list, so
// no call site can replace or drop the Authorization header that ghApi owns.
const GH_ALLOWED_OPTIONS = ['method', 'body', 'signal'];

function ghApi(path, opts, token) {
  const options = {
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      Authorization: `Bearer ${token}`,
    },
  };
  for (const key of GH_ALLOWED_OPTIONS) {
    if (opts && Object.prototype.hasOwnProperty.call(opts, key)) options[key] = opts[key];
  }
  return fetch(`https://api.github.com${path}`, options);
}

function utf8ToBase64(str) {
  let bin = '';
  new TextEncoder().encode(str).forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

function base64ToUtf8(b64) {
  const bin = atob(b64.replace(/\n/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

function todayISO() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function download(filename, text, mime) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const EMPTY_FORM = { title: '', slug: '', date: '', author: '', tags: '', description: '', cover: '', body: '', pinned: false, draft: false };

function BlogAdmin() {
  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    date: todayISO(),
    author: localStorage.getItem(LS.author) || DEFAULTS.author,
  }));
  const [slugTouched, setSlugTouched] = useState(false);
  const [gh, setGh] = useState(() => ({
    owner: localStorage.getItem(LS.owner) || DEFAULTS.owner,
    repo: localStorage.getItem(LS.repo) || DEFAULTS.repo,
    branch: localStorage.getItem(LS.branch) || DEFAULTS.branch,
    token: localStorage.getItem(LS.token) || '',
    remember: Boolean(localStorage.getItem(LS.token)),
  }));
  const [existing, setExisting] = useState([]);
  const [selected, setSelected] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    document.title = 'Blog admin | Ari Kotler';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    fetchManifest().then((d) => setExisting(manifestPosts(d))).catch(() => { /* no manifest yet */ });
    return () => { robots.remove(); clearTimeout(toastTimer.current); };
  }, []);

  const notify = (msg, type = '') => {
    setToast({ msg, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4200);
  };

  const update = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (field === 'title' && !slugTouched) next.slug = slugify(value);
      return next;
    });
    if (field === 'slug') setSlugTouched(true);
    if (field === 'author') localStorage.setItem(LS.author, value);
  };

  const updateGh = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setGh((g) => ({ ...g, [field]: value }));
  };

  const meta = useMemo(() => ({
    slug: form.slug.trim() || slugify(form.title),
    title: form.title.trim(),
    description: form.description.trim(),
    date: form.date || todayISO(),
    author: form.author.trim(),
    tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    cover: form.cover.trim(),
    readingTime: readingTime(form.body),
    pinned: form.pinned,
    draft: form.draft,
  }), [form]);

  const previewHtml = useMemo(() => mdToHtml(form.body), [form.body]);

  const validate = () => {
    if (!meta.title) { notify('A title is required.', 'error'); return false; }
    if (!meta.slug) { notify('Could not derive a slug from the title.', 'error'); return false; }
    if (!form.body.trim()) { notify('The article body is empty.', 'error'); return false; }
    return true;
  };

  const downloadMd = () => {
    if (!validate()) return;
    download(`${meta.slug}.md`, buildMarkdown(meta, form.body), 'text/markdown');
    notify(`Downloaded ${meta.slug}.md. Put it in ${REPO_POSTS_DIR}/ and update index.json.`, 'success');
  };

  const downloadManifest = async () => {
    if (!validate()) return;
    let current = [];
    try { current = await fetchManifest(); } catch { /* start fresh */ }
    const next = upsertManifest(current, meta);
    download('index.json', `${JSON.stringify(next, null, 2)}\n`, 'application/json');
    notify(`Downloaded updated index.json (${next.length} posts).`, 'success');
  };

  const saveSettings = (quiet) => {
    localStorage.setItem(LS.owner, gh.owner.trim());
    localStorage.setItem(LS.repo, gh.repo.trim());
    localStorage.setItem(LS.branch, gh.branch.trim() || 'main');
    if (gh.remember) localStorage.setItem(LS.token, gh.token.trim());
    else localStorage.removeItem(LS.token);
    if (!quiet) notify('Publish settings saved in this browser.', 'success');
  };

  const cfg = () => ({
    owner: gh.owner.trim(),
    repo: gh.repo.trim(),
    branch: gh.branch.trim() || 'main',
    token: gh.token.trim(),
  });

  const contentsPath = (c, path) => `/repos/${c.owner}/${c.repo}/contents/${path}`;

  // The file's current SHA (required to update an existing file), or null.
  const getSha = async (c, path) => {
    const res = await ghApi(`${contentsPath(c, path)}?ref=${encodeURIComponent(c.branch)}`, {}, c.token);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`GitHub GET ${path} failed (${res.status})`);
    return (await res.json()).sha || null;
  };

  const putFile = async (c, path, content, message) => {
    const sha = await getSha(c, path);
    const body = { message, content: utf8ToBase64(content), branch: c.branch };
    if (sha) body.sha = sha;
    const res = await ghApi(contentsPath(c, path), { method: 'PUT', body: JSON.stringify(body) }, c.token);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(`GitHub PUT ${path} failed (${res.status}): ${err.message || ''}`);
    }
  };

  const publish = async () => {
    if (!validate()) return;
    const c = cfg();
    if (!c.owner || !c.repo || !c.token) { notify('Set GitHub owner, repo, and a token first.', 'error'); return; }
    setPublishing(true);
    try {
      await putFile(c, `${REPO_POSTS_DIR}/${meta.slug}.md`, buildMarkdown(meta, form.body), `blog: publish "${meta.title}"`);

      // Upsert against the manifest in the repo, not the deployed copy, so two
      // posts published before a redeploy don't overwrite each other.
      let current = [];
      const manifestPath = `${REPO_POSTS_DIR}/index.json`;
      const res = await ghApi(`${contentsPath(c, manifestPath)}?ref=${encodeURIComponent(c.branch)}`, {}, c.token);
      if (res.ok) {
        try { current = JSON.parse(base64ToUtf8((await res.json()).content)); } catch { current = []; }
      }
      const next = upsertManifest(current, meta);
      await putFile(c, manifestPath, `${JSON.stringify(next, null, 2)}\n`, `blog: update manifest for "${meta.title}"`);
      setExisting(next);
      saveSettings(true);
      notify('Published to GitHub! Cloudflare Pages will redeploy in about a minute.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setPublishing(false);
    }
  };

  const loadExisting = async (slug) => {
    setSelected(slug);
    if (!slug) return;
    try {
      const { meta: m, body } = parsePost(await fetchPostMarkdown(slug));
      setForm({
        title: m.title || '',
        slug,
        date: m.date || '',
        author: m.author || '',
        tags: Array.isArray(m.tags) ? m.tags.join(', ') : String(m.tags || '').replace(/[[\]"]/g, ''),
        description: m.description || '',
        cover: m.cover || '',
        body: body.trim(),
        pinned: String(m.pinned) === 'true',
        draft: String(m.draft) === 'true',
      });
      setSlugTouched(true);
      notify(`Loaded "${m.title || slug}" for editing.`, 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const clear = () => {
    setForm({ ...EMPTY_FORM, date: todayISO(), author: form.author });
    setSlugTouched(false);
    setSelected('');
    notify('Cleared. Ready for a new article.');
  };

  return (
    <section className="section blog-admin">
      <div className="container">
        <Link to="/blog" className="blog-back">&larr; Back to the blog</Link>
        <h1 className="blog-article-title">Write an article</h1>
        <p className="blog-callout">
          Saving an article means committing <code>{REPO_POSTS_DIR}/&lt;slug&gt;.md</code> and updating{' '}
          <code>{REPO_POSTS_DIR}/index.json</code>. Download both and commit them yourself, or publish straight to
          GitHub. Cloudflare Pages redeploys either way.
        </p>

        <div className="blog-admin-grid">
          <div className="blog-panel">
            <h2>Article</h2>
            <label className="blog-field">
              <span>Edit existing <small>(or start new)</small></span>
              <select className="filter-input" value={selected} onChange={(e) => loadExisting(e.target.value)}>
                <option value="">— new article —</option>
                {existing.map((p) => <option key={p.slug} value={p.slug}>{p.title || p.slug}</option>)}
              </select>
            </label>
            <label className="blog-field">
              <span>Title</span>
              <input className="filter-input" value={form.title} onChange={update('title')} />
            </label>
            <div className="blog-field-row">
              <label className="blog-field">
                <span>Slug <small>(URL)</small></span>
                <input className="filter-input" value={form.slug} onChange={update('slug')} />
              </label>
              <label className="blog-field">
                <span>Date</span>
                <input className="filter-input" type="date" value={form.date} onChange={update('date')} />
              </label>
            </div>
            <div className="blog-field-row">
              <label className="blog-field">
                <span>Author</span>
                <input className="filter-input" value={form.author} onChange={update('author')} />
              </label>
              <label className="blog-field">
                <span>Tags <small>(comma-separated)</small></span>
                <input className="filter-input" value={form.tags} onChange={update('tags')} placeholder="linux, privacy" />
              </label>
            </div>
            <label className="blog-field">
              <span>Description <small>(shown in the listing and RSS)</small></span>
              <input className="filter-input" value={form.description} onChange={update('description')} />
            </label>
            <label className="blog-field">
              <span>Cover image URL <small>(optional)</small></span>
              <input className="filter-input" value={form.cover} onChange={update('cover')} placeholder="https://…/cover.jpg" />
            </label>
            <label className="blog-field">
              <span>Body <small>(Markdown)</small></span>
              <textarea className="filter-input blog-textarea" value={form.body} onChange={update('body')} />
            </label>
            <label className="blog-check">
              <input type="checkbox" checked={form.pinned} onChange={update('pinned')} /> Pin to top
            </label>
            <label className="blog-check">
              <input type="checkbox" checked={form.draft} onChange={update('draft')} /> Save as draft <small>(hidden from the blog)</small>
            </label>
            <div className="blog-actions">
              <button type="button" className="btn btn-outline" onClick={downloadMd}>Download .md</button>
              <button type="button" className="btn btn-outline" onClick={downloadManifest}>Download index.json</button>
              <button type="button" className="btn btn-outline" onClick={clear}>Clear</button>
            </div>
          </div>

          <div>
            <div className="blog-panel">
              <h2>Publish to GitHub</h2>
              <p className="blog-callout blog-callout-warning">
                Needs a <strong>fine-grained token</strong> with <strong>Contents: Read and write</strong> on this repo
                only. It stays in this browser; never commit it. Prefer the download buttons on shared machines.
              </p>
              <div className="blog-field-row">
                <label className="blog-field">
                  <span>Owner</span>
                  <input className="filter-input" value={gh.owner} onChange={updateGh('owner')} />
                </label>
                <label className="blog-field">
                  <span>Repo</span>
                  <input className="filter-input" value={gh.repo} onChange={updateGh('repo')} />
                </label>
              </div>
              <label className="blog-field">
                <span>Branch</span>
                <input className="filter-input" value={gh.branch} onChange={updateGh('branch')} />
              </label>
              <label className="blog-field">
                <span>Personal access token</span>
                <input className="filter-input" type="password" autoComplete="off" placeholder="github_pat_…" value={gh.token} onChange={updateGh('token')} />
              </label>
              <label className="blog-check">
                <input type="checkbox" checked={gh.remember} onChange={updateGh('remember')} /> Remember token in this browser
              </label>
              <div className="blog-actions">
                <button type="button" className="btn btn-primary" onClick={publish} disabled={publishing}>
                  {publishing ? 'Publishing…' : 'Publish to GitHub'}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => saveSettings(false)}>Save settings</button>
              </div>
            </div>

            <div className="blog-panel">
              <h2>Live preview</h2>
              <div className="blog-meta">
                <span>{formatDate(meta.date)}</span>
                {meta.author && <><span aria-hidden="true">·</span><span>{meta.author}</span></>}
                <span aria-hidden="true">·</span><span>{meta.readingTime}</span>
              </div>
              <h1 className="blog-article-title">{meta.title || 'Untitled'}</h1>
              {meta.tags.length > 0 && (
                <div className="skill-tag-list blog-article-tags">
                  {meta.tags.map((t) => <span key={t} className="mini-tag">{t}</span>)}
                </div>
              )}
              {meta.cover && <img className="blog-cover" src={meta.cover} alt="" />}
              {/* Same escaped renderer as the article page; see markdown.js. */}
              <div className="blog-prose" dangerouslySetInnerHTML={{ __html: previewHtml }} />
            </div>
          </div>
        </div>

        <p className="blog-results">Manifest: <a href={MANIFEST_URL}>{MANIFEST_URL}</a></p>
      </div>

      {toast && <div className={`blog-toast ${toast.type}`} role="status">{toast.msg}</div>}
    </section>
  );
}

export default BlogAdmin;
