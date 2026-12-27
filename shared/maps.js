// Plateaux de Cap Comète. Pour ajouter une map : copier un bloc, changer id, tracé et types.
// types : la case où l'on s'arrête (légende SPACES dans content.js). Les espaces sont ignorés.
// places : lieux qui agissent au passage, par numéro de case du chemin (légende PLACES).
// "tide" : chemin submergé deux tours sur quatre. "door" : chemin fermé, à ouvrir avec une clé.
// "main" est la boucle principale ; les autres chemins partent de main[from] et rejoignent main[to], ou [chemin, case] pour un autre chemin.
// "cases" remplace "pts" quand les cases sont placées une par une dans le décor : numéros dans POINTS (shared/shibuya.js).
import { POINTS, AZIMUTS } from './shibuya.js';
import * as ROQUETTES from './roquettes.js';

const suite = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const MAPS = [
  {
    id: 'emeraude', name: 'Lagon Émeraude', desc: 'La marée noie le sentier du lagon deux tours sur quatre. Gare aux geysers.',
    event: 'geyser', eventDesc: 'Un geyser t’envoie sur une case bleue au hasard.', tide: 'pont', shop: 'plage',
    theme: { sky: ['#4fb4e8', '#d9f5ee'], sea: '#1fa7b5', sand: '#f3dca0', ground: '#6cc04f', high: '#3f8f4b', plant: 'palm', sun: '#fff1cf' },
    hills: [{ x: -4, z: -3, r: 6, h: 5 }, { x: 27, z: -16, r: 7, h: 6 }],
    paths: [
      { id: 'main', label: 'Chemin de plage', n: 42, types: 'BBRBCBIBEB CBVBRKBXBC EBGBRBCIBE BKBBRCBVEB RB', places: { 0: 'T', 6: 'S', 14: 'W', 20: 'O', 28: 'S' },
        pts: [[0, 20], [-15, 18], [-24, 8], [-22, -8], [-12, -17], [2, -14], [13, -20], [25, -10], [22, 4], [14, 9], [12, 18]] },
      { id: 'pont', label: 'Sentier du lagon', from: 9, to: 33, n: 8, types: 'BCEBXIBG', pts: [[-12, 5], [2, 5], [12, 1]] },
    ],
  },
  {
    id: 'braise', name: 'Cratère Braise', desc: 'La pression du volcan monte à chaque tour : plus l’éruption tarde, plus elle coûte cher.',
    event: 'eruption', eventDesc: 'Le volcan fait perdre des pièces à tout le monde, d’autant plus qu’il a attendu.', shop: 'forge',
    theme: { sky: ['#5a2a52', '#ff9e5e'], sea: '#e2491f', sand: '#6b4a4a', ground: '#8a5a52', high: '#3d2b35', plant: 'crystal', sun: '#ffd0a0', lava: true },
    hills: [{ x: 0, z: 0, r: 11, h: 13, crater: true }, { x: -27, z: 20, r: 6, h: 6 }],
    paths: [
      { id: 'main', label: 'Tour du volcan', n: 40, types: 'BBRBIBEBCB GBKBRBBCXB VBERBBCBIB RGBCKBEBRB', places: { 0: 'T', 4: 'S', 13: 'W', 20: 'O', 29: 'S' },
        pts: [[0, 21], [-14, 17], [-22, 4], [-17, -12], [-4, -20], [12, -17], [23, -5], [19, 11]] },
      { id: 'corniche', label: 'Corniche verrouillée', from: 6, to: 16, n: 7, door: true, types: 'CIBXCBI', pts: [[-30, 5], [-31, -12], [-20, -22]] },
      { id: 'coulee', label: 'Coulée froide', from: 25, to: 35, n: 6, types: 'BVERBC', pts: [[31, -8], [32, 6], [26, 16]] },
    ],
  },
  {
    id: 'givre', name: 'Banquise Boréale', desc: 'Le verglas fait glisser cinq cases plus loin. Une échoppe secrète vend des objets rares.',
    event: 'glissade', eventDesc: 'Le verglas te fait glisser de 5 cases.', shop: 'igloo',
    theme: { sky: ['#1c2c68', '#86d9d6'], sea: '#2b6fa8', sand: '#cfe6f2', ground: '#f1f8fc', high: '#a9cfe8', plant: 'pine', sun: '#e4efff' },
    hills: [{ x: 10, z: 1, r: 6, h: 7 }, { x: -25, z: -16, r: 7, h: 8 }],
    paths: [
      { id: 'main', label: 'Piste du phare', n: 42, types: 'BBCBRBIBEB CBBKBRBVBC EBXBGBRCBI BEBKRBCRBV GB', places: { 0: 'T', 4: 'S', 15: 'W', 20: 'F', 27: 'O', 34: 'S' },
        pts: [[2, 20], [-12, 21], [-23, 12], [-16, 1], [-15, -10], [-5, -20], [9, -16], [22, -18], [27, -4], [21, 8], [15, 18]] },
      { id: 'grotte', label: 'Grotte bleue', from: 12, to: 38, n: 7, door: true, types: 'CIBXBEC', pts: [[-6, 2], [0, 10], [8, 12]] },
    ],
  },
  {
    id: 'lampions', name: 'Fête des Lampions', desc: 'Le grand manège échange la place de deux joueurs.',
    event: 'manege', eventDesc: 'Le grand manège échange ta place avec celle d’un autre joueur.', shop: 'fete',
    theme: { sky: ['#1a1748', '#c65b8e'], sea: '#33337e', sand: '#caa27a', ground: '#5a9a6e', high: '#7a5aa8', plant: 'lantern', sun: '#ffd9ea' },
    hills: [{ x: 0, z: -9, r: 4.5, h: 4 }, { x: 0, z: 9, r: 4.5, h: 4 }],
    paths: [
      { id: 'main', label: 'Grande allée', n: 42, types: 'BBIBRBCBEB BBVBCGBRBX BCKBEBIBRB CBBEBGBCBK RB', places: { 0: 'T', 6: 'S', 14: 'W', 21: 'O', 29: 'S' },
        pts: [[0, 21], [-14, 20], [-22, 9], [-19, 0], [-22, -10], [-13, -20], [0, -19], [13, -20], [22, -10], [19, 0], [22, 10], [14, 20]] },
      { id: 'pont', label: 'Pont des lampions', from: 11, to: 32, n: 9, types: 'BCEBVRBXB', pts: [[-9, 0], [0, 0], [9, 0]] },
      { id: 'ruelle', label: 'Ruelle des artisans', from: 3, to: 10, n: 6, door: true, types: 'CIECBI', pts: [[-22, 22], [-30, 14], [-28, 3]] },
    ],
  },
  {
    // Brumebourg, 107 cases et 10 zones. « scene » : décor dédié. « levels » : hauteur des cases. « labels » : nom affiché aux croisements, à partir d'une case.
    // « stars » : cases où l’étoile peut tomber. « event: zones » : l'événement dépend du chemin (room.js, mapEvent).
    // from et to : [chemin, case]. L'équilibre a été mesuré par simulation : si une case change, le remesurer.
    id: 'brumebourg', scene: 'brume', name: 'Brumebourg', desc: 'Dix quartiers autour d’un étang : le moulin remplit son sac, le puits exauce des vœux, et l’astronome vend ses étoiles.',
    event: 'zones', eventDesc: 'Étang : un feu follet t’emporte. Bois : l’arbre fesses te pète dessus, tu recules de 5 cases. Quai : pêche de 4 à 12 pièces. Près du village et du phare : la cloche fait changer l’étoile de place.', shop: 'brume', lapMin: 25,
    theme: { sky: ['#1b1f52', '#8a6fb8'], sea: '#1d2a52', sand: '#7d6f86', ground: '#38505a', high: '#2b3a55', plant: 'pine', sun: '#ffe2b0' },
    hills: [],
    // Place du départ, hors du tracé : tout le monde y apparaît, puis passe sous l'arche (via) et rejoint le chemin. On n'y revient jamais en marchant.
    accueil: { x: -48.5, z: -16.8, y: 0.3, r: 3.3, vers: ['bois', 1], via: [[-44.9, -20.4, 0.2], [-41.9, -21, 0.08]] },
    paths: [
      { id: 'main', label: 'Place du phare', labels: { 5: 'Rue de la boutique', 10: 'Montée du village', 15: 'Village', 22: 'Manoir', 31: 'Descente du manoir', 33: 'Boutique de l’est', 40: 'Retour au phare' }, n: 44,
        types: 'BBCBB RBIBB RCEBB RBVBI CBKBC BBXBC BRBBB GBCBB EKRB', places: { 0: 'T', 6: 'S', 33: 'S' }, stars: [8, 18, 25],
        levels: { 23: 1.3, 24: 2.6, 25: 2.6, 26: 2.6, 27: 2.6, 28: 2.6, 29: 2.6, 30: 2.6, 31: 2.6, 32: 1.3 },
        pts: [[2, 22], [-10, 21], [-21, 17], [-29, 8], [-30, -4], [-23, -13], [-12, -14], [-5, -8], [4, -9], [11, -16], [22, -17], [30, -10], [31, -1], [27, 8], [17, 9], [12, 17]] },
      { id: 'pont', label: 'Pont de l’étang', labels: { 4: 'Pont, péage du Baron', 6: 'Sortie du pont' }, from: ['main', 9], to: ['main', 38], n: 8, types: 'BCEBBIRB', places: { 4: 'W' }, stars: [3], levels: { 1: 0.35, 2: 0.7, 3: 0.85, 4: 0.7, 5: 0.35 }, pts: [[-16, 6], [-6, 4], [5, 3]] },
      { id: 'nord', label: 'Passerelle de l’étang', from: ['main', 21], to: ['pont', 3], n: 2, types: 'RB', levels: { 0: 0, 1: 0.6 }, pts: [] },
      { id: 'sud', label: 'Puits aux vœux', from: ['pont', 3], to: ['main', 0], n: 3, types: 'CBI', places: { 1: 'P' }, levels: { 0: 0.55 }, pts: [[-5, 13]] },
      { id: 'cimetiere', label: 'Cimetière', from: ['main', 4], to: ['main', 12], n: 8, types: 'IRBXBBGC', places: { 4: 'O' }, stars: [5], pts: [[-20, 25], [-32, 23], [-39, 12], [-37, 2]] },
      { id: 'bois', label: 'Bois aux lucioles', from: ['main', 14], to: ['main', 21], n: 10, types: 'CBIBERCVBI', stars: [3], pts: [[-35, -14], [-39, -23], [-34, -32], [-24, -37], [-12, -36], [-4, -30], [-4, -19]] },
      { id: 'ruelle', label: 'Ruelle secrète', from: ['main', 17], to: ['bois', 6], n: 3, door: true, types: 'ICC', places: { 1: 'F' }, pts: [] },
      { id: 'potager', label: 'Potager', from: ['pont', 5], to: ['main', 32], n: 5, types: 'BRCBB', stars: [3], levels: { 4: 0.45 }, pts: [[12, -1.5], [21, -1.5]] },
      { id: 'moulin', label: 'Moulin', from: ['main', 32], to: ['main', 36], n: 10, types: 'BCBIVBRXBB', places: { 2: 'M' }, stars: [5], levels: { 0: 0.9, 1: 0.9, 2: 0.9, 3: 0.9, 4: 0.9, 5: 0.9, 6: 0.45 }, pts: [[39, -7], [47, -4], [51, 4], [48, 13], [39, 17]] },
      { id: 'colline', label: 'Colline aux étoiles', from: ['main', 30], to: ['moulin', 1], n: 5, types: 'CRBIB', places: { 2: 'H' }, levels: { 0: 3.5, 1: 4.7, 2: 5.6, 3: 4.4, 4: 2.6 }, pts: [[35, -17], [43, -21], [50, -15]] },
      { id: 'quai', label: 'Quai des brumes', from: ['main', 39], to: ['main', 3], n: 9, types: 'IBCBERBVB', places: { 6: 'N' }, stars: [3], pts: [[22, 16], [25, 25], [18, 33], [8, 36], [-2, 34], [-8, 28]] },
    ],
  },
  {
    id: 'shibuya', scene: 'shibuya', name: 'Shibuya', desc: 'Le grand carrefour de Tokyo, de nuit. Un plateau géant plein de détours, à choisir de préférence pour 20 tours ou plus.',
    event: 'geyser', eventTitle: 'Dernier métro !', eventSub: 'est emporté par la foule…', eventDesc: 'La foule du dernier métro t’emporte sur une case bleue au hasard.', shop: 'konbini',
    theme: { sky: ['#0b0b2e', '#b8708c'], sea: '#2a1a3e', sand: '#8a7a92', ground: '#5a4a68', high: '#3a2a55', plant: 'lantern', sun: '#ffc19c' },
    hills: [],
    paths: [
      { id: 'main', label: 'Grande avenue', cases: [53, 54, ...suite(0, 52)], types: 'BBIBRBCBEB BCBRVBGBBI BCKBRBEBXB RBCBIBVBRB EBKBCBBRBE BGBCB', places: { 0: 'T', 8: 'S', 18: 'W', 29: 'O', 37: 'S' } },
      { id: 'carrefour', label: 'Grand carrefour', from: 2, to: null, cases: suite(55, 58), types: 'BCBE' },
      { id: 'marche', label: 'Rue du marché', from: ['carrefour', 3], to: 31, cases: suite(59, 65), types: 'BIBRBBC' },
      { id: 'neons', label: 'Rue des néons', from: ['carrefour', 3], to: 25, cases: suite(66, 71), types: 'BXBRBC' },
      { id: 'colline', label: 'Montée de la colline', from: ['carrefour', 3], to: 12, cases: suite(72, 77), types: 'BCBVBI' },
      { id: 'ouest', label: 'Boulevard ouest', from: 43, to: ['carrefour', 3], cases: suite(78, 86), types: 'BCBEBRBIG' },
      { id: 'sud', label: 'Boulevard sud', from: 46, to: ['carrefour', 1], cases: suite(87, 95), types: 'BBIBRBCBX', places: { 4: 'S' } },
      { id: 'terrasse', label: 'Escaliers de la terrasse', from: ['marche', 4], to: 40, cases: suite(96, 100), types: 'BCBEB' },
      { id: 'ruelle', label: 'Ruelle fermée', from: ['neons', 2], to: 21, door: true, cases: suite(101, 106), types: 'CIBXCI' },
    ],
  },
  {
    // Vrai village (Haute-Garonne), sculpté dans Blender. Chemins, virages et types : shared/roquettes.js, fabriqué par blender/roquettes/plateau.mjs.
    id: 'roquettes', scene: 'roquettes', name: 'Roquettes', desc: 'Le vrai village de Roquettes, de l’église au stade. Un très long tour, avec cinq raccourcis.',
    event: 'geyser', eventTitle: 'Vent d’autan !', eventSub: 'est emporté par le vent…', eventDesc: 'Le vent d’autan t’emporte sur une case bleue au hasard.', shop: 'village',
    theme: { sky: ['#4f93d8', '#d9e9f2'], sea: '#7fa3b8', sand: '#cfc3a8', ground: '#7d9a58', high: '#5f7d45', plant: 'pine', sun: '#fff5e2' },
    hills: [], lieux: ROQUETTES,
    paths: ROQUETTES.CHEMINS.map((c) => ({ ...c, places: { main: { 0: 'T', 10: 'S', 22: 'W', 34: 'S', 47: 'O', 60: 'S' } }[c.id] })),
  },
];
// Durée d'un pas d'une case à l'autre, en ms. Sans trajet détaillé : 400 ms. Sinon la marche garde la vitesse des autres plateaux (5,3 en 0,36 s), plus vite quand il reste beaucoup de cases.
export const VITESSE = 14.7 * 0.8 / 0.40625; // suit l'échelle de Roquettes : mêmes durées de déplacement qu'avant l'agrandissement
export function dureePas(board, de, vers, reste = 0) { const t = board.nodes[de].trajets?.[vers]; if (!t) return 400; let l = 0; for (let i = 1; i < t.length; i++) l += Math.hypot(t[i][0] - t[i - 1][0], t[i][2] - t[i - 1][2]); return Math.max(400, Math.round((l / (VITESSE * (reste >= 10 ? 1.7 : 1))) * 1000)); }
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

function sample(pts, closed, n) {
  const L = pts.length, segs = closed ? L : L - 1, poly = [];
  const at = (i) => (closed ? pts[(i + L) % L] : pts[Math.max(0, Math.min(L - 1, i))]);
  for (let s = 0; s < segs; s++) for (let k = 0; k < 24; k++) {
    const t = k / 24;
    poly.push([0, 1].map((c) => cr(at(s - 1)[c], at(s)[c], at(s + 1)[c], at(s + 2)[c], t)));
  }
  poly.push(closed ? pts[0] : pts[L - 1]);
  const len = [0];
  for (let i = 1; i < poly.length; i++) len.push(len[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
  const total = len[len.length - 1], out = [];
  for (let k = 0; k < n; k++) {
    const d = closed ? (total * k) / n : (total * (k + 1)) / (n + 1);
    let i = 1;
    while (i < len.length - 1 && len[i] < d) i++;
    const t = (d - len[i - 1]) / (len[i] - len[i - 1] || 1);
    out.push([poly[i - 1][0] + (poly[i][0] - poly[i - 1][0]) * t, poly[i - 1][1] + (poly[i][1] - poly[i - 1][1]) * t]);
  }
  return out;
}

export function buildMap(id) {
  const map = MAPS.find((m) => m.id === id) || MAPS[0];
  const nodes = [], start = {}, liens = [], at = (l, r = typeof l === 'string' ? l.split(':').map((v, i) => (i ? +v : v)) : l) => (Array.isArray(r) ? start[r[0]] + r[1] : r), { POINTS: PTS, AZIMUTS: AZ, TRAJETS } = map.lieux ?? { POINTS, AZIMUTS }; // un chemin peut en viser un autre décrit plus bas : les liens sont posés à la fin
  for (const raw of map.paths) {
    const path = { ...raw, types: raw.types.replace(/ /g, ''), n: raw.n ?? raw.cases.length };
    if (path.types.length !== path.n) throw new Error(`${map.id}/${path.id}: ${path.types.length} types pour ${path.n} cases`);
    const main = path.from === undefined, from = at(path.from), to = at(path.to);
    const base = nodes.length;
    start[path.id] = base;
    const pts = path.cases ? null : main ? path.pts : [[nodes[from].x, nodes[from].z], ...path.pts, [nodes[to].x, nodes[to].z]];
    const places = path.cases ? path.cases.map((k) => ({ x: PTS[k][0], y: PTS[k][1], z: PTS[k][2], pente: PTS[k].length > 3 ? PTS[k].slice(3) : [0, 0], azimut: AZ[k], point: k })) : sample(pts, main, path.n).map(([x, z], i) => ({ x, z, y: path.levels?.[i] ?? 0 }));
    let label = path.label;
    places.forEach((lieu, i) => {
      const last = i === path.n - 1; label = path.labels?.[i] ?? label;
      nodes.push({ id: base + i, ...lieu, type: path.types[i], path: path.id, label, door: !!path.door, place: path.places?.[i] ?? null, star: !!path.stars?.includes(i), next: last ? [] : [base + i + 1] });
    });
    liens.push([path, base, main]);
  }
  for (const [path, base, main] of liens) {
    if (main) nodes[base + path.n - 1].next.unshift(base); else { nodes[at(path.from)].next.push(base); if (path.to !== null) nodes[base + path.n - 1].next.unshift(at(path.to)); }
  }
  // La place du départ est la dernière case (type D) : les numéros des autres ne changent pas. depart : où commence la partie.
  const a = map.accueil, depart = a ? nodes.length : 0; if (a) nodes.push({ id: depart, x: a.x, z: a.z, type: 'D', path: 'depart', label: 'Place du départ', door: false, place: null, star: false, y: a.y, r: a.r, via: a.via, next: [at(a.vers)] });
  if (TRAJETS) for (const n of nodes) { n.trajets = {}; for (const k of n.next) { const t = TRAJETS[`${n.point}-${nodes[k].point}`]; if (!t) throw new Error(`${map.id} : pas de trajet de ${n.id} à ${k}`); n.trajets[k] = t; } }
  return { ...map, nodes, start, depart, hasStars: nodes.some((n) => n.star), hasDoor: map.paths.some((p) => p.door) };
}
