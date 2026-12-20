/* Style switcher: a sticky button with a small panel for comparing looks of one design.
   <html data-styler="f">: option F family. Colour (navy E, navy centred, orange F, orange centred G),
     menu (big two-row or small one-row), language (Arabic or English page) and, on the English page,
     the English type (Inter Tight or Lora with Noto Sans). Stylesheets are picked by the head script,
     so a change is saved and the page reloads.
   <html data-styler="h">: option H, Gallery wall. Title and text faces, switched live. */
(() => {
  const root = document.documentElement;
  const kind = root.dataset.styler || 'f';
  const en = root.lang === 'en';
  const T = en
    ? { title: 'Page styles', theme: 'Colours', menu: 'Menu', lang: 'Language', font: 'English type' }
    : { title: 'أنماط الصفحة', theme: 'الألوان', menu: 'القائمة', lang: 'اللغة', font: 'الخط', head: 'خط العناوين', body: 'خط النصوص' };

  const F = {
    key: 'qattan-f-style', reload: true,
    groups: [
      { k: 'theme', label: T.theme, opts: en
        ? [['navy', 'Navy'], ['navy-centred', 'Navy, centred'], ['orange', 'Orange'], ['centred', 'Orange, centred']]
        : [['navy', 'كحلي'], ['navy-centred', 'كحلي وسطي'], ['orange', 'برتقالي'], ['centred', 'برتقالي وسطي']] },
      { k: 'menu', label: T.menu, opts: en ? [['big', 'Big menu'], ['small', 'Small menu']] : [['big', 'قائمة كبيرة'], ['small', 'قائمة صغيرة']] },
      { k: 'lang', label: T.lang, opts: [['ar', 'العربية'], ['en', 'English']] },
      ...(en ? [{ k: 'font', label: T.font, opts: [['inter', 'Inter Tight'], ['lora', 'Lora + Noto Sans']] }] : []),
    ],
    read: () => ({ theme: root.dataset.theme || 'orange', menu: root.dataset.menu || 'small', lang: en ? 'en' : 'ar', font: root.dataset.font || 'inter' }),
  };
  const H = {
    key: 'qattan-h-style', reload: false,
    groups: [
      { k: 'hhead', label: T.head, opts: [['messiri', 'المسيري'], ['cairo', 'القاهرة'], ['kufi', 'نوتو كوفي'], ['plex', 'بلكس'], ['tajawal', 'تجوال'], ['amiri', 'أميري'], ['changa', 'شانجا']] },
      { k: 'hbody', label: T.body, opts: [['readex', 'ريدكس'], ['plex', 'بلكس'], ['noto', 'نوتو سانس'], ['tajawal', 'تجوال']] },
    ],
    read: () => {
      let s = {}; try { s = JSON.parse(localStorage.getItem('qattan-h-style')) || {}; } catch {}
      return { hhead: s.hhead || 'messiri', hbody: s.hbody || 'readex' };
    },
  };
  const C = kind === 'h' ? H : F;
  const state = C.read();
  const paint = () => { if (!C.reload) Object.entries(state).forEach(([k, v]) => { root.dataset[k] = v; }); };
  paint();

  const box = document.createElement('div');
  box.className = 'styler';
  box.innerHTML = `
    <div class="st-panel" id="st-panel" role="dialog" aria-label="${T.title}" hidden>
      <b class="st-t">${T.title}</b>
      ${C.groups.map(g => `
        <div class="st-g" role="radiogroup" aria-label="${g.label}">
          <span class="st-l">${g.label}</span>
          <div class="st-seg">${g.opts.map(([v, t]) => `<button type="button" role="radio" data-k="${g.k}" data-v="${v}" aria-checked="${state[g.k] === v}">${t}</button>`).join('')}</div>
        </div>`).join('')}
    </div>
    <button type="button" class="st-btn" aria-expanded="false" aria-controls="st-panel" aria-label="${T.title}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>
    </button>`;
  document.body.append(box);

  const panel = box.querySelector('.st-panel');
  const btn = box.querySelector('.st-btn');
  const open = (v) => {
    panel.hidden = !v;
    btn.setAttribute('aria-expanded', v ? 'true' : 'false');
    try { sessionStorage.setItem(C.key + '-open', v ? '1' : ''); } catch {}
  };
  btn.addEventListener('click', () => open(panel.hidden));
  box.addEventListener('click', (e) => {
    const b = e.target.closest('.st-seg button');
    if (!b || state[b.dataset.k] === b.dataset.v) return;
    state[b.dataset.k] = b.dataset.v;
    const { lang, ...keep } = state;
    try { localStorage.setItem(C.key, JSON.stringify(keep)); } catch {}
    if (b.dataset.k === 'lang') { location.href = root.dataset.alt; return; }
    if (C.reload) { location.reload(); return; }
    paint();
    box.querySelectorAll(`.st-seg button[data-k="${b.dataset.k}"]`).forEach(x => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { open(false); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!box.contains(e.target)) open(false); });
  /* after a switch the panel comes back open, so looks can be compared in a row */
  try { if (sessionStorage.getItem(C.key + '-open')) open(true); } catch {}
})();
