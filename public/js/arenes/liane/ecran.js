// Affichage de Lâche pas la liane ! : une pastille par joueur à gauche (celle du joueur en cours s'avance), le record en haut à droite, titres et conseils.
import { COLORS } from '/shared/content.js';

const CSS = `
#liane { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fff8e6; text-align: center; }
#liane .joueurs { position: absolute; left: 2.6vw; top: 3.4vh; display: flex; flex-direction: column; gap: var(--ecart, 2.6vh); transition: opacity .3s; }
#liane .joueur { --c: #fff; display: flex; align-items: center; justify-content: space-between; box-sizing: border-box; width: clamp(150px, 17vw, 290px); height: var(--haut, 9vh); max-height: 78px; padding: 0 clamp(10px, 1.1vw, 20px) 0 6px; border-radius: 99px; border: clamp(3px, .36vw, 6px) solid var(--c); background: linear-gradient(#ffffffd9, #ffffffa6 48%, #ffffff8c 52%, #ffffffc4); box-shadow: 0 5px 0 #2f4a2a55; transition: transform .35s cubic-bezier(.3, 1.6, .5, 1), background .3s; }
#liane .joueur.la { transform: translateX(3.4vw) scale(1.05); background: linear-gradient(#fff, #fffbe8); } #liane .joueur.mene b::before { content: "★"; color: #ffb520; -webkit-text-stroke: 0; font-size: .7em; margin-right: .3em; vertical-align: .1em; }
#liane .joueur img { height: 88%; aspect-ratio: 1; object-fit: cover; border-radius: 50%; background: color-mix(in srgb, var(--c) 30%, white); }
#liane .joueur b { font-weight: 400; font-size: min(clamp(20px, 2.7vw, 46px), calc(var(--haut, 9vh) * .56)); line-height: 1; color: color-mix(in srgb, var(--c) 78%, #1c1636); -webkit-text-stroke: 5px #fff; paint-order: stroke fill; } #liane .joueur small { font-size: .68em; margin-left: .12em; }
#liane .record { position: absolute; right: 2.6vw; top: 3.4vh; display: flex; align-items: center; gap: 12px; height: 8.4vh; max-height: 72px; box-sizing: border-box; padding: 0 22px 0 16px; border-radius: 99px; border: 5px solid #fff; background: linear-gradient(#ffffffd9, #ffffffa6 48%, #ffffff8c 52%, #ffffffc4); box-shadow: 0 5px 0 #2f4a2a55; font-size: clamp(22px, 2.9vw, 50px); color: #f0791e; -webkit-text-stroke: 5px #fff; paint-order: stroke fill; transition: opacity .3s; } #liane .record svg { height: 62%; } #liane .record.battu { background: linear-gradient(#fff, #ffe27a); animation: liane-pop .5s; }
#liane .titre { position: absolute; left: 0; right: 0; top: 17vh; font-size: clamp(32px, 5.4vw, 86px); line-height: 1; -webkit-text-stroke: 14px #2f6b34; paint-order: stroke fill; } #liane .titre small { display: block; font-size: .42em; margin-top: 10px; -webkit-text-stroke-width: 9px; color: #ffe07a; }
#liane .titre.mesure { top: 38vh; left: 53%; right: auto; font-size: clamp(44px, 8vw, 128px); -webkit-text-stroke-color: #24435a; text-align: left; } #liane .titre.mesure small { font-size: .3em; }
#liane .cache { opacity: 0; } #liane .pop { animation: liane-pop .35s cubic-bezier(.3, 1.9, .5, 1); } @keyframes liane-pop { from { transform: scale(1.6); opacity: 0; } }
@media (min-width: 1000px) { #liane.essai .titre { left: 32.5%; right: auto; transform: translateX(-50%); width: max-content; max-width: 60vw; } } #liane.essai .record { opacity: 0; }
@media (max-width: 999px) { #liane .joueur { width: 128px; } }
`;
const COUPE = '<svg viewBox="0 0 24 24" fill="#f0791e"><path d="M6 3h12v2h3.500v2.500A4.500 4.500 0 0 1 17 12a5.500 5.500 0 0 1-3.700 2.800V18H17v3H7v-3h3.700v-3.200A5.500 5.500 0 0 1 7 12a4.500 4.500 0 0 1-4.500-4.500V5H6zm0 4H4.700c0 1.200.6 2.100 1.500 2.500A8 8 0 0 1 6 8zm12 0v1c0 .5 0 1-.2 1.500.9-.4 1.500-1.300 1.500-2.500z"/></svg>';
export function ecran() {
  document.getElementById('liane')?.remove(); if (!document.getElementById('liane-style')) { const s = document.createElement('style'); s.id = 'liane-style'; s.textContent = CSS; document.head.append(s); }
  const div = (c, ...k) => { const d = document.createElement('div'); d.className = c; d.append(...k); return d; };
  const joueurs = div('joueurs cache'), record = div('record cache'), titre = div('titre'), base = div('', joueurs, record, titre), valeur = document.createElement('span'); base.id = 'liane'; record.innerHTML = COUPE; record.append(valeur); document.getElementById('tags').after(base);
  let dernier = '', reste = 0, cle = '', rec = -1, montree = null, essai = false; const cases = new Map();
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.5, mesure = false) { reste = duree; const c = texte + sous; if (c === dernier) return; dernier = c; titre.classList.toggle('mesure', mesure); titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } if (texte) { titre.classList.remove('pop'); void titre.offsetWidth; titre.classList.add('pop'); } },
    montre(oui) { if (oui === montree) return; montree = oui; for (const e of [joueurs, record]) e.classList.toggle('cache', !oui); },
    cote(oui) { if (oui !== essai) base.classList.toggle('essai', essai = oui); }, // l'entraînement laisse la droite au panneau
    // l : [numéro, distance affichée] dans l'ordre de passage ; q : qui joue
    liste(l, q, world) {
      const c = l.map(([pid]) => `${pid}/${world.people.get(pid)?.color}`).join(); if (c !== cle) { cle = c; cases.clear(); joueurs.style.setProperty('--haut', l.length > 5 ? '6.6vh' : '9vh'); joueurs.style.setProperty('--ecart', l.length > 5 ? '1.3vh' : '3vh'); joueurs.replaceChildren(...l.map(([pid]) => { const p = world.people.get(pid), e = div('joueur'), i = document.createElement('img'), b = document.createElement('b'), n = document.createElement('span'), m = document.createElement('small'); if (p) { i.src = world.portrait(p.color, p.perso); e.style.setProperty('--c', COLORS[p.color]); } i.alt = ''; m.textContent = 'm'; b.append(n, m); e.append(i, b); cases.set(pid, { e, n, v: null, la: null, mene: null }); return e; })); }
      const max = Math.max(1, ...l.map((x) => x[1] || 0)); for (const [pid, v] of l) { const k = cases.get(pid); if (k.v !== v) k.n.textContent = `${k.v = v}`.replace('-', '−'); const la = pid === q, mene = v === max; if (k.la !== la) k.e.classList.toggle('la', k.la = la); if (k.mene !== mene) k.e.classList.toggle('mene', k.mene = mene); }
    },
    record(v, battu) { if (v === rec) return; if (rec >= 0 && battu) { record.classList.remove('battu'); void record.offsetWidth; record.classList.add('battu'); } else record.classList.remove('battu'); rec = v; valeur.textContent = `${v} m`; },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); },
  };
}
