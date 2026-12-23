// Option K: header state, mobile menu, milestone tabs, events stepper, archive filter, newsletter.
(() => {
  const fwd = document.documentElement.dir === 'ltr' ? 1 : -1; // reading direction on the x axis
  // EN / AR links keep the chosen banner (?banner=…)
  document.querySelectorAll('[data-lang]').forEach(l => { l.search = location.search; });

  const top = document.querySelector('.k-top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const menu = top.querySelector('.k-menu');
  menu.addEventListener('click', () => {
    const open = top.classList.toggle('open');
    menu.setAttribute('aria-expanded', open);
  });
  top.querySelectorAll('.k-nav a').forEach(a => a.addEventListener('click', () => { top.classList.remove('open'); menu.setAttribute('aria-expanded', false); }));

  // Main menu dropdowns: hover and keyboard focus open them on desktop, the arrow opens them on touch and phones
  const tgs = [...top.querySelectorAll('.k-nav .tg')];
  const setSub = (t, open) => { t.setAttribute('aria-expanded', open); t.parentElement.classList.toggle('on', open); };
  tgs.forEach(t => t.addEventListener('click', () => { const open = t.getAttribute('aria-expanded') !== 'true'; tgs.forEach(o => setSub(o, o === t && open)); }));
  document.addEventListener('click', e => { if (!e.target.closest('.k-nav .has') || e.target.closest('.k-nav a')) tgs.forEach(t => setSub(t, false)); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const t = tgs.find(t => t.parentElement.classList.contains('on')); if (t) { setSub(t, false); t.focus(); } } });

  // Panels behind the four-squares and login buttons
  top.querySelectorAll('.k-quick').forEach(quick => {
    const btn = quick.querySelector('button'), panel = quick.querySelector('.k-qpanel');
    const setQuick = open => { panel.hidden = !open; btn.setAttribute('aria-expanded', open); };
    btn.addEventListener('click', () => { setQuick(panel.hidden); top.classList.remove('open'); menu.setAttribute('aria-expanded', false); });
    menu.addEventListener('click', () => setQuick(false));
    panel.addEventListener('click', e => { if (e.target.closest('a')) setQuick(false); });
    document.addEventListener('click', e => { if (!quick.contains(e.target)) setQuick(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { setQuick(false); btn.focus(); } });
  });

  // Milestones: the dots on the line choose a year; the photo, story and the next two years follow
  const kt = document.querySelector('.kt');
  if (kt) {
    const tabs = [...kt.querySelectorAll('.kt-rail button')];
    const tag = kt.querySelector('.kt-photo .tag');
    const h = kt.querySelector('.kt-story h3'), p = kt.querySelector('.kt-story p'), after = kt.querySelector('.kt-after');
    const yearOf = t => t.querySelector('span').textContent;
    const fillAfter = i => {
      after.innerHTML = '';
      tabs.slice(i + 1, i + 3).forEach(t => {
        const li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button'; b.innerHTML = '<b><i></i></b>';
        b.querySelector('i').textContent = yearOf(t); b.querySelector('b').append(t.dataset.t);
        b.addEventListener('click', () => t.click()); li.append(b); after.append(li);
      });
    };
    // Photos cross-fade: the new one is laid over the old and faded in; the text swaps in a quick dip
    const disc = kt.querySelector('.kt-photo .disc');
    tabs.forEach(t => { const pre = new Image(); pre.src = t.dataset.img; });
    let textTimer;
    const show = (tab, instant) => {
      const i = tabs.indexOf(tab);
      tabs.forEach(t => t.setAttribute('aria-selected', t === tab));
      tag.textContent = yearOf(tab);
      const text = () => { h.textContent = tab.dataset.t; p.textContent = tab.dataset.p || ''; p.hidden = !tab.dataset.p; fillAfter(i); kt.classList.remove('swap'); };
      if (instant) { disc.querySelector('img').src = tab.dataset.img; return text(); }
      const next = document.createElement('img');
      next.src = tab.dataset.img; next.alt = ''; next.className = 'in'; disc.append(next);
      requestAnimationFrame(() => requestAnimationFrame(() => next.classList.remove('in')));
      setTimeout(() => { while (disc.children.length > 1 && disc.firstElementChild !== next) disc.firstElementChild.remove(); }, 500);
      clearTimeout(textTimer); kt.classList.add('swap'); textTimer = setTimeout(text, 180);
    };
    // Where the section is pinned (wide screens, and phones in Option K) it is a scroll track; the timeline stays pinned and the scroll picks the year
    const sec = kt.closest('.k-steps'), rail = kt.querySelector('.kt-rail');
    const pinEl = sec.querySelector('.kt-pin');
    const pinned = () => getComputedStyle(pinEl).position === 'sticky';
    const track = () => { const r = sec.getBoundingClientRect(); return { top: r.top + scrollY, len: sec.offsetHeight - innerHeight }; };
    const goTo = i => { const t = track(); scrollTo({ top: t.top + (i + .5) / tabs.length * t.len, behavior: 'smooth' }); };
    let cur = 0;
    const onScroll = () => {
      if (!pinned()) return;
      const t = track(), prog = Math.min(1, Math.max(0, (scrollY - t.top) / t.len));
      rail.style.setProperty('--p', prog.toFixed(3));
      rail.style.setProperty('--q', Math.min(1, Math.max(0, (prog * tabs.length - .5) / (tabs.length - 1))).toFixed(3));
      const i = Math.min(tabs.length - 1, Math.floor(prog * tabs.length));
      if (i !== cur) { cur = i; show(tabs[i]); }
    };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
    const pick = i => { if (pinned()) goTo(i); else if (i !== cur) { cur = i; show(tabs[i]); } };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => { if (t.getAttribute('aria-selected') !== 'true') pick(i); });
      t.addEventListener('keydown', e => {
        const d = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: -fwd, ArrowRight: fwd }[e.key]; if (!d) return;
        e.preventDefault(); const n = (i + d + tabs.length) % tabs.length; tabs[n].focus(); pick(n);
      });
    });
    kt.querySelector('.kt-next').addEventListener('click', () => {
      const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
      pick((i + 1) % tabs.length);
    });
    show(tabs[0], true); onScroll();
  }

  // Sliders (news): previous and next step one card; RTL scrollLeft runs negative
  document.querySelectorAll('.k-evrow').forEach(row => {
    const sec = row.parentElement, prev = sec.querySelector('.prev'), next = sec.querySelector('.next'); if (!prev || !next) return;
    const step = () => row.firstElementChild.offsetWidth + 22;
    const sync = () => {
      const x = Math.abs(row.scrollLeft), max = row.scrollWidth - row.clientWidth;
      prev.disabled = x < 4; next.disabled = x > max - 4;
    };
    prev.addEventListener('click', () => row.scrollTo({ left: fwd * Math.max(0, Math.abs(row.scrollLeft) - step()), behavior: 'smooth' }));
    next.addEventListener('click', () => row.scrollTo({ left: row.scrollLeft + fwd * step(), behavior: 'smooth' }));
    row.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
  });

  // Archive: filter thumbnails by year
  const filter = document.querySelector('.k-filter');
  if (filter) {
    const items = [...document.querySelectorAll('.k-thumbs li')], empty = document.querySelector('.k-empty');
    filter.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      filter.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      let shown = 0;
      items.forEach(li => { const on = b.dataset.y === 'all' || li.dataset.y === b.dataset.y; li.hidden = !on; shown += on; });
      empty.hidden = shown > 0;
    });
  }

  // Newsletter
  const form = document.querySelector('[data-k-news]');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    form.nextElementSibling.textContent = fwd > 0 ? 'Subscribed. The next newsletter will arrive at this address.' : 'تم الاشتراك. ستصلك النشرة القادمة على هذا البريد.';
    form.reset();
    const card = form.closest('.k-nl');
    if (card) { card.classList.remove('sent'); void card.offsetWidth; card.classList.add('sent'); }
  });

  // Settings panel: a design tool. One collapsible group per goal; controls write CSS variables, remember them, and copy them out
  const hero = document.querySelector('.k-hero');
  if (hero) {
    const root = document.documentElement, cache = {};
    const load = src => cache[src] || (cache[src] = fetch(src).then(r => r.text()));
    const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
    // Arabic fonts to try: El Messiri and Readex Pro are already on the page, the rest load from Google Fonts on first use
    const FONTS = { 'El Messiri': '', 'Readex Pro': '', 'Reem Kufi': 'wght@400..700', 'Noto Kufi Arabic': 'wght@100..900', 'IBM Plex Sans Arabic': 'wght@300;400;500;600;700', 'Cairo': 'wght@200..1000', 'Tajawal': 'wght@300;400;500;700;800', 'Almarai': 'wght@300;400;700;800', 'Noto Sans Arabic': 'wght@100..900', 'Noto Naskh Arabic': 'wght@400..700', 'Amiri': 'wght@400;700', 'Markazi Text': 'wght@400..700' };
    const loadFont = name => {
      if (!FONTS[name] || document.querySelector(`link[data-font="${name}"]`)) return;
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.font = name;
      l.href = `https://fonts.googleapis.com/css2?family=${name.replace(/ /g, '+')}:${FONTS[name]}&display=swap`;
      document.head.append(l);
    };
    // The official Option K (no ?banner= in the address) is fixed on the embroidered sash and offers only its settings;
    // option-l.html and the ?banner=… links keep the full panel
    const asked = new URLSearchParams(location.search).get('banner');
    const qb = ['veil', 'window', 'field', 'sash'].includes(asked) ? asked : null;
    const official = root.classList.contains('k-main') && !qb;
    // Stitched section edges: on by default only where the page opts in (option-l.html); a saved on/off choice wins
    const pageEdges = root.hasAttribute('data-edges'), pre = pageEdges ? 'l' : 'k', EDGE_ON = pre + '-edge-on';
    if (!official && localStorage.getItem(EDGE_ON) !== null) root.classList.toggle('tatreez-edges', localStorage.getItem(EDGE_ON) === '1');
    // Banner-specific controls show only while that banner is chosen
    function showWhen() {
      const p = document.querySelector('.k-tune'), b = groups.find(g => g.key === 'k-banner'); if (!p || !b || !b.val) return;
      p.querySelectorAll('[data-when]').forEach(l => { l.hidden = l.dataset.when !== b.val('--banner'); });
    }
    let groups = [{
      title: 'Header', key: 'k-header', el: root,
      opts: [
        ['--hdr-clear', 'Transparent over the hero', 'check'],
        ['--hdr-light', 'White text and icons over the hero', 'check'],
        ['--hdr-shade', 'Shade behind the header', 0, .8, .01, '']
      ],
      paint: g => { root.classList.toggle('hdr-solid', !g.val('--hdr-clear')); root.classList.toggle('hdr-dark', !g.val('--hdr-light')); }
    }, {
      title: 'Banner', key: 'k-banner', el: root,
      opts: [
        ['--banner', 'Style', 'choice', { veil: 'Photo with tatreez veil', window: 'Embroidered window', field: 'Arched doorway', sash: 'Embroidered sash' }],
        ['--hf-bg', 'Background colour', 'color', , , , 'field'],
        ['--hf-ink', 'Pattern colour', 'color', , , , 'field'],
        ['--hf-ink-a', 'Pattern strength', 0, 1, .01, '', 'field'],
        ['--hf-text', 'Text colour', 'color', , , , 'field'],
        ['--hs-tint', 'Band tint', 0, 1, .01, '', 'sash'],
        ['--hs-a', 'Stitch strength', 0, 1, .01, '', 'sash'],
        ['--hs-w', 'Band width', 40, 480, 1, 'px', 'sash'],
        ['--hs-x', 'Distance from left', 0, 1300, 1, 'px', 'sash'],
        ['--hs-scale', 'Pattern size', .3, 3, .05, '', 'sash']
      ],
      paint: g => { ['window', 'field', 'sash'].forEach(b => root.classList.toggle('hero-' + b, g.val('--banner') === b)); showWhen(); }
    }, {
      title: 'Hero pattern', key: 'k-hero-pattern', el: hero,
      opts: [
        ['--pat-color', 'Colour', 'color'],
        ['--pat-w', 'Size', 200, 1600, 4, 'px'],
        ['--pat-x', 'Horizontal position', -400, 400, 2, 'px'],
        ['--pat-y', 'Vertical position', -400, 400, 2, 'px'],
        ['--pat-start', 'Starts at (from top)', 0, 90, 1, '%'],
        ['--pat-ramp', 'Fade-in length', 2, 80, 1, '%'],
        ['--pat-veil', 'Fade (higher = fainter)', 0, .9, .01, ''],
        ['--pat-pool-a', 'Clear area behind text', 0, 1, .01, '']
      ],
      // The sheet is an SVG file, so a new colour is written into a copy of it
      paint: g => {
        const c = g.val('--pat-color');
        if (c === g.defaults['--pat-color']) return hero.style.removeProperty('--pat-sheet');
        load('img/tatreez-perf.svg').then(t => hero.style.setProperty('--pat-sheet', uri(t.replace('fill="#fff"', `fill="${c}"`))));
      }
    }, {
      title: 'Section patterns', key: pre + '-edge-pattern', el: root, toggle: true,
      opts: [
        ['--edge-w', 'Width (half on phones)', 8, 120, 1, 'px'],
        ['--edge-x', 'Horizontal position (half on phones)', -60, 60, 1, 'px'],
        ['--edge-scale', 'Pattern size', .3, 1.5, .01, ''],
        ['--edge-ink', 'Stitch colour', 'color'],
        ['--edge-ink-a', 'Stitch strength (lower = fainter)', 0, 1, .01, ''],
        ['--edge-bg', 'Band colour', 'color'],
        ['--edge-clear', 'Transparent band (section shows through)', 'check']
      ],
      presets: {
        'Red band': { '--edge-w': 48, '--edge-x': 0, '--edge-scale': 1, '--edge-ink': '#ffffff', '--edge-ink-a': .38, '--edge-bg': '#ff5440', '--edge-clear': 0 },
        'Stitches only': {}
      },
      paint: g => {
        root.style.setProperty('--edge-fill', g.val('--edge-clear') ? 'transparent' : g.val('--edge-bg'));
        const ink = g.val('--edge-ink'), a = g.val('--edge-ink-a');
        if (ink === g.defaults['--edge-ink'] && a === g.defaults['--edge-ink-a']) return root.style.removeProperty('--edge-tile');
        load('img/tatreez-edge.svg').then(t => root.style.setProperty('--edge-tile', uri(t.replace(/<g [^>]*>/, `<g fill="${ink}" fill-opacity="${a}">`))));
      }
    }, {
      title: 'Fonts', key: 'k-fonts', el: root,
      opts: [
        ['--display', 'Headings', 'font'],
        ['--text', 'Body text', 'font']
      ],
      paint: g => g.opts.forEach(([v]) => loadFont(g.val(v)))
    }];
    if (official) {
      const b = groups.find(g => g.key === 'k-banner');
      groups = [{ title: 'Banner', key: 'k-sash', el: root, opts: b.opts.filter(o => o[6] === 'sash').map(o => o.slice(0, 6)), paint() {} }];
      // Band values already tuned in the shared panel carry over once
      if (localStorage.getItem('k-sash') === null) {
        const old = JSON.parse(localStorage.getItem('k-banner') || '{}');
        localStorage.setItem('k-sash', JSON.stringify(Object.fromEntries(Object.entries(old).filter(([v]) => v.startsWith('--hs-')))));
      }
    }
    groups.forEach(g => {
      const cs = getComputedStyle(g.el);
      g.rest = {};
      g.type = v => g.opts.find(o => o[0] === v)[2];
      g.defaults = Object.fromEntries(g.opts.map(([v, , type]) => {
        const raw = cs.getPropertyValue(v).trim();
        if (type === 'choice') return [v, raw];
        if (type === 'font') { const m = raw.match(/^"?([^",]+?)"?\s*(?:,(.*))?$/); g.rest[v] = (m[2] || 'sans-serif').trim(); return [v, m[1]]; }
        return [v, type === 'color' ? raw.toLowerCase() : parseFloat(raw)];
      }));
      g.saved = JSON.parse(localStorage.getItem(g.key) || '{}');
      // a link like option-k.html?banner=field opens on that banner
      if (g.key === 'k-banner' && qb) g.saved['--banner'] = qb;
      g.val = v => v in g.saved ? g.saved[v] : g.defaults[v];
      g.unit = v => g.opts.find(o => o[0] === v)[5] || '';
      g.css = v => g.type(v) === 'choice' ? g.val(v) : g.type(v) === 'font' ? `"${g.val(v)}", ${g.rest[v]}` : g.val(v) + g.unit(v);
      g.apply = v => v in g.saved ? g.el.style.setProperty(v, g.css(v)) : g.el.style.removeProperty(v);
      g.opts.forEach(([v]) => g.apply(v));
      g.paint(g);
    });
    const btn = document.createElement('button');
    btn.className = 'k-tune-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Design settings'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';
    const panel = document.createElement('div');
    panel.className = 'k-tune'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Design settings');
    const control = (i, o) => { const html = field(i, o); return o[6] ? html.replace('<label', `<label data-when="${o[6]}"`) : html; };
    const field = (i, [v, label, min, max, step]) => min === 'check'
      ? `<label class="k"><input type="checkbox" data-g="${i}" data-v="${v}"> ${label}</label>`
      : min === 'color'
      ? `<label class="c">${label}<output data-o="${v}"></output><input type="color" data-g="${i}" data-v="${v}"></label>`
      : min === 'choice'
      ? `<label class="f">${label}<select data-g="${i}" data-v="${v}">${Object.entries(max).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>`
      : min === 'font'
      ? `<label class="f">${label}<select data-g="${i}" data-v="${v}">${Object.keys(FONTS).map(f => `<option>${f}</option>`).join('')}</select></label>`
      : `<label>${label}<output data-o="${v}"></output><input type="range" data-g="${i}" data-v="${v}" min="${min}" max="${max}" step="${step}"></label>`;
    const opened = JSON.parse(localStorage.getItem('k-tune-open') || '[]');
    panel.innerHTML = groups.map((g, i) => `<details class="grp" data-grp="${i}"${official || opened.includes(i) ? ' open' : ''}><summary>${g.title}</summary><div class="body">` +
      (g.toggle ? '<label class="t"><input type="checkbox" data-toggle> Show tatreez edges</label>' : '') +
      (g.presets ? '<div class="presets">' + Object.keys(g.presets).map(p => `<button type="button" data-g="${i}" data-preset="${p}">${p}</button>`).join('') + '</div>' : '') +
      g.opts.map(o => control(i, o)).join('') + '</div></details>').join('') +
      '<div class="row"><button type="button" class="reset">Reset</button><button type="button" class="copy">Copy values</button></div>';
    document.body.append(btn, panel);
    if (!official) panel.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => {
      localStorage.setItem('k-tune-open', JSON.stringify([...panel.querySelectorAll('details[open]')].map(x => +x.dataset.grp)));
    }));
    const toggle = panel.querySelector('[data-toggle]');
    const syncToggle = () => { if (!toggle) return; toggle.checked = root.classList.contains('tatreez-edges'); toggle.closest('.grp').classList.toggle('off', !toggle.checked); };
    syncToggle();
    if (toggle) toggle.addEventListener('change', () => { root.classList.toggle('tatreez-edges', toggle.checked); localStorage.setItem(EDGE_ON, toggle.checked ? '1' : '0'); syncToggle(); });
    const sync = () => groups.forEach(g => g.opts.forEach(([v]) => {
      const input = panel.querySelector(`[data-v="${v}"]`), out = panel.querySelector(`[data-o="${v}"]`);
      if (input.type === 'checkbox') input.checked = !!g.val(v); else input.value = g.val(v);
      if (out) out.textContent = g.val(v) + g.unit(v);
    }));
    sync(); showWhen();
    panel.addEventListener('input', e => {
      const v = e.target.dataset.v; if (!v) return;
      const t = e.target.type, g = groups[+e.target.dataset.g];
      const n = t === 'checkbox' ? +e.target.checked : t === 'range' ? +e.target.value : e.target.value;
      g.saved[v] = n; g.apply(v); g.paint(g); localStorage.setItem(g.key, JSON.stringify(g.saved));
      const out = panel.querySelector(`[data-o="${v}"]`); if (out) out.textContent = n + g.unit(v);
    });
    panel.addEventListener('click', e => {
      const p = e.target.dataset.preset; if (!p) return;
      const g = groups[+e.target.dataset.g];
      g.saved = { ...g.presets[p] }; g.opts.forEach(([v]) => g.apply(v)); g.paint(g);
      localStorage.setItem(g.key, JSON.stringify(g.saved)); sync();
    });
    panel.querySelector('.reset').addEventListener('click', () => {
      groups.forEach(g => { g.saved = {}; if (official) localStorage.setItem(g.key, '{}'); else localStorage.removeItem(g.key); g.opts.forEach(([v]) => g.apply(v)); g.paint(g); });
      if (!official) { localStorage.removeItem(EDGE_ON); root.classList.toggle('tatreez-edges', pageEdges); syncToggle(); }
      sync();
    });
    panel.querySelector('.copy').addEventListener('click', e => {
      const text = groups.map(g => g.opts.map(([v]) => `${v}: ${g.css(v)};`).join(' ')).join('\n');
      navigator.clipboard.writeText(text).then(() => { e.target.textContent = 'Copied'; setTimeout(() => { e.target.textContent = 'Copy values'; }, 1400); });
    });
    btn.addEventListener('click', () => { panel.hidden = !panel.hidden; btn.setAttribute('aria-expanded', String(!panel.hidden)); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
  }
})();

// Library tags on phones: one line only; tags that do not fit are dropped and the line ends with "…"
(() => {
  const row = document.querySelector('.k-topics');
  if (!row) return;
  const phone = matchMedia('(max-width: 640px)'), tags = [...row.children];
  const more = document.createElement('a');
  more.href = '#';
  more.textContent = '…';
  more.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'All topics' : 'كل المواضيع');
  row.append(more);
  const fit = () => {
    tags.forEach(t => { t.hidden = false; });
    more.hidden = true;
    if (!phone.matches || row.scrollWidth <= row.clientWidth) return;
    more.hidden = false;
    for (let i = tags.length - 1; i > 0 && row.scrollWidth > row.clientWidth; i--) tags[i].hidden = true;
  };
  fit();
  addEventListener('resize', fit);
  document.fonts?.ready.then(fit);
})();
