#!/usr/bin/env node
// Serves the production web build (packages/desktop-client/build) for the
// phone install, with the headers Actual needs. Fork-only tooling.
//
//   yarn build:browser --skip-translations
//   node bin/serve-phone-build.mjs            # PORT defaults to 3002
//
// `tailscale serve` adds HTTPS in front of it (see CLAUDE.md → Deployment).

import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(
  new URL('../packages/desktop-client/build/', import.meta.url),
);
const port = Number(process.env.PORT) || 3002;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json',
  '.sql': 'text/plain; charset=utf-8',
  '.sqlite': 'application/octet-stream',
};

function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const candidate = normalize(join(root, decoded));
  if (!candidate.startsWith(root.endsWith(sep) ? root : root + sep)) {
    return null;
  }
  try {
    const stats = statSync(candidate);
    if (stats.isFile()) return candidate;
    if (stats.isDirectory()) {
      const index = join(candidate, 'index.html');
      if (statSync(index).isFile()) return index;
    }
  } catch {
    // Fall through to the SPA fallback.
  }
  return null;
}

createServer((req, res) => {
  const file = resolveFile(req.url ?? '/');
  // A missing file (has an extension) is a real 404, not an app route.
  if (!file && extname((req.url ?? '/').split('?')[0])) {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
    return;
  }
  // App routes like /budget have no file: serve the app shell.
  const target = file ?? join(root, 'index.html');
  const ext = extname(target);
  // Only files under /static/ have content hashes in their names.
  const isHashed = target.startsWith(join(root, 'static') + sep);

  res.writeHead(200, {
    'Content-Type': types[ext] ?? 'application/octet-stream',
    // Needed for SharedArrayBuffer (the SQLite backend).
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'require-corp',
    // Hashed assets never change; everything else (the app shell, service
    // worker, manifest) must be re-checked so new builds are picked up.
    'Cache-Control': isHashed
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
  });
  createReadStream(target).pipe(res);
}).listen(port, () => {
  console.log(`Serving ${root} on http://localhost:${port}`);
});
