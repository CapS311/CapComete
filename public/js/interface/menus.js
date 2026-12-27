// Accueil, salon, casier et boutons du coin de l'écran. La scène en 3D derrière est dans ../salon3d.js.
import { creerSon } from './son.js';
import { MAPS } from '/shared/maps.js';
import { MINI_TYPES, COLORS } from '/shared/content.js';
import { MIN_TURNS, MAX_TURNS, TEST_TURNS } from '/shared/rules.js';
import { PERSOS, CLASSIQUES, allure } from '/shared/personnages.js';
import { KARTS, MAPS_KART, kartJoueur } from '/shared/karts.js';
import { comet } from '../icones.js';
import { DEVICES } from '../input.js';
import { EMOTES } from '/shared/emotes.js';
import { DEMARCHES } from '/shared/style.js';
import { creerRoue } from './roue.js';
import { creerGalerie } from './galerie.js';
import { h, ecrire, montrer, pluriel, couleur, trait, TOUCHES, aManette, enPlein, basculerPlein } from './commun.js';

const champ = (k, props) => { const el = h('input', { maxLength: 12, autocomplete: 'off', ...props }); el.dataset.k = k; return el; };
const NIVEAUX = ['Tranquilles', 'Normaux', 'Coriaces'], BONUS = [['toutes', 'Toutes'], ['classique', 'Classiques'], ['aucune', 'Aucune']];

export function creerMenus(G) {
  let onglet = 'skin', place = 0, montre = ''; const haut = {}; // casier : onglet ouvert, part de la roue à remplir, onglet déjà montré en 3D, et défilement de chaque onglet
  let ou = null, plus = false, vue = null, qui = null, avant = null, R = null; // plus : réglages détaillés dépliés ; vue : null, 'casier', 'reglages' ou 'galerie' ; qui : le joueur dont le casier est ouvert
  const scene = () => (G.world.arena?.id === 'salon' ? G.world.arena : null), moi = () => (G.st ? Math.min(...G.mine) : 0), ouvrir = (v, pid) => { if (v !== 'casier' || vue !== 'casier') onglet = 'skin'; vue = v; qui = pid ?? moi(); if (scene()) scene().tourne = 0; G.render(); };
  const galerie = creerGalerie(G);
  // Le personnage affiché dans le casier : un joueur de cet écran, ou soi-même avant d'entrer dans un salon.
  const habille = () => (G.st ? G.player(G.mine.has(qui) ? qui : moi()) : { pid: 0, name: G.nom, color: G.couleur, perso: G.perso, style: G.styleDe(G.perso) });
  const nomAllure = (p) => (PERSOS.find((q) => q.id === p.perso) ?? CLASSIQUES[allure(p.perso, p.color)]).nom, bougeur = () => { const el = h('div.tourner', { title: 'Glisse pour tourner ton personnage' }); let x = null; el.addEventListener('pointerdown', (e) => { x = e.clientX; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', (e) => { if (x === null || !scene()) return; scene().tourne += (e.clientX - x) * 0.012; x = e.clientX; }); el.addEventListener('pointerup', () => { x = null; }); return el; };
  const boutonCasier = (p) => h('button.btn.alt.ouvre-casier', { 'aria-label': 'Ouvrir le casier', onclick: () => ouvrir('casier', p.pid) }, G.face(p), h('span', {}, h('b', {}, 'Casier'), h('small', {}, nomAllure(p))), h('i.touche-casier', {}, aManette('auto') ? TOUCHES.carte('auto') : null));

  // ---------- Casier : le skin (couleur, pseudo), puis ses réglages : démarche, emote de victoire, roue d'emotes ----------
  const ONGLETS = [['skin', 'Skin'], ['demarche', 'Démarche'], ['victoire', 'Victoire'], ['roue', 'Roue']], essaie = (nom) => { if (scene()) scene().apercu = nom === 'marche' ? nom : nom ? { nom, t: 0, n: `essai-${performance.now()}` } : null; };
  function casier() {
    const { st, mine } = G, p = habille(), style = p.style ?? G.styleDe(p.perso), regle = (o, nom) => { essaie(nom); G.choisirStyle(p, o); }, ici = p.perso ?? `c${allure(null, p.color)}`, saute = () => scene()?.entree(p.pid), prend = (q) => { if (q.id === ici) return saute(); G.choisirPerso(p, q.id); };
    const tenue = (q, ami) => h(`button.tenue${ami ? '.ami' : ''}`, { 'aria-pressed': q.id === ici, onclick: () => prend(q), c: couleur(p) }, h('img', { src: G.world.portrait(p.color, q.id), alt: '' }), h('b', {}, q.nom));
    const teinte = (c, i) => { const o = st?.players.find((q) => q.color === i && q.pid !== p.pid), prise = o && !o.bot; return h('button.teinte', { 'aria-pressed': p.color === i, 'aria-label': prise ? `Couleur prise par ${o.name}` : `Couleur ${i + 1}`, title: prise ? `Prise par ${o.name}` : '', disabled: !!prise, style: `background:${c}`, onclick: () => p.color !== i && G.choisirCouleur(p, i) }); };
    const nom = champ('nom', { value: p.name, placeholder: 'Ton pseudo', 'aria-label': 'Pseudo' }); nom.addEventListener(st ? 'change' : 'input', () => (st ? G.say('rename', { pid: p.pid, name: nom.value }) : (G.nom = nom.value))); nom.addEventListener('keydown', (e) => { if (e.key === 'Enter') nom.blur(); });
    const dev = st && h('select', { 'aria-label': 'Commandes', onchange: (e) => { G.devs[p.pid] = e.target.value; e.target.blur(); } }, DEVICES.filter(([d]) => d !== 'auto' || mine.size === 1).map(([d, l]) => h('option', { value: d, selected: G.devs[p.pid] === d }, l)));
    const famille = (q) => q.variante ?? q.id, moi = PERSOS.find((q) => q.id === ici), parents = PERSOS.filter((q) => !q.variante), tenues = moi ? PERSOS.filter((q) => famille(q) === famille(moi)) : [];
    const carte = (icone, nom, on, faire) => h('button.carte-choix', { 'aria-pressed': on, onclick: faire }, trait(icone), h('b', {}, nom));
    const pages = {
      skin: () => [h('h3', {}, 'Personnage'), h('div.tenues', { role: 'group', 'aria-label': 'Personnage' }, parents.map((q) => tenue(moi && famille(moi) === q.id ? { ...moi, nom: q.nom } : q, true))), tenues.length > 1 ? [h('h3', {}, 'Ses tenues'), h('div.tenues', { role: 'group', 'aria-label': 'Ses tenues' }, tenues.map((q) => tenue(q, true)))] : null,
        h('h3', {}, 'Couleur'), h('div.teintes', { role: 'group', 'aria-label': 'Couleur' }, COLORS.map(teinte)), h('div.reglages', {}, h('b', {}, 'Pseudo'), nom), dev ? h('div.reglages', {}, h('b', {}, 'Commandes'), dev) : null],
      demarche: () => [h('p.dit', {}, `Comment ${nomAllure(p)} marche et court.`), h('div.choix', { role: 'group', 'aria-label': 'Démarche' }, DEMARCHES.map((d) => carte(`marche-${d.id}`, d.nom, style.demarche === d.id, () => regle({ demarche: d.id }, 'marche'))))],
      victoire: () => [h('p.dit', {}, `L’emote que ${nomAllure(p)} fait à chaque mini-jeu gagné.`), h('div.choix', { role: 'group', 'aria-label': 'Emote de victoire' }, EMOTES.map((e) => carte(e.id, e.nom, style.favori === e.id, () => regle({ favori: e.id }, e.id))))],
      roue: () => {
        const r = creerRoue({ quand: (i) => { place = i; r.viser(i); essaie(style.roue[i]); } }); r.remplir(style.roue); r.viser(place);
        const met = (id) => { const l = [...style.roue], j = l.indexOf(id); if (j >= 0) l[j] = l[place]; l[place] = id; regle({ roue: l }, id); }; // déjà dans la roue : les deux emotes échangent leur place
        return [h('p.dit', {}, 'Choisis une part, puis l’emote à y mettre. En jeu : ', TOUCHES.emote('auto')), r.el, h('div.choix', { role: 'group', 'aria-label': 'Emotes' }, EMOTES.map((e) => { const b = carte(e.id, e.nom, style.roue[place] === e.id, () => met(e.id)); b.classList.toggle('dedans', style.roue.includes(e.id)); return b; }))];
      },
    };
    if (montre !== `${onglet} ${p.pid}` || avant !== 'casier') { montre = `${onglet} ${p.pid}`; essaie(onglet === 'demarche' ? 'marche' : onglet === 'victoire' ? style.favori : null); }
    const page = h('div.defile', { onscroll: (e) => { haut[onglet] = e.currentTarget.scrollTop; } }, pages[onglet]()); requestAnimationFrame(() => { page.scrollTop = haut[onglet] ?? 0; });
    return h('section.sheet.casier', {}, h('header', {}, h('h2', {}, 'Casier'), mine?.size > 1 ? h('div.a-qui', {}, [...mine].map((pid) => { const o = G.player(pid); return o && h('button.face-btn', { 'aria-pressed': pid === p.pid, 'aria-label': `Casier de ${o.name}`, onclick: () => ouvrir('casier', pid) }, G.face(o)); })) : null),
      h('div.seg.onglets-casier', { role: 'tablist' }, ONGLETS.map(([id, l]) => h('button.pick', { role: 'tab', 'aria-pressed': onglet === id, 'aria-selected': onglet === id, onclick: () => { onglet = id; G.render(); } }, l))), page,
      h('button.btn.grand', { onclick: () => ouvrir(null) }, 'C’est tout bon !'));
  }

  // ---------- Kart (Roquettes) ----------
  const nomKart = (p) => KARTS.find((k) => k.id === kartJoueur(p.kart)).nom, avecKart = (s) => MAPS_KART.has(s.map) && s.mode === 'plateau';
  function garage() {
    const { mine } = G, p = habille(), ici = kartJoueur(p.kart), autres = G.st.players.filter((q) => q.pid !== p.pid);
    return h('section.sheet.garage', {}, h('header', {}, h('h2', {}, 'Ton kart'), mine.size > 1 ? h('div.a-qui', {}, [...mine].map((pid) => { const o = G.player(pid); return o && h('button.face-btn', { 'aria-pressed': pid === p.pid, 'aria-label': `Kart de ${o.name}`, onclick: () => ouvrir('kart', pid) }, G.face(o)); })) : null),
      h('div.defile', {}, h('div.karts', { role: 'group', 'aria-label': 'Kart' }, KARTS.map((k) => h('button.tenue.kart', { 'aria-pressed': k.id === ici, title: k.desc, c: couleur(p), onclick: () => G.choisirKart(p, k.id) }, h('img', { src: G.world.vignetteKart(k.id, p.color), alt: '' }), h('b', {}, k.nom), h('small', {}, k.desc)))),
        autres.length ? h('h3', {}, 'Les autres') : null, h('div.karts-autres', {}, autres.map((q) => h('span', { c: couleur(q) }, h('img', { src: G.world.vignetteKart(kartJoueur(q.kart), q.color), alt: '' }), h('span', {}, h('b', {}, q.name), h('small', {}, nomKart(q))))))),
      h('button.btn.grand', { onclick: () => ouvrir(null) }, 'C’est tout bon !'));
  }
  const boutonKart = (p) => h('button.btn.alt.ouvre-kart', { 'aria-label': 'Choisir ton kart', onclick: () => ouvrir('kart', p.pid) }, h('img', { src: G.world.vignetteKart(kartJoueur(p.kart), p.color), alt: '' }), h('span', {}, h('b', {}, 'Ton kart'), h('small', {}, nomKart(p))));

  const arrive = (lieu) => { if (ou !== lieu) { ou = lieu; vue = null; } }; // on entre dans un salon ou on en sort : retour à la scène
  function accueil() {
    arrive('accueil');
    if (vue === 'casier') { regler('casier'); return h('div.home.ouvert', {}, bougeur(), neuf(casier(), 'casier')); } regler('accueil');
    const invite = (new URLSearchParams(location.search).get('salon') || '').slice(0, 4).toUpperCase(), entrer = () => ({ name: G.nom, perso: G.perso, kart: localStorage.getItem('kart') }), creer = () => G.say('create', entrer()), code = champ('code', { className: 'code-in num', maxLength: 4, placeholder: 'CODE', value: invite, 'aria-label': 'Code du salon', oninput: () => maj() });
    const nom = champ('nom', { value: G.nom, placeholder: 'Ton pseudo', oninput: (e) => { G.nom = e.target.value; } }), rejoindre = () => (code.value.trim().length === 4 ? G.say('join', { ...entrer(), code: code.value.trim() }) : code.focus()), va = h('button.btn.alt', { onclick: rejoindre }, 'Rejoindre'), cree = h('button.btn.grand', { onclick: creer }, 'Créer un salon');
    const maj = () => { const pret = code.value.trim().length === 4; va.classList.toggle('alt', !pret); cree.classList.toggle('alt', pret); }; maj();
    code.addEventListener('keydown', (e) => { if (e.key === 'Enter') rejoindre(); }); nom.addEventListener('keydown', (e) => { if (e.key === 'Enter') (code.value.trim().length === 4 ? rejoindre : creer)(); });
    return h('div.home', {}, h('div.entree-jeu', {}, h('h1.logo', {}, 'Cap', h('span', {}, 'Comète')), neuf(h('div.sheet', {}, h('label', {}, 'Pseudo', nom), cree, h('div.ou', {}, 'ou rejoins des amis'), h('div.row', {}, code, va), h('p.error', { role: 'alert' }, G.erreur)), 'accueil')), h('div.sous-perso', {}, boutonCasier(habille())));
  }
  // La scène suit l'écran affiché ; un panneau déjà ouvert ne rejoue pas son arrivée.
  function regler(v) { const s = scene(); if (s) { s.vue = v; s.cible = habille()?.pid; s.ranger(); } }
  const neuf = (el, cle) => { if (avant === cle) el.classList.add('deja'); avant = cle; return el; };

  // ---------- Salon ----------
  function plaque(p, hote, s) {
    const mien = G.mine.has(p.pid), avance = s.mode === 'plateau' && (p.head || (plus && vue === 'reglages' && hote)) ? h(`${hote ? 'button' : 'span'}.head`, { title: 'Avantage : étoiles au départ', onclick: hote ? () => G.say('head', { pid: p.pid }) : null }, comet(), `+${p.head}`) : null;
    const el = h(`div.plaque${mien ? '.mien' : ''}`, { c: couleur(p) }, h('b', {}, p.name), !p.bot && p.cid === G.st.host && !G.st.players.some((q) => q.cid === p.cid && q.pid < p.pid) ? h('span.hote', { title: 'Hôte du salon' }, 'Hôte') : p.bot ? h('small', {}, 'Bot') : null, avance, (mien && G.mine.size > 1) || (p.bot && hote) ? h('button.x', { title: 'Retirer', 'aria-label': `Retirer ${p.name}`, onclick: () => G.say('remove', { pid: p.pid }) }, '×') : null); el.pid = p.pid; return el;
  }
  function salon() {
    arrive(G.st.code);
    const { st } = G, hote = st.host === G.me, s = st.settings, libres = 8 - st.players.length, local = /^(localhost|127\.)/.test(location.hostname), carte = MAPS.find((m) => m.id === s.map); if (vue === 'casier') { regler('casier'); R = null; return h('div.lobby.ouvert', {}, bougeur(), neuf(casier(), 'casier')); } if ((vue === 'galerie' && !hote) || (vue === 'kart' && !avecKart(s))) vue = null; regler(vue === 'galerie' || vue === 'kart' ? 'reglages' : vue ?? 'scene');
    const types = Object.keys(MINI_TYPES).filter((k) => s.types.includes(k)), resume = [`bots ${NIVEAUX[s.level].toLowerCase()}`, types.length === 4 ? 'tous les mini-jeux' : `${types.length} types de mini-jeux`].join(', ');
    R = { plaques: st.players.map((p) => plaque(p, hote, s)), ajouts: hote && libres ? (scene()?.libres ?? []).slice(0, libres).map((l) => { const b = h('button.rond.ajout-bot', { 'aria-label': 'Ajouter un bot', onclick: () => G.say('addBot') }, trait('plus'), h('span.bulle', {}, 'Ajouter un bot')); b.lieu = l; return b; }) : [] };
    const code = h('section.sheet.code-salon', {}, h('div', {}, h('small', {}, 'Code du salon'), h('div.num.code', {}, st.code)), h('button.btn.alt.small', { onclick: async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(`${location.origin}/?salon=${st.code}`); b.replaceChildren(trait('oui'), 'Lien copié'); } catch { b.textContent = 'Copie impossible'; } } }, trait('lien'), 'Copier le lien'), local ? h('small.local', {}, `Ce lien ne marche que sur cet ordinateur. Pour inviter tes amis, lance ${/Mac/.test(navigator.platform) ? 'inviter-des-amis.command' : 'inviter-des-amis.cmd'} et ouvre l’adresse affichée.`) : null);
    const ecran = h('div.bas-gauche', {}, G.mine.size ? boutonCasier(G.player(moi())) : null, libres ? h('button.btn.alt.small', { onclick: () => G.say('addLocal', {}) }, trait('plus'), 'Joueur sur cet écran') : null, libres ? h('small.astuce', {}, 'Une autre manette ? Appuie sur', TOUCHES.pret('g0')) : null);
    const lancer = hote ? h('button.btn.grand.lancer', { disabled: st.players.length < 2, onclick: () => G.say('start') }, st.players.length < 2 ? 'Ajoute au moins un joueur' : 'Lancer la partie') : h('p.attend', {}, 'L’hôte lance la partie quand tout le monde est là.');
    const partie = vue === 'kart' ? neuf(garage(), 'kart') : vue === 'galerie' ? neuf(galerie(() => ouvrir(null)), 'galerie') : vue === 'reglages' ? neuf(reglages(hote, s, carte), 'reglages') : neuf(h('div.partie', {}, h('button.sheet.resume', { 'aria-label': hote ? 'Régler la partie' : 'Voir la partie', onclick: () => ouvrir('reglages') }, vignetteCarte(carte), h('span', {}, h('b', {}, s.mode === 'mini' ? 'Mini-jeux seuls' : carte.name), h('small', {}, `${s.mode === 'mini' ? pluriel(s.turns, 'mini-jeu').replace('jeus', 'jeux') : pluriel(s.turns, 'tour')}, ${resume}`)), h('em', {}, hote ? 'Modifier' : 'Voir')), avecKart(s) && G.mine.size ? boutonKart(G.player(moi())) : null, hote ? h('button.btn.alt', { onclick: () => ouvrir('galerie') }, 'Tous les mini-jeux') : null, hote ? h('button.btn.alt', { onclick: () => G.say('playtest') }, 'Playtest de la map') : null, hote ? h('button.btn.alt', { onclick: () => { G.veutAtelier = true; G.say('playtest'); } }, 'PNJ et décors de la map') : null, lancer), 'partie');
    return h('div.lobby', {}, h('div.plaques', {}, R.plaques, R.ajouts), code, ecran, partie);
  }
  const vignetteCarte = (m) => h('span.swatch', { style: m.scene === 'brume' ? 'background:url(/icones/carte-brumebourg.webp) 74% 14%/230%' : m.scene === 'shibuya' ? 'background:url(/icones/carte-shibuya.webp) center/cover' : m.scene === 'roquettes' ? 'background:url(/icones/carte-roquettes.webp) center/cover' : `background:linear-gradient(${m.theme.sky[0]},${m.theme.sky[1]} 45%,${m.theme.ground} 46% 72%,${m.theme.sea} 73%)` });
  function reglages(hote, s, carte) {
    const set = (o) => G.say('settings', o), rangee = (titre, ...k) => h('div.reglages', {}, h('b', {}, titre), ...k), bouton = (l, on, faire, props = {}) => h('button.pick', { 'aria-pressed': on, disabled: !hote, onclick: faire, ...props }, l);
    return h('section.sheet.la-partie', {}, h('header', {}, h('h2', {}, hote ? 'La partie' : 'L’hôte choisit la partie')), h('div.defile', {},
      h('div.seg', {}, [['plateau', 'Plateau'], ['mini', 'Mini-jeux seuls']].map(([v, l]) => bouton(l, s.mode === v, () => set({ mode: v })))),
      h('div.maps', {}, MAPS.map((m) => h('button.pick', { 'aria-pressed': s.map === m.id, disabled: !hote, title: m.desc, onclick: () => set({ map: m.id }) }, vignetteCarte(m), m.name))), h('small', {}, carte.desc),
      s.mode === 'mini' ? rangee('Mini-jeux', h('div.seg', {}, [3, 5, 10, 15, 20].map((n) => bouton(String(n), s.turns === n, () => set({ turns: n })))))
        : rangee('Tours', h('div.seg', {}, h('button.pick', { 'aria-label': 'Un tour de moins', disabled: !hote || s.turns <= MIN_TURNS, onclick: () => set({ turns: s.turns - 1 }) }, '−'), h('output.num', {}, String(s.turns)), h('button.pick', { 'aria-label': 'Un tour de plus', disabled: !hote || s.turns >= MAX_TURNS, onclick: () => set({ turns: Math.max(MIN_TURNS, s.turns + 1) }) }, '+'), [10, 20, 30].map((n) => bouton(String(n), s.turns === n, () => set({ turns: n }))), bouton('Essai', s.turns === TEST_TURNS, () => set({ turns: TEST_TURNS }), { title: `Partie d’essai de ${TEST_TURNS} tours, hors règles` }))),
      h('button.deplier', { 'aria-expanded': plus, 'aria-label': 'Plus ou moins de réglages', onclick: () => { plus = !plus; G.render(); } }, h('b', {}, plus ? 'Moins de réglages' : 'Plus de réglages'), plus ? null : h('small', {}, `Niveau des bots, types de mini-jeux${s.mode === 'plateau' ? ', étoiles bonus' : ''}`)),
      plus ? [rangee('Bots', h('div.seg', {}, NIVEAUX.map((l, i) => bouton(l, s.level === i, () => set({ level: i }))))), rangee('Mini-jeux', h('div.seg.deux', {}, Object.entries(MINI_TYPES).map(([k, l]) => bouton(l, s.types.includes(k), () => set({ types: s.types.includes(k) ? s.types.filter((x) => x !== k) : [...s.types, k] }), { disabled: !hote || (s.types.length === 1 && s.types[0] === k) })))),
        s.mode === 'plateau' ? rangee('Étoiles bonus', h('div.seg', {}, BONUS.map(([v, l]) => bouton(l, s.bonus === v, () => set({ bonus: v }))))) : null, s.mode === 'plateau' && hote ? h('small', {}, 'Les boutons « +0 » sous les joueurs donnent des étoiles d’avance.') : null] : null),
      h('button.btn.grand', { onclick: () => ouvrir(null) }, 'C’est tout bon !'));
  }
  // À chaque image : les plaques suivent les personnages.
  function tic() {
    const s = scene(); if (!s || !R || G.ecran !== 'lobby' || !R.plaques[0]?.isConnected) return; const pose = (el, v) => { if (!v) return; const [x, y] = G.world.project(v), t = `translate(-50%, 0) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; if (el.la !== t) el.style.transform = el.la = t; };
    for (const el of R.plaques) pose(el, s.pied(el.pid)); for (const b of R.ajouts) pose(b, s.place3d(b.lieu));
  }

  // Boutons ronds, toujours au même endroit.
  function coin({ carte, regles, muet, menu }) {
    const rond = (nom, titre, faire) => { const b = h('button.rond', { onclick: (e) => { e.currentTarget.blur(); faire(); } }, trait(nom), h('span.bulle', {}, titre)); b.nomme = (n, t) => { if (b.vu === n + t) return; b.vu = n + t; b.firstChild.replaceWith(trait(n)); ecrire(b.lastChild, t); b.setAttribute('aria-label', t); }; b.nomme(nom, titre); return b; };
    const c = rond('carte', 'Carte (M)', carte), r = rond('regles', 'Règles', regles), s = rond('son', 'Son et musique', () => son.ouvrir()), son = creerSon(h, s, () => maj()), p = rond('plein', 'Plein écran', basculerPlein), m = rond('menu', 'Menu (Échap)', menu);
    function maj() { montrer(c, G.ecran === 'board'); c.nomme('carte', G.world.overview ? 'Retour au plateau (M)' : 'Carte (M)'); c.classList.toggle('actif', !!G.world.overview); s.nomme(muet() ? 'muet' : 'son', 'Son et musique'); p.nomme(enPlein() ? 'reduire' : 'plein', enPlein() ? 'Quitter le plein écran' : 'Plein écran'); }
    c.classList.add('ouvre-carte'); document.addEventListener('fullscreenchange', maj); document.getElementById('corner').append(c, r, s, p, m, son.el); return maj;
  }
  return { accueil, salon, coin, tic, galerie() { ou = G.st.code; vue = 'galerie'; }, casier() { if (G.ecran === 'home' || G.ecran === 'lobby') ouvrir(vue === 'casier' ? null : 'casier'); }, retour() { if (vue) ouvrir(null); }, tourner(x) { if (vue === 'casier' && scene()) scene().tourne += x; } };
}
