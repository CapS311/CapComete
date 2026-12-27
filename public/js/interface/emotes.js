// Roue d'emotes en jeu : touche T, bouton LB, L1 ou L de la manette, ou bouton du coin. Son contenu se choisit au casier, pour chaque skin.
// Touche tenue : on vise à la souris ou au stick, et l'emote part quand on relâche. Touche tapée : la roue reste ouverte, on clique, on tape 1 à 8, ou on vise puis on valide.
import { PARTS } from '/shared/style.js';
import { h, trait, montrer, TOUCHES } from './commun.js';
import { creerRoue, partVisee } from './roue.js';

const COURT = 260; // appui plus court (ms) : la roue reste ouverte
export function creerEmotes(G, { bloque }) {
  let ouvert = false, pour = null, lieu = null, tenu = null, depuis = 0, ferme = -1e9, ou = null; // pour : le joueur qui choisit, quand plusieurs partagent l'écran ; tenu : 'clavier' ou le numéro de la manette dont la touche est encore enfoncée
  const roue = creerRoue({ quand: (i) => joue(i), vide: 'Emotes', touches: true }), el = h('div.emotes', { hidden: true }, roue.el);
  const rond = h('button.rond.ouvre-emotes', { 'aria-label': 'Emotes', onclick: (e) => { e.currentTarget.blur(); bascule(); } }, trait('emote'), h('span.bulle', {}, 'Emotes ', TOUCHES.emote('auto')));
  document.getElementById('corner').prepend(rond); document.body.append(el);
  const possible = () => !!G.st && !G.st.voyage && G.mine.size > 0 && (['lobby', 'board', 'end'].includes(G.ecran) || (G.ecran === 'mini' && G.resultats));
  const clavier = () => [...G.mine].find((pid) => !/^g/.test(G.dev(pid))) ?? Math.min(...G.mine), manette = (i) => [...G.mine].find((pid) => G.dev(pid) === `g${i}`) ?? [...G.mine].find((pid) => G.dev(pid) === 'auto') ?? null;
  function montre(oui, pid = null, touche = null) {
    if (ouvert && !oui) ferme = performance.now(); ouvert = oui && possible(); pour = ouvert ? pid : null; tenu = ouvert ? touche : null; depuis = performance.now();
    if (ouvert) { document.activeElement?.blur(); roue.remplir(G.player(pid).style.roue); roue.viser(-1); ou = null; } montrer(el, ouvert); rond.classList.toggle('actif', ouvert);
  }
  const bascule = (pid = clavier(), touche = null) => montre(!ouvert, pid, touche);
  function joue(i) { const id = G.player(pour)?.style.roue[i]; if (ouvert && id) G.say('emote', { pid: pour, nom: id }); montre(false); }
  // La touche est relâchée : l'emote visée part ; sans rien viser, un appui court laisse la roue ouverte.
  function relache(t = performance.now()) { tenu = null; if (roue.sel >= 0) joue(roue.sel); else if (t - depuis > COURT) montre(false); }
  addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || bloque() || !possible()) return;
    if (e.code === 'KeyT') { bascule(clavier(), 'clavier'); depuis = e.timeStamp; return; } // l'heure de la touche, pas celle de l'image : juste même quand le jeu rame
    if (!ouvert) return;
    const n = /^(?:Digit|Numpad)([1-8])$/.exec(e.code), sens = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.code];
    if (n) joue(+n[1] - 1); else if (sens) roue.viser(roue.sel < 0 ? 0 : (roue.sel + sens + PARTS) % PARTS); else if ((e.code === 'Enter' || e.code === 'Space') && roue.sel >= 0) { e.preventDefault(); joue(roue.sel); } else if (e.key === 'Escape') montre(false);
  });
  addEventListener('keyup', (e) => { if (e.code === 'KeyT' && ouvert && tenu === 'clavier') relache(e.timeStamp); }); addEventListener('blur', () => { if (ouvert) montre(false); });
  // À la souris, toute la direction compte, même hors de la roue ; un clic au milieu ferme.
  const vise = (e) => { const r = roue.el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; return Math.hypot(x, y) > r.width * 0.18 ? partVisee(x, y) : -1; };
  el.addEventListener('pointermove', (e) => { const la = `${e.clientX} ${e.clientY}`, bouge = ou !== null && la !== ou; ou = la; if (bouge) roue.viser(vise(e)); }); // la souris qui se trouvait déjà là ne vise rien tant qu'elle ne bouge pas
  el.addEventListener('pointerdown', (e) => e.stopPropagation()); el.addEventListener('click', (e) => { e.stopPropagation(); if (!ouvert || e.target.closest('.part')) return; const r = roue.el.getBoundingClientRect(), i = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width / 2 ? vise(e) : -1; if (i >= 0) joue(i); else montre(false); });
  return {
    get ouvert() { return ouvert; }, possible,
    get occupe() { return ouvert || performance.now() - ferme < 150; }, // le bouton qui vient de choisir une emote ne doit rien valider d'autre
    maj() { montrer(rond, possible()); if (ouvert && (!possible() || G.ecran !== lieu)) montre(false); lieu = G.ecran; },
    // Ce qu'une manette vient de faire ; vrai si la roue s'en est servie.
    manette(g) {
      const pid = manette(g.i); if (pid === null || bloque() || !possible()) return false; if (g.b.includes(4)) { bascule(pid, g.i); return true; }
      if (!ouvert || pour !== pid) return false; if (g.b.includes(1)) montre(false); else if (g.b.includes(0) && roue.sel >= 0) joue(roue.sel); return true;
    },
    // À chaque image : les sticks et la croix visent une part, et la touche tenue est surveillée.
    tic() {
      if (!ouvert) return; const l = navigator.getGamepads?.() ?? [];
      for (let i = 0; i < l.length; i++) {
        const g = l[i]; if (!g || manette(i) !== pour) continue; const b = (k) => (g.buttons[k]?.pressed ? 1 : 0);
        for (const [x, y] of [[g.axes[0] || 0, g.axes[1] || 0], [g.axes[2] || 0, g.axes[3] || 0], [b(15) - b(14), b(13) - b(12)]]) if (Math.hypot(x, y) > 0.5) { const k = partVisee(x, y); if (k !== roue.sel) roue.viser(k); break; }
        if (tenu === i && !b(4)) return relache();
      }
    },
  };
}
