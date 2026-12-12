// Group timeline: opens the photo being pointed at or focused. On touch, the first tap opens, the second visits.
(() => {
  const items = [...document.querySelectorAll('.ab-hist li')];
  const open = li => items.forEach(o => o.classList.toggle('on', o === li));
  let touch = false;
  items.forEach(li => {
    li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(li); });
    li.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
    li.addEventListener('focusin', () => { if (!touch) open(li); });
    li.addEventListener('keydown', () => { touch = false; });
    li.addEventListener('click', e => { if (touch && !li.classList.contains('on')) { e.preventDefault(); open(li); } });
  });
})();
