// Core engine: constants, utilities, parchment texture, text, icons, timeline.
(function () {
  const W = 1920, H = 1080, FPS = 30;
  const V = (window.V = { W, H, FPS, scenes: [], ready: false });

  const C = (V.C = {
    paper: '#EAD9B5', cream: '#F6EBCF', ink: '#33241A', ink2: '#5E4530', ink3: '#8A6E50',
    red: '#8E3320', ochre: '#B07A22', gold: '#D9A93C', teal: '#35635C', sea: '#6E9A96',
    indigo: '#2B3A55', green: '#5F7336', night: '#141C33', ember: '#F08A2C', plum: '#6A3550',
  });

  // ---------- math ----------
  V.rng = function (a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const clamp = (V.clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)));
  V.lerp = (a, b, t) => a + (b - a) * t;
  V.prog = (t, t0, d) => clamp((t - t0) / d);
  const E = (V.E = {
    lin: (t) => t,
    in: (t) => t * t * t,
    out: (t) => 1 - Math.pow(1 - t, 3),
    io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    io2: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    back: (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  });
  // eased progress
  V.ep = (t, t0, d, e = E.out) => e(clamp((t - t0) / d));
  V.smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  function valueNoise(seed) {
    const r = V.rng(seed), N = 256, g = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) g[i] = r();
    return function (x, y) {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      const x0 = xi & 255, x1 = (xi + 1) & 255, y0 = (yi & 255) << 8, y1 = ((yi + 1) & 255) << 8;
      const a = g[x0 + y0], b = g[x1 + y0], c = g[x0 + y1], d = g[x1 + y1];
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
  }
  V.valueNoise = valueNoise;
  function fbm(n, x, y, oct) {
    let s = 0, a = 0.5, f = 1, t = 0;
    for (let i = 0; i < oct; i++) { s += a * n(x * f, y * f); t += a; a *= 0.5; f *= 2; }
    return s / t;
  }
  V.fbm = fbm;

  V.canvas = function (w, h) {
    const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c;
  };

  // ---------- parchment ----------
  function makeParchment() {
    const cv = V.canvas(W, H), ctx = cv.getContext('2d');
    const img = ctx.createImageData(W, H), d = img.data;
    const nA = valueNoise(11), nB = valueNoise(23), nC = valueNoise(37), r = V.rng(5);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const n1 = fbm(nA, x / 520, y / 520, 5);
        const n2 = fbm(nB, x / 70, y / 70, 3);
        const n3 = nC(x / 9, y / 9);
        const g = r();
        const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
        const rr = Math.sqrt(dx * dx * 0.82 + dy * dy) + (n1 - 0.5) * 0.5;
        const vig = V.smooth(0.62, 1.32, rr);
        let L = 1 + (n1 - 0.5) * 0.17 + (n2 - 0.5) * 0.07 + (n3 - 0.5) * 0.035 + (g - 0.5) * 0.045 - vig * 0.27;
        const tint = clamp(vig * 0.6 + Math.max(0, 0.46 - n1) * 0.9);
        const R = (238 * (1 - tint) + 178 * tint) * L;
        const G = (222 * (1 - tint) + 134 * tint) * L;
        const B = (187 * (1 - tint) + 80 * tint) * L;
        const i = (y * W + x) * 4;
        d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    // fibres
    const r2 = V.rng(77);
    for (let i = 0; i < 2600; i++) {
      const x = r2() * W, y = r2() * H, len = 8 + r2() * 46, a = r2() * Math.PI * 2, bend = (r2() - 0.5) * 22;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * len / 2 + bend, y + Math.sin(a) * len / 2 - bend, x + Math.cos(a) * len, y + Math.sin(a) * len);
      const dark = r2() < 0.6;
      ctx.strokeStyle = dark ? `rgba(90,60,30,${0.03 + r2() * 0.06})` : `rgba(255,246,220,${0.05 + r2() * 0.1})`;
      ctx.lineWidth = 0.5 + r2() * 0.9; ctx.stroke();
    }
    // stains with darker rims
    for (let i = 0; i < 9; i++) {
      const x = r2() * W, y = r2() * H, rad = 60 + r2() * 190;
      const g = ctx.createRadialGradient(x, y, rad * 0.2, x, y, rad);
      g.addColorStop(0, 'rgba(140,96,48,0.0)'); g.addColorStop(0.82, 'rgba(140,96,48,0.035)');
      g.addColorStop(0.94, 'rgba(120,80,40,0.085)'); g.addColorStop(1, 'rgba(120,80,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rad, rad * (0.6 + r2() * 0.5), r2() * 3, 0, 7); ctx.fill();
    }
    // speckles
    for (let i = 0; i < 520; i++) {
      ctx.fillStyle = `rgba(80,52,26,${0.05 + r2() * 0.16})`;
      ctx.beginPath(); ctx.arc(r2() * W, r2() * H, 0.4 + r2() * 1.5, 0, 7); ctx.fill();
    }
    return cv;
  }

  function makeNight() {
    const cv = V.canvas(W, H), ctx = cv.getContext('2d');
    ctx.drawImage(V.parchment, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#182036'); g.addColorStop(0.55, '#27304E'); g.addColorStop(1, '#3A3550');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    // lift a little so texture reads
    ctx.fillStyle = 'rgba(40,52,92,0.28)'; ctx.fillRect(0, 0, W, H);
    return cv;
  }

  V.bg = (ctx) => ctx.drawImage(V.parchment, 0, 0);
  V.nightBg = (ctx) => ctx.drawImage(V.nightTex, 0, 0);

  // ---------- text ----------
  V.setFont = function (ctx, o) {
    const { font = 'Garamond', size = 36, weight = 400, italic = false, ls = 0 } = o;
    ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px "${font}", "Garamond", serif`;
    ctx.letterSpacing = ls + 'px';
  };
  V.text = function (ctx, str, x, y, o = {}) {
    const { color = C.ink, align = 'left', base = 'alphabetic', alpha = 1, halo = 0, haloColor = 'rgba(240,226,193,0.9)', dir = 'ltr' } = o;
    if (alpha <= 0.003) return 0;
    ctx.save();
    V.setFont(ctx, o);
    ctx.direction = dir;
    ctx.textAlign = align; ctx.textBaseline = base;
    ctx.globalAlpha *= alpha;
    if (halo) {
      ctx.lineJoin = 'round'; ctx.strokeStyle = haloColor; ctx.lineWidth = halo; ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
    const w = ctx.measureText(str).width;
    ctx.restore();
    return w;
  };
  V.measure = function (ctx, str, o) { ctx.save(); V.setFont(ctx, o); const w = ctx.measureText(str).width; ctx.restore(); return w; };
  // fade + rise in. p: 0..1 (already eased or raw)
  V.textIn = function (ctx, str, x, y, p, o = {}) {
    if (p <= 0) return;
    const e = E.out(clamp(p));
    V.text(ctx, str, x, y + (1 - e) * (o.rise ?? 14), Object.assign({}, o, { alpha: (o.alpha ?? 1) * e }));
  };
  V.wrap = function (ctx, str, maxW, o) {
    ctx.save(); V.setFont(ctx, o);
    const words = str.split(' '), lines = []; let cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
    }
    if (cur) lines.push(cur);
    ctx.restore(); return lines;
  };

  // ---------- geometry ----------
  V.spline = function (pts, seg = 14, alpha = 0.5) {
    // centripetal Catmull-Rom through pts ([x,y])
    if (pts.length < 3) return pts.slice();
    const out = [], P = [pts[0], ...pts, pts[pts.length - 1]];
    for (let i = 1; i < P.length - 2; i++) {
      const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2];
      const d = (a, b) => Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), alpha) || 1e-3;
      const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
      for (let s = 0; s < seg; s++) {
        const t = t1 + ((t2 - t1) * s) / seg;
        const A1 = mix(p0, p1, (t1 - t) / (t1 - t0), (t - t0) / (t1 - t0));
        const A2 = mix(p1, p2, (t2 - t) / (t2 - t1), (t - t1) / (t2 - t1));
        const A3 = mix(p2, p3, (t3 - t) / (t3 - t2), (t - t2) / (t3 - t2));
        const B1 = mix(A1, A2, (t2 - t) / (t2 - t0), (t - t0) / (t2 - t0));
        const B2 = mix(A2, A3, (t3 - t) / (t3 - t1), (t - t1) / (t3 - t1));
        out.push(mix(B1, B2, (t2 - t) / (t2 - t1), (t - t1) / (t2 - t1)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
    function mix(a, b, wa, wb) { return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb]; }
  };
  V.cum = function (pts) {
    const c = [0];
    for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return c;
  };
  // returns sub-polyline between fractions a..b (by length) and end tangent
  V.sub = function (pts, a, b, cum) {
    cum = cum || V.cum(pts); const L = cum[cum.length - 1], la = a * L, lb = b * L, out = [];
    for (let i = 1; i < pts.length; i++) {
      const s0 = cum[i - 1], s1 = cum[i];
      if (s1 < la) continue; if (s0 > lb) break;
      const p0 = pts[i - 1], p1 = pts[i], d = s1 - s0 || 1e-6;
      if (!out.length) { const f = clamp((la - s0) / d); out.push([p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f]); }
      const f = clamp((lb - s0) / d); out.push([p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f]);
    }
    return out;
  };
  V.at = function (pts, f, cum) {
    cum = cum || V.cum(pts); const L = cum[cum.length - 1], l = clamp(f) * L;
    for (let i = 1; i < pts.length; i++) {
      if (cum[i] >= l) {
        const d = cum[i] - cum[i - 1] || 1e-6, u = (l - cum[i - 1]) / d, p0 = pts[i - 1], p1 = pts[i];
        return { x: p0[0] + (p1[0] - p0[0]) * u, y: p0[1] + (p1[1] - p0[1]) * u, a: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) };
      }
    }
    const n = pts.length; return { x: pts[n - 1][0], y: pts[n - 1][1], a: Math.atan2(pts[n - 1][1] - pts[n - 2][1], pts[n - 1][0] - pts[n - 2][0]) };
  };
  V.trace = function (ctx, pts) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  };
  // animated ink line with optional arrow head. p = 0..1 drawn fraction
  V.inkLine = function (ctx, pts, p, o = {}) {
    const { color = C.ink, width = 4, head = 0, dash = null, alpha = 1, cum = null, from = 0, cap = 'round' } = o;
    if (p <= 0 || alpha <= 0) return null;
    const part = V.sub(pts, from, clamp(p), cum); if (part.length < 2) return null;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = cap; ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash);
    const n = part.length; let end = part[n - 1];
    let ang = Math.atan2(end[1] - part[Math.max(0, n - 4)][1], end[0] - part[Math.max(0, n - 4)][0]);
    V.trace(ctx, part); ctx.stroke();
    if (head) {
      ctx.setLineDash([]); ctx.fillStyle = color;
      ctx.translate(end[0], end[1]); ctx.rotate(ang);
      ctx.beginPath(); ctx.moveTo(head * 1.15, 0); ctx.lineTo(-head * 0.7, head * 0.72); ctx.lineTo(-head * 0.25, 0); ctx.lineTo(-head * 0.7, -head * 0.72); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    return { x: end[0], y: end[1], a: ang };
  };
  V.dot = function (ctx, x, y, r, color, alpha = 1) {
    if (alpha <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
  };
  V.ring = function (ctx, x, y, r, color, width = 2, alpha = 1) {
    if (alpha <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore();
  };
  V.glow = function (ctx, x, y, r, rgb, alpha = 1, mode = 'source-over') {
    if (alpha <= 0 || r <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = mode;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${alpha})`); g.addColorStop(0.35, `rgba(${rgb},${alpha * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  };
  // site marker: solid dot, ring, and repeating pulse
  V.marker = function (ctx, x, y, t, o = {}) {
    const { color = C.red, r = 8, appear = 1, pulse = true } = o;
    if (appear <= 0) return;
    const e = E.back(clamp(appear));
    if (pulse) {
      for (let k = 0; k < 2; k++) {
        const ph = ((t * 0.55 + k * 0.5) % 1 + 1) % 1;
        V.ring(ctx, x, y, r + ph * r * 3.4, color, 2.2, (1 - ph) * 0.55 * clamp(appear));
      }
    }
    V.dot(ctx, x, y, r * e + 3, 'rgba(240,226,193,0.9)');
    V.dot(ctx, x, y, r * e, color);
    V.dot(ctx, x - r * 0.28, y - r * 0.3, r * 0.28 * e, 'rgba(255,240,210,0.55)');
  };

  // ---------- icons ----------
  const iconImgs = {}, iconCache = new Map();
  V.loadIcons = function (names) {
    return Promise.all(names.map((n) => new Promise((res, rej) => {
      const body = window.ICONS[n]; if (!body) return rej(new Error('missing icon ' + n));
      const vb = n.startsWith('ph:') ? 256 : n.startsWith('gi:') ? 512 : 32;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 ${vb} ${vb}" color="#000">${body}</svg>`;
      const im = new Image(); im.onload = () => { iconImgs[n] = im; res(); }; im.onerror = () => rej(new Error('icon load ' + n));
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    })));
  };
  // solid silhouette of an outline icon (fills everything enclosed by the outline)
  const silh = {};
  V.silhouette = function (name) {
    if (silh[name]) return silh[name];
    const im = iconImgs[name]; if (!im) throw new Error('icon not preloaded: ' + name);
    const R = 512, c = V.canvas(R, R), x = c.getContext('2d'); x.drawImage(im, 0, 0, R, R);
    const id = x.getImageData(0, 0, R, R), a = id.data, N = R * R, out = new Uint8Array(N), st = [];
    const push = (i) => { if (!out[i] && a[i * 4 + 3] < 110) { out[i] = 1; st.push(i); } };
    for (let i = 0; i < R; i++) { push(i); push(N - R + i); push(i * R); push(i * R + R - 1); }
    while (st.length) {
      const i = st.pop(), px = i % R;
      if (px > 0) push(i - 1); if (px < R - 1) push(i + 1); if (i >= R) push(i - R); if (i < N - R) push(i + R);
    }
    for (let i = 0; i < N; i++) { a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = 0; if (!out[i]) a[i * 4 + 3] = 255; }
    x.putImageData(id, 0, 0); silh[name] = c; return c;
  };
  V.iconCanvas = function (name, size, color) {
    const s = Math.max(32, Math.ceil(size / 32) * 32), key = name + '|' + s + '|' + color;
    let c = iconCache.get(key);
    if (!c) {
      const im = name.startsWith('S|') ? V.silhouette(name.slice(2)) : iconImgs[name]; if (!im) throw new Error('icon not preloaded: ' + name);
      c = V.canvas(s, s); const x = c.getContext('2d');
      x.drawImage(im, 0, 0, s, s); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, s, s);
      iconCache.set(key, c);
    }
    return c;
  };
  V.icon = function (ctx, name, cx, cy, size, color = C.ink, o = {}) {
    const { alpha = 1, rot = 0, flip = false, sx = 1, sy = 1 } = o;
    if (alpha <= 0 || size <= 0.5) return;
    const c = V.iconCanvas(name, size * 1.5, color);
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(cx, cy); if (rot) ctx.rotate(rot); ctx.scale((flip ? -1 : 1) * sx, sy);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, -size / 2, -size / 2, size, size); ctx.restore();
  };

  // ---------- page furniture ----------
  V.border = function (ctx, alpha = 1, color = C.ink2) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha *= alpha * 0.75; ctx.strokeStyle = color;
    ctx.lineWidth = 2.2; ctx.strokeRect(34, 34, W - 68, H - 68);
    ctx.lineWidth = 0.9; ctx.strokeRect(43, 43, W - 86, H - 86);
    ctx.fillStyle = color;
    for (const [x, y] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]]) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-7, -7, 14, 14); ctx.restore();
    }
    ctx.restore();
  };
  // running chapter title at the top
  V.heading = function (ctx, str, alpha = 1, color = C.ink2, y = 98) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha *= alpha;
    const o = { font: 'FellSC', size: 40, ls: 5, color, align: 'center' };
    const w = V.measure(ctx, str, o);
    // paper patch so the title stays legible over maps
    const g = ctx.createLinearGradient(W / 2 - w / 2 - 180, 0, W / 2 + w / 2 + 180, 0);
    g.addColorStop(0, 'rgba(236,221,186,0)'); g.addColorStop(0.25, 'rgba(236,221,186,0.88)'); g.addColorStop(0.75, 'rgba(236,221,186,0.88)'); g.addColorStop(1, 'rgba(236,221,186,0)');
    if (color !== '#F1E3C0') { ctx.fillStyle = g; ctx.fillRect(W / 2 - w / 2 - 180, y - 44, w + 360, 62); }
    V.text(ctx, str, W / 2, y, o);
    ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.fillStyle = color;
    for (const s of [-1, 1]) {
      const x0 = W / 2 + s * (w / 2 + 26), x1 = x0 + s * 96;
      ctx.beginPath(); ctx.moveTo(x0, y - 13); ctx.lineTo(x1, y - 13); ctx.stroke();
      ctx.save(); ctx.translate(x1 + s * 9, y - 13); ctx.rotate(Math.PI / 4); ctx.fillRect(-4.5, -4.5, 9, 9); ctx.restore();
    }
    ctx.restore();
  };
  // soft cream patch behind text
  V.patch = function (ctx, x, y, w, h, alpha = 0.7, rgb = '240,227,195') {
    if (alpha <= 0) return;
    ctx.save();
    const c = V._patch || (V._patch = (() => {
      const cv = V.canvas(256, 256), x2 = cv.getContext('2d');
      const g = x2.createRadialGradient(128, 128, 30, 128, 128, 128);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x2.fillStyle = g; x2.fillRect(0, 0, 256, 256); return cv;
    })());
    const key = 'p' + rgb; let t = V[key];
    if (!t) { t = V.canvas(256, 256); const x3 = t.getContext('2d'); x3.drawImage(c, 0, 0); x3.globalCompositeOperation = 'source-in'; x3.fillStyle = `rgb(${rgb})`; x3.fillRect(0, 0, 256, 256); V[key] = t; }
    ctx.globalAlpha *= alpha; ctx.drawImage(t, x, y, w, h); ctx.restore();
  };
  // quotation block: lines of italic text + small-caps citation
  V.quote = function (ctx, lines, cite, x, y, p, o = {}) {
    const { size = 62, color = C.ink, citeColor = C.red, align = 'left', lh = 1.16, mark = true } = o;
    if (p <= 0) return;
    const n = lines.length;
    lines.forEach((ln, i) => {
      const pi = clamp(p * (n + 1.2) - i * 0.8);
      V.textIn(ctx, ln, x, y + i * size * lh, pi, { font: 'Fell', italic: true, size, color, align, halo: o.halo ?? 0, haloColor: o.haloColor });
    });
    if (cite) {
      const pc = clamp(p * (n + 1.2) - n * 0.8);
      V.textIn(ctx, cite, x, y + (n - 1) * size * lh + size * 0.92, pc, { font: 'FellSC', size: size * 0.5, ls: 3, color: citeColor, align, rise: 8, halo: o.halo ? o.halo * 0.8 : 0, haloColor: o.haloColor });
    }
  };

  // ---------- timeline ----------
  // sentences use '|' between timing units; numbers are spelled out so the pacing estimate is fair.
  function units(s) {
    let u = 0;
    for (const ch of s) {
      if (ch === ',') u += 4.5; else if (ch === ':' || ch === ';' || ch === '—') u += 6.5;
      else if (ch === '.' || ch === '?' || ch === '!') u += 9; else if (ch === '¶') u += 6; else u += 1;
    }
    return u;
  }
  V.scene = function (id, part, sentences, draw, opts = {}) { V.scenes.push(Object.assign({ id, part, sentences, draw }, opts)); };
  V.PARTS = { 1: 154.413, 2: 172.431 };
  V.TAIL = 3.6;
  V.buildTimeline = function () {
    let t0 = 0;
    for (const part of [1, 2]) {
      const ss = V.scenes.filter((s) => s.part === part);
      let total = 0; ss.forEach((s) => { s.u = s.sentences.map(units); total += s.u.reduce((a, b) => a + b, 0); });
      const lead = 0.25, tailSil = 0.35, k = (V.PARTS[part] - lead - tailSil) / total;
      let t = t0 + lead;
      ss.forEach((s, i) => {
        s.start = i === 0 ? t0 : t; s.cues = [];
        for (const u of s.u) { s.cues.push(t - s.start); t += u * k; }
        s.end = t;
      });
      ss[ss.length - 1].end = t0 + V.PARTS[part];
      t0 += V.PARTS[part];
    }
    const last = V.scenes[V.scenes.length - 1]; last.end += V.TAIL;
    V.scenes.forEach((s) => { s.dur = s.end - s.start; });
    V.duration = last.end; V.total = Math.round(V.duration * FPS);
  };

  const XF = 0.9, XLEAD = 0.62; // crossfade length and how much of it precedes the boundary
  let scratch = null;
  V.render = function (frame) {
    const t = frame / FPS, ctx = V.ctx;
    let i = V.scenes.findIndex((s) => t < s.end); if (i < 0) i = V.scenes.length - 1;
    // shift scene switch point slightly earlier than narration boundary
    const cur = V.scenes[i], prev = V.scenes[i - 1], next = V.scenes[i + 1];
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const drawScene = (c, s) => { c.save(); s.draw(c, t - s.start, s); c.restore(); };
    let A = cur, B = null, p = 0;
    if (next && t > cur.end - XLEAD) { A = cur; B = next; p = (t - (cur.end - XLEAD)) / XF; }
    else if (prev && t < prev.end + (XF - XLEAD)) { A = prev; B = cur; p = (t - (prev.end - XLEAD)) / XF; }
    if (A.cut && B) { // hard continuity: scene B handles its own entrance
      if (t >= A.end) drawScene(ctx, B); else drawScene(ctx, A);
    } else {
      drawScene(ctx, A);
      if (B) {
        if (!scratch) scratch = V.canvas(W, H);
        const sc = scratch.getContext('2d'); sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalAlpha = 1; sc.globalCompositeOperation = 'source-over';
        drawScene(sc, B);
        ctx.save(); ctx.globalAlpha = E.io2(clamp(p)); ctx.drawImage(scratch, 0, 0); ctx.restore();
      }
    }
    // final fade to dark at the very end
    const fo = V.prog(t, V.duration - 1.1, 1.0);
    if (fo > 0) { ctx.save(); ctx.globalAlpha = E.io2(fo); ctx.fillStyle = '#0B0F1C'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  };

  V.init = async function () {
    const cv = document.getElementById('c'); V.ctx = cv.getContext('2d');
    const fonts = ['400 40px Fell', 'italic 400 40px Fell', '400 40px FellSC', '400 40px Garamond', '600 40px Garamond', 'italic 400 40px Garamond', 'italic 600 40px Garamond', '600 40px Cinzel', '400 40px Amiri', '700 40px Amiri', '400 40px AmiriQuran', '500 40px FrankRuhl', '400 40px Uncial'];
    await Promise.all(fonts.map((f) => document.fonts.load(f, 'Aaא ب')));
    await document.fonts.ready;
    await V.loadIcons(V.USED_ICONS || []);
    V.parchment = makeParchment();
    V.nightTex = makeNight();
    if (V.prepare) V.prepare();
    V.buildTimeline();
    V.ready = true;
  };
})();
