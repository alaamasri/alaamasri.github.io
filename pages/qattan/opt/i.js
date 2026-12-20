/* Option I: the stone screen. A canvas of limestone sits over the building photograph;
   a grid of holes, graded in size across the facade, is cut through it and opens
   on load and as the visitor scrolls. */
(() => {
  const hall = document.querySelector('.stone-hall');
  const cv = hall && hall.querySelector('.screen');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const STEP = 22;                      /* the perforation module */
  const MAX = 21;                       /* stitch arm at full opening; the crosses then overlap into open photo */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stone = getComputedStyle(document.documentElement).getPropertyValue('--screen').trim() || '#fff';
  const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  /* the cut is our tatreez: each opening is a cross-stitch, two crossed bars */
  const C = Math.SQRT1_2;
  const stitch = (g, x, y, s) => {
    const L = s, T = s * 0.5 + Math.max(0, s - 14) * 1.3;
    for (const [dx, dy, nx, ny] of [[C, C, -C, C], [C, -C, C, C]]) {
      g.moveTo(x + L * dx + T / 2 * nx, y + L * dy + T / 2 * ny);
      g.lineTo(x - L * dx + T / 2 * nx, y - L * dy + T / 2 * ny);
      g.lineTo(x - L * dx - T / 2 * nx, y - L * dy - T / 2 * ny);
      g.lineTo(x + L * dx - T / 2 * nx, y + L * dy - T / 2 * ny);
      g.closePath();
    }
  };

  let W = 0, H = 0, holes = [];
  const build = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = hall.clientWidth; H = hall.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    holes = [];
    const solid = W * 0.58;             /* the start side stays solid stone for the words */
    for (let y = STEP / 2; y < H; y += STEP) {
      for (let x = STEP / 2; x < W; x += STEP) {
        /* larger toward the far edge, open the full height of the hero, a slow wave down the facade */
        let k = smooth(solid, solid * 0.22, x);
        k *= 0.82 + 0.18 * Math.sin(y / 70 + x / 260);
        holes.push(x, y, k);
      }
    }
  };

  let open = still ? 1 : 0.2;
  const draw = () => {
    /* the screen is made of white cross-stitches over the photograph:
       full size and merged on the words side, shrinking to nothing at the far edge */
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = stone;
    ctx.beginPath();
    for (let i = 0; i < holes.length; i += 3) {
      const r = (1 - Math.min(1, holes[i + 2] * open)) * MAX;
      if (r < 0.8) continue;
      stitch(ctx, holes[i], holes[i + 1], r);
    }
    ctx.fill("nonzero");
  };

  /* time-based tween, so a throttled tab simply lands on the end state */
  let from = open, to = open, t0 = 0, dur = 1, raf = 0;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    open = from + (to - from) * ease(p);
    draw();
    raf = p < 1 ? requestAnimationFrame(step) : 0;
  };
  const aim = (v, ms) => {
    if (still) { open = v; draw(); return; }
    from = open; to = v; dur = ms; t0 = performance.now();
    if (!raf) raf = requestAnimationFrame(step);
  };

  build(); draw();
  setTimeout(() => aim(1, 1600), 150);
  /* scrolling past the fold opens the screen wider onto the building */
  addEventListener('scroll', () => {
    const p = Math.min(1, Math.max(0, scrollY / hall.clientHeight));
    aim(1 + p * 0.6, 260);
  }, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { build(); draw(); }, 150); });

  /* Photographs meet the page through the same cut: a mask, solid inside,
     dissolving into shrinking cross-stitches toward the edge that faces the words */
  const edge = (img) => {
    const b = img.getBoundingClientRect();
    const w = Math.round(b.width), h = Math.round(b.height);
    if (!w || !h) return;
    const inner = (b.left + b.width / 2) > innerWidth / 2 ? "left" : "right";
    const band = Math.min(220, w * 0.34);
    const m = document.createElement("canvas"); m.width = w; m.height = h;
    const g = m.getContext("2d");
    /* photo everywhere, then white cross-stitches cut into it, growing toward the edge until they merge */
    g.fillStyle = "#000";
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    for (let y = STEP / 2; y < h + STEP; y += STEP) {
      for (let d = STEP / 2; d < band + STEP; d += STEP) {
        const k = smooth(0, band, d);
        const s = (1 - k) * MAX;
        if (s < 0.8) continue;
        stitch(g, inner === "left" ? d : w - d, y, s);
      }
    }
    g.fill("nonzero");
    const url = "url(" + m.toDataURL() + ")";
    img.style.webkitMaskImage = url; img.style.maskImage = url;
    img.style.webkitMaskSize = "100% 100%"; img.style.maskSize = "100% 100%";
  };
  const edges = () => document.querySelectorAll(".story figure img, .lib figure img").forEach(edge);
  if (document.readyState === "complete") edges(); else addEventListener("load", edges);
  let et; addEventListener("resize", () => { clearTimeout(et); et = setTimeout(edges, 200); });
})();
