// Choix d'une emote : bouton du coin, touche T ou bouton LB, L1, L de la manette ; puis 1, 2, 3, un clic, ou gauche, haut, droite.
import { EMOTES } from '/shared/emotes.js';
import { h, trait, montrer, TOUCHES } from './commun.js';

const SENS = ['gauche', 'haut', 'droite'], FLECHES = ['←', '↑', '→'];
export function creerEmotes(G, { bloque }) {
  let ouvert = false, pour = null, lieu = null; // pour : le joueur qui choisit, quand plusieurs partagent l'écran
  const el = h('div.emotes', { hidden: true, role: 'group', 'aria-label': 'Emotes' }, EMOTES.map((e, i) => h('button.emote', { onclick: (ev) => { ev.currentTarget.blur(); joue(i); } }, trait(e.id), h('b', {}, e.nom), h('kbd.au-clavier', {}, String(i + 1)), h('kbd.a-la-manette', {}, FLECHES[i]))));
  const rond = h('button.rond.ouvre-emotes', { 'aria-label': 'Emotes', onclick: (e) => { e.currentTarget.blur(); bascule(); } }, trait('emote'), h('span.bulle', {}, 'Emotes ', TOUCHES.emote('auto')));
  document.getElementById('corner').prepend(rond); document.body.append(el);
  const possible = () => !!G.st && !G.st.voyage && G.mine.size > 0 && (['lobby', 'board', 'end'].includes(G.ecran) || (G.ecran === 'mini' && G.resultats));
  const clavier = () => [...G.mine].find((pid) => !/^g/.test(G.dev(pid))) ?? Math.min(...G.mine), manette = (i) => [...G.mine].find((pid) => G.dev(pid) === `g${i}`) ?? [...G.mine].find((pid) => G.dev(pid) === 'auto') ?? null;
  function montre(oui, pid = null) { ouvert = oui && possible(); pour = ouvert ? pid : null; montrer(el, ouvert); rond.classList.toggle('actif', ouvert); }
  const bascule = (pid = clavier()) => montre(!ouvert, pid);
  function joue(i, pid = pour ?? clavier()) { if (possible() && EMOTES[i]) G.say('emote', { pid, nom: EMOTES[i].id }); montre(false); }
  addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || bloque() || !possible()) return;
    const n = /^(?:Digit|Numpad)([1-3])$/.exec(e.code); if (n) joue(n[1] - 1); else if (e.code === 'KeyT') bascule(); else if (e.key === 'Escape') montre(false);
  });
  return {
    get ouvert() { return ouvert; }, possible,
    maj() { montrer(rond, possible()); if (ouvert && (!possible() || G.ecran !== lieu)) montre(false); lieu = G.ecran; },
    // Ce qu'une manette vient de faire ; vrai si le choix d'emote s'en est servi.
    manette(g) {
      const pid = manette(g.i); if (pid === null || bloque() || !possible()) return false; if (g.b.includes(4)) { bascule(pid); return true; }
      if (!ouvert || pour !== pid) return false; const i = SENS.indexOf(g.dir); if (i >= 0) joue(i, pid); else if (g.b.includes(1)) montre(false); return true;
    },
  };
}
