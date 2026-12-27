// Salon : la liste de tous les mini-jeux, pour en essayer un sans lancer de partie. Un nouveau mini-jeu inscrit dans MINIS y apparaît tout seul.
import { MINIS, FORMATS, miniType } from '/shared/content.js';
import { NOTES, MARQUES } from '/shared/avis.js';
import { h, pluriel, trait } from './commun.js';

const TOUS = Object.keys(MINIS), genre = (id) => (MINIS[id].format === 'objet' || MINIS[id].format === 'duel' ? MINIS[id].format : miniType(id));
const humains = (st) => st.players.filter((p) => !p.bot).length;
// Un duel se joue à deux : il disparaît quand plus de deux personnes sont là.
export const jouables = (st) => TOUS.filter((id) => MINIS[id].format !== 'duel' || humains(st) <= 2);

// Valider ou supprimer : un deuxième clic sur le même bouton annule. noms : texte des boutons ; sans lui, seulement l'icône.
const ICONES = { valide: 'valide', supprimer: 'corbeille' }, VERBES = { valide: 'Valider', supprimer: 'Supprimer' };
export const boutonsMarque = (G, id, noms) => Object.keys(MARQUES).map((k) => {
  const la = G.marques[id] === k, dit = la ? `${MARQUES[k]} : cliquer pour annuler` : VERBES[k];
  const b = h(`button.marque.m-${k}`, { title: dit, 'aria-pressed': la, 'aria-label': `${dit} (${MINIS[id].name})`, onclick: () => G.say('marquer', { jeu: id, marque: la ? null : k }) }, trait(ICONES[k]), noms ? h('span', {}, la ? MARQUES[k] : VERBES[k]) : null);
  b.dataset.k = `marque-${k}-${id}`; return b;
});

export function creerGalerie(G) {
  let filtre = 'tout', haut = 0;
  const FILTRES = [['tout', 'Tous'], ['sans', 'Sans avis'], ['valide', 'Validés'], ['supprimer', 'À supprimer'], ...Object.entries(FORMATS)];
  return function galerie(fermer) {
    const { st, faits, marques } = G, hote = st.host === G.me, vu = (id) => marques[id] || faits[id], ids = jouables(st), garde = (id, f) => f === 'tout' || (f === 'sans' ? !vu(id) : f in MARQUES ? marques[id] === f : genre(id) === f), vus = ids.filter((id) => garde(id, filtre));
    const carte = (id) => {
      const q = marques[id], f = faits[id] === 'valide' ? 'ecrit' : faits[id], img = h('img', { src: `/mini/${id}.webp`, alt: '', loading: 'lazy' }); img.addEventListener('error', () => img.remove());
      const b = h('button.carte-mini', { onclick: () => G.say('essayer', { id }) }, h('span.vue-mini', {}, img, q ? h(`span.tampon.t-${q}`, {}, trait(ICONES[q]), MARQUES[q]) : f ? h(`em.n-${f}`, {}, NOTES[f] ?? 'Avis donné') : null), h('b', {}, MINIS[id].name), h('small', {}, FORMATS[genre(id)])); b.dataset.k = `mini-${id}`; return h(`div.case-mini${q ? `.est-${q}` : ''}`, {}, b, hote ? h('div.marques', {}, boutonsMarque(G, id)) : null);
    };
    const grille = h('div.defile.cartes-mini', { onscroll: (e) => { haut = e.currentTarget.scrollTop; } }, vus.length ? vus.map(carte) : h('p.note', {}, filtre === 'sans' ? 'Tu as donné ton avis sur tous les mini-jeux.' : 'Aucun mini-jeu ici.')), y = haut; requestAnimationFrame(() => { grille.scrollTop = y; });
    const onglet = ([k, l]) => { if (k !== 'tout' && k !== 'sans' && k !== filtre && !ids.some((id) => garde(id, k))) return null; const b = h('button.pick', { 'aria-pressed': filtre === k, onclick: () => { filtre = k; haut = 0; G.render(); } }, l); b.dataset.k = `filtre-${k}`; return b; };
    return h('section.sheet.galerie', {}, h('header', {}, h('h2', {}, 'Tous les mini-jeux'), h('small', {}, `${pluriel(ids.filter((id) => marques[id] === 'valide').length, 'validé')} sur ${ids.length} jeux`)), h('div.filtres', {}, FILTRES.map(onglet)), grille, h('button.btn.alt', { onclick: fermer }, 'Retour au salon'));
  };
}
