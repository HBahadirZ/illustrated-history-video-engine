// Shared components: maps, migration routes, campfire, DNA helix, manuscripts.
(function () {
  const V = window.V, C = V.C, W = V.W, H = V.H, E = V.E;
  const S = (V.S = {});

  V.USED_ICONS = [
    'gi:mammoth', 'gi:sloth', 'gi:kangaroo', 'gi:bison', 'gi:camel', 'gi:campfire', 'gi:caveman', 'gi:wheat', 'gi:grain-bundle',
    'gi:dove', 'gi:peace-dove', 'gi:scroll-unfurled', 'gi:footprint', 'gi:footsteps', 'gi:dna1', 'gi:baobab', 'gi:huts-village', 'gi:hut',
    'gi:raft', 'gi:wood-canoe', 'gi:stone-axe', 'gi:fur-shirt', 'gi:primitive-torch', 'gi:deer', 'gi:person', 'gi:walk', 'gi:hiking',
    'gi:elephant', 'gi:sprout', 'gi:sun', 'gi:raining', 'gi:snowflake-1', 'gi:quill-ink', 'gi:open-book', 'gi:small-fire', 'gi:fire',
    'gi:bow-arrow', 'gi:thrown-spear', 'gi:stone-spear', 'gi:sailboat', 'gi:palm-tree', 'gi:oasis', 'gi:talk', 'gi:sun-cloud', 'gi:ram', 'gi:goat',
    'gi:cow', 'gi:sheep', 'gi:village', 'gi:flame', 'gi:compass', 'gi:candle-light', 'gi:feather', 'gi:quill', 'gi:ostrich', 'gi:armadillo',
    'ph:compass-rose-fill', 'ph:scales-fill', 'ph:star-of-david-fill', 'ph:cross-fill', 'ph:star-and-crescent-fill', 'ph:x-bold', 'ph:question-fill',
    'ph:moon-fill', 'ph:person-fill', 'ph:users-three-fill', 'ph:drop-fill',
  ];

  // ---------------- maps ----------------
  const PL = (S.PL = { x: 70, y: 158, w: 1780, h: 764 });
  V.prepare = function () {
    S.world = V.makeMap({ lon0: 155, w: -180, e: 180, s: -57, n: 73, ppd: PL.w / 360, land: 'land110', lakes: 'lakes110', grat: 30 });
    S.old = V.makeMap({ lon0: 45, w: -115, e: 115, s: -50, n: 66, ppd: 14, land: 'land50', lakes: 'lakes50', rivers: (r) => r.r <= 3, grat: 30 });
    const nearRiv = (r) => /Nile|Euphrates|Firat|Tigris|Dicle|Shatt al Arab|Al Furat|Jordan|Rosetta|Damietta|Murat|Karun|Orontes|Bahr/.test(r.n);
    S.near = V.makeMap({ lon0: 38, w: -17, e: 17, s: 23, n: 41.2, ppd: 62, land: 'land50', lakes: 'lakes50', smooth: 2, rivers: nearRiv, grat: 10, riverW: 1.5 });
    S.med = V.makeMap({ lon0: 30, w: -22, e: 22, s: 24.5, n: 47.5, ppd: 48, land: 'land50', lakes: 'lakes50', smooth: 2, rivers: null, grat: 10 });
    S.hejaz = V.makeMap({ lon0: 40, w: -9, e: 9, s: 16.5, n: 29.2, ppd: 116, land: 'land50', lakes: 'lakes50', smooth: 3, rivers: null, grat: 5 });
    S.tmp = V.canvas(W, H);
    S.tmp2 = V.canvas(W, H);
    buildRoutes();
    buildStars();
  };
  // draw fn into an offscreen layer and composite with alpha (true group opacity)
  S.group = function (ctx, alpha, fn, which = 'tmp') {
    if (alpha <= 0.002) return;
    if (alpha >= 0.998) { ctx.save(); fn(ctx); ctx.restore(); return; }
    const cv = S[which], c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
    c.save(); fn(c); c.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.drawImage(cv, 0, 0); ctx.restore();
  };

  S.WP = (lon, lat) => { const p = S.world.P(lon, lat); return [p[0] + PL.x, p[1] + PL.y]; };
  S.worldPlate = function (ctx, alpha = 1) {
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.fillStyle = 'rgba(60,112,112,0.06)'; ctx.fillRect(PL.x, PL.y, PL.w, PL.h);
    ctx.drawImage(S.world.canvas, PL.x, PL.y);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.6; ctx.strokeRect(PL.x, PL.y, PL.w, PL.h);
    ctx.lineWidth = 1; ctx.strokeRect(PL.x - 8, PL.y - 8, PL.w + 16, PL.h + 16);
    ctx.restore();
  };

  // ---------------- migration routes (world plate) ----------------
  const O = [37, 4];
  const RDEF = {
    afS: [O, [31, -8], [26, -20], [23, -30]],
    afW: [O, [28, 8], [15, 10], [2, 10], [-10, 11]],
    afN: [O, [33, 14], [31, 24], [20, 29], [5, 33], [-6, 33]],
    lev: [O, [35, 14], [32.5, 24], [34, 30], [36, 34]],
    eur: [[36, 34], [33, 39], [27, 42], [18, 46], [8, 47], [0, 45], [-5, 41]],
    sib: [[36, 34], [46, 36], [58, 38], [68, 42], [82, 48], [100, 52], [118, 56], [135, 62], [158, 66], [178, 66], [-165, 65], [-150, 64]],
    south: [O, [43.3, 12.3], [48, 14], [55, 17.5], [59, 22.5], [57.5, 25.8], [62, 25.3], [67.5, 24.5], [72.6, 20], [75.5, 12], [77.8, 8.3], [80.3, 13.5], [85.5, 20], [91, 22.5], [95, 17], [98.5, 10], [102.5, 3], [106, -6], [113, -7.8], [120, -9], [126, -9.2]],
    aus: [[126, -9.2], [131, -12.5], [134, -22], [144, -33]],
    eas: [[95, 17], [103, 22], [110, 27], [116, 33], [120, 40], [128, 43]],
    am: [[-150, 64], [-135, 59], [-126, 50], [-121, 40], [-110, 32], [-101, 21], [-90, 15], [-80, 8.5], [-77, -2], [-76, -13], [-70.5, -30], [-71, -45]],
    amE: [[-126, 50], [-110, 47], [-95, 42], [-80, 38]],
    saE: [[-77, -2], [-65, -5], [-52, -10], [-45, -18]],
  };
  // hook timing windows (fractions)
  const RWIN = { afS: [0, 0.25], afW: [0, 0.25], afN: [0.03, 0.28], lev: [0.06, 0.24], south: [0.08, 0.5], aus: [0.5, 0.62], eur: [0.24, 0.5], sib: [0.24, 0.68], eas: [0.38, 0.58], am: [0.68, 1], amE: [0.78, 0.95], saE: [0.9, 1] };
  function buildRoutes() {
    S.routes = {};
    for (const id in RDEF) {
      const pts = V.spline(RDEF[id].map((p) => S.WP(p[0], p[1])), 12), cum = V.cum(pts), L = cum[cum.length - 1];
      const beads = []; const n = Math.max(2, Math.round(L / 15));
      for (let i = 0; i <= n; i++) { const q = V.at(pts, i / n, cum); beads.push([q.x, q.y, i / n]); }
      S.routes[id] = { id, pts, cum, L, beads, win: RWIN[id] };
    }
  }
  S.RDEF = RDEF;
  // ember beads along a route. p = progress 0..1, t for flicker
  S.beads = function (ctx, id, p, t, o = {}) {
    if (p <= 0) return;
    const r = S.routes[id], { color = C.red, size = 3.7, glow = '236,120,40' } = o;
    for (const b of r.beads) {
      if (b[2] > p) break;
      const age = ((p - b[2]) * r.L) / 15; // beads since lit
      const flash = Math.max(0, 1 - age / 5);
      V.glow(ctx, b[0], b[1], 13 + flash * 20, glow, 0.2 + flash * 0.5);
      V.dot(ctx, b[0], b[1], size + flash * 2.4, color);
    }
    if (p < 1) { const h = V.at(r.pts, p, r.cum); V.glow(ctx, h.x, h.y, 46, '255,150,50', 0.75); V.dot(ctx, h.x, h.y, 6.5, '#C8501E'); }
  };
  // ink arrow along a route
  S.routeLine = function (ctx, id, p, o = {}) {
    const r = S.routes[id];
    return V.inkLine(ctx, r.pts, p, Object.assign({ color: C.red, width: 4.6, head: p > 0.04 ? 13 : 0, cum: r.cum }, o));
  };

  // ---------------- campfire night ----------------
  const FX = 960, FY = 835;
  S.FIRE = { x: FX, y: FY };
  let stars = [];
  function buildStars() {
    const r = V.rng(4242); stars = [];
    for (let i = 0; i < 520; i++) {
      const y = Math.pow(r(), 1.25) * 800;
      stars.push({ x: r() * W, y, r: 0.6 + Math.pow(r(), 3) * 2.6, ph: r() * 7, sp: 0.6 + r() * 2.2, a: 0.35 + r() * 0.65, warm: r() < 0.3 });
    }
    // milky way band
    const cv = V.canvas(W / 4, H / 4), c = cv.getContext('2d'), n = V.valueNoise(91);
    const img = c.createImageData(cv.width, cv.height), d = img.data;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
      const u = x / cv.width, v = y / cv.height;
      const band = Math.exp(-Math.pow((v - (0.62 - u * 0.52)) / 0.13, 2));
      const f = V.fbm(n, x / 34, y / 34, 4);
      const a = Math.max(0, band * (0.35 + f * 0.9) - 0.18) * (1 - V.smooth(0.55, 0.78, v));
      const i = (y * cv.width + x) * 4; d[i] = 205; d[i + 1] = 210; d[i + 2] = 240; d[i + 3] = Math.min(255, a * 120);
    }
    c.putImageData(img, 0, 0); S.milky = cv;
    // dust stars in the band
    for (let i = 0; i < 520; i++) {
      const u = r(), v = 0.62 - u * 0.52 + (r() + r() + r() - 1.5) * 0.11;
      if (v < 0 || v > 0.72) continue;
      stars.push({ x: u * W, y: v * H, r: 0.5 + r() * 0.8, ph: r() * 7, sp: 1 + r() * 2, a: 0.25 + r() * 0.4, warm: false });
    }
  }
  S.stars = function (ctx, t, z = 1, alpha = 1, cx = FX, cy = FY) {
    const k = 1 + (z - 1) * 0.22;
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
    ctx.globalAlpha *= 0.85; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(S.milky, 0, 0, W, H); ctx.restore();
    for (const s of stars) {
      const x = cx + (s.x - cx) * k, y = cy + (s.y - cy) * k;
      const tw = 0.72 + 0.28 * Math.sin(t * s.sp + s.ph);
      ctx.fillStyle = s.warm ? `rgba(255,224,170,${s.a * tw})` : `rgba(240,238,225,${s.a * tw})`;
      ctx.beginPath(); ctx.arc(x, y, s.r * (0.9 + 0.1 * k), 0, 7); ctx.fill();
      if (s.r > 2.3) V.glow(ctx, x, y, s.r * 7, '255,236,200', 0.22 * tw);
    }
    ctx.restore();
  };
  function hillPath(ctx, base, amp, seed, freq) {
    const n = V.valueNoise(seed);
    ctx.beginPath(); ctx.moveTo(-600, H + 400);
    for (let x = -600; x <= W + 600; x += 12) ctx.lineTo(x, base - amp * V.fbm(n, x / freq, 0.5, 3));
    ctx.lineTo(W + 600, H + 400); ctx.closePath();
  }
  function flame(ctx, x, y, w, h, sway, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x - w, y);
    ctx.bezierCurveTo(x - w * 1.15, y - h * 0.42, x - w * 0.25 + sway * 0.4, y - h * 0.62, x + sway, y - h);
    ctx.bezierCurveTo(x + w * 0.35 + sway * 0.4, y - h * 0.55, x + w * 1.2, y - h * 0.4, x + w, y);
    ctx.quadraticCurveTo(x, y + w * 0.5, x - w, y); ctx.fill();
  }
  S.fire = function (ctx, x, y, s, t) {
    const fl = 1 + 0.1 * Math.sin(t * 9.1) + 0.07 * Math.sin(t * 17.3 + 1) + 0.05 * Math.sin(t * 29.7 + 2);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // logs
    ctx.strokeStyle = '#120C0C'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-46, 8); ctx.lineTo(40, -8); ctx.moveTo(-38, -8); ctx.lineTo(48, 8); ctx.moveTo(-10, 12); ctx.lineTo(8, -12); ctx.stroke();
    flame(ctx, 0, 0, 30, 104 * fl, 9 * Math.sin(t * 5.3), '#C9431A');
    flame(ctx, -17, 2, 16, 56 * (2 - fl), 7 * Math.sin(t * 7.1 + 1), '#D9571E');
    flame(ctx, 19, 2, 15, 50 * fl, -6 * Math.sin(t * 6.3 + 2), '#D9571E');
    flame(ctx, 1, 0, 20, 74 * fl, 6 * Math.sin(t * 6.7 + 0.5), '#F08A2C');
    flame(ctx, 0, 0, 11, 42 * (2 - fl), 4 * Math.sin(t * 8.9 + 1.5), '#FFD27A');
    ctx.restore();
  };
  // z = zoom about the fire. o.people: 0..1 visibility of figures
  S.campfire = function (ctx, t, z = 1, o = {}) {
    V.nightBg(ctx);
    S.stars(ctx, t, z, o.stars ?? 1);
    ctx.save(); ctx.translate(FX, FY); ctx.scale(z, z); ctx.translate(-FX, -FY);
    // horizon glow
    const hg = ctx.createLinearGradient(0, 560, 0, 800); hg.addColorStop(0, 'rgba(120,96,120,0)'); hg.addColorStop(1, 'rgba(150,106,110,0.22)');
    ctx.fillStyle = hg; ctx.fillRect(-800, 560, W + 1600, 240);
    ctx.fillStyle = '#151A2C'; hillPath(ctx, 792, 84, 301, 420); ctx.fill();
    // distant baobabs
    V.icon(ctx, 'gi:baobab', 420, 712, 150, '#12162A');
    V.icon(ctx, 'gi:baobab', 1590, 728, 104, '#12162A');
    ctx.fillStyle = '#0D101D'; hillPath(ctx, 842, 36, 302, 520); ctx.fill();
    V.icon(ctx, 'gi:baobab', 1330, 716, 268, '#0A0C16');
    V.icon(ctx, 'gi:baobab', 166, 742, 214, '#0A0C16');
    const fl = 1 + 0.07 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 17.3 + 1);
    // light on the ground and in the air
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.save(); ctx.translate(FX, FY + 14); ctx.scale(1, 0.2); V.glow(ctx, 0, 0, 520 * fl, '255,130,50', 0.5); ctx.restore();
    V.glow(ctx, FX, FY - 40, 330 * fl, '255,120,40', 0.34);
    V.glow(ctx, FX, FY - 46, 150 * fl, '255,170,80', 0.45);
    ctx.restore();
    // people
    const pa = o.people ?? 1;
    if (pa > 0) {
      const col = '#08080E';
      V.icon(ctx, 'gi:person', FX - 196, FY - 50, 150, col, { alpha: pa });
      V.icon(ctx, 'gi:person', FX - 128, FY - 26, 96, col, { alpha: pa });
      V.icon(ctx, 'gi:person', FX + 150, FY - 54, 158, col, { alpha: pa });
      V.icon(ctx, 'gi:person', FX + 236, FY - 44, 138, col, { alpha: pa });
      V.icon(ctx, 'gi:person', FX + 300, FY - 22, 88, col, { alpha: pa });
      // warm rim light facing the fire
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [dx, hh] of [[-196, 150], [-128, 96], [150, 158], [236, 138], [300, 88]]) {
        V.glow(ctx, FX + dx - Math.sign(dx) * hh * 0.1, FY - 50 + (150 - hh) * 0.35, hh * 0.32, '255,120,50', 0.2 * pa);
      }
      ctx.restore();
    }
    S.fire(ctx, FX, FY, 1, t);
    // sparks
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const r = V.rng(9);
    for (let i = 0; i < 46; i++) {
      const T = 2.2 + r() * 2.6, ph = r() * T, dx = (r() - 0.5) * 150, w = 4 + r() * 6;
      const u = (((t + ph) / T) % 1 + 1) % 1;
      const x = FX + dx * u + Math.sin(u * w + ph) * 14, y = FY - 60 - u * (240 + r() * 200);
      ctx.fillStyle = `rgba(255,${170 + Math.round(60 * (1 - u))},90,${(1 - u) * 0.9})`;
      ctx.beginPath(); ctx.arc(x, y, 1.9 * (1 - u * 0.5), 0, 7); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
    // vignette
    const vg = ctx.createRadialGradient(W / 2, H / 2 + 80, 380, W / 2, H / 2, 1150); vg.addColorStop(0, 'rgba(6,8,16,0)'); vg.addColorStop(1, 'rgba(6,8,16,0.62)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  };

  // ---------------- DNA helix ----------------
  // horizontal (vertical=false) or vertical helix between a..b, centre c, amplitude A
  S.helix = function (ctx, a, b, c, A, t, p = 1, o = {}) {
    const { vertical = false, rungs = 40, color = C.ink, special = {}, width = 6, turns = 3.2, back = C.ink3 } = o;
    if (p <= 0) return;
    const L = (b - a) * V.clamp(p), ph = t * 0.9, k = (turns * Math.PI * 2) / (b - a);
    const pt = (u, sgn) => { const q = a + u, off = sgn * A * Math.sin(k * u + ph); return vertical ? [c + off, q] : [q, c + off]; };
    const depth = (u, sgn) => sgn * Math.cos(k * u + ph);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // rungs
    for (let i = 0; i < rungs; i++) {
      const u = ((i + 0.5) / rungs) * (b - a); if (u > L) break;
      const p1 = pt(u, 1), p2 = pt(u, -1), sp = special[i];
      ctx.strokeStyle = sp || back; ctx.lineWidth = sp ? width * 1.15 : width * 0.55; ctx.globalAlpha = sp ? 1 : 0.75;
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // strands in short segments so the nearer strand overlaps
    const step = 6, segs = [];
    for (let u = 0; u < L; u += step) for (const sgn of [1, -1]) segs.push([u, sgn, depth(u + step / 2, sgn)]);
    segs.sort((x, y) => x[2] - y[2]);
    for (const [u, sgn, d] of segs) {
      const p1 = pt(u, sgn), p2 = pt(Math.min(L, u + step + 0.8), sgn);
      ctx.strokeStyle = d < 0 ? back : color; ctx.lineWidth = width * (0.82 + 0.3 * d);
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    }
    ctx.restore();
  };

  // ---------------- manuscripts ----------------
  function writing(ctx, x, y, w, rows, lh, seed, color, rtl = false, alpha = 0.8, p = 1) {
    const r = V.rng(seed); ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.globalAlpha *= alpha;
    for (let i = 0; i < rows; i++) {
      if (i / rows > p) break;
      let cx = 0; const yy = y + i * lh, rowW = i === rows - 1 ? w * (0.45 + r() * 0.3) : w;
      while (cx < rowW - 8) {
        const ww = Math.min(rowW - cx, 14 + r() * 40);
        ctx.lineWidth = 2.4 + r() * 1.6;
        const x0 = rtl ? x + w - cx : x + cx, x1 = rtl ? x0 - ww : x0 + ww;
        ctx.beginPath(); ctx.moveTo(x0, yy + (r() - 0.5) * 1.6); ctx.lineTo(x1, yy + (r() - 0.5) * 1.6); ctx.stroke();
        cx += ww + 7 + r() * 6;
      }
    }
    ctx.restore();
  }
  S.writing = writing;
  function sheet(ctx, x, y, w, h, tone = 'rgba(247,236,205,0.78)') {
    ctx.save(); ctx.shadowColor = 'rgba(60,36,14,0.35)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    ctx.fillStyle = tone; ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(94,69,48,0.75)'; ctx.lineWidth = 1.6; ctx.strokeRect(x, y, w, h); ctx.restore();
  }
  // Torah-style scroll: two rollers with a sheet of columns between. cx,cy centre; open 0..1
  S.scroll = function (ctx, cx, cy, w, h, open = 1, o = {}) {
    const ww = Math.max(30, w * E.io(V.clamp(open))), x = cx - ww / 2, y = cy - h / 2;
    sheet(ctx, x, y, ww, h);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, ww, h); ctx.clip();
    const cols = o.cols || 3, gap = 26, cw = (w - gap * (cols + 1)) / cols, x0 = cx - w / 2;
    for (let i = 0; i < cols; i++) writing(ctx, x0 + gap + i * (cw + gap), y + 44, cw, o.rows || 11, (h - 80) / (o.rows || 11), 100 + i, C.ink, true, 0.72);
    ctx.restore();
    // rollers
    for (const s of [-1, 1]) {
      const rx = cx + (s * ww) / 2;
      ctx.save();
      const g = ctx.createLinearGradient(rx - 17, 0, rx + 17, 0); g.addColorStop(0, '#5A3A1E'); g.addColorStop(0.45, '#9A6B38'); g.addColorStop(1, '#4A2E16');
      ctx.fillStyle = g; ctx.fillRect(rx - 15, y - 12, 30, h + 24);
      ctx.fillStyle = '#4A2E16';
      for (const yy of [y - 12, y + h + 12]) { ctx.beginPath(); ctx.ellipse(rx, yy, 24, 9, 0, 0, 7); ctx.fill(); }
      ctx.fillRect(rx - 6, y - 58, 12, 48); ctx.fillRect(rx - 6, y + h + 10, 12, 48);
      for (const yy of [y - 62, y + h + 62]) { ctx.beginPath(); ctx.arc(rx, yy, 11, 0, 7); ctx.fill(); }
      ctx.restore();
    }
  };
  // open codex with two pages; illuminated initial on the left page
  S.codex = function (ctx, cx, cy, w, h, o = {}) {
    const x = cx - w / 2, y = cy - h / 2;
    ctx.save(); ctx.fillStyle = '#5A2E22'; ctx.shadowColor = 'rgba(60,36,14,0.35)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    ctx.fillRect(x - 14, y - 10, w + 28, h + 24); ctx.restore();
    sheet(ctx, x, y, w / 2, h); sheet(ctx, cx, y, w / 2, h);
    const g = ctx.createLinearGradient(cx - 34, 0, cx + 34, 0); g.addColorStop(0, 'rgba(90,60,30,0)'); g.addColorStop(0.5, 'rgba(90,60,30,0.32)'); g.addColorStop(1, 'rgba(90,60,30,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - 34, y, 68, h);
    const m = 30, cw = w / 2 - m * 2, rows = o.rows || 11, lh = (h - 80) / rows;
    // illuminated initial block
    ctx.save(); ctx.fillStyle = C.red; ctx.fillRect(x + m, y + 34, 62, 62); ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.strokeRect(x + m + 5, y + 39, 52, 52);
    ctx.restore();
    writing(ctx, x + m + 74, y + 46, cw - 74, 3, lh, 201, C.ink, false, 0.72);
    writing(ctx, x + m, y + 46 + 3 * lh, cw, rows - 3, lh, 202, C.ink, false, 0.72);
    writing(ctx, cx + m, y + 46, cw, rows, lh, 203, C.ink, false, 0.72);
  };
  // manuscript leaf with a decorated border and right-to-left lines
  S.leaf = function (ctx, cx, cy, w, h, o = {}) {
    const x = cx - w / 2, y = cy - h / 2;
    sheet(ctx, x, y, w, h);
    ctx.save(); ctx.strokeStyle = C.teal; ctx.lineWidth = 5; ctx.strokeRect(x + 16, y + 16, w - 32, h - 32);
    ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.strokeRect(x + 24, y + 24, w - 48, h - 48);
    // head-piece band with a row of small stars
    ctx.fillStyle = 'rgba(53,99,92,0.85)'; ctx.fillRect(x + 34, y + 34, w - 68, 44);
    ctx.fillStyle = C.gold; const n = Math.floor((w - 90) / 34);
    for (let i = 0; i < n; i++) star8(ctx, x + 34 + ((i + 0.5) * (w - 68)) / n, y + 56, 11, 0);
    ctx.restore();
    const rows = o.rows || 9, lh = (h - 150) / rows;
    writing(ctx, x + 44, y + 108, w - 88, rows, lh, 301, C.ink, true, 0.72);
  };
  function star8(ctx, x, y, r, rot = 0, inner = 0.54) {
    ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = rot + (i * Math.PI) / 8, rr = i % 2 ? r * inner : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }
  S.star8 = star8;

  // small helpers
  S.mlabel = function (ctx, str, x, y, p, o = {}) {
    V.textIn(ctx, str, x, y, p, Object.assign({ font: 'Garamond', italic: true, weight: 500, size: 32, halo: 7, color: C.ink, rise: 8 }, o));
  };
  S.sub = function (ctx, str, p, o = {}) { // scene sub-title, top-left
    V.textIn(ctx, str, o.x ?? 150, o.y ?? 228, p, Object.assign({ font: 'Fell', italic: true, size: 62, color: C.ink }, o));
  };
  // horizontal ink rule that draws on
  S.rule = function (ctx, x0, x1, y, p, color = C.ink2, w = 2) {
    if (p <= 0) return; ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (x1 - x0) * V.clamp(p), y); ctx.stroke(); ctx.restore();
  };
})();
