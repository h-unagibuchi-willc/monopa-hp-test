/* 見本サイトの共通の動き */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], $ = s => document.querySelector(s), root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; root.classList.add('js');
  const mb = $('.mb'); mb && mb.addEventListener('click', () => mb.setAttribute('aria-expanded', root.classList.toggle('menu')));
  $$('.top nav a').forEach(a => a.addEventListener('click', () => { root.classList.remove('menu'); mb.setAttribute('aria-expanded', 'false'); }));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  // clip-path で隠した写真は交差判定が効かないので、親で見る
  $$('[data-in]').forEach(e => { if (!e.classList.contains('ph')) return io.observe(e); const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { e.classList.add('on'); o.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' }); o.observe(e.parentElement); });
  const para = $$('[data-para] img'), stick = $('.stick'), top = $('.top'), fv = $('main > :first-child'), end = $('[data-end]');
  const run = () => {
    const y = scrollY, h = innerHeight;
    top.classList.toggle('fix', y > 30);
    if (stick) { const e = end && end.getBoundingClientRect(); stick.classList.toggle('on', y > (fv ? fv.offsetHeight * .7 : h) && !(e && e.top < h * .8)); }
    if (!still) para.forEach(i => { const r = i.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < h) i.style.transform = `translateY(${-(1 - (r.bottom / (h + r.height))) * 15.2}%)`; });
  };
  addEventListener('scroll', run, { passive: true }); addEventListener('resize', run); run();
  // 数字が数え上がる
  $$('[data-n]').forEach(e => { const to = +e.dataset.n, dg = (e.dataset.n.split('.')[1] || '').length; if (still) return; const o = new IntersectionObserver(([x]) => { if (!x.isIntersecting) return; o.disconnect(); const t0 = performance.now(), f = t => { const k = Math.min(1, (t - t0) / 1400), v = to * (1 - Math.pow(1 - k, 4)); e.textContent = v.toLocaleString('ja', { minimumFractionDigits: dg, maximumFractionDigits: dg }); k < 1 && requestAnimationFrame(f); }; requestAnimationFrame(f); }); o.observe(e); });
  // 横に流す帯をつかんで動かす
  $$('.day').forEach(d => { let s = null; d.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') s = [e.clientX, d.scrollLeft]; }); addEventListener('pointermove', e => { if (s) { d.classList.add('drag'); d.scrollLeft = s[1] - (e.clientX - s[0]); } }); addEventListener('pointerup', () => { s = null; d.classList.remove('drag'); }); });
  // 給与の目安
  $$('.pay').forEach(p => { const D = JSON.parse(p.dataset.pay), r = p.querySelector('input'), set = () => { const d = D[+r.value]; p.querySelector('.yen span').textContent = d[1]; p.querySelector('.who').textContent = d[0]; p.querySelector('.can').textContent = d[2]; r.setAttribute('aria-valuetext', `${d[0]} 月給${d[1]}万円`); window.payK = r.value / (D.length - 1); }; r.addEventListener('input', set); set(); });
  // 30秒の申し込み（見本なので送信しない）
  $$('.step').forEach(f => { const fs = $$('fieldset', f), bar = f.querySelector('.bar i'), back = f.querySelector('.back'), msg = f.querySelector('.msg'); let n = 0;
    const go = i => { n = i; fs.forEach((x, k) => x.hidden = k !== n); bar.style.width = (n + 1) / fs.length * 100 + '%'; back.hidden = !n; msg.textContent = ''; };
    fs.forEach((x, i) => x.querySelectorAll('[type=radio]').forEach(r => r.addEventListener('click', () => i < fs.length - 1 && setTimeout(() => { go(i + 1); const h = fs[i + 1].querySelector('input'); h && h.focus({ preventScroll: true }); }, 260))));
    back.addEventListener('click', () => go(n - 1)); f.addEventListener('submit', e => { e.preventDefault(); const miss = [...fs[n].querySelectorAll('[required]')].find(x => !x.value.trim()); if (miss) { msg.textContent = 'お名前と電話番号を入れてください。'; miss.focus(); return; } msg.textContent = '見本のため、送信はされません。本番では、ここで申し込みが終わります。'; }); go(0); });
})();
