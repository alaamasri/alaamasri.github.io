(() => {
  // Exact pins come from the group's own Google Maps links. Zarqa and Al Muqabalain
  // are area markers until exact pins are supplied.
  const places = {
    building:   { at: [31.9632571, 35.9048233], z: 16, name: 'Group office', note: 'Abdali · 5 companies', row: 'b-hq' },
    mill:       { at: [32.0617, 36.0942], z: 13, name: 'Grand Flour Mills', note: 'Zarqa', row: 'b-gfm', area: true },
    bakery:     { at: [31.9033, 35.9135], z: 14, name: 'Bread Basket', note: 'Al Muqabalain', row: 'b-bb', area: true },
    doughworks: { at: [31.9532742, 35.8841664], z: 16, name: 'Dough Works', note: 'Abdoun', row: 'b-bb' }
  };
  const el = document.getElementById('map');
  const wide = () => window.matchMedia('(min-width: 901px)').matches;
  const panelW = () => (wide() ? document.querySelector('.dir-list').offsetWidth + 40 : 0);

  let map = null;
  const markers = {};
  if (el && window.L) {
    map = L.map(el, { zoomControl: false, scrollWheelZoom: false });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    Object.entries(places).forEach(([key, p]) => {
      const icon = L.divIcon({
        className: '', iconSize: null, iconAnchor: [8, 8],
        html: `<div class="pin${p.area ? ' area' : ''}" data-key="${key}"><i></i><span>${p.name} <small>· ${p.note}</small></span></div>`
      });
      markers[key] = L.marker(p.at, { icon, title: `${p.name}, ${p.note}` }).addTo(map)
        .on('click', () => openRow(p.row, key));
    });
    const all = L.latLngBounds(Object.values(places).map(p => p.at));
    map.fitBounds(all, { paddingTopLeft: [panelW() + 40, 80], paddingBottomRight: [80, 80], animate: false });
    window.addEventListener('resize', () => map.invalidateSize());
  }

  const setMap = (key) => {
    document.querySelectorAll('.pin').forEach(pin => pin.classList.toggle('on', pin.dataset.key === key));
    if (!map) return;
    Object.entries(markers).forEach(([k, m]) => m.setZIndexOffset(k === key ? 1000 : 0));
    const p = places[key];
    if (!p) {
      map.fitBounds(L.latLngBounds(Object.values(places).map(q => q.at)), { paddingTopLeft: [panelW() + 40, 80], paddingBottomRight: [80, 80] });
      return;
    }
    const pt = map.project(p.at, p.z).subtract([panelW() / 2, 0]);
    map.flyTo(map.unproject(pt, p.z), p.z, { duration: 0.9 });
  };

  const rows = document.querySelectorAll('.co-h');
  const closeAll = () => rows.forEach(b => {
    b.setAttribute('aria-expanded', 'false');
    document.getElementById(b.getAttribute('aria-controls')).hidden = true;
  });
  function openRow(id, key) {
    const btn = document.getElementById(id);
    closeAll();
    btn.setAttribute('aria-expanded', 'true');
    document.getElementById(btn.getAttribute('aria-controls')).hidden = false;
    btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    setMap(key || btn.closest('.co').dataset.map);
  }
  rows.forEach(btn => btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-expanded') === 'true') { closeAll(); return; }
    openRow(btn.id);
  }));
  document.querySelectorAll('.cp-map').forEach(b => b.addEventListener('click', () => {
    setMap(b.dataset.map);
    if (!wide()) el.scrollIntoView({ behavior: 'smooth' });
  }));
  document.querySelectorAll('.cp[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (e) { return; }
    const t = b.textContent; b.textContent = 'Copied'; b.classList.add('done');
    setTimeout(() => { b.textContent = t; b.classList.remove('done'); }, 1400);
  }));

  // Everything starts closed: no company open, no pin selected.
})();
