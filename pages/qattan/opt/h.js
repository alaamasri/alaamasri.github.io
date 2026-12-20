/* Option H: the hall changes room every seven seconds, with a wall label for each room */
(() => {
  const hall = document.querySelector('.hall');
  if (!hall) return;
  const rooms = [...hall.querySelectorAll('.room')];
  const tabs = [...hall.querySelectorAll('.count button')];
  const plate = hall.querySelector('.plate');
  const t = plate.querySelector('.l-t'), m = plate.querySelector('.l-m');
  const labels = [
    ['هوامش الفقد', 'معرض · مبنى المؤسسة، رام الله · 2026'],
    ['افتتاح معرض «حراكات»', 'معرض · رام الله · 2026'],
    ['مكتبة الأطفال في غزة', 'المكتبة · مركز القطان، غزة'],
    ['مركز القطان الثقافي', 'المرافق · غزة'],
  ];
  let i = 0;

  const go = (n) => {
    if (n === i) return;
    rooms[i].classList.remove('on'); rooms[i].classList.add('out');
    const prev = rooms[i];
    setTimeout(() => prev.classList.remove('out'), 1400);
    tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === n); b.classList.toggle('done', k < n); });
    i = n;
    rooms[i].classList.add('on');
    [t.textContent, m.textContent] = labels[i];
    plate.classList.remove('swap'); void plate.offsetWidth; plate.classList.add('swap');
  };

  tabs.forEach((b, k) => b.addEventListener('click', () => go(k)));
  /* The progress bar is the clock: when it fills, the next room opens; pausing the bar pauses the hall */
  hall.addEventListener('animationend', (e) => { if (e.animationName === 'fill') go((i + 1) % rooms.length); });
  hall.querySelector('.label').addEventListener('pointerenter', () => hall.classList.add('paused'));
  hall.querySelector('.label').addEventListener('pointerleave', () => hall.classList.remove('paused'));
  hall.addEventListener('focusin', () => hall.classList.add('paused'));
  hall.addEventListener('focusout', () => hall.classList.remove('paused'));
})();
