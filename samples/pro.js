/* 見せ場の動き。motion.js と組で使う */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = t => t * t * (3 - 2 * t);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // 場面：data-scn="pour"（上から流れ落ちる）／"circle"（円で広がる）／"push"（下から押し上がる）
  const S = $$('[data-scn]').map(s => ({ s, mode: s.dataset.scn, L: $$('.scn__l', s), T: $$('.scn__t', s), V: $$('.scn__l', s).map(l => l.dataset.v), v: s.querySelector('.scn__v span'), b: s.querySelector('.scn__b'), on: -1 }));
  const pour = k => { const a = 7 * Math.sin(k * Math.PI), y0 = -14 + k * 128; let p = 'polygon(0 0,100% 0'; for (let x = 100; x >= 0; x -= 4) p += `,${x}% ${(y0 + Math.sin(x * .105 + k * 7) * a + Math.sin(x * .31 - k * 5) * a * .55 + Math.max(0, Math.sin(x * .19 + 2)) ** 6 * a * 2.4).toFixed(2)}%`; return p + ')'; };
  const clip = { pour, circle: k => `circle(${k * 76}% at 50% 50%)`, push: k => `inset(${(1 - k) * 100}% 0 0 0)` };
  const G = $$('[data-grw]').map(s => ({ s, m: s.querySelector('.grw__m'), i: s.querySelector('img'), r: +(s.dataset.grw || 0) }));
  const run = () => {
    const h = innerHeight;
    S.forEach(o => {
      const r = o.s.getBoundingClientRect(); if (r.bottom < -50 || r.top > h + 50) return;
      const n = o.L.length, p = cl(-r.top / (r.height - h)) * (n - .55); let now = 0, val = null;
      o.L.forEach((l, i) => {
        const k = i ? sm(cl((p - (i - 1) - .38) / .52)) : 1;
        if (i) { l.style.clipPath = k >= 1 ? 'none' : clip[o.mode](k); l.style.visibility = k > 0 ? 'visible' : 'hidden'; }
        const im = l.querySelector('img'); if (im) im.style.transform = `scale(${1.16 - .1 * cl(p - i + 1, 0, 1.6)})`;
        if (k > .55) now = i;
        if (o.V[0] !== undefined && i && k > 0) val = +o.V[i - 1] + (o.V[i] - o.V[i - 1]) * k;
      });
      if (o.v) { const v = Math.round(val === null ? +o.V[0] : val); o.v.textContent = o.s.dataset.fmt === 'time' ? `14:${String(v).padStart(2, '0')}` : v.toLocaleString(); }
      if (now !== o.on) { o.on = now; o.T.forEach((t, i) => t.classList.toggle('is-on', i === now)); o.s.dispatchEvent(new CustomEvent('scn', { detail: now })); }
      if (o.b) o.b.style.transform = `scaleX(${cl(-r.top / (r.height - h))})`;
      o.s.style.setProperty('--p', p);
    });
    G.forEach(o => {
      const r = o.s.getBoundingClientRect(); if (r.bottom < -50 || r.top > h + 50) return;
      const k = sm(cl((h * .55 - r.top) / (r.height - h * .75))), q = 1 - k;
      o.m.style.clipPath = `inset(${q * 20}% ${q * 30}% ${q * 20}% ${q * 30}% round ${q * 40 + o.r * q}px)`; o.i.style.transform = `scale(${1.3 - .3 * k})`;
      o.s.style.setProperty('--k', k);
    });
  };
  addEventListener('scroll', run, { passive: true }); addEventListener('resize', run); run();
  window.scnRun = run;
  // 弾む文字：スクロールの勢いで縮み、止まると揺れて戻る（ばね）
  const sp = $$('[data-spring]');
  if (sp.length) { let y0 = scrollY, x = 0, v = 0, run2 = false, idle = 0;
    const f = () => { const d = scrollY - y0; y0 = scrollY; const t = cl(d / innerHeight * 2.6, -.34, .34); v = (v + (t - x) * .16) * .84; x += v; const s = 1 - Math.abs(x) * .9 * (v * x >= 0 ? 1 : .7) - 0; sp.forEach(e => e.style.transform = `scale(${1 + Math.abs(x) * .06},${Math.max(.55, 1 - x * .95)})`); idle = Math.abs(x) + Math.abs(v) + Math.abs(d) < .002 ? idle + 1 : 0; if (idle > 6) { run2 = false; sp.forEach(e => e.style.transform = ''); return; } requestAnimationFrame(f); };
    addEventListener('scroll', () => { if (!run2) { run2 = true; idle = 0; requestAnimationFrame(f); } }, { passive: true }); }
})();
