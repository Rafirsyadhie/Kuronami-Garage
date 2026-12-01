// Serves dist/ the way Vercel does for this project, for E2E tests and
// Lighthouse: a real file first, then clean URLs (/inventory -> inventory.html),
// then the spa.html fallback for paths that were not pre-rendered.
//
// Usage: node scripts/serve-dist.mjs [port]   (default 4317)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.argv[2] ?? process.env.PORT ?? 4317);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

if (!fs.existsSync(path.join(dist, 'spa.html'))) {
  console.error('dist/spa.html not found: run `npm run build` first.');
  process.exit(1);
}

const isFile = (f) => f.startsWith(dist) && fs.existsSync(f) && fs.statSync(f).isFile();

http
  .createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
    const rel = url === '/' ? 'index.html' : url.slice(1);
    const file = [rel, `${rel.replace(/\/$/, '')}.html`].map((r) => path.join(dist, r)).find(isFile) ?? path.join(dist, 'spa.html');
    const immutable = file.includes(`${path.sep}assets${path.sep}`);
    res.writeHead(200, {
      'content-type': types[path.extname(file)] ?? 'application/octet-stream',
      'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`Serving dist on http://localhost:${port}`));
