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
