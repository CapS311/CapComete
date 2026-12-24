// Accueil, salon et boutons du coin de l'écran.
import { MAPS } from '/shared/maps.js';
import { MINI_TYPES } from '/shared/content.js';
import { MIN_TURNS, MAX_TURNS, TEST_TURNS } from '/shared/rules.js';
import { PERSOS } from '/shared/personnages.js';
import { comet } from '../icones.js';
import { DEVICES } from '../input.js';
import { h, ecrire, montrer, pluriel, couleur, trait } from './commun.js';

const champ = (k, props) => { const el = h('input', { maxLength: 12, autocomplete: 'off', ...props }); el.dataset.k = k; return el; };
const NIVEAUX = ['Tranquilles', 'Normaux', 'Coriaces'], BONUS = [['toutes', 'Toutes'], ['classique', 'Classiques'], ['aucune', 'Aucune']];

export function creerMenus(G) {
  let plus = false; // réglages détaillés dépliés
  function accueil() {
    const invite = (new URLSearchParams(location.search).get('salon') || '').slice(0, 4).toUpperCase(), creer = () => G.say('create', { name: G.nom, perso: G.perso }), code = champ('code', { className: 'code-in num', maxLength: 4, placeholder: 'CODE', value: invite, 'aria-label': 'Code du salon', oninput: () => maj() });
    const nom = champ('nom', { value: G.nom, placeholder: 'Ton pseudo', oninput: (e) => { G.nom = e.target.value; } }), rejoindre = () => (code.value.trim().length === 4 ? G.say('join', { name: G.nom, perso: G.perso, code: code.value.trim() }) : code.focus()), va = h('button.btn.alt', { onclick: rejoindre }, 'Rejoindre'), neuf = h('button.btn.grand', { onclick: creer }, 'Créer un salon');
    const maj = () => { const pret = code.value.trim().length === 4; va.classList.toggle('alt', !pret); neuf.classList.toggle('alt', pret); }; maj();
    code.addEventListener('keydown', (e) => { if (e.key === 'Enter') rejoindre(); }); nom.addEventListener('keydown', (e) => { if (e.key === 'Enter') (code.value.trim().length === 4 ? rejoindre : creer)(); });
    return h('div.home', {}, h('h1.logo', {}, 'Cap', h('span', {}, 'Comète')), h('div.sheet', {}, h('label', {}, 'Pseudo', nom), neuf, h('div.ou', {}, 'ou rejoins des amis'), h('div.row', {}, code, va), h('p.error', { role: 'alert' }, G.erreur)));
  }

  function joueur(p, hote, s) {
    const { st, mine } = G, mien = mine.has(p.pid), suivante = () => { for (let i = 1; i < 8; i++) { const c = (p.color + i) % 8, o = st.players.find((q) => q.color === c); if (!o || o.bot) return G.say('color', { pid: p.pid, color: c }); } };
    const nom = mien ? champ(`n${p.pid}`, { value: p.name, 'aria-label': 'Pseudo', onchange: (e) => G.say('rename', { pid: p.pid, name: e.target.value }) }) : h('span.name', {}, p.name);
    const dev = mien && h('select', { 'aria-label': 'Commandes', onchange: (e) => { G.devs[p.pid] = e.target.value; e.target.blur(); } }, DEVICES.filter(([d]) => d !== 'auto' || mine.size === 1).map(([d, l]) => h('option', { value: d, selected: G.devs[p.pid] === d }, l))); if (dev) dev.dataset.k = `d${p.pid}`;
    const avance = s.mode === 'plateau' && (p.head || (plus && hote)) ? h(`${hote ? 'button' : 'span'}.head`, { title: 'Avantage : comètes au départ', onclick: hote ? () => G.say('head', { pid: p.pid }) : null }, comet(), `+${p.head}`) : null;
    return h(`li${mien ? '.mien' : ''}`, { c: couleur(p) }, mien ? h('button.face-btn', { title: 'Changer de couleur', 'aria-label': 'Changer de couleur', onclick: suivante }, G.face(p)) : G.face(p), nom, mien ? null : h('small', {}, p.bot ? 'Bot' : 'En ligne'), avance,
      (mien && mine.size > 1) || (p.bot && hote) ? h('button.x', { title: 'Retirer', 'aria-label': `Retirer ${p.name}`, onclick: () => G.say('remove', { pid: p.pid }) }, '×') : null,
      mien ? h('div.reglage', {}, h('div.persos', { role: 'group', 'aria-label': 'Personnage' }, [{ id: null, nom: 'Classique' }, ...PERSOS].map((q) => h('button.pick', { 'aria-pressed': (p.perso ?? null) === q.id, onclick: () => G.choisirPerso(p, q) }, h('img', { src: G.world.portrait(p.color, q.id), alt: '' }), q.nom))), dev) : null);
  }
  function salon() {
    const { st } = G, hote = st.host === G.me, s = st.settings, set = (o) => G.say('settings', o), libres = 8 - st.players.length, local = /^(localhost|127\.)/.test(location.hostname), carte = MAPS.find((m) => m.id === s.map), rangee = (titre, ...k) => h('div.reglages', {}, h('b', {}, titre), ...k);
    const bouton = (l, on, faire, props = {}) => h('button.pick', { 'aria-pressed': on, disabled: !hote, onclick: faire, ...props }, l), types = Object.keys(MINI_TYPES).filter((k) => s.types.includes(k)), resume = [`Bots ${NIVEAUX[s.level].toLowerCase()}`, types.length === 4 ? 'tous les mini-jeux' : `${types.length} types de mini-jeux`, s.mode === 'plateau' ? `comètes bonus : ${BONUS.find(([v]) => v === s.bonus)[1].toLowerCase()}` : null].filter(Boolean).join(' · ');
    return h('div.lobby', {}, h('section.sheet', {},
      h('div.entete', {}, h('div', {}, h('small', {}, 'Code du salon'), h('div.num.code', {}, st.code)), h('button.btn.alt.small', { onclick: async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(`${location.origin}/?salon=${st.code}`); b.replaceChildren(trait('oui'), 'Lien copié'); } catch { b.textContent = 'Copie impossible'; } } }, trait('lien'), 'Copier le lien')),
      local ? h('small', {}, `Ce lien ne marche que sur cet ordinateur. Pour inviter tes amis, lance ${/Mac/.test(navigator.platform) ? 'inviter-des-amis.command' : 'inviter-des-amis.cmd'} et ouvre l’adresse affichée.`) : null,
      h('ul.who', {}, st.players.map((p) => joueur(p, hote, s))),
      libres ? h('div.places', {}, h('small', {}, `${pluriel(libres, 'place')} ${libres > 1 ? 'libres' : 'libre'}`), h('button.btn.alt.small', { onclick: () => G.say('addLocal', {}) }, trait('plus'), 'Joueur sur cet écran'), hote ? h('button.btn.alt.small', { onclick: () => G.say('addBot') }, trait('plus'), 'Bot') : null) : h('small.complet', {}, 'Le salon est complet.')),
    h('section.sheet', {}, h('div.defile', {}, h('h2', {}, hote ? 'La partie' : 'L’hôte choisit la partie'),
      h('div.seg', {}, [['plateau', 'Plateau'], ['mini', 'Mini-jeux seuls']].map(([v, l]) => bouton(l, s.mode === v, () => set({ mode: v })))),
      h('div.maps', {}, MAPS.map((m) => h('button.pick', { 'aria-pressed': s.map === m.id, disabled: !hote, title: m.desc, onclick: () => set({ map: m.id }) }, h('span.swatch', { style: m.scene === 'brume' ? 'background:url(/icones/carte-brumebourg.webp) 74% 14%/230%' : m.scene === 'shibuya' ? 'background:url(/icones/carte-shibuya.webp) center/cover' : `background:linear-gradient(${m.theme.sky[0]},${m.theme.sky[1]} 45%,${m.theme.ground} 46% 72%,${m.theme.sea} 73%)` }), m.name))), h('small', {}, carte.desc),
      s.mode === 'mini' ? rangee('Mini-jeux', h('div.seg', {}, [3, 5, 10, 15, 20].map((n) => bouton(String(n), s.turns === n, () => set({ turns: n })))))
        : rangee('Tours', h('div.seg', {}, h('button.pick', { 'aria-label': 'Un tour de moins', disabled: !hote || s.turns <= MIN_TURNS, onclick: () => set({ turns: s.turns - 1 }) }, '−'), h('output.num', {}, String(s.turns)), h('button.pick', { 'aria-label': 'Un tour de plus', disabled: !hote || s.turns >= MAX_TURNS, onclick: () => set({ turns: Math.max(MIN_TURNS, s.turns + 1) }) }, '+'), [10, 20, 30].map((n) => bouton(String(n), s.turns === n, () => set({ turns: n }))), bouton('Essai', s.turns === TEST_TURNS, () => set({ turns: TEST_TURNS }), { title: `Partie d’essai de ${TEST_TURNS} tours, hors règles` }))),
      h('button.deplier', { 'aria-expanded': plus, onclick: () => { plus = !plus; G.render(); } }, h('b', {}, plus ? 'Moins de réglages' : 'Plus de réglages'), plus ? null : h('small', {}, resume)),
      plus ? [rangee('Bots', h('div.seg', {}, NIVEAUX.map((l, i) => bouton(l, s.level === i, () => set({ level: i }))))), rangee('Mini-jeux', h('div.seg.deux', {}, Object.entries(MINI_TYPES).map(([k, l]) => bouton(l, s.types.includes(k), () => set({ types: s.types.includes(k) ? s.types.filter((x) => x !== k) : [...s.types, k] }), { disabled: !hote || (s.types.length === 1 && s.types[0] === k) })))),
        s.mode === 'plateau' ? rangee('Comètes bonus', h('div.seg', {}, BONUS.map(([v, l]) => bouton(l, s.bonus === v, () => set({ bonus: v }))))) : null, s.mode === 'plateau' && hote ? h('small', {}, 'Les boutons « +0 » à côté des joueurs donnent des comètes d’avance.') : null] : null),
      hote ? h('button.btn.grand', { disabled: st.players.length < 2, onclick: () => G.say('start') }, st.players.length < 2 ? 'Ajoute au moins un joueur' : 'Lancer la partie') : h('p.note', {}, 'L’hôte lance la partie quand tout le monde est là.')));
  }

  // Boutons ronds, toujours au même endroit.
  function coin({ carte, regles, son, muet }) {
    const rond = (nom, titre, faire) => { const b = h('button.rond', { onclick: (e) => { e.currentTarget.blur(); faire(); } }, trait(nom), h('span.bulle', {}, titre)); b.nomme = (n, t) => { if (b.vu === n + t) return; b.vu = n + t; b.firstChild.replaceWith(trait(n)); ecrire(b.lastChild, t); b.setAttribute('aria-label', t); }; b.nomme(nom, titre); return b; };
    const c = rond('carte', 'Carte (M)', carte), r = rond('regles', 'Règles', regles), s = rond('son', 'Couper le son', () => { son(); maj(); }), p = rond('plein', 'Plein écran', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => {}));
    function maj() { montrer(c, G.ecran === 'board'); c.nomme('carte', G.world.overview ? 'Retour au plateau (M)' : 'Carte (M)'); c.classList.toggle('actif', !!G.world.overview); s.nomme(muet() ? 'muet' : 'son', muet() ? 'Remettre le son' : 'Couper le son'); p.nomme(document.fullscreenElement ? 'reduire' : 'plein', document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'); }
    document.addEventListener('fullscreenchange', maj); document.getElementById('corner').append(c, r, s, p); return maj;
  }
  return { accueil, salon, coin };
}
