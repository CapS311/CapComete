// Affichage de Sprint final : avancée de chacun vers le gâteau, titres et signal du plongeon.
import { COURSE as C } from '/shared/course.js';
const CSS = `
#course { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fffaf0; }
#course .titre { position: absolute; left: 0; right: 0; top: 17vh; text-align: center; font-size: clamp(34px, 6vw, 96px); line-height: 1; -webkit-text-stroke: 14px #6b3621; paint-order: stroke fill; } #course .titre small { display: block; font-size: .42em; margin-top: 12px; -webkit-text-stroke-width: 9px; color: #ffe07a; } #course .titre.pop { animation: course-pop .4s cubic-bezier(.3, 1.9, .5, 1); }
@keyframes course-pop { from { transform: scale(1.7); opacity: 0; } }
#course .plonge { position: absolute; left: 50%; bottom: 9.5vh; transform: translateX(-50%); padding: 8px 26px; border-radius: 18px; border: 5px solid #fffaf0; background: #a8763f; font-size: clamp(20px, 2.6vw, 40px); white-space: nowrap; opacity: 0; transition: opacity .15s; } #course .plonge.la { opacity: 1; } #course .plonge.vite { background: #ff3f7d; transform: translateX(-50%) scale(1.3); }
#course .piste { position: absolute; left: 50%; bottom: 3.2vh; width: min(760px, 64vw); height: 20px; transform: translateX(-50%); border-radius: 14px; border: 5px solid #fffaf0; background: linear-gradient(90deg, #f3b26a 0 ${100 - C.ZONE / C.L * 100}%, #ff6fa8 0); transition: opacity .3s; } #course .piste.non { opacity: 0; }
#course .piste u { position: absolute; right: -34px; top: -20px; width: 46px; height: 40px; } #course .piste u::before { content: ""; position: absolute; inset: 14px 0 0; border-radius: 8px; border: 4px solid #6b3621; background: linear-gradient(#fffaf0 40%, #ff8fb5 0); } #course .piste u::after { content: ""; position: absolute; left: 19px; top: 0; width: 8px; height: 15px; border-radius: 5px; background: #ffb02e; }
#course .piste i { position: absolute; top: 50%; width: 22px; height: 22px; margin: -14px 0 0 -14px; border-radius: 50%; border: 3px solid #6b3621; background: var(--c); transition: left .12s linear; } #course .piste i.moi { width: 30px; height: 30px; margin: -21px 0 0 -18px; border: 4px solid #fff; z-index: 2; box-shadow: 0 2px 0 3px #6b3621; }
@media (max-width: 700px) { #course .titre { -webkit-text-stroke-width: 9px; } }`;

export function ecran() {
  document.getElementById('course')?.remove(); if (!document.getElementById('course-style')) { const s = document.createElement('style'); s.id = 'course-style'; s.textContent = CSS; document.head.append(s); }
  const base = document.createElement('div'), titre = document.createElement('div'), piste = document.createElement('div'), plonge = document.createElement('div'), pts = new Map(); base.id = 'course'; document.getElementById('tags').after(base); titre.className = 'titre'; piste.className = 'piste non'; plonge.className = 'plonge'; piste.append(document.createElement('u')); base.append(titre, piste, plonge);
  let dernier = '', reste = 0, signal = -1;
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.4) { reste = duree; const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } titre.className = 'titre'; void titre.offsetWidth; titre.className = `titre${texte ? ' pop' : ''}`; },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); },
    plonge(n) { if (n === signal) return; signal = n; plonge.className = `plonge${n ? ' la' : ''}${n === 2 ? ' vite' : ''}`; if (n) plonge.textContent = n === 2 ? 'Plonge !' : 'Plonge sur le tapis rose'; }, // 0 : rien, 1 : bientôt, 2 : maintenant
    piste(on, l = []) { piste.classList.toggle('non', !on); if (!on) return; for (const [pid, c, x, moi] of l) { let e = pts.get(pid); if (!e) { pts.set(pid, e = document.createElement('i')); e.style.setProperty('--c', c); if (moi) e.className = 'moi'; piste.append(e); } const g = `${(Math.max(0, Math.min(1, x / C.L)) * 100).toFixed(1)}%`; if (e.style.left !== g) e.style.left = g; } },
  };
}
