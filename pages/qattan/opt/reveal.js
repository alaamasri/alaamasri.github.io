/* Scroll motion for options J and K, ported from the AEG and Talhouni sites: blocks rise and settle line by line, rows are
   dealt in from the reading side, lines draw themselves, photographs drift, numbers count up.
   Uses the Web Animations API on opacity and translate only, so hover effects keep working. */
(() => {
  const root = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !root.animate) return;

  const EASE = 'cubic-bezier(.16,1,.3,1)';
  const X = root.dir === 'rtl' ? 1 : -1; // the side reading starts from
  const KINDS = {
    up:    { from: '0 30px', ms: 900 },
    slow:  { from: '0 30px', ms: 1400 },
    side:  { from: `${38 * X}px 0`, ms: 900 },
    glide: { from: `${60 * X}px 0`, ms: 2000 },
    small: { from: '0 12px', ms: 700 },
    soft:  { from: '0 14px', ms: 1600 }, // a slow fade with a small nudge up
    fade:  { from: '0 0', ms: 1600 }     // in place, no movement
  };
  const isK = !!document.querySelector('.k-top');

  /* [what moves, how, gap between neighbours in ms] */
  const REVEALS = isK ? [
    ['.k-about .k-stack', 'soft', 0],
    ['.k-steps .k-stack', 'fade', 0],
    ['.k-lib .k-stack > span, .kw-h > span', 'glide', 110],
    ['.k-about .txt > :not(.k-stack, .k-wm), .k-lib .txt > :not(.k-stack)', 'up', 80],
    ['.k-collage .ph-a, .k-collage .ph-b', 'slow', 120],
    ['.k-collage .k-note', 'up', 90],
    ['.ki-intro > *', 'up', 80],
    ['.ki-grid > li', 'up', 60],
    ['.k-head > *', 'up', 80],
    ['.k-card', 'up', 90],
    ['.k-grant', 'side', 80],
    ['.k-libfig', 'slow', 0],
    ['.kw-top > .link', 'small', 0],
    ['.tk', 'up', 90],
    ['.k-arc .side > :not(ul, .k-empty)', 'up', 80],
    ['.k-thumbs > li', 'side', 70],
    ['.k-feat', 'slow', 0],
    ['.k-arc .kinds > a', 'up', 80],
    ['.k-arc .panel > .btn, .k-evnav > *', 'small', 0],
    ['.k-ev', 'side', 90],
    ['.k-fac .txt > :not(.acts)', 'up', 80],
    ['.k-fac .acts > a', 'side', 70],
    ['.k-fac .pics > img', 'slow', 120],
    ['.k-friends > h2, .k-friends > ul > li, .k-friends .masaha > *', 'up', 80],
    ['.k-nl .card', 'slow', 0],
    ['.k-foot .cols > *', 'up', 80],
    ['.k-foot .base > *', 'small', 70]
  ] : [
    ['.story .txt > *', 'up', 80],
    ['.story .quote', 'slow', 0],
    ['.tlx-head > *', 'up', 80],
    ['.tlx-item > *', 'side', 0], // the contents, not the slide: moving a slide would move the place it stops at
    ['.im-body .lead > *', 'up', 80],
    ['.figs > li', 'up', 60],
    ['.im-body .note', 'small', 0],
    ['.sec .head > *', 'up', 80],
    ['.pgrid > .pcard', 'up', 90],
    ['.glist > li, .evs > li', 'side', 80],
    ['.lx-sheet > *', 'up', 80],
    ['.lx-fact', 'small', 0],
    ['.ngrid > .ncard', 'up', 90],
    ['.st-h > *', 'up', 80],
    ['.acts-3 > .act', 'up', 90],
    ['.arcs > .arcard', 'up', 90],
    ['.tools2 > *', 'small', 70],
    ['.records > .record', 'up', 90],
    ['.letter .env', 'slow', 0],
    ['.dx-body > *', 'up', 80],
    ['.dx-tabs > .dx-tab', 'side', 60],
    ['.partners > h2, .logos > li, .masahaat > *', 'up', 80],
    ['.f-about > *, .f-links > *', 'up', 60],
    ['.f-voice > div:first-child > *, .f-voice .btn', 'up', 70],
    ['.legal > *', 'small', 70]
  ];
  /* thin dividers only: the bar above a title belongs to the title and moves with it */
  const LINES = isK ? '.ki-grid > li, .k-grant'
    : '.glist, .evs, .glist a, .evs > li, .figs > li, .f-voice';
  /* photographs that drift */
  const DRIFT = isK
    ? '.k-libfig > img, .k-feat > img, .k-collage .ph-a > img, .k-collage .ph-b > img'
    : '.story figure > img, .im-photo > img, .fac .stage > img, .lx-st > img';
  const COUNTS = isK ? '.ki-total b, .ki-grid b, .k-libfig figcaption b' : '.lx-fact b';

  /* ---------- Option K: the headline types itself ----------
     The full text stays in the page (for layout, search and screen readers); what is not typed yet is only painted transparent.
     So Arabic letters keep their joined shapes and the lines never jump. */
  const title = isK && document.querySelector('.k-hero h1');
  if (title && window.CSS && CSS.highlights && window.Highlight && title.getBoundingClientRect().bottom > 0) {
    const nodes = [], walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) nodes.push(walk.currentNode);
    const cut = window.Intl && Intl.Segmenter ? t => [...new Intl.Segmenter(root.lang).segment(t)].map(g => g.segment) : t => [...t];
    const stops = nodes.flatMap(node => { let at = 0; return cut(node.data).map(ch => ({ node, from: at, to: at += ch.length, ch })); });
    const rest = new Range(), one = new Range(), caret = document.createElement('span');
    caret.className = 'm-caret wait'; caret.setAttribute('aria-hidden', 'true');
    rest.setStart(nodes[0], 0); rest.setEnd(nodes.at(-1), nodes.at(-1).length);
    CSS.highlights.set('untyped', new Highlight(rest));
    title.classList.add('m-type'); title.append(caret);
    /* the caret stands at the end of the last typed letter, or before the first one */
    const place = n => {
      const s = stops[Math.max(0, n - 1)];
      one.setStart(s.node, s.from); one.setEnd(s.node, s.to);
      const r = one.getBoundingClientRect(), h = title.getBoundingClientRect();
      if (!r.height) return; // a space swallowed by a line break
      const left = (n > 0) === (X === 1);
      caret.style.left = (left ? r.left - 4 : r.right + 1) - h.left + 'px';
      caret.style.top = r.top + r.height * .16 - h.top + 'px';
      caret.style.height = r.height * .68 + 'px';
      caret.style.color = getComputedStyle(s.node.parentElement).color;
    };
    const type = n => {
      if (n < stops.length) rest.setStart(stops[n].node, stops[n].from); else rest.collapse(false);
      place(n);
      if (n === 1) caret.classList.remove('wait');
      if (n >= stops.length) {
        CSS.highlights.delete('untyped');
        caret.classList.add('wait');
        setTimeout(() => { caret.classList.remove('wait'); caret.classList.add('done'); }, 2000);
        setTimeout(() => caret.remove(), 2600);
        return;
      }
      /* an uneven human rhythm, a short breath between words */
      setTimeout(type, (stops[n].ch === ' ' ? 95 : 48) + Math.random() * 34, n + 1);
    };
    place(0);
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(() => { place(0); setTimeout(type, 450, 1); });
  }

  /* ---------- Reveals and lines ---------- */
  const waiting = new Map(); // element -> [{ anim, group, gap }]
  const hold = (el, frames, opts, group, gap, target = el) => {
    const anim = target.animate(frames, { easing: EASE, fill: 'backwards', ...opts });
    anim.pause(); // parked on its first frame until it is seen
    const list = waiting.get(el) || [];
    list.push({ anim, group, gap });
    waiting.set(el, list);
  };
  const play = (el, order) => {
    (waiting.get(el) || []).forEach(({ anim, group, gap }) => {
      const n = order.get(group) || 0;
      order.set(group, n + 1);
      if (gap) anim.effect.updateTiming({ delay: Math.min(n, 5) * gap });
      anim.play();
    });
    waiting.delete(el);
    io.unobserve(el);
  };
  /* neighbours that arrive together are staggered; on phones, where they arrive one by one, they don't wait */
  const io = new IntersectionObserver(entries => {
    const order = new Map();
    entries.forEach(e => { if (e.isIntersecting || e.boundingClientRect.bottom < 0) play(e.target, order); });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });

  REVEALS.forEach(([sel, kind, gap]) => document.querySelectorAll(sel).forEach(el =>
    hold(el, [{ opacity: 0, translate: KINDS[kind].from }, {}], { duration: KINDS[kind].ms }, sel, gap)));

  /* the large logo marks behind About and the footer fade in where they stand, with a small nudge up:
     [what must be seen, what carries the mark, its pseudo-element] */
  if (isK) [['.k-about .k-stack', '.k-wm', null], ['.k-foot .voice', '.k-foot', '::before']].forEach(([seenBy, owner, pseudoElement]) => {
    const key = document.querySelector(seenBy), el = document.querySelector(owner);
    if (!key || !el) return;
    const rest = getComputedStyle(el, pseudoElement).translate; // the mark is placed with translate, so start from there
    const [x, y = '0px'] = rest === 'none' ? ['0px'] : rest.split(' ');
    hold(key, [{ opacity: 0, translate: `${x} calc(${y} + 14px)` }, {}], { duration: KINDS.soft.ms, ...(pseudoElement && { pseudoElement }) }, 'marks', 0, el);
  });

  document.querySelectorAll(LINES).forEach(el => {
    const s = getComputedStyle(el);
    [['top', s.borderTopWidth, s.borderTopColor, '::before'], ['bottom', s.borderBottomWidth, s.borderBottomColor, '::after']]
      .filter(([, w, , pseudo]) => parseFloat(w) && getComputedStyle(el, pseudo).content === 'none')
      .forEach(([side, w, color, pseudoElement]) => {
        el.style.setProperty('--m-' + side, color);
        el.style.setProperty('--m-' + side + '-w', w);
        el.classList.add('m-line', 'm-' + side);
        hold(el, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1100, pseudoElement }, 'lines', 70);
      });
  });

  /* ---------- Numbers count up from 0 the first time they are seen ---------- */
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, full = el.dataset.full, m = full.match(/^([\d,]+)(.*)$/), to = +m[1].replace(/,/g, ''), ms = 1600, t0 = performance.now();
    seen.unobserve(el);
    const tick = now => {
      const p = Math.min(1, Math.max(0, now - t0) / ms);
      el.textContent = p === 1 ? full : Math.round(to * (1 - Math.pow(2, -10 * p))).toLocaleString('en-US') + m[2];
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(() => { el.textContent = full; el.parentElement.style.minWidth = ''; }, ms + 250);
  }), { threshold: 0.6 });
  const nums = [...document.querySelectorAll(COUNTS)].filter(el => /^[\d,]+\D*$/.test(el.textContent.trim()) && el.getBoundingClientRect().top > innerHeight);
  nums.map(el => el.parentElement.getBoundingClientRect().width).forEach((w, i) => { nums[i].parentElement.style.minWidth = Math.floor(w) + 'px'; });
  nums.forEach(el => { el.dataset.full = el.textContent.trim(); el.textContent = '0'; seen.observe(el); });

  waiting.forEach((_, el) => io.observe(el));

  /* nothing may stay hidden: the page end, a keyboard jump, or printing releases it */
  const release = test => { const o = new Map(); [...waiting.keys()].forEach(el => { if (test(el)) play(el, o); }); };
  addEventListener('scroll', () => {
    if (!waiting.size) return;
    const end = innerHeight + scrollY >= root.scrollHeight - 4;
    release(el => { const r = el.getBoundingClientRect(); return r.bottom < 0 || (end && r.top < innerHeight); });
  }, { passive: true });
  document.addEventListener('focusin', e => release(el => el.contains(e.target)));
  addEventListener('beforeprint', () => {
    waiting.forEach(list => list.forEach(w => w.anim.finish())); waiting.clear();
    nums.forEach(el => { el.textContent = el.dataset.full; });
  });

  /* ---------- Drift ---------- */
  const layers = [];
  document.querySelectorAll(DRIFT).forEach(img => {
    img.classList.add('m-drift');
    const room = img.closest('section');
    if (getComputedStyle(room).overflowX === 'visible') room.classList.add('m-side');
    layers.push({ h: img, t: img, mode: 'photo', y: null });
  });
  [isK ? ['.k-hero', '.k-hero > img', 'top', .14] : ['.prints', '.prints', 'top', .14], ...(isK ? [] : [['.foot', '.foot', 'mid', -.1]])]
    .forEach(([host, el, mode, f]) => { const h = document.querySelector(host), t = document.querySelector(el); if (h && t) layers.push({ h, t, mode, f, y: null }); });

  /* layers ease toward their scroll target instead of snapping to it */
  const step = instant => {
    let moving = false;
    layers.forEach(l => {
      const r = l.h.getBoundingClientRect();
      if (r.bottom < -160 || r.top > innerHeight + 160) { l.y = null; return; }
      const photo = l.mode === 'photo', size = photo ? l.t.offsetHeight : r.height;
      const mid = r.top + r.height / 2 - (photo ? parseFloat(l.t.style.getPropertyValue('--py')) || 0 : 0) - innerHeight / 2; // where it sits without its own drift
      const goal = l.mode === 'top' ? Math.max(0, -r.top) * l.f : l.mode === 'mid' ? mid * l.f
        : Math.max(-1, Math.min(1, -mid / ((innerHeight + size) / 2))) * size * .065;
      l.y = instant || l.y === null ? goal : l.y + (goal - l.y) * .18;
      if (Math.abs(goal - l.y) > .2) moving = true;
      l.t.style.setProperty('--py', l.y.toFixed(1) + 'px');
    });
    return moving;
  };
  let raf = 0, idle = 0;
  const loop = () => { idle = step(false) ? 0 : idle + 1; raf = idle > 8 ? 0 : requestAnimationFrame(loop); };
  step(true);
  addEventListener('scroll', () => { idle = 0; if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
  addEventListener('resize', () => step(true), { passive: true });
})();
