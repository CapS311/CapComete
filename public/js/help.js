// Aide en jeu. Les cases, lieux, objets et prix viennent directement des fichiers partagés.
import { CREDITS } from './credits.js';
import { MAPS } from '/shared/maps.js';
import { ITEMS, SPACES, PLACES, SHOPS, MINIS, FORMATS } from '/shared/content.js';
import { BONUS } from '/shared/rules.js';
import { icon } from './icones.js';
import { TOUCHES } from './interface/commun.js';

export function buildHelp(h) {
  const el = h('div', { id: 'help', hidden: true }), close = () => { el.hidden = true; }; let page = 'base';
  const legend = (list) => h('div.legend', {}, list.map(([color, glyph, name, desc, side]) => h('div', {}, h('i', { style: `background:${color}${/^#(ffd23f|e8edf7|5fd38d)/.test(color) || Object.values(SPACES).some((s) => s.color === color) ? ';color:#1b2250' : ''}` }, icon(glyph)), h('b', {}, name, side ? h('span', {}, side) : null), h('small', {}, desc))));
  const list = (...lines) => h('ul', {}, lines.map((l) => h('li', {}, l)));
  function draw(st) {
    const map = MAPS.find((m) => m.id === st?.settings.map) || MAPS[0], secret = map.paths.some((p) => Object.values(p.places || {}).includes('F')), tour = Object.values(PLACES);
    const stock = (s) => s.stock.map((x) => x.map((i) => `${ITEMS[i].name} (${s.prix?.[i] ?? ITEMS[i].price})`).join(', '));
    const onglets = {
      base: ['L’essentiel', () => [h('p.objectif', {}, 'Avoir le plus d’étoiles après le dernier tour. À égalité, les pièces départagent.'),
        h('h2', {}, 'Ton tour'), h('ol.etapes', {}, ['Si tu veux, utilise un objet, un seul.', 'Lance le dé : de 1 à 10.', 'Avance. Certains lieux agissent quand tu passes devant, et tu choisis ton chemin aux croisements.', 'La case d’arrivée s’applique.', 'Une étoile coûte 20 pièces, à payer en passant devant.'].map((l) => h('li', {}, l))),
        h('h2', {}, 'Étoiles bonus'), h('p', {}, 'À la fin, 2 étoiles bonus sont remises, 3 pour une partie de 30 tours. En réglage « classiques », ce sont toujours les trois premières.'), list(...BONUS.map((b) => `${b.title} : ${b.sub}`))]],
      touches: ['Commandes', () => [h('div.commandes', {}, h('div.titres', {}, ['', 'Bouger', 'Action', 'Frapper', 'Prêt'].map((t) => h('b', {}, t))), [['k1', 'Clavier, à gauche'], ['k2', 'Clavier, à droite'], ['g0', 'Manette']].map(([d, l]) => h('div', {}, h('b', {}, l), TOUCHES.bouger(d), TOUCHES.action(d), TOUCHES.coup(d), TOUCHES.pret(d)))),
        h('p', {}, h('b', {}, 'Emotes : '), TOUCHES.emote('k1'), ' au clavier, ', TOUCHES.emote('g0'), ' à la manette.'), list('Garde la touche enfoncée, vise une emote de ta roue à la souris ou au stick, puis relâche. Un appui court laisse la roue ouverte : clique, ou tape 1 à 8. Elle marche au salon, sur le plateau et devant les résultats.', 'Au casier, tu choisis pour chaque skin sa démarche, son emote de victoire et les huit emotes de sa roue.', 'Seul sur ton écran, toutes ces commandes marchent en même temps.', 'La souris marche aussi pour tous les choix du plateau.', 'La molette approche ou éloigne la caméra du plateau, à tout moment. À la manette, c’est R2 pour zoomer et L2 pour dézoomer (RT et LT, ou ZR et ZL, selon la manette).', 'Échap au clavier, ou Options à la manette (Menu sur Xbox, + sur Switch), ouvre le menu à tout moment : paramètres, règles, quitter.', 'Au clavier, M ouvre la carte.', 'À la manette, le bouton du haut ouvre la carte et le petit bouton à gauche du logo ouvre les règles.', 'Le bouton d’action ou un clic passe une scène animée.', 'Les touches affichées pendant la partie suivent l’appareil que tu utilises.')]],
      cases: ['Cases et lieux', () => [h('h2', {}, 'Cases'), legend(Object.values(SPACES).map((s) => [s.color, s.glyph, s.name, s === SPACES.E ? `${map.name} : ${map.eventDesc}` : s.desc])),
        h('h2', {}, 'Lieux de passage'), legend([...tour.filter((p) => secret || p !== PLACES.F).map((p) => [p.color, p.glyph, p.name, p.desc]), ['#efe6fb', '⚿', 'Porte', 'S’ouvre avec une clé, qui est alors perdue.']])]],
      objets: ['Objets', () => [h('p', {}, 'Ton sac contient 3 objets au plus.'), legend(Object.values(ITEMS).map((i) => ['#efe6fb', i.icon, i.name, i.desc, i.price ? `${i.price} pièces` : 'non vendu'])),
        h('h2', {}, `Boutiques : ${map.name}`), list(...[SHOPS[map.shop], ...(secret ? [SHOPS.secrete] : [])].flatMap((s) => { const [a, b] = stock(s); return [`${s.name}, première moitié : ${a}`, `${s.name}, seconde moitié : ${b}`]; }))]],
      mini: ['Mini-jeux', () => [list('Quand tout le monde a joué, la couleur des panneaux décide : chacun pour soi, un contre tous ou équipes.', 'Chacun pour soi : 10 pièces au 1er, 3 au 2e, 2 au 3e, rien ensuite.', 'En équipe ou seul contre tous : 10 pièces par gagnant, rien pour les perdants.', 'Mini-jeu à pièces : tu gardes ce que tu ramasses.', 'Tous les 5 tours, les gains sont doublés, sauf au dernier tour.'),
        ...Object.entries(FORMATS).map(([k, l]) => { const games = Object.values(MINIS).filter((m) => (m.coins ? 'pieces' : m.format) === k); return games.length ? h('details', {}, h('summary', {}, `${l} (${games.length})`), h('dl', {}, games.flatMap((m) => [h('dt', {}, m.name), h('dd', {}, m.desc)]))) : null; }).filter(Boolean)]],
      fin: ['Fin de partie', () => [h('h2', {}, 'Les 5 derniers tours'), list('La Voyante prédit un vainqueur et lui offre un objet, 10 ou 20 pièces.', 'Cases bleues et rouges : 6 pièces au lieu de 3.', 'S’arrêter sur la case d’un adversaire déclenche un duel.', 'La banque prend 5 pièces.'), h('h2', {}, 'Le dernier tour'), list('Boutiques fermées.', 'Cases Objet sans effet.', 'Pas d’objet sur les cases Chance.')]],
      credits: ['Crédits', () => [h('h2', {}, 'Musiques'), list(...CREDITS.musiques), h('h2', {}, 'Bruitages'), list(...CREDITS.bruitages)]],
    };
    const corps = h('div.texte', { tabIndex: 0 }), nav = h('div.onglets', { role: 'tablist' }, Object.entries(onglets).map(([k, [l]]) => { const b = h('button.pick', { role: 'tab', onclick: () => ouvrir(k) }, l); b.k = k; return b; }));
    const ouvrir = (k) => { page = k; for (const b of nav.children) b.setAttribute('aria-selected', b.k === k); corps.replaceChildren(...onglets[k][1]()); corps.scrollTop = 0; };
    el.replaceChildren(h('div.panel', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Règles du jeu' }, h('div.help-top', {}, h('h1', {}, 'Règles'), h('button.btn.small', { onclick: close }, 'Fermer')), nav, corps)); ouvrir(page);
  }
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  el.toggle = (st, { onglet } = {}) => { if (el.hidden) { if (onglet) page = onglet; draw(st); el.hidden = false; el.querySelector('button').focus(); } else close(); };
  return el;
}
