// Map prerendering in an old-chart style (Miller cylindrical projection).
(function () {
  const V = window.V, C = V.C, D2R = Math.PI / 180;
  const millerRaw = (l, p) => [l, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * p))];
  millerRaw.invert = (x, y) => [x, 2.5 * Math.atan(Math.exp(0.8 * y)) - 0.625 * Math.PI];
  const my = (lat) => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * D2R));

  let prepared = false;
  function prep() {
    if (prepared) return; prepared = true;
    const D = window.DATA;
    // fix winding so d3 treats rings as small polygons
    for (const key of ['land110', 'land50', 'lakes110', 'lakes50']) {
      D[key].forEach((poly) => {
        if (d3.geoArea({ type: 'Polygon', coordinates: poly }) > 2 * Math.PI) poly.forEach((r) => r.reverse());
      });
    }
  }
  function bboxOf(poly) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const p of poly[0]) { if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0]; if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1]; }
    return [a, b, c, d];
  }
  function chaikin(ring, it) {
    for (let k = 0; k < it; k++) {
      const out = [];
      for (let i = 0; i < ring.length - 1; i++) {
        const p = ring[i], q = ring[i + 1];
        out.push([0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]], [0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]]);
      }
      out.push(out[0]); ring = out;
    }
    return ring;
  }
  function coastLines(polys) {
    const lines = [];
    for (const poly of polys) for (const ring of poly) {
      let cur = [];
      for (let i = 0; i < ring.length; i++) {
        const p = ring[i];
        if (i > 0) {
          const q = ring[i - 1];
          const seam = (Math.abs(p[0]) > 179.9 && Math.abs(q[0]) > 179.9) || (p[1] < -89 && q[1] < -89);
          if (seam) { if (cur.length > 1) lines.push(cur); cur = []; }
        }
        cur.push(p);
      }
      if (cur.length > 1) lines.push(cur);
    }
    return lines;
  }

  // opts: lon0 (central meridian), w,e (longitude offsets from lon0 in degrees), s,n (lat), ppd (pixels per degree lon)
  V.makeMap = function (o) {
    prep();
    const D = window.DATA;
    const { lon0 = 0, w, e, s, n, ppd, land = 'land50', lakes = 'lakes50', smooth = 0, rivers = null, grat = 30, riverW = 1.6 } = o;
    const k = (ppd * 180) / Math.PI;
    const width = Math.round((e - w) * ppd), height = Math.round((my(n) - my(s)) * k);
    const x0 = w * D2R * k, y0 = -my(n) * k;
    const proj = d3.geoProjection(millerRaw).rotate([-lon0, 0]).scale(k).translate([-x0, -y0]).precision(0.2)
      .clipExtent([[-60, -60], [width + 60, height + 60]]);
    const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;
    const P = (lon, lat) => [wrap(lon - lon0) * D2R * k - x0, -my(lat) * k - y0];

    const world = e - w >= 359;
    const B = [lon0 + w - 4, s - 4, lon0 + e + 4, n + 4];
    const hit = (bb) => world || (bb[2] >= B[0] && bb[0] <= B[2] && bb[3] >= B[1] && bb[1] <= B[3]);
    let polys = D[land].filter((p) => hit(bboxOf(p)));
    if (smooth) polys = polys.map((p) => p.map((r) => chaikin(r, smooth)));
    const landGeo = { type: 'MultiPolygon', coordinates: polys };
    const coastGeo = { type: 'MultiLineString', coordinates: coastLines(polys) };
    let lakePolys = (D[lakes] || []).filter((p) => hit(bboxOf(p)));
    if (smooth) lakePolys = lakePolys.map((p) => p.map((r) => chaikin(r, smooth)));
    const lakeGeo = { type: 'MultiPolygon', coordinates: lakePolys };

    const cv = V.canvas(width, height), ctx = cv.getContext('2d');
    const path = d3.geoPath(proj, ctx);
    const layer = () => { const c = V.canvas(width, height); return [c, c.getContext('2d')]; };
    const sc = Math.max(0.8, Math.min(1.7, ppd / 12)); // stroke scale

    // graticule
    if (grat) {
      ctx.save(); ctx.strokeStyle = 'rgba(94,69,48,0.13)'; ctx.lineWidth = 1 * sc;
      ctx.beginPath(); path(d3.geoGraticule().step([grat, grat]).extent([[-180, -80], [180, 80.01]])()); ctx.stroke(); ctx.restore();
    }
    // coastal wash
    {
      const [lc, lx] = layer(); const px = d3.geoPath(proj, lx);
      lx.filter = `blur(${Math.round(9 * sc)}px)`; lx.strokeStyle = 'rgba(60,112,112,0.55)'; lx.lineWidth = 30 * sc; lx.lineJoin = 'round';
      lx.beginPath(); px(coastGeo); lx.stroke(); lx.beginPath(); px(lakeGeo); lx.fillStyle = 'rgba(60,112,112,0.7)'; lx.fill();
      lx.filter = 'none';
      ctx.save(); ctx.globalAlpha = 0.5; ctx.drawImage(lc, 0, 0); ctx.restore();
    }
    // waterlines: thin rings parallel to the coast
    [[4.5, 0.42], [10, 0.27], [16.5, 0.16]].forEach(([d, a]) => {
      const [lc, lx] = layer(); const px = d3.geoPath(proj, lx);
      lx.lineJoin = 'round'; lx.lineCap = 'round'; lx.strokeStyle = '#2F5A5A';
      lx.lineWidth = (2 * d + 1.3) * sc; lx.beginPath(); px(coastGeo); lx.stroke();
      lx.globalCompositeOperation = 'destination-out'; lx.lineWidth = (2 * d - 1.3) * sc; lx.beginPath(); px(coastGeo); lx.stroke();
      ctx.save(); ctx.globalAlpha = a; ctx.drawImage(lc, 0, 0); ctx.restore();
    });
    // land: erase sea decoration under land, then tint
    ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); path(landGeo); ctx.fill(); ctx.restore();
    ctx.save(); ctx.fillStyle = 'rgba(247,236,205,0.55)'; ctx.beginPath(); path(landGeo); ctx.fill(); ctx.restore();
    // inner coastal tint (hand-coloured edge)
    {
      const [lc, lx] = layer(); const px = d3.geoPath(proj, lx);
      lx.filter = `blur(${Math.round(5 * sc)}px)`; lx.strokeStyle = 'rgba(176,122,34,0.9)'; lx.lineWidth = 15 * sc; lx.lineJoin = 'round';
      lx.beginPath(); px(coastGeo); lx.stroke(); lx.filter = 'none';
      lx.globalCompositeOperation = 'destination-in'; lx.beginPath(); px(landGeo); lx.fill();
      ctx.save(); ctx.globalAlpha = 0.34; ctx.drawImage(lc, 0, 0); ctx.restore();
    }
    // lakes
    ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); path(lakeGeo); ctx.fill(); ctx.restore();
    ctx.save(); ctx.fillStyle = 'rgba(60,112,112,0.16)'; ctx.beginPath(); path(lakeGeo); ctx.fill();
    ctx.strokeStyle = 'rgba(51,36,26,0.75)'; ctx.lineWidth = 1.1 * sc; ctx.stroke(); ctx.restore();
    // rivers
    if (rivers) {
      const rl = D.rivers50.filter((r) => rivers(r)).map((r) => (smooth ? chaikin(r.c.concat([r.c[r.c.length - 1]]), smooth).slice(0, -1) : r.c));
      ctx.save(); ctx.strokeStyle = 'rgba(47,90,90,0.7)'; ctx.lineWidth = riverW * sc; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); path({ type: 'MultiLineString', coordinates: rl }); ctx.stroke(); ctx.restore();
    }
    // coastline ink
    ctx.save(); ctx.strokeStyle = 'rgba(51,36,26,0.92)'; ctx.lineWidth = 1.5 * sc; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); path(coastGeo); ctx.stroke(); ctx.restore();

    return { canvas: cv, P, proj, width, height, ppd, k, lon0 };
  };

  // camera helpers: view = {x, y (map px centre), s (scale)}
  V.viewFor = function (map, lon, lat, lonSpan) {
    const p = map.P(lon, lat); return { x: p[0], y: p[1], s: V.W / (lonSpan * map.ppd) };
  };
  V.mixView = (a, b, t) => ({ x: V.lerp(a.x, b.x, t), y: V.lerp(a.y, b.y, t), s: Math.exp(V.lerp(Math.log(a.s), Math.log(b.s), t)) });
  V.drawMap = function (ctx, map, view, alpha = 1) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.imageSmoothingQuality = 'high';
    ctx.translate(V.W / 2, V.H / 2); ctx.scale(view.s, view.s); ctx.translate(-view.x, -view.y);
    ctx.drawImage(map.canvas, 0, 0); ctx.restore();
  };
  // screen-space projector for a map + view
  V.screen = function (map, view) {
    return (lon, lat) => { const p = map.P(lon, lat); return [(p[0] - view.x) * view.s + V.W / 2, (p[1] - view.y) * view.s + V.H / 2]; };
  };
  V.millerY = my;
})();
