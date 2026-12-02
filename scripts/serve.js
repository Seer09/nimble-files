#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { build } = require('./build');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, '_site');
const PORT = Number(process.env.PORT) || 4173;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

function runBuild() {
  try {
    build();
  } catch (error) {
    console.error('\nBuild failed:');
    console.error(error.stack || error.message);
  }
}

function safePath(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }
  const clean = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  const resolved = path.resolve(OUT, `.${clean}`);
  if (resolved !== OUT && !resolved.startsWith(OUT + path.sep)) return null;
  return resolved;
}

function findFile(urlPath) {
  const resolved = safePath(urlPath);
  if (!resolved) return null;

  const candidates = [resolved];
  if (!path.extname(resolved)) {
    candidates.push(`${resolved}.html`);
    candidates.push(path.join(resolved, 'index.html'));
  }

  for (const candidate of candidates) {
    try {
      if (fs.statSync(candidate).isFile()) return candidate;
    } catch {
      // Try the next candidate.
    }
  }
  return null;
}

function startServer() {
  const server = http.createServer((req, res) => {
    const requested = req.url === '/' ? '/index.html' : req.url;
    let file = findFile(requested);

    if (!file) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(fs.existsSync(path.join(OUT, '404.html')) ? fs.readFileSync(path.join(OUT, '404.html')) : 'Not found');
      return;
    }

    const extension = path.extname(file).toLowerCase();
    const type = MIME[extension] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    fs.createReadStream(file).pipe(res);
  });

  server.listen(PORT, '127.0.0.1', () => {
    console.log(`\n  nimble files is live at http://localhost:${PORT}\n`);
  });

  return server;
}

function watchSources() {
  const targets = [
    path.join(ROOT, 'txt'),
    path.join(ROOT, 'media'),
    path.join(ROOT, 'site'),
    path.join(ROOT, 'site.config.json')
  ];

  let timer = null;
  const rebuildSoon = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      console.log('\n  Change detected. Rebuilding…');
      runBuild();
    }, 140);
  };

  const watchers = [];
  for (const target of targets) {
    if (!fs.existsSync(target)) continue;
    try {
      const isFile = fs.statSync(target).isFile();
      const watcher = fs.watch(target, { recursive: !isFile }, rebuildSoon);
      watcher.on('error', () => {});
      watchers.push(watcher);
    } catch {
      // Recursive watching is not available on every platform. The
      // server still works; restart it to pick up changes.
    }
  }

  return () => {
    clearTimeout(timer);
    for (const watcher of watchers) watcher.close();
  };
}

runBuild();
const server = startServer();
const stopWatching = watchSources();

const shutdown = () => {
  stopWatching();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500).unref();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
