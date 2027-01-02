// Dansk landskab, der følger uret og årstiden.
// BG.landskab(back, front) -> {size, frame, set({hour, month}), dark()}. set({}) tegner forfra efter uret; hour/month er til afprøvning.
window.BG = window.BG || {};
BG.landskab = (back, front) => {
  const B = back.getContext('2d'), F = front.getContext('2d');
  let W = 0, H = 0, hour = null, month = null, sky, parts = [], stars = [], clouds = [], pole, chimney, mills = [], u = 1;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Solhøjde i grader -> himlens farver (top, midte, horisont) og lys på landet
  const KEYS = [
    [-14, '#0d1533', '#1c2a55', '#34477a', .74],
    [-6, '#1d2a5c', '#54508f', '#c9809a', .58],
    [0, '#5d7fbd', '#e3a6ae', '#ffc68f', .26],
    [7, '#86b8e6', '#c5dcee', '#ffe6c2', .06],
    [18, '#74b4ea', '#b0d8f3', '#e6f3f6', 0]
  ].map(k => [k[0], rgb(k[1]), rgb(k[2]), rgb(k[3]), k[4]]);
  const LAND = {
    vinter: { far: '#c3d3e2', mid: '#e3ebf2', near: '#f6f9fc', fore: '#e9f0f7', tree: '#3f6158', leaf: null },
    foraar: { far: '#a3c3b0', mid: '#f0d65a', near: '#9dcb76', fore: '#7ab661', tree: '#4d8a5c', leaf: '#f6bfd3' },
    sommer: { far: '#93bda6', mid: '#ecd48a', near: '#8cc063', fore: '#68a650', tree: '#3f7d50', leaf: '#5fa04e' },
    efteraar: { far: '#b2b8a0', mid: '#c99f5f', near: '#b9b163', fore: '#98974c', tree: '#4a6b4b', leaf: '#e08a3c' }
  };
  const now = () => { const d = new Date(); return { h: hour ?? d.getHours() + d.getMinutes() / 60, m: month ?? d.getMonth() }; };
  const season = m => m < 2 || m > 10 ? 'vinter' : m < 5 ? 'foraar' : m < 8 ? 'sommer' : 'efteraar';
  const sun = () => {
    const { h, m } = now(), dec = -23.4 * Math.cos((m * 30.4 + 15 + 10) / 365 * 2 * Math.PI) * Math.PI / 180, lat = 55.7 * Math.PI / 180;
    const ang = (h - (m > 2 && m < 10 ? 13.2 : 12.2)) * 15, a = ang * Math.PI / 180;
    const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(a)) * 180 / Math.PI;
    const set = Math.acos(clamp(-Math.tan(lat) * Math.tan(dec), -1, 1)) * 180 / Math.PI;
    return { alt, x: .5 + ang / set * .42 };
  };
  const look = alt => {
    if (alt <= KEYS[0][0]) return KEYS[0];
    for (let i = 1; i < KEYS.length; i++) if (alt <= KEYS[i][0]) {
      const a = KEYS[i - 1], b = KEYS[i], t = (alt - a[0]) / (b[0] - a[0]);
      return [alt, mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t), a[4] + (b[4] - a[4]) * t];
    }
    return KEYS[KEYS.length - 1];
  };
  const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647);
  const ridge = (base, amp, seed, len) => x => H * base + u * amp * (Math.sin(x / (u * len) + seed) + .45 * Math.sin(x / (u * len * .43) + seed * 2.3));
  const fill = (f, c, c2) => {
    const g = B.createLinearGradient(0, H * .6, 0, H); g.addColorStop(0, c); g.addColorStop(1, c2 || c);
    B.fillStyle = g; B.beginPath(); B.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) B.lineTo(x, f(x));
    B.lineTo(W, H); B.fill();
  };
  const poly = (c, ...p) => { B.fillStyle = c; B.beginPath(); p.forEach(([x, y], i) => i ? B.lineTo(x, y) : B.moveTo(x, y)); B.fill(); };
  const glow = (c, x, y, r, col, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(col, a)); g.addColorStop(1, css(col, 0));
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  function paint() {
    const s = sun(), k = look(s.alt), L = LAND[season(now().m)], snow = L === LAND.vinter, dim = k[4], night = [22, 32, 72];
    const lit = (hex, haze = 0) => mix(mix(rgb(hex), k[3], haze), night, dim), c = (hex, haze) => css(lit(hex, haze));
    sky = { s, k, dim, snow, L, lit };
    let g = B.createLinearGradient(0, 0, 0, H * .72);
    g.addColorStop(0, css(k[1])); g.addColorStop(.55, css(k[2])); g.addColorStop(1, css(k[3]));
    B.fillStyle = g; B.fillRect(0, 0, W, H);
    const dark = clamp((-s.alt - 3) / 8, 0, 1);
    for (const t of stars) { B.fillStyle = `rgba(255,255,255,${t.a * dark})`; B.beginPath(); B.arc(t.x * W, t.y * H, t.r, 0, 7); B.fill(); }
    if (dark > .1) {
      const x = W * .87, y = H * .13, r = 25 * u; glow(B, x, y, r * 6, [215, 225, 255], .28 * dark);
      B.fillStyle = `rgba(250,246,226,${dark})`; B.beginPath(); B.arc(x, y, r, 0, 7); B.fill();
      B.fillStyle = `rgba(205,205,205,${.35 * dark})`;
      for (const [a, b, q] of [[-.3, -.2, .2], [.3, .25, .26], [.15, -.45, .12]]) { B.beginPath(); B.arc(x + a * r, y + b * r, q * r, 0, 7); B.fill(); }
    }
    if (s.alt > -5) {
      const x = s.x * W, y = H * .66 - s.alt / 58 * H * .6;
      glow(B, x, y, 330 * u, mix([255, 176, 110], [255, 246, 214], clamp(s.alt / 12, 0, 1)), .75);
      B.fillStyle = css(mix([255, 214, 150], [255, 252, 232], clamp(s.alt / 10, 0, 1))); B.beginPath(); B.arc(x, y, 30 * u, 0, 7); B.fill();
    }
    const far = ridge(.665, 15, 1, 210), far2 = ridge(.69, 9, 4, 150), mid = ridge(.755, 9, 2.2, 260), near = ridge(.845, 15, 5.1, 300), fore = ridge(.945, 13, .6, 230);
    fill(far, c(L.far, .55));
    mills = [.07, .125, .18].map((p, i) => ({ x: p * W, y: far(p * W) - (62 - i * 9) * u, r: (30 - i * 4) * u, v: .6 + i * .13, h: far(p * W) }));
    for (const m of mills) poly(c('#ffffff', .2), [m.x - 1.1 * u, m.y], [m.x + 1.1 * u, m.y], [m.x + 2 * u, m.h + 4], [m.x - 2 * u, m.h + 4]);
    fill(far2, c(L.far, .2));
    // fjorden
    const wy = H * .712; g = B.createLinearGradient(0, wy, 0, H * .78); g.addColorStop(0, css(mix(k[3], night, dim * .35))); g.addColorStop(1, css(mix(k[1], night, dim * .3)));
    B.fillStyle = g; B.fillRect(0, wy, W, H - wy);
    const r = rnd(7); B.fillStyle = 'rgba(255,255,255,.28)';
    for (let i = 0; i < 46; i++) B.fillRect(r() * W, wy + 3 + r() * H * .05, (10 + r() * 50) * u, Math.max(1, 1.1 * u));
    // sejlbåd
    { const x = W * .33, y = wy + 13 * u; poly(c('#fdfdfb'), [x, y - 32 * u], [x, y - 4 * u], [x + 17 * u, y - 4 * u]); poly(c('#e9765b'), [x - 2 * u, y - 27 * u], [x - 2 * u, y - 4 * u], [x - 12 * u, y - 4 * u]); poly(c('#7b4a36'), [x - 15 * u, y - 2 * u], [x + 19 * u, y - 2 * u], [x + 13 * u, y + 4 * u], [x - 10 * u, y + 4 * u]); }
    fill(mid, c(L.mid, .12), c(L.near));
    const spruce = (x, y, h, haze = 0) => {
      poly(c('#6b4a38', haze), [x - h * .035, y + 2], [x + h * .035, y + 2], [x + h * .03, y - h * .2], [x - h * .03, y - h * .2]);
      for (let i = 0; i < 4; i++) {
        const b = y - h * (.12 + i * .2), w = h * (.27 - i * .052), t = b - h * .33;
        poly(c(L.tree, haze), [x - w, b], [x + w, b], [x, t]); poly(css(mix(lit(L.tree, haze), [0, 0, 0], .13)), [x, b], [x + w, b], [x, t]);
        if (snow) poly(c('#ffffff', haze * .5), [x - w * .62, b - h * .125], [x - w * .2, b - h * .09], [x + w * .1, b - h * .14], [x + w * .5, b - h * .165], [x, t]);
      }
    };
    const q = rnd(23);
    for (let i = 0; i < 26; i++) { const x = (i < 15 ? q() * .3 : .48 + q() * .5) * W; spruce(x, mid(x) + 3, (20 + q() * 16) * u, .25); }
    fill(near, c(L.near), c(L.fore));
    // gården
    const hx = W * (W < 700 ? .6 : .76), hy = near(hx) + 8 * u, z = u * 1.25, P = (x, y) => [hx + x * z, hy + y * z];
    glow(B, hx, hy - 15 * z, 150 * z, [255, 196, 110], .34 * clamp(dim * 1.5, 0, 1));
    poly(c('#00000'.padEnd(7, '0')).replace(/,1\)$/, ',.10)'), P(-62, 1), P(84, 1), P(96, 9), P(-50, 9));
    poly(c('#fbf7ec'), P(-58, 2), P(58, 2), P(58, -26), P(-58, -26));
    poly(c('#efe7d6'), P(58, 2), P(78, -2), P(78, -28), P(68, -52), P(58, -26));
    poly(c(snow ? '#fdfeff' : '#c4573f'), P(-64, -24), P(60, -24), P(69, -55), P(-52, -55));
    poly(c(snow ? '#d3deea' : '#9d4231'), P(-64, -24), P(60, -24), P(60, -27.5), P(-63, -27.5));
    poly(c('#b3553f'), P(-30, -50), P(-19, -50), P(-19, -69), P(-30, -69)); if (snow) poly(c('#ffffff'), P(-32, -68), P(-17, -68), P(-19, -72), P(-30, -72));
    chimney = P(-24.5, -72);
    const on = dim > .12, win = on ? css([255, 212, 122]) : c('#7fa3bd');
    for (const x of [-46, -26, 20, 40]) { poly(c('#ffffff'), P(x - 7, -6), P(x + 7, -6), P(x + 7, -21), P(x - 7, -21)); poly(win, P(x - 5.4, -7.5), P(x + 5.4, -7.5), P(x + 5.4, -19.5), P(x - 5.4, -19.5)); B.fillStyle = c('#ffffff'); B.fillRect(...P(x - .6, -20), 1.2 * z, 13 * z); B.fillRect(...P(x - 6, -14.5), 12 * z, 1.2 * z); if (on) glow(B, ...P(x, -13), 22 * z, [255, 200, 110], .4); }
    poly(c('#3f7d86'), P(-8, 2), P(5, 2), P(5, -21), P(-8, -21)); poly(win, P(-5, -12), P(2, -12), P(2, -18), P(-5, -18));
    // flagstang
    pole = { x: hx + 104 * z, y: near(hx + 104 * z) - 88 * z, z }; B.fillStyle = c('#ffffff'); B.fillRect(pole.x - z, pole.y, 2 * z, 92 * z);
    // æbletræet
    const tx = hx - 98 * z, ty = near(tx) + 4 * u; B.strokeStyle = c('#6b4a38'); B.lineCap = 'round';
    const tips = [], br = (x, y, a, l, w) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; B.lineWidth = w; B.beginPath(); B.moveTo(x, y); B.lineTo(X, Y); B.stroke(); if (w > 1.3 * z) for (const d of [-.5, .06, .55]) br(X, Y, a + d + (q() - .5) * .2, l * .7, w * .6); else tips.push([X, Y]); };
    br(tx, ty, -1.57, 26 * z, 5 * z);
    for (const [x, y] of tips) if (L.leaf) { B.fillStyle = css(mix(lit(L.leaf), q() > .5 ? [255, 255, 255] : [0, 0, 0], q() * .14)); B.beginPath(); B.arc(x, y, (7 + q() * 4) * z, 0, 7); B.fill(); } else { B.fillStyle = c('#ffffff'); B.beginPath(); B.arc(x, y, 1.5 * z, 0, 7); B.fill(); }
    fill(fore, c(L.fore), css(mix(lit(L.fore), [0, 0, 0], .08)));
    for (const [p, h] of W < 700 ? [[.02, 105], [.15, 75], [.97, 85]] : [[.015, 190], [.065, 140], [.115, 100], [.2, 70], [.93, 105], [.985, 165]]) spruce(p * W, fore(p * W) + 9 * u, h * u);
    if (!snow) for (let i = 0; i < 90; i++) { const x = q() * W, y = fore(x) + 8 * u + q() * (H - fore(x)); B.fillStyle = c(L === LAND.sommer ? ['#e5483c', '#ffffff', '#5b7fd6'][i % 3] : L === LAND.foraar ? ['#ffe169', '#ffffff'][i % 2] : ['#d9722e', '#c9973a'][i % 2]); B.beginPath(); B.arc(x, y, (1.5 + q() * 1.6) * u, 0, 7); B.fill(); }
  }
  const seed = () => {
    const n = Math.min(150, W * H / 9000 + 30);
    parts = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), d: .35 + Math.random() * .65, p: Math.random() * 7 }));
    const r = rnd(99); stars = Array.from({ length: 170 }, () => ({ x: r(), y: r() * .62, r: .5 + r() * 1.1, a: .35 + r() * .65 }));
    clouds = [[.1, .12, 1], [.45, .06, .7], [.72, .22, .85], [.95, .1, .6]].map(([x, y, k]) => ({ x, y, k }));
  };
  function frame(t, mx = 0) {
    const { s, k, dim, snow, L, lit } = sky; F.clearRect(0, 0, W, H);
    for (const c of clouds) {
      const x = ((c.x + t * .0022 * c.k) % 1.3 - .15) * W, y = c.y * H, q = c.k * u * 1.15, col = mix([255, 255, 255], k[2], .15 + dim * .75);
      F.fillStyle = css(col, .78 - dim * .6); F.beginPath();
      for (const [a, b, r] of [[-62, 6, 20], [-34, -6, 30], [4, -16, 40], [42, -4, 29], [70, 7, 18]]) { F.moveTo(x + a * q + r * q, y + b * q); F.arc(x + a * q, y + b * q, r * q, 0, 7); }
      F.roundRect(x - 80 * q, y + 2 * q, 166 * q, 24 * q, 12 * q); F.fill();
    }
    for (let i = 0; i < 16 && s.alt < -6; i++) { const q = stars[i * 9], a = Math.max(0, Math.sin(t * 1.3 + i * 2.1)) * .8; F.fillStyle = `rgba(255,255,255,${a})`; F.beginPath(); F.arc(q.x * W, q.y * H, 1.9, 0, 7); F.fill(); }
    if (s.alt < -8) { const c = t % 13; if (c < .8) { const x = W * (.2 + .13 * (Math.floor(t / 13) % 5)) + c * 420 * u, y = H * .07 + c * 150 * u, g = F.createLinearGradient(x, y, x - 120 * u, y - 43 * u); g.addColorStop(0, `rgba(255,255,255,${1 - c / .8})`); g.addColorStop(1, 'rgba(255,255,255,0)'); F.strokeStyle = g; F.lineWidth = 2; F.beginPath(); F.moveTo(x, y); F.lineTo(x - 120 * u, y - 43 * u); F.stroke(); } }
    F.fillStyle = css(lit('#ffffff', .15));
    for (const m of mills) for (let i = 0; i < 3; i++) { const a = t * m.v + i * 2.094; F.beginPath(); F.moveTo(m.x + Math.cos(a + 1.57) * 1.5 * u, m.y + Math.sin(a + 1.57) * 1.5 * u); F.lineTo(m.x + Math.cos(a) * m.r, m.y + Math.sin(a) * m.r); F.lineTo(m.x - Math.cos(a + 1.57) * 1.5 * u, m.y - Math.sin(a + 1.57) * 1.5 * u); F.fill(); }
    if (L !== LAND.sommer) for (let i = 0; i < 7; i++) { const a = (t * .11 + i / 7) % 1; F.fillStyle = css(mix([255, 255, 255], k[2], .3), .5 * (1 - a) * Math.min(1, a * 6)); F.beginPath(); F.arc(chimney[0] + (Math.sin(a * 5 + i) * 5 + a * 34) * u, chimney[1] - a * 85 * u, (3 + a * 14) * u, 0, 7); F.fill(); }
    // Dannebrog
    { const { x, y, z } = pole, w = 42 * z, h = 30 * z, wave = a => Math.sin(a / w * 6 - t * 3.2) * 3.2 * z * a / w, st = Math.max(1, z);
      for (let a = 0; a < w; a += st) { const X = x + z + a, Y = y + 2 * z + wave(a), sh = .07 * Math.sin(a / w * 6 - t * 3.2 + 1), cross = a > 12 * z && a < 18 * z, sd = mix(lit('#d5263a'), sh > 0 ? [255, 255, 255] : [0, 0, 0], Math.abs(sh)), wh = css(lit('#ffffff')); F.fillStyle = cross ? wh : css(sd); F.fillRect(X, Y, st + .6, h); if (!cross) { F.fillStyle = wh; F.fillRect(X, Y + h / 2 - 3 * z, st + .6, 6 * z); } } }
    const fire = L === LAND.sommer;
    if (fire && dim < .3) return;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (snow) { const y = (p.y + t * .035 * p.d * 1.6) % 1.04 - .02, x = (p.x + Math.sin(t * .5 + p.p) * .012 + t * .006 + mx * .02 * p.d + 1) % 1; F.fillStyle = `rgba(255,255,255,${.45 + p.d * .5})`; F.beginPath(); F.arc(x * W, y * H, p.d * 2.7 * Math.max(.8, u), 0, 7); F.fill(); }
      else if (fire) { if (i > 34) break; const a = Math.max(0, Math.sin(t * 1.1 + p.p * 3)); glow(F, (p.x + Math.sin(t * .2 + p.p) * .03) * W, (.74 + p.y * .24 + Math.sin(t * .34 + p.p * 2) * .015) * H, 11 * u * p.d + 3, [255, 236, 130], a); }
      else { if (i > 30) break; const y = (p.y + t * .028 * p.d) % 1.06 - .03, x = (p.x + t * .012 * p.d + Math.sin(t * .7 + p.p) * .018 + 1) % 1; F.save(); F.translate(x * W, y * H); F.rotate(t * p.d + p.p); F.scale(1, .45 + .4 * Math.sin(t * 1.4 + p.p)); F.fillStyle = css(lit(L === LAND.foraar ? '#f7c4d6' : ['#e08a3c', '#c9582f', '#e8b64a'][i % 3]), .95); F.beginPath(); F.ellipse(0, 0, 6.5 * p.d * u + 1, 3.6 * p.d * u + 1, 0, 0, 7); F.fill(); F.restore(); }
    }
  }
  return {
    size(w, h, dpr) { W = w; H = h; u = clamp(Math.min(w / 1300, h / 800), .62, 2); for (const [c, x, d] of [[back, B, dpr], [front, F, Math.min(dpr, 1.5)]]) { c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); } if (!parts.length) seed(); paint(); },
    set(o) { if ('hour' in o) hour = o.hour; if ('month' in o) month = o.month; if (W) paint(); },
    frame, dark: () => sun().alt < -2
  };
};
