/* sparks.js — ドリルの先から、火花が飛び続ける（写真の上に重ねる） */
(() => {
  const h = document.querySelector('[data-sparks]'); if (!h || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.setAttribute('aria-hidden', 'true'); c.className = 'sparks'; h.append(c);
  let W = 0, H = 0, D = 1, on = false, last = 0, owe = 0; const P = [];
  new ResizeObserver(() => { D = Math.min(2, devicePixelRatio || 1); W = h.clientWidth; H = h.clientHeight; c.width = W * D; c.height = H * D; }).observe(h);
  const img = h.querySelector('img');
  const tip = () => { const s = Math.max(W / 2000, H / 1333); return [W / 2 + (+h.dataset.sparks.split(',')[0] - .5) * 2000 * s, H / 2 + (+h.dataset.sparks.split(',')[1] - .5) * 1333 * s, s]; };
  const born = () => { const [X, Y, s] = tip(), a = (Math.random() < .5 ? 0 : Math.PI) + (Math.random() - .5) * 1.5, v = (300 + Math.random() ** 2 * 1500) * s; P.push({ x: X + (Math.random() - .5) * 120 * s, y: Y, vx: Math.cos(a) * v, vy: -Math.abs(Math.sin(a) * v) - 120 * s * Math.random(), t: 0, l: .35 + Math.random() * .9, w: (1 + Math.random() * 2.4) * Math.max(.7, s) }); };
  const f = n => {
    if (!on) return; requestAnimationFrame(f); if (window.__hold) { last = n; return; }
    const d = Math.min(.05, (n - last) / 1000 || .016); last = n;
    owe += d * (70 + 60 * Math.sin(n / 700) * Math.sin(n / 310)); while (owe > 1) { owe--; if (P.length < 220) born(); }
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    for (let i = P.length; i--;) {
      const p = P[i]; p.t += d; if (p.t > p.l || p.y > H + 40) { P.splice(i, 1); continue; }
      p.vy += 900 * d; p.vx *= 1 - .9 * d; p.x += p.vx * d; p.y += p.vy * d;
      const k = 1 - p.t / p.l, q = .035; x.lineWidth = p.w * (.4 + k * .6);
      const g = x.createLinearGradient(p.x, p.y, p.x - p.vx * q, p.y - p.vy * q); g.addColorStop(0, `rgba(255,${200 + 50 * k | 0},${110 + 110 * k | 0},${k})`); g.addColorStop(1, 'rgba(255,90,31,0)');
      x.strokeStyle = g; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * q, p.y - p.vy * q); x.stroke();
    }
  };
  new IntersectionObserver(([e]) => { const w = on; on = e.isIntersecting; if (on && !w) { last = performance.now(); requestAnimationFrame(f); } }).observe(h);
})();
