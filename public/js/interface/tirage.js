// Tirage du mini-jeu à la fin d'un tour : un manège de cartes tourne, ralentit et s'arrête sur le choix du serveur.
// L'image d'un mini-jeu est public/mini/<id>.webp ; sans image, sa carte garde un fond de couleur.
import { MINIS, FORMATS, miniType } from '/shared/content.js';
import { ecrire, pluriel, rejouer } from './commun.js';

const TEINTES = { tous: '#7a5fd6', seul: '#e8542f', equipes: '#1c9dbd', pieces: '#d98a00', duel: '#d8344a' };
const genre = (id) => (MINIS[id].format === 'duel' ? 'duel' : miniType(id));
export const imageMini = (h, id) => h('img', { src: `/mini/${id}.webp`, alt: '', draggable: false, onerror: (e) => e.currentTarget.remove() });

export function creerTirage(h, image) {
  const pret = new Map(), charger = () => { for (const id of Object.keys(MINIS)) if (MINIS[id].format !== 'objet') { const i = new Image(); i.src = `/mini/${id}.webp`; pret.set(id, i); } };
  setTimeout(charger, 4000); // images prêtes bien avant le premier tirage

  const carte = (id, a) => h('div.carte-tirage', { c: TEINTES[genre(id)], style: `--c:${TEINTES[genre(id)]};--a:${a}deg` }, h('div.photo', {}, imageMini(h, id), h('small', {}, FORMATS[genre(id)])), h('b', {}, MINIS[id].name));
  // Position du manège (0 à 1) : élan, long ralenti, puis un petit rebond dans le dernier cran.
  const course = (u) => 1 - (1 - u) ** 3.1;

  function lancer({ ids, neufs }, id, secs, sfx) {
    let liste = [...ids]; while (liste.length < 10) liste = [...liste, ...ids]; // assez de cartes pour faire le tour
    const n = liste.length, pas = 360 / n, but = liste.indexOf(id), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, crans = n * (calme ? 0 : 3) + but, cartes = liste.map((x, i) => carte(x, i * pas));
    const roue = h('div.roue', {}, cartes), comete = h('div.repere', {}, image('comete', 'pic', '')), compte = h('span');
    ecrire(compte, neufs > 0 ? `${pluriel(neufs, 'mini-jeu').replace('jeus', 'jeux')} encore jamais ${neufs > 1 ? 'joués' : 'joué'}` : 'Tous les mini-jeux sont passés : on rejoue les plus anciens');
    const ampoules = (k) => h('div.ampoules', {}, Array.from({ length: k }, (_, i) => h('i', { style: `animation-delay:${(i % 2) * 0.35}s` })));
    const el = h('div.tirage', { style: `--n:${n}` }, h('div.soleil'), h('div.manege', {}, h('div.fond', {}, h('i'), h('i')), h('div.toit', {}, h('div.festons', {}, Array.from({ length: 11 }, () => h('i'))), ampoules(16)), h('div.scene-roue', {}, roue), h('div.cadre'), h('div.socle', {}, ampoules(16), h('div.compte-neufs', {}, compte)), comete));
    const t0 = performance.now(); let vu = -1, fini = false;
    const tourne = () => {
      if (!el.isConnected && performance.now() - t0 > 200) return;
      const t = (performance.now() - t0) / 1000 - 0.45, u = Math.max(0, Math.min(1, t / (secs - 0.45))), x = crans * course(u), k = Math.round(x);
      roue.style.setProperty('--r', `${(-x * pas).toFixed(3)}deg`);
      if (k !== vu) { if (vu >= 0) { sfx('cran'); rejouer(comete, 'tape'); } cartes[vu % n]?.classList.remove('devant'); cartes[k % n].classList.add('devant'); vu = k; }
      if (u < 1) return requestAnimationFrame(tourne);
      if (!fini) { fini = true; elire(); }
    };
    function elire() {
      sfx('elu'); el.classList.add('fini'); cartes[but].classList.add('elu');
      el.append(h('div.papiers', {}, Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * Math.PI * 2 + Math.random() * 0.3, d = 26 + Math.random() * 34; return h('i', { style: `--x:${(Math.cos(a) * d * 1.25).toFixed(1)}vmin;--y:${(Math.sin(a) * d - 8).toFixed(1)}vmin;--t:${Math.round(Math.random() * 900 - 450)}deg;background:${['#ff5a5f', '#ffce3a', '#35c46a', '#2f8fff', '#ff8a2b', '#ff7fc4', '#fffaf0'][i % 7]};animation-duration:${(0.8 + Math.random() * 0.5).toFixed(2)}s` }); })));
    }
    requestAnimationFrame(tourne); return el;
  }
  return { lancer };
}
