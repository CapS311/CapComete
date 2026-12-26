// Atelier de la map : la liste illustrée de tous les personnages et décors, puis la fiche de celui qu'on regarde. Rien n'est changé dans le jeu : chaque fiche est une demande pour Claude, enregistrée avec une photo de la vue.
import { ELEMENTS, GENRES, QUARTIERS, DECISIONS, FICHE_MAX, element } from '/shared/atelier.js';
import { PERSOS, CLASSIQUES } from '/shared/personnages.js';
import { COLORS } from '/shared/content.js';
import { h, ecrire, montrer, trait } from './commun.js';

const nu = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/’/g, "'"), VIDE = { decision: null, nouveauNom: '', perso: null, couleur: null, look: '', dit: '', role: '', changer: '' };
const CHAMPS = { nouveauNom: ['Son nouveau nom', 'Laisse vide pour garder le nom'], look: ['Son look', 'Chapeau, tenue, objet dans les mains…'], dit: ['Ce qu’il dit', 'Une phrase par ligne'], role: ['À quoi il sert', 'Ce qui se passe quand on arrive près de lui'], changer: ['Ce qu’il faut changer', 'Forme, couleur, taille, animation, place…'] };
const POUR = { pnj: ['nouveauNom', 'look', 'dit', 'role', 'changer'], animal: ['nouveauNom', 'look', 'dit', 'role', 'changer'], mobile: ['role', 'changer'], decor: ['role', 'changer'], nature: ['changer'], quartier: ['role', 'changer'], lieu: ['changer'] };
const TITRES = { decor: { role: 'À quoi ça sert' }, mobile: { role: 'À quoi ça sert' }, quartier: { role: 'Son ambiance, son histoire' }, lieu: { changer: 'Ce que tu veux ici' } };
const chose = { role: 'Ce qui se passe quand on arrive à côté' }, AIDES = { decor: chose, mobile: chose, quartier: { role: 'Ce qu’on doit y ressentir, ce qui s’y passe', changer: 'Ce qui manque, ce qui est de trop…' }, lieu: { changer: 'Un personnage, un décor, une animation…' } };

export function creerAtelier(G, scene) {
  const el = document.getElementById('atelier'), bulle = document.getElementById('bulle-pnj'), nomme = document.getElementById('nom-decor'), toile = document.getElementById('scene');
  let ouvert = false, fiches = {}, genre = 'pnj', quartier = '', cherche = '', haut = 0, cour = null, i = 0, F = null, envoyees = new Map(), images = new Map(), vu = new WeakMap(); // cour : élément regardé ; F : sa fiche en cours ; envoyees : photos qui attendent leur jeton
  const btn = (cls, faire, ...t) => h(`button.${cls}`, { onclick: faire }, ...t), actif = () => ouvert && G.st?.phase === 'board' && !!G.st.banc?.libre;
  el.addEventListener('keydown', (e) => e.stopPropagation());
  const oeil = new IntersectionObserver((L) => { for (const o of L) if (o.isIntersecting) { oeil.unobserve(o.target); const e = vu.get(o.target); scene.vignette(e, (cv) => { images.set(e.id, cv.toDataURL('image/jpeg', 0.82)); o.target.src = images.get(e.id); }); } }, { root: null, rootMargin: '120px' });

  function ouvrir() { if (ouvert || G.st?.phase !== 'board') return; ouvert = true; scene.ouvrir(); G.say('fiches'); page(); maj(); G.render(); }
  function fermer() { if (!ouvert) return; envoyer(true); ouvert = false; cour = F = null; scene.fermer(); images.clear(); maj(); G.render(); }

  // ---------- Fiche ----------
  const vraie = (f) => Object.fromEntries(Object.keys(VIDE).map((k) => [k, f?.[k] ?? VIDE[k]])), change = () => !!F && JSON.stringify(F.v) !== F.garde;
  function regarder(e, n = 0) {
    if (!e) return; if (cour?.id !== e.id) envoyer(true); const neuve = cour?.id !== e.id; cour = e; i = n; scene.choisir(e, n);
    if (neuve) { const v = vraie(fiches[e.id]); F = { v, garde: JSON.stringify(v), etat: null, bouton: null }; } essai(); page();
  }
  const essai = () => { if (scene.peutEssayer(cour)) scene.essayer(cour.id, F.v.perso !== null || F.v.couleur !== null ? { perso: F.v.perso, couleur: F.v.couleur } : null); };
  // seul : fiche quittée sans appuyer sur Enregistrer ; ce qui est écrit part quand même.
  function envoyer(seul = false) {
    if (!F || !cour || (seul && !change())) return; const f = F, e = cour, b = scene.boite(e, i), c = b?.getCenter(b.min.clone()); if (!f.v.decision && Object.entries(f.v).some(([k, v]) => k !== 'decision' && v !== null && v !== '')) f.v.decision = 'changer';
    f.garde = JSON.stringify(f.v); const place = innerWidth >= 1000 ? 1 - (el.firstChild.offsetWidth + 24) / innerWidth : 1; envoyees.set(e.id, { f, image: scene.photo(place) });
    G.say('fiche', { id: e.id, ...f.v, exemplaire: scene.nombre(e) > 1 ? i : null, position: c ? [c.x, c.y, c.z] : null, vue: scene.etatVue(), photo: true }); if (!seul) { ecrire(f.etat, 'Envoi…'); marquer(); }
  }
  async function recu(m) {
    const q = envoyees.get(m.id); envoyees.delete(m.id); if (!q) return; if (!m.ok) { q.f.garde = ''; if (F === q.f) { ecrire(q.f.etat, 'La demande n’a pas pu être enregistrée. Réessaie.'); marquer(); } return; }
    let photo = false; try { const im = await q.image; photo = !!im && (await fetch(`/photo/${m.photo}`, { method: 'POST', body: im })).ok; } catch { /* la demande est gardée, sans la photo */ }
    if (F === q.f) { ecrire(q.f.etat, photo ? 'C’est noté, avec la photo.' : 'C’est noté, mais sans la photo.'); marquer(); }
  }
  const marquer = () => { if (F?.bouton) F.bouton.disabled = !change() && !!fiches[cour.id]; for (const b of el.querySelectorAll('[data-dec]')) b.setAttribute('aria-pressed', b.dataset.dec === F?.v.decision); };
  function touche() { if (F.etat) ecrire(F.etat, ''); marquer(); }
  function champ(k) {
    const [titre, aide] = CHAMPS[k], une = k === 'nouveauNom', z = h(une ? 'input' : 'textarea', { maxLength: une ? 40 : FICHE_MAX, placeholder: AIDES[cour.genre]?.[k] ?? aide, value: F.v[k], oninput: () => { F.v[k] = z.value; touche(); } }); if (!une) z.rows = 2;
    z.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) envoyer(); }); return h('label', {}, h('b', {}, TITRES[cour.genre]?.[k] ?? titre), z);
  }
  function tenues() {
    const prend = (o) => { Object.assign(F.v, o); essai(); touche(); const n = tenues(); boite.replaceWith(n); }, c = F.v.couleur ?? 0;
    const tenue = (id, nom) => h('button.tenue', { 'aria-pressed': F.v.perso === id, c: COLORS[c], onclick: () => prend(id === null ? { perso: null, couleur: null } : { perso: id, couleur: c }) }, id === null ? h('span.actuel', {}, images.has(cour.id) ? h('img', { src: images.get(cour.id), alt: '' }) : null) : h('img', { src: G.world.portrait(c, id), alt: '' }), h('b', {}, nom));
    const boite = h('div.essayage', {}, h('b', {}, 'Son skin'), h('div.tenues', { role: 'group', 'aria-label': 'Skin' }, tenue(null, 'Actuel'), PERSOS.map((q) => tenue(q.id, q.nom)), CLASSIQUES.map((q) => tenue(q.id, q.nom))), F.v.perso !== null ? h('div.teintes', { role: 'group', 'aria-label': 'Couleur' }, COLORS.map((k, n) => h('button.teinte', { 'aria-pressed': n === c, 'aria-label': `Couleur ${n + 1}`, style: `background:${k}`, onclick: () => prend({ couleur: n }) }))) : null); return boite;
  }
  function fiche() {
    const e = cour, L = liste(), la = L.findIndex((q) => q.id === e.id), n = scene.nombre(e), va = (d) => regarder(L[(la + d + L.length) % L.length]); F.etat = h('p.etat-avis', { role: 'status' }); F.bouton = btn('btn', () => envoyer(), 'Enregistrer');
    return [h('header', {}, btn('rond', () => { envoyer(true); cour = F = null; scene.choisir(null); page(); }, trait('retour'), h('span.bulle', {}, 'Retour à la liste')), h('h2', {}, e.nom)),
      h('div.defile.fiche', {}, h('p.role-actuel', {}, h('b', {}, `${QUARTIERS[e.zone]}. `), e.quoi), n > 1 ? h('div.exemplaires', {}, btn('pick', () => regarder(e, (i + n - 1) % n), '‹'), h('span', {}, `Exemplaire ${i + 1} sur ${n}. Précise si ça vaut pour tous.`), btn('pick', () => regarder(e, (i + 1) % n), '›')) : null,
        e.genre === 'lieu' ? null : h('div.seg', { role: 'group', 'aria-label': 'Décision' }, Object.entries(DECISIONS).map(([k, l]) => { const b = btn(`pick.d-${k}`, () => { F.v.decision = F.v.decision === k ? null : k; touche(); }, l); b.dataset.dec = k; return b; })),
        scene.peutEssayer(e) ? tenues() : null, POUR[e.genre].map(champ)),
      h('footer', {}, F.etat, h('div', {}, la >= 0 && L.length > 1 ? [btn('btn.small.alt', () => va(-1), 'Précédent'), btn('btn.small.alt', () => va(1), 'Suivant')] : null, F.bouton))];
  }

  // ---------- Liste ----------
  const lieux = () => Object.values(fiches).filter((f) => f.genre === 'lieu').map((f) => ({ id: f.id, nom: f.changer?.split('\n')[0].slice(0, 40) || 'Un endroit de la map', genre: 'lieu', zone: 'ile' }));
  const tout = () => [...ELEMENTS, ...lieux()], liste = () => { const q = nu(cherche.trim()); return tout().filter((e) => (genre === 'notes' ? !!fiches[e.id] : genre === e.genre) && (!quartier || e.zone === quartier || genre === 'notes') && (!q || nu(`${e.nom} ${e.quoi ?? ''} ${fiches[e.id]?.nouveauNom ?? ''}`).includes(q))); };
  function cartes() {
    const L = liste(); if (!L.length) return [h('p.rien', {}, genre === 'notes' ? 'Aucune demande pour l’instant.' : 'Rien ici. Change de quartier ou de recherche.')];
    return L.map((e) => { const im = h('img', { alt: '' }), f = fiches[e.id]; if (images.has(e.id)) im.src = images.get(e.id); else if (e.genre !== 'lieu') { vu.set(im, e); oeil.observe(im); } return h('button.element', { onclick: () => regarder(element(e.id) ?? scene.endroit(e.id)) }, h('span', {}, im, f ? h(`em.d-${f.decision ?? 'changer'}`, {}, f.decision ? DECISIONS[f.decision] : 'Noté') : null), h('b', {}, f?.nouveauNom || e.nom)); });
  }
  function catalogue() {
    const grille = h('div.defile.elements', { onscroll: (e) => { haut = e.currentTarget.scrollTop; } }, cartes()), refaire = () => { haut = 0; scene.attente.length = 0; grille.replaceChildren(...cartes()); grille.scrollTop = 0; for (const b of filtres.children) b.setAttribute('aria-pressed', b.dataset.g === genre); };
    const nb = Object.keys(fiches).length, filtres = h('div.filtres', { role: 'group', 'aria-label': 'Type' }, [...Object.entries(GENRES), ['notes', nb ? `Mes demandes (${nb})` : 'Mes demandes']].map(([k, l]) => { const b = btn('pick', () => { genre = k; refaire(); }, l); b.dataset.g = k; b.setAttribute('aria-pressed', k === genre); return b; }));
    const choix = h('select', { 'aria-label': 'Quartier', onchange: (e) => { quartier = e.target.value; refaire(); } }, h('option', { value: '' }, 'Toute l’île'), Object.entries(QUARTIERS).filter(([k]) => k !== 'ile').map(([k, l]) => h('option', { value: k, selected: k === quartier }, l))), mot = h('input', { type: 'search', value: cherche, placeholder: 'Chercher', 'aria-label': 'Chercher', oninput: () => { cherche = mot.value; refaire(); } });
    requestAnimationFrame(() => { grille.scrollTop = haut; });
    return [h('header', {}, h('h2', {}, 'Atelier de la map'), btn('btn.small.alt', () => { fermer(); G.say('couper', { quoi: 'quitter' }); }, 'Quitter')), h('p.aide-test', {}, 'Choisis ici, ou touche directement la map. Tu peux aussi toucher le sol pour demander un ajout.'), filtres, h('div.tri', {}, choix, mot), grille];
  }
  function page() {
    if (!ouvert) return; oeil.disconnect(); scene.attente.length = 0;
    el.replaceChildren(h('section.sheet.panneau-atelier', { className: `sheet panneau-atelier${cour ? ' en-fiche' : ''}` }, ...(cour ? fiche() : catalogue())), h('div.outils-vue', {}, btn('btn.small.alt', () => scene.zoomer(0.75), 'Plus près'), btn('btn.small.alt', () => scene.zoomer(1.33), 'Plus loin'), btn('btn.small.alt', () => scene.vueDuJeu(), 'Vue du jeu'), btn('btn.small.alt', () => G.say('jourNuit'), 'Jour ou nuit'), btn('btn.small.alt', fermer, 'Tester les cases'), h('small', {}, 'Glisse pour tourner, molette pour zoomer, clic droit pour te déplacer'))); if (cour) marquer();
  }

  // ---------- Souris et doigts sur la map ----------
  const doigts = new Map(); let bouge = 0, ecart = 0, repos = 0;
  toile.addEventListener('contextmenu', (e) => { if (ouvert) e.preventDefault(); });
  toile.addEventListener('pointerdown', (e) => { if (!actif()) return; document.activeElement?.blur(); doigts.set(e.pointerId, { x: e.clientX, y: e.clientY, d: e.button === 2 || e.button === 1 || e.shiftKey }); if (doigts.size === 1) bouge = 0; ecart = 0; try { toile.setPointerCapture(e.pointerId); } catch { /* pointeur déjà parti */ } });
  toile.addEventListener('pointermove', (e) => {
    if (!actif()) return; const p = doigts.get(e.pointerId); clearTimeout(repos); montrer(nomme, false); if (!p) { if (e.pointerType === 'mouse') repos = setTimeout(() => { if (!actif()) return; const s = scene.sous(e.clientX, e.clientY); if (!s || s.e.genre === 'lieu') return; ecrire(nomme, s.e.nom); nomme.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 18}px)`; montrer(nomme, true); }, 140); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; bouge += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY; if (bouge < 5) return;
    if (doigts.size > 1) { const [a, b] = [...doigts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (ecart) scene.zoomer(ecart / Math.max(1, d)); ecart = d; scene.glisser(dx / 2, dy / 2); } else if (p.d) scene.glisser(dx, dy); else scene.tourner(dx, dy);
  });
  const fin = (e) => { const p = doigts.get(e.pointerId); doigts.delete(e.pointerId); ecart = 0; if (!p || !actif() || e.type !== 'pointerup' || bouge >= 5 || p.d || doigts.size) return; const s = scene.sous(e.clientX, e.clientY); if (s) regarder(s.e, s.i); };
  toile.addEventListener('pointerup', fin); toile.addEventListener('pointercancel', fin); toile.addEventListener('pointerleave', () => { clearTimeout(repos); montrer(nomme, false); });
  toile.addEventListener('wheel', (e) => { if (!actif()) return; e.preventDefault(); scene.zoomer(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004)); }, { passive: false });

  // Flèches et ZQSD (touches physiques) : se déplacer ; appuyées en même temps qu'on écrit, elles ne font rien.
  const PAS = { ArrowLeft: [1, 0], KeyA: [1, 0], ArrowRight: [-1, 0], KeyD: [-1, 0], ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1] }, touches = new Set();
  addEventListener('keydown', (e) => { if (!PAS[e.code] || !actif() || e.metaKey || e.ctrlKey || e.target.closest?.('input, textarea, select')) return; e.preventDefault(); touches.add(e.code); }); addEventListener('keyup', (e) => touches.delete(e.code)); addEventListener('blur', () => touches.clear());

  function maj() { const oui = actif(); if (ouvert && G.st?.phase !== 'board') { ouvert = false; cour = F = null; scene.fermer(); images.clear(); } montrer(el, oui); document.body.classList.toggle('atelier', oui); if (!oui) { montrer(bulle, false); montrer(nomme, false); } }
  return {
    get ouvert() { return ouvert; }, ouvrir, fermer, maj, recu,
    set fiches(f) { const avant = Object.keys(fiches).length; fiches = f; if (!ouvert) return; if (!cour) page(); else if (!change() && F.garde === JSON.stringify(VIDE) && fiches[cour.id] && !avant) { const c = cour; cour = null; regarder(c, i); } else marquer(); },
    // À chaque image : la première phrase écrite s'affiche au-dessus du personnage.
    tic() { if (!ouvert) return; for (const c of touches) scene.glisser(PAS[c][0] * 9, PAS[c][1] * 9); const t = cour && F?.v.dit.trim().split('\n')[0], p = t ? scene.tete() : null; montrer(bulle, !!p?.[2]); if (p?.[2]) { ecrire(bulle, t); bulle.style.transform = `translate(-50%, -100%) translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px)`; } },
  };
}
