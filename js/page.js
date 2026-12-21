/* ものぱ会員 10万円HP — 削り出しの「10」・料金・申し込みフォーム */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap || !window.ScrollTrigger;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t), out = t => 1 - Math.pow(1 - t, 3);

  const root = document.documentElement;
  if (still) root.classList.add('still');
  const go = y => window.__lenis ? window.__lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' });

  // ヘッダーの文字色：いま後ろが暗いかどうかで決める
  let darkRoom = false;
  const header = $('.site-header'), dark = () => {
    const st = $('[data-stage]'), a = $('[data-five]'), b = $('[data-wall]'); if (!header || still || !a) return;
    const y = scrollY, end = b ? b.offsetTop + b.offsetHeight : a.offsetTop + a.offsetHeight;
    header.classList.toggle('on-dark', (darkRoom && y < st.offsetTop + st.offsetHeight - 60) || (y > a.offsetTop - 70 && y < end - 80));
  };

  /* 1) 動く見本サイト。実物を額の中で動かし、スクロールで4社に切り替える */
  const stage = $('[data-stage]'), win = $('[data-win]');
  if (stage && !still) {
    const scrs = $$('.scr', win), go = $('[data-go]', win), tabs = $$('[data-tab]'), tilt = $('.win__t', win), room = $('.stage__in', stage), fr = [], lean = { x: 0, y: 0 };
    const load = i => {
      if (fr[i] || !scrs[i]) return fr[i];
      const f = fr[i] = document.createElement('iframe');
      f.tabIndex = -1; f.title = ''; f.setAttribute('aria-hidden', 'true');
      f.ready = new Promise(ok => f.addEventListener('load', () => setTimeout(() => { f.classList.add('is-live'); ok(); }, i ? 350 : 1500)));
      f.src = scrs[i].getAttribute('href'); scrs[i].append(f); size(); return f;
    };
    const size = () => {
      const w = win.clientWidth, h = win.clientHeight, v = innerWidth < 1024 && w < h ? 390 : innerWidth < 1024 ? 1100 : 1440, s = w / v;
      fr.forEach(f => { f.style.width = v + 'px'; f.style.height = h / s + 'px'; f.style.transform = `scale(${s})`; });
    };
    scrs.forEach(s => s.tabIndex = -1);
    let now = -1;
    const draw = () => {
      const y = scrollY - stage.offsetTop, g = cl(y / (stage.offsetHeight - innerHeight)) * 3, on = y < innerHeight * 3.6;
      const k = [1, 2].map(i => ease(cl((g - i + .34) / .5)));
      // 3つの面を持つ角柱を、横の軸で回す。回るあいだだけ引いて、側面の金属を見せる
      const p = k[0] + k[1], b = Math.sin((p % 1) * Math.PI), h = win.clientHeight, wide = innerWidth >= 1024;
      tilt.style.setProperty('--h', h + 'px');
      tilt.style.transform = `translate(${wide ? 0 : b * h * .1}px,${b * h * .07}px) translateZ(${-h / 2 - b * h * (wide ? .52 : .55)}px) rotateY(${lean.y - b * (wide ? 27 : 12)}deg) rotateX(${lean.x + p * 90}deg)`;
      scrs.forEach((s, i) => {
        const d = Math.abs(p - i), seen = d < 1;
        s.style.transform = `rotateX(${-i * 90}deg) translateZ(${h / 2}px)`;
        s.style.setProperty('--sh', Math.min(.62, d * .75));
        s.style.visibility = seen ? 'visible' : 'hidden';
        try { if (fr[i]) fr[i].contentWindow.__hold = !(on && seen); } catch {} // 見本が読めなかったときも、案内ページは止めない
      });
      const n = Math.round(p);
      if (n !== now) { now = n; go.href = scrs[n].href; go.setAttribute('aria-label', scrs[n].getAttribute('aria-label')); room.dataset.on = n; darkRoom = n < 2; dark(); tabs.forEach((t, i) => { t.classList.toggle('is-on', i === n); i === n ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'); }); }
    };
    addEventListener('scroll', draw, { passive: true });
    new ResizeObserver(() => { size(); draw(); }).observe(win); draw();

    // ばねを押す／離す（額の中のサイトへ伝える）
    const press = d => { try { const w = fr[2].contentWindow; (d ? w.document.querySelector('.fv') : w).dispatchEvent(new w.PointerEvent(d ? 'pointerdown' : 'pointerup', { bubbles: true })); } catch {} };
    win.addEventListener('pointerdown', () => now === 2 && press(1)); addEventListener('pointerup', () => press(0));
    // マウスに合わせて額がわずかに傾き、中の立体も動く
    if (matchMedia('(hover:hover)').matches) {
      const rx = gsap.quickTo(lean, 'x', { duration: .9, ease: 'power3', onUpdate: () => draw() }), ry = gsap.quickTo(lean, 'y', { duration: .9, ease: 'power3', onUpdate: () => draw() });
      stage.addEventListener('pointermove', e => {
        const x = e.clientX / innerWidth, y = e.clientY / innerHeight; if (root.classList.contains('opening')) return;
        ry((x - .5) * 7); rx((.5 - y) * 5);
        try { const w = fr[now].contentWindow; w.dispatchEvent(new w.PointerEvent('pointermove', { clientX: x * w.innerWidth, clientY: y * w.innerHeight })); } catch {}
      });
    }

    // 開くとき：アドレス欄が、そのまま見本サイトの画面に広がる（open.js）
    const rest = () => [1, 2].forEach((i, n) => setTimeout(() => load(i), 300 + n * 700));
    const first = load(0), box = $('[data-op]');
    if (root.classList.contains('opening') && scrollY < 40 && window.openPage) {
      first.addEventListener('load', () => { try { first.contentWindow.__hold = root.classList.contains('opening'); } catch {} }); // 開いているあいだは、見本の描画を休ませて動きを滑らかに保つ
      const wait = ms => new Promise(ok => setTimeout(ok, ms)), done = () => { root.classList.remove('opening'); box.remove(); draw(); rest(); };
      const c = openPage({ box, rect: win.getBoundingClientRect(), ready: Promise.race([$('img', scrs[0]).decode().catch(() => {}), wait(1500)]), onPass: () => root.classList.add('opening-pass'), onEnd: done });
      ['wheel', 'touchstart', 'keydown', 'resize'].forEach(e => addEventListener(e, c.skip, { once: true, passive: true }));
    } else { root.classList.remove('opening'); box && box.remove(); rest(); }
  } else root.classList.remove('opening');

  /* 1b) 5ページ：実際の画面を1枚ずつめくる */
  const five = $('[data-five]');
  if (five && !still) {
    const cards = $$('[data-card]', five), rows = $$('[data-row]', five), go5 = $('[data-go5]', five);
    let cur = 0, to = 0, run = false;
    const put = () => cards.forEach((c, i) => {
      const d = i - cur, o = cl(-d);
      c.style.transform = d >= 0 ? `translate3d(${d * 6}%,${-d * 14}%,${-d * 150}px) rotateY(${-13 + d * 1.5}deg) rotateX(3deg)` : innerWidth < 1024 ? `translate3d(${-o * 118}%,0,${o * 60}px) rotateY(${-13 - o * 22}deg) rotateX(3deg)` : `translate3d(${-o * 6}%,${o * 105}%,${o * 120}px) rotateY(${-13 + o * 6}deg) rotateX(${3 - o * 28}deg)`;
      c.style.opacity = cl(1.6 - o * 1.8); c.style.zIndex = 9 - i; c.style.visibility = o >= .99 ? 'hidden' : 'visible';
      c.style.filter = d > 0 ? `brightness(${1 - Math.min(d, 4) * .13})` : '';
    });
    let lt = 0;
    const tick = n => { const dt = Math.min(200, n - lt || 16); lt = n; cur += (to - cur) * (1 - Math.exp(-dt / 130)); if (Math.abs(to - cur) < .002) cur = to; put(); run = cur !== to; if (run) requestAnimationFrame(tick); };
    const aim = () => {
      const g = cl((scrollY - five.offsetTop) / (five.offsetHeight - innerHeight)) * 5, n = Math.min(4, Math.floor(g));
      to = n; go5.href = cards[n].href; rows.forEach((r, i) => r.classList.toggle('is-on', i === n));
      dark();
      if (!run) { run = true; lt = performance.now(); requestAnimationFrame(tick); }
    };
    addEventListener('scroll', aim, { passive: true }); put(); aim();
  }

  /* 1c) 採用ページの壁：3本の実物が、互い違いに流れる */
  const wall = $('[data-wall]');
  if (wall) {
    const im = $$('[data-run]', wall), set = p => im.forEach(i => { const r = i.offsetHeight * .52; i.style.transform = `translate3d(0,${+i.dataset.run < 0 ? -p * r : (p - 1) * r}px,0)`; });
    set(.3); addEventListener('load', () => still && set(.3));
    if (!still) {
      let c = 0, l = 0, on = false;
      const f = n => { if (!on) return; const d = Math.min(100, n - l || 16); l = n; const t = cl((innerHeight - wall.getBoundingClientRect().top) / (wall.offsetHeight + innerHeight)); c += (t - c) * (1 - Math.exp(-d / 180)); set(cl(c + Math.sin(n / 9000) * .012)); requestAnimationFrame(f); };
      new IntersectionObserver(([e]) => { const w = on; on = e.isIntersecting; if (on && !w) requestAnimationFrame(f); }).observe(wall);
    }
  }

  /* 1d) 小さな旧サイトが、画面いっぱいの新サイトに育つ。育ちきったら、線をつかんで見比べられる */
  const cmp = $('[data-cmp]'), rise = $('[data-rise]');
  if (cmp) {
    const r = $('input', cmp), at = v => { cmp.style.setProperty('--x', v + '%'); if (+r.value !== Math.round(v)) r.value = v; };
    const rest = () => parseFloat(getComputedStyle(cmp).getPropertyValue('--rest')) || 60;
    let hand = null; r.addEventListener('input', () => { hand = +r.value; at(hand); });
    if (still) at(rest());
    else {
      const seat = $('[data-rise-s]', rise), band = $('.rise__f', rise), span = (p, a, b) => ease(cl((p - a) / (b - a)));
      let c = 0, l = 0, on = false, g = null, R = 60;
      const fit = () => { R = rest(); cmp.style.setProperty('--band', band.offsetHeight + 'px'); cmp.style.transform = 'none'; const a = seat.getBoundingClientRect(), b = cmp.getBoundingClientRect(); g = { s: a.width / b.width, x: a.left - b.left, y: a.bottom - b.height * a.width / b.width - b.top }; paint(); };
      const paint = () => {
        const e = span(c, .05, .46), s = mix(g.s, 1, e);
        cmp.style.transform = `translate3d(${mix(g.x, 0, e)}px,${mix(g.y, 0, e)}px,0) scale(${s})`; cmp.style.borderRadius = mix(12, 0, e) / s + 'px';
        if (c < .66) hand = null;
        if (hand === null) at(100 * span(c, .17, .5) - (100 - R) * span(c, .72, .86));
        const free = c > .7; cmp.classList.toggle('is-free', free); r.tabIndex = free ? 0 : -1;
        band.style.transform = `translate3d(0,${101 * (1 - span(c, .5, .62))}%,0)`; root.classList.toggle('rise-on', on && c > .42);
      };
      const f = n => { if (!on) return; const d = Math.min(100, n - l || 16); l = n; const t = cl((-rise.getBoundingClientRect().top) / (rise.offsetHeight - innerHeight)); const was = c; c += (t - c) * (1 - Math.exp(-d / 95)); if (Math.abs(t - c) < .0004) c = t; if (c !== was) paint(); requestAnimationFrame(f); };
      new ResizeObserver(fit).observe(cmp); new ResizeObserver(fit).observe(seat); new ResizeObserver(fit).observe(band); fit();
      new IntersectionObserver(([e]) => { const w = on; on = e.isIntersecting; if (on && !w) requestAnimationFrame(f); if (!on) root.classList.remove('rise-on'); }).observe(rise);
    }
  }

  /* 2) 公開まで：見えている段まで線が伸びる */
  const fl = $('[data-flow]');
  if (fl) new ResizeObserver(() => fl.style.setProperty('--end', fl.lastElementChild.offsetHeight - 16 + 'px')).observe(fl);
  if (fl && !still) {
    gsap.fromTo(fl, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: fl, start: 'top 70%', end: 'bottom 55%', scrub: .4 } });
    $$('li', fl).forEach(li => ScrollTrigger.create({ trigger: li, start: 'top 68%', onToggle: s => li.classList.toggle('is-on', s.isActive || s.progress === 1), end: 'max' }));
  } else if (fl) { fl.style.setProperty('--p', 1); $$('li', fl).forEach(li => li.classList.add('is-on')); }

  /* 3) 見積もり：写真の有無で合計が変わる。フォームの選択ともそろえる */
  const sw = $$('[data-shoot]'), radios = $$('[name=shoot]'), total = $('[data-total]');
  const o = { v: 100000 };
  const set = v => {
    sw.forEach(b => b.setAttribute('aria-pressed', b.dataset.shoot === v));
    radios.forEach(r => r.checked = r.value === v);
        $('[data-shoot-val]').textContent = v === '1' ? '税別・お支払いは1回のみ。制作10万円と、撮影10万円。工場・設備・社員を撮ります。' : '税別・お支払いは1回のみ。スマートフォンの写真でも作れます。仕上がりは写真の質で変わります。';
    const to = v === '1' ? 200000 : 100000;
    if (still) total.textContent = to.toLocaleString();
    else gsap.to(o, { v: to, duration: .8, ease: 'expo.out', overwrite: true, onUpdate: () => total.textContent = Math.round(o.v).toLocaleString() });
  };
  sw.forEach(b => b.addEventListener('click', () => set(b.dataset.shoot)));
  radios.forEach(r => r.addEventListener('change', () => set(r.value)));
  if (sw.length) set('0');

  /* 4) 申し込みフォーム。送信先（data-endpoint）が空のあいだは送らず、そのことを伝える */
  const form = $('[data-form]');
  if (form) {
    const msg = $('[data-msg]', form);
    const text = el => el.validity.valid ? '' : el.type === 'checkbox' ? '確認のうえ、チェックを入れてください。' : el.validity.valueMissing ? '入力してください。' : 'メールアドレスの形をご確認ください。';
    const mark = el => {
      const box = el.closest('.field'), t = text(el); let e = $('.error', box);
      if (!t) { e && e.remove(); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); return true; }
      if (!e) { e = document.createElement('p'); e.className = 'error'; e.id = 'e-' + el.name; box.appendChild(e); }
      e.textContent = t; el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', e.id); return false;
    };
    const req = $$('[required]', form);
    req.forEach(el => el.addEventListener(el.type === 'checkbox' ? 'change' : 'blur', () => (el.value || el.getAttribute('aria-invalid')) && mark(el)));
    form.addEventListener('submit', async ev => {
      ev.preventDefault(); msg.textContent = '';
      const bad = req.filter(el => !mark(el));
      if (bad.length) { bad[0].focus(); return; }
      if (!form.dataset.endpoint) { msg.textContent = 'このフォームは準備中です。入力内容は送信されていません。'; return; }
      const btn = $('[type=submit]', form); btn.disabled = true;
      try {
        const r = await fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form) });
        if (!r.ok) throw 0;
        (window.dataLayer = window.dataLayer || []).push({ event: 'form_complete' });
        form.innerHTML = '<p class="form__msg" role="status">お申し込みを受け付けました。会員かどうかを確認し、商談の日程をご連絡します。</p>';
      } catch { btn.disabled = false; msg.textContent = '送信できませんでした。時間をおいて、もう一度お試しください。'; }
    });
  }
})();
