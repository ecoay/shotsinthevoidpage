// The rules of the wiki: how words become links. Shared by the page, the server and the tests.
const strip = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
/** Al-Harain, "al harain" and alharain are all the same word. */
export const key = s => strip(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
export const slugify = s => strip(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 80);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BRACKET = /\[([^\[\]|\n]{1,80})(?:\|([^\[\]\n]{1,120}))?\](?:\((https?:\/\/[^\s()]+)\))?/g;
const tidy = t => String(t || '').replace(/\[\[([^\[\]\n]+)\]\]/g, '[$1]');
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// \u0003 marks the end of the body, so a spoiler section never runs on into the facts and follow-ups.
export const textOf = p => [tidy(p.body), '\u0003', ...(p.facts || []).map(f => `${f[0]}: ${tidy(f[1])}`), ...(p.followups || []).map(f => tidy(f.text))].join('\n\n');

const ART = /^art\/[\w\-/]+\.(webp|png|jpg)$/;
const SPOILER = /^spoilers?\b/i;
export class Wiki {
  constructor(pages) { this.pages = new Map(pages.map(p => [p.slug, p])); this.index(); }
  index() {
    this.names = new Map();
    const words = [];
    for (const p of this.pages.values()) this.names.set(key(p.title), p.slug);
    for (const p of this.pages.values()) for (const a of p.aliases || []) if (key(a) && !this.names.has(key(a))) this.names.set(key(a), p.slug);
    for (const p of this.pages.values()) for (const n of [p.title, ...(p.aliases || [])]) if (n.length > 2) words.push(n);
    words.sort((a, b) => b.length - a.length);
    this.auto = words.length ? new RegExp(`(?<![\\p{L}\\p{N}])(${words.map(reEsc).join('|')})(?:s|es)?(?![\\p{L}\\p{N}])`, 'gu') : null;
    this.out = new Map(); this.back = new Map(); this.wanted = new Map();
    for (const p of this.pages.values()) {
      const seen = new Map();
      for (const l of this.scan(textOf(p))) {
        if (l.slug === p.slug) continue;
        const id = l.slug || key(l.term);
        if (!seen.has(id) || (l.bracket && !seen.get(id).bracket)) seen.set(id, l);
      }
      this.out.set(p.slug, [...seen.values()]);
      for (const [id, l] of seen) {
        const list = l.slug ? this.back : this.wanted;
        if (!list.has(id)) list.set(id, l.slug ? [] : { term: l.term, from: [] });
        (l.slug ? list.get(id) : list.get(id).from).push({ slug: p.slug, quote: l.quote, term: l.text });
      }
    }
  }
  /** Finds a page by any spelling of its name or other names, singular or plural. */
  find(term) {
    const k = key(term);
    return this.names.get(k) || (k.length > 3 && k.endsWith('s') && this.names.get(k.slice(0, -1))) || null;
  }
  /** Every link in some text: words in brackets, plus plain mentions of pages that exist. */
  scan(text) {
    const links = []; let hidden = false;
    for (let line of tidy(text).split('\n')) {
      line = line.replace(/\{\{art\/[^|{}]*\|?/g, '').replace(/\}\}|\|\|/g, ' ');
      if (line === '\u0003') hidden = false;
      else if (/^#{1,3}\s/.test(line)) hidden = SPOILER.test(line.replace(/^#+\s+/, ''));
      const plain = line.replace(BRACKET, (m, t, label) => label || t).replace(/\*+/g, '').replace(/^(#+|[-*>])\s+/, '');
      const quote = at => {
        if (hidden) return 'In a spoiler.';
        const parts = plain.match(/[^.!?]+[.!?”"]*\s*/g) || [plain];
        return (parts.find(s => s.includes(at)) || plain).trim();
      };
      const rest = line.replace(BRACKET, (m, t, label, url) => {
        if (!url && key(t)) links.push({ term: t.trim(), text: (label || t).trim(), slug: this.find(t), bracket: true, quote: quote((label || t).trim()) });
        return ' ';
      });
      if (this.auto) for (const m of rest.matchAll(this.auto)) links.push({ term: m[1], text: m[0], slug: this.find(m[1]), quote: quote(m[0]) });
    }
    return links;
  }
  inline(text, ctx) {
    const kept = [], keep = html => `\u0001${kept.push(html) - 1}\u0002`;
    const link = (slug, term, label) => slug === ctx.self ? esc(label)
      : slug ? `<a class="w" href="#w-${encodeURIComponent(slug)}" data-page="${esc(slug)}">${esc(label)}</a>`
        : `<a class="w new" href="#w-${encodeURIComponent(slugify(term))}" data-term="${esc(term)}">${esc(label)}</a>`;
    let s = tidy(text).replace(/[\u0001\u0002]/g, '').replace(BRACKET, (m, t, label, url) => {
      if (url) return keep(`<a class="x" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label || t)}</a>`);
      if (!key(t)) return m;
      const slug = this.find(t); if (slug) ctx.done.add(slug);
      return keep(link(slug, t.trim(), (label || t).trim()));
    });
    if (this.auto) s = s.replace(this.auto, (m, t) => {
      const slug = this.find(t);
      if (!slug || slug === ctx.self || ctx.done.has(slug)) return m;
      ctx.done.add(slug); return keep(link(slug, t, m));
    });
    s = esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(“"])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    return s.replace(/\u0001(\d+)\u0002/g, (m, i) => kept[i]);
  }
  render(text, self, ctx = { self, done: new Set() }) {
    const out = []; let fold = false;
    for (const block of tidy(text).replace(/\r/g, '').split(/\n{2,}/)) {
      const lines = block.split('\n').filter(l => l.trim());
      if (!lines.length) continue;
      const h = lines[0].match(/^(#{1,3})\s+(.*)/);
      if (h) {
        if (fold) out.push('</div></details>');
        fold = SPOILER.test(h[2]);
        out.push(fold ? `<details class="spoil"><summary>${esc(h[2])}</summary><div>` : `<h4>${this.inline(h[2], ctx)}</h4>`); lines.shift(); if (!lines.length) continue; }
      const pics = [...lines.join(' ').matchAll(/\{\{([^|{}]+)\|?([^{}]*)\}\}/g)].filter(m => ART.test(m[1]));
      if (pics.length && lines.every(l => l.trim().startsWith('{{'))) out.push(`<div class="figs n${Math.min(3, pics.length)}">${pics.map(m => { const caps = m[2].split('||'); return `<figure${caps.length > 1 ? ' class="pair"' : ''}><img src="${esc(m[1])}" alt="${esc(caps.join('. ').replace(BRACKET, (x, t, l) => l || t))}"><figcaption>${caps.map(c => `<span>${this.inline(c, { self, done: new Set() })}</span>`).join('')}</figcaption></figure>`; }).join('')}</div>`);
      else if (lines.every(l => /^[-*]\s/.test(l))) out.push(`<ul>${lines.map(l => `<li>${this.inline(l.slice(2), ctx)}</li>`).join('')}</ul>`);
      else if (lines.every(l => l.startsWith('>'))) out.push(`<blockquote>${lines.map(l => this.inline(l.replace(/^>\s?/, ''), ctx)).join('<br>')}</blockquote>`);
      else out.push(`<p>${lines.map(l => this.inline(l, ctx)).join('<br>')}</p>`);
    }
    if (fold) out.push('</div></details>');
    return out.join('');
  }
  search(q) {
    const k = key(q); if (!k) return [];
    const hits = [];
    for (const p of this.pages.values()) {
      const names = [p.title, ...(p.aliases || [])].map(key);
      const score = names[0] === k ? 6 : names.includes(k) ? 5 : names[0].startsWith(k) ? 4 : names.some(n => n.includes(k)) ? 3 : key(textOf(p)).includes(k) ? 1 : 0;
      if (score) hits.push([score, p]);
    }
    return hits.sort((a, b) => b[0] - a[0] || a[1].title.localeCompare(b[1].title)).map(h => h[1]);
  }
}
/** Puts brackets round the first plain use of some words. Returns null if they can't be found. */
export function bracket(body, words) {
  const w = words.trim(); if (!w || /[\[\]\n|]/.test(w)) return null;
  let at = -1;
  while ((at = body.indexOf(w, at + 1)) >= 0) {
    const before = body.slice(0, at), open = before.lastIndexOf('['), shut = before.lastIndexOf(']');
    if (open <= shut) return body.slice(0, at) + `[${w}]` + body.slice(at + w.length);
  }
  return null;
}
/** Checks a page before it is saved. Throws with a message a person can act on. */
export function clean(p) {
  const s = (v, n) => String(v ?? '').slice(0, n);
  const title = s(p.title, 80).replace(/[\[\]|\n]/g, '').trim();
  if (!key(title)) throw new Error('Give the page a name with at least one letter or number.');
  return {
    slug: slugify(p.slug || title), title, kind: s(p.kind, 40).trim() || 'Notes', note: s(p.note, 200),
    aliases: [...new Set((p.aliases || []).map(a => s(a, 80).replace(/[\[\]|\n]/g, '').trim()).filter(key))].slice(0, 30),
    image: ART.test(p.image || '') ? p.image : '',
    gallery: (p.gallery || []).filter(g => ART.test(g?.[0] || '')).slice(0, 40).map(g => [g[0], s(g[1], 160), s(g[2], 40)]),
    facts: (p.facts || []).slice(0, 30).map(f => [s(f[0], 60), s(f[1], 300)]),
    body: s(p.body, 60000).replace(/\r/g, ''),
    followups: (p.followups || []).slice(-500).map(f => ({ at: s(f.at, 40), text: s(f.text, 8000) })),
    updated: s(p.updated, 40), rev: Number(p.rev) || 0
  };
}
