(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Hero: five lines, five companies ---------- */
  const hero = document.querySelector('.hx');
  if (hero) {
    const imgs = hero.querySelectorAll('.hx-img');
    const lines = hero.querySelectorAll('.hx-line');
    const tabs = hero.querySelectorAll('.hx-tab');
    const pauseBtn = hero.querySelector('.hx-pause');
    const DUR = 7000;
    hero.style.setProperty('--dur', DUR + 'ms');
    imgs.forEach(im => im.decode && im.decode().catch(() => {})); // decoded ahead so the fade never stalls
    let idx = 0, timer = null, paused = reduce;

    const show = (next) => {
      if (next === idx) return;
      const prev = idx;
      idx = (next + imgs.length) % imgs.length;
      lines[prev].classList.remove('on');
      lines[idx].classList.add('on');
      imgs.forEach((im, i) => im.classList.toggle('on', i === idx));
      tabs.forEach((t, i) => {
        t.classList.toggle('on', i === idx);
        t.setAttribute('aria-current', String(i === idx));
        if (i === idx) { t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; }
      });
    };
    const restart = () => {
      clearInterval(timer);
      if (!paused) timer = setInterval(() => show(idx + 1), DUR);
    };
    const setPaused = (p) => {
      paused = p;
      hero.classList.toggle('paused', p);
      pauseBtn.setAttribute('aria-pressed', String(p));
      pauseBtn.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow');
      restart();
    };
    tabs.forEach(t => t.addEventListener('click', () => {
      show(+t.dataset.i);
      // restart the progress hairline on the chosen tab
      t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
      restart();
    }));
    pauseBtn.addEventListener('click', () => setPaused(!paused));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearInterval(timer); else restart();
    });
    setPaused(paused);
  }

  /* ---------- Strip: drag and arrows ---------- */
  const track = document.querySelector('.track');
  if (track) {
    const frames = [...track.querySelectorAll('.fr')];
    const prevBtn = document.querySelector('.rnd[data-dir="-1"]');
    const nextBtn = document.querySelector('.rnd[data-dir="1"]');
    let active = 0, pending = null, pendingTimer = 0;

    const padStart = () => parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
    const frameLeft = i => frames[i].offsetLeft - track.offsetLeft - padStart();
    const goTo = (i) => {
      i = Math.max(0, Math.min(frames.length - 1, i));
      pending = i; clearTimeout(pendingTimer);
      pendingTimer = setTimeout(() => { pending = null; }, 900);
      track.scrollTo({ left: frameLeft(i), behavior: reduce ? 'auto' : 'smooth' });
    };
    const setActive = (i) => {
      active = i;
      const max = track.scrollWidth - track.clientWidth;
      prevBtn.disabled = track.scrollLeft <= 2;
      nextBtn.disabled = track.scrollLeft >= max - 2;
    };
    const nearest = () => {
      const max = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= max - 2) return frames.length - 1;
      let best = 0, bd = Infinity;
      frames.forEach((_, i) => {
        const d = Math.abs(frameLeft(i) - track.scrollLeft);
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    };
    let raf = 0;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setActive(nearest()));
      clearTimeout(track._t); track._t = setTimeout(() => setActive(nearest()), 120);
    }, { passive: true });
    const step = dir => {
      let i = (pending ?? active) + dir;
      // at the end several cards are in view at once, so going back skips to the first one that moves the row
      if (dir < 0) {
        const max = track.scrollWidth - track.clientWidth;
        const from = pending === null ? track.scrollLeft : Math.min(frameLeft(pending), max);
        while (i > 0 && frameLeft(i) >= from - 2) i--;
      }
      goTo(i);
    };
    prevBtn.addEventListener('click', () => step(-1));
    nextBtn.addEventListener('click', () => step(1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });

    // Mouse drag (touch keeps native scrolling)
    let down = false, moved = false, x0 = 0, s0 = 0;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; x0 = e.clientX; s0 = track.scrollLeft;
    });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add('dragging'); }
      if (moved) track.scrollLeft = s0 - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (moved) {
        track.classList.remove('dragging');
        goTo(nearest());
      }
    });
    track.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
    track.addEventListener('dragstart', e => e.preventDefault());

    setActive(0);
    window.addEventListener('resize', () => setActive(nearest()));
  }
})();
