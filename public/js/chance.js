// Case Chance : une petite roue de fête tourne au-dessus du joueur et s'arrête sur le lot choisi par le serveur ; le lot jaillit au milieu, puis file vers le joueur et la suite s'enchaîne (cascade de pièces, objet…).
// parts : [{ k, x }], k = coins, item, key, bag ou half ; x = nombre de pièces ou objet. Durées : shared/chance.js ; habillage : public/chance.css.
import { ROUE as K } from '/shared/chance.js';
import { h } from './interface/commun.js';

const { PI, sin, cos, min, max, floor } = Math, R = 90, borne = (v) => max(0, min(1, v)), doux = (k) => k * k * (3 - 2 * k), rebond = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const PIECES = ['#9fe0a8', '#ffa9c2', '#93d3ff'], TEINTES = { item: '#ffd766', key: '#8fb0ff', bag: '#8fe6da', half: '#7a5be0' }, CONFETTIS = ['#ffd23f', '#ff7fa8', '#7ddc8a', '#6cc4ff', '#b893ff'];
const SAC = '<path d="M-11 -9C-24 2-21 21 0 21S24 2 11 -9Z" fill="#ff8f6b"/><path d="M-13 3C-16 11-11 17-3 18" fill="none" stroke="#ffc3ab" stroke-width="3.500" stroke-linecap="round"/><path d="M-12 -20C-7 -16-4 -21 0 -17 4 -21 7 -16 12 -20 14 -14 11 -11 9 -9H-9C-11 -11-14 -14-12 -20Z" fill="#ffab8c"/><rect x="-12" y="-12" width="24" height="6.500" rx="3.200" fill="#ffd23f"/><circle cx="1" cy="8" r="5.500" fill="#ffe7a0"/>';
const FEUILLE = '<path d="M0 0C-13 -5-15 -21-6.500 -22.500-2.500 -23 0 -19 0 -17 0 -19 2.500 -23 6.500 -22.500 15 -21 13 -5 0 0Z"/>';
const TREFLE = `<svg viewBox="-30 -30 60 60"><path d="M2 4C5 14 10 19 16 23" fill="none" stroke="#3f9d4d" stroke-width="5" stroke-linecap="round"/><g fill="#57c463">${[45, 135, 225, 315].map((a) => `<g transform="rotate(${a})">${FEUILLE}</g>`).join('')}</g><g fill="#a5ec9c" opacity=".8" transform="scale(.5)">${[45, 135, 225, 315].map((a) => `<g transform="rotate(${a}) translate(0 -6)">${FEUILLE}</g>`).join('')}</g></svg>`;
// Chaque icône : centre et rayon utile de son dessin dans l'image de 192 points, pour la centrer à l'œil et donner à toutes la même place.
const ICONES = { piece: [100, 94, 111], comete: [88, 104, 116], cle: [106, 95, 112], ressort: [96, 101, 110], double: [98, 103, 118], triple: [93, 97, 124], malin: [95, 98, 101], boudeur: [92, 102, 109], vortex: [98, 95, 101], souffle: [98, 91, 116], gant: [90, 96, 99] };
const image = (nom, r, y = 0) => { const [cx, cy, rayon] = ICONES[nom] ?? [96, 96, 96], e = r / rayon; return `<image href="/icones/${nom}.webp" x="${(-cx * e).toFixed(2)}" y="${(y - cy * e).toFixed(2)}" width="${(192 * e).toFixed(2)}" height="${(192 * e).toFixed(2)}"/>`; }, mot = (s, y, t, x = 0) => `<text x="${x}" y="${y}" font-size="${t}">${s}</text>`;
// Dessin d'un lot, contenu dans un cercle de rayon 24 autour de 0 : le même sur la part et au milieu.
const dessin = ({ k, x }) => ({ coins: () => image('piece', 24, -4) + mot(x, 20, 23), item: () => image(x, 23), key: () => image('cle', 23), bag: () => `<g transform="scale(.98)">${SAC}</g>`, half: () => image('comete', 24, -3) + mot('½', 20, 22, 12) })[k]();
const point = (a, r) => `${(sin(a) * r).toFixed(2)} ${(-cos(a) * r).toFixed(2)}`;

function disque(parts) {
  const n = parts.length, pas = (2 * PI) / n;
  let c = 0; const teinte = (p) => TEINTES[p.k] ?? PIECES[c++ % 3];
  return `<svg viewBox="-100 -100 200 200"><defs><radialGradient id="ch-bombe" cx="50%" cy="50%" r="50%"><stop offset=".3" stop-color="#fff" stop-opacity=".3"/><stop offset=".72" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#5a2f8a" stop-opacity=".26"/></radialGradient></defs><circle r="${R}" fill="#fffaf0"/>${parts.map((p, i) => `<path class="part" data-i="${i}" d="M0 0L${point(i * pas, R)}A${R} ${R} 0 0 1 ${point((i + 1) * pas, R)}Z" fill="${teinte(p)}"/>`).join('')}<circle r="${R}" fill="url(#ch-bombe)"/>${parts.map((p, i) => `<path d="M0 0L${point(i * pas, R)}" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"/>`).join('')}</svg>`;
}

// Les lots restent toujours droits, comme les nacelles d'une grande roue. Chacun est au centre du plus grand cercle qui tient dans sa part.
function lots(parts) {
  const demi = sin(PI / parts.length), place = (R - 3) / (1 + demi), e = min(place * demi, 28) / 26.5;
  return { place, html: `<svg viewBox="-100 -100 200 200">${parts.map((p, i) => `<g class="lot" data-i="${i}"><g transform="scale(${e.toFixed(3)})"><circle r="25" fill="#fffaf0" opacity=".5"/>${dessin(p)}</g></g>`).join('')}</svg>` };
}

export class Chance {
  // tete(pid) : position de la tête du joueur à l'écran.
  constructor({ sfx, tete }) { this.sfx = sfx; this.tete = tete; this.el = h('div', { id: 'chance' }); document.getElementById('floats').before(this.el); this.s = null; }
  vide() { this.s = null; this.el.replaceChildren(); }
  lance(m) {
    this.vide(); let parts = m.parts; while (parts.length < 5) parts = [...parts, ...m.parts]; // au dernier tour il reste 3 ou 4 lots : on les met deux fois
    const n = parts.length, pas = 360 / n, calme = matchMedia('(prefers-reduced-motion: reduce)').matches, but = 360 * (calme ? 1 : 4) - (m.i + 0.5 + (Math.random() - 0.5) * 0.4) * pas;
    const roue = h('div.ch-disque'), nacelles = h('div.ch-disque'), L = lots(parts), aig = h('div.ch-aiguille', {}, h('i')), prix = h('div.ch-prix'), nom = h('b.ch-nom', {}, m.labels[m.i]), moyeu = h('div.ch-moyeu'), corps = h('div.ch-corps', {}, h('div.ch-jante', {}, Array.from({ length: 18 }, (_, i) => h('i', { style: `--a:${i * 20}deg` }))), roue, nacelles, moyeu, aig), boite = h('div.ch-boite', {}, h('div.ch-rayons'), corps, prix, nom);
    roue.innerHTML = disque(parts); nacelles.innerHTML = L.html; moyeu.innerHTML = TREFLE; prix.innerHTML = `<svg viewBox="-32 -32 64 64">${dessin(parts[m.i])}</svg>`; this.el.replaceChildren(boite); roue.firstChild.style.willChange = 'transform';
    this.s = { m, n, pas, but, t0: performance.now(), roue: roue.firstChild, lots: [...nacelles.querySelectorAll('.lot')], place: L.place, aig, prix, corps, boite, cran: 0, tic: -1, bruit: 0, gagne: false }; this.sfx('charge');
    const s = this.s, suite = () => { if (this.s !== s) return; this.dessine(s); if (this.s === s) requestAnimationFrame(suite); }; suite();
  }
  dessine(s) {
    const now = performance.now(), t = (now - s.t0) / 1000, u = borne(t / K.TOUR), a = s.but * (1 - (1 - u) ** 3), cran = floor(a / s.pas);
    if (cran !== s.cran) { s.cran = cran; s.tic = t; if (now - s.bruit > 55) { s.bruit = now; this.sfx('cran'); } }
    s.roue.style.transform = `rotate(${a.toFixed(2)}deg)`; s.aig.style.transform = `rotate(${(-24 * max(0, 1 - (t - s.tic) / 0.13) * (s.tic < 0 ? 0 : 1)).toFixed(1)}deg)`;
    s.lots.forEach((g, i) => { const b = ((i + 0.5) * s.pas + a) * PI / 180; g.setAttribute('transform', `translate(${(sin(b) * s.place).toFixed(2)} ${(-cos(b) * s.place).toFixed(2)})`); });
    const entre = rebond(borne(t / 0.32)); let ec = entre;
    if (t >= K.TOUR && !s.gagne) {
      s.gagne = true; s.boite.classList.add('gagne'); this.sfx('pris'); for (const e of s.corps.querySelectorAll('[data-i]')) e.classList.toggle('elu', +e.dataset.i === s.m.i);
      s.boite.append(h('div.ch-papiers', {}, Array.from({ length: 18 }, (_, i) => { const b = (i / 18) * 2 * PI, d = 52 + Math.random() * 26; return h('i', { style: `--x:${(cos(b) * d).toFixed(0)}cqw;--y:${(sin(b) * d).toFixed(0)}cqw;--t:${(Math.random() * 700 - 350).toFixed(0)}deg;background:${CONFETTIS[i % 5]}` }); })));
    }
    const v = t - K.TOUR; if (v > 0) { // le lot sort de sa part et vient au milieu en grandissant, puis file vers la tête du joueur
      const f = doux(borne((v - K.LIRE) / K.SORT)), g = rebond(borne(v / 0.34)), b = (s.but + (s.m.i + 0.5) * s.pas) * PI / 180, loin = (1 - g) * s.place * s.corps.offsetWidth / 200; let x = sin(b) * loin, y = -cos(b) * loin;
      if (f > 0) { s.boite.classList.add('sort'); s.de ??= s.boite.getBoundingClientRect(); const [X, Y] = this.tete(s.m.pid); x = (X - s.de.left - s.de.width / 2) * f; y = (Y - s.de.top - s.de.height / 2) * f; ec = 1 - f; }
      s.prix.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${((0.5 + 0.5 * g) * (1 - f * 0.75)).toFixed(3)})`; s.prix.style.opacity = f > 0.85 ? (1 - f) / 0.15 : 1;
      if (f >= 1) return this.vide();
    }
    s.corps.style.transform = `scale(${max(0, ec).toFixed(3)}) rotate(${((1 - entre) * -40).toFixed(1)}deg)`;
  }
}
