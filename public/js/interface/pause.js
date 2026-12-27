// Menu du jeu, ouvert partout par Échap ou par Options (Menu sur Xbox, + sur Switch) : reprendre, paramètres, règles, quitter.
// Seul sur le serveur, la partie s'arrête vraiment (game/room.js, pause) ; à plusieurs écrans, elle continue pour tout le monde et les commandes de cet écran sont au repos.
import { h, montrer, TOUCHES, enPlein, basculerPlein } from './commun.js';
import { reglagesSon } from './son.js';
import { naviguer } from './navigation.js';
import { sfx, unlock } from '../audio.js';

const FLECHES = { ArrowUp: 'haut', ArrowDown: 'bas', ArrowLeft: 'gauche', ArrowRight: 'droite' };

// aide : { ouverte(), fermer(), ouvrir(onglet) } ; tuto() : vrai si ce joueur peut arrêter le tuto ; quandChange : le son a changé, les boutons du coin suivent.
export function creerPause(G, { aide, tuto, finTuto, partir, essai, quandChange }) {
  let vue = null, seul = false, tic = 0; // vue : 'menu', 'parametres', 'salon' ou 'quitter' (demandes de confirmation) ; seul : le serveur a mis la partie en pause
  const boite = h('div.boite-pause'), el = h('div', { id: 'pause', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Menu du jeu' }, boite); document.body.append(el);
  const son = reglagesSon(h, quandChange), plein = h('button.pick', { onclick: basculerPlein });
  const enPartie = () => !!G.st && G.st.phase !== 'lobby', hote = () => !!G.st && G.st.host === G.me, autres = () => !!G.st && G.st.players.some((p) => !p.bot && !p.away && p.cid !== G.me);
  const bouton = (texte, faire, cls = '.alt') => h(`button.btn${cls}`, { onclick: () => { sfx('ok'); faire(); } }, texte);
  const tete = (titre, sous) => h('header', {}, h('h1', {}, titre), sous ? h('p', {}, sous) : null);
  const pied = (texte) => h('p.pied', {}, TOUCHES.retour('auto'), texte);

  const VUES = {
    menu: () => [
      tete(seul ? 'Pause' : 'Menu', seul ? 'La partie t’attend.' : enPartie() && autres() ? 'La partie continue pour les autres.' : null),
      bouton('Reprendre', fermer, '.grand'), bouton('Paramètres', () => montre('parametres')), bouton('Règles et commandes', () => { fermer(); aide.ouvrir('touches'); }),
      tuto() ? bouton('Arrêter le tuto', () => { fermer(); finTuto(); }) : null,
      enPartie() && hote() && !essai ? bouton('Retour au salon', () => (G.st.phase === 'end' ? retourSalon() : montre('salon'))) : null,
      G.st ? bouton(enPartie() ? 'Quitter la partie' : 'Quitter le salon', () => (enPartie() && G.st.phase !== 'end' ? montre('quitter') : quitter()), '.alt.sortie') : bouton('Quitter le jeu', fermerJeu, '.alt.sortie'),
      pied('pour reprendre'),
    ],
    parametres: () => [
      tete('Paramètres'),
      h('div.reglages-pause', {}, h('section', {}, h('h2', {}, 'Son', son.muet), son.barres), h('section', {}, h('h2', {}, 'Écran', plein)), h('section.musique', {}, h('h2', {}, 'Musique'), son.liste)),
      bouton('Retour', () => montre('menu'), '.grand'),
    ],
    salon: () => [tete('Arrêter la partie ?', autres() ? 'Tout le monde revient au salon et la partie en cours est perdue.' : 'Tu reviens au salon et la partie en cours est perdue.'), bouton('Non, on continue', () => montre('menu'), '.grand'), bouton('Oui, retour au salon', retourSalon, '.alt.sortie')],
    quitter: () => [tete('Quitter la partie ?', autres() ? 'Un bot finira la partie à ta place. Tu ne pourras pas y revenir.' : 'La partie en cours est perdue.'), bouton('Non, je reste', () => montre('menu'), '.grand'), bouton('Oui, quitter', quitter, '.alt.sortie')],
    ferme: () => [tete('À bientôt !', 'Tu peux fermer cet onglet, puis la fenêtre noire si c’est toi qui as lancé le jeu.'), bouton('Rester dans le jeu', fermer, '.grand')],
  };
  function peindre() { son.peindre(); plein.textContent = enPlein() ? 'Quitter le plein écran' : 'Plein écran'; }
  function montre(v) {
    vue = v; boite.className = `boite-pause v-${v}`; boite.replaceChildren(...VUES[v]().filter(Boolean)); peindre();
    (boite.querySelector('input[type=range]') ?? boite.querySelector('.btn.grand') ?? boite.querySelector('button')).focus({ preventScroll: true }); if (v === 'parametres') son.choisie()?.scrollIntoView({ block: 'nearest' });
  }
  function ouvrir() {
    if (vue) return; if (aide.ouverte()) aide.fermer(); document.activeElement?.blur(); document.body.style.cursor = '';
    seul = false; montrer(el, true); montre('menu'); tic = setInterval(peindre, 500); if (enPartie()) G.say('pause', { on: true });
  }
  function fermer() {
    if (!vue) return; vue = null; clearInterval(tic); montrer(el, false); if (el.contains(document.activeElement)) document.activeElement.blur(); if (G.st) G.say('pause', { on: false });
  }
  const retour = () => (vue === 'menu' || vue === 'ferme' ? fermer() : montre('menu'));
  const retourSalon = () => { fermer(); G.say('terminer'); }, quitter = () => { fermer(); partir(); };
  function fermerJeu() { window.close(); setTimeout(() => { if (vue) montre('ferme'); }, 250); } // un navigateur ne laisse pas toujours un jeu fermer son onglet

  // Clavier : tant que le menu est ouvert, aucune touche n'arrive au jeu.
  addEventListener('keydown', (e) => {
    if (!vue) return; unlock(); if (e.key === 'F3' || e.key === 'F11') return; e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) retour(); return; }
    const dir = FLECHES[e.code]; if (dir) { e.preventDefault(); if (naviguer([boite], { dir })) sfx('move'); }
    else if (e.key === 'Tab') { const l = [...boite.querySelectorAll('button:not(:disabled), input')], i = l.indexOf(document.activeElement); e.preventDefault(); l[(i + (e.shiftKey ? l.length - 1 : 1)) % l.length]?.focus(); }
  }, true);
  // Fermé : Échap l'ouvre, sauf si la touche vient de fermer les règles, les emotes ou le panneau du son.
  const libre = () => !aide.ouverte() && document.querySelector('.emotes')?.hidden !== false; let etaitLibre = true;
  addEventListener('keydown', (e) => { if (e.key === 'Escape') etaitLibre = libre(); }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.repeat && !vue && etaitLibre) ouvrir(); });
  // Navigateur qui garde Échap pour quitter le plein écran : le menu s'ouvre quand même.
  document.addEventListener('fullscreenchange', () => { peindre(); if (!enPlein() && !basculerPlein.voulu && !vue && libre()) ouvrir(); basculerPlein.voulu = false; });
  for (const t of ['pointerdown', 'pointermove', 'wheel']) el.addEventListener(t, (e) => { if (t === 'pointerdown') unlock(); e.stopPropagation(); }, { passive: true });
  el.addEventListener('click', (e) => { if (e.target === el) retour(); });

  return {
    get ouvert() { return !!vue; }, ouvrir, fermer,
    // Le serveur dit si la partie est en pause.
    recu(on) { if (vue && seul !== on) { seul = on; if (vue === 'menu') { const ici = [...boite.querySelectorAll('button')].indexOf(document.activeElement); montre('menu'); boite.querySelectorAll('button')[Math.max(0, ici)]?.focus(); } } },
    // La partie a changé d'écran sous le menu : les choix proposés suivent.
    suivre() { if (vue === 'menu' || vue === 'salon' || vue === 'quitter') montre(enPartie() || vue === 'menu' ? vue : 'menu'); },
    // Ce qu'une manette vient de faire ; vrai si le menu s'en est servi.
    manette(g) {
      if (g.b.includes(9)) { if (vue) fermer(); else ouvrir(); return true; } if (!vue) return false;
      if (g.b.includes(1)) retour(); else if (g.dir || g.b.includes(0)) { if (naviguer([boite], { dir: g.dir, appuie: g.b.includes(0) }) && g.dir) sfx('move'); } return true;
    },
  };
}
