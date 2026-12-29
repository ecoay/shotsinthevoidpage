import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Wiki, bracket, clean, key } from '../src/wiki-core.js';
import seed from '../content/seed.mjs';
import { start } from '../server.mjs';
const make = (...ps) => new Wiki(ps.map(([title, body, more]) => clean({ title, body, ...more })));

test('a word in brackets becomes a page to write, and remembers where it came from', () => {
  const w = make(['Varduc', 'He met [Al-Harain] once. Nobody else did.']);
  const [k, v] = [...w.wanted][0];
  assert.equal(k, 'alharain'); assert.equal(v.from[0].slug, 'varduc'); assert.equal(v.from[0].quote, 'He met Al-Harain once.');
  assert.match(w.render('[Al-Harain]', 'varduc'), /class="w new" href="#w-al-harain"/);
});
test('spelling, case, plurals and other names all reach the same page', () => {
  const w = make(['Alorian', '', { aliases: ['Al-Harain'] }], ['X1', '[alharain] [ALORIANS] [Al Harain]']);
  assert.equal(w.wanted.size, 0); assert.equal(w.back.get('alorian').length, 1);
});
test('plain mentions link both ways without brackets', () => {
  const w = make(['Alorian', 'Knows Varduc.'], ['Varduc', 'Knows the Alorian well.']);
  assert.equal(w.back.get('varduc')[0].slug, 'alorian'); assert.equal(w.back.get('alorian')[0].slug, 'varduc');
  assert.match(w.render('Knows the Alorian well.', 'varduc'), /data-page="alorian"/);
  assert.equal(make(['Self', ''], ['A1', 'He kept to himself, being self aware.']).back.size, 0);
});
test('follow-ups link too', () => {
  const w = make(['Saro', '', { followups: [{ at: '', text: 'She knows [Varduc].' }] }], ['Varduc', '']);
  assert.equal(w.back.get('varduc')[0].slug, 'saro');
});
test('page text can never become markup', () => {
  const w = make(['<img src=x onerror=alert(1)>', '<script>alert(1)</script>']);
  const h = w.render('<b>hi</b> [<img src=x onerror=1>] [a|"><svg onload=1>] [go](https://e.com/"onmouseover=1) [z](javascript:alert(1)) \u00010\u0002', 'none');
  assert.doesNotMatch(h, /<(img|svg|script|b)[ >]/); assert.doesNotMatch(h, /href="javascript/); assert.doesNotMatch(h, /"\s*onmouseover=/);
  assert.equal(clean({ title: 'x', image: '"><script>' }).image, '');
  assert.deepEqual(clean({ title: 'x', gallery: [['art/g/a.webp', 'A'], ['javascript:1', 'B'], null] }).gallery, [['art/g/a.webp', 'A', '']]);
});
test('selecting words puts brackets round them once', () => {
  assert.equal(bracket('The [red gate] and the red gate.', 'red gate'), 'The [red gate] and the [red gate].');
  assert.equal(bracket('Only [red gate].', 'red gate'), null);
});
test('spoilers are folded shut and closed again by the next heading', () => {
  const h = new Wiki([]).render('## Spoilers: the end\nHe did it.\n\nReally.\n\n## After\nTea.');
  assert.match(h, /^<details class="spoil"><summary>Spoilers: the end<\/summary><div>.*Really.*<\/div><\/details><h4>After<\/h4>/);
});
test('a mention inside a spoiler never quotes it', () => {
  const w = new Wiki([{ slug: 'a', title: 'Alpha', body: 'Alpha.' }, { slug: 'b', title: 'Beta', body: 'Hi.\n\n## Spoilers\n[Alpha] did it.', facts: [['Friend', '[Gamma]']] }, { slug: 'g', title: 'Gamma', body: 'x' }].map(clean));
  assert.equal(w.back.get('a')[0].quote, 'In a spoiler.'); assert.match(w.back.get('g')[0].quote, /Friend/);
});
test('the starting pages are sound', () => {
  const pages = seed.map(clean), w = new Wiki(pages);
  assert.equal(new Set(pages.map(p => p.slug)).size, pages.length);
  for (const p of pages) assert.ok(w.back.get(p.slug)?.length, `${p.title} is not mentioned anywhere`);
  for (const p of pages) for (const f of [p.image, ...p.gallery.map(g => g[0])].filter(Boolean)) assert.ok(existsSync(new URL(`../public/${f}`, import.meta.url)), `${p.title}: ${f} is missing`);
  console.log(pages.length, 'pages; to write:', [...w.wanted.values()].map(v => v.term).join(', '));
});
test('the server saves, keeps history, and refuses clashes and outsiders', async () => {
  const data = mkdtempSync(path.join(os.tmpdir(), 'wiki-')); const s = await start({ port: 0, data });
  const u = `http://127.0.0.1:${s.address().port}`;
  const put = (slug, body, origin = u) => fetch(`${u}/api/pages/${slug}`, { method: 'PUT', headers: { 'content-type': 'application/json', origin }, body: JSON.stringify(body) });
  try {
    let r = await put('red-gate', { title: 'Red gate', body: 'one' }); assert.equal(r.status, 200); assert.equal((await r.json()).rev, 1);
    r = await put('red-gate', { title: 'Red gate', body: 'two', rev: 1 }); assert.equal((await r.json()).rev, 2);
    assert.equal((await put('red-gate', { title: 'Red gate', body: 'late', rev: 1 })).status, 409);
    assert.equal((await put('red-gate', { title: 'x', rev: 2 }, 'https://evil.example')).status, 403);
    assert.equal((await put(encodeURIComponent('../../x'), { title: 'x' })).status, 400);
    assert.equal((await fetch(`${u}/..%2f..%2fserver.mjs`)).status, 404);
    const h = await (await fetch(`${u}/api/pages/red-gate/history`)).json(); assert.equal(h[0].body, 'one');
    const all = await (await fetch(`${u}/api/pages`)).json(); assert.equal(all.length, seed.length + 1);
  } finally { s.close(); s.closeAllConnections(); rmSync(data, { recursive: true, force: true }); }
});
test('key ignores accents and marks', () => assert.equal(key('Ál-Hárain'), 'alharain'));
