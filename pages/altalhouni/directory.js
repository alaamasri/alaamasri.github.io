(() => {
  const pic = document.querySelector('.ct-pic');
  const side = document.querySelector('.ct-side');
  const list = document.querySelector('.ct-list');
  const photo = pic.querySelector('img');
  const view = pic.querySelector('.ct-view');
  const office = { src: photo.getAttribute('src'), alt: photo.alt };
  const phone = window.matchMedia('(max-width: 900px)');
  const officeMap = view.href;

  const setPhoto = ({ src, alt, pos }) => {
    if (photo.getAttribute('src') === src) return;
    photo.classList.remove('in');
    photo.src = src; photo.alt = alt; photo.style.objectPosition = pos || '';
    void photo.offsetWidth;
    photo.classList.add('in');
  };

  const rows = document.querySelectorAll('.co-h');
  const body = btn => document.getElementById(btn.getAttribute('aria-controls'));
  // On phones the photo follows the details: the group's own, or those of the company that is open.
  const place = () => {
    const open = document.querySelector('.co-h[aria-expanded="true"]');
    const home = !phone.matches ? side : open ? body(open) : document.querySelector('.ct-open');
    if (pic.parentNode !== home) home.append(pic);
  };
  phone.addEventListener('change', place);
  place();

  // One company at a time: the list steps aside, and "All Companies", the Escape key
  // or the browser's back button brings it back to the same spot.
  const back = list.querySelector('.ct-back');
  let last = null, at = 0;
  const scrolled = () => phone.matches ? window.scrollY : list.scrollTop;
  const scrollTo = top => (phone.matches ? window : list).scrollTo({ top, behavior: 'instant' });
  // The map sits under the details and is only loaded when its company is opened. Not on phones.
  const addMap = (li, btn) => {
    if (phone.matches || !li.dataset.embed || li.querySelector('.ct-map')) return;
    const map = document.createElement('iframe');
    map.className = 'ct-map';
    map.title = 'Map: ' + btn.querySelector('.co-n').textContent;
    map.src = 'https://maps.google.com/maps?output=embed&q=' + li.dataset.embed;
    body(btn).append(map);
  };
  // Back in the list, the company just closed stays where it was, and always in view.
  const settle = () => {
    scrollTo(at);
    const row = last.getBoundingClientRect(), box = list.getBoundingClientRect();
    const from = phone.matches ? 80 : Math.max(box.top, 80), to = phone.matches ? window.innerHeight : Math.min(box.bottom, window.innerHeight);
    if (row.top < from || row.bottom > to) scrollTo(scrolled() + row.top - (from + to) / 2);
  };
  const show = (btn, from) => {
    const on = !!btn, li = on && btn.closest('.co');
    if (on) { at = from === undefined ? scrolled() : from; last = btn; addMap(li, btn); }
    last.setAttribute('aria-expanded', String(on));
    body(last).hidden = !on;
    last.closest('.co').classList.toggle('on', on);
    last.closest('.place').classList.toggle('on', on);
    list.classList.toggle('solo', on);
    list.classList.toggle('in', on);
    list.classList.toggle('out', !on);
    back.hidden = !on;
    setPhoto(on ? { src: li.dataset.img, alt: li.dataset.alt, pos: li.dataset.pos } : office);
    // each company's data-map is its Google Maps address; without one there is no button
    const link = on ? li.dataset.map : officeMap;
    view.hidden = !link;
    if (link) view.href = link;
    place();
    (on ? back : last).focus({ preventScroll: true });
    if (on) scrollTo(0); else { settle(); requestAnimationFrame(settle); }
  };
  const isOpen = () => list.classList.contains('solo');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const choose = (btn) => {
    if (isOpen()) { history.back(); return; }
    history.pushState({ company: btn.id, at: scrolled() }, '');
    show(btn);
  };
  back.addEventListener('click', () => history.back());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) history.back(); });
  window.addEventListener('popstate', e => {
    const btn = e.state && e.state.company && document.getElementById(e.state.company);
    if (btn && !isOpen()) show(btn, e.state.at); else if (!btn && isOpen()) show(null);
  });
  // Returning from a company page, or refreshing, reopens the company that was open.
  const open = history.state && history.state.company && document.getElementById(history.state.company);
  if (open) show(open, history.state.at);
  rows.forEach(btn => btn.addEventListener('click', () => choose(btn)));
  document.querySelectorAll('.cp[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (e) { return; }
    const t = b.textContent; b.textContent = 'Copied'; b.classList.add('done');
    setTimeout(() => { b.textContent = t; b.classList.remove('done'); }, 1400);
  }));

  // Everything starts closed, with the photo of the group office.
})();
