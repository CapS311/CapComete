// Affichage du plateau : cartes des joueurs, tour en cours, cases restantes et choix. Construit une fois, puis mis à jour sur place.
import { ITEMS, COLORS } from '/shared/content.js';
import { COMET_PRICE } from '/shared/rules.js';
import { icon, comet, image } from '../icones.js';
import { drawMap, pres } from '../mapview.js';
import { h, ecrire, montrer, rang, pluriel, compter, rejouer, couleur, trait, TOUCHES } from './commun.js';

const PANNEAUX = [['#2f7df0', 'bleu'], ['#d8344a', 'rouge'], ['#17a673', 'vert']];

export function creerPlateau(G) {
  let el = null, cle = '', cartes = new Map(), R = {}, plan = null, planCle = '', ajout = false, pas = 0, question = null;

  // ---------- Cartes des joueurs ----------
  function carte(p) {
    const r = { nom: h('b.nom', {}, p.name), rang: h('span.rang.num'), com: h('b'), pie: h('b'), sac: h('div.sac'), demi: h('span.demi', { title: 'Sa prochaine étoile est à moitié prix' }, '½'), piege: h('span.demi.piege', { title: 'Dé baisé : son prochain dé ne fera que de 1 à 3' }, '1-3'), pan: h('span.pan'), etiq: h('span.etiq', {}, 'Ensuite'), loin: h('span.loin.num', {}, comet(), h('b')), sacCle: null, absent: h('span.absent', { title: 'Déconnecté : un bot joue pour lui' }, 'Absent') };
    r.el = h('div.card', { c: couleur(p), 'data-pid': p.pid }, h('img.face', { src: G.world.portrait(p.color, p.perso), alt: '' }), r.pan, h('div.l1', {}, r.nom, r.loin, r.demi, r.piege, r.rang), h('div.l2', {}, h('div.stat.num', {}, h('span', {}, comet(), r.com), h('span', {}, h('i.coin'), r.pie)), r.sac), r.absent, r.etiq);
    return r;
  }
  const bourseDe = (p) => Math.max(0, p.coins - G.world.gains.retenu(p.pid)); // les pièces encore en l'air ne comptent pas
  const bourse = (pid) => { const r = cartes.get(pid), p = G.player(pid); if (r && p) compter(r.pie, bourseDe(p)); };
  function majCarte(r, p, place, active, suivant) {
    const { st, world } = G; r.el.classList.toggle('on', active); r.el.classList.toggle('away', !!p.away); r.el.classList.toggle('moi', G.mine.has(p.pid));
    montrer(r.absent, p.away); if (r.place !== place) { if (r.place) rejouer(r.rang, 'saute'); r.place = place; r.rang.dataset.r = place; ecrire(r.rang, rang(place)); }
    compter(r.com, p.comets); compter(r.pie, bourseDe(p)); montrer(r.demi, p.half); montrer(r.piege, p.piege); montrer(r.etiq, suivant);
    const pan = PANNEAUX[p.panel]; montrer(r.pan, !!pan); if (pan) { r.pan.style.background = pan[0]; r.pan.title = `Panneau ${pan[1]} pour le prochain mini-jeu`; }
    const sac = p.items.join(); if (r.sacCle !== sac) { const avant = r.sacCle === null ? 9 : r.sac.querySelectorAll('.pic').length; r.sacCle = sac; r.sac.title = p.items.length ? `Sac : ${p.items.map((i) => ITEMS[i].name).join(', ')}` : 'Sac vide'; r.sac.replaceChildren(...[0, 1, 2].map((k) => h(`i${p.items[k] ? '.plein' : ''}${k >= avant && p.items[k] ? '.neuf' : ''}`, {}, p.items[k] ? icon(ITEMS[p.items[k]].icon) : null))); }
    const d = world.overview ? loin(p) : null; montrer(r.loin, world.overview && st.comet !== null); if (world.overview) ecrire(r.loin.lastChild, d === null ? '?' : d ? `à ${d}` : 'dessus');
  }
  const loin = (p) => (p ? pres(G.world.board.nodes, p.node ?? 0, G.st) : null); // jusqu'à l’étoile la plus proche

  // ---------- Construction et mise à jour ----------
  function construire(ordre) {
    const moitie = Math.ceil(ordre.length / 2); cartes = new Map(ordre.map((p) => [p.pid, carte(p)])); plan = null; planCle = ''; question = null;
    R = { tour: h('span'), barre: h('i'), banque: h('b'), prix: h('b'), dist: h('span'), phase: h('span.phase'), plus: h('button.rond.plus', { title: 'Ajouter des tours (une seule fois par partie)', 'aria-label': 'Ajouter des tours', onclick: (e) => { e.currentTarget.blur(); ajout = !ajout; maj(); } }, trait('plus')), ajout: h('div.ajout'), nb: h('b'), mot: h('small'), ask: h('div', { id: 'ask' }), plan: h('div') };
    R.pas = h('div.pas.num', { role: 'status' }, R.nb, R.mot); R.puces = h('div.puces', {}, h('span', { title: 'Dépôt de la banque : tout est à toi si tu t’arrêtes sur sa case' }, 'Banque', h('i.coin'), R.banque), h('span', { title: 'Prix de l’étoile' }, comet(), R.prix, h('i.coin'), R.dist));
    R.pill = h('div.turns', {}, h('div.ligne.num', {}, R.tour, R.plus), h('div.avance', {}, R.barre), R.puces, R.phase, R.ajout);
    el = h('div.hud', {}, R.plan, h('div.side.l', {}, ordre.slice(0, moitie).map((p) => cartes.get(p.pid).el)), h('div.side.r', {}, ordre.slice(moitie).map((p) => cartes.get(p.pid).el)), h('div.centre', {}, R.pill, R.pas), R.ask);
  }
  function maj() {
    const { st, world } = G, ordre = st.order.map(G.player).filter(Boolean), k = ordre.map((p) => `${p.pid}:${p.color}:${p.perso}`).join(); if (!el || cle !== k) { cle = k; construire(ordre); }
    const v = (p) => p.comets * 1e4 + p.coins, places = new Map(ordre.map((p) => [p.pid, 1 + ordre.filter((q) => v(q) > v(p)).length])), i = ordre.findIndex((p) => p.pid === st.active), suivant = i >= 0 ? ordre[i + 1] : null, actif = ordre[i];
    for (const p of ordre) majCarte(cartes.get(p.pid), p, places.get(p.pid), p.pid === st.active, p === suivant);
    const total = st.settings.turns, n = Math.min(total, Math.max(1, st.turn)), plateau = st.settings.mode === 'plateau', d = loin(actif);
    ecrire(R.tour, `${plateau ? 'Tour' : 'Mini-jeu'} ${n} sur ${total}`); R.barre.style.transform = `scaleX(${n / total})`; montrer(R.puces, plateau); compter(R.banque, st.bank); ecrire(R.prix, actif?.half ? COMET_PRICE / 2 : COMET_PRICE); ecrire(R.dist, d === null ? '' : `à ${pluriel(d, 'case')}`);
    const phase = !plateau ? '' : st.last ? 'Dernier tour : boutiques fermées' : st.final ? '5 derniers tours : bleues et rouges doublées' : ''; montrer(R.phase, !!phase); ecrire(R.phase, phase);
    const peut = st.host === G.me && st.canExtend; if (!peut) ajout = false; montrer(R.plus, peut); montrer(R.ajout, ajout);
    if (ajout) { const ferme = (q) => { ajout = false; if (q) G.say('extend', { n: q }); maj(); }; R.ajout.replaceChildren(h('small', {}, 'Combien de tours en plus ? Une seule fois par partie.'), h('div.row', {}, [...new Set([5, 10, st.canExtend].filter((q) => q <= st.canExtend))].sort((a, b) => a - b).map((q) => h('button.btn.small', { onclick: () => ferme(q) }, `+${q}`)), h('button.btn.alt.small', { onclick: () => ferme() }, 'Annuler'))); }
    // Vue du ciel : redessinée seulement quand elle change.
    const vue = world.overview && world.board.brume, pk = vue ? JSON.stringify([innerWidth, innerHeight, st.active, st.comet, st.comet2, st.lieux, st.closed, st.usedVs, st.players.map((p) => [p.node, p.coins])]) : ''; if (pk !== planCle) { planCle = pk; const neuf = vue ? drawMap(world, st) : null; if (neuf && plan) neuf.classList.add('deja'); plan = neuf; R.plan.replaceChildren(...(neuf ? [neuf] : [])); } el.classList.toggle('vue-carte', !!world.overview);
    document.body.classList.toggle('carte-ouverte', !!world.overview); restent(pas); return el;
  }
  function restent(n) { const avant = pas; pas = n; if (!R.pas) return; montrer(R.pas, n > 0); if (!n) return; ecrire(R.nb, n); ecrire(R.mot, n > 1 ? 'cases' : 'case'); if (n !== avant) rejouer(R.nb, 'saute'); }

  // ---------- Choix ----------
  const prixLu = (o, titre) => o.price ?? (o.v === 'yes' ? +(/(\d+) pièces/.exec(titre)?.[1] ?? 0) || null : null);
  function pourquoi(o, p) {
    if (!o.off) return ''; if (o.price > p?.coins) return `Il te manque ${pluriel(o.price - p.coins, 'pièce')}.`; if (G.ask.kind === 'turn') return ITEMS[o.v]?.passive ? 'Il sert tout seul, au bon moment.' : 'Impossible maintenant.'; return '';
  }
  function glyphe(o, kind) {
    const q = o.color !== undefined ? G.player(o.v) : null; if (q) return h('span.glyph', {}, G.face(q)); if (o.icon || o.v === 'roll') return h('span.glyph', {}, icon(o.icon || 'dé'));
    if (o.v === 'yes' || (kind === 'pie' && o.v === 'comet')) return h('span.glyph', {}, image('comete')); if (kind === 'pie' && o.v === 'coins') return h('span.glyph', {}, image('piece')); return null;
  }
  function choix() {
    if (!R.ask) return; const { ask } = G; if (!ask) { question = null; R.ask.replaceChildren(); G.world.point(null); return; }
    if (ask.kind === 'sort') { question = null; R.ask.replaceChildren(); return; } // coup du sort : tout se passe dans la scène (sort.js)
    if (ask.kind === 'path') { question = null; R.ask.replaceChildren(); G.world.fleches.montrer(ask, G.mine.has(ask.pid), ask.ms ? G.askAt + ask.ms : null); return marquer(); } // croisement : des flèches sur le plateau, pas de panneau
    if (question?.id === ask.id && question.el.isConnected) return marquer(); const p = G.player(ask.pid), mien = G.mine.has(ask.pid), reste = Math.max(0, ask.ms - (performance.now() - G.askAt)), barre = !ask.ms ? null : h('div.bar', {}, h('i', { style: `animation-duration:${ask.ms}ms;animation-delay:${reste - ask.ms}ms` }));
    if (!mien) { question = { id: ask.id, el: h('div.ask.attente', { c: couleur(p) }, p ? G.face(p) : null, h('div', {}, h('b', {}, `${p?.name} réfléchit`, h('span.points', {}, h('i'), h('i'), h('i'))), barre)) }; R.ask.replaceChildren(question.el); return; }
    const dev = G.dev(ask.pid), bourse = ['shop', 'comet', 'pie', 'stake', 'turn'].includes(ask.kind), titre = ask.title.replace(/ : tu as .*$/, ''), secondes = h('b.sec.num'), detail = h('p.detail', { 'aria-live': 'polite' });
    const longs = ask.options.some((o) => (o.desc ?? '').length > 24 || pourquoi(o, p)), boutons = ask.options.map((o, i) => {
      const prix = prixLu(o, ask.title), seul = !glyphe(o, ask.kind), b = h(`button.opt${seul ? '.texte' : ''}`, { tabIndex: -1, 'aria-disabled': !!o.off, onclick: () => (o.off ? lire(i) : G.choose(ask.kind === 'wheel' ? G.cur : i)), onpointerenter: () => { if (ask.kind === 'wheel') return; if (o.off) lire(i); else if (G.cur !== i || question?.lu !== i) { G.cur = i; marquer(); } } },
        glyphe(o, ask.kind), h('b', {}, prix ? o.label.replace(/ \(\d+\)$/, '') : o.label), prix ? h('span.prix.num', {}, h('i.coin'), prix) : null, o.desc && !prix && o.desc.length <= 24 ? h('small', {}, o.desc) : null); if (o.color !== undefined) b.style.setProperty('--c', COLORS[o.color]); return b; });
    const pane = h(`div.ask.k-${ask.kind}`, { c: couleur(p) }, h('header', {}, p ? G.face(p) : null, h('h2', {}, titre), bourse && p ? h('span.bourse.num', { title: 'Tes pièces' }, h('i.coin'), p.coins) : null, secondes), h('div.opts', {}, boutons), longs ? detail : null,
      h('footer', {}, ask.kind === 'wheel' ? null : h('span', {}, TOUCHES.choisir(dev), 'choisir'), h('span', {}, TOUCHES.action(dev), ask.kind === 'wheel' ? 'arrêter la roue' : 'valider'), ask.kind === 'turn' ? [h('span', {}, TOUCHES.carte(dev), 'carte'), h('span', {}, TOUCHES.zoom(dev), 'zoom')] : null), barre);
    question = { id: ask.id, el: pane, boutons, detail, secondes, fin: ask.ms ? performance.now() + reste : null, lu: -1 }; R.ask.replaceChildren(pane); marquer(); tic();
  }
  function lire(i) { const { ask } = G, o = ask?.options[i]; if (!o || !question?.detail) return; question.lu = i; const p = G.player(ask.pid), w = pourquoi(o, p); question.detail.classList.toggle('non', !!w); question.detail.replaceChildren(h('b', {}, o.label.replace(/ \(\d+\)$/, '')), o.desc ? ` ${o.desc}` : '', w ? h('em', {}, w) : ''); }
  function marquer() { const { ask } = G; if (ask?.kind === 'path') return G.world.fleches.viser(G.cur); if (!ask || !question?.boutons) return; question.boutons.forEach((b, i) => b.classList.toggle('cur', i === G.cur)); lire(G.cur); }
  // Appelé à chaque image : ne touche à la page que lorsque la seconde change.
  function tic() { if (!question?.secondes) return; montrer(question.secondes, question.fin !== null && question.fin - performance.now() < 26000); if (question.fin === null) return; const s = Math.max(0, Math.ceil((question.fin - performance.now()) / 1000)); if (s !== question.s) { question.s = s; ecrire(question.secondes, s); question.secondes.classList.toggle('vite', s <= 5); } }

  return { maj, bourse, restent, choix, marquer, tic, get ajout() { return ajout; }, oublier() { el = null; cle = ''; pas = 0; ajout = false; document.body.classList.remove('carte-ouverte'); } };
}
