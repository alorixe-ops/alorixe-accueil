// The page's one animated moment: four shots, a sentence and a music line, all driven by one time value.
(() => {
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const FIN = 14.4;
  const PLANS = [
    { de: 0, a: 4, dit: 'Le 26 avril 1956, un navire quitte Newark, près de New York.' },
    { de: 4, a: 7.6, dit: 'Sur son pont, cinquante-huit conteneurs.' },
    { de: 7.6, a: 11, dit: 'Charger une tonne à la main coûtait près de six dollars.' },
    { de: 11, a: FIN, dit: 'En conteneur : seize cents.' },
  ];
  const COULEURS = ['#ff7a59', '#ffc64d', '#6e44ff', '#f1eeff', '#38c6a3'];
  const borne = (x) => Math.min(1, Math.max(0, x));
  const sort = (x) => 1 - (1 - borne(x)) ** 4;
  const rect = (parent, attrs) => {
    const r = document.createElementNS(NS, 'rect');
    for (const k in attrs) r.setAttribute(k, attrs[k]);
    parent.append(r);
    return r;
  };

  for (let i = 0; i < 13; i++) rect($('pont'), { x: 250 + i * 172, y: 528, width: 160, height: 112, fill: COULEURS[(i * 3 + 2) % 5] });
  const caisses = Array.from({ length: 58 }, (_, i) =>
    rect($('caisses'), { x: 147 + (i % 10) * 132, y: 330 + Math.floor(i / 10) * 84, width: 120, height: 72, fill: COULEURS[(i * 7 + Math.floor(i / 10)) % 5] }));

  const parle = (t) => PLANS.some((p) => t > p.de + 0.25 && t < p.a - 0.5);
  for (let i = 0; i < 180; i++) {
    const t = (i / 180) * FIN;
    const h = parle(t) ? 8 + 32 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.43)) : 2;
    rect($('onde'), { x: i * 8 + 1.5, y: 24 - h / 2, width: 5, height: h, fill: '#fff' });
  }
  let bas = '';
  for (let i = 0; i <= 110; i++) {
    const t = i / 10;
    const v = (0.22 + 0.62 * (t / 11) ** 2) * (0.86 + 0.14 * Math.sin(i * 0.9)) * borne(t / 0.8);
    bas += `L${t * 100} ${48 - v * 46}`;
  }
  $('musique').firstElementChild.setAttribute('d', `M0 48${bas}L1100 48Z`);

  let plan = -1;
  let mots = [];
  function montrer(t) {
    const n = Math.max(0, PLANS.findLastIndex((p) => t >= p.de));
    const p = PLANS[n];
    if (n !== plan) {
      plan = n;
      for (let i = 0; i < 4; i++) $(`p${i}`).setAttribute('visibility', i === n ? 'visible' : 'hidden');
      mots = p.dit.split(' ').map((m) => Object.assign(document.createElement('span'), { textContent: `${m} ` }));
      $('phrase').replaceChildren(...mots);
    }
    const u = t - p.de;
    const dits = borne((u - 0.2) / (p.a - p.de - 0.8)) * mots.length;
    mots.forEach((m, i) => m.classList.toggle('dit', i < dits));
    if (n === 0) $('navire').setAttribute('transform', `translate(${1560 - 1500 * borne(u / 4) ** 1.25} 0)`);
    if (n === 1) {
      let vues = 0;
      caisses.forEach((c, i) => {
        const e = (u - 0.15 - i * 0.034) / 0.35;
        c.setAttribute('visibility', e > 0 ? 'inherit' : 'hidden');
        c.setAttribute('transform', `translate(0 ${-90 * (1 - sort(e))})`);
        if (e > 0) vues++;
      });
      $('compte').textContent = vues;
    }
    if (n === 2) $('barre').setAttribute('width', 1380 * sort(u / 1.6));
    if (n === 3) $('reste').setAttribute('width', 37 + 1343 * (1 - sort((u - 0.15) / 0.8)));
    $('tete').style.left = `${(t / FIN) * 100}%`;
    $('temps').value = t;
    $('temps').setAttribute('aria-valuetext', p.dit);
  }

  let t = 0;
  let joue = false;
  let avant = 0;
  function etat(v) {
    joue = v;
    $('libelle').textContent = v ? 'Pause' : t >= FIN ? 'Revoir' : 'Lire';
    $('icone').setAttribute('d', v ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z');
    if (v) { avant = performance.now(); requestAnimationFrame(tour); }
  }
  function tour(now) {
    if (!joue) return;
    t = Math.min(FIN, t + Math.min(0.1, Math.max(0, now - avant) / 1000));
    avant = now;
    montrer(t);
    if (t >= FIN) etat(false); else requestAnimationFrame(tour);
  }
  $('jouer').addEventListener('click', () => { if (!joue && t >= FIN) t = 0; etat(!joue); });
  $('temps').addEventListener('input', (e) => { t = Number(e.target.value); etat(false); montrer(t); });

  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calme) t = 7;
  montrer(t);
  if (!calme) etat(true);
})();
