// Serves the site and keeps the wiki pages as files in data/pages. No packages needed at run time.
import http from 'node:http';
import { promises as fs, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { clean, slugify } from './src/wiki-core.js';
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', ico: 'image/x-icon', woff2: 'font/woff2', json: 'application/json' };

export async function start({ port = 4870, host = '127.0.0.1', data = path.join(ROOT, 'data') } = {}) {
  const dir = path.join(data, 'pages'), hist = path.join(data, 'history');
  const file = slug => path.join(dir, `p-${encodeURIComponent(slug)}.json`);
  const write = async (f, v) => { const t = `${f}.${process.pid}.tmp`; await fs.writeFile(t, JSON.stringify(v, null, 2)); await fs.rename(t, f); };
  if (!existsSync(dir)) {
    await fs.mkdir(dir, { recursive: true });
    const seed = (await import('./content/seed.mjs')).default;
    for (const p of seed) { const c = clean(p); c.rev = 1; await write(file(c.slug), c); }
  }
  await fs.mkdir(hist, { recursive: true });
  const pages = new Map();
  for (const f of await fs.readdir(dir)) if (f.endsWith('.json')) {
    try { const p = clean(JSON.parse(await fs.readFile(path.join(dir, f), 'utf8'))); pages.set(p.slug, p); }
    catch (e) { console.error(`Skipped ${f}: ${e.message}`); }
  }
  const archive = async p => {
    const d = path.join(hist, `p-${encodeURIComponent(p.slug)}`); await fs.mkdir(d, { recursive: true });
    await write(path.join(d, `${String(p.rev).padStart(6, '0')}.json`), p);
  };
  let queue = Promise.resolve();
  const inTurn = job => (queue = queue.then(job, job));   // one save at a time
  const send = (res, code, v) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(v)); };
  const bodyOf = req => new Promise((ok, no) => {
    let n = 0; const parts = [];
    req.on('data', c => { if ((n += c.length) > 5e6) { no(new Error('That page is too long to save.')); req.destroy(); } else parts.push(c); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(parts).toString('utf8') || '{}')); } catch { no(new Error('The page could not be read.')); } });
    req.on('error', no);
  });
  const api = async (req, res, url) => {
    const slug = decodeURIComponent(url.pathname.split('/')[3] || ''), tail = url.pathname.split('/')[4];
    if (req.method === 'GET' && !slug) return send(res, 200, [...pages.values()]);
    if (req.method === 'GET' && tail === 'history') {
      const d = path.join(hist, `p-${encodeURIComponent(slugify(slug))}`), out = [];
      if (existsSync(d)) for (const f of (await fs.readdir(d)).filter(f => f.endsWith('.json')).sort().reverse().slice(0, 50)) out.push(JSON.parse(await fs.readFile(path.join(d, f), 'utf8')));
      return send(res, 200, out);
    }
    if (!['PUT', 'DELETE'].includes(req.method) || !slug) return send(res, 405, { error: 'Not supported.' });
    // Only this site's own pages may write.
    if (req.headers.origin !== `http://${req.headers.host}` && req.headers.origin !== `https://${req.headers.host}`) return send(res, 403, { error: 'Saving is only allowed from the site itself.' });
    if (!/^application\/json/.test(req.headers['content-type'] || '')) return send(res, 415, { error: 'Send the page as JSON.' });
    const sent = await bodyOf(req);
    return inTurn(async () => {
      const now = pages.get(slug);
      if (now && Number(sent.rev) !== now.rev) return send(res, 409, { error: 'Someone else saved this page while you were writing.', page: now });
      if (req.method === 'DELETE') {
        if (!now) return send(res, 404, { error: 'That page is already gone.' });
        await archive(now); await fs.unlink(file(slug)); pages.delete(slug); return send(res, 200, { ok: true });
      }
      const p = clean({ ...sent, slug, updated: new Date().toISOString() });
      if (p.slug !== slug) return send(res, 400, { error: 'That address is not valid.' });
      if (now) await archive(now);
      p.rev = (now?.rev || 0) + 1;
      await write(file(slug), p); pages.set(slug, p); send(res, 200, p);
    });
  };
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x');
      res.setHeader('x-content-type-options', 'nosniff');
      const name = (req.headers.host || '').replace(/:\d+$/, '');
      if (host === '127.0.0.1' && !['localhost', '127.0.0.1'].includes(name)) return send(res, 403, { error: 'This copy only answers on this computer.' });
      if (url.pathname === '/api/pages' || url.pathname.startsWith('/api/pages/')) return await api(req, res, url);
      const f = path.normalize(path.join(DIST, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname)));
      if (!f.startsWith(DIST + path.sep)) return send(res, 404, { error: 'Not found.' });
      const buf = await fs.readFile(f);
      res.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'no-cache' }); res.end(buf);
    } catch (e) {
      if (!res.headersSent) send(res, e.code === 'ENOENT' || e.code === 'EISDIR' ? 404 : 400, { error: e.code ? 'Not found.' : e.message });
    }
  });
  await new Promise((ok, no) => server.once('error', no).listen(port, host, ok));
  return server;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 4870;
  await start({ port });
  console.log(`Shots in the Void is running at http://localhost:${port}`);
}
