import { mountWiki } from './wiki.js';
import { glass } from './glass.js';
import { esc } from './wiki-core.js';
const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const CREW = ['sarge', 'briggs', 'lamar', 'nurse-alex', 'sanguina', 'uncle-x', 'varduc', 'saro', 'gowry', 'kyv', 'undara', 'ayana'];
const CLEARING = ['selee', 'demo', 'broc', 'dink', 'donk'];
const LINES = { selee: 'One target. One shot.', demo: 'Let me swing first.', broc: 'Do not let him near the chemicals.', dink: 'Every lock has a flaw.', donk: 'Takes the loud option.', sarge: 'Spent half his life shouting through a locked door.', briggs: 'Flies the drones. Has a backup hat.', lamar: 'Longest shot on the crew. Busy on Thursdays.', 'nurse-alex': 'Will patch you up and ask if you ate.', sanguina: 'Leaves knives behind on purpose.', 'uncle-x': 'Says the third rib is crooked. He’s right.', varduc: 'Speaks for the people nobody wanted.', saro: 'Would like the cats saved too.', gowry: 'Twelve pockets, one white eye.', kyv: 'Was a slave in the mines. Isn’t now.', undara: 'Efficiency is mercy.', ayana: 'Writes down what really happened.' };
/** Who plays each class today, shown with the old badges. */
const TODAY = { saboteur: ['sanguina', 'kyv', 'broc'], symbologist: ['saro'], psionic: ['gowry', 'voori-sub'], combatant: ['demo', 'ayana'], enforcer: ['sarge'] };
/** Old badge to today’s class. This is the only place the pairing is set. */
const BADGES = [
  { page: 'scavenger-type', name: 'Scavenger Type', art: 'scavenger', now: ['saboteur'], say: 'Two pistols, a switchblade and whatever was in your pockets.' },
  { page: 'symbology', name: 'Symbology', art: 'symbology', now: ['symbologist'], say: 'The marks on your skin were never only marks.' },
  { page: 'psionics', name: 'Psionics', art: 'psionics', now: ['psionic'], say: 'You bent the spoons. Now it is people’s minds.' },
  { page: 'landing-crew-forces', name: 'Landing Crew Forces', art: 'lcf', now: ['combatant', 'enforcer'], say: 'You were first out of the door when the ships came down.' }
];
const FILM = [['street', 'A street scene', 'alorian'], ['hologram', 'Around the hologram table', 'wayward-souls'], ['rogues', 'The rogue classes', 'scavenger-type'], ['tompkin', 'Tompkin', 'phylon-h'], ['alorian', 'Alorian', 'alorian'], ['nicodemus', 'Nicodemus', 'demo'], ['clone', 'Clone, now Vatkin', 'vatkin'], ['talvis', 'Talvis', 'wayward-souls'], ['../g/wayward-souls-1', 'The original Psionic', 'psionics']];

const { wiki, on } = await mountWiki($('#wiki'));
const page = slug => wiki.pages.get(slug);
function crew() {
  for (const [id, who] of [['#crew', CREW], ['#clearing', CLEARING]]) $(id).innerHTML = who.filter(page).map((s, i) => { const p = page(s); return `<a href="#w-${s}" data-page="${s}" class="${i ? '' : 'on'}"><img src="${esc(p.image)}" alt="" loading="lazy"><i>${esc(p.title)}</i><span><b>${esc(p.title)}</b>${esc(LINES[s] || '')}</span></a>`; }).join('');
}
let picked = 0;
function badge(i) {
  picked = i; const b = BADGES[i], cs = b.now.map(page).filter(Boolean);
  $('#badges').innerHTML = BADGES.map((x, j) => `<button type="button" data-i="${j}" aria-pressed="${i === j}"><img src="art/old/${x.art}.webp" alt="">${esc(x.name)}</button>`).join('');
  const moves = c => [...c.body.matchAll(/^- \*\*(.+?)\*\*:\s*(.+)$/gm)], link = (slug, text) => `<a href="#w-${slug}" data-page="${slug}">${esc(text)}</a>`;
  const list = cs.length === 1
    ? `<h3>${esc(cs[0].title)}</h3><ul>${moves(cs[0]).map(m => `<li><strong>${esc(m[1])}</strong>: ${esc(m[2])}</li>`).join('')}</ul>`
    : `<h3>One of ${['none', 'one', 'two', 'three', 'four'][cs.length]} new fighters</h3><ul>${cs.map(c => `<li><strong>${esc(c.title)}</strong>: ${esc(c.body.split(/\.\s/)[0].replace(/[[\]]/g, '').toLowerCase().replace(/\.$/, ''))}<br><span class="hint">${esc(moves(c).map(m => m[1]).join(', '))}</span></li>`).join('')}</ul>`;
  const faces = b.now.flatMap(c => TODAY[c] || []).map(page).filter(p => p?.image).map(p => `<a href="#w-${p.slug}" data-page="${p.slug}"><img src="${esc(p.image)}" alt="" loading="lazy">${esc(p.title)}</a>`).join('');
  $('#match').innerHTML = `<p>${esc(b.say)}</p><p class="hint">Today you would play</p>${list}<div class="today">${faces}</div><p class="see">${cs.map(c => link(c.slug, cs.length === 1 ? `Read about the ${c.title}` : c.title)).join('')}${link(b.page, `${b.name}, as it was`)}</p>`;
}
$('#badges').onclick = e => { const b = e.target.closest('button'); if (b) { badge(+b.dataset.i); $('#badges').querySelector(`[data-i="${b.dataset.i}"]`).focus({ preventScroll: true }); } };
$('#film').innerHTML = FILM.map(([f, t, s]) => `<a href="#w-${s}" data-page="${s}"><img src="art/old/${f}.webp" alt="" loading="lazy">${esc(t)}</a>`).join('');
/* One design at a time, one picture for each step */
const DESIGNS = ['vatkin', 'half-pthylane', 'pthylane', 'sethari', 'siart', 'terran', 'alherain', 'synth', 'human', 'saboteur', 'draveth', 'vorlune', 'grenk', 'kelrin', 'thessari', 'braxil', 'velari', 'voruk', 'ornix', 'kethra', 'lyrae'];
let shown = 'vatkin';
function design(slug) {
  const have = DESIGNS.filter(s => page(s)?.gallery?.length); if (!have.length) return $('#designs').hidden = true;
  shown = have.includes(slug) ? slug : have[0]; const p = page(shown), first = new Map();
  for (const g of p.gallery) if (g[2] !== 'From the original game' && !/brother/.test(g[2])) if (!first.has(g[2]) || /^Second/.test(g[2]) && /, male$|players could pick/.test(g[1]) || /sheet/i.test(g[1]) && /game art$/.test(g[2]) && !/sheet/i.test(first.get(g[2])[1])) first.set(g[2], g);
  $('#who').innerHTML = have.map(s => `<button type="button" data-s="${s}" aria-pressed="${s === shown}">${esc(page(s).title)}</button>`).join('');
  $('#stages').style.setProperty('--n', first.size > 7 ? Math.ceil(first.size / 2) : first.size);
  $('#stages').innerHTML = [...first].map(([step, g]) => `<li><h3>${esc(step)}</h3><a href="#w-${shown}" data-page="${shown}" data-nocard><img src="${esc(g[0])}" alt="${esc(`${p.title}, ${step}: ${g[1]}`)}" loading="lazy"></a></li>`).join('') + `<li class="more"><a href="#w-${shown}" data-page="${shown}">${p.gallery.length > first.size ? `All ${p.gallery.length} pictures of ${esc(p.title)}` : `Read about ${esc(p.title)}`}</a></li>`;
}
$('#who').onclick = e => { const b = e.target.closest('button'); if (b) { design(b.dataset.s); $('#who').querySelector(`[data-s="${b.dataset.s}"]`).focus({ preventScroll: true }); } };
crew(); badge(0); design(shown); on(() => { crew(); badge(picked); design(shown); });

/* Space */
const light = glass(); let space = null;
const sections = [...document.querySelectorAll('[data-shot]')];
const measure = () => { const h = innerHeight; space?.stops(sections.map(s => { const r = s.getBoundingClientRect(), top = r.top + scrollY; return { shot: s.dataset.shot, y: s.id === 'top' ? 0 : s.id === 'wiki' ? top - h * 0.15 : Math.max(0, top + Math.min(r.height, h * 1.7) / 2 - h / 2) }; })); };
try {
  if (new URLSearchParams(location.search).has('flat')) throw new Error('flat');
  const { createSpace } = await import('./space.js');
  space = createSpace($('#space'), { still: calm });
  space.onframe = s => { light(s.sun); $('#veil').style.opacity = (s.dim * 0.55).toFixed(2); };
  measure(); space.scroll(scrollY); space.at(scrollY);
  addEventListener('resize', () => { space.resize(); measure(); });
  new ResizeObserver(measure).observe(document.querySelector('main'));
  addEventListener('scroll', () => space.scroll(scrollY), { passive: true });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') space.pointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, { passive: true });
  if (import.meta.url && new URLSearchParams(location.search).has('debug')) window.space = space;
} catch (err) {
  if (err.message !== 'flat') console.warn('Showing the still background:', err);
  document.body.classList.add('flat'); const go = () => light({ x: 0.72, y: 0.4 }); go(); addEventListener('scroll', go, { passive: true });
}
const motion = $('#motion');
const setMotion = go => { space?.run(go); motion.textContent = innerWidth < 820 ? (go ? 'Pause' : 'Play') : go ? 'Pause motion' : 'Play motion'; motion.setAttribute('aria-label', go ? 'Pause motion' : 'Play motion'); };
if (space) { setMotion(!calm); motion.onclick = () => setMotion(!space.state.running); } else motion.hidden = true;

const links = [...document.querySelectorAll('.bar nav a')];
const here = () => { const y = innerHeight * 0.45; let cur = null; for (const a of links) { const t = document.querySelector(a.getAttribute('href')); if (t.getBoundingClientRect().top < y) cur = a; } links.forEach(a => a === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
addEventListener('scroll', here, { passive: true }); here();
