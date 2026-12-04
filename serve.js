/* Local preview server for the MK Tech site. Run: node serve.js */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = process.env.ROOT ? path.resolve(process.env.ROOT) : __dirname;
const port = Number(process.env.PORT) || 8000;
const host = process.env.HOST || '127.0.0.1';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

function sendFile(file, statusCode, response) {
  fs.readFile(file, (error, data) => {
    if (error) {
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Server error');
      return;
    }

    response.writeHead(statusCode, {
      'Content-Type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    response.end(data);
  });
}

const server = http.createServer((request, response) => {
  const urlPath = decodeURIComponent((request.url || '/').split('?')[0]);
  let relative = urlPath.replace(/^\/+/, '');
  if (!relative || relative.endsWith('/')) relative += 'index.html';

  const file = path.resolve(root, relative);
  if (file !== root && !file.startsWith(root + path.sep)) {
    response.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Forbidden');
    return;
  }

  fs.stat(file, (error, stats) => {
    if (!error && stats.isFile()) {
      sendFile(file, 200, response);
      return;
    }

    const notFound = path.join(root, '404.html');
    if (fs.existsSync(notFound)) sendFile(notFound, 404, response);
    else {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not found');
    }
  });
});

server.listen(port, host, () => {
  console.log(`MK Tech preview: http://${host}:${port}`);
  console.log('Press Ctrl+C to stop.');
});
