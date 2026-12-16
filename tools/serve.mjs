// Локальный запуск: npm start, затем открыть http://localhost:8080
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const port = Number(process.env.PORT || 8080);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf',
};

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = resolve(root, `.${path.endsWith('/') ? `${path}index.html` : path}`);
    // Отдаём только файлы сайта и только из этой папки.
    if (!file.startsWith(root + sep) || !types[extname(file)]) throw new Error('нет такого файла');
    const body = await readFile(file);
    // Сжимаем текст, как это делает GitHub Pages, чтобы локальные замеры скорости были похожи на настоящие.
    const zip = /text|json|svg/.test(types[extname(file)]) && /gzip/.test(req.headers['accept-encoding'] || '');
    res.writeHead(200, { 'content-type': types[extname(file)], 'cache-control': 'no-cache', ...(zip && { 'content-encoding': 'gzip' }) }).end(zip ? gzipSync(body) : body);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`BAĞDAR: http://localhost:${port}`));
