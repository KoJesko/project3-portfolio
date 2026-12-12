import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { buildFeed } from './src/blog/feed.js';

const MANIFEST = new URL('./public/posts/index.json', import.meta.url);

/** Emits /feed.xml (RSS) from public/posts/index.json; serves it live in dev. */
function blogFeed() {
  const render = () => buildFeed(JSON.parse(readFileSync(MANIFEST, 'utf8')));
  return {
    name: 'blog-feed',
    configureServer(server) {
      server.middlewares.use('/feed.xml', (req, res) => {
        res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
        res.end(render());
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'feed.xml', source: render() });
    },
  };
}

export default defineConfig({
  plugins: [react(), blogFeed()],
  build: {
    // Keep CRA's output folder so the Cloudflare Pages setting doesn't change.
    outDir: 'build',
  },
  server: {
    port: 3000,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
