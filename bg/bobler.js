// Sæbebobler i appfarverne. Viger for musen og springer ved tryk.
window.BG = window.BG || {};
BG.bobler = cv => {
  const C = cv.getContext('2d'), COL = [[74, 134, 232], [224, 120, 90], [70, 160, 105], [232, 170, 50], [225, 120, 160], [60, 165, 165]];
  let W, H, D, list = [], drops = [], spr = [], last = 0;
  const sprite = c => {
    const s = document.createElement('canvas'), R = 200; s.width = s.height = R * 2; const x = s.getContext('2d'); x.translate(R, R);
    let g = x.createRadialGradient(-50, -60, 20, 0, 0, R - 4); const a = (v, o) => `rgba(${v},${o})`;
    g.addColorStop(0, a('255,255,255', .2)); g.addColorStop(.6, a(c, .16)); g.addColorStop(.88, a(c, .42)); g.addColorStop(.97, a(c, .8)); g.addColorStop(1, a('255,255,255', .75));
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, R - 4, 0, 7); x.fill();
    if (x.createConicGradient) { g = x.createConicGradient(.6, 0, 0);['255,130,190', '255,225,120', '120,235,205', '120,170,255', '205,140,255', '255,130,190'].forEach((v, i) => g.addColorStop(i / 5, a(v, .6))); x.strokeStyle = g; x.lineWidth = 15; x.filter = 'blur(6px)'; x.beginPath(); x.arc(0, 0, R - 17, 0, 7); x.stroke(); x.filter = 'none'; }
    x.fillStyle = 'rgba(255,255,255,.85)'; x.save(); x.rotate(-.78); x.beginPath(); x.ellipse(0, -R * .7, R * .25, R * .085, 0, 0, 7); x.fill(); x.restore();
    x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(R * .5, R * .52, R * .06, 0, 7); x.fill(); return s;
  };
  const make = y => { const r = (Math.random() ** 2 * .8 + .22) * Math.min(135, 50 + W * .06); return { x: Math.random() * W, y: y ?? H + r + Math.random() * H * .3, r, c: Math.random() * COL.length | 0, v: 9 + 620 / r, p: Math.random() * 7, vx: 0, vy: 0 }; };
  return {
    size(w, h, d) { W = w; H = h; D = Math.min(d, 1.5); cv.width = w * D; cv.height = h * D; if (!spr.length) spr = COL.map(sprite); const n = Math.round(Math.min(30, 11 + w * h / 90000)); while (list.length < n) list.push(make(Math.random() * h)); list.length = n; },
    frame(t, mx, my, dark, px, py) {
      const dt = Math.min(.05, Math.max(0, t - last)); last = t; C.setTransform(1, 0, 0, 1, 0, 0);
      const bg = C.createLinearGradient(0, 0, cv.width, cv.height); (dark ? ['#16233f', '#2b2350', '#3b2440'] : ['#dcecff', '#fdf1e6', '#ffe0e6']).forEach((c, i) => bg.addColorStop(i / 2, c)); C.fillStyle = bg; C.fillRect(0, 0, cv.width, cv.height); C.scale(D, D);
      list.forEach((b, i) => {
        if (px != null) { const dx = b.x - px, dy = b.y - py, q = Math.hypot(dx, dy) || 1, R = b.r + 90; if (q < R) { b.vx += dx / q * (R - q) * 2.4 * dt; b.vy += dy / q * (R - q) * 2.4 * dt; } }
        b.vx *= 1 - dt * 1.2; b.vy *= 1 - dt * 1.2; b.x += (b.vx + Math.sin(t * .5 + b.p) * 10) * dt; b.y += (b.vy - b.v) * dt;
        if (b.y < -b.r || b.x < -b.r * 2 || b.x > W + b.r * 2) list[i] = make();
        const w = 1 + Math.sin(t * 2 + b.p) * .018; C.globalAlpha = .9; C.drawImage(spr[b.c], b.x - b.r * w, b.y - b.r / w, b.r * 2 * w, b.r * 2 / w);
      });
      drops = drops.filter(d => (d.l -= dt * 1.7) > 0);
      for (const d of drops) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 260 * dt; C.globalAlpha = d.l; C.fillStyle = `rgb(${COL[d.c]})`; C.beginPath(); C.arc(d.x, d.y, d.r * d.l, 0, 7); C.fill(); } C.globalAlpha = 1;
    },
    tap(x, y) { for (let i = list.length - 1; i >= 0; i--) { const b = list[i]; if (Math.hypot(b.x - x, b.y - y) < b.r) { for (let j = 0; j < 22; j++) { const a = j / 22 * 6.28; drops.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130 - 40, l: 1, r: 2 + Math.random() * 4, c: b.c }); } list[i] = make(); return; } } }
  };
};
