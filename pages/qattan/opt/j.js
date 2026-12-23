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
  const update = () => {
    const best = Math.min(items.length - 1, Math.round(Math.abs(track.scrollLeft) / items[0].offsetWidth));
    items.forEach((it, i) => it.classList.toggle('on', i === best));
    prev.disabled = best === 0; next.disabled = best === items.length - 1;
  };
  /* each tap aims at a milestone, counted from the last one asked for, so quick taps are never lost */
  const at = () => Math.min(items.length - 1, Math.round(Math.abs(track.scrollLeft) / items[0].offsetWidth));
  let goal = null, rest;
  const settle = () => { clearTimeout(rest); rest = setTimeout(() => { goal = null; }, 400); };
  const go = dir => {
    goal = Math.max(0, Math.min(items.length - 1, (goal ?? at()) + dir));
    track.scrollTo({ left: (rtl ? -1 : 1) * Math.abs(items[goal].offsetLeft + (rtl ? items[goal].offsetWidth : 0) - items[0].offsetLeft - (rtl ? items[0].offsetWidth : 0)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    settle();
  };
  track.addEventListener('scroll', settle, { passive: true });
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  addEventListener('resize', update); update();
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
