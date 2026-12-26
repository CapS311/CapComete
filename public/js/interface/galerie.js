// Salon : la liste de tous les mini-jeux, pour en essayer un sans lancer de partie. Un nouveau mini-jeu inscrit dans MINIS y apparaît tout seul.
import { MINIS, FORMATS, miniType } from '/shared/content.js';
import { NOTES } from '/shared/avis.js';
import { h, pluriel } from './commun.js';

const TOUS = Object.keys(MINIS), genre = (id) => (MINIS[id].format === 'objet' || MINIS[id].format === 'duel' ? MINIS[id].format : miniType(id));
const humains = (st) => st.players.filter((p) => !p.bot).length;
// Un duel se joue à deux : il disparaît quand plus de deux personnes sont là.
export const jouables = (st) => TOUS.filter((id) => MINIS[id].format !== 'duel' || humains(st) <= 2);

export function creerGalerie(G) {
  let filtre = 'tout', haut = 0;
  const FILTRES = [['tout', 'Tous'], ['sans', 'Sans avis'], ...Object.entries(FORMATS)];
  return function galerie(fermer) {
    const { st, faits } = G, ids = jouables(st), garde = (id, f) => f === 'tout' || (f === 'sans' ? !faits[id] : genre(id) === f), vus = ids.filter((id) => garde(id, filtre));
    const carte = (id) => {
      const f = faits[id], img = h('img', { src: `/mini/${id}.webp`, alt: '', loading: 'lazy' }); img.addEventListener('error', () => img.remove());
      const b = h('button.carte-mini', { onclick: () => G.say('essayer', { id }) }, h('span.vue-mini', {}, img, f ? h(`em.n-${f}`, {}, NOTES[f] ?? 'Avis donné') : null), h('b', {}, MINIS[id].name), h('small', {}, FORMATS[genre(id)])); b.dataset.k = `mini-${id}`; return b;
    };
    const grille = h('div.defile.cartes-mini', { onscroll: (e) => { haut = e.currentTarget.scrollTop; } }, vus.length ? vus.map(carte) : h('p.note', {}, filtre === 'sans' ? 'Tu as donné ton avis sur tous les mini-jeux.' : 'Aucun mini-jeu ici.')), y = haut; requestAnimationFrame(() => { grille.scrollTop = y; });
    const onglet = ([k, l]) => { if (k !== 'tout' && k !== 'sans' && !ids.some((id) => garde(id, k))) return null; const b = h('button.pick', { 'aria-pressed': filtre === k, onclick: () => { filtre = k; haut = 0; G.render(); } }, l); b.dataset.k = `filtre-${k}`; return b; };
    return h('section.sheet.galerie', {}, h('header', {}, h('h2', {}, 'Tous les mini-jeux'), h('small', {}, `${pluriel(ids.filter((id) => faits[id]).length, 'jeu').replace('jeus', 'jeux')} avec un avis sur ${ids.length}`)), h('div.filtres', {}, FILTRES.map(onglet)), grille, h('button.btn.alt', { onclick: fermer }, 'Retour au salon'));
  };
}
