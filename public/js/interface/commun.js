// Petites pièces communes à tout l'affichage : touches de clavier, icônes au trait, nombres qui défilent, textes mis à jour sans rien redessiner.
import { ITEMS, COLORS } from '/shared/content.js';
import { appareil, famille, surAppareil } from '../input.js';

export function h(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split('.'), el = document.createElement(name || 'div'); el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'c') el.style.setProperty('--c', v); else if (k === 'style') el.style.cssText = v;
    else if (k in el && k !== 'list') el[k] = v; else el.setAttribute(k, v);
  }
  el.append(...kids.flat(2).filter((x) => x !== null && x !== undefined && x !== false)); return el;
}
export const ecrire = (el, texte) => { const t = String(texte ?? ''); if (el.textContent !== t) el.textContent = t; };
export const montrer = (el, oui) => { if (el.hidden === !!oui) el.hidden = !oui; };
export const rang = (n) => `${n}${n === 1 ? 'er' : 'e'}`;
export const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
export const nomObjet = (i) => ITEMS[i]?.name ?? 'Petit Tonnerre';
export const medaille = (n) => h(`span.medaille.num.m${Math.min(n, 4)}`, {}, String(n));
export const couleur = (p) => COLORS[p?.color ?? 0];

// Relance une animation CSS sur un élément déjà affiché.
export function rejouer(el, classe) { el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe); }
// Un nombre qui défile jusqu'à sa nouvelle valeur, en vert s'il monte, en rouge s'il descend.
export function compter(el, v) {
  if (el.but === v) return; const de = el.but; el.but = v; if (de === undefined) { ecrire(el, v); return; }
  rejouer(el, v > de ? 'monte' : 'descend'); if (v > de) el.classList.remove('descend'); else el.classList.remove('monte');
  const t0 = performance.now(), duree = Math.min(900, 260 + Math.abs(v - de) * 45);
  const pas = () => { if (el.but !== v) return; const u = Math.min(1, (performance.now() - t0) / duree); ecrire(el, Math.round(de + (v - de) * (1 - (1 - u) ** 2))); if (u < 1) requestAnimationFrame(pas); };
  requestAnimationFrame(pas);
}

// Plein écran. Le navigateur garde Échap pour en sortir ; quand il l'accepte (Chrome, Edge), la touche est rendue au jeu et il faut la tenir pour sortir.
export const enPlein = () => !!document.fullscreenElement;
export async function basculerPlein() {
  basculerPlein.voulu = enPlein();
  try { if (enPlein()) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen?.(); await navigator.keyboard?.lock?.(['Escape']); } } catch { basculerPlein.voulu = false; }
}

const TRAITS = {
  menu: 'M4 6.500h16M4 12h16M4 17.500h16',
  carte: 'M9 4 3 6.500v13.500l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20',
  regles: 'M9 9.200a3 3 0 1 1 4.300 2.700c-.9.500-1.300 1-1.300 2.100M12 17.600v.1',
  son: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11',
  muet: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5',
  plein: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  reduire: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
  valide: 'M5 12.500l4.500 4.500L19 7.500', corbeille: 'M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10.200 11v5.500M13.800 11v5.500',
  casier: 'M6 3h12v18H6zM12 3v18M9 11v3M15 11v3M8 6.500h2M14 6.500h2', retour: 'M14 5 7 12l7 7', manette: 'M7 8h10a5 5 0 0 1 4.800 6.500c-.6 2.300-3.200 2.700-4.500.8L16.500 14h-9l-.8 1.300c-1.300 1.900-3.900 1.500-4.500-.8A5 5 0 0 1 7 8zM7.500 10v2.500M6.200 11.200h2.600M16 11.200h.1',
  emote: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M8 14a4.500 4.500 0 0 0 8 0M9 9.300v.1M15 9.300v.1',
  saluer: 'M8 13V6.500a1.500 1.500 0 0 1 3 0V11M11 10.500v-6a1.500 1.500 0 0 1 3 0v6M14 11V6a1.500 1.500 0 0 1 3 0v8.500a6 6 0 0 1-6 6c-2.500 0-4-1.200-5.200-3.200l-2.200-3.700a1.500 1.500 0 0 1 2.500-1.600L8 14M19.500 3.500a5 5 0 0 1 2 3.500M4.500 3.500a5 5 0 0 0-2 3.500',
  moquer: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M7 10.500 8.700 8.800l1.700 1.700M13.600 10.500l1.700-1.700 1.700 1.700M7.500 13.500h9a4.500 4.500 0 0 1-9 0z',
  bouder: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M8.500 16.500a4.500 4.500 0 0 1 7 0M7.300 8.300l3 1.500M16.700 8.300l-3 1.500M9.200 11.800v.1M14.800 11.800v.1',
  salto: 'M4.500 15a8 8 0 1 1 3.500 4M4 10.500l.5 4.500 4.300-1.200M12 9.500v.1M12 12l-2 2.500h4', breakdance: 'M12 17.500a2 2 0 1 0 0 4a2 2 0 1 0 0-4M12 17v-6M12 11 6 8 4 3.500M12 11l6-1.500L20.500 5M5 19.500l5-3.500M19 19.500 14 16',
  hiphop: 'M5 9.500a7 6 0 0 1 14 0v2H5zM5 11.500H2.500M9 15v.1M15 15v.1M9 18.500a4 4 0 0 0 6 0', basses: 'M6 3h12v18H6zM12 11a3.500 3.500 0 1 0 0 7a3.500 3.500 0 1 0 0-7M12 14.500v.1M12 6a1 1 0 1 0 0 2a1 1 0 1 0 0-2', eclair: 'M13 2.500 5 13.500h6L10 21.500l9-12h-6.500z',
  galop: 'M6 20V9a6 6 0 0 1 12 0v11h-3.500V9.500a2.500 2.500 0 0 0-5 0V20zM8 13v.1M16 13v.1M8 17v.1M16 17v.1', pop: 'M12 20C5 15.500 3 12 3 8.800A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.800C21 12 19 15.500 12 20z',
  secoue: 'M9 4h6v16H9zM5.500 7v10M2.500 9.500v5M18.500 7v10M21.500 9.500v5', groove: 'M9 17.500V5l10-2v12.500M6.500 15a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 2.500-2.500M16.500 13a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 2.500-2.500', frime: 'M2.500 9h19M3.500 9c0 5 1.500 7 4 7s3.500-2 4-5h1c.5 3 1.500 5 4 5s4-2 4-7',
  oui: 'M5 12.500 10 17.500 19 7.500', plus: 'M12 5v14M5 12h14', lien: 'M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1-1',
};
// Un bonhomme qui marche, pour chaque démarche : inclinaison du corps, tête, pieds, puis coude et main de chaque bras.
const bonhomme = ([a, tete, g, d, ...bras]) => { const x = 11 + Math.sin(a) * 7, y = 14.5 - Math.cos(a) * 7, tx = x + Math.sin(a + tete) * 3.2, ty = y - Math.cos(a + tete) * 3.2; return `M${tx} ${ty - 2.1}a2.1 2.1 0 1 0 0 4.200a2.1 2.1 0 1 0 0-4.200M11 14.500L${x} ${y}M${g}L11 14.500 ${d}${bras.map((b) => `M${x} ${y + 0.8}L${b}`).join('')}`; };
const MARCHES = {
  normale: [0.04, 0, '7.500 21.500', '14.500 21.500', '8 12 7.500 14.500', '14.500 11.500 16.500 13'], vraie: [0.1, 0, '6 20.500 8.500 18', '15.500 21.500', '8 11.500 6.500 14', '15 11.500 17.500 11'], frime: [-0.15, -0.1, '6.500 21.500', '16 21 14.500 17.500', '6 10.500 9 13', '14 11 17.500 8.500'],
  patron: [-0.1, 0, '5.500 21.500', '17 21.500', '5.500 10.500 5 14.500', '15.500 10.500 17 14.500'], cabri: [0.1, 0, '6 18.500 8 16.500', '16 18 15 15.500', '7 7 5.500 4.500', '15.500 9 18.500 7'], espion: [0.55, -0.4, '6 21.500 7 17.500', '15 21.500 15 17', '14 12.500 17.500 9.500', '16 12 19.500 11'],
  defile: [-0.06, 0, '12.500 21.500', '10.500 21.500', '6.500 10 9.500 13.500', '15 11.500 16 15'], lundi: [0.5, 0.75, '8 21.500', '14.500 21.500', '14 13 13.500 17', '15 13 16 16.500'], ninja: [0.75, -0.3, '4 19.500 7.500 18', '17.500 21 15.500 16.500', '10 9 4 7.500', '10.500 10.500 4.500 10.500'],
  zombie: [0, 0.35, '7.500 21.500', '14.500 21.500', '16 8 20.500 8', '16 10.500 20.500 11'], robot: [0, 0, '8 21.500 8 17', '14 21.500 14 17', '7 11.500 4 9', '15 11.500 18.500 11.500'], canard: [0.2, -0.2, '5 21.500 7 18.500', '17 21.500 15 18.500', '7 10 3.500 11.500', '16.500 10 20 11.500'],
};
for (const [id, m] of Object.entries(MARCHES)) TRAITS[`marche-${id}`] = bonhomme(m);
export function trait(nom) { const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'trait'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', TRAITS[nom]); s.append(p); return s; }

// Touches dessinées, selon les commandes du joueur. En automatique (« auto »), elles suivent l'appareil qu'il vient de toucher, et se redessinent sur place quand il passe du clavier à la manette.
const MAC = /Mac/.test(navigator.platform), P = 'http://www.w3.org/2000/svg';
const CLAVIER = {
  bouger: { auto: ['Z', 'Q', 'S', 'D'], k2: ['←', '↑', '↓', '→'] }, choisir: { auto: ['←', '→'], k1: ['Q', 'D'], k2: ['←', '→'] }, action: { auto: ['Espace'], k2: ['Entrée'] },
  coup: { auto: ['F'], k2: [MAC ? 'Option droite' : 'Ctrl droit'] }, pret: { auto: ['E'], k2: ['Retour arrière'] }, carte: { auto: ['M'] }, zoom: { auto: ['Molette'] }, emote: { auto: ['T'] }, fleches: { auto: ['Z', 'Q', 'S', 'D'], k2: ['←', '↑', '↓', '→'] }, trois: { auto: ['Q', 'S', 'D'], k2: ['←', '↓', '→'] }, retour: { auto: ['Échap'] }, stop: { auto: [] },
};
const MANETTE = { bouger: ['stick'], choisir: ['stick'], action: [0], coup: [1], pret: [5], carte: [3], zoom: [6, 7], emote: [4], fleches: ['croix', 'stick'], trois: [2, 0, 1], retour: [1], stop: [1] }; // numéros des boutons d'une manette standard
const BOUTONS = {
  xbox: { 0: ['A', '#2f9e44'], 1: ['B', '#d8344a'], 2: ['X', '#2f7df0'], 3: ['Y', '#c98200'], 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 8: 'Affichage', 9: 'Menu' },
  ps: { 0: ['M7 7 17 17M17 7 7 17', '#4a78d8', 'Croix'], 1: ['M12 6a6 6 0 1 0 0 12a6 6 0 1 0 0-12', '#d8344a', 'Rond'], 2: ['M7 7h10v10H7z', '#c65fa8', 'Carré'], 3: ['M12 6 18.500 17H5.500z', '#1f9d7a', 'Triangle'], 4: 'L1', 5: 'R1', 6: 'L2', 7: 'R2', 8: 'Create', 9: 'Options' },
  switch: { 0: ['B', '#4a4468'], 1: ['A', '#4a4468'], 2: ['Y', '#4a4468'], 3: ['X', '#4a4468'], 4: 'L', 5: 'R', 6: 'ZL', 7: 'ZR', 8: '−', 9: '+' },
};
const dessin = (d, cls) => { const s = document.createElementNS(P, 'svg'), p = document.createElementNS(P, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
function bouton(b, genre) {
  if (b === 'stick') return h('kbd.stick', { 'aria-label': 'Stick gauche' }, dessin('M12 8.200a3.800 3.800 0 1 0 0 7.600a3.800 3.800 0 1 0 0-7.600M3.500 9.500 1 12l2.500 2.500zM20.500 9.500 23 12l-2.500 2.500zM9.500 3.500 12 1l2.500 2.500zM9.500 20.500 12 23l2.500-2.500z', 'plein'), 'Stick');
  if (b === 'croix') return h('kbd.stick', { 'aria-label': 'Croix directionnelle' }, dessin('M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', 'plein'), 'Croix');
  const q = BOUTONS[genre][b]; if (!Array.isArray(q)) return h('kbd.menu', {}, q); return h('kbd.rond-manette', { c: q[1], 'aria-label': `Bouton ${q[2] ?? q[0]}` }, q[2] ? dessin(q[0], 'creux') : q[0]);
}
// L'appareil réel d'un joueur : 'auto', 'k1', 'k2' ou 'g0' à 'g7'.
export const reel = (d) => (d === 'auto' && appareil() !== 'clavier' ? appareil() : d);
export const aManette = (d) => /^g/.test(reel(d));
function remplir(el) { const d = reel(el.dataset.d), t = el.dataset.t, cle = aManette(d) ? famille(d) : d; if (el.vu === cle) return; el.vu = cle; const m = aManette(d); el.replaceChildren(...(m ? MANETTE[t].map((b) => bouton(b, famille(d))) : (CLAVIER[t][d] ?? CLAVIER[t].auto).map((x) => h('kbd', {}, x)))); }
// TOUCHES.action(d), TOUCHES.bouger(d)… : une touche dessinée. d : commandes du joueur (G.dev(pid)).
export const TOUCHES = Object.fromEntries(Object.keys(CLAVIER).map((t) => [t, (d = 'auto') => { const el = h('span.touches', { 'data-t': t, 'data-d': d }); remplir(el); return el; }]));
// Le joueur vient de changer d'appareil : tout ce qui est affiché suit, et le rappel des mini-jeux revient.
const change = () => { document.body.classList.toggle('manette', aManette('auto')); for (const el of document.querySelectorAll('.touches[data-t]')) remplir(el); const r = document.querySelector('.rappel'); if (r) rejouer(r, 'encore'); };
surAppareil(change); addEventListener('gamepadconnected', change);
