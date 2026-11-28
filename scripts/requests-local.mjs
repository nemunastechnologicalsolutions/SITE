// Local-only static preview and captured mail transport. Never sends email.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { handleRequest } from '../functions/api/request-solution.js';
const root = resolve('dist');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost:4321');
    if (url.pathname === '/api/request-solution') {
      const chunks = [];
      for await (const chunk of req) { chunks.push(chunk); if (chunks.reduce((n, b) => n + b.length, 0) > 20000) { res.writeHead(413).end(); return; } }
      const request = new Request(url, { method: req.method, headers: req.headers, ...(req.method === 'POST' ? { body: Buffer.concat(chunks) } : {}) });
      const response = await handleRequest(request, { RESEND_API_KEY: 'local-capture', REQUEST_FROM_EMAIL: 'NTS <local@example.com>' }, async (_url, options) => {
        console.log('\nLOCAL CAPTURE — NO EMAIL SENT\n', JSON.stringify(JSON.parse(options.body), null, 2));
        return Response.json({ id: 'local-capture' });
      });
      res.writeHead(response.status, Object.fromEntries(response.headers)).end(await response.text()); return;
    }
    let file = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    if (!extname(file)) file = resolve(file, 'index.html');
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(await readFile(file));
  } catch { res.writeHead(404).end('Not found'); }
}).listen(4321, '127.0.0.1', () => console.log('Local capture preview: http://localhost:4321/request-a-solution/ — no email is sent.'));
