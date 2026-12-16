/* Scroll motion, shared. Same language as the AEG site: blocks rise and settle, rows are dealt in from the
   left, thin lines draw themselves, large layers drift. Uses the Web Animations API on opacity and
   translate only, so hover effects built on transform keep working. */
(() => {
  const root = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !root.animate) return;

  const EASE = 'cubic-bezier(.16,1,.3,1)';
  const KINDS = {
    up:     { from: '0 30px',  ms: 900 },
    slow:   { from: '0 30px',  ms: 1400 },
    side:   { from: '-38px 0', ms: 900 },
    right:  { from: '38px 0',  ms: 1400 },
    glide:  { from: '60px 0',  ms: 2000 },
    small:  { from: '0 12px',  ms: 700 },
    fade:   { from: '0 0',     ms: 1400 }
  };

  /* [what moves, how, gap between neighbours in ms] */
  const REVEALS = [
    /* home */
    ['.proof-in > div:first-child > *', 'up', 80],
    ['.ledger > div > *', 'up', 70],
    ['.strip-head > div:first-child > *', 'up', 80],
    ['.strip-ctl', 'small', 0],
    ['.track > .fr', 'side', 90],
    ['.family-quote blockquote', 'slow', 0],
    ['.family-quote figcaption > *', 'small', 90],
    ['.impact:not(.bn-kitchens) > .impact-txt > :not(.commit)', 'up', 80],
    ['.commit > div > *', 'up', 60],
    ['.news-teaser .container > .eyebrow, .news-teaser .section-head', 'up', 80],
    ['.news-grid > .news-card', 'up', 90],
    ['.news-teaser .container > div:last-child', 'small', 0],
    ['.reach > div > *', 'up', 80],
    ['.reach > img', 'fade', 0],
    ['.press-list > div > *', 'up', 50],
    /* about */
    ['.ab-story > img', 'slow', 0],
    ['.ab-story-t > div > *', 'up', 80],
    ['.ab-num > div', 'up', 80],
    ['.ab-hist > .eyebrow, .ab-hist > h2', 'up', 80],
    ['.ab-hist li', 'side', 80],
    ['.ab-val > div > *', 'up', 80],
    ['.ab-val dl > div > *', 'up', 60],
    ['.ab-team > div > *', 'up', 80],
    ['.ab-past > div > *', 'up', 80],
    /* history */
    ['.x-wide img', 'slow', 0],
    ['.c1-yr > *', 'up', 80],
    ['.c1-body > :not(.c1-ms)', 'up', 80],
    ['.c1-ms > li', 'up', 60],
    /* careers */
    ['.ca-work > *', 'up', 80],
    ['.ca-group > img', 'fade', 0],
    ['.ca-group > div > *', 'up', 80],
    ['.ca-jobs > h2, .ca-jobs > div > *', 'up', 80],
    /* impact */
    ['.im-photo', 'fade', 0],
    ['.im-msg > div > *', 'up', 80],
    ['.im-msg blockquote > *, .im-msg figcaption', 'slow', 110],
    ['.im-com-h > *', 'up', 80],
    ['.im-c > *', 'up', 60],
    /* our people */
    ['.op-team > .eyebrow, .op-team > h2', 'up', 80],
    ['.op-grid > article', 'up', 80],
    /* our business */
    ['.ob-sec > h2', 'up', 0],
    ['.ob-card', 'up', 90],
    /* company pages */
    ['.bn-lead-top > div > *, .bn-lead > h2', 'up', 80],
    ['.bn-cols > *', 'up', 90],
    ['.bn-story > div > *', 'up', 80],
    ['.bn-process-img, .bn-split-img', 'fade', 0],
    ['.bn-process-text > :not(.bn-steps, .bn-channels, .bn-clients)', 'up', 80],
    ['.bn-steps > li > *', 'right', 90] /* the number (li::before) stays still */,
    ['.bn-kitchens > .impact-txt > :not(.commit, .bn-names)', 'glide', 110],
    ['.bn-names > *', 'up', 70],
    ['.bn-channels > div > *', 'up', 70],
    ['.bn-clients > li', 'up', 60],
    ['.bn-range > .eyebrow, .bn-range > h2, .bn-range-head > div > *, .bn-range-head > p', 'up', 80],
    ['.bn-cat > li > *', 'up', 60],
    ['.bn-tiles > li', 'up', 90],
    ['.bn-split-text > *', 'up', 80],
    ['.bn-lead > .bn-btns, .bn-range > .bn-btns', 'small', 0],
    /* footer */
    ['.tf-top > *', 'up', 70],
    ['.tf-end > *', 'small', 70]
  ];
  const LINES = '.ledger > div, .family-quote figcaption, .commit > div, .press-list > div, .ab-val dl > div, .im-c, .op-two, .ob-sec > h2, .bn .ledger, .bn-cols > *, .bn-channels > div, .bn-clients > li, .bn-cat > li, .bn-names, .tf-end';
  /* [section that is measured, element that receives --py, mode, strength]
     'crop' moves the visible part of a photo inside its frame, in percent */
  const DRIFT = [
    ['.hx', '.hx-media', 'top', 0.14],
    ['.bn-hero', '.bn-hero-img', 'top', 0.14],
    ['.proof', '.proof', 'mid', -0.1],
    ['.impact', '.impact-img img', 'mid', -0.07],
    ['.ab-story > img', '.ab-story > img', 'crop', 16],
    ['.ab-past', '.ab-past > img', 'crop', 16],
    ['.x-wide', '.x-wide img', 'crop', 16],
    ['.im-wheat', '.im-wheat', 'crop', 16],
    ['.im-street', '.im-street', 'crop', 16],
    ['footer.tf', 'footer.tf', 'mid', -0.1]
  ];

  /* ---------- Reveals and lines ---------- */
  const waiting = new Map(); // element -> { anim, group, gap }
  const hold = (el, frames, opts, group, gap) => {
    const anim = el.animate(frames, { easing: EASE, fill: 'backwards', ...opts });
    anim.pause(); // parked on its first frame until it is seen
    const list = waiting.get(el) || [];
    list.push({ anim, group, gap });
    waiting.set(el, list);
  };
  const play = (el, order) => {
    (waiting.get(el) || []).forEach(({ anim, group, gap }) => {
      const n = order.get(group) || 0;
      order.set(group, n + 1);
      if (gap) anim.effect.updateTiming({ delay: anim.effect.getTiming().delay + Math.min(n, 5) * gap });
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

  REVEALS.forEach(([sel, kind, gap]) => {
    const k = KINDS[kind];
    document.querySelectorAll(sel).forEach(el =>
      hold(el, [{ opacity: 0, translate: k.from }, { opacity: 1, translate: '0 0' }], { duration: k.ms }, sel, gap));
  });
  document.querySelectorAll(LINES).forEach(el => {
    const s = getComputedStyle(el);
    [['top', s.borderTopWidth, s.borderTopColor, '::before'], ['bottom', s.borderBottomWidth, s.borderBottomColor, '::after']]
      .filter(([, w]) => parseFloat(w))
      .forEach(([side, , color, pseudoElement]) => {
        el.style.setProperty('--m-' + side, color);
        el.classList.add('m-line', 'm-' + side);
        hold(el, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1100, pseudoElement }, LINES, 70);
      });
  });
  /* numbered steps: the line runs down from one number to the next */
  document.querySelectorAll('.bn-steps > li:not(:last-child)').forEach(el =>
    hold(el, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 1400, delay: 250, pseudoElement: '::after' }, '.bn-steps > li', 0));
  /* fact numbers count up from 0 the first time they are seen */
  const num = (n, el) => el.dataset.sep ? n.toLocaleString('en-US') : String(n);
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.to, ms = 1600, t0 = performance.now();
    seen.unobserve(el);
    const tick = now => {
      const p = Math.min(1, Math.max(0, now - t0) / ms);
      el.textContent = num(Math.round(to * (p === 1 ? 1 : 1 - Math.pow(2, -10 * p))), el);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(() => { el.textContent = num(to, el); el.parentElement.style.minWidth = ''; }, ms + 250);
  }), { threshold: 0.6 });
  const counts = [...document.querySelectorAll('.count')].filter(el => el.getBoundingClientRect().bottom > 0);
  /* keep each number's full width, so its neighbours do not shift while it grows */
  counts.map(el => el.parentElement.getBoundingClientRect().width).forEach((w, i) => { counts[i].parentElement.style.minWidth = Math.ceil(w) + 'px'; });
  counts.forEach(el => { el.textContent = '0'; seen.observe(el); });

  waiting.forEach((_, el) => io.observe(el));

  /* nothing may stay hidden: the page end, a keyboard jump, or printing releases it */
  const release = test => { const o = new Map(); [...waiting.keys()].forEach(el => { if (test(el)) play(el, o); }); };
  addEventListener('scroll', () => {
    if (!waiting.size) return;
    const end = innerHeight + scrollY >= root.scrollHeight - 4;
    release(el => { const r = el.getBoundingClientRect(); return r.bottom < 0 || (end && r.top < innerHeight); });
  }, { passive: true });
  document.addEventListener('focusin', e => release(el => el.contains(e.target)));
  addEventListener('beforeprint', () => { waiting.forEach(l => l.forEach(w => w.anim.finish())); waiting.clear(); });

  /* ---------- Drift ---------- */
  const layers = DRIFT.flatMap(([host, el, mode, f]) => {
    const h = document.querySelector(host), t = document.querySelector(el);
    return h && t ? [{ h, t, mode, f, y: null }] : [];
  });
  const step = instant => {
    let moving = false;
    layers.forEach(l => {
      const r = l.h.getBoundingClientRect();
      if (r.bottom < -160 || r.top > innerHeight + 160) { l.y = null; return; }
      const mid = r.top + r.height / 2 - innerHeight / 2;
      const goal = l.mode === 'top' ? Math.max(0, -r.top) * l.f : l.mode === 'crop' ? -mid / innerHeight * l.f : mid * l.f;
      l.y = instant || l.y === null ? goal : l.y + (goal - l.y) * 0.18;
      if (Math.abs(goal - l.y) > (l.mode === 'crop' ? 0.02 : 0.2)) moving = true;
      l.t.style.setProperty('--py', l.mode === 'crop' ? l.y.toFixed(2) + '%' : l.y.toFixed(1) + 'px');
    });
    return moving;
  };
  let raf = 0, idle = 0;
  const loop = () => {
    idle = step(false) ? 0 : idle + 1;
    raf = idle > 8 ? 0 : requestAnimationFrame(loop);
  };
  step(true);
  addEventListener('scroll', () => { idle = 0; if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
  addEventListener('resize', () => step(true), { passive: true });
})();
