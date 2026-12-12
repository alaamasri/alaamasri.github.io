/* Phone and small-tablet menu: opens, closes (button, Escape, or a wider screen) and keeps focus inside. */
(() => {
  const nav = document.querySelector('.nav');
  const btn = nav && nav.querySelector('.nav-toggle');
  if (!btn) return;
  const links = [...nav.querySelectorAll('.nav-menu a')];
  links.forEach((a, i) => a.style.setProperty('--i', i));
  const rest = () => [...nav.parentElement.children].filter(e => e !== nav && !/^(SCRIPT|STYLE)$/.test(e.tagName));
  const set = open => {
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    rest().forEach(e => { e.inert = open; });
  };
  const isOpen = () => nav.classList.contains('is-open');
  btn.addEventListener('click', () => set(!isOpen()));
  addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { set(false); btn.focus(); } });
  matchMedia('(min-width: 981px)').addEventListener('change', e => { if (e.matches && isOpen()) set(false); });
  addEventListener('pageshow', e => { if (e.persisted && isOpen()) set(false); }); // back button
})();
