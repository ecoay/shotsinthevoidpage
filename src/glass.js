// Crystal panels: cut corners, edges that catch the Sun, and in browsers that allow it, facets that bend what is behind them.
const can = CSS.supports('backdrop-filter', 'url(#a) blur(1px)') && /Chrom(e|ium)\//.test(navigator.userAgent) && !/Mobi/.test(navigator.userAgent);
let host, n = 0;
/** Draws which way each facet bends the light. Grey means straight through, so the middle stays readable. */
function facets(w, h, seed) {
  const c = document.createElement('canvas'); c.width = Math.ceil(w / 2); c.height = Math.ceil(h / 2);
  const g = c.getContext('2d'), W = c.width, H = c.height, d = Math.min(46, W * 0.16, H * 0.22);
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, W, H);
  let s = seed * 7919 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const ring = [], step = 74, walk = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), k = Math.max(2, Math.round(L / step)); for (let i = 0; i < k; i++) { const t = (i + (i ? (r() - 0.5) * 0.6 : 0)) / k; ring.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); } };
  walk(0, 0, W, 0); walk(W, 0, W, H); walk(W, H, 0, H); walk(0, H, 0, 0);
  const inner = ring.map(([x, y]) => { const k = d * (0.55 + r() * 0.9); return [Math.min(W - k, Math.max(k, x + (r() - 0.5) * 30)), Math.min(H - k, Math.max(k, y + (r() - 0.5) * 30))]; });
  const tri = (a, b, c2) => { const x = (a[0] + b[0] + c2[0]) / 3 / W - 0.5, y = (a[1] + b[1] + c2[1]) / 3 / H - 0.5, m = -(50 + r() * 70), l = Math.hypot(x, y) || 1, tw = (r() - 0.5) * 0.9; g.fillStyle = `rgb(${128 + m * (x / l * Math.cos(tw) - y / l * Math.sin(tw)) | 0},${128 + m * (x / l * Math.sin(tw) + y / l * Math.cos(tw)) | 0},128)`; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c2); g.fill(); };
  ring.forEach((a, i) => { const j = (i + 1) % ring.length; tri(a, ring[j], inner[i]); tri(ring[j], inner[j], inner[i]); });
  return c.toDataURL();
}
function refract(el) {
  if (!host) { host = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); host.setAttribute('style', 'position:absolute;width:0;height:0'); host.setAttribute('aria-hidden', 'true'); document.body.append(host); }
  const id = `cut${++n}`; let size = '';
  new ResizeObserver(() => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h || size === `${w}x${h}`) return; size = `${w}x${h}`;
    host.querySelector(`#${id}`)?.remove();
    host.insertAdjacentHTML('beforeend', `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b"/><feImage href="${facets(w, h, n)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>
<feDisplacementMap in="b" in2="m" scale="150" xChannelSelector="R" yChannelSelector="G" result="r1"/><feColorMatrix in="r1" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/>
<feDisplacementMap in="b" in2="m" scale="132" xChannelSelector="R" yChannelSelector="G" result="g1"/><feColorMatrix in="g1" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g"/>
<feDisplacementMap in="b" in2="m" scale="114" xChannelSelector="R" yChannelSelector="G" result="b1"/><feColorMatrix in="b1" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="bl"/>
<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="bl" mode="screen"/></filter>`);
    el.style.setProperty('--bend', `url(#${id})`);
  }).observe(el);
}
export function glass() {
  const all = [...document.querySelectorAll('.cut')], seen = new Set();
  if (can) all.filter(e => e.hasAttribute('data-bend')).forEach(refract);
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); all.forEach(e => io.observe(e));
  /** Turns every edge to face the Sun, wherever it is on screen. */
  return sun => {
    const x = sun.x * innerWidth, y = sun.y * innerHeight;
    for (const el of seen) { const b = el.getBoundingClientRect(), a = Math.atan2(y - b.top - b.height / 2, x - b.left - b.width / 2) * 180 / Math.PI + 90; if (Math.abs((el._a ?? 999) - a) > 0.4) { el._a = a; el.style.setProperty('--sun', `${a.toFixed(1)}deg`); } }
  };
}
