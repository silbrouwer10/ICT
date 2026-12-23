// Klein webservertje voor de tests (geen afhankelijkheden).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

export function serve(port = 0) {
  return new Promise((ok) => {
    const s = createServer(async (req, res) => {
      const pad = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
      try {
        const data = await readFile(join(root, pad.endsWith('/') ? `${pad}index.html` : pad));
        res.writeHead(200, { 'content-type': TYPE[extname(pad)] || 'text/html', 'cache-control': 'no-store' }); res.end(data);
      } catch { res.writeHead(404); res.end(); }
    }).listen(port, '127.0.0.1', () => ok({ url: `http://localhost:${s.address().port}/`, stop: () => { s.close(); s.closeAllConnections(); } }));
  });
}
