// alorixe.com: a small cinema. The film on the editing table lights the room. No request leaves the site, nothing is counted.
const racine = document.documentElement;
const $ = (s, d = document) => d.querySelector(s);
const cree = (tag, classe, texte) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texte !== undefined) e.textContent = texte; return e; };
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const doux = (x) => 1 - (1 - borne(x)) ** 3;

/* ------------------------------------------------------------------ three short films */
const FILMS = {
  mars: {
    nom: 'Le selfie de Mars', lumiere: ['#ffa35c', '#d9531c', '#4f1a0c'],
    phrase: 'Comment un robot prend un selfie sur Mars, alors que personne ne tient l’appareil.',
    plans: [
      { image: 'mars-1', duree: 3.8, dit: 'Sur Mars, personne ne tient l’appareil.', de: [1.04, 0, 0], a: [1.13, -2, -1.5], titre: { type: 'lieu', texte: 'Mars, 2021', clip: 'Mars, 2021' } },
      { image: 'mars-2', duree: 3.8, dit: 'La caméra est au bout du bras du robot.', de: [1.02, 0, 0], a: [1.12, -1.5, 1], titre: { type: 'repere', x: 52.6, y: 47, texte: 'au bout du bras', clip: 'Au bout du bras' } },
      { image: 'mars-3', duree: 4.4, dit: '62 images assemblées, et le bras disparaît.', de: [1.22, -8, 2], a: [1.03, 0, 0], titre: { type: 'compte', de: 0, a: 62, texte: 'images assemblées', clip: '62 images' } },
    ],
  },
  soleil: {
    nom: 'Le retard du Soleil', lumiere: ['#ffbe4d', '#dc3a10', '#4d0f08'],
    phrase: 'Si le Soleil s’éteignait maintenant, quand le saurait-on ?',
    plans: [
      { image: 'soleil-1', duree: 4.2, dit: 'La lumière du Soleil met huit minutes à nous parvenir.', de: [1.02, 0, 0], a: [1.12, 2, 0], titre: { type: 'compte', de: 0, a: 150, texte: 'millions de kilomètres', clip: '150 millions de km' } },
      { image: 'soleil-2', duree: 3.6, dit: 'S’il s’éteignait maintenant,', de: [1.06, 0, 0], a: [1.2, 3, -3], titre: { type: 'compte', de: 500, a: 0, horloge: true, texte: 'avant de le savoir', clip: 'Compte à rebours' } },
      { image: 'soleil-3', duree: 4.2, dit: 'nous le verrions briller encore.', de: [1.16, 0, 2], a: [1.02, 0, 0] },
    ],
  },
  meduse: {
    nom: 'Nager sans cerveau', lumiere: ['#ff9d86', '#c93a4e', '#41131f'],
    phrase: 'L’animal qui nage depuis 500 millions d’années, sans cerveau.',
    plans: [
      { image: 'meduse-1', duree: 3.6, dit: 'La méduse n’a pas de cerveau.', de: [1.03, 0, 0], a: [1.14, 0, 2.5], titre: { type: 'compte', papier: true, de: 0, a: 0, texte: 'cerveau', clip: '0 cerveau' } },
      { image: 'meduse-2', duree: 4.4, dit: 'Pourtant, elle nage depuis 500 millions d’années.', de: [1.14, 3, 0], a: [1.04, -1, 0], titre: { type: 'compte', papier: true, de: 0, a: 500, texte: 'millions d’années', clip: '500 millions d’années' } },
      { image: 'meduse-3', duree: 4, dit: 'Elle n’a pas de cœur non plus.', de: [1.02, 0, 0], a: [1.16, 0, 1], titre: { type: 'repere', x: 50, y: 42, texte: 'aucun cœur', clip: 'Aucun cœur' } },
    ],
  },
};
const DUREE = 12;

/* ------------------------------------------------------------------ the editing table */
const studio = $('#studio'), ecran = $('#ecran'), script = $('#script'), table = $('#table'), temps = $('#temps'), bouton = $('#lecture');
const tete = $('.tete-lecture', table), dite = $('.voix .dite', table);
let film, scenes = [], mots = [], t = 0, joue = false, avant = 0, visible = false, attente = 0;

const alea = (g) => () => ((g = (g * 16807) % 2147483647) - 1) / 2147483646;
function onde(liste) {
  const r = alea(77); let d = '';
  for (let x = 4; x < 1200; x += 7) {
    const s = (x / 1200) * DUREE, m = liste.find((w) => s >= w.debut && s < w.fin);
    const h = m ? 9 + 37 * Math.sin(Math.PI * ((s - m.debut) / (m.fin - m.debut))) ** .7 * (.45 + .55 * r()) : 1.5;
    d += `M${x} ${(50 - h).toFixed(1)}V${(50 + h).toFixed(1)}`;
  }
  return d;
}
{ const r = alea(5); let d = ''; for (let x = 4; x < 1200; x += 7) { const h = 3 + 9 * (.5 + .5 * Math.sin(x / 46)) * (.4 + .6 * r()); d += `M${x} ${(20 - h).toFixed(1)}V${(20 + h).toFixed(1)}`; } $('.musique path', table).setAttribute('d', d); }

function titrage(d) {
  if (!d) return null;
  const e = cree('div', `titrage ${d.type}${d.papier ? ' papier encre' : ''}`);
  if (d.type === 'lieu') e.textContent = d.texte;
  if (d.type === 'compte') e.append(cree('b'), cree('span', '', d.texte));
  if (d.type === 'repere') { e.style.left = `${d.x}%`; e.style.top = `${d.y}%`; e.append(cree('i'), cree('u'), cree('span', '', d.texte)); }
  return e;
}

function charger(cle) {
  film = FILMS[cle]; scenes = []; mots = [];
  $('#nom').textContent = film.nom;
  ecran.replaceChildren(); script.replaceChildren();
  const pImages = $('.images', table), pTitres = $('.titres', table); pImages.replaceChildren(); pTitres.replaceChildren();
  let debut = 0, rang = 0;
  film.plans.forEach((p, i) => {
    const fin = debut + p.duree, img = cree('img'); img.src = `images/${p.image}.avif`; img.alt = ''; img.decoding = 'async';
    const g = titrage(p.titre); ecran.append(img); if (g) ecran.append(g);
    const ligne = cree('p'), liste = p.dit.split(' '), poids = liste.reduce((s, m) => s + m.length + 2, 0), long = p.duree - .75; let c = debut + .3;
    liste.forEach((m) => { const s = cree('span', '', m); s.style.setProperty('--i', rang++); ligne.append(s, ' '); const l = (long * (m.length + 2)) / poids; mots.push({ e: s, debut: c, fin: c + l * .9, ligne }); c += l; });
    script.append(ligne);
    const pose = (piste, a, b, n) => { const k = cree('div', 'clip'); k.style.left = `${(a / DUREE) * 100}%`; k.style.width = `calc(${((b - a) / DUREE) * 100}% - 4px)`; k.style.setProperty('--i', n); piste.append(k); return k; };
    pose(pImages, debut, fin, i * 2).style.backgroundImage = `url(images/${p.image}.avif)`;
    if (p.titre) pose(pTitres, debut + .45, fin - .25, i * 2 + 1).textContent = p.titre.clip;
    scenes.push({ ...p, debut, fin, img, g, ligne }); debut = fin;
  });
  const d = onde(mots); $('.voix .fond', table).setAttribute('d', d); dite.setAttribute('d', d);
  eclairer(film.lumiere);
}

function dessiner() {
  const plan = scenes.find((s) => t < s.fin) ?? scenes.at(-1);
  for (const s of scenes) {
    const ici = s === plan; s.img.classList.toggle('vu', ici); s.ligne.classList.toggle('courante', ici);
    if (s.g) s.g.classList.toggle('vu', ici && t > s.debut + .4);
  }
  const k = (t - plan.debut) / (plan.fin - plan.debut), m = plan.de.map((v, i) => v + (plan.a[i] - v) * k);
  plan.img.style.transform = `translate(${m[1]}%, ${m[2]}%) scale(${m[0]})`;
  if (plan.titre?.type === 'compte') {
    const f = plan.titre, v = Math.round(f.de + (f.a - f.de) * doux((t - plan.debut - .4) / (f.horloge ? 2.9 : 1.5)));
    plan.g.firstChild.textContent = f.horloge ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}` : v;
  }
  for (const w of mots) w.e.classList.toggle('dit', t >= w.debut);
  const x = t / DUREE; tete.style.transform = `translateX(${x * (table.clientWidth - 2 * tete.offsetLeft - 2)}px)`;
  dite.style.clipPath = `inset(0 ${100 - x * 100}% 0 0)`;
  temps.textContent = `0:${String(Math.floor(t)).padStart(2, '0')}`;
}
function boucle(h) {
  if (!joue || !visible) { avant = 0; return; }
  if (avant) t = (t + Math.min(.1, (h - avant) / 1000)) % DUREE;
  avant = h; dessiner(); requestAnimationFrame(boucle);
}
function lire(oui) {
  clearTimeout(attente); joue = oui; studio.classList.toggle('joue', oui); bouton.setAttribute('aria-label', oui ? 'Mettre la démonstration en pause' : 'Lire la démonstration');
  avant = 0; if (oui) requestAnimationFrame(boucle);
}
/** Empties the table, then lets words, voice and pictures take their place, then plays. */
function monter() {
  if (!racine.classList.contains('anime')) { t = 10.4; dessiner(); return; }
  lire(false); t = 0; dessiner(); studio.classList.remove('pose'); studio.classList.add('vide'); void studio.offsetWidth;
  studio.classList.remove('vide'); studio.classList.add('pose');
  attente = setTimeout(() => { studio.classList.remove('pose'); lire(true); }, 2500);
}
bouton.addEventListener('click', () => { studio.classList.remove('pose', 'vide'); lire(!joue); });

/* ------------------------------------------------------------------ the sentence */
const phrase = $('#phrase'); let frappe = 0;
function ecrire(texte) {
  clearInterval(frappe); phrase.classList.remove('ecrit');
  if (!racine.classList.contains('anime')) { phrase.textContent = texte; return; }
  let n = 0; phrase.classList.add('ecrit'); phrase.textContent = '';
  frappe = setInterval(() => { n += 2; phrase.textContent = texte.slice(0, n); if (n >= texte.length) { clearInterval(frappe); setTimeout(() => phrase.classList.remove('ecrit'), 900); } }, 34);
}
document.querySelectorAll('[name=sujet]').forEach((r) => r.addEventListener('change', () => { charger(r.value); ecrire(film.phrase); monter(); }));
$('#lancer').addEventListener('click', () => {
  const b = studio.getBoundingClientRect(); window.scrollTo({ top: scrollY + b.top - Math.max(84, (innerHeight - b.height) / 2) });
  monter(); if (!racine.classList.contains('anime')) lire(true);
});

/* ------------------------------------------------------------------ the light of the screen, on dust */
const toile = $('#lueur'), salle = $('#salle');
const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
let teinte = FILMS.mars.lumiere.map(rvb), cible = teinte, gl, U, salleVue = true, dernier = 0, arret = false, heure = 3;
function eclairer(l) { cible = l.map(rvb); ['--a', '--b', '--c'].forEach((n, i) => racine.style.setProperty(n, l[i])); if (!racine.classList.contains('anime')) { teinte = cible; peindre(); } }
const POINT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const LUMIERE = `precision highp float;uniform vec2 r;uniform float t,s;uniform vec3 a,b,c;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float m(vec2 p){float v=0.,k=.5;for(int i=0;i<4;i++){v+=k*n(p);p=p*2.03+7.1;k*=.5;}return v;}
void main(){vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y);float w=max(r.x,900.);
vec2 q=vec2(p.x-.5*r.x,s-p.y)/w;
float f=m(q*vec2(3.,2.2)+vec2(t*.012,-t*.035)),g=m(q*6.+f*1.6+vec2(-t*.02,-t*.05));
float e=atan(q.x,q.y+.3),y=.82+.36*m(vec2(e*7.+3.,t*.03));
float d=length(vec2(max(abs(q.x)-.2,0.)*.92,max(q.y,-.04)*1.18))/y;
vec3 o=vec3(.078,.067,.063);
o=mix(o,c,smoothstep(.62,.12,d+(f-.5)*.3));
o=mix(o,b,smoothstep(.37,.0,d+(g-.5)*.24)*.94);
o=mix(o,a,smoothstep(.17,-.05,d+(f-.5)*.16));
float l=dot(o,vec3(.3,.6,.1));
o+=(h(p*.731+floor(t*9.)*.37)-.5)*(.05+.22*l);
gl_FragColor=vec4(o,1.);}`;
function allumer() {
  gl = toile.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return;
  const pr = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, POINT], [gl.FRAGMENT_SHADER, LUMIERE]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; return; }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  U = Object.fromEntries(['r', 't', 's', 'a', 'b', 'c'].map((k) => [k, gl.getUniformLocation(pr, k)])); toile.classList.add('peinte'); mesurer();
}
function mesurer() {
  const haut = studio.offsetTop; toile.style.height = `${haut + 340}px`;
  if (!gl) return;
  toile.width = Math.min(1600, toile.clientWidth); const e = toile.width / toile.clientWidth; toile.height = Math.round((haut + 340) * e);
  gl.viewport(0, 0, toile.width, toile.height); gl.uniform2f(U.r, toile.width, toile.height); gl.uniform1f(U.s, (haut + 24) * e); peindre();
}
function peindre() {
  if (!gl) return;
  teinte.forEach((v, i) => gl.uniform3fv(U['abc'[i]], v)); gl.uniform1f(U.t, heure); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function respirer(h) {
  if (arret || !salleVue || !gl || !racine.classList.contains('anime')) { dernier = 0; return; }
  if (!dernier || h - dernier > 40) { const dt = dernier ? Math.min(.1, (h - dernier) / 1000) : 0; dernier = h; heure += dt; teinte = teinte.map((v, i) => v.map((x, j) => x + (cible[i][j] - x) * Math.min(1, dt * 2.6))); peindre(); }
  requestAnimationFrame(respirer);
}

/* ------------------------------------------------------------------ styles, and the switch that stops everything */
const eventail = $('#eventail');
eventail.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) for (const x of eventail.children) x.setAttribute('aria-pressed', String(x === b)); });

const inter = $('#mouvement'), sobre = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.defile').forEach((d) => d.append(...[...d.children].map((i) => i.cloneNode())));
function etat() {
  const oui = racine.classList.contains('anime') && !arret;
  inter.hidden = false; inter.classList.toggle('marche', oui); racine.classList.toggle('fige', arret);
  inter.setAttribute('aria-label', oui ? 'Arrêter les animations' : 'Activer les animations'); inter.lastElementChild.textContent = oui ? '' : 'Activer les animations';
}
inter.addEventListener('click', () => {
  if (!racine.classList.contains('anime')) { racine.classList.add('anime'); arret = false; monter(); } else { arret = !arret; if (arret) { clearTimeout(attente); studio.classList.remove('pose', 'vide'); lire(false); } else lire(true); }
  dernier = 0; requestAnimationFrame(respirer); etat();
});

if (!sobre.matches) racine.classList.add('anime');
allumer(); charger('mars'); t = 10.4; dessiner(); mesurer(); etat();
document.fonts?.ready.then(mesurer);
let largeur = innerWidth; addEventListener('resize', () => { if (innerWidth !== largeur) { largeur = innerWidth; mesurer(); dessiner(); } });
let premiere = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && premiere) { premiere = false; if (!arret) monter(); } else if (visible && joue) { avant = 0; requestAnimationFrame(boucle); } }, { threshold: .12 }).observe(studio);
new IntersectionObserver(([e]) => { salleVue = e.isIntersecting; dernier = 0; if (salleVue) requestAnimationFrame(respirer); }).observe(toile);
