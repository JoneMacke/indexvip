import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const requestedRoot = process.argv[2] || '.';
const root = path.resolve(here, requestedRoot);
const port = Number(process.env.PORT || 4173);
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.ico':'image/x-icon' };

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (urlPath.includes('\0')) throw Error();
  } catch { res.writeHead(400); return res.end('Bad request'); }
  const relative = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const filePath = path.resolve(root, relative);
  const fromRoot = path.relative(root, filePath);
  if (path.isAbsolute(fromRoot) || fromRoot.split(path.sep).some(part => part.startsWith('.'))) {
    res.writeHead(403); return res.end('Forbidden');
  }
  fs.readFile(filePath, (error, data) => {
    if (error) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream', 'Cache-Control':'no-store' });
    res.end(data);
  });
});
server.listen(port, '127.0.0.1', () => console.log(`indexvip 主页已运行：http://127.0.0.1:${port}`));
