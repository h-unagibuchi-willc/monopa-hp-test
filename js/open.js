/* open.js — 開くとき：アドレスを入れると、その欄がそのまま見本サイトの画面に広がる（約2秒） */
window.openPage = ({ box, rect, ready, onPass, onEnd }) => {
  const w = box.querySelector('.op__w'), t = box.querySelector('b'), word = t.dataset.word, z = ms => new Promise(r => setTimeout(r, ms));
  const bw = Math.min(460, innerWidth - 56), bh = 64, px = v => v + 'px';
  const from = { left: px((innerWidth - bw) / 2), top: px((innerHeight - bh) / 2), width: px(bw), height: px(bh), borderRadius: '32px' };
  const to = { left: px(rect.left), top: px(rect.top), width: px(rect.width), height: px(rect.height), borderRadius: '14px' };
  let over = false, passed = false; const pass = () => { if (!passed) { passed = true; onPass(); } }, end = () => { if (!over) { over = true; pass(); onEnd(); } };
  Object.assign(w.style, from);
  (async () => {
    w.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    await z(240);
    for (let i = 1; i <= word.length && !over; i++) { t.textContent = word.slice(0, i); await z(42); }
    w.classList.add('is-go'); await Promise.all([z(240), ready]); if (over) return;
    w.classList.add('is-open');
    const a = w.animate([from, to], { duration: 780, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'forwards' });
    setTimeout(() => { pass(); box.classList.add('is-out'); }, 560);
    await a.finished; await z(260); end();
  })();
  return { skip: end };
};
