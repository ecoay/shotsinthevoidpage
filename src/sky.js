// The wiki drawn as a star chart: every page is a star, every link a line.
export const TONE = { People: '#ff9d63', Species: '#a98bff', Wildlife: '#8fd68a', Classes: '#7fb4ff', Factions: '#ffd37a', Places: '#3fe0d0', Things: '#e9eef6', Events: '#ff7a8a', Games: '#ffffff', 'Wayward Souls': '#c9a27a' };
export const tone = k => TONE[k] || '#b8c4d6';
export function sky(canvas, wiki, open) {
  const nodes = [...wiki.pages.values()].map((p, i) => ({ p, n: (wiki.back.get(p.slug) || []).length, x: Math.cos(i * 2.4) * Math.sqrt(i + 1), y: Math.sin(i * 2.4) * Math.sqrt(i + 1), vx: 0, vy: 0 }));
  const by = new Map(nodes.map(n => [n.p.slug, n])), edges = [], had = new Set();
  for (const n of nodes) for (const l of wiki.out.get(n.p.slug) || []) { const m = by.get(l.slug); if (!m) continue; const k = [n.p.slug, l.slug].sort().join(' '); if (!had.has(k)) { had.add(k); edges.push([n, m]); } }
  for (let s = 0; s < 260; s++) {
    const heat = 1 - s / 260;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) { const a = nodes[i], b = nodes[j], dx = a.x - b.x || 0.01, dy = a.y - b.y || 0.01, d = dx * dx + dy * dy + 0.3, f = 1.5 / d; a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f; }
    for (const [a, b] of edges) { const dx = b.x - a.x, dy = b.y - a.y, f = 0.011; a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f; }
    for (const n of nodes) { n.vx -= n.x * 0.02; n.vy -= n.y * 0.028; const v = Math.hypot(n.vx, n.vy) || 1, m = Math.min(v, 1.3 * heat + 0.02); n.x += n.vx / v * m; n.y += n.vy / v * m; n.vx *= 0.5; n.vy *= 0.5; }
  }
  const xs = nodes.map(n => n.x), ys = nodes.map(n => n.y), X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys);
  let W = 0, H = 0, hot = null; const g = canvas.getContext('2d');
  const near = h => new Set(edges.flatMap(([a, b]) => a === h ? [b] : b === h ? [a] : []));
  const draw = () => {
    g.clearRect(0, 0, W, H); const n1 = hot && near(hot); g.lineWidth = 1;
    for (const [a, b] of edges) { const on = hot && (a === hot || b === hot); g.strokeStyle = on ? tone(hot.p.kind) : `rgba(150,185,235,${hot ? 0.06 : 0.15})`; g.beginPath(); g.moveTo(a.sx, a.sy); g.lineTo(b.sx, b.sy); g.stroke(); }
    const boxes = [];
    for (const n of [...nodes].sort((a, b) => (b === hot) - (a === hot) || b.n - a.n)) {
      const on = !hot || n === hot || n1.has(n), c = tone(n.p.kind), r = n.r;
      g.globalAlpha = on ? 1 : 0.28; const q = g.createRadialGradient(n.sx, n.sy, 0, n.sx, n.sy, r * 4.5); q.addColorStop(0, c); q.addColorStop(0.22, c + '66'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.beginPath(); g.arc(n.sx, n.sy, r * 4.5, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(n.sx, n.sy, r * 0.62, 0, 7); g.fill();
      if (hot ? on : true) { g.font = `${n === hot ? 640 : 480} ${n === hot ? 16 : 13}px Schibsted, sans-serif`; const w = g.measureText(n.p.title).width, right = n.sx + r + 8 + w < W, x = right ? n.sx + r + 7 : n.sx - r - 7 - w, b = [x - 4, n.sy - 10, x + w + 4, n.sy + 10]; if (n === hot || !boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) { boxes.push(b); g.fillStyle = n === hot ? '#fff' : '#cbd6e6'; g.shadowColor = '#000'; g.shadowBlur = 5; g.fillText(n.p.title, x, n.sy + 4.5); g.shadowBlur = 0; } }
      g.globalAlpha = 1;
    }
  };
  const size = () => { const b = canvas.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; const d = Math.min(2, devicePixelRatio || 1); canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); for (const n of nodes) { n.sx = 24 + (n.x - X0) / (X1 - X0 || 1) * (W - 48 - Math.min(90, W * 0.1)); n.sy = 26 + (n.y - Y0) / (Y1 - Y0 || 1) * (H - 90); n.r = 2.2 + Math.sqrt(n.n) * (W < 600 ? 0.8 : 1.25); } draw(); };
  new ResizeObserver(size).observe(canvas); document.fonts?.ready.then(size);
  const at = e => { const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = null, d = 26; for (const n of nodes) { const q = Math.hypot(n.sx - x, n.sy - y) - n.r; if (q < d) { d = q; best = n; } } return best; };
  canvas.onpointermove = e => { const h = at(e); if (h !== hot) { hot = h; canvas.style.cursor = h ? 'pointer' : ''; draw(); } };
  canvas.onpointerleave = () => { hot = null; draw(); };
  canvas.onclick = e => { const h = at(e); if (h) open(h.p.slug); };
}
