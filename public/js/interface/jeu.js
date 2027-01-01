// Affichage des mini-jeux : entraînement, chrono, joueurs encore en jeu, scores, rappel des touches, résultats et fin de partie.
import { ITEMS, MINIS, FORMATS, TEAM_COLORS, ZONE_COLORS } from '/shared/content.js';
import { ffaCoins, TEAM_WIN, BARON_MINI } from '/shared/rules.js';
import { comet, image } from '../icones.js';
import { h, medaille, ecrire, montrer, rang, rejouer, couleur, TOUCHES } from './commun.js';

const DEBOUT = ['neige', 'bousculade', 'dalles', 'rayon', 'couleur', 'boule', 'page', 'carillon', 'canonnier', 'ascenseur', 'transat', 'nez', 'canons'], POINTS = ['vent', 'volee', 'prout', 'pluie', 'foudre', 'slip', 'moches', 'rot', 'trone', 'perruque', 'fromage', 'fiente', 'peluches', 'crabes', 'mouettes', 'metro', 'canons'], BUTS = ['lucioles', 'ballon', 'hockey', 'livraison'];
const SANS_RAPPEL = ['prout', 'extincteur', 'cache', 'metro']; // ces mini-jeux montrent déjà leurs touches
const SANS_BOUGER = ['moches', 'volee', 'foudre', 'haies', 'rameurs', 'pince', 'canons']; // un seul bouton suffit
const TITRES = { vs: 'VS', duel: 'Duel', baron: 'Épreuve du Baron', objet: 'Case Objet' };
const gain = (n) => h('span.gagne.num', {}, `+${n}`, h('i.coin'));

export function creerJeu(G) {
  // ---------- Chrono et scores ----------
  let C = null;
  function chrono() { // un nouveau cadran ; il se remplit au premier état reçu
    const N = 'http://www.w3.org/2000/svg', svg = document.createElementNS(N, 'svg'), ronds = ['fond', 'reste'].map((k) => { const c = document.createElementNS(N, 'circle'); for (const [a, v] of Object.entries({ class: k, cx: 32, cy: 32, r: 27, pathLength: 100 })) c.setAttribute(a, v); return c; }); svg.setAttribute('viewBox', '0 0 64 64'); svg.append(...ronds);
    C = { sec: h('b.num'), nom: h('small'), info: h('b.info.num'), bas: h('div.bas'), arc: ronds[1], svg, max: 0, cle: '' }; C.disque = h('div.disque', {}, svg, C.sec); C.el = h('div.turns.chrono', {}, h('div.tete-chrono', {}, C.disque, h('div.dit', {}, C.nom, C.info)), C.bas); return C.el;
  }
  // d : { nom, temps, part, info, essai } ; temps absent : pas de cadran.
  function majChrono(s, d) {
    if (!C?.el.isConnected) return; const { mini } = G, t = d.temps; ecrire(C.nom, d.nom); let info = d.info ?? ''; if (DEBOUT.includes(mini.id)) info = info.replace(/^Encore (debout|en jeu) : \d+$/, ''); ecrire(C.info, info || (mini.id === 'couleur' ? '' : d.nom)); montrer(C.nom, !!info || mini.id === 'couleur'); montrer(C.info, mini.id !== 'couleur');
    montrer(C.disque, t !== null); if (t !== null) { C.max = Math.max(C.max, t); const sec = d.texte ?? Math.ceil(t); if (C.vu !== sec) { C.vu = sec; ecrire(C.sec, sec); const vite = !d.texte && sec <= 5 && t > 0; C.disque.classList.toggle('petit', !!d.texte); C.disque.classList.toggle('vite', vite); if (vite) rejouer(C.sec, 'saute'); } C.arc.style.strokeDashoffset = (100 - 100 * (d.part ?? t / Math.max(1, C.max))).toFixed(1); }
    bas(s);
  }
  const vignette = (pid, ...plus) => { const p = G.player(pid); return h(`span.vig${G.mine.has(pid) ? '.moi' : ''}`, { c: couleur(p), title: p?.name ?? '' }, p ? G.face(p) : null, ...plus); };
  function bas(s) {
    const { mini } = G, id = mini.id, camps = mini.teams, genre = id === 'couleur' ? 'couleur' : camps ? 'camps' : POINTS.includes(id) ? 'points' : DEBOUT.includes(id) ? 'debout' : '', cle = `${id}/${genre}/${mini.who.map((pid) => G.player(pid)?.color)}`;
    if (C.cle !== cle) {
      C.cle = cle; C.n = new Map(); const vigs = (l) => l.map((pid) => { const n = h('b.num'), el = vignette(pid, POINTS.includes(id) ? n : null); C.n.set(pid, { n, el }); return el; }), k = [];
      if (genre === 'couleur') { C.mot = h('span.ask-color.num'); C.jauge = h('i'); k.push(h('div.consigne', {}, C.mot, h('div.jauge', {}, C.jauge))); }
      if (genre === 'camps') { const camp = (t) => mini.who.filter((pid) => camps[pid] === t); C.buts = [0, 1].map((t) => h('b.but.num', { style: `background:${TEAM_COLORS[t]}` })); C.fond = [0, 1].map((t) => h('div.equipe', { c: TEAM_COLORS[t] }, vigs(camp(t)))); C.part = id === 'peinture' ? h('div.toile', {}, h('i')) : null; k.push(h('div.match', {}, C.fond[0], C.buts[0], h('span.vs.num', {}, 'contre'), C.buts[1], C.fond[1]), C.part); }
      else if (genre === 'points' || genre === 'debout' || genre === 'couleur') k.push(h('div.scores', {}, vigs(mini.who)));
      C.bas.replaceChildren(...k.filter(Boolean)); montrer(C.bas, k.length);
    }
    if (genre === 'couleur') { const [n, c] = ZONE_COLORS[s.x.w] ?? ['Attention…', '#8f86c9']; ecrire(C.mot, n); if (C.teinte !== c) { C.teinte = c; C.mot.style.background = C.jauge.style.background = c; rejouer(C.mot, 'saute'); } C.jauge.style.transform = `scaleX(${s.x.s === 1 ? Math.max(0, s.x.l / s.x.m).toFixed(3) : 0})`; }
    if (genre === 'camps') { const n = BUTS.includes(id) || id === 'peinture' ? s.x.n : null; C.buts.forEach((b, t) => { montrer(b, !!n); if (!n) return; const v = id === 'peinture' ? `${n[t]} %` : String(n[t]); if (b.textContent !== v) { ecrire(b, v); if (id !== 'peinture') rejouer(b, 'saute'); } }); if (C.part) C.part.firstChild.style.transform = `scaleX(${(0.5 + 0.5 * (n[0] - n[1]) / Math.max(20, n[0] + n[1])).toFixed(3)})`; }
    const max = genre === 'points' ? Math.max(...s.p.map((q) => q[7] ?? 0)) : 0;
    for (const q of s.p) { const v = C.n.get(q[0]); if (!v) continue; if (genre === 'points') { ecrire(v.n, id === 'canons' ? '♥'.repeat(q[7] ?? 0) : q[7] ?? 0); v.el.classList.toggle('mene', id !== 'canons' && max > 0 && (q[7] ?? 0) === max); } if (DEBOUT.includes(id)) v.el.classList.toggle('sorti', !q[5]); }
  }

  // ---------- Entraînement ----------
  const phrases = (texte) => { const l = texte.match(/[^.!?]+[.!?]+/g)?.map((x) => x.trim()) ?? [texte], i = l.findLastIndex((x) => /gagne|victoire/.test(x)); return { but: i >= 0 ? l.splice(i, 1)[0] : null, l }; };
  function gains(g) {
    const { mini } = G, k = mini.double ? 2 : 1, m = h('div.gains'); if (mini.kind === 'vs') m.append(h('b', {}, 'À partager'), gain(mini.pot)); else if (mini.kind === 'duel') m.append(h('b', {}, 'En jeu'), gain(mini.stake)); else if (mini.kind === 'baron') m.append(`Tiens 22 secondes, ou paie ${BARON_MINI} pièces.`);
    else if (mini.kind !== 'turn') return null; else if (g.coins) m.append(h('b', {}, k > 1 ? 'Pièces ramassées doublées' : 'Tu gardes les pièces ramassées')); else if (['equipes', 'seul'].includes(g.format)) m.append(h('b', {}, 'Chaque gagnant'), gain(TEAM_WIN * k)); else m.append(...[1, 2, 3].slice(0, mini.who.length).map((n) => h('span', {}, h('b', {}, rang(n)), gain(ffaCoins(n) * k)))); if (mini.double) m.append(h('span.double', {}, 'Doublés !')); return m;
  }
  const commandes = (g, d) => {
    if (g.qte && !g.touches) return h('span', {}, TOUCHES.fleches(d), 'la direction affichée'); if (g.touches) return g.touches.map(([t, l]) => h('span', {}, TOUCHES[t](d), l)); const seul = /seulement|^Gauche et droite/.test(g.action); // rien d'autre que les directions
    return [SANS_BOUGER.some((id) => MINIS[id] === g) ? null : h('span', {}, g === MINIS.page ? TOUCHES.choisir(d) : TOUCHES.bouger(d), seul ? g.action.toLowerCase() : 'bouger'), seul ? null : h('span', {}, TOUCHES.action(d), g.action.toLowerCase()), g.coup ? h('span', {}, TOUCHES.coup(d), g.coup.toLowerCase()) : null];
  };
  function essai({ regle, retard }) { // regle : réglages du lien d'essai ; retard : le panneau attend l'ouverture du rideau
    const { mini, st, mine } = G, g = MINIS[mini.id], prets = st.ready || [], miens = [...mine].filter((pid) => mini.who.includes(pid)), fait = miens.every((pid) => prets.includes(pid)), autres = mini.who.map(G.player).filter((p) => p && !p.bot && !p.away && !mine.has(p.pid)), { but, l } = phrases(g.desc), genre = mini.kind === 'turn' ? `${FORMATS[g.format]}${g.coins ? ', à pièces' : ''}` : mini.kind === 'objet' ? `Case Objet : à ${G.player(mini.who[0])?.name} de jouer` : TITRES[mini.kind];
    return h('div.entrainement', {}, h('div.hud', {}, mini.practice ? chrono() : null), h('div.center.cote', {}, h('div.panel', { style: `--d:${retard}s` },
      h('header', {}, h('span.kind', {}, genre), h('h1', {}, g.name), gains(g)),
      h('div.corps', {}, but ? h('p.objectif', {}, but) : null, 
        miens.length ? h('div.mes-touches', {}, miens.map((pid) => { const p = G.player(pid), d = G.dev(pid), ok = prets.includes(pid); return h('div', { c: couleur(p) }, miens.length > 1 ? h('b', {}, p.name) : null, h('div.liste', {}, commandes(g, d)), miens.length > 1 ? h(`span.etat${ok ? '.ok' : ''}`, {}, ok ? 'Prêt !' : [TOUCHES.pret(d), 'prêt']) : null); })) : null,
        h('ul.etapes', {}, l.map((x) => h('li', {}, x))),
        mini.teams ? h('div.teams', {}, [0, 1].map((t) => h('div', { style: `background:${TEAM_COLORS[t]}` }, mini.who.filter((pid) => mini.teams[pid] === t).map((pid) => h('span', {}, vignette(pid), G.player(pid)?.name))))) : null,
        autres.length ? h('div.les-autres', {}, autres.map((p) => h(`span${prets.includes(p.pid) ? '.ok' : ''}`, { c: couleur(p), title: p.name }, G.face(p), prets.includes(p.pid) ? 'Prêt !' : p.name))) : null),
      h('footer', {}, miens.length ? [h('button.btn', { disabled: fait, onclick: () => G.say('ready') }, fait ? 'On attend les autres…' : miens.length > 1 ? 'Tous prêts !' : ['Prêt !', TOUCHES.pret(G.dev(miens[0]))]), miens.length > 1 ? null : h('p.note', {}, 'Tu peux déjà bouger : rien ne compte avant que tout le monde soit prêt.')] : h('p.note', {}, 'Tu regardes ce tour.'), regle))));
  }

  // ---------- Pendant la manche ----------
  function manche() {
    const { mini, mine } = G, g = MINIS[mini?.id], miens = [...mine].filter((pid) => mini?.who.includes(pid)), rappel = g && miens.length && miens.length < 3 && !SANS_RAPPEL.includes(mini.id);
    return h('div.hud', {}, chrono(), rappel ? h(`div.rappel.r-${mini.id}`, {}, miens.map((pid) => h('div', { c: couleur(G.player(pid)) }, miens.length > 1 ? G.face(G.player(pid)) : null, commandes(g, G.dev(pid))))) : null);
  }

  // ---------- Résultats ----------
  const unite = (id, v) => { const n = String(v).replace('.', ','); return id === 'prout' ? `${n} burger${v >= 2 ? 's' : ''}` : ['extincteur', 'fromage', 'liane'].includes(id) ? `${n} m` : id === 'hockey' ? `${n} but${v > 1 ? 's' : ''}` : ['peinture', 'pipi'].includes(id) ? `${n} %` : `${n} pt${v > 1 ? 's' : ''}`; };
  function objet(r) { const { mini } = G, it = ITEMS[r.item], p = G.player(mini.who[0]); return h('div.center', {}, h('div.panel.lot', {}, it ? image(r.item, 'pic') : null, h('h2', {}, it ? `${p?.name} attrape : ${it.name}` : r.item ? (mini.id === 'tonneaux' ? 'Un doigt d’honneur ! Rien du tout.' : 'Petit Tonnerre ! Rien du tout.') : 'La pince remonte à vide.'), it ? h('p', {}, it.desc) : null)); }
  function resultats(r, depuis) {
    const { mini, st } = G, l = r.results, n = l.length, camps = mini?.teams, g = MINIS[mini?.id];
    return h(`div.center${G.world.panel ? '.cote' : ''}`, {}, h('div.panel.resultats', { style: `--d:${depuis(0)}s` }, h('header', {}, h('span.kind', {}, g?.name ?? ''), h('h1', {}, 'Résultats')),
      h('ol.rank', {}, l.map((q, i) => { const p = G.player(q.pid); if (!p) return null; return h(`li${G.mine.has(q.pid) ? '.moi' : ''}${q.place === 1 ? '.un' : ''}`, { c: camps ? TEAM_COLORS[camps[q.pid]] : couleur(p), style: `--d:${depuis(0.3 + (n - 1 - i) * 0.15)}s;--e:${depuis(0.5 + n * 0.15 + (n - 1 - i) * 0.09)}s;--c:${camps ? TEAM_COLORS[camps[q.pid]] : couleur(p)}` }, medaille(q.place), G.face(p), h('span.name', {}, p.name), q.score !== null && q.score !== undefined ? h('small', {}, unite(mini?.id, q.score)) : null, h(`span.num.gain${q.coins < 0 ? '.moins' : q.coins ? '' : '.zero'}`, {}, `${q.coins < 0 ? '−' : '+'}${Math.abs(q.coins)}`), h('span.total.num', { title: 'Pièces en tout' }, h('i.coin'), String(p.coins))); })),
      h('p.note', {}, st.settings.mode === 'mini' ? `Mini-jeu ${st.turn} sur ${st.settings.turns}. À droite : le total de pièces.` : 'À droite : le total de pièces de chacun.')));
  }
  function finale(end) {
    const { st, me } = G, un = G.player(end.rank[0].pid), miens = end.rank.filter((r) => G.mine.has(r.pid));
    return h('div.center.left', {}, h('div.panel.finale', { c: couleur(un) }, h('header', {}, h('span.kind', {}, 'Fin de la partie'), h('h1', {}, `${un?.name} gagne !`), miens.length === 1 && miens[0].place > 1 ? h('p', {}, `Tu finis ${rang(miens[0].place)}.`) : null),
      end.bonus.length ? h('div.bonus', {}, end.bonus.map((b) => h('div', { title: b.sub ? `Étoile bonus pour ${b.sub}` : '' }, comet(), h('b', {}, b.title), h('span.qui', {}, b.pids.map((i) => vignette(i)))))) : null,
      h('ol.rank', {}, end.rank.map((r) => { const p = G.player(r.pid); return p && h(`li${G.mine.has(r.pid) ? '.moi' : ''}${r.place === 1 ? '.un' : ''}`, { c: couleur(p) }, medaille(r.place), G.face(p), h('span.name', {}, p.name), r.wins !== undefined ? h('small', {}, `${r.wins} mini-jeu${r.wins > 1 ? 'x' : ''}`) : null, h('span.val.num', {}, comet(), String(r.comets)), h('span.val.num', {}, h('i.coin'), String(r.coins))); })),
      h('footer', {}, st.host === me ? h('button.btn', { onclick: () => G.say('lobby') }, 'Retour au salon') : h('p.note', {}, 'L’hôte peut relancer une partie.'))));
  }
  return { chrono: majChrono, get cadran() { return C?.el; }, essai, manche, objet, resultats, finale };
}
