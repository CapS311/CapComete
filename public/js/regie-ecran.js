// Textes, portraits et rideau des scènes animées (regie.js). Tout est posé dans #regie, au-dessus du jeu, sans jamais bloquer la souris.
import { TEAM_COLORS, SPACES, PLACES } from '/shared/content.js';
import { TOUCHES } from './interface/commun.js';
import { creerTirage, imageMini } from './interface/tirage.js';

const VIOLET = '#7a5fd6', CLAIR = '#8d73e6', OR = '#ffce3a', TAU = Math.PI * 2;

export function creerEcran(h, face, image) {
  const rideau = h('canvas', { id: 'rideau', 'aria-hidden': 'true' }), base = h('div', { id: 'regie', role: 'status', 'aria-live': 'polite' }), aide = h('div', { id: 'passer' }); document.body.append(rideau, base, aide);
  const zones = {}, minuteurs = {}, x = rideau.getContext('2d'); let anim = null, garde = 0, cible = 1, nuees = null;
  // Une zone par sorte de texte ; elle sort en jouant sa classe « sort », puis disparaît.
  const montre = (zone, el) => { clearTimeout(minuteurs[zone]); zones[zone]?.remove(); zones[zone] = el; base.append(el); };
  const sort = (zone, ms = 420) => { const el = zones[zone]; if (!el || el.classList.contains('sort')) return; el.classList.add('sort'); minuteurs[zone] = setTimeout(() => { el.remove(); if (zones[zone] === el) zones[zone] = null; }, ms); };
  // Chaque lettre arrive à son tour ; le mot entier reste lu d'un coup par les lecteurs d'écran.
  const lettres = (texte, d = 0, pas = 0.035) => { let i = 0; const el = h('span.lettres', { 'aria-label': texte }); texte.split(' ').forEach((m, k) => { if (k) el.append(' '); el.append(h('span.mot', { 'aria-hidden': 'true' }, [...m].map((c) => h('i', { style: `animation-delay:${(d + i++ * pas).toFixed(3)}s` }, c)))); }); return el; };
  const manege = creerTirage(h, image);
  const portrait = (p, d, cls = '') => h(`span.gens${cls}`, { style: `animation-delay:${d.toFixed(3)}s` }, face(p), h('b', {}, p.name));

  // ---------- Rideau en étoile ----------
  const etoile = (r, cx, cy, tourne) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = tourne + (i * TAU) / 10 - Math.PI / 2, q = r * (i % 2 ? 0.56 : 1); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); };
  function peindre(k) { // k : ouverture, de 0 (fermé) à 1 (tout ouvert)
    const W = rideau.width, H = rideau.height, cx = W / 2, cy = H / 2, R = Math.hypot(W, H) * 1.05 * k; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.fillStyle = VIOLET; x.fillRect(0, 0, W, H);
    x.fillStyle = CLAIR; const pas = Math.max(46, W / 16); for (let j = 0; j * pas < H + pas; j++) for (let i = 0; i * pas < W + pas; i++) { x.beginPath(); x.arc((i + (j % 2) / 2) * pas, j * pas, pas * 0.17, 0, TAU); x.fill(); }
    if (k <= 0.002) return; x.lineJoin = 'round'; const gros = Math.min(W, H) * 0.09 * Math.min(1, k * 6); etoile(R, cx, cy, (1 - k) * 1.1); x.strokeStyle = OR; x.lineWidth = gros * 1.7; x.stroke(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = gros * 0.9; x.stroke(); x.fill(); x.globalCompositeOperation = 'source-over';
  }
  function jouer(de, a, secs) {
    anim?.stop(); clearTimeout(garde); cible = a; rideau.width = Math.round(innerWidth / 1.5); rideau.height = Math.round(innerHeight / 1.5); rideau.classList.add('la'); const t0 = performance.now(); let vivant = true; peindre(de);
    const image1 = () => { if (!vivant) return; const u = Math.min(1, (performance.now() - t0) / (secs * 1000)), k = a > de ? u ** 2.2 : 1 - (1 - u) ** 2.2; peindre(de + (a - de) * k); if (u < 1) requestAnimationFrame(image1); else { anim = null; if (a > 0) rideau.classList.remove('la'); } };
    anim = { stop() { vivant = false; } }; requestAnimationFrame(image1); if (a === 0) garde = setTimeout(() => jouer(0, 1, 0.5), 9000); // jamais coincé derrière le rideau
  }

  // Tuto de la map : bandeau du bas (pastille, titre, texte, avancée) et, s'il y en a, la légende des cases à droite.
  let arreter = null, peutArreter = () => false; const gras = (t) => t.split('**').map((x, i) => (i % 2 ? h('b', {}, x) : x));
  const pastille = (cle, lieu = false) => { if (cle === 'comete') return h('span.jeton.image', {}, image('comete')); const k = (lieu && PLACES[cle]) || SPACES[cle] || PLACES[cle]; return h(`span.jeton${k === SPACES[cle] || /^#(ffd23f|e8edf7|5fd38d|7fdcff|ffe2ae)/.test(k.color) ? '.clair' : ''}`, { c: k.color }, k.glyph); };

  return {
    quand(f, si) { arreter = f; peutArreter = si; },
    tuto({ signe, titre, texte, cases }, n, total) {
      montre('tuto', h('div.tuto', {}, peutArreter() ? h('button.btn.alt.small.stop-tuto', { onclick: (e) => { e.currentTarget.blur(); arreter?.(); } }, TOUCHES.retour('auto'), 'Arrêter le tuto') : null,
        cases ? h('div.cases-tuto', {}, cases.map(([k, l], i) => h('div', { style: `animation-delay:${(0.7 + i * 0.9).toFixed(2)}s` }, pastille(k), h('span', {}, h('b', {}, SPACES[k].name), l)))) : null,
        h('div.bande', {}, pastille(signe, !SPACES[signe]), h('div', {}, h('strong', {}, titre), h('p', {}, gras(texte))), h('div.fil', { 'aria-label': `Étape ${n + 1} sur ${total}` }, Array.from({ length: total }, (_, i) => h(`i${i < n ? '.vu' : i === n ? '.la' : ''}`))))));
    },
    // Panneau posé par une scène (pie.js), puis sa sortie.
    pose(zone, el) { montre(zone, el); }, retire(zone, ms) { sort(zone, ms); },
    // Mer de nuages qui descend devant l'image (voyage.js) : vrai, elle couvre tout ; faux, elle s'en va.
    nuages(oui) {
      if (oui) { nuees?.remove(); const rang = (cls) => h(`div.rang${cls}`, {}, Array.from({ length: 9 }, (_, i) => h('i', { style: `left:${i * 12.5 - 8}%;--t:${[24, 30, 21, 33, 25, 29, 22, 31, 26][i]}vmax;--y:${[2, -3, 4, -5, 1, -2, 5, -4, 0][i]}vmax` }))); nuees = h('div', { id: 'nuees', 'aria-hidden': 'true' }, h('div.plein'), rang('.haut'), ...[40, 74, 108, 142].map((y, i) => { const r = rang(i % 2 ? '.pair' : ''); r.style.top = `${y}vh`; return r; }), rang('.bas')); document.body.append(nuees); }
      else if (nuees) { const el = nuees; nuees = null; el.classList.add('part'); setTimeout(() => el.remove(), 900); }
    },
    get ferme() { return rideau.classList.contains('la'); },
    fermer(s) { jouer(1, 0, s); }, ouvrir(s, depuisFerme = false) { if (depuisFerme || rideau.classList.contains('la')) jouer(0, 1, s); },
    // Une scène qui s'arrête ne laisse rien derrière elle.
    finir(nom) { this.aide(null); document.body.classList.remove('titre-la', 'gagne-la'); for (const z of nom === 'fin' ? ['titre', 'gagnants'] : Object.keys(zones)) sort(z, 300); if (nom === 'annonce') { document.body.classList.remove('annonce'); if (cible === 0) this.ouvrir(0.5); } },
    passer(coupe) { if (coupe) { this.titreSort(); this.tirageSort(); this.aide(null); } },
    aide(texte, d = null) { const cle = `${texte ?? ''}/${d}`; if (aide.cle !== cle) { aide.cle = cle; if (texte) aide.replaceChildren(...(d ? [TOUCHES.action(d)] : []), texte); } aide.classList.toggle('la', !!texte); },

    titre(texte, sous, style = 'or', ms = 0) { document.body.classList.add('titre-la'); montre('titre', h(`div.titre-scene.${style}`, {}, h('strong', {}, lettres(texte, 0, style === 'tampon' ? 0 : 0.032)), sous ? h('em', {}, sous) : null)); if (ms) setTimeout(sort, ms, 'titre'); },
    titreSort() { sort('titre'); document.body.classList.remove('titre-la'); },
    tour({ p, moi, place, comets, coins, dernier }, c) {
      montre('tour', h('div.bandeau', { c }, h('div.ruban'), h('div.portrait', {}, face(p)), h('div.dit', {}, h('small', {}, moi ? 'À toi de jouer !' : 'C’est au tour de'), h('strong', {}, lettres(p.name, 0.35)), h('div.chiffres', {}, h('span', {}, `${place}${place === 1 ? 'er' : 'e'}`), h('span', {}, image('comete', 'ico', 'étoiles'), String(comets)), h('span', {}, h('i.coin'), String(coins)), dernier ? h('span', {}, 'Dernier tour') : null))));
    },
    tourSort() { sort('tour'); },
    // L’étoile gagnée file jusqu'à la carte du joueur, dont le compteur saute.
    versCarte([px, py], pid, n) {
      const carte = document.querySelector(`.card[data-pid="${pid}"]`), but = (carte?.querySelector('.stat') ?? carte)?.getBoundingClientRect(); if (!but) return;
      for (let i = 0; i < n; i++) { const el = image('comete', 'filante', ''); base.append(el); const dx = but.left + 14 - px, dy = but.top + 12 - py; const a = el.animate([{ transform: `translate(${px}px,${py}px) scale(1.5)` }, { transform: `translate(${px + dx * 0.45}px,${py + dy * 0.45 - 90}px) scale(1.9) rotate(200deg)`, offset: 0.5 }, { transform: `translate(${px + dx}px,${py + dy}px) scale(.5) rotate(360deg)` }], { duration: 620, delay: i * 160, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'both' }); a.onfinish = () => { el.remove(); carte.animate([{ scale: 1 }, { scale: 1.16 }, { scale: 0.97 }, { scale: 1 }], { duration: 420 }); }; }
    },
    // Manège des mini-jeux : il tourne « secs » secondes et s'arrête sur « id ».
    tirage(t, id, secs, sfx) { montre('tirage', manege.lancer(t, id, secs, sfx)); },
    tirageSort() { sort('tirage', 380); },
    carte({ id, nom, genre, cri, gens, equipes, duel }, vue = false) {
      const total = Math.min(0.09, 0.7 / gens.length), rang = (l, d) => h('div.troupe', {}, l.map((p, i) => portrait(p, d + i * total))); let bas;
      if (equipes) bas = h('div.camps', {}, [0, 1].flatMap((t) => [t ? h('div.contre', {}, 'VS') : null, h('div.camp', { c: TEAM_COLORS[t] }, rang(gens.filter((p) => equipes[p.pid] === t), 0.55))])); else if (duel) bas = h('div.camps.duel', {}, rang([gens[0]], 0.55), h('div.contre', {}, 'VS'), rang([gens[1]], 0.7)); else bas = rang(gens, 0.55);
      montre('carte', h('div.carte-jeu', {}, h('div.soleil'), h('div.pile', {}, h('div.genre', {}, genre ?? cri), vue ? h('div.vue-jeu', {}, imageMini(h, id)) : null, h('h1', {}, lettres(nom, 0.12)), bas)));
    },
    carteSort() { sort('carte', 300); document.body.classList.remove('annonce'); },
    entree({ gens, equipes }) {
      document.body.classList.add('titre-la');
      const pas = Math.min(0.24, 1.5 / gens.length), tous = gens.map((p, i) => [p, portrait(p, 0.4 + i * pas)]);
      montre('entree', h('div.entree', {}, h('div.barre.haut'), h('div.barre.bas'), equipes ? h('div.camps', {}, [0, 1].flatMap((t) => [t ? h('div.contre', {}, 'VS') : null, h('div.camp', { c: TEAM_COLORS[t] }, h('div.troupe', {}, tous.filter(([p]) => equipes[p.pid] === t).map((q) => q[1])))])) : h('div.troupe', {}, tous.map((q) => q[1]))));
    },
    entreeSort() { sort('entree', 450); document.body.classList.remove('titre-la'); },
    compte(n) { montre('compte', h(`div.compte${n ? '' : '.go'}`, {}, h('i'), h('strong', {}, n ? String(n) : 'Go !'))); clearTimeout(minuteurs.compteFin); minuteurs.compteFin = setTimeout(sort, 720, 'compte', 200); },
    gagnants({ gens, egalite, equipes, phrase }) {
      sort('titre', 200); document.body.classList.add('titre-la', 'gagne-la'); const c = equipes && !egalite ? TEAM_COLORS[equipes[gens[0]?.pid]] : OR;
      montre('gagnants', h('div.gagnants', { c }, h('div.soleil'), gens.length && gens.length <= 5 ? h('div.troupe', {}, gens.map((p, i) => portrait(p, 0.08 + i * 0.1, '.grand'))) : null, h('strong', {}, lettres(phrase, 0.15, 0.028))));
    },
    gagnantsSort() { sort('gagnants', 350); document.body.classList.remove('titre-la', 'gagne-la'); },
  };
}
