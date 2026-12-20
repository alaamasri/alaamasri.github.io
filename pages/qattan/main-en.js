// Qattan home concept: drawer index, quick finder, archive filter, calendar files, counters.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Today's date on the due-date slip
  const today = $('[data-today]');
  if (today) today.textContent = 'Today ' + new Intl.DateTimeFormat('ar-PS-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());


  // Count up the impact ledger once
  const fmt = new Intl.NumberFormat('en-US');
  const counter = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    counter.unobserve(e.target);
    $$('[data-count]', e.target).forEach(el => {
      const end = +el.dataset.count, suf = el.dataset.suffix || '';
      if (reduce) return;
      const t0 = performance.now(), dur = 1400;
      const step = t => {
        const p = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(2, -10 * p)));
        el.textContent = fmt.format(p === 1 ? end : v) + suf;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }), { threshold: .4 });
  const ledger = $('.ledger'); if (ledger) counter.observe(ledger);

  // Quick finder: searches the page's own catalogue of doors
  const entries = [
    ['Grant', 'var(--olive)', 'Visual Arts Studio Grant 2026', 'Closes in 49 days', '#grants'],
    ['Grant', 'var(--olive)', 'Performing Arts Grant 2026', 'Closes in 64 days', '#grants'],
    ['Grant', 'var(--olive)', 'Creative Writing Grant', 'Closes in 85 days', '#grants'],
    ['Event', 'var(--saffron)', 'Opening: Bouchra Khalili exhibition', '18 February · London', '#ev'],
    ['Event', 'var(--saffron)', 'The Annual Edward Said Lecture', '5 March · Ramallah', '#ev'],
    ['Event', 'var(--saffron)', 'Drama in Education workshop', '21 March · Ramallah', '#ev'],
    ['Library', 'var(--indigo)', 'Leila Al-Muqaddadi Al-Qattan Library catalogue', 'Books, Palestinian literature, oral history', '#lib'],
    ['Library', 'var(--indigo)', 'Book a reading seat', 'Ramallah · Gaza', '#lib'],
    ['Facilities', 'var(--glass)', 'Book a hall or space', 'Ramallah · Gaza', '#fac'],
    ['Facilities', 'var(--glass)', 'Guest House', 'Book a stay', '#fac'],
    ['Archive', 'var(--ink)', 'Loss Marginalia', 'Exhibition · 2026', '#arc'],
    ['Archive', 'var(--ink)', 'Opening of the Ramallah building', 'Visual material · 2018', '#arc'],
    ['Programme', 'var(--olive)', 'Culture Programme', 'Exhibitions and artist residencies', '#prog'],
    ['Programme', 'var(--olive)', 'Education Programme', 'Teacher training and educational research', '#prog'],
  ];
  const norm = s => s.replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
  const q = $('#q'), list = $('#q-results');
  let sel = -1;
  const render = () => {
    const v = norm(q.value.trim());
    if (!v) { list.hidden = true; q.setAttribute('aria-expanded', 'false'); return; }
    const hits = entries.filter(e => norm(e.join(' ')).includes(v)).slice(0, 6);
    sel = -1;
    list.innerHTML = hits.length
      ? hits.map((e, i) => `<li role="option"><a href="${e[4]}" id="r${i}"><span class="kind" style="--c:${e[1]}">${e[0]}</span><span>${e[2]}</span><small>${e[3]}</small></a></li>`).join('')
      : '<li class="empty">No results for this word. Try: grant, library, hall, exhibition.</li>';
    list.hidden = false; q.setAttribute('aria-expanded', 'true');
  };
  q.addEventListener('input', render);
  q.addEventListener('keydown', e => {
    const opts = $$('a', list);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!opts.length) return;
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
      opts.forEach((o, i) => o.setAttribute('aria-selected', String(i === sel)));
    } else if (e.key === 'Enter' && sel > -1) { e.preventDefault(); opts[sel].click(); }
    else if (e.key === 'Escape') { list.hidden = true; }
  });
  q.form.addEventListener('submit', e => { e.preventDefault(); const a = $('a', list); if (a) a.click(); });
  list.addEventListener('click', () => { list.hidden = true; q.blur(); });
  document.addEventListener('click', e => { if (!q.form.contains(e.target)) list.hidden = true; });
  $$('[data-focus]').forEach(b => b.addEventListener('click', () => { const t = $(b.dataset.focus); t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); }));

  // Archive: filter records by year and keyword
  const yearBtns = $$('.years-f button'), recs = $$('.record'), none = $('.norec');
  const aForm = $('[data-archive-search]'), aInput = aForm && $('input', aForm);
  let year = 'all';
  const filter = () => {
    const k = aInput ? norm(aInput.value.trim()) : '';
    let shown = 0;
    recs.forEach(r => { const ok = (year === 'all' || r.dataset.year === year) && (!k || norm(r.textContent).includes(k)); r.hidden = !ok; shown += ok; });
    none.hidden = shown > 0;
  };
  yearBtns.forEach(b => b.addEventListener('click', () => {
    year = b.dataset.year; yearBtns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); filter();
  }));
  if (aForm) { aForm.addEventListener('submit', e => { e.preventDefault(); filter(); }); aInput.addEventListener('input', filter); }

  // Add to calendar: a real .ics file per event
  $$('[data-ics]').forEach(b => b.addEventListener('click', () => {
    const [d, title, place] = b.dataset.ics.split('|'), day = d.replace(/-/g, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Qattan Foundation//AR', 'BEGIN:VEVENT',
      `UID:${day}-${Math.random().toString(36).slice(2)}@qattanfoundation.org`, `DTSTART;VALUE=DATE:${day}`,
      `SUMMARY:${title}`, `LOCATION:${place}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: `qattan-${day}.ics` });
    a.click(); URL.revokeObjectURL(a.href);
    b.classList.add('done'); b.setAttribute('aria-label', 'Added to calendar');
  }));

  // Newsletter: inline confirmation (concept)
  const nl = $('[data-newsletter]');
  if (nl) nl.addEventListener('submit', e => {
    e.preventDefault();
    nl.outerHTML = '<p class="done" role="status">Thank you. The next newsletter will reach you at the start of the month.</p>';
  });

  // Gentle parallax: the pattern layers drift against the scroll (pattern position only, via --py)
  if (!reduce) {
    const layers = $$(".front, .prog .sheet, .lib .sheet, .ev .sheet, .arc .sheet");
    let queued = false;
    const drift = () => {
      queued = false;
      const vh = innerHeight;
      layers.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        el.style.setProperty("--py", ((r.top + r.height / 2 - vh / 2) * -0.14).toFixed(1) + "px");
      });
    };
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(drift); } }, { passive: true });
    drift();
  }

  // Page ground: the calligraphy bobs gently as the page scrolls
  if (!reduce) {
    let q = false;
    const bob = () => { q = false; document.body.style.setProperty("--gy", (Math.sin(scrollY / 700) * 70).toFixed(1) + "px"); };
    addEventListener("scroll", () => { if (!q) { q = true; requestAnimationFrame(bob); } }, { passive: true });
  }
})();
