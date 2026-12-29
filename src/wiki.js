import { Wiki, bracket, esc, key, slugify, textOf } from './wiki-core.js';
import { openStore } from './store.js';
import { sky, tone } from './sky.js';
const KINDS = ['Games', 'People', 'Species', 'Wildlife', 'Classes', 'Factions', 'Places', 'Things', 'Events', 'Wayward Souls'];
const when = s => { const d = new Date(s); return s && !isNaN(d) ? d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
const drafts = { get: s => { try { return JSON.parse(localStorage.getItem(`sitv-draft-${s}`)); } catch { return null; } }, set: (s, v) => { try { localStorage.setItem(`sitv-draft-${s}`, JSON.stringify(v)); } catch { /* full */ } }, drop: s => { try { localStorage.removeItem(`sitv-draft-${s}`); } catch { /* blocked */ } } };

export async function mountWiki(root) {
  const store = await openStore(), wiki = new Wiki(store.pages), subs = [];
  let view = { at: 'home' };
  root.innerHTML = `<div class="w-top"><h2><a href="#wiki">Wiki</a></h2>
    <div class="find"><input type="search" id="q" placeholder="Search, or name a new page" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="hits" aria-label="Search the wiki"><div class="hits" id="hits" role="listbox" hidden></div></div></div>
    ${store.shared ? '' : '<p class="notice">This copy has no wiki server behind it, so anything you write is saved in this browser only.</p>'}
    <div class="w-grid"><nav class="idx" aria-label="Wiki pages"></nav><div class="mid"></div><aside class="side"></aside></div>`;
  const $ = s => root.querySelector(s), mid = $('.mid'), side = $('.side'), idx = $('.idx'), q = $('#q'), hits = $('#hits'), card = document.getElementById('card'), toastEl = document.getElementById('toast');
  let tt; const toast = m => { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 3600); };
  const linkTo = p => `<a class="w" href="#w-${encodeURIComponent(p.slug)}" data-page="${esc(p.slug)}">${esc(p.title)}</a>`;
  const missing = term => [...wiki.wanted.values()].find(v => slugify(v.term) === term || key(v.term) === key(term));
  const go = (slug, edit) => { view = { at: 'page', slug, edit }; const h = `#w-${encodeURIComponent(slug)}`; if (location.hash !== h) history.pushState(null, '', h); draw(); top(); };
  const top = () => root.scrollIntoView({ behavior: 'instant', block: 'start' });

  /* Saving */
  async function save(p, said) {
    const v = await store.save(p); wiki.pages.set(v.slug, v); wiki.index(); subs.forEach(f => f()); if (said) toast(said); return v;
  }
  const fail = e => toast(e.message);

  /* Index */
  function index() {
    const kinds = [...new Set([...KINDS, ...[...wiki.pages.values()].map(p => p.kind)])], open = wiki.pages.get(view.slug)?.kind;
    const was = new Set([...idx.querySelectorAll('details[open]')].map(d => d.dataset.k)), wasOpen = idx.classList.contains('open');
    idx.innerHTML = `<p style="margin:0 0 14px;display:flex;gap:8px"><button class="w-btn" data-do="new" type="button">New page</button><button class="w-btn menu" data-do="menu" type="button" aria-expanded="${wasOpen}">All pages</button></p><div class="all">` + kinds.map(k => {
      const ps = [...wiki.pages.values()].filter(p => p.kind === k).sort((a, b) => a.title.localeCompare(b.title)); if (!ps.length) return '';
      return `<details data-k="${esc(k)}" ${was.has(k) || k === open ? 'open' : ''}><summary>${esc(k)}</summary><ul>${ps.map(p => `<li><a href="#w-${encodeURIComponent(p.slug)}" data-page="${esc(p.slug)}" ${p.slug === view.slug ? 'aria-current="page"' : ''}>${esc(p.title)}</a></li>`).join('')}</ul></details>`;
    }).join('') + (wiki.wanted.size ? `<details data-k="*" ${was.has('*') ? 'open' : ''}><summary>Not written yet</summary><ul>${[...wiki.wanted.values()].map(v => `<li><a href="#w-${encodeURIComponent(slugify(v.term))}" data-term="${esc(v.term)}">${esc(v.term)}</a></li>`).join('')}</ul></details>` : '') + '</div>';
  }

  /* Home */
  function home() {
    const ps = [...wiki.pages.values()], recent = ps.filter(p => p.updated).sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 8), hub = ps.map(p => [p, (wiki.back.get(p.slug) || []).length]).sort((a, b) => b[1] - a[1]).slice(0, 8);
    root.classList.add('at-home'); side.hidden = true; $('.w-grid').style.gridTemplateColumns = '';
    mid.innerHTML = `<div class="sky"><canvas aria-label="A star chart of every page and the links between them. The list of pages beside it has the same links."></canvas><p class="key">${[...new Set(ps.map(p => p.kind))].sort((a, b) => KINDS.indexOf(a) - KINDS.indexOf(b)).map(k => `<span><i style="background:${tone(k)}"></i>${esc(k)}</span>`).join('')}</p></div>
      <div class="home"><section><h4>Not written yet</h4>${wiki.wanted.size ? `<ul>${[...wiki.wanted.values()].sort((a, b) => b.from.length - a.from.length).slice(0, 10).map(v => `<li><a class="w new" href="#w-${encodeURIComponent(slugify(v.term))}" data-term="${esc(v.term)}">${esc(v.term)}</a> <small>${v.from.length} ${v.from.length === 1 ? 'mention' : 'mentions'}</small></li>`).join('')}</ul>` : '<p class="hint">Every bracketed word has a page. Put a new one in brackets and it will show up here.</p>'}</section>
      <section><h4>${recent.length ? 'Latest changes' : 'How it works'}</h4>${recent.length ? `<ul>${recent.map(p => `<li>${linkTo(p)} <small>${esc(when(p.updated))}</small></li>`).join('')}</ul>` : '<p class="hint">Write a word in [brackets] and it becomes a page. Mention a page anywhere and the two link to each other. You can also select words in an article and turn them into a page.</p>'}</section>
      <section><h4>Most mentioned</h4><ul>${hub.map(([p, n]) => `<li>${linkTo(p)} <small>${n}</small></li>`).join('')}</ul></section></div>`;
    sky(mid.querySelector('canvas'), wiki, go);
  }

  /* Mentions and the small star chart beside an article */
  function mentions(from, title) {
    const names = new Map(from.map(f => [f.slug, f])), out = [...new Set((wiki.out.get(view.slug) || []).filter(l => l.slug).map(l => l.slug))];
    const ring = [...new Set([...names.keys(), ...out])].filter(s => wiki.pages.has(s)).slice(0, 11), R = 96;
    const map = ring.length ? `<svg viewBox="-150 -125 300 250" role="img" aria-label="Pages linked with ${esc(title)}">${ring.map((s, i) => { const p = wiki.pages.get(s), a = i / ring.length * 6.283 - 1.2, x = Math.cos(a) * R, y = Math.sin(a) * R * 0.92; return `<a href="#w-${encodeURIComponent(s)}" data-page="${esc(s)}"><line x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${tone(p.kind)}" stroke-opacity=".38"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${tone(p.kind)}"/><text x="${x.toFixed(1)}" y="${(y + (y > 0 ? 19 : -11)).toFixed(1)}" text-anchor="middle">${esc(p.title.length > 17 ? p.title.slice(0, 16) + '…' : p.title)}</text></a>`; }).join('')}<circle r="8" fill="#fff"/></svg>` : '';
    return `${map ? `<section>${map}</section>` : ''}<section><h4>Mentioned in</h4>${from.length ? from.slice(0, 40).map(f => { const p = wiki.pages.get(f.slug); return `<a class="q" href="#w-${encodeURIComponent(f.slug)}" data-page="${esc(f.slug)}" data-nocard><b>${esc(p.title)}</b><span>${esc(f.quote.length > 170 ? f.quote.slice(0, 168) + '…' : f.quote)}</span></a>`; }).join('') : '<p class="hint">Nothing mentions this yet. Use its name in another page and it will show up here.</p>'}</section>`;
  }

  /* Pictures, in steps from the first idea to the current design when a page says which is which */
  function pictures(p) {
    const steps = [...new Set(p.gallery.map(g => g[2]))], one = steps.length < 2;
    const pic = (g, i) => `<button type="button" data-g="${i}"><img src="${esc(g[0])}" alt="" loading="lazy"><span>${esc(g[1])}</span></button>`;
    return `<section class="gal${one ? '' : ' steps'}"><h4>${one ? 'Pictures' : steps.includes('First generation') ? 'Every generation, from first to newest' : /^New generation/.test(steps.at(-1)) ? 'From concept to current' : 'How it changed'}</h4>${one ? `<div>${p.gallery.map(pic).join('')}</div>`
      : `<ol>${steps.map(s => `<li><h5>${esc(s || 'Other')}</h5><div>${p.gallery.map((g, i) => g[2] === s ? pic(g, i) : '').join('')}</div></li>`).join('')}</ol>`}</section>`;
  }
  /* A picture, large. Arrow keys and the side buttons move through the page's pictures. */
  function look(p, i, from) {
    const d = document.createElement('dialog'), n = p.gallery.length; d.className = 'look'; d.setAttribute('aria-label', `Pictures of ${p.title}`);
    d.innerHTML = `<figure><img alt=""><figcaption aria-live="polite"></figcaption></figure><button type="button" class="w-btn" data-m="-1">Previous</button><button type="button" class="w-btn" data-m="1">Next</button><button type="button" class="w-btn" data-m="0">Close</button>`;
    const show = k => { i = (k + n) % n; const [src, cap, step] = p.gallery[i], text = step ? `${step}: ${cap[0].toLowerCase() === cap[0] || /^(3D|[A-Z][a-z]+ [A-Z])/.test(cap) ? cap : cap[0].toLowerCase() + cap.slice(1)}` : cap, im = d.querySelector('img'); im.src = src; im.alt = `${p.title}: ${text}`; d.querySelector('figcaption').textContent = `${text}${n > 1 ? ` (${i + 1} of ${n})` : ''}`; };
    if (n < 2) d.querySelectorAll('[data-m="1"],[data-m="-1"]').forEach(b => b.remove());
    d.onclick = e => { const m = e.target.closest('[data-m]')?.dataset.m; if (m === '0' || e.target === d || e.target.tagName === 'FIGURE') d.close(); else if (m) show(i + +m); };
    d.onkeydown = e => { const m = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (m) { e.preventDefault(); show(i + m); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); d.close(); } };
    d.onclose = () => { d.remove(); from.focus({ preventScroll: true }); };
    document.body.append(d); show(i); d.showModal();
  }

  /* Article */
  function article(p) {
    const named = n => p.facts.find(f => f[0] === n)?.[1], was = named('Original game name'), today = named('Name today'), show = t => wiki.inline(t, { self: p.slug, done: new Set() });
    const names = was && today ? `<div class="names"><p><span>Name in the original game, 2002 to 2011</span><b>${show(was)}</b></p><p class="now"><span>Name today</span><b>${show(today)}</b></p></div>` : '';
    const rows = names ? p.facts.filter(f => f[0] !== 'Original game name' && f[0] !== 'Name today') : p.facts;
    const facts = rows.length ? `<dl class="facts">${rows.map(f => `<dt>${esc(f[0])}</dt><dd>${wiki.inline(f[1], { self: p.slug, done: new Set() })}</dd>`).join('')}</dl>` : '';
    mid.innerHTML = `<article class="art cut"><header><div><h3 class="title">${esc(p.title)}</h3><p class="aka">${esc(p.kind)}${p.aliases.length ? `, also ${esc(p.aliases.join(', '))}` : ''}</p>${names}${facts}</div>${p.image ? `<img class="pic ${/old\/(scav|symb|psio|lcf)/.test(p.image) ? 'badge' : ''}" src="${esc(p.image)}" alt="${esc(p.title)}">` : ''}</header>
      <div class="text">${wiki.render(p.body, p.slug) || '<p class="hint">This page is empty.</p>'}</div>
      ${p.gallery?.length ? pictures(p) : ''}
      ${p.note || p.updated ? `<p class="meta">${esc([p.note && `${p.note}.`, p.updated && `Changed ${when(p.updated)}.`].filter(Boolean).join(' '))}</p>` : ''}
      <p class="tools"><button class="w-btn" data-do="edit" type="button">Edit</button><button class="w-btn" data-do="history" type="button">History</button><button class="w-btn bad" data-do="delete" type="button">Delete</button></p>
      <div class="fu"><h4>Follow-ups</h4>${p.followups.map((f, i) => `<div class="one"><time>${esc(when(f.at))}</time><button class="drop" type="button" data-do="drop" data-i="${i}">Remove</button>${wiki.render(f.text, p.slug)}</div>`).join('')}
      <form id="fu"><label><span class="hint">Add what you know. Names in [brackets] become pages.</span><textarea name="text" required maxlength="8000"></textarea></label><div class="strip"></div><button class="w-btn main">Add follow-up</button></form></div></article>`;
    mid.querySelector('.gal')?.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) look(p, +b.dataset.g, b); });
    side.hidden = false; side.innerHTML = mentions(wiki.back.get(p.slug) || [], p.title);
    const ta = mid.querySelector('textarea'); suggest(ta, mid.querySelector('.strip')); const id = `${p.slug}~follow`; ta.value = drafts.get(id) || ''; ta.oninput = () => ta.value ? drafts.set(id, ta.value) : drafts.drop(id);
    ta.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); ta.form.requestSubmit(); } };
    let busy = false;
    mid.querySelector('#fu').onsubmit = async e => { e.preventDefault(); const text = ta.value.trim(); if (!text || busy) return; busy = true; try { await save({ ...p, followups: [...p.followups, { at: new Date().toISOString(), text }] }, 'Follow-up added'); drafts.drop(id); draw(); } catch (x) { busy = false; clash(x, p.slug); } };
  }
  /** Someone else saved first: take their page, keep these words as a draft. */
  function clash(x, slug) { if (x.theirs) { wiki.pages.set(slug, x.theirs); wiki.index(); subs.forEach(f => f()); if (view.edit) return x.theirs; draw(); toast('Someone changed this page a moment ago. It is up to date now; your words are kept, so try again.'); } else fail(x); }

  /* A bracketed word nobody has written about */
  function unwritten(slug) {
    const w = missing(slug), title = (w?.term || decodeURIComponent(slug).replace(/-/g, ' ')).replace(/^./, c => c.toUpperCase());
    editor({ slug: '', title, kind: 'Notes', aliases: [], facts: [], body: '', followups: [], note: '', image: '', rev: 0 }, w?.from || []);
  }

  /* Editor */
  function suggest(ta, strip) {
    const word = () => { const m = ta.value.slice(0, ta.selectionStart).match(/\[([^\[\]\n|]{0,60})$/); return m && { w: m[1], at: ta.selectionStart - m[1].length }; };
    const put = t => { const c = word(); if (!c) return; const end = ta.selectionStart, shut = ta.value[end] === ']' ? 1 : 0; ta.setRangeText(`${t}]`, c.at, end + shut, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); };
    const show = () => { const c = word(); if (!c) { strip.innerHTML = ''; return; } const found = c.w ? wiki.search(c.w).filter(p => [p.title, ...p.aliases].some(n => key(n).includes(key(c.w)))).slice(0, 6) : []; strip.innerHTML = found.map(p => `<button type="button" data-t="${esc(p.title)}">${esc(p.title)}</button>`).join('') + (key(c.w) && !wiki.find(c.w) ? `<button type="button" class="n" data-t="${esc(c.w)}">New page: ${esc(c.w)}</button>` : ''); };
    strip.onpointerdown = e => e.preventDefault(); strip.onclick = e => { const b = e.target.closest('button'); if (b) put(b.dataset.t); };
    for (const ev of ['input', 'click', 'keyup']) ta.addEventListener(ev, show);
    ta.addEventListener('keydown', e => { const b = strip.querySelector('button'); if (e.key === 'Tab' && !e.shiftKey && b && word()?.w) { e.preventDefault(); put(b.dataset.t); } });
  }
  function editor(p, from) {
    const isNew = !p.rev, id = isNew ? `new-${slugify(p.title)}` : p.slug, d = drafts.get(id), start = d ? { ...p, ...d } : p;
    const kinds = [...new Set([...KINDS, 'Notes', ...[...wiki.pages.values()].map(x => x.kind)])];
    mid.innerHTML = `<form class="art cut ed"><h3 class="title">${isNew ? 'New page' : `Edit ${esc(p.title)}`}</h3>
      ${d ? '<p class="notice">This is the draft you left. <button type="button" class="w-btn" data-do="undraft">Discard draft</button></p>' : ''}
      <div class="two"><label><span>Name</span><input name="title" required maxlength="80" value="${esc(start.title)}"></label><label><span>Kind</span><input name="kind" list="kinds" maxlength="40" value="${esc(start.kind)}"><datalist id="kinds">${kinds.map(k => `<option value="${esc(k)}">`).join('')}</datalist></label></div>
      <div class="split"><div><label><span>Article. Put a word in [brackets] to give it a page.</span><textarea class="body" name="body">${esc(start.body)}</textarea></label><div class="strip"></div></div><div class="prev"><div class="text"></div></div></div>
      <p class="opens"></p>
      <details ${start.aliases.length || start.facts.length ? 'open' : ''}><summary>Other names and facts</summary><div class="two" style="margin-top:12px"><label><span>Facts, one on each line, like Height: 6'2</span><textarea name="facts" rows="6">${esc(start.facts.map(f => `${f[0]}: ${f[1]}`).join('\n'))}</textarea></label><label><span>Other names, one on each line</span><textarea name="aliases" rows="6">${esc(start.aliases.join('\n'))}</textarea></label></div></details>
      <p class="tools" style="margin:0"><button class="w-btn main">Save page</button><button class="w-btn" type="button" data-do="cancel">Cancel</button></p></form>`;
    side.hidden = false; side.innerHTML = isNew ? mentions(from, p.title) : mentions(wiki.back.get(p.slug) || [], p.title);
    const f = mid.querySelector('form'), ta = f.elements.body, strip = f.querySelector('.strip'); let base = p, busy = false;
    const read = () => ({ title: f.elements.title.value.trim(), kind: f.elements.kind.value.trim(), body: ta.value, aliases: f.elements.aliases.value.split('\n').map(s => s.trim()).filter(Boolean), facts: f.elements.facts.value.split('\n').filter(s => s.trim()).map(l => { const i = l.indexOf(':'); return i < 0 ? [l.trim(), ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }) });
    const show = () => {
      const v = read(); f.querySelector('.prev .text').innerHTML = wiki.render(v.body, p.slug) || '<p class="hint">The page shows here as you write.</p>';
      const seen = new Map(wiki.scan(textOf({ ...v, followups: [] })).filter(l => l.slug !== p.slug && key(l.term) !== key(v.title)).map(l => [l.slug || key(l.term), l])), all = [...seen.values()], list = (a, n) => a.slice(0, n).map(l => l.slug ? wiki.pages.get(l.slug).title : l.term).join(', ') + (a.length > n ? ` and ${a.length - n} more` : '');
      const old = all.filter(l => l.slug), fresh = all.filter(l => !l.slug); f.querySelector('.opens').textContent = [old.length && `Links to ${list(old, 8)}.`, fresh.length && `Opens new pages for ${list(fresh, 8)}.`].filter(Boolean).join(' ');
    };
    f.oninput = () => { drafts.set(id, read()); show(); };
    suggest(ta, strip); show();
    const leave = () => { drafts.drop(id); view.edit = false; if (isNew && !wiki.pages.has(view.slug)) { from.length ? go(from[0].slug) : (history.pushState(null, '', '#wiki'), view = { at: 'home' }, draw()); } else draw(); };
    f.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); f.requestSubmit(); } else if (e.key === 'Escape') { const v = read(); if (v.body === p.body && v.title === p.title) leave(); else toast('Press Cancel to throw these changes away.'); } };
    f.onclick = e => { const a = e.target.closest('[data-do]')?.dataset.do; if (a === 'cancel') { e.stopPropagation(); leave(); } if (a === 'undraft') { e.stopPropagation(); drafts.drop(id); draw(); } };
    f.onsubmit = async e => {
      e.preventDefault(); if (busy) return; const v = read(), slug = isNew ? slugify(v.title) : p.slug;
      if (!key(v.title)) return toast('Give the page a name with at least one letter or number.');
      const taken = wiki.names.get(key(v.title)); if (taken && taken !== slug || isNew && wiki.pages.has(slug)) return toast(`${wiki.pages.get(taken || slug).title} already goes by that name.`);
      if (!isNew && key(v.title) !== key(p.title) && !v.aliases.some(a => key(a) === key(p.title))) v.aliases.push(p.title);   // old links keep working
      if (isNew && from.length && key(v.title) !== key(p.title)) v.aliases.push(p.title);
      busy = true;
      try { const s = await save({ ...base, ...v, slug }, 'Page saved'); drafts.drop(id); view = { at: 'page', slug: s.slug }; history.replaceState(null, '', `#w-${encodeURIComponent(s.slug)}`); draw(); top(); }
      catch (x) { busy = false; const t = clash(x, slug); if (t) { base = t; toast('Someone changed this page while you were writing. Save again to put yours on top; theirs stays in the history.'); } }
    };
    (isNew && start.title ? ta : isNew ? f.elements.title : ta).focus({ preventScroll: true });
  }

  function draw() {
    card.hidden = true; make.hidden = true; root.classList.remove('at-home'); index(); idx.classList.remove('open');
    const p = view.slug && wiki.pages.get(view.slug);
    document.title = view.at === 'page' ? `${p?.title || missing(view.slug)?.term || 'New page'}, Shots in the Void` : 'Shots in the Void';
    if (view.at === 'home') return home();
    if (view.at === 'new') return editor({ slug: '', title: view.title || '', kind: 'Notes', aliases: [], facts: [], body: '', followups: [], note: '', image: '', rev: 0 }, []);
    if (!p) { const other = wiki.find(decodeURIComponent(view.slug)); if (other) { view.slug = other; return draw(); } return unwritten(view.slug); }
    view.edit ? editor(p, []) : article(p);
  }

  /* Dialogs */
  function dialog(html) { const d = document.createElement('dialog'); d.innerHTML = html; document.body.append(d); d.onclose = () => d.remove(); d.onclick = e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }; d.showModal(); return d; }
  const acts = {
    new() { view = { at: 'new' }; draw(); top(); },
    menu() { const o = idx.classList.toggle('open'); idx.querySelector('.menu').setAttribute('aria-expanded', o); },
    edit() { view.edit = true; draw(); top(); },
    async drop(b) { const p = wiki.pages.get(view.slug); try { await save({ ...p, followups: p.followups.filter((_, i) => i !== +b.dataset.i) }, 'Follow-up removed. History still has it.'); draw(); } catch (x) { clash(x, p.slug); } },
    async history() {
      const p = wiki.pages.get(view.slug); let h = []; try { h = await store.history(p.slug); } catch { return toast('The history could not be loaded. Try again.'); }
      const d = dialog(`<h4>History of ${esc(p.title)}</h4>${h.length ? h.map((v, i) => `<div class="rev"><span>${esc(v.updated ? new Date(v.updated).toLocaleString() : 'As first written')}<br><small class="hint">${esc(v.body.replace(/\s+/g, ' ').slice(0, 90))}</small></span><button class="w-btn" data-i="${i}" type="button">Restore</button></div>`).join('') : '<p>No earlier versions. Each save adds one here.</p>'}<p class="tools"><button class="w-btn" data-close type="button">Close</button></p>`);
      d.addEventListener('click', async e => { const b = e.target.closest('[data-i]'); if (!b) return; try { await save({ ...h[+b.dataset.i], rev: p.rev }, 'Earlier version restored'); d.close(); draw(); } catch (x) { d.close(); clash(x, p.slug); } });
    },
    delete() {
      const p = wiki.pages.get(view.slug), n = (wiki.back.get(p.slug) || []).length;
      const d = dialog(`<h4>Delete ${esc(p.title)}?</h4><p>${n ? `${n} ${n === 1 ? 'page mentions' : 'pages mention'} it. Where the name is in brackets, it goes back to being unwritten.` : 'No other page mentions it.'} The last version stays in the history.</p><p class="tools"><button class="w-btn bad" data-yes type="button">Delete page</button><button class="w-btn" data-close type="button">Keep it</button></p>`);
      d.querySelector('[data-yes]').onclick = async () => { d.close(); try { await store.remove(p); wiki.pages.delete(p.slug); wiki.index(); subs.forEach(f => f()); history.pushState(null, '', '#wiki'); view = { at: 'home' }; draw(); toast('Page deleted'); } catch (x) { clash(x, p.slug); } };
    }
  };
  root.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && acts[b.dataset.do]) acts[b.dataset.do](b); });

  /* Links anywhere on the site open the wiki */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-page],a[data-term]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault(); go(a.dataset.page || slugify(a.dataset.term));
  });
  const route = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* odd address */ } if (h.startsWith('w-')) { view = { at: 'page', slug: h.slice(2) }; draw(); top(); } else if (h === 'wiki') { view = { at: 'home' }; draw(); } };
  addEventListener('hashchange', route); addEventListener('popstate', route);

  /* Hover cards */
  let ct; const hover = matchMedia('(hover: hover)').matches;
  if (hover) {
    document.addEventListener('pointerover', e => {
      const a = e.target.closest?.('a.w,.see a[data-page]'); clearTimeout(ct); if (!a) { card.hidden = true; return; }
      ct = setTimeout(() => {
        const p = wiki.pages.get(a.dataset.page), w = !p && missing(a.dataset.term || '');
        if (p) { const say = p.body.replace(/^(#|>|-|\{\{).*$/gm, '').replace(/\[([^\]|]+)(\|([^\]]+))?\]/g, (m, t, x, l) => l || t).replace(/\*/g, '').trim(); card.innerHTML = `${p.image ? `<img src="${esc(p.image)}" alt="">` : ''}<b>${esc(p.title)}</b><p>${esc(say.length > 170 ? say.slice(0, 168).replace(/\s\S*$/, '') + '…' : say)}</p>`; }
        else if (a.dataset.term) card.innerHTML = `<b>${esc(a.dataset.term)}</b><p>Not written yet${w ? `, but ${w.from.length} ${w.from.length === 1 ? 'page mentions' : 'pages mention'} it` : ''}. Open it to start the page.</p>`; else return;
        card.hidden = false; const r = a.getBoundingClientRect(), h = card.offsetHeight; card.style.left = `${Math.max(10, Math.min(innerWidth - 312, r.left))}px`; card.style.top = `${r.bottom + h + 16 < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8)}px`;
      }, 260);
    });
    addEventListener('scroll', () => { clearTimeout(ct); card.hidden = true; }, { passive: true });
  }

  /* Select words, make a page */
  const make = document.createElement('button'); make.id = 'make'; make.type = 'button'; make.className = 'w-btn main'; make.textContent = 'Make this a page'; make.hidden = true; document.body.append(make);
  document.addEventListener('selectionchange', () => {
    const s = getSelection(), t = String(s).trim(), n = s.anchorNode?.parentElement?.closest('.text, .fu .one'), p = wiki.pages.get(view.slug);
    if (!t || t.length > 80 || t.includes('\n') || !n || !root.contains(n) || !p || view.edit) { make.hidden = true; return; }
    const r = s.getRangeAt(0).getBoundingClientRect(); make.hidden = false; make.textContent = wiki.find(t) ? `Link to ${wiki.pages.get(wiki.find(t)).title}` : 'Make this a page'; make.style.left = `${Math.max(8, Math.min(innerWidth - 220, r.left)) + scrollX}px`; make.style.top = `${r.bottom + scrollY + 8}px`; make.dataset.t = t;
  });
  make.onpointerdown = e => e.preventDefault();
  make.onclick = async () => {
    const p = wiki.pages.get(view.slug), t = make.dataset.t; let next = null; const body = bracket(p.body, t);
    if (body) next = { ...p, body }; else { const i = p.followups.findIndex(f => bracket(f.text, t)); if (i >= 0) next = { ...p, followups: p.followups.map((f, j) => j === i ? { ...f, text: bracket(f.text, t) } : f) }; }
    getSelection().removeAllRanges(); make.hidden = true;
    if (!next) return toast(wiki.find(t) ? 'Those words are already linked.' : 'Select plain words from one sentence, without a link inside.');
    try { await save(next); go(wiki.find(t) || slugify(t)); } catch (x) { clash(x, p.slug); }
  };

  /* Search */
  let sel = 0; const opts = () => [...hits.querySelectorAll('button')];
  const mark = () => opts().forEach((b, i) => { b.setAttribute('aria-selected', i === sel); if (i === sel) b.scrollIntoView({ block: 'nearest' }); });
  const shut = () => { hits.hidden = true; q.setAttribute('aria-expanded', 'false'); };
  const find = () => { const t = q.value.trim(); sel = 0; if (!key(t)) return shut(); const r = wiki.search(t).slice(0, 12); hits.innerHTML = r.map(p => `<button type="button" role="option" data-s="${esc(p.slug)}">${esc(p.title)}<small>${esc(p.kind)}</small></button>`).join('') + (wiki.find(t) ? '' : `<button type="button" role="option" data-new="${esc(t)}">Start a page called ${esc(t)}<small>New</small></button>`); hits.hidden = false; q.setAttribute('aria-expanded', 'true'); mark(); };
  const pick = b => { if (!b) return; shut(); q.value = ''; if (b.dataset.s) go(b.dataset.s); else { view = { at: 'new', title: b.dataset.new }; draw(); top(); } };
  q.oninput = find; q.onfocus = find; q.onblur = () => setTimeout(shut, 150); hits.onpointerdown = e => e.preventDefault(); hits.onclick = e => pick(e.target.closest('button'));
  q.onkeydown = e => { const n = opts().length; if (e.key === 'ArrowDown' && n) { e.preventDefault(); sel = (sel + 1) % n; mark(); } else if (e.key === 'ArrowUp' && n) { e.preventDefault(); sel = (sel - 1 + n) % n; mark(); } else if (e.key === 'Enter') { e.preventDefault(); pick(opts()[sel]); } else if (e.key === 'Escape') { q.value = ''; shut(); q.blur(); } };
  document.addEventListener('keydown', e => { if (e.key === '/' && !e.target.closest?.('input,textarea,select,dialog')) { e.preventDefault(); if (root.getBoundingClientRect().top > innerHeight * 0.5) top(); q.focus(); } });

  if (location.hash.startsWith('#w-')) requestAnimationFrame(() => { route(); setTimeout(top, 60); }); else draw();
  return { wiki, on: f => subs.push(f) };
}
