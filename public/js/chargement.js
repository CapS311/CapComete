// Écran de chargement : à l'ouverture du jeu, puis au lancement d'une partie. Un pion avance de case en case jusqu'à l'étoile, au rythme du vrai chargement ; à plusieurs, chacun a le sien.
// Chargé avant main.js et sans rien d'autre que le contenu partagé, pour être à l'écran tout de suite. Le fond reprend le rideau (regie-ecran.js), qui s'ouvre à la fin.
import { SPACES } from '/shared/content.js';

const N = 12, TYPES = [...'BCRIBEVBKXCB'], DELAI = 6500, POIDS = 177e6; // POIDS : octets de décors lus à l'ouverture, avant la première mesure
const ASTUCES = ['Une étoile coûte 20 pièces. Garde de la monnaie avant de passer devant !', 'Ton sac tient 3 objets. Sers-t’en avant de lancer le dé.', 'Tous les 5 tours, les mini-jeux rapportent deux fois plus.', 'Dans les 5 derniers tours, les cases bleues et rouges valent double.', 'Arrête-toi pile sur la case Banque : tout le dépôt est à toi.', 'La Pie en veut à tes pièces ? Martèle ton bouton pour en sauver un maximum.', 'Les étoiles bonus de la fin peuvent tout renverser.', 'S’arrêter sur un adversaire dans les 5 derniers tours déclenche un duel.', 'La case Chance ne donne que du bon. La case DTC, beaucoup moins.'];
const LOCALES = {
  brumebourg: ['Le sac du moulin grossit à chaque tour. Le premier qui passe prend tout.', 'Méfie-toi de l’arbre fesses, dans le bois : son prout renvoie en arrière.', 'Au puits, chaque vœu raté augmente les chances du suivant.'],
  shibuya: ['Shibuya est immense. 20 tours ou plus, c’est l’idéal.', 'Au grand carrefour, regarde bien où est l’étoile avant de choisir ta rue.'],
  roquettes: ['Cinq raccourcis se cachent dans Roquettes. À toi de les trouver.', 'À Roquettes, tout le monde roule en kart.'],
};
const el = (cls, ...kids) => { const e = document.createElement('div'); e.className = cls; e.append(...kids); return e; };
const img = (src, cls) => { const i = new Image(); i.src = src; i.alt = ''; i.className = cls; return i; };
const lieu = (i) => [4 + i * (92 / N), 11 + Math.sin(i * 1.05) * 3.1]; // centre d'une case, en centièmes de la largeur de la piste
const NS = 'http://www.w3.org/2000/svg', svg = (vue, contenu, cls) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', vue); s.setAttribute('class', cls); s.innerHTML = contenu; return s; };

const boite = document.getElementById('chargement'), haut = el('cg-haut', ...boite.childNodes), pas = Array.from({ length: N }, (_, i) => { const c = el('cg-case'), [x, y] = lieu(i); c.style.cssText = `--c:${SPACES[TYPES[i]].color};left:${x}cqw;top:${y}cqw`; return c; });
const route = `M${Array.from({ length: N * 6 + 1 }, (_, i) => lieu(i / 6).map((v) => v.toFixed(2)).join(' ')).join('L')}`;
const etoile = img('/icones/comete.webp', 'cg-etoile');
{ const [x, y] = lieu(N); etoile.style.cssText = `left:${x}cqw;top:${y}cqw`; }
const pions = el('cg-pions'), piste = el('cg-piste', svg('0 0 100 22', `<path d="${route}" class="cg-bord"/><path d="${route}" class="cg-route"/>`, 'cg-chemin'), ...pas, etoile, pions);
const dit = el('cg-dit'), pour = el('cg-pour num'), astuce = el('cg-astuce'), secours = document.createElement('button');
secours.className = 'btn small'; secours.textContent = 'Recharger la page'; secours.hidden = true; secours.onclick = () => location.reload();
boite.replaceChildren(haut, piste, el('cg-ligne', dit, pour), astuce, secours);
boite.setAttribute('role', 'status'); boite.setAttribute('aria-label', 'Chargement');

let gens = [], tic = 0, affiche = 0, vise = 0, liste = [], sortie = 0, vivant = false;
const phrase = () => { const t = liste.shift(); if (!t) return; liste.push(t); const p = document.createElement('p'); p.textContent = t; const b = document.createElement('b'); b.textContent = 'Le savais-tu ?'; astuce.replaceChildren(b, p); };
const melange = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const dire = (t) => { if (dit.textContent !== t) dit.textContent = t; };

// Un pion par joueur. Plusieurs sur la même case : ils se décalent un peu.
function placer(g, i) { const [x, y] = lieu(g.la), e = gens.length > 1 ? (i - (gens.length - 1) / 2) * Math.min(1.9, 7 / gens.length) : 0; g.el.style.transform = `translate(${(x + e).toFixed(2)}cqw, ${(y + (i % 2 ? 0.7 : 0)).toFixed(2)}cqw)`; }
function poser(l) { gens = l.map((image, i) => { const e = el('cg-pion', el('cg-saut', image)); e.style.zIndex = i; return { el: e, but: 0, la: 0 }; }); pions.replaceChildren(...gens.map((g) => g.el)); gens.forEach(placer); }
// Les pions avancent case par case, même quand le chargement fait un grand bond.
function avancer() {
  gens.forEach((g, i) => { const but = Math.floor(g.but * N + 1e-6); if (g.la >= but) return; g.la++; placer(g, i); const s = g.el.firstChild; s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; });
  const loin = Math.max(0, ...gens.filter((g) => g.moi).map((g) => g.la)); pas.forEach((c, i) => c.classList.toggle('vu', i <= loin)); etoile.classList.toggle('la', loin >= N);
  affiche = Math.min(vise, affiche + Math.max(0.01, (vise - affiche) * 0.35)); if (vise === 1 && arrive()) affiche = 1; pour.textContent = `${Math.round(affiche * 100)} %`;
}
function demarrer(astuces) { vivant = true; clearInterval(tic); affiche = vise = 0; liste = astuces; phrase(); let n = 0; avancer(); tic = setInterval(() => { avancer(); if (++n % Math.round(DELAI / 110) === 0) phrase(); }, 110); }
const arrive = () => gens.every((g) => !g.moi || g.la >= N);
const image2 = () => new Promise((f) => { const t = setTimeout(f, 200); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); f(); })); }); // laisse l'écran se redessiner entre deux gros calculs

// ---------- Ouverture du jeu ----------
let recu = 0, annonce = 0, total = POIDS, bouge = performance.now(); try { total = +localStorage.getItem('poids-ouverture') || POIDS; } catch { /* stockage indisponible */ }
const vraiFetch = window.fetch, regler = (k) => { vise = Math.max(vise, k); for (const g of gens) { g.moi = true; g.but = vise; } };
const lu = (n) => { recu += n; bouge = performance.now(); regler(0.03 + 0.85 * Math.min(1, recu / Math.max(total, annonce))); };
async function compte(...a) {
  const r = await vraiFetch.apply(window, a); if (!r.ok || !r.body || !String(a[0]).startsWith('/brume3d/')) return r; annonce += +r.headers.get('X-Taille') || 0;
  const l = r.body.getReader(); return new Response(new ReadableStream({ async pull(c) { const { done, value } = await l.read(); if (done) c.close(); else { lu(value.length); c.enqueue(value); } }, cancel: (e) => l.cancel(e) }), { status: r.status, headers: r.headers });
}
const coince = (texte) => { dire(texte); secours.hidden = false; }, erreur = (e) => { if (e.error || e.reason) coince('Le jeu n’a pas réussi à démarrer.'); };
const garde = setInterval(() => { if (performance.now() - bouge > 60000) coince('C’est plus long que prévu…'); }, 5000);
window.fetch = compte; addEventListener('error', erreur); addEventListener('unhandledrejection', erreur);
poser([img('/icones/de.webp', 'cg-de')]); demarrer(melange(ASTUCES)); regler(0.03); dire('On sort les pions de la boîte…');

export const chargement = {
  get la() { return vivant; }, get arrive() { return arrive(); }, // arrive : mes pions sont sur l'étoile
  // Étape de l'ouverture : ce qui se charge vraiment, et la part minimale déjà faite.
  etape(texte, k = 0) { bouge = performance.now(); secours.hidden = true; dire(texte); regler(k); return image2(); },
  // Le jeu est dessiné derrière : le pion finit son chemin, puis le rideau s'ouvre.
  async ouvert(ouvrir) {
    clearInterval(garde); window.fetch = vraiFetch; removeEventListener('error', erreur); removeEventListener('unhandledrejection', erreur); try { if (recu) localStorage.setItem('poids-ouverture', recu); } catch { /* stockage indisponible */ }
    secours.hidden = true; dire('C’est prêt !'); regler(1); clearInterval(tic); tic = setInterval(avancer, 70); const t0 = performance.now(); while (vivant && !arrive() && performance.now() - t0 < 1500) await new Promise((f) => setTimeout(f, 60)); if (vivant) this.partir(ouvrir);
  },
  // Lancement d'une partie : la carte postale de la map et un pion par joueur. joueurs : [{ image, moi }].
  map({ id, nom, desc, joueurs }) {
    clearTimeout(sortie); const t = document.createElement('h2'), p = document.createElement('p'); t.textContent = nom; p.textContent = desc;
    haut.replaceChildren(el('cg-carte', img(`/icones/carte-${id}.webp`, ''), el('cg-texte', t, p))); secours.hidden = true; poser(joueurs.map((j) => j.image)); gens.forEach((g, i) => { g.moi = joueurs[i].moi; }); dire('');
    demarrer([...melange(LOCALES[id] ?? []), ...melange(ASTUCES)]); boite.className = 'la entre';
  },
  // Où en est chacun, dans l'ordre des joueurs, et ma propre part.
  avance(parts, moi, texte) { gens.forEach((g, i) => { g.but = Math.max(g.but, parts[i] ?? 0); }); vise = Math.max(vise, moi); dire(texte); },
  // Le contenu s'efface, puis ouvrir() prend le relais du fond avec le rideau.
  partir(ouvrir) { vivant = false; boite.classList.add('sort'); clearTimeout(sortie); sortie = setTimeout(() => { ouvrir?.(); this.cacher(); }, 260); },
  cacher() { vivant = false; clearInterval(tic); clearTimeout(sortie); boite.className = ''; },
};
