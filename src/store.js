// Where pages live. With the server running they are shared files; without it, edits stay in this browser.
import { clean } from './wiki-core.js';
const K = 'sitv-wiki', H = 'sitv-history';
const read = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { throw new Error('This browser has no room left to save the page.'); } };
export async function openStore() {
  try {
    const r = await fetch('api/pages', { headers: { accept: 'application/json' } });
    if (r.ok && /json/.test(r.headers.get('content-type') || '')) { const pages = await r.json(); if (Array.isArray(pages)) return remote(pages); }
  } catch { /* no server here */ }
  return local();
}
function remote(pages) {
  const call = async (method, slug, body) => {
    let r; try { r = await fetch(`api/pages/${encodeURIComponent(slug)}`, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); } catch { throw new Error('The wiki server is not answering. Your words are still here; try saving again.'); }
    const v = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(v.error || 'That could not be saved.'), { theirs: v.page }); return v;
  };
  return { shared: true, pages, save: p => call('PUT', p.slug, p), remove: p => call('DELETE', p.slug, { rev: p.rev }), history: async s => (await fetch(`api/pages/${encodeURIComponent(s)}/history`)).json() };
}
async function local() {
  const seed = (await import('../content/seed.mjs')).default.map(p => ({ ...clean(p), rev: 1 })), mine = read(K);
  const all = new Map(seed.map(p => [p.slug, p])); for (const [s, p] of Object.entries(mine)) p ? all.set(s, p) : all.delete(s);
  const keep = p => { const h = read(H); h[p.slug] = [p, ...(h[p.slug] || [])].slice(0, 20); write(H, h); };
  const put = (slug, v) => { const m = read(K); m[slug] = v; write(K, m); };
  return {
    shared: false, pages: [...all.values()],
    async save(p) { const now = all.get(p.slug); if (now) keep(now); const v = { ...clean(p), rev: (now?.rev || 0) + 1, updated: new Date().toISOString() }; put(v.slug, v); all.set(v.slug, v); return v; },
    async remove(p) { keep(p); put(p.slug, null); all.delete(p.slug); },
    async history(s) { return read(H)[s] || []; }
  };
}
