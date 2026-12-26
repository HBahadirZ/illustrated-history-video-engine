// Part 1: hook, the scientific story, what migration caused.
(function () {
  const V = window.V, C = V.C, W = V.W, H = V.H, E = V.E, S = V.S;
  const ep = V.ep, prog = V.prog, clamp = V.clamp, lerp = V.lerp;
  const PLUM = C.plum;

  // =====================================================================
  // 1. HOOK
  // =====================================================================
  function hookMap(ctx, t, c) {
    V.bg(ctx); S.worldPlate(ctx);
    const T0 = c[1] - 0.15, D = 7.4, u = (t - T0) / D;
    for (const id in S.routes) { const [a, b] = S.routes[id].win; S.beads(ctx, id, clamp((u - a) / (b - a)), t); }
    const o = S.WP(37, 4);
    V.marker(ctx, o[0], o[1], t, { color: '#C8501E', r: 9, appear: prog(t, T0 - 0.4, 0.5) });
    // title in the open Pacific
    const tp = prog(t, c[2] - 0.5, 1.0);
    V.patch(ctx, 960, 410, 630, 440, 0.8 * tp);
    ['Why Did', 'Humanity', 'Leave Home?'].forEach((ln, i) =>
      V.textIn(ctx, ln, 1272, 568 + i * 98, prog(t, c[2] - 0.35 + i * 0.42, 0.9), { font: 'Fell', size: 94, align: 'center', color: C.ink }));
    const rp = ep(t, c[2] + 0.9, 0.9);
    S.rule(ctx, 1272 - 150 * rp, 1272 + 150 * rp, 796, rp > 0 ? 1 : 0, C.red, 3);
  }
  V.scene('hook', 1, [
    "Every person alive today, whether you're in Vancouver, Vietnam, or Venezuela, descends from people who once stood on the same continent.",
    'Then, somehow, their descendants reached every corner of the Earth.',
    'Why did they leave?',
    'And what did those journeys change forever?¶',
  ], (ctx, t, sc) => {
    const c = sc.cues, tm = c[1] - 0.85, pm = ep(t, tm, 1.3, E.io2);
    if (pm < 1) { const z = 1 + 0.4 * E.io2(clamp((t + 0.7) / (tm + 2.2))); S.campfire(ctx, t, z); }
    if (pm > 0) S.group(ctx, pm, (g) => hookMap(g, t, c));
  });

  // =====================================================================
  // 2a. AFRICA: fossil sites, Homo erectus
  // =====================================================================
  const ERECT_A = [[36, 3], [33.5, 14], [32, 24], [35, 31], [38.5, 36.5], [44.3, 41.3]];
  const ERECT_B = [[35, 31], [46, 33.5], [58, 31], [68, 28], [79, 26.5], [91, 24], [99, 16], [103, 6], [107, -4], [111, -7.4]];
  const SITES = [[35.97, 5.4], [40.5, 10.3], [26.07, -28.77]];
  function oldRoute(P, pts, seg = 10) { return V.spline(pts.map((p) => P(p[0], p[1])), seg); }

  V.scene('africa', 1, [
    'Our species, Homo sapiens, appeared in Africa around three hundred thousand years ago.',
    "Fossils from Jebel Irhoud in Morocco are among the oldest we've found.¶",
    "But we weren't the first to wander.",
    'Around one point eight million years ago, an earlier human relative, Homo erectus, was already spreading into Asia.',
    'Their remains turn up as far as Georgia, in the Caucasus.¶',
  ], (ctx, t, sc) => {
    const c = sc.cues, M = S.old;
    const v0 = V.viewFor(M, 20, 2, 152), v1 = V.viewFor(M, 20, 2, 140), v2 = V.viewFor(M, 44, 16.5, 150);
    let view = V.mixView(v0, v1, ep(t, -0.6, 9, E.io2));
    view = V.mixView(view, v2, ep(t, c[2] - 0.2, 5.0, E.io));
    V.bg(ctx); V.drawMap(ctx, M, view); const P = V.screen(M, view);
    // warm emphasis on Africa
    const af = P(20, 3); V.glow(ctx, af[0], af[1], 560, '190,120,40', 0.2 * (1 - ep(t, c[2], 3)));
    V.border(ctx); V.heading(ctx, 'The First Steps');

    // sapiens block (South Atlantic)
    const fadeA = 1 - ep(t, c[2] + 0.4, 1.4, E.io2);
    ctx.save(); ctx.globalAlpha = fadeA;
    V.patch(ctx, 20, 620, 900, 420, 0.55 * prog(t, c[0], 1));
    V.textIn(ctx, 'Homo sapiens', 120, 800, prog(t, c[0] + 0.5, 0.9), { font: 'Fell', italic: true, size: 96 });
    V.textIn(ctx, 'Africa · about 300,000 years ago', 124, 872, prog(t, c[0] + 2.4, 0.9), { font: 'Fell', size: 48, color: C.red });
    ctx.restore();
    // fossil sites
    SITES.forEach((s, i) => { const q = P(s[0], s[1]); V.marker(ctx, q[0], q[1], t + i * 0.37, { color: C.red, r: 8, appear: prog(t, c[0] + 1.3 + i * 0.35, 0.5) }); });
    const ji = P(-8.87, 31.85), pj = prog(t, c[1] + 0.5, 0.5);
    V.marker(ctx, ji[0], ji[1], t, { color: C.red, r: 11, appear: pj });
    S.mlabel(ctx, 'Jebel Irhoud, Morocco', ji[0] + 14, ji[1] + 54, prog(t, c[1] + 0.8, 0.7), { size: 40, weight: 600, italic: false });
    S.mlabel(ctx, 'among the oldest fossils found', ji[0] + 14, ji[1] + 92, prog(t, c[1] + 2.0, 0.7), { size: 32, alpha: fadeA });

    // Homo erectus
    const ra = oldRoute(P, ERECT_A), rb = oldRoute(P, ERECT_B);
    const pe = ep(t, c[3] + 1.6, 3.2, E.io2), pb = ep(t, c[3] + 3.6, 4.2, E.io2);
    V.inkLine(ctx, rb, pb, { color: PLUM, width: 5.5, head: 14, dash: [16, 11] });
    V.inkLine(ctx, ra, pe, { color: PLUM, width: 5.5, head: 14, dash: [16, 11] });
    const lb = P(63, 9), pl = prog(t, c[3] + 2.2, 0.9);
    V.patch(ctx, lb[0] - 90, lb[1] - 120, 700, 250, 0.6 * pl);
    V.textIn(ctx, 'Homo erectus', lb[0], lb[1], pl, { font: 'Fell', italic: true, size: 78, color: PLUM });
    V.textIn(ctx, 'about 1.8 million years ago', lb[0] + 3, lb[1] + 60, prog(t, c[3] + 3.0, 0.9), { font: 'Fell', size: 44, color: C.ink });
    const ge = P(44.3, 41.3), pg = prog(t, c[4] + 0.6, 0.5);
    V.marker(ctx, ge[0], ge[1], t, { color: PLUM, r: 11, appear: pg });
    S.mlabel(ctx, 'Georgia, in the Caucasus', ge[0] + 26, ge[1] + 14, prog(t, c[4] + 0.9, 0.7), { size: 40, weight: 600, italic: false });
  });

  // =====================================================================
  // 2b. OUT OF AFRICA
  // =====================================================================
  const OOA_S = S.RDEF.south.concat([[131, -12.5]]);
  const OOA_N = [[37, 4], [35, 14], [32.5, 24], [34, 30], [36, 34], [42, 36.5], [50, 35.5], [59, 37]];
  function timeline(ctx, x0, x1, y, t, T0, c) {
    const pa = prog(t, T0, 0.8); if (pa <= 0) return;
    const X = (yr) => x0 + ((300000 - yr) / 300000) * (x1 - x0);
    ctx.save(); ctx.globalAlpha = pa;
    V.patch(ctx, x0 - 190, y - 120, x1 - x0 + 380, 230, 0.82);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    [[300000, '300,000'], [200000, '200,000'], [100000, '100,000'], [0, 'today']].forEach(([yr, lb]) => {
      ctx.beginPath(); ctx.moveTo(X(yr), y - 11); ctx.lineTo(X(yr), y + 11); ctx.stroke();
      V.text(ctx, lb, X(yr), y + 46, { font: 'Garamond', weight: 500, size: 30, align: 'center' });
    });
    for (let yr = 250000; yr > 0; yr -= 50000) { ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(yr), y - 6); ctx.lineTo(X(yr), y + 6); ctx.stroke(); }
    V.text(ctx, 'years ago', x0 - 26, y + 9, { font: 'Garamond', italic: true, size: 30, align: 'right' });
    // pointer travels 300k -> 70k
    const pp = ep(t, c[0] + 0.5, 4.6, E.io2), yr = lerp(300000, 70000, pp);
    const band = ep(t, c[0] + 5.0, 1.2);
    if (band > 0) {
      ctx.fillStyle = C.red; ctx.globalAlpha = pa * 0.85; ctx.fillRect(X(70000), y - 13, (X(50000) - X(70000)) * band, 26); ctx.globalAlpha = pa;
      V.textIn(ctx, '70,000 – 50,000', X(60000), y - 30, band, { font: 'Fell', size: 44, color: C.red, align: 'center' });
    }
    ctx.fillStyle = C.red; ctx.save(); ctx.translate(X(yr), y); ctx.rotate(Math.PI / 4); ctx.globalAlpha = pa * (1 - band); ctx.fillRect(-11, -11, 22, 22); ctx.restore();
    ctx.restore();
  }
  V.scene('outofafrica', 1, [
    'For our own species, the big wave out of Africa happened roughly seventy thousand to fifty thousand years ago.',
    'Small groups seem to have crossed the Red Sea region, then followed coastlines and river valleys east.¶',
  ], (ctx, t, sc) => {
    const c = sc.cues, M = S.old;
    const v2 = V.viewFor(M, 44, 16.5, 150), v3 = V.viewFor(M, 63, 8, 160), v4 = V.viewFor(M, 66, 8, 156);
    let view = V.mixView(v2, v3, ep(t, 0.3, 4.2, E.io));
    view = V.mixView(view, v4, ep(t, 4.5, 12, E.io2));
    V.bg(ctx); V.drawMap(ctx, M, view); const P = V.screen(M, view);
    V.border(ctx); V.heading(ctx, 'The First Steps');
    // routes start when the pointer reaches 70,000
    const T1 = c[0] + 4.8;
    const rs = oldRoute(P, OOA_S, 10), rn = oldRoute(P, OOA_N, 10);
    V.inkLine(ctx, rn, ep(t, T1 + 0.6, 5.5, E.io2), { color: C.red, width: 5.5, head: 15, alpha: 0.85 });
    V.inkLine(ctx, rs, ep(t, T1, sc.dur - T1 - 0.4, E.io2), { color: C.red, width: 6.5, head: 17 });
    const o = P(37, 4); V.marker(ctx, o[0], o[1], t, { color: C.red, r: 10, appear: prog(t, T1 - 0.6, 0.5) });
    const rsx = P(39.5, 19); S.mlabel(ctx, 'Red Sea', rsx[0] - 6, rsx[1] - 6, prog(t, c[1] + 1.6, 0.8), { size: 34, color: C.teal, align: 'center' });
    const lb = P(64, -12), pl = prog(t, c[1] + 3.6, 0.9);
    V.patch(ctx, lb[0] - 330, lb[1] - 80, 660, 150, 0.6 * pl);
    V.textIn(ctx, 'along coastlines and river valleys', lb[0], lb[1], pl, { font: 'Fell', italic: true, size: 46, align: 'center' });
    timeline(ctx, 700, 1500, 978, t, c[0] - 0.2, c);
  });

  // =====================================================================
  // 2c. WHY LEAVE? four drivers
  // =====================================================================
  function medallion(ctx, cx, cy, R, p, dim, inside, after) {
    if (p <= 0) return;
    const s = E.back(clamp(p));
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.globalAlpha *= clamp(p * 2.5) * dim;
    ctx.fillStyle = 'rgba(248,238,210,0.72)'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 5, 0, 7); ctx.clip(); inside(ctx); ctx.restore();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke();
    ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, R + 11, 0, 7); ctx.stroke();
    if (after) after(ctx);
    ctx.restore();
  }
  function ground(ctx, R, y0, color, seed) {
    const n = V.valueNoise(seed); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-R, R);
    for (let x = -R; x <= R; x += 8) ctx.lineTo(x, y0 - 16 * n(x / 60 + 5, 0.3));
    ctx.lineTo(R, R); ctx.closePath(); ctx.fill();
  }
  const mixc = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
  V.scene('drivers', 1, [
    'So why leave?', 'Scientists point to a few main drivers:¶',
    'One: climate.', 'The Sahara and Arabia swung between green and dry.', 'When the land turned green, people moved in.', 'When it dried out, they moved on.¶',
    'Two: food.', 'Herds migrated, and hunters followed them.¶',
    'Three: growing populations.', 'More people meant more pressure to find new territory.¶',
    'And four: new technology.', 'Better tools, clothing, fire, and eventually boats made unknown lands reachable.¶',
  ], (ctx, t, sc) => {
    const c = sc.cues; V.bg(ctx); V.border(ctx); V.heading(ctx, 'The First Steps');
    // the question, then it settles as a title
    const mv = ep(t, c[2] - 1.0, 1.1, E.io);
    const qp = prog(t, c[0] - 0.2, 0.8);
    V.textIn(ctx, 'So why leave?', W / 2, lerp(560, 250, mv), qp, { font: 'Fell', italic: true, size: lerp(150, 76, mv), align: 'center' });
    V.textIn(ctx, 'a few main drivers', W / 2, lerp(668, 0, mv), prog(t, c[1] + 0.4, 0.8), { font: 'FellSC', size: 46, ls: 4, color: C.red, align: 'center', alpha: 1 - mv });

    const xs = [285, 735, 1185, 1635], cy = 566, R = 176;
    const starts = [c[2], c[6], c[8], c[10]], ends = [c[6], c[8], c[10], sc.dur + 5];
    const labels = ['Climate', 'Food', 'Population', 'Technology'];
    const caps = [['green, then dry,', 'then green again'], ['following', 'the herds'], ['more people,', 'new territory'], ['tools · clothing', 'fire · boats']];
    const nums = ['I', 'II', 'III', 'IV'];
    for (let i = 0; i < 4; i++) {
      const p = prog(t, starts[i] - 0.35, 0.7);
      const active = t >= starts[i] - 0.35 && t < ends[i] - 0.35;
      const dim = lerp(1, 0.62, ep(t, ends[i] - 0.5, 0.8));
      const lt = t - starts[i];
      let inside, after = null;
      if (i === 0) {
        // green <-> dry
        let g = ep(t, c[3] + 0.5, 0.9, E.io2) - ep(t, c[3] + 2.0, 0.9, E.io2) + ep(t, c[4] + 0.1, 1.0, E.io2) - ep(t, c[5] + 0.2, 1.1, E.io2);
        g = clamp(g);
        inside = (x) => {
          V.icon(x, 'gi:sun', 62, -78, 104, C.ochre, { alpha: 1 - g * 0.75, rot: t * 0.15 });
          V.icon(x, 'gi:raining', -52, -70, 128, C.teal, { alpha: g });
          ground(x, R, 52, mixc([203, 166, 98], [128, 148, 78], g), 61);
          for (const [px, sz] of [[-96, 62], [-38, 50], [24, 66], [88, 54]]) V.icon(x, 'gi:sprout', px, 46 - sz * g * 0.4, sz * (0.25 + 0.75 * g), C.green, { alpha: clamp(g * 1.6) });
          const xin = lerp(-230, -30, ep(t, c[4] + 0.9, 1.7, E.out)) + lerp(0, 260, ep(t, c[5] + 0.9, 2.0, E.in));
          V.icon(x, 'gi:walk', xin, 78, 92, C.ink); V.icon(x, 'gi:walk', xin - 62, 86, 74, C.ink);
        };
      } else if (i === 1) {
        inside = (x) => {
          ground(x, R, 78, 'rgba(176,142,84,0.75)', 62);
          const dx = lerp(-60, 70, clamp(lt / 7));
          const bob = (k) => Math.sin(t * 5 + k) * 2.5;
          V.icon(x, 'gi:deer', dx + 78, 28 + bob(0), 120, C.ink2);
          V.icon(x, 'gi:deer', dx + 4, 44 + bob(1), 96, C.ink);
          V.icon(x, 'gi:deer', dx + 118, 66 + bob(2), 78, C.ink);
          const hx = lerp(-250, -78, ep(t, c[7] + 1.1, 2.2, E.out));
          V.icon(x, 'gi:caveman', hx, 52 + bob(3), 106, C.red);
        };
      } else if (i === 2) {
        const spots = [[-22, 30], [34, 34], [-76, 44], [88, 50], [4, -30], [-52, -22], [60, -24], [-104, -14], [112, -8], [-26, -84], [34, -80], [0, 92], [-64, 100], [66, 102], [-90, -72], [92, -68]];
        inside = (x) => {
          spots.forEach((s, k) => {
            const pk = prog(t, starts[2] + 0.2 + k * 0.34, 0.4); if (pk <= 0) return;
            V.icon(x, 'ph:person-fill', s[0], s[1], 62 * E.back(pk), k % 4 === 3 ? C.red : C.ink);
          });
        };
        after = (x) => {
          const pa = ep(t, c[9] + 1.6, 1.2); if (pa <= 0) return;
          for (const a of [-2.5, -0.64, 0.64, 2.5]) {
            const r0 = R + 22, r1 = R + 22 + 46 * pa;
            V.inkLine(x, [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1]], 1, { color: C.red, width: 6, head: 12 });
          }
        };
      } else {
        const d = c[11] - starts[3], it = [['gi:stone-axe', -62, -58, 0.3], ['gi:fur-shirt', 62, -56, 1.15], ['gi:campfire', -62, 62, 1.85], ['gi:raft', 62, 64, 2.9]];
        inside = (x) => { it.forEach(([n, px, py, dl]) => { const pk = prog(t, c[11] + dl, 0.45); V.icon(x, n, px, py, 112 * E.back(pk), n === 'gi:campfire' ? C.red : C.ink, { alpha: clamp(pk * 2) }); }); };
      }
      medallion(ctx, xs[i], cy, R, p, dim, inside, after);
      ctx.save(); ctx.globalAlpha = dim;
      V.textIn(ctx, nums[i], xs[i], cy - R - 36, prog(t, starts[i] - 0.2, 0.6), { font: 'FellSC', size: 46, color: C.red, align: 'center', rise: 6 });
      V.textIn(ctx, labels[i], xs[i], cy + R + 82, prog(t, starts[i] + 0.1, 0.7), { font: 'FellSC', size: 58, ls: 2, align: 'center' });
      caps[i].forEach((ln, k) => V.textIn(ctx, ln, xs[i], cy + R + 138 + k * 42, prog(t, starts[i] + 1.0 + k * 0.25, 0.7), { font: 'Garamond', italic: true, size: 36, color: C.ink2, align: 'center', rise: 8 }));
      ctx.restore();
    }
  });

  // =====================================================================
  // 2d. NOT A GRAND PLAN
  // =====================================================================
  V.scene('gradual', 1, [
    "Notice what's not on that list:", 'a grand plan.', 'Migration was gradual.', 'Each generation moved just a little farther.¶',
  ], (ctx, t, sc) => {
    const c = sc.cues; V.bg(ctx); V.border(ctx); V.heading(ctx, 'The First Steps');
    // the grand arrow
    const y1 = 360, pa = ep(t, c[1] - 0.5, 1.0, E.io2), strike = ep(t, c[1] + 0.9, 0.5), fade = lerp(1, 0.3, ep(t, c[2] - 0.3, 1));
    ctx.save(); ctx.globalAlpha = fade;
    V.inkLine(ctx, [[300, y1], [1620, y1]], pa, { color: C.ink2, width: 16, head: 34, cap: 'butt' });
    V.textIn(ctx, 'a grand plan', W / 2, y1 - 56, prog(t, c[1] - 0.3, 0.7), { font: 'Fell', italic: true, size: 84, align: 'center' });
    ctx.restore();
    if (strike > 0) {
      const s2 = ep(t, c[1] + 1.25, 0.4);
      V.inkLine(ctx, [[820, 250], [1100, 430]], strike, { color: C.red, width: 13 });
      V.inkLine(ctx, [[1100, 250], [820, 430]], s2, { color: C.red, width: 13 });
    }
    // generation by generation
    const yb = 800, x0 = 230, n = 9, dx = (1690 - x0) / n, T0 = c[2] + 0.1, hd = (sc.dur - T0 - 0.6) / n;
    ctx.save(); ctx.strokeStyle = 'rgba(94,69,48,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([3, 9]);
    const gl = ep(t, c[2] - 0.4, 0.8); ctx.beginPath(); ctx.moveTo(x0 - 40, yb); ctx.lineTo(x0 - 40 + (1690 + 80 - x0) * gl, yb); ctx.stroke(); ctx.restore();
    V.icon(ctx, 'gi:campfire', x0, yb - 34, 78 * E.back(prog(t, c[2] - 0.3, 0.5)), C.red);
    for (let i = 0; i < n; i++) {
      const p = ep(t, T0 + i * hd, hd * 0.95, E.io2); if (p <= 0) break;
      const xa = x0 + i * dx, pts = [];
      for (let k = 0; k <= 24; k++) { const u = k / 24; pts.push([xa + dx * u, yb - 6 - Math.sin(u * Math.PI) * 92]); }
      V.inkLine(ctx, pts, p, { color: C.red, width: 5, head: p > 0.2 ? 12 : 0, dash: [10, 8] });
      const land = prog(t, T0 + (i + 0.9) * hd, 0.4);
      if (land > 0) {
        const xb = xa + dx; V.dot(ctx, xb, yb, 9 * E.back(land), C.ink);
        V.icon(ctx, i === n - 1 ? 'gi:campfire' : 'gi:footsteps', xb, yb - (i === n - 1 ? 34 : -44), (i === n - 1 ? 78 : 62) * E.back(land), i === n - 1 ? C.red : C.ink2, { rot: i === n - 1 ? 0 : 1.2 });
      }
    }
    V.dot(ctx, x0, yb, 9 * prog(t, c[2] - 0.3, 0.4), C.ink);
    // bracket: one generation
    const pb = prog(t, c[3] + 0.3, 0.8), bx0 = x0 + 3 * dx + 8, bx1 = x0 + 4 * dx - 8, by = yb + 86;
    if (pb > 0) {
      ctx.save(); ctx.globalAlpha = E.out(pb); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath();
      ctx.moveTo(bx0, by - 12); ctx.lineTo(bx0, by); ctx.lineTo(bx1, by); ctx.lineTo(bx1, by - 12); ctx.stroke(); ctx.restore();
      V.textIn(ctx, 'one generation', (bx0 + bx1) / 2, by + 46, pb, { font: 'Garamond', italic: true, size: 38, align: 'center' });
    }
    V.textIn(ctx, 'Step by step, generation by generation', W / 2, 590, prog(t, c[2] + 0.2, 0.9), { font: 'Fell', size: 64, align: 'center' });
  });

  // =====================================================================
  // 3a. THE MAP FILLS IN
  // =====================================================================
  function miniTimeline(ctx, t, c, marks) {
    const x0 = 420, x1 = 1500, y = 992, X = (yr) => x0 + ((70000 - yr) / 70000) * (x1 - x0);
    const pa = prog(t, -0.2, 0.8); ctx.save(); ctx.globalAlpha = pa;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    [[70000, '70,000'], [0, 'today']].forEach(([yr, lb]) => {
      ctx.beginPath(); ctx.moveTo(X(yr), y - 10); ctx.lineTo(X(yr), y + 10); ctx.stroke();
      V.text(ctx, lb, X(yr) + (yr ? -18 : 18), y + 10, { font: 'Garamond', weight: 500, size: 30, align: yr ? 'right' : 'left' });
    });
    for (let yr = 60000; yr > 0; yr -= 10000) { ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X(yr), y - 6); ctx.lineTo(X(yr), y + 6); ctx.stroke(); }
    V.text(ctx, 'years ago', x0 - 124, y + 10, { font: 'Garamond', italic: true, size: 30, align: 'right' });
    ctx.restore();
    marks.forEach(([yr, lb, tp, below]) => {
      const p = prog(t, tp, 0.6); if (p <= 0) return;
      ctx.save(); ctx.translate(X(yr), y); ctx.rotate(Math.PI / 4); ctx.fillStyle = C.red; const s = 10 * E.back(p); ctx.fillRect(-s, -s, 2 * s, 2 * s); ctx.restore();
      V.textIn(ctx, lb, X(yr), below ? y + 50 : y - 24, p, { font: 'FellSC', size: 30, ls: 1, color: C.red, align: 'center', rise: 6 });
    });
  }
  V.scene('worldfill', 1, [
    'By around fifty thousand years ago, people had reached Australia, crossing open water.',
    'Europe followed.',
    'And by at least fifteen thousand years ago, people were in the Americas,', 'with fossil footprints in New Mexico hinting it may have been even earlier.¶',
    'And these journeys changed everything.¶',
  ], (ctx, t, sc) => {
    const c = sc.cues; V.bg(ctx); S.worldPlate(ctx); V.heading(ctx, 'What Migration Caused');
    const pin = ep(t, -0.5, 1.6, E.io2);
    // already-settled routes
    for (const id of ['afS', 'afW', 'afN', 'lev', 'south']) S.routeLine(ctx, id, pin, { alpha: 0.9 });
    S.routeLine(ctx, 'aus', ep(t, c[0] + 1.4, 2.4, E.io2));
    S.routeLine(ctx, 'eur', ep(t, c[1] - 0.3, 2.2, E.io2));
    S.routeLine(ctx, 'eas', ep(t, c[1] + 0.8, 2.6, E.io2));
    S.routeLine(ctx, 'sib', ep(t, c[1] + 1.2, c[2] + 1.6 - c[1] - 1.2, E.io2));
    S.routeLine(ctx, 'am', ep(t, c[2] + 1.6, 4.2, E.io2));
    S.routeLine(ctx, 'amE', ep(t, c[2] + 3.0, 2.2, E.io2));
    S.routeLine(ctx, 'saE', ep(t, c[2] + 4.6, 1.8, E.io2));
    const o = S.WP(37, 4); V.marker(ctx, o[0], o[1], t, { color: C.red, r: 9, appear: 1, pulse: false });
    // final pulse along every route
    const tp = c[4] - 0.2;
    if (t > tp) for (const id in S.routes) {
      const r = S.routes[id], u = ((t - tp) * 0.45) % 1, q = V.at(r.pts, u, r.cum);
      V.glow(ctx, q.x, q.y, 34, '240,130,40', 0.8); V.dot(ctx, q.x, q.y, 6, '#C8501E');
    }
    // labels
    const lab = (title, sub, x, y, tp2, al = 'center') => {
      const p = prog(t, tp2, 0.8); if (p <= 0) return;
      const w = Math.max(V.measure(ctx, title, { font: 'FellSC', size: 44, ls: 2 }), V.measure(ctx, sub, { font: 'Fell', italic: true, size: 36 }));
      V.patch(ctx, (al === 'center' ? x - w / 2 : x) - 60, y - 70, w + 120, 150, 0.72 * p);
      V.textIn(ctx, title, x, y, p, { font: 'FellSC', size: 44, ls: 2, align: al });
      V.textIn(ctx, sub, x, y + 40, prog(t, tp2 + 0.3, 0.8), { font: 'Fell', italic: true, size: 36, color: C.red, align: al });
    };
    const au = S.WP(134, -46); lab('Australia', 'about 50,000 years ago', au[0], au[1], c[0] + 2.6);
    const eu = S.WP(34, 60.5); lab('Europe', 'about 45,000 years ago', eu[0] + 20, eu[1], c[1] + 0.4);
    lab('The Americas', 'at least 15,000 years ago', 1205, 420, c[2] + 2.2);
    // footprints
    const nm = S.WP(-106.3, 32.8), pf = prog(t, c[3] + 0.5, 0.6);
    V.marker(ctx, nm[0], nm[1], t, { color: C.ochre, r: 9, appear: pf });
    if (pf > 0) {
      const lx = 1275, ly = 566;
      V.inkLine(ctx, [[nm[0] - 12, nm[1] + 12], [lx + 250, ly - 54]], ep(t, c[3] + 0.7, 0.5), { color: C.ink2, width: 2 });
      V.patch(ctx, lx - 110, ly - 80, 520, 200, 0.74 * prog(t, c[3] + 0.8, 0.8));
      V.icon(ctx, 'gi:footsteps', lx - 26, ly + 2, 74 * E.back(prog(t, c[3] + 0.9, 0.5)), C.ochre);
      V.textIn(ctx, 'footprints in New Mexico:', lx + 26, ly - 8, prog(t, c[3] + 1.0, 0.8), { font: 'Garamond', italic: true, weight: 500, size: 34 });
      V.textIn(ctx, 'perhaps even earlier', lx + 26, ly + 32, prog(t, c[3] + 1.4, 0.8), { font: 'Garamond', italic: true, weight: 500, size: 34, color: C.red });
    }
    // "changed everything"
    const pe = prog(t, c[4] - 0.1, 0.9);
    if (pe > 0) {
      V.patch(ctx, 1000, 630, 600, 290, 0.8 * pe);
      ['These journeys', 'changed everything.'].forEach((ln, i) => V.textIn(ctx, ln, 1298, 742 + i * 72, prog(t, c[4] + i * 0.5, 0.8), { font: 'Fell', italic: true, size: 62, align: 'center' }));
    }
    miniTimeline(ctx, t, c, [[50000, 'Australia', c[0] + 2.6, false], [45000, 'Europe', c[1] + 0.4, true], [15000, 'the Americas', c[2] + 2.2, false]]);
  });

  // =====================================================================
  // 3b. WE MET OTHER HUMANS
  // =====================================================================
  V.scene('encounters', 1, [
    'First, we met other humans.', 'Sapiens encountered Neanderthals and Denisovans,', 'and DNA shows we interbred.',
    'Most people outside Africa still carry about one to two percent Neanderthal DNA.¶',
  ], (ctx, t, sc) => {
    const c = sc.cues; V.bg(ctx); V.border(ctx); V.heading(ctx, 'What Migration Caused');
    S.sub(ctx, 'First: we met other humans', prog(t, c[0] - 0.1, 0.9), { y: 212 });
    const yb = 640, hh = 270;
    const sx = lerp(250, 470, ep(t, c[0] + 0.3, c[1] + 1.2 - c[0], E.io2));
    const fig = (x, col, name, p, sub) => {
      if (p <= 0) return;
      V.icon(ctx, 'gi:person', x, yb - hh / 2 + 10, hh, col, { alpha: E.out(clamp(p)) });
      V.textIn(ctx, name, x, yb + 70, p, { font: 'Fell', italic: true, size: 46, align: 'center', color: col });
      if (sub) V.textIn(ctx, sub, x, yb + 112, p, { font: 'Garamond', size: 30, align: 'center', color: C.ink2 });
    };
    // linking arcs once DNA is mentioned
    const la = ep(t, c[2] + 0.2, 1.2, E.io2);
    const arc = (x0, x1, col, p) => {
      if (p <= 0) return; const pts = [];
      for (let k = 0; k <= 40; k++) { const u = k / 40; pts.push([lerp(x0, x1, u), yb - hh + 6 - Math.sin(u * Math.PI) * (34 + Math.abs(x1 - x0) * 0.1)]); }
      V.inkLine(ctx, pts, p, { color: col, width: 5, dash: [12, 9] });
    };
    arc(470, 800, C.red, la); arc(470, 1060, C.teal, ep(t, c[2] + 0.6, 1.3, E.io2));
    fig(sx, C.ink, 'Homo sapiens', prog(t, c[0] + 0.1, 0.8));
    fig(800, C.red, 'Neanderthals', prog(t, c[1] + 0.9, 0.8));
    fig(1060, C.teal, 'Denisovans', prog(t, c[1] + 2.0, 0.8));
    // the number
    const pn = prog(t, c[3] + 2.2, 0.9);
    V.textIn(ctx, '1–2%', 1500, 500, pn, { font: 'Fell', size: 210, color: C.red, align: 'center' });
    V.textIn(ctx, 'Neanderthal DNA in most', 1500, 580, prog(t, c[3] + 2.8, 0.8), { font: 'Garamond', italic: true, weight: 500, size: 40, align: 'center' });
    V.textIn(ctx, 'people outside Africa', 1500, 628, prog(t, c[3] + 3.0, 0.8), { font: 'Garamond', italic: true, weight: 500, size: 40, align: 'center' });
    // helix
    const ph = ep(t, c[2] - 0.3, 2.6, E.io2), special = {};
    if (t > c[3] + 2.0) special[31] = C.red;
    S.helix(ctx, 170, 1750, 890, 58, t, ph, { rungs: 50, special, turns: 4.2, width: 7 });
    if (special[31]) {
      const hx = 170 + (31.5 / 50) * 1580, pp = prog(t, c[3] + 2.4, 0.6);
      V.inkLine(ctx, [[hx, 818], [hx, 730], [1500, 668]], pp, { color: C.red, width: 2.5 });
    }
  });

  // =====================================================================
  // 3c. ECOSYSTEMS SHIFTED
  // =====================================================================
  V.scene('megafauna', 1, [
    'Second, ecosystems shifted.', 'In Australia and the Americas, many giant animals vanished after humans arrived,',
    'though scientists still debate how much was our doing and how much was climate.¶',
  ], (ctx, t, sc) => {
    const c = sc.cues; V.bg(ctx); V.border(ctx); V.heading(ctx, 'What Migration Caused');
    S.sub(ctx, 'Second: ecosystems shifted', prog(t, c[0] - 0.1, 0.9));
    const yb = 640, van = ep(t, c[1] + 2.6, 2.8, E.io2);
    const beasts = [['gi:mammoth', 400, 350, 0], ['gi:armadillo', 800, 290, 0.25], ['gi:kangaroo', 1380, 320, 0.5]];
    ctx.save(); ctx.strokeStyle = 'rgba(94,69,48,0.55)'; ctx.lineWidth = 2; const gl = ep(t, c[0] + 0.2, 1);
    ctx.beginPath(); ctx.moveTo(150, yb + 6); ctx.lineTo(150 + 1620 * gl, yb + 6); ctx.stroke(); ctx.restore();
    beasts.forEach(([n, x, s, d], i) => {
      const p = prog(t, c[0] + 0.5 + d, 0.8); if (p <= 0) return;
      const a = E.out(p) * lerp(1, 0.13, clamp(van * 1.25 - i * 0.12));
      V.icon(ctx, n, x, yb - s / 2 + (n === 'gi:armadillo' ? 56 : 10), s, C.ink, { alpha: a });
      // dashed ghost outline remains
    });
    // small human arrives
    const hx = lerp(1150, 1090, ep(t, c[1] + 1.0, 2.0, E.out));
    V.icon(ctx, 'gi:caveman', hx, yb - 62, 140, C.red, { flip: true, alpha: prog(t, c[1] + 0.9, 0.8) });
    // region labels
    const bracket = (x0, x1, lb, p) => {
      if (p <= 0) return; ctx.save(); ctx.globalAlpha = E.out(p); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath();
      ctx.moveTo(x0, yb + 22); ctx.lineTo(x0, yb + 36); ctx.lineTo(x1, yb + 36); ctx.lineTo(x1, yb + 22); ctx.stroke(); ctx.restore();
      V.textIn(ctx, lb, (x0 + x1) / 2, yb + 88, p, { font: 'FellSC', size: 44, ls: 2, align: 'center' });
    };
    bracket(230, 960, 'the Americas', prog(t, c[1] + 1.3, 0.7));
    bracket(1230, 1540, 'Australia', prog(t, c[1] + 0.3, 0.7));
    // the debate
    const pd = prog(t, c[2] + 0.3, 0.8);
    if (pd > 0) {
      const rock = Math.sin((t - c[2]) * 1.5) * 0.11 * clamp((t - c[2] - 0.8) / 1.5);
      V.icon(ctx, 'ph:scales-fill', W / 2, 892, 170 * E.back(pd), C.ink2, { rot: rock });
      V.textIn(ctx, 'our doing?', 800, 912, prog(t, c[2] + 2.3, 0.8), { font: 'Fell', italic: true, size: 66, align: 'right', color: C.red });
      V.textIn(ctx, 'climate?', 1120, 912, prog(t, c[2] + 4.0, 0.8), { font: 'Fell', italic: true, size: 66, align: 'left', color: C.teal });
      V.textIn(ctx, 'still debated', W / 2, 1010, prog(t, c[2] + 0.9, 0.8), { font: 'FellSC', size: 34, ls: 4, align: 'center', color: C.ink2 });
    }
  });

  // =====================================================================
  // 3d. FARMING SPREADS
  // =====================================================================
  const CRESCENT = [[34.8, 30.6], [35.6, 33.4], [36.6, 36.2], [39.5, 37.6], [43, 37.4], [45.5, 35.4], [47.3, 32.8], [48.4, 30.6]];
  const FARM = [
    [[36, 37], [29.5, 40], [22, 43], [14, 47], [5, 48.5], [-1.5, 51]],
    [[33, 36], [24, 38], [14, 41], [3, 42], [-5, 39.5]],
    [[46, 35.5], [54, 36], [62, 33.5], [70, 30.5], [76, 28]],
    [[52, 37], [60, 40], [68, 41.5], [77, 42]],
    [[34, 31], [31.3, 27.5], [32.3, 21]],
  ];
  const BANTU = [
    [[10.5, 6.5], [17, 3.5], [25, 1.5], [31.5, -1], [36, -6], [35, -15], [31.5, -24]],
    [[10.5, 6.5], [12.5, -3], [15, -11.5], [18.5, -19], [24.5, -26.5]],
  ];
  function wheat(ctx, t, grow, sink = 0) {
    ctx.save(); ctx.translate(0, sink);
    const r = V.rng(808);
    for (let i = 0; i < 74; i++) {
      const x = -20 + (i / 73) * (W + 40) + (r() - 0.5) * 16, hgt = (120 + r() * 100) * E.out(clamp(grow * 1.3 - r() * 0.3));
      if (hgt <= 2) { r(); r(); continue; }
      const sway = Math.sin(t * 1.1 + i * 0.6) * 9 + (r() - 0.5) * 24, back = r() < 0.4;
      const col = back ? 'rgba(150,108,40,0.75)' : '#8A6218';
      const tx = x + sway, ty = H + 6 - hgt;
      ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x, H + 8); ctx.quadraticCurveTo(x, H - hgt * 0.5, tx, ty); ctx.stroke();
      // ear: paired grains
      const ang = Math.atan2(ty - (H - hgt * 0.5), tx - x); ctx.fillStyle = col;
      for (let k = 0; k < 6; k++) for (const s of [-1, 1]) {
        const d = k * 9.5, gx = tx - Math.cos(ang) * (46 - d), gy = ty - Math.sin(ang) * (46 - d);
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(ang + s * 0.5); ctx.beginPath(); ctx.ellipse(5 * 0.6, s * 4.4, 8.5, 3.6, 0, 0, 7); ctx.fill(); ctx.restore();
      }
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + Math.cos(ang) * 22, ty + Math.sin(ang) * 22); ctx.stroke();
    }
    ctx.restore();
  }
  V.scene('farming', 1, [
    'Third, about ten thousand years ago, farming began in the Fertile Crescent.',
    'Farmers migrated too, spreading crops, languages, and new ways of life across Europe and Asia.',
    'Later movements, like the Bantu expansion across Africa, reshaped continents again.¶',
  ], (ctx, t, sc) => {
    const c = sc.cues, M = S.old;
    const v0 = V.viewFor(M, 42, 33, 88), v1 = V.viewFor(M, 44, 26, 170), v2 = V.viewFor(M, 40, 3, 176);
    let view = V.mixView(v0, v1, ep(t, c[1] - 0.6, 3.6, E.io));
    view = V.mixView(view, v2, ep(t, c[2] - 0.6, 3.2, E.io));
    V.bg(ctx); V.drawMap(ctx, M, view); const P = V.screen(M, view);
    // crescent band
    const cr = oldRoute(P, CRESCENT, 10), pc = ep(t, c[0] + 2.4, 1.8, E.io2);
    V.inkLine(ctx, cr, pc, { color: 'rgba(110,134,58,0.6)', width: 34 * view.s / 0.7 * 0.62 });
    V.inkLine(ctx, cr, pc, { color: 'rgba(78,98,40,0.9)', width: 3, dash: [3, 7] });
    const cl = P(38.6, 25.5);
    S.mlabel(ctx, 'Fertile Crescent', cl[0], cl[1] - 16, prog(t, c[0] + 3.0, 0.8), { size: 44, weight: 600, italic: false, color: C.green });
    S.mlabel(ctx, 'about 10,000 years ago', cl[0], cl[1] + 24, prog(t, c[0] + 3.5, 0.8), { size: 36, color: C.ink });
    // farmers spreading
    FARM.forEach((f, i) => {
      const r = oldRoute(P, f, 10), p = ep(t, c[1] + 0.7 + i * 0.35, 4.2, E.io2);
      const end = V.inkLine(ctx, r, p, { color: C.green, width: 5.5, head: 14 });
      [0.45, 0.9].forEach((u, k) => {
        const pk = prog(t, c[1] + 0.7 + i * 0.35 + u * 4.2, 0.5); if (pk <= 0) return;
        const q = V.at(r, u); V.icon(ctx, 'gi:hut', q.x + (k ? 0 : 6), q.y - 26, 44 * E.back(pk), C.ink);
      });
    });
    // Bantu expansion
    BANTU.forEach((f, i) => { const r = oldRoute(P, f, 10); V.inkLine(ctx, r, ep(t, c[2] + 1.2 + i * 0.4, 4.0, E.io2), { color: C.red, width: 5.5, head: 14 }); });
    const bl = P(-4, -6);
    S.mlabel(ctx, 'Bantu expansion', bl[0], bl[1], prog(t, c[2] + 1.6, 0.8), { size: 44, weight: 600, italic: false, align: 'center', color: C.red });
    wheat(ctx, t, ep(t, c[0] - 0.4, 3.0, E.lin), lerp(0, 90, ep(t, c[2] - 0.6, 2.4, E.io)));
    V.border(ctx); V.heading(ctx, 'What Migration Caused');
    S.sub(ctx, 'Third: farming', prog(t, c[0] - 0.1, 0.9), { halo: 9, alpha: 1 - ep(t, c[1] - 0.8, 1) });
  });

  // =====================================================================
  // 3e. LANGUAGE TREE
  // =====================================================================
  let tree = null;
  function buildTree() {
    const r = V.rng(2024), segs = [], leaves = [];
    const cols = [C.red, C.teal, C.ochre, C.green, PLUM, C.indigo];
    (function grow(x, y, ang, len, depth, wid, fam) {
      const bend = (r() - 0.5) * 0.5, x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      const mx = (x + x2) / 2 + Math.cos(ang + Math.PI / 2) * len * bend * 0.4, my = (y + y2) / 2 + Math.sin(ang + Math.PI / 2) * len * bend * 0.4;
      const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), cc = u * u; pts.push([a * x + b * mx + cc * x2, a * y + b * my + cc * y2]); }
      segs.push({ pts, depth, wid, fam });
      if (depth >= 6 || len < 34) { leaves.push({ x: x2, y: y2, depth: depth + 1, fam, r: 7 + r() * 7, d: r() }); return; }
      const n = depth === 0 ? 3 : r() < 0.3 ? 3 : 2, spread = depth === 0 ? 1.0 : 0.62 + r() * 0.3;
      for (let i = 0; i < n; i++) {
        const a2 = ang + (n === 1 ? 0 : (i / (n - 1) - 0.5) * spread * 1.4) + (r() - 0.5) * 0.22;
        grow(x2, y2, a2 * 0.9 + -Math.PI / 2 * 0.1, len * (0.7 + r() * 0.14), depth + 1, wid * 0.66, depth === 0 ? i : depth === 1 ? fam * 2 + i : fam);
      }
    })(W / 2, 905, -Math.PI / 2, 204, 0, 36, 0);
    tree = { segs, leaves, cols };
  }
  V.scene('tree', 1, [
    'And every migration created something new:', 'separate languages, cultures, and appearances,', 'all layered on top of one shared human family.¶',
  ], (ctx, t, sc) => {
    if (!tree) buildTree();
    const c = sc.cues; V.bg(ctx); V.border(ctx); V.heading(ctx, 'What Migration Caused');
    const T0 = -0.3, per = 0.78;
    // roots
    ctx.save(); ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
    const rp = ep(t, T0, 1.2);
    for (const [dx, dy, w] of [[-170, 62, 13], [-80, 78, 10], [0, 84, 9], [84, 76, 10], [176, 60, 13]]) {
      ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(W / 2 + dx * 0.12, 900); ctx.quadraticCurveTo(W / 2 + dx * 0.5, 912 + dy * 0.2, W / 2 + dx * rp, 905 + dy * rp); ctx.stroke();
    }
    ctx.restore();
    for (const s of tree.segs) {
      const p = ep(t, T0 + 0.4 + s.depth * per, per * 1.15, E.io2); if (p <= 0) continue;
      V.inkLine(ctx, s.pts, p, { color: C.ink, width: Math.max(2.2, s.wid) });
    }
    for (const l of tree.leaves) {
      const p = prog(t, T0 + 0.4 + l.depth * per + l.d * 0.9, 0.5); if (p <= 0) continue;
      const col = tree.cols[l.fam % tree.cols.length];
      V.dot(ctx, l.x, l.y, l.r * E.back(p), col, 0.9);
      V.dot(ctx, l.x + l.r * 1.1, l.y - l.r * 0.9, l.r * 0.62 * E.back(p), col, 0.6);
    }
    const tag = (str, x, y, p) => {
      if (p <= 0) return; const w = V.measure(ctx, str, { font: 'FellSC', size: 52, ls: 3 });
      V.patch(ctx, x - w / 2 - 70, y - 78, w + 140, 130, 0.88 * E.out(clamp(p)));
      V.textIn(ctx, str, x, y, p, { font: 'FellSC', size: 52, ls: 3, align: 'center', color: C.ink });
    };
    tag('languages', 420, 330, prog(t, c[1] + 0.3, 0.8));
    tag('cultures', 960, 250, prog(t, c[1] + 1.4, 0.8));
    tag('appearances', 1500, 330, prog(t, c[1] + 2.4, 0.8));
    const pf = prog(t, c[2] + 1.0, 0.9);
    V.patch(ctx, 480, 925, 960, 150, 0.85 * pf);
    V.textIn(ctx, 'one shared human family', W / 2, 1012, pf, { font: 'Fell', italic: true, size: 70, align: 'center', color: C.red });
  }, { cut: true });
})();
