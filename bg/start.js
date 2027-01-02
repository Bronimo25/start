// Vælger, skifter og tegner baggrunden. Nye baggrunde tilføjes i BAGGRUNDE.
{
  const BAGGRUNDE = [
    { id: 'landskab', navn: 'Landskab', lag: 2 },
    { id: 'nordlys', navn: 'Nordlys', lag: 1 },
    { id: 'bobler', navn: 'Sæbebobler', lag: 1 }
  ];
  const root = document.getElementById('bg'), knap = document.getElementById('skift'), label = knap.querySelector('span');
  const mørk = matchMedia('(prefers-color-scheme:dark)'), rolig = matchMedia('(prefers-reduced-motion:reduce)');
  const tema = document.querySelector('meta[name=theme-color]');
  const TOP = { landskab: ['#74B4EA', '#141D42'], nordlys: ['#FBEFE2', '#1B1836'], bobler: ['#DCECFF', '#16233F'] };
  let nu, W = 0, H = 0, mål = [0, 0], glat = [0, 0], mus = [null, null], sidst = 0, tid;

  // Laves først, når baggrunden vælges. Uden WebGL er nordlys null og springes over.
  const hent = b => {
    if (b.scene === undefined) {
      b.cv = Array.from({ length: b.lag }, () => root.appendChild(document.createElement('canvas')));
      b.scene = BG[b.id](...b.cv);
    }
    return b.scene;
  };
  const erMørk = () => nu.id === 'landskab' ? nu.scene.dark() : mørk.matches;
  const tegn = () => nu.scene.frame(performance.now() / 1000, ...glat, erMørk(), ...mus);
  const lys = () => {
    const d = erMørk();
    document.documentElement.dataset.mode = d ? 'dark' : 'light';
    tema.content = TOP[nu.id][+d];
  };
  const mål_op = tving => {
    const w = root.clientWidth, h = root.clientHeight;
    if (!tving && w === W && h === H) return;
    W = w; H = h; nu.scene.size(w, h, Math.min(devicePixelRatio || 1, 2)); tegn();
  };
  const vis = b => {
    if (!hent(b)) return false;
    nu = b; document.body.dataset.bg = b.id;
    for (const x of BAGGRUNDE) x.cv?.forEach(c => c.hidden = x !== b);
    lys(); mål_op(true);
    return true;
  };
  const opdater = () => { if (nu.id === 'landskab') nu.scene.set({}); lys(); tegn(); };

  let valgt = null; try { valgt = localStorage.getItem('baggrund'); } catch { }
  vis(BAGGRUNDE.find(b => b.id === valgt) || BAGGRUNDE[0]) || vis(BAGGRUNDE[0]);

  knap.addEventListener('click', () => {
    let i = BAGGRUNDE.indexOf(nu);
    do i = (i + 1) % BAGGRUNDE.length; while (!vis(BAGGRUNDE[i]));
    try { localStorage.setItem('baggrund', nu.id); } catch { }
    label.textContent = nu.navn; clearTimeout(tid); tid = setTimeout(() => label.textContent = '', 1800);
  });
  addEventListener('resize', () => mål_op());
  addEventListener('pointermove', e => {
    mål = [e.clientX / W * 2 - 1, e.clientY / H * 2 - 1];
    if (e.pointerType === 'mouse') mus = [e.clientX, e.clientY];
  });
  document.documentElement.addEventListener('pointerleave', () => mus = [null, null]);
  addEventListener('click', e => { if (nu.scene.tap && !rolig.matches && !e.target.closest('a,button')) nu.scene.tap(e.clientX, e.clientY); });
  mørk.addEventListener('change', opdater);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) opdater(); });
  setInterval(opdater, 60000);

  const loop = t => {
    requestAnimationFrame(loop);
    if (rolig.matches || t - sidst < 30) return;
    sidst = t; glat = glat.map((v, i) => v + (mål[i] - v) * .05); tegn();
  };
  requestAnimationFrame(loop);

  // Til afprøvning fra konsollen: baggrund({hour: 22, month: 6})
  window.baggrund = o => { BAGGRUNDE[0].scene && BAGGRUNDE[0].scene.set(o); lys(); tegn(); };
}
