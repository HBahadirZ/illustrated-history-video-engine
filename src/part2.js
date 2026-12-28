// Part 2: the sacred texts, comparison, closing.
(function () {
  const V = window.V, C = V.C, W = V.W, H = V.H, E = V.E, S = V.S;
  const ep = V.ep, prog = V.prog, clamp = V.clamp, lerp = V.lerp;
  const PLUM = C.plum, CREAM = '#F1E3C0';
  const route = (P, pts, seg = 10) => V.spline(pts.map((p) => P(p[0], p[1])), seg);

  function cite(ctx, str, x, y, p, o = {}) { V.textIn(ctx, str, x, y, p, Object.assign({ font: 'FellSC', size: 34, ls: 3, color: C.red, rise: 8 }, o)); }
  function place(ctx, P, lon, lat, name, t, p, o = {}) {
    const q = P(lon, lat); V.marker(ctx, q[0], q[1], t, { color: o.color || C.ink, r: o.r || 9, appear: p, pulse: o.pulse ?? false });
    const dx = o.dx ?? 20, dy = o.dy ?? 12;
    S.mlabel(ctx, name, q[0] + dx, q[1] + dy, p, { size: o.size || 38, weight: 600, italic: false, align: o.align || 'left', color: o.tcolor || C.ink });
    return q;
  }

  // =====================================================================
  // 4. WHAT DOES IT MEAN?  map -> manuscripts
  // =====================================================================
  V.scene('meaning', 2, [
    'Science tells us what happened.', 'Religious traditions ask a different question:', 'what does it mean?',
    "Let's look at three of them.", "They aren't scientific timelines.",
    "They're spiritual accounts of where humanity came from and why we're scattered.¶",
  ], (ctx, t, sc) => {
    const c = sc.cues; V.bg(ctx);
    const pm = ep(t, c[1] - 0.2, 1.8, E.io2);
    if (pm < 1) S.group(ctx, 1 - pm, (g) => {
      S.worldPlate(g);
      for (const id in S.routes) S.routeLine(g, id, 1, { alpha: 0.9 });
      const o = S.WP(37, 4); V.marker(g, o[0], o[1], t, { color: C.red, r: 9, appear: 1, pulse: false });
      const p = prog(t, c[0] - 0.2, 0.8);
      V.patch(g, 960, 520, 640, 260, 0.82 * p);
      V.textIn(g, 'What happened?', 1272, 672, p, { font: 'Fell', italic: true, size: 92, align: 'center' });
    });
    V.heading(ctx, 'The Sacred Texts', prog(t, c[1], 1));
    if (pm > 0) S.group(ctx, pm, (g) => {
      const rise = (1 - pm) * 40;
      S.scroll(g, 390, 590 + rise, 420, 400, ep(t, c[1] + 0.2, 2.2));
      S.codex(g, 960, 590 + rise * 1.4, 500, 380);
      S.leaf(g, 1530, 590 + rise * 1.8, 350, 430);
    }, 'tmp2');
    V.textIn(ctx, 'What does it mean?', W / 2, 268, prog(t, c[2] - 0.2, 0.9), { font: 'Fell', italic: true, size: 104, align: 'center' });
    const names = [['Jewish', 390, 'ph:star-of-david-fill'], ['Christian', 960, 'ph:cross-fill'], ['Islamic', 1530, 'ph:star-and-crescent-fill']];
    names.forEach(([n, x, ic], i) => {
      const p = prog(t, c[3] + 0.2 + i * 0.45, 0.7);
      V.icon(ctx, ic, x - V.measure(ctx, n, { font: 'FellSC', size: 54, ls: 3 }) / 2 - 44, 896, 50 * E.back(p), C.red, { alpha: clamp(p * 2) });
      V.textIn(ctx, n, x + 18, 914, p, { font: 'FellSC', size: 54, ls: 3, align: 'center' });
    });
    V.textIn(ctx, 'not scientific timelines — spiritual accounts of where we came from', W / 2, 1004, prog(t, c[4] + 0.2, 0.9), { font: 'Garamond', italic: true, weight: 500, size: 42, align: 'center', color: C.ink2 });
    V.border(ctx, prog(t, c[1] + 0.5, 1));
  });

  // =====================================================================
  // 4a-1. JEWISH TRADITION: Adam & Eve, Noah, seventy nations
  // =====================================================================
  const SONS = [['Shem', 384, [3, 4, 5, 6, 8], C.teal], ['Ham', 628, [3, 5, 6, 7, 9], C.ochre], ['Japheth', 860, [2, 3, 4, 5], PLUM]];
  function node(ctx, str, x, y, p, o = {}) {
    if (p <= 0) return; const size = o.size || 46, w = V.measure(ctx, str, { font: 'Fell', size }) + 44, h = size * 1.5;
    ctx.save(); ctx.globalAlpha = E.out(clamp(p)); ctx.translate(x, y); const s = 0.9 + 0.1 * E.out(clamp(p)); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(248,238,210,0.92)'; ctx.strokeStyle = o.color || C.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
    V.text(ctx, str, 0, size * 0.33, { font: 'Fell', size, align: 'center', color: o.color || C.ink }); ctx.restore();
    return w;
  }
  V.scene('jewish1', 2, [
    'In Jewish tradition, humanity begins with Adam and Eve,', "and later with Noah's family after the flood.",
    "Genesis ten lists the descendants of Noah's sons,", 'and tradition counts seventy nations spreading across the world.¶',
  ], (ctx, t, sc) => {
    const c = sc.cues; V.bg(ctx); V.border(ctx); V.heading(ctx, 'Jewish Tradition');
    // scroll on the left
    S.scroll(ctx, 330, 560, 400, 440, ep(t, -0.5, 2.0));
    V.textIn(ctx, 'בראשית', 330, 896, prog(t, 0.8, 0.9), { font: 'FrankRuhl', weight: 500, size: 66, align: 'center', dir: 'rtl' });
    cite(ctx, 'Genesis', 330, 946, prog(t, 1.1, 0.9), { align: 'center' });
    // lineage
    const ax = 760, nx = 1010, sx = 1240, y0 = 628;
    V.inkLine(ctx, [[ax + 90, y0], [nx - 70, y0]], ep(t, c[1] - 0.2, 0.7), { color: C.ink, width: 4 });
    // flood: wavy lines under the link
    const fp = ep(t, c[1] + 1.4, 1.0);
    if (fp > 0) for (let k = 0; k < 3; k++) {
      const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([nx - 150 + u * 300, y0 + 70 + k * 16 + Math.sin(u * 18 + t * 2 + k) * 5]); }
      V.inkLine(ctx, pts, fp, { color: C.teal, width: 3, alpha: 0.75 });
    }
    V.textIn(ctx, 'the flood', nx, y0 + 152, prog(t, c[1] + 1.6, 0.7), { font: 'Garamond', italic: true, size: 34, align: 'center', color: C.teal });
    SONS.forEach(([name, sy, cols, col], i) => {
      const pl = ep(t, c[2] + 0.5 + i * 0.25, 0.8, E.io2);
      V.inkLine(ctx, V.spline([[nx + 62, y0], [nx + 130, lerp(y0, sy, 0.5)], [sx - 70, sy]], 12), pl, { color: C.ink, width: 4 });
      // spreading wedge + dots
      const dp = ep(t, c[3] + 0.3, 3.0, E.lin), x0 = sx + 130, cw = 68, vs = 29;
      const nc = cols.length, last = cols[nc - 1];
      if (dp > 0) {
        ctx.save(); ctx.globalAlpha = 0.16 * clamp(dp * 2); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(sx + 66, sy);
        const xe = x0 + (nc - 1) * cw * clamp(dp * 1.3) + 26;
        ctx.lineTo(xe, sy - (last * vs) / 2 * clamp(dp * 1.3) - 16); ctx.lineTo(xe, sy + (last * vs) / 2 * clamp(dp * 1.3) + 16); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      cols.forEach((n, j) => {
        for (let k = 0; k < n; k++) {
          const pk = prog(t, c[3] + 0.4 + j * 0.44 + k * 0.04 + i * 0.1, 0.4); if (pk <= 0) continue;
          V.dot(ctx, x0 + j * cw, sy + (k - (n - 1) / 2) * vs, 9.5 * E.back(pk), col);
        }
      });
      node(ctx, name, sx, sy, prog(t, c[2] + 1.0 + i * 0.25, 0.6), { color: col, size: 42 });
    });
    node(ctx, 'Adam & Eve', ax, y0, prog(t, c[0] + 1.6, 0.7));
    node(ctx, 'Noah', nx, y0, prog(t, c[1] + 0.3, 0.7));
    cite(ctx, 'Genesis 10', sx, 226, prog(t, c[2] + 0.2, 0.8), { align: 'center' });
    V.textIn(ctx, 'seventy nations', 1575, 232, prog(t, c[3] + 1.2, 0.9), { font: 'Fell', italic: true, size: 76, align: 'center', color: C.red });
  });

  // =====================================================================
  // 4a-2. BABEL
  // =====================================================================
  const GLYPHS = [['א', 'FrankRuhl', 184, 420, 'rtl'], ['A', 'Fell', 214, 520, 'ltr'], ['Ω', 'Garamond', 200, 760, 'ltr'], ['ع', 'Amiri', -4, 440, 'rtl'], ['文', 'Noto Serif CJK SC', -34, 560, 'ltr'], ['Ж', 'Garamond', -20, 800, 'ltr']];
  function tower(ctx, cx, base, t, T0, per, halt) {
    const n = 7, th = 70;
    for (let i = 0; i < n; i++) {
      let p = ep(t, T0 + i * per, per * 1.1, E.out); if (p <= 0) break;
      const w = 560 - i * 66, top = i === n - 1 ? 0.55 : 1, hgt = th * p * top, y = base - i * th;
      ctx.save();
      ctx.fillStyle = i % 2 ? 'rgba(196,158,104,0.72)' : 'rgba(208,172,118,0.72)'; ctx.fillRect(cx - w / 2, y - hgt, w, hgt);
      ctx.beginPath(); ctx.rect(cx - w / 2, y - hgt, w, hgt); ctx.clip();
      ctx.strokeStyle = 'rgba(51,36,26,0.4)'; ctx.lineWidth = 1.3;
      for (let r = 0; r < 4; r++) {
        const yy = y - r * 17.5; ctx.beginPath(); ctx.moveTo(cx - w / 2, yy); ctx.lineTo(cx + w / 2, yy); ctx.stroke();
        for (let x = cx - w / 2 + (r % 2 ? 18 : 0); x < cx + w / 2; x += 36) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, yy - 17.5); ctx.stroke(); }
      }
      // arched openings
      ctx.fillStyle = 'rgba(51,36,26,0.78)';
      const na = Math.max(2, Math.floor(w / 92));
      for (let k = 0; k < na; k++) { const ax = cx - w / 2 + ((k + 0.5) * w) / na; ctx.beginPath(); ctx.moveTo(ax - 11, y); ctx.lineTo(ax - 11, y - 30); ctx.arc(ax, y - 30, 11, Math.PI, 0); ctx.lineTo(ax + 11, y); ctx.fill(); }
      ctx.restore();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3.2; ctx.strokeRect(cx - w / 2, y - hgt, w, hgt);
      // ledge
      ctx.fillStyle = C.ink; ctx.fillRect(cx - w / 2 - 8, y - 4, w + 16, 6);
    }
    // scaffolding on the unfinished top
    const ps = ep(t, T0 + n * per, 0.8);
    if (ps > 0) {
      const ty = base - (n - 1) * th - th * 0.55; ctx.save(); ctx.globalAlpha = ps; ctx.strokeStyle = C.ink2; ctx.lineWidth = 3;
      for (const dx of [-70, -24, 30, 78]) { ctx.beginPath(); ctx.moveTo(cx + dx, ty); ctx.lineTo(cx + dx, ty - 74 * ps); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(cx - 84, ty - 36); ctx.lineTo(cx + 92, ty - 36); ctx.moveTo(cx - 70, ty - 70); ctx.lineTo(cx + 78, ty - 70); ctx.stroke(); ctx.restore();
    }
  }
  V.scene('babel', 2, [
    'Then comes Babel.', 'People try to build a tower to stay united in one place,', "and instead they're scattered and their languages divided.¶",
  ], (ctx, t, sc) => {
    const c = sc.cues; V.bg(ctx); V.border(ctx); V.heading(ctx, 'Jewish Tradition');
    const cx = W / 2, base = 900;
    ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; const gl = ep(t, -0.4, 1.2); ctx.beginPath(); ctx.moveTo(cx - 800 * gl, base + 2); ctx.lineTo(cx + 800 * gl, base + 2); ctx.stroke(); ctx.restore();
    const T0 = c[0] + 0.2, per = (c[2] - T0 - 0.2) / 7.6;
    tower(ctx, cx, base, t, T0, per);
    // people gather at the base, then scatter along the ground
    const ts = c[2] + 0.5, r = V.rng(55);
    const gxs = [200, 400, 590, 1330, 1520, 1720], byy = [650, 540, 650, 650, 540, 650];
    const cols = [C.teal, C.red, C.ochre, PLUM, C.green, C.indigo];
    gxs.forEach((gx, gi) => {
      const p = ep(t, ts + (gi % 3) * 0.12, 2.5, E.io2);
      for (let k = 0; k < 7; k++) {
        const sx = cx + (r() - 0.5) * 500, sy = base - 2 - r() * 6, ex = gx + (k - 3) * 22 + (r() - 0.5) * 10, ey = base - 2 - r() * 8;
        const x = lerp(sx, ex, p), y = lerp(sy, ey, p) - Math.abs(Math.sin(p * Math.PI * 5)) * 7 * (p > 0 && p < 1 ? 1 : 0);
        const ap = prog(t, c[1] + 0.3 + r() * 2.5, 0.5);
        if (ap <= 0) continue;
        const sz = 50 + r() * 14;
        V.icon(ctx, 'gi:person', x, y - sz / 2, sz * E.back(ap), C.ink);
        V.icon(ctx, 'gi:person', x, y - sz / 2, sz, cols[gi], { alpha: clamp(p * 2.2 - 0.2) });
      }
      // language bubble
      const g = GLYPHS[gi], pb = prog(t, ts + 1.0 + gi * 0.2, 0.5);
      if (pb > 0) {
        const s2 = E.back(pb);
        ctx.save(); ctx.translate(gx, byy[gi]); ctx.scale(s2, s2); ctx.fillStyle = 'rgba(248,238,210,0.96)'; ctx.strokeStyle = cols[gi]; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-16, 50); ctx.lineTo(-6, 96); ctx.lineTo(20, 50); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, 78, 58, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillRect(-14, 44, 32, 10);
        V.text(ctx, g[0], 0, g[1] === 'Amiri' ? 14 : 26, { font: g[1], size: 76, weight: 500, align: 'center', color: cols[gi], dir: g[4] });
        ctx.restore();
      }
    });
    S.sub(ctx, 'Babel', prog(t, c[0] - 0.1, 0.8), { size: 96, y: 262 });
    cite(ctx, 'Genesis 11', 154, 316, prog(t, c[0] + 0.5, 0.8));
    V.textIn(ctx, 'one tower, one place …', 1770, 250, prog(t, c[1] + 1.4, 0.8) * (1 - prog(t, c[2] + 0.3, 0.8)), { font: 'Garamond', italic: true, weight: 500, size: 44, align: 'right', color: C.ink2 });
    V.textIn(ctx, '… scattered, with many languages', 1770, 250, prog(t, c[2] + 1.3, 0.8), { font: 'Garamond', italic: true, weight: 500, size: 44, align: 'right', color: C.red });
  });

  // =====================================================================
  // 4a-3. ABRAHAM AND THE REPEATING JOURNEY
  // =====================================================================
  const AB = [[46.1, 30.96], [44.3, 32.6], [42, 34.3], [40.2, 35.8], [39.03, 36.87], [37.6, 36.3], [36.6, 34.6], [36, 33.2], [35.3, 32.2]];
  const TO_EG = [[35.3, 32.2], [34.4, 31.3], [33, 31], [31.6, 30.5]];
  const EXODUS = [[31.6, 30.5], [32.8, 29.4], [34.0, 28.6], [35.0, 29.6], [35.7, 30.8], [35.5, 31.6]];
  const EXILE = [[35.22, 31.78], [36.4, 33.9], [38.4, 35.5], [41, 35.1], [43.2, 33.7], [44.42, 32.54]];
  V.scene('abraham', 2, [
    "But the defining migration is Abraham's.", 'God says to him, Go from your land.', 'That journey begins the Jewish story,', "and it's one that repeats:",
    'slavery in Egypt,', 'the Exodus,', 'and later exile to Babylon in five eighty-six B C E.',
    'Even a Torah passage recited at harvest begins with the words My father was a wandering Aramean.',
    "For Jewish tradition, movement isn't a side note.", "It's part of identity.¶",
  ], (ctx, t, sc) => {
    const c = sc.cues, M = S.near;
    const v0 = V.viewFor(M, 38.6, 32.9, 30.6), v1 = V.viewFor(M, 38, 32.6, 31.6);
    const view = V.mixView(v0, v1, ep(t, -0.6, sc.dur, E.io2));
    V.bg(ctx); V.drawMap(ctx, M, view); const P = V.screen(M, view);
    // caravan crossing the desert
    const cx0 = lerp(1640, 900, clamp((t + 0.6) / (sc.dur + 0.8)));
    ctx.save(); ctx.globalAlpha = 0.9 * (1 - 0.72 * ep(t, c[7] - 0.4, 1.2));
    for (let i = 0; i < 4; i++) V.icon(ctx, 'gi:camel', cx0 + i * 104, 1000 + Math.sin(t * 2.4 + i * 1.3) * 3, 96, C.ink2, { flip: true });
    V.icon(ctx, 'gi:walk', cx0 - 78, 1006 + Math.sin(t * 4.2) * 2, 74, C.ink2, { flip: true });
    ctx.restore();
    // Abraham's route
    const ra = route(P, AB);
    V.inkLine(ctx, ra, ep(t, c[0] + 1.0, c[2] + 1.2 - c[0] - 1.0, E.io2), { color: C.red, width: 7, head: 17 });
    place(ctx, P, 46.1, 30.96, 'Ur', t, prog(t, c[0] + 0.3, 0.6), { color: C.red, pulse: true, dx: 20, dy: 40 });
    place(ctx, P, 39.03, 36.87, 'Haran', t, prog(t, c[1] + 0.6, 0.6), { color: C.red, dx: 18, dy: -18 });
    place(ctx, P, 35.3, 32.2, 'Canaan', t, prog(t, c[2] + 0.4, 0.6), { color: C.red, dx: 26, dy: 10, r: 11, pulse: true });
    // repeats
    V.inkLine(ctx, route(P, TO_EG), ep(t, c[4] - 0.2, 1.4, E.io2), { color: C.ink, width: 6, head: 15 });
    const eg = P(30.6, 29.6); S.mlabel(ctx, 'Egypt', eg[0], eg[1], prog(t, c[4] + 0.2, 0.7), { size: 44, weight: 600, italic: false, align: 'center' });
    V.inkLine(ctx, route(P, EXODUS), ep(t, c[5] - 0.2, 1.6, E.io2), { color: C.ochre, width: 6, head: 15, dash: [14, 9] });
    const ex = P(33.9, 27.6); S.mlabel(ctx, 'the Exodus', ex[0], ex[1], prog(t, c[5] + 0.3, 0.7), { size: 40, align: 'center', color: '#8A5E12' });
    V.inkLine(ctx, route(P, EXILE), ep(t, c[6] + 0.3, 2.6, E.io2), { color: PLUM, width: 6, head: 15 });
    place(ctx, P, 44.42, 32.54, 'Babylon', t, prog(t, c[6] + 1.6, 0.6), { color: PLUM, dx: 22, dy: -6 });
    const bb = P(44.42, 32.54); S.mlabel(ctx, 'exile, 586 BCE', bb[0] + 22, bb[1] + 34, prog(t, c[6] + 2.2, 0.7), { size: 36, color: PLUM });
    V.border(ctx); V.heading(ctx, 'Jewish Tradition');
    // quote 1 over the Mediterranean
    const q1 = prog(t, c[1] + 0.4, 1.6) * (1 - ep(t, c[7] - 0.6, 1.0));
    if (q1 > 0) {
      V.patch(ctx, 20, 250, 720, 420, 0.86 * clamp(q1 * 2));
      V.textIn(ctx, 'לֶך־לְךָ', 372, 420, clamp(q1 * 1.6), { font: 'FrankRuhl', weight: 500, size: 128, align: 'center', dir: 'rtl', color: C.red });
      V.quote(ctx, ['“Go from your land.”'], 'Genesis 12:1', 372, 520, clamp(q1 * 1.3 - 0.15), { size: 70, align: 'center' });
    }
    // quote 2 over the desert
    const q2 = prog(t, c[7] + 2.6, 1.8) * (1 - ep(t, c[8] - 0.2, 1.0) * 0.0);
    if (q2 > 0) {
      V.patch(ctx, 20, 250, 760, 460, 0.86 * clamp(q2 * 2));
      V.textIn(ctx, 'אֲרַמִּי אֹבֵד אָבִי', 390, 392, clamp(q2 * 1.6), { font: 'FrankRuhl', weight: 500, size: 84, align: 'center', dir: 'rtl', color: C.red });
      V.quote(ctx, ['“My father was a', 'wandering Aramean.”'], 'Deuteronomy 26:5', 390, 478, clamp(q2 * 1.3 - 0.15), { size: 62, align: 'center' });
    }
    // closing thought
    const pf = prog(t, c[8] + 0.6, 1.0);
    if (pf > 0) {
      V.patch(ctx, 1040, 690, 840, 300, 0.9 * pf);
      V.textIn(ctx, 'Movement is not a side note —', 1460, 826, pf, { font: 'Garamond', italic: true, weight: 500, size: 46, align: 'center', color: C.ink2 });
      V.textIn(ctx, 'it is part of identity.', 1460, 900, prog(t, c[9] - 0.1, 0.9), { font: 'Fell', size: 72, align: 'center', color: C.ink });
    }
  });

  // =====================================================================
  // 4b-1. CHRISTIAN TRADITION: stained glass, fill the earth, one man -> every nation
  // =====================================================================
  function lancet(ctx, cx, top, w, h) {
    const x0 = cx - w / 2, x1 = cx + w / 2, sp = top + 0.866 * w;
    ctx.beginPath(); ctx.moveTo(x0, top + h); ctx.lineTo(x0, sp);
    ctx.arc(x1, sp, w, Math.PI, Math.PI + Math.PI / 3, false);
    ctx.arc(x0, sp, w, -Math.PI / 3, 0, false);
    ctx.lineTo(x1, top + h); ctx.closePath();
  }
  function tongue(ctx, x, y, s, col) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - 30 * s);
    ctx.bezierCurveTo(x + 15 * s, y - 10 * s, x + 14 * s, y + 12 * s, x, y + 18 * s);
    ctx.bezierCurveTo(x - 14 * s, y + 12 * s, x - 15 * s, y - 10 * s, x, y - 30 * s); ctx.fill(); ctx.stroke();
  }
  function stainedGlass(ctx, cx, top, w, h, t, p) {
    if (p <= 0) return;
    const LEAD = '#231812', rc = top + 318, bot = top + h;
    ctx.save(); ctx.globalAlpha *= clamp(p);
    // stone frame
    ctx.save(); lancet(ctx, cx, top - 20, w + 40, h + 40); ctx.fillStyle = '#B9A072'; ctx.shadowColor = 'rgba(60,36,14,0.4)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; ctx.fill(); ctx.restore();
    ctx.save(); lancet(ctx, cx, top - 20, w + 40, h + 40); ctx.strokeStyle = LEAD; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    ctx.save(); lancet(ctx, cx, top, w, h); ctx.clip();
    ctx.fillStyle = '#27496F'; ctx.fillRect(cx - w, top - 20, w * 2, h + 40);
    ctx.lineJoin = 'round'; ctx.strokeStyle = LEAD; ctx.lineWidth = 3.4;
    // sunburst behind the roundel
    const blues = ['#2B5583', '#3A6E9E', '#234668', '#4680AE'];
    for (let i = 0; i < 20; i++) {
      const a0 = (i / 20) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / 20) * Math.PI * 2 - Math.PI / 2;
      const fl = 0.86 + 0.14 * Math.sin(t * 0.9 + i * 1.7);
      ctx.fillStyle = i % 5 === 0 ? '#D9A93C' : blues[i % 4]; ctx.globalAlpha = clamp(p) * fl;
      ctx.beginPath(); ctx.moveTo(cx, rc); ctx.lineTo(cx + Math.cos(a0) * 900, rc + Math.sin(a0) * 900); ctx.lineTo(cx + Math.cos(a1) * 900, rc + Math.sin(a1) * 900); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = clamp(p);
    // lower panel with twelve figures
    const py = top + 560;
    ctx.fillStyle = '#8A2E22'; ctx.fillRect(cx - w / 2, py, w, bot - py); ctx.strokeRect(cx - w / 2, py, w, bot - py);
    ctx.save(); ctx.beginPath(); ctx.rect(cx - w / 2, py, w, bot - py); ctx.clip(); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(35,24,18,0.55)';
    for (let k = -12; k < 14; k++) { ctx.beginPath(); ctx.moveTo(cx - w / 2 + k * 44, py); ctx.lineTo(cx - w / 2 + k * 44 + (bot - py), bot); ctx.moveTo(cx - w / 2 + k * 44, py); ctx.lineTo(cx - w / 2 + k * 44 - (bot - py), bot); ctx.stroke(); }
    ctx.restore();
    ctx.lineWidth = 3;
    const robe = ['#3E6E4A', '#5B3A6E', '#B8862B', '#2F5D8A'];
    for (let row = 0; row < 2; row++) for (let k = 0; k < 6; k++) {
      const fx = cx - w / 2 + 44 + k * ((w - 88) / 5) + (row ? 0 : 0), fy = bot - 14 - row * 0 - (row ? 0 : 92);
      const xx = row ? fx : fx, yy = row ? bot - 12 : bot - 104;
      ctx.fillStyle = robe[(k + row * 2) % 4]; ctx.beginPath(); ctx.moveTo(xx - 24, yy); ctx.lineTo(xx - 24, yy - 44); ctx.arc(xx, yy - 44, 24, Math.PI, 0); ctx.lineTo(xx + 24, yy); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#EBD9B0'; ctx.beginPath(); ctx.arc(xx, yy - 74, 14, 0, 7); ctx.fill(); ctx.stroke();
    }
    // tongues of fire
    for (let k = 0; k < 12; k++) {
      const row = k < 6 ? 0 : 1, kk = k % 6, fx = cx - w / 2 + 44 + kk * ((w - 88) / 5), fy = row ? top + 518 : top + 488;
      const fl = 1 + 0.12 * Math.sin(t * 5 + k * 1.3);
      ctx.lineWidth = 2.6; tongue(ctx, fx, fy + (kk % 2) * 8, 0.72 * fl, k % 2 ? '#E9762A' : '#F2B33A');
    }
    // saddle bars
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - w / 2, py); ctx.lineTo(cx + w / 2, py); ctx.stroke();
    // roundel with the dove
    ctx.lineWidth = 3.4;
    ctx.fillStyle = '#D9A93C'; ctx.beginPath(); ctx.arc(cx, rc, 134, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#B5D0DC'; ctx.beginPath(); ctx.arc(cx, rc, 112, 0, 7); ctx.fill(); ctx.stroke();
    V.icon(ctx, 'gi:dove', cx, rc + 4, 168, '#FBF3DC', { rot: Math.PI });
    V.icon(ctx, 'gi:dove', cx, rc + 4, 168, LEAD, { rot: Math.PI, alpha: 0.0 });
    // moving sheen
    ctx.globalCompositeOperation = 'lighter'; const sx = cx - w + ((t * 60) % (w * 3));
    const g = ctx.createLinearGradient(sx - 120, top, sx + 120, top + 240); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(0.5, 'rgba(255,240,200,0.13)'); g.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - w, top - 20, w * 2, h + 40);
    ctx.restore();
    ctx.save(); lancet(ctx, cx, top, w, h); ctx.strokeStyle = LEAD; ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
    ctx.restore();
  }
  V.scene('christian1', 2, [
    'Christianity shares those same foundations,', 'Genesis, Noah, and Babel.', 'It adds a few key ideas.',
    'Genesis tells humanity to fill the earth.', 'And in the New Testament, the apostle Paul says God made every nation from one man.',
    "That's the same idea of a single human family that DNA points to today.¶",
  ], (ctx, t, sc) => {
    const c = sc.cues; V.bg(ctx); V.border(ctx); V.heading(ctx, 'Christian Tradition');
    // coloured light spilling from the window
    for (const [x, y, rgb] of [[640, 640, '47,93,138'], [690, 820, '156,51,39'], [620, 420, '217,169,60']]) V.glow(ctx, x, y, 300, rgb, 0.1 * prog(t, 0, 2));
    stainedGlass(ctx, 372, 196, 400, 770, t, prog(t, -0.6, 1.0));
    const X = 800;
    V.textIn(ctx, 'The same foundations', X, 262, prog(t, c[0] + 0.3, 0.9), { font: 'Fell', italic: true, size: 62 });
    let xx = X;
    ['Genesis', 'Noah', 'Babel'].forEach((s, i) => {
      const p = prog(t, c[1] + 0.1 + i * 0.55, 0.6), w = V.measure(ctx, s, { font: 'FellSC', size: 50, ls: 3 }) + 56;
      if (p > 0) { ctx.save(); ctx.globalAlpha = E.out(p); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.fillStyle = 'rgba(248,238,210,0.8)'; ctx.beginPath(); ctx.roundRect(xx, 300, w, 76, 8); ctx.fill(); ctx.stroke(); ctx.restore(); }
      V.textIn(ctx, s, xx + w / 2, 356, p, { font: 'FellSC', size: 50, ls: 3, align: 'center', rise: 6 });
      xx += w + 26;
    });
    S.rule(ctx, X, 1790, 430, ep(t, c[2] - 0.2, 1.2), C.ink3, 1.6);
    V.quote(ctx, ['“Fill the earth.”'], 'Genesis 1:28', X, 548, prog(t, c[3] + 0.9, 1.5), { size: 92 });
    // one man -> every nation
    const ox = X + 60, oy = 800, pf = ep(t, c[4] + 3.0, 2.6, E.io2), r = V.rng(31);
    const pd = prog(t, c[4] + 1.6, 0.6);
    for (let k = 0; k < 15; k++) {
      const yy = oy + (k - 7) * 19, x1 = 1420 + (r() - 0.5) * 60 + Math.cos(((k - 7) / 7) * 1.2) * 90;
      const pts = V.spline([[ox + 16, oy], [lerp(ox, x1, 0.45), lerp(oy, yy, 0.25)], [x1, yy]], 10);
      V.inkLine(ctx, pts, clamp(pf * 1.25 - k * 0.012), { color: C.ink2, width: 2.2, alpha: 0.75 });
      V.dot(ctx, x1, yy, 9 * E.back(prog(t, c[4] + 3.0 + 2.0 + k * 0.05, 0.4)), [C.red, C.teal, C.ochre, C.green, PLUM, C.indigo][k % 6]);
    }
    V.dot(ctx, ox, oy, 17 * E.back(pd), C.ink);
    V.textIn(ctx, 'one man', ox, oy + 62, pd, { font: 'Garamond', italic: true, weight: 500, size: 38, align: 'center' });
    V.textIn(ctx, 'every nation', 1580, oy + 12, prog(t, c[4] + 5.2, 0.8), { font: 'Garamond', italic: true, weight: 500, size: 38 });
    cite(ctx, 'Acts 17:26', X, oy + 122, prog(t, c[4] + 2.0, 0.8));
    // the DNA echo
    const ph = ep(t, c[5] + 0.6, 2.0, E.io2);
    S.helix(ctx, 1060, 1520, 965, 22, t, ph, { rungs: 20, turns: 3.2, width: 4 });
    V.textIn(ctx, 'one human family', 1548, 978, prog(t, c[5] + 2.2, 0.8), { font: 'Garamond', italic: true, weight: 500, size: 38, color: C.teal });
  });

  // =====================================================================
  // 4b-2. SCATTERED, AND SENT
  // =====================================================================
  const JER = [35.22, 31.78];
  const NEAR_DEST = [['Damascus', 36.29, 33.51, [[35.9, 32.6]], 20, 14], ['Cyprus', 33.3, 35.0, [[34.4, 33.4]], -18, -18, 'right'], ['Antioch', 36.16, 36.2, [[36.9, 34.2]], 20, -6]];
  const FAR_DEST = [['Ephesus', 27.34, 37.94, [[33, 34.4], [30, 36.4]], -14, -20, 'right'], ['Rome', 12.6, 41.9, [[31, 33.6], [24, 35.6], [17, 38.8]], 18, -18], ['Alexandria', 29.9, 31.2, [[32.6, 31.9]], -8, 46, 'center'], ['', 41.5, 37.0, [[37.6, 34]], 0, 0], ['', 32.9, 26.2, [[33.9, 29.2]], 0, 0], ['', 44.5, 33.4, [[40, 33.4]], 0, 0]];
  V.scene('mission', 2, [
    'Then migration becomes a mission.', "After Jesus's followers were persecuted in Jerusalem, they scattered,", 'and carried their message with them.',
    "In Christian thought, dispersion isn't just punishment.", 'It becomes purpose.¶',
  ], (ctx, t, sc) => {
    const c = sc.cues, M = S.med;
    const v0 = V.viewFor(M, 33.5, 34.4, 36), v1 = V.viewFor(M, 30.5, 36.0, 40.4);
    const view = V.mixView(v0, v1, ep(t, c[1] + 2.0, 5.5, E.io));
    V.bg(ctx); V.drawMap(ctx, M, view); const P = V.screen(M, view);
    const j = P(JER[0], JER[1]);
    V.glow(ctx, j[0], j[1], 150, '232,150,50', 0.42 * prog(t, 0.2, 1));
    const T1 = c[1] + 3.2;
    NEAR_DEST.forEach(([n, lon, lat, via, dx, dy, al], i) => {
      const pts = route(P, [JER, ...via, [lon, lat]]), p = ep(t, T1 + i * 0.25, 1.8, E.io2);
      V.inkLine(ctx, pts, p, { color: C.red, width: 5.5, head: 14 });
      const q = P(lon, lat); S.mlabel(ctx, n, q[0] + dx, q[1] + dy, prog(t, T1 + 1.2 + i * 0.25, 0.7), { size: 38, weight: 600, italic: false, align: al || 'left' });
    });
    FAR_DEST.forEach(([n, lon, lat, via, dx, dy, al], i) => {
      const pts = route(P, [JER, ...via, [lon, lat]]), p = ep(t, c[2] + 0.2 + i * 0.3, 3.4, E.io2);
      V.inkLine(ctx, pts, p, { color: C.ochre, width: 5, head: 14, alpha: 0.95 });
      if (n) { const q = P(lon, lat); S.mlabel(ctx, n, q[0] + dx, q[1] + dy, prog(t, c[2] + 2.4 + i * 0.3, 0.7), { size: 38, weight: 600, italic: false, align: al || 'left' }); }
    });
    V.marker(ctx, j[0], j[1], t, { color: C.red, r: 12, appear: prog(t, 0.2, 0.6) });
    S.mlabel(ctx, 'Jerusalem', j[0] + 24, j[1] + 46, prog(t, c[1] + 1.2, 0.7), { size: 44, weight: 600, italic: false });
    cite(ctx, 'Acts 8:1–4', j[0] + 26, j[1] + 84, prog(t, c[1] + 3.4, 0.7), { size: 30, halo: 6 });
    V.border(ctx); V.heading(ctx, 'Christian Tradition');
    S.sub(ctx, 'Migration becomes a mission', prog(t, c[0] - 0.1, 0.9), { halo: 10, alpha: 1 - ep(t, c[2] - 0.2, 1.0) });
    const p3 = prog(t, c[3] + 0.4, 0.9);
    if (p3 > 0) {
      V.patch(ctx, 40, 770, 880, 300, 0.86 * p3);
      V.textIn(ctx, 'not just punishment —', 470, 870, p3, { font: 'Fell', italic: true, size: 64, align: 'center', color: C.ink2 });
      V.textIn(ctx, 'purpose', 470, 976, prog(t, c[4] + 0.1, 0.9), { font: 'Fell', size: 112, align: 'center', color: C.red });
    }
  });

  // =====================================================================
  // 4c-1. ISLAMIC TRADITION: one community, peoples and tribes
  // =====================================================================
  function rosette(ctx, cx, cy, R, rot, p) {
    if (p <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha *= clamp(p); const s = 0.92 + 0.08 * E.out(clamp(p)); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(248,238,210,0.8)'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
    ctx.lineJoin = 'round';
    // outer ring of sixteen small stars
    ctx.save(); ctx.rotate(rot);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; ctx.fillStyle = i % 2 ? C.teal : C.gold; S.star8(ctx, Math.cos(a) * (R - 34), Math.sin(a) * (R - 34), 21, a); }
    ctx.restore();
    ctx.strokeStyle = C.teal; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = C.gold; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, R - 10, 0, 7); ctx.stroke();
    ctx.strokeStyle = C.teal; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, R - 66, 0, 7); ctx.stroke();
    // interlaced squares -> eight-pointed star, plus a sixteen-point girih band
    const poly = (n, r, a0, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * Math.PI * 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke(); };
    ctx.save(); ctx.rotate(-rot * 0.5);
    for (let k = 0; k < 4; k++) poly(4, R - 70, (k * Math.PI) / 8, k % 2 ? 'rgba(53,99,92,0.55)' : 'rgba(217,169,60,0.8)', 2.6);
    ctx.restore();
    ctx.fillStyle = 'rgba(53,99,92,0.12)'; ctx.beginPath(); ctx.arc(0, 0, R - 118, 0, 7); ctx.fill();
    ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R - 118, 0, 7); ctx.stroke();
    ctx.restore();
  }
  let comm = null;
  function buildComm() {
    const r = V.rng(77), n = 30, pts = [];
    const centers = []; for (let g = 0; g < 5; g++) { const a = -Math.PI / 2 + (g / 5) * Math.PI * 2; centers.push([Math.cos(a) * 250, Math.sin(a) * 230]); }
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, g = Math.floor(((i + 3) % n) / 6) % 5, k = (i + 3) % 6;
      const la = (k / 6) * Math.PI * 2 + g, lr = k === 0 ? 0 : 44;
      pts.push({ ring: [Math.cos(a) * 138, Math.sin(a) * 138], g, fin: [centers[g][0] + Math.cos(la) * lr * (0.8 + r() * 0.4), centers[g][1] + Math.sin(la) * lr * (0.8 + r() * 0.4)] });
    }
    comm = { pts, centers };
  }
  V.scene('islam1', 2, [
    'In Islam, all people descend from Adam and Eve.', 'The Quran also describes humanity as originally one community,', 'later divided.',
    'And it treats diversity as intentional.', 'One verse says God made humanity into peoples and tribes', 'so that you may know one another.',
    "So difference isn't a flaw.", "It's a reason to connect.¶",
  ], (ctx, t, sc) => {
    if (!comm) buildComm();
    const c = sc.cues; V.bg(ctx); V.border(ctx); V.heading(ctx, 'Islamic Tradition');
    const cx = 590, cy = 590, cols = [C.red, C.teal, C.ochre, C.green, PLUM];
    const ring = ep(t, c[1] + 0.6, 1.8, E.io2), split = ep(t, c[2] - 0.3, 2.2, E.io), link = ep(t, c[5] + 0.2, 3.0, E.io2);
    // links between peoples
    if (link > 0) {
      let k = 0;
      for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) {
        const A = comm.centers[a], B = comm.centers[b], p = clamp(link * 1.6 - k * 0.06); k++;
        V.inkLine(ctx, [[cx + A[0], cy + A[1]], [cx + B[0], cy + B[1]]], p, { color: C.gold, width: 4.5, alpha: 0.9 });
        if (p >= 1) { const u = ((t * 0.35 + k * 0.17) % 1 + 1) % 1; V.glow(ctx, cx + lerp(A[0], B[0], u), cy + lerp(A[1], B[1], u), 20, '240,180,60', 0.7); }
      }
    }
    // Adam & Eve at the centre, then the single ring
    const pa = prog(t, c[0] + 1.5, 0.6) * (1 - ep(t, c[2] - 0.3, 1.2));
    comm.pts.forEach((q, i) => {
      const pr = clamp(ring * 1.5 - (i / 30) * 0.5);
      if (pr > 0 && split < 0.02) V.inkLine(ctx, [[cx, cy], [cx + q.ring[0], cy + q.ring[1]]], pr, { color: C.ink3, width: 1.4, alpha: 0.5 * (1 - split * 40) });
      const x = cx + lerp(lerp(0, q.ring[0], E.out(pr)), q.fin[0], split), y = cy + lerp(lerp(0, q.ring[1], E.out(pr)), q.fin[1], split);
      if (pr <= 0) return;
      ctx.save(); ctx.globalAlpha = 1; V.dot(ctx, x, y, 13, C.ink); V.dot(ctx, x, y, 13, cols[q.g], clamp(split * 1.4)); ctx.restore();
    });
    V.dot(ctx, cx - 16, cy, 15 * E.back(clamp(pa)), C.ink, clamp(pa * 3)); V.dot(ctx, cx + 16, cy, 15 * E.back(clamp(pa)), C.ink, clamp(pa * 3));
    V.textIn(ctx, 'Adam & Eve', cx, cy + 62, clamp(pa), { font: 'Garamond', italic: true, weight: 500, size: 36, align: 'center', alpha: clamp(pa) });
    // captions under the diagram
    const cap1 = prog(t, c[1] + 1.4, 0.8) * (1 - prog(t, c[4] - 0.2, 0.7)), cap2 = prog(t, c[4] + 0.6, 0.8);
    V.textIn(ctx, 'one community', cx, 936, cap1, { font: 'Fell', italic: true, size: 64, align: 'center', alpha: cap1 });
    cite(ctx, 'Quran 2:213', cx, 986, cap1, { align: 'center', alpha: cap1 });
    V.textIn(ctx, 'peoples and tribes', cx, 936, cap2, { font: 'Fell', italic: true, size: 64, align: 'center' });
    // rosette with the Arabic phrase
    const rx = 1390, ry = 520, pr2 = prog(t, -0.4, 1.4);
    rosette(ctx, rx, ry, 290, t * 0.05, pr2);
    V.textIn(ctx, 'لِتَعَارَفُوا', rx, ry + 34, prog(t, c[5] + 0.2, 1.0), { font: 'Amiri', weight: 700, size: 104, align: 'center', dir: 'rtl', color: C.ink, rise: 0 });
    V.quote(ctx, ['“… so that you may', 'know one another.”'], 'Quran 49:13', rx, 882, prog(t, c[5] + 0.8, 1.6), { size: 58, align: 'center' });
    S.sub(ctx, 'Diversity as intention', prog(t, c[3] + 0.2, 0.9), { x: 150, y: 250, size: 58 });
  });

  // =====================================================================
  // 4c-2. THE HIJRA
  // =====================================================================
  const HIJRA = [[39.83, 21.42], [39.5, 21.8], [39.3, 22.6], [39.25, 23.4], [39.38, 24.05], [39.61, 24.47]];
  V.scene('hijra', 2, [
    'Migration also shapes Islamic history.', 'In six twenty-two C E, the Prophet Muhammad and his followers made the Hijra,',
    'moving from Mecca to Medina to escape persecution.', 'That journey was so significant it marks Year One of the Islamic calendar.',
    "The Quran also describes God's earth as spacious enough to move to when oppressed.¶",
  ], (ctx, t, sc) => {
    const c = sc.cues, M = S.hejaz;
    const v0 = V.viewFor(M, 39.9, 22.9, 15.6), v1 = V.viewFor(M, 40.0, 22.9, 17.3);
    const view = V.mixView(v0, v1, ep(t, -0.6, sc.dur + 0.6, E.io2));
    V.bg(ctx); V.drawMap(ctx, M, view); const P = V.screen(M, view);
    const rs = P(36.9, 22.2); S.mlabel(ctx, 'Red Sea', rs[0], rs[1], prog(t, 0.4, 1), { size: 46, color: C.teal, align: 'center' });
    const ar = P(45.6, 19.6); S.mlabel(ctx, 'A R A B I A', ar[0], ar[1], prog(t, 0.4, 1) * (1 - ep(t, c[3] + 0.6, 1.2)), { size: 44, italic: false, weight: 500, color: C.ink3, align: 'center', font: 'FellSC', ls: 10 });
    const hr = route(P, HIJRA, 12), ph = ep(t, c[2] - 0.6, 4.0, E.io2);
    // faint guide then the travelled line
    V.inkLine(ctx, hr, prog(t, c[1] + 2.4, 1.2), { color: C.ink3, width: 3, dash: [5, 9], alpha: 0.7 });
    V.inkLine(ctx, hr, ph, { color: C.red, width: 8, head: 19 });
    if (ph > 0 && ph < 1) { const q = V.at(hr, ph); V.glow(ctx, q.x, q.y, 54, '240,130,40', 0.8); }
    place(ctx, P, 39.83, 21.42, 'Mecca', t, prog(t, c[1] + 0.2, 0.6), { color: C.ink, r: 13, dx: 30, dy: 16, size: 54 });
    place(ctx, P, 39.61, 24.47, 'Medina', t, prog(t, c[2] + 1.3, 0.6), { color: C.red, r: 13, dx: 30, dy: 16, size: 54, pulse: true });
    V.border(ctx); V.heading(ctx, 'Islamic Tradition');
    // text column over the interior
    const X = 1210;
    V.textIn(ctx, 'The Hijra', X, 330, prog(t, c[1] + 3.6, 0.9), { font: 'Fell', size: 124, halo: 12 });
    V.textIn(ctx, '622 CE', X + 4, 424, prog(t, c[1] + 0.6, 0.9), { font: 'Fell', size: 78, color: C.red, halo: 10 });
    const py = prog(t, c[3] + 1.6, 0.9);
    if (py > 0) {
      V.patch(ctx, X - 150, 470, 800, 320, 0.7 * py);
      V.icon(ctx, 'ph:moon-fill', X + 46, 606, 96 * E.back(py), C.teal, { rot: -0.5 });
      V.textIn(ctx, 'Year One', X + 124, 612, py, { font: 'Fell', size: 96 });
      V.textIn(ctx, 'of the Islamic calendar', X + 2, 690, prog(t, c[3] + 2.4, 0.9), { font: 'Garamond', italic: true, weight: 500, size: 48 });
    }
    const pq = prog(t, c[4] + 1.6, 1.2);
    if (pq > 0) {
      V.patch(ctx, X - 150, 760, 860, 290, 0.74 * pq);
      V.quote(ctx, ['God’s earth is spacious'], 'Quran 4:97', X, 890, pq, { size: 66 });
    }
  });

  // =====================================================================
  // 5. COMPARISON
  // =====================================================================
  V.scene('compare', 2, [
    'Look at where these very different lenses agree.', 'Science sees one species, one origin.',
    'Jewish, Christian, and Islamic traditions each describe one shared ancestry, too.', 'Where they differ is on the how and the why.',
    'Science points to climate, food, and survival.', 'The scriptures point to divine purpose, testing, and guidance.',
    'One gives us evidence.', 'The others give us meaning.¶',
  ], (ctx, t, sc) => {
    const c = sc.cues; V.bg(ctx);
    // tinted halves
    ctx.save(); ctx.fillStyle = 'rgba(53,99,92,0.075)'; ctx.fillRect(0, 0, W / 2, H); ctx.fillStyle = 'rgba(142,51,32,0.06)'; ctx.fillRect(W / 2, 0, W / 2, H); ctx.restore();
    V.border(ctx); V.heading(ctx, 'Two Perspectives');
    const dv = ep(t, -0.4, 1.4, E.io2);
    ctx.save(); ctx.strokeStyle = C.ink2; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(W / 2 - 5, 150); ctx.lineTo(W / 2 - 5, 150 + 880 * dv); ctx.moveTo(W / 2 + 5, 150); ctx.lineTo(W / 2 + 5, 150 + 880 * dv); ctx.stroke(); ctx.restore();
    // left: helix
    S.helix(ctx, 190, 960, 215, 62, t, ep(t, -0.2, 2.4, E.io2), { vertical: true, rungs: 34, turns: 3.4, width: 7 });
    // right: manuscripts
    const pm = prog(t, 0.1, 1.2);
    if (pm > 0) {
      ctx.save(); ctx.globalAlpha = E.out(pm);
      ctx.save(); ctx.translate(1700, 300); ctx.scale(0.42, 0.42); S.scroll(ctx, 0, 0, 420, 400, 1); ctx.restore();
      ctx.save(); ctx.translate(1700, 575); ctx.scale(0.44, 0.44); S.codex(ctx, 0, 0, 500, 380); ctx.restore();
      ctx.save(); ctx.translate(1700, 850); ctx.scale(0.44, 0.44); S.leaf(ctx, 0, 0, 350, 430); ctx.restore();
      ctx.restore();
    }
    const LX = 615, RX = 1295;
    V.textIn(ctx, 'Science', LX, 268, prog(t, 0.3, 0.9), { font: 'FellSC', size: 78, ls: 5, align: 'center', color: C.teal });
    V.textIn(ctx, 'Scripture', RX, 268, prog(t, 0.7, 0.9), { font: 'FellSC', size: 78, ls: 5, align: 'center', color: C.red });
    // agreement
    V.textIn(ctx, 'one species, one origin', LX, 392, prog(t, c[1] + 0.5, 0.9), { font: 'Fell', italic: true, size: 56, align: 'center' });
    V.textIn(ctx, 'one shared ancestry', RX, 392, prog(t, c[2] + 3.2, 0.9), { font: 'Fell', italic: true, size: 56, align: 'center' });
    const seal = prog(t, c[2] + 4.4, 0.7);
    if (seal > 0) {
      ctx.save(); ctx.translate(W / 2, 376); const s = E.back(seal); ctx.scale(s, s);
      ctx.fillStyle = '#F4E8C8'; ctx.beginPath(); ctx.arc(0, 0, 80, 0, 7); ctx.fill(); ctx.strokeStyle = C.gold; ctx.lineWidth = 7; ctx.stroke();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 69, 0, 7); ctx.stroke();
      V.text(ctx, 'ONE', 2, -4, { font: 'Cinzel', weight: 700, size: 42, ls: 4, align: 'center' });
      V.text(ctx, 'family', 0, 34, { font: 'Fell', italic: true, size: 34, align: 'center', color: C.red });
      ctx.restore();
    }
    // how and why
    const fade1 = 1 - 0.5 * ep(t, c[3] - 0.3, 1);
    S.rule(ctx, 345, 885, 470, ep(t, c[3] - 0.2, 0.9), C.ink3, 1.6); S.rule(ctx, 1025, 1565, 470, ep(t, c[3] - 0.2, 0.9), C.ink3, 1.6);
    V.textIn(ctx, 'how?', LX, 548, prog(t, c[3] + 1.4, 0.8), { font: 'FellSC', size: 46, ls: 4, align: 'center', color: C.ink2 });
    V.textIn(ctx, 'why?', RX, 548, prog(t, c[3] + 2.2, 0.8), { font: 'FellSC', size: 46, ls: 4, align: 'center', color: C.ink2 });
    const L = [['gi:sun-cloud', 'climate', 1.2], ['gi:wheat', 'food', 2.0], ['gi:campfire', 'survival', 2.7]];
    L.forEach(([ic, s, d], i) => {
      const p = prog(t, c[4] + d, 0.7), y = 640 + i * 78;
      V.icon(ctx, ic, LX - 120, y - 18, 58 * E.back(p), C.teal, { alpha: clamp(p * 2) });
      V.textIn(ctx, s, LX - 70, y, p, { font: 'Fell', size: 58 });
    });
    [['purpose', 1.8], ['testing', 2.6], ['guidance', 3.3]].forEach(([s, d], i) => {
      const p = prog(t, c[5] + d, 0.7), y = 640 + i * 78;
      if (p > 0) { ctx.save(); ctx.fillStyle = C.gold; ctx.globalAlpha = clamp(p * 2); S.star8(ctx, RX - 126, y - 20, 20 * E.back(p), 0); ctx.restore(); }
      V.textIn(ctx, s, RX - 84, y, p, { font: 'Fell', size: 58 });
    });
    V.textIn(ctx, 'Evidence', LX, 962, prog(t, c[6] + 0.9, 0.9), { font: 'Fell', italic: true, size: 112, align: 'center', color: C.teal });
    V.textIn(ctx, 'Meaning', RX, 962, prog(t, c[7] + 1.0, 0.9), { font: 'Fell', italic: true, size: 112, align: 'center', color: C.red });
  });

  // =====================================================================
  // 6. CLOSING: campfire -> Earth at night
  // =====================================================================
  const ARCS = [[[3.4, 6.5], [-0.1, 51.5]], [[36.8, -1.3], [55.3, 25.2]], [[72.9, 19.1], [55.3, 25.2]], [[31.2, 30.0], [2.35, 48.85]], [[29.0, 41.0], [13.4, 52.5]],
    [[77.2, 28.6], [-0.1, 51.5]], [[38.7, 9.0], [46.7, 24.7]], [[67.0, 24.9], [39.2, 21.5]], [[121.0, 14.6], [55.3, 25.2]], [[90.4, 23.7], [101.7, 3.1]],
    [[-46.6, -23.5], [-9.1, 38.7]], [[69.2, 34.5], [51.4, 35.7]], [[116.4, 39.9], [151.2, -33.9]], [[72.9, 19.1], [103.8, 1.35]], [[28.0, -26.2], [3.4, 6.5]],
    [[106.8, -6.2], [139.7, 35.7]], [[44.4, 33.3], [28.9, 41.0]], [[18.4, -33.9], [36.8, -1.3]], [[77.2, 28.6], [116.4, 39.9]], [[37.6, 55.75], [69.3, 41.3]],
    [[-99.1, 19.4], [-118.2, 34.0]], [[-74.0, 40.7], [-0.1, 51.5]], [[126.98, 37.57], [121.5, 31.2]], [[32.6, 0.3], [31.2, 30.0]], [[100.5, 13.75], [114.2, 22.3]]];
  let gproj = null;
  function globe(ctx, t, lon, lat, cx, cy, R, o = {}) {
    if (!gproj) gproj = d3.geoOrthographic().clipAngle(90).precision(0.4);
    const D = window.DATA, lights = o.lights ?? 1, arcs = o.arcs ?? 0;
    gproj.scale(R).translate([cx, cy]).rotate([-lon, -lat]);
    const path = d3.geoPath(gproj, ctx);
    // atmosphere
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const ag = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.16);
    ag.addColorStop(0, 'rgba(90,130,210,0.42)'); ag.addColorStop(1, 'rgba(90,130,210,0)'); ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(cx, cy, R * 1.16, 0, 7); ctx.fill(); ctx.restore();
    // ocean
    const og = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R); og.addColorStop(0, '#16223F'); og.addColorStop(1, '#090D1C');
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    ctx.strokeStyle = 'rgba(160,180,230,0.07)'; ctx.lineWidth = 1; ctx.beginPath(); path(d3.geoGraticule().step([20, 20])()); ctx.stroke();
    ctx.fillStyle = '#1C2440'; ctx.beginPath(); path({ type: 'MultiPolygon', coordinates: D.land110 }); ctx.fill();
    ctx.strokeStyle = 'rgba(214,180,110,0.34)'; ctx.lineWidth = 1.3; ctx.stroke();
    // city lights
    const c0 = [lon, lat];
    ctx.globalCompositeOperation = 'lighter';
    const cities = D.cities, n = cities.length;
    for (let i = 0; i < n; i++) {
      const c = cities[i]; if (d3.geoDistance(c, c0) > 1.5) continue;
      const a = clamp(lights * 1.6 - (i / n) * 0.6); if (a <= 0) continue;
      const p = gproj(c), big = c[2] > 4e6, r = c[2] > 8e6 ? 3.1 : big ? 2.5 : c[2] > 1e6 ? 1.9 : 1.3;
      const tw = 0.85 + 0.15 * Math.sin(t * 2.1 + i);
      ctx.fillStyle = `rgba(255,214,130,${0.9 * a * tw})`; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill();
      if (big) V.glow(ctx, p[0], p[1], r * 5.5, '255,190,90', 0.34 * a * tw, 'lighter');
    }
    // journeys: comet arcs
    if (arcs > 0) {
      ctx.lineCap = 'round';
      ARCS.forEach(([a, b], i) => {
        const T = 3.4 + (i % 5) * 0.5, u = (((t + i * 0.83) / T) % 1 + 1) % 1, f = d3.geoInterpolate(a, b);
        const u1 = clamp(u * 1.5), u0 = clamp(u * 1.5 - 0.5);
        for (let k = 0; k < 10; k++) {
          const s0 = lerp(u0, u1, k / 10), s1 = lerp(u0, u1, (k + 1) / 10); if (s1 - s0 < 1e-4) continue;
          ctx.strokeStyle = `rgba(255,224,150,${arcs * 0.95 * Math.pow((k + 1) / 10, 1.6)})`; ctx.lineWidth = 2.6;
          ctx.beginPath(); path({ type: 'LineString', coordinates: [f(s0), f((s0 + s1) / 2), f(s1)] }); ctx.stroke();
        }
        if (u1 < 1 && d3.geoDistance(f(u1), c0) < 1.5) { const h = gproj(f(u1)); V.glow(ctx, h[0], h[1], 15, '255,236,180', arcs * 0.95, 'lighter'); }
      });
    }
    ctx.restore();
    // limb shading and a dawn rim
    const lg = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R); lg.addColorStop(0, 'rgba(4,6,14,0)'); lg.addColorStop(1, 'rgba(4,6,14,0.62)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    const rg = ctx.createRadialGradient(cx - R * 0.07, cy + R * 0.02, R * 0.955, cx - R * 0.07, cy + R * 0.02, R * 1.05); rg.addColorStop(0, 'rgba(255,205,150,0)'); rg.addColorStop(1, 'rgba(255,214,165,0.62)');
    ctx.fillStyle = rg; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R); ctx.restore();
  }
  V.scene('closing', 2, [
    'From a few small groups in Africa to eight billion people,', 'our story has always been one of movement.',
    'Whether you see it through fossils, faith, or both, the message is the same:', "we're all descendants of travelers.",
    'And those journeys never stopped.', "They're still happening today.¶", 'Where do your ancestors come from?¶',
  ], (ctx, t, sc) => {
    const c = sc.cues, F = S.FIRE;
    const tg = c[0] + 2.0, pg = ep(t, tg, 2.6, E.io); // pull back
    const GX = W / 2, GY = 468, GR = 372;
    const lon = 24 + (t - tg) * 2.5, lat = 12;
    if (!gproj) gproj = d3.geoOrthographic().clipAngle(90).precision(0.4);
    gproj.scale(GR).translate([GX, GY]).rotate([-lon, -lat]);
    const home = gproj([37, 4]);
    const zz = lerp(2.6, 1, E.out(pg));                       // globe starts magnified and settles
    const hx = GX + (home[0] - GX) * zz, hy = GY + (home[1] - GY) * zz; // where the first fire sits on the globe
    if (pg < 1) {
      V.nightBg(ctx);
      const z = t < tg ? lerp(1.34, 1.3, clamp((t + 0.6) / (tg + 0.6))) : lerp(1.3, 0.05, E.io(clamp((t - tg) / 2.6)));
      ctx.save(); ctx.translate((hx - F.x) * pg, (hy - F.y) * pg);
      S.campfire(ctx, t, z, { stars: 1 - clamp(pg * 2), people: 1 - clamp(pg * 3) });
      ctx.restore();
    }
    if (pg > 0) {
      S.group(ctx, clamp(pg * 1.25), (g) => {
        V.nightBg(g); S.stars(g, t, 1, 0.9, GX, GY);
        globe(g, t, lon, lat, GX, GY, GR * zz, { lights: prog(t, tg + 1.6, 3.2), arcs: ep(t, c[4] - 0.4, 1.6) });
        const vg = g.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 1150); vg.addColorStop(0, 'rgba(6,8,16,0)'); vg.addColorStop(1, 'rgba(6,8,16,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
      });
      // the first fire, still glowing at home
      const ha = (1 - ep(t, tg + 3.4, 3.0)) * clamp(pg * 2);
      if (ha > 0 && d3.geoDistance([37, 4], [lon, lat]) < 1.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; V.glow(ctx, hx, hy, 44, '255,150,60', 0.9 * ha); V.glow(ctx, hx, hy, 11, '255,230,170', ha); ctx.restore(); }
    }
    // texts
    const out1 = 1 - ep(t, c[6] - 0.7, 0.8);
    V.textIn(ctx, 'Through fossils, faith, or both —', W / 2, 936, prog(t, c[2] + 0.4, 0.9) * 1, { font: 'Fell', italic: true, size: 50, align: 'center', color: '#CDBE9C', alpha: out1 });
    V.textIn(ctx, 'we are all descendants of travelers.', W / 2, 1010, prog(t, c[3] - 0.1, 0.9), { font: 'Fell', size: 70, align: 'center', color: CREAM, alpha: out1 });
    V.textIn(ctx, 'Where do your ancestors come from?', W / 2, 992, prog(t, c[6] - 0.1, 1.1), { font: 'Fell', size: 86, align: 'center', color: CREAM });
    V.textIn(ctx, 'Map data: Natural Earth  ·  Icons: game-icons.net, CC BY 3.0', W / 2, 1056, prog(t, c[6] + 2.2, 1.0), { font: 'Garamond', size: 22, align: 'center', color: '#8E8770', rise: 0 });
  });
})();
