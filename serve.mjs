// Local preview of the built site in dist/ (run `node build.mjs` first, or `npm start` to do both).
// PORT=3010 node serve.mjs
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleForm } from './worker.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' };

http.createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);

    // forms: same handler as Cloudflare. Without Resend keys set locally, submissions are printed here instead of emailed.
    if (p === '/api/form') {
      const body = await new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d)); });
      const request = new Request('http://localhost/api/form', { method: req.method, headers: { 'Content-Type': 'application/json' }, body: req.method === 'POST' ? body : undefined });
      const env = process.env.RESEND_API_KEY ? process.env : null;
      let out = env ? await handleForm(request, env) : null;
      if (!env) {
        const check = await handleForm(request.clone(), { RESEND_API_KEY: '', FORM_TO: '', FORM_FROM: '' }); // validation only
        out = check.status === 503 ? new Response('{"ok":true}', { headers: { 'Content-Type': 'application/json' } }) : check;
        console.log('[form, local preview: not emailed]', body);
      }
      res.writeHead(out.status, { 'Content-Type': 'application/json' }).end(await out.text());
      return;
    }

    // old-site redirects from dist/_redirects (Cloudflare applies the same file when live)
    const rules = (await readFile(path.join(root, '_redirects'), 'utf8').catch(() => '')).split(/\r?\n/).filter(l => l && !l.startsWith('#')).map(l => l.split(/\s+/));
    const hit = rules.find(([from]) => from.endsWith('*') ? p.startsWith(from.slice(0, -1)) : from === p);
    if (hit) { res.writeHead(+hit[2] || 301, { Location: hit[1] }).end(); return; }
    // folder URLs like /services/toothache/ serve that folder's index.html (same as Cloudflare)
    if (!p.endsWith('/') && !path.extname(p)) { res.writeHead(301, { Location: p + '/' }).end(); return; }
    const file = path.join(root, p.endsWith('/') ? p + 'index.html' : p);
    if (!file.startsWith(root + path.sep)) throw 0;
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' }).end(data);
  } catch { res.writeHead(404, { 'Content-Type': types['.html'] }).end(await readFile(path.join(root, '404.html')).catch(() => 'Not found')); }
}).listen(+(process.env.PORT ?? 3000), '127.0.0.1', function () { console.log('http://localhost:' + this.address().port); });
