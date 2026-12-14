// Our people: biographies show four lines; Read more opens the rest in place
document.querySelectorAll('.op-grid article').forEach((a, i) => {
  const p = a.querySelector('p'), b = document.createElement('button'), name = a.querySelector('h3').textContent;
  const label = open => { b.textContent = open ? 'Read Less' : 'Read More'; b.setAttribute('aria-expanded', open); b.setAttribute('aria-label', b.textContent + ': ' + name); };
  p.id = 'bio-' + (i + 1);
  b.type = 'button';
  b.setAttribute('aria-controls', p.id);
  label(false);
  b.addEventListener('click', () => label(a.classList.toggle('open')));
  a.append(b);
  const fit = () => { if (!a.classList.contains('open')) b.hidden = p.scrollHeight <= p.clientHeight + 2; };
  fit(); document.fonts.ready.then(fit); addEventListener('resize', fit);
});
