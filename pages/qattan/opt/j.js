/* Option J: the poster series. The hero cycles through four prints of the Foundation;
   the numbers on the red sheet pick one, hovering or focusing the sheet holds it. */
(() => {
  const hall = document.querySelector('.poster-hall');
  if (!hall) return;
  const prints = [...hall.querySelectorAll('.print')];
  const nums = [...hall.querySelectorAll('.nums button')];
  const cap = hall.querySelector('.series .cap');
  const sheet = hall.querySelector('.prints');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, timer = 0, held = false;

  const go = (k) => {
    i = (k + prints.length) % prints.length;
    prints.forEach((p, n) => p.classList.toggle('on', n === i));
    nums.forEach((b, n) => b.setAttribute('aria-selected', n === i ? 'true' : 'false'));
    cap.textContent = nums[i].dataset.cap;
  };
  const run = () => { clearInterval(timer); if (!still && !held) timer = setInterval(() => go(i + 1), 7000); };

  nums.forEach((b, n) => b.addEventListener('click', () => { go(n); run(); }));
  const hold = (v) => { held = v; run(); };
  sheet.addEventListener('pointerenter', () => hold(true));
  sheet.addEventListener('pointerleave', () => hold(false));
  sheet.addEventListener('focusin', () => hold(true));
  sheet.addEventListener('focusout', () => hold(false));
  run();
})();

// Timeline slider: arrows step one milestone; the milestone at the start edge is the one in focus
document.querySelectorAll('.tlx').forEach(tl => {
  const track = tl.querySelector('.tlx-track'), items = [...track.children];
  const prev = tl.querySelector('.prev'), next = tl.querySelector('.next');
  const rtl = getComputedStyle(track).direction === 'rtl';
  const last = items.length - 1, start = el => rtl ? -(el.offsetLeft + el.offsetWidth) : el.offsetLeft;
  const end = () => track.scrollWidth - track.clientWidth;
  /* where each milestone stops; on wide screens the last few share the end of the run */
  const stop = i => Math.min(end(), start(items[i]) - start(items[0]));
  /* the milestone asked for with the arrows, until the visitor scrolls by hand; quick taps count on from it */
  let goal = null;
  const at = () => {
    if (goal !== null) return goal;
    const x = Math.abs(track.scrollLeft);
    if (x >= end() - 2) return last;
    return items.reduce((best, _, i) => Math.abs(stop(i) - x) < Math.abs(stop(best) - x) ? i : best, 0);
  };
  const update = () => {
    const now = at();
    items.forEach((it, i) => it.classList.toggle('on', i === now));
    prev.disabled = now === 0; next.disabled = now === last;
  };
  const go = dir => {
    goal = Math.max(0, Math.min(last, at() + dir));
    track.scrollTo({ left: (rtl ? -1 : 1) * stop(goal), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    update();
  };
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(t => track.addEventListener(t, () => { goal = null; }, { passive: true }));
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  addEventListener('resize', () => { goal = null; update(); }); update();
});

// Small screens: the menu button opens the main menu as a list; tapping a name opens its links
(() => {
  const top = document.querySelector('.top'), burger = top && top.querySelector('.burger');
  if (!burger) return;
  const small = matchMedia('(max-width: 1180px)'), items = [...top.querySelectorAll('.ti')];
  const fold = except => items.forEach(t => { if (t !== except) { t.classList.remove('on'); const a = t.querySelector('.tab[aria-haspopup]'); if (a && small.matches) a.setAttribute('aria-expanded', 'false'); } });
  const set = open => { top.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)); if (!open) fold(); };
  burger.addEventListener('click', () => set(!top.classList.contains('open')));
  items.forEach(t => {
    const a = t.querySelector('.tab');
    a.addEventListener('click', e => {
      if (!small.matches) return;
      if (!t.querySelector('.sub')) return set(false);
      e.preventDefault(); fold(t);
      a.setAttribute('aria-expanded', String(t.classList.toggle('on')));
    });
    t.querySelectorAll('.sub a').forEach(l => l.addEventListener('click', () => { if (small.matches) set(false); }));
  });
  document.addEventListener('click', e => { if (!e.target.closest('.tabs, .burger')) set(false); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { set(false); burger.focus(); } });
  small.addEventListener('change', () => { set(false); items.forEach(t => { const a = t.querySelector('.tab'); a.removeAttribute('aria-expanded'); }); });
})();
