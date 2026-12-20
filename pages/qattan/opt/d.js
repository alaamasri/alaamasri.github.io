// Option D: open/close the action-strip panels (quick access, login).
(() => {
  const btns = [...document.querySelectorAll('.dd > button[aria-controls]')];
  const close = except => btns.forEach(b => {
    if (b === except) return;
    b.setAttribute('aria-expanded', 'false');
    document.getElementById(b.getAttribute('aria-controls')).hidden = true;
  });
  btns.forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const p = document.getElementById(b.getAttribute('aria-controls'));
    const open = b.getAttribute('aria-expanded') !== 'true';
    close(b);
    b.setAttribute('aria-expanded', String(open));
    p.hidden = !open;
  }));
  document.addEventListener('click', e => { if (!e.target.closest('.dd')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

// Hero card: rotate the three lines about the foundation
(() => {
  const lines = [...document.querySelectorAll('.motto .mt p')], dots = [...document.querySelectorAll('.motto .dots i')];
  if (lines.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let k = 0;
  setInterval(() => {
    lines[k].classList.remove('on'); dots[k].classList.remove('on');
    k = (k + 1) % lines.length;
    lines[k].classList.add('on'); dots[k].classList.add('on');
  }, 4200);
})();
