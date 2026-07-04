/**
 * Minimal static file server for local development and for the release tests.
 *
 * There is no build step for this site, so "serving" just means handing back files from the
 * project root with a sensible content type. Deliberately dependency-free: a project this size
 * doesn't need a bundler-aware dev server.
 *
 * Usage: `node scripts/serve.js [port]` (defaults to $PORT or 4173).
 */

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_ROOT = fileURLToPath(new URL('..', import.meta.url));

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

/**
 * Resolves a request path to a file under `rootDir`, defaulting to `index.html` for `/` and
 * refusing to escape `rootDir` via `..` segments.
 *
 * @param {string} rootDir
 * @param {string} requestPath
 * @returns {string} an absolute file path
 */
function resolveFilePath(rootDir, requestPath) {
  const cleanPath = requestPath.split('?')[0];
  const relativePath = cleanPath === '/' ? 'index.html' : cleanPath.replace(/^\/+/, '');
  const resolved = normalize(join(rootDir, relativePath));

  if (!resolved.startsWith(rootDir)) {
    throw new Error('Path traversal rejected');
  }
  return resolved;
}

/**
 * Starts the static file server.
 *
 * @param {{port?: number, rootDir?: string}} [options]
 * @returns {Promise<{server: import('node:http').Server, port: number, close: () => Promise<void>}>}
 */
export function startServer(options = {}) {
  const rootDir = options.rootDir ?? PROJECT_ROOT;

  const server = createServer(async (req, res) => {
    try {
      const filePath = resolveFilePath(rootDir, req.url ?? '/');
      const fileStat = await stat(filePath);
      if (!fileStat.isFile()) {
        throw Object.assign(new Error('Not found'), { code: 'ENOENT' });
      }
      const contentType = CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream';
      const body = await readFile(filePath);
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(body);
    } catch (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal server error');
      }
    }
  });

  return new Promise((resolve) => {
    server.listen(options.port ?? 0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        server,
        port,
        close: () => new Promise((closeResolve) => server.close(() => closeResolve())),
      });
    });
  });
}

const isMainModule = process.argv[1] === fileURLToPath(import.meta.url);
if (isMainModule) {
  const port = Number(process.argv[2] ?? process.env.PORT ?? 4173);
  const { port: boundPort } = await startServer({ port });
  console.log(`localspend dev server running at http://127.0.0.1:${boundPort}`);
}
