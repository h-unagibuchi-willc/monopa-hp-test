/* clean-url.js — 目的の場所へ移動し終えたら、住所の末尾の印（#〜）と ?v= を消す。問い合わせの種類（?type=）は残す */
(() => {
  if (self !== top) return;
  const clean = () => {
    const u = new URL(location.href); u.searchParams.delete('v'); u.hash = '';
    const to = u.pathname + u.search; if (to !== location.pathname + location.search + location.hash || location.href.endsWith('#')) history.replaceState(history.state, '', to);
  };
  const soon = () => setTimeout(clean, 400); // 移動の計算（motion.js）が済むのを待つ
  document.readyState === 'complete' ? soon() : addEventListener('load', soon);
  addEventListener('hashchange', () => location.hash && soon());
})();
