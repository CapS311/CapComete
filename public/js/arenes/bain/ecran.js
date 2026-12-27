// Affichage de Tous à la baille ! : avancée de chacun sur le parcours et titres.
import { ETAPES, BAIN as B, POINTS } from '/shared/bain.js';
const part = (d) => Math.max(0, Math.min(1, (d - B.DEBUT) / (B.LIGNE - B.DEBUT))); // avancée de 0 à 1
const CSS = `
#bain { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fffaf0; }
#bain .titre { position: absolute; left: 0; right: 0; top: 17vh; text-align: center; font-size: clamp(34px, 6vw, 96px); line-height: 1; -webkit-text-stroke: 14px #23406e; paint-order: stroke fill; } #bain .titre small { display: block; font-size: .42em; margin-top: 12px; -webkit-text-stroke-width: 9px; color: #ffe07a; } #bain .titre.pop { animation: bain-pop .4s cubic-bezier(.3, 1.9, .5, 1); }
@keyframes bain-pop { from { transform: scale(1.7); opacity: 0; } }
#bain .piste { position: absolute; left: 50%; bottom: 3.2vh; width: min(760px, 64vw); height: 20px; transform: translateX(-50%); border-radius: 14px; border: 5px solid #fffaf0; background: linear-gradient(#2f9fcf, #46c3dc); transition: opacity .3s; } #bain .piste.non { opacity: 0; }
#bain .piste u { position: absolute; top: -13px; width: 7px; height: 36px; margin-left: -3px; border-radius: 4px; background: #fffaf0; } #bain .piste u::after { content: ""; position: absolute; left: 5px; top: 0; border: 8px solid transparent; border-left: 14px solid #ff6f61; } #bain .piste u.fin::after { border-left-color: #ffc93a; }
#bain .piste i { position: absolute; top: 50%; width: 22px; height: 22px; margin: -14px 0 0 -14px; border-radius: 50%; border: 3px solid #23406e; background: var(--c); transition: left .12s linear; } #bain .piste i.moi { width: 30px; height: 30px; margin: -21px 0 0 -18px; border: 4px solid #fff; z-index: 2; box-shadow: 0 2px 0 3px #23406e; }
@media (max-width: 700px) { #bain .titre { -webkit-text-stroke-width: 9px; } }`;

export function ecran() {
  document.getElementById('bain')?.remove(); if (!document.getElementById('bain-style')) { const s = document.createElement('style'); s.id = 'bain-style'; s.textContent = CSS; document.head.append(s); }
  const base = document.createElement('div'); base.id = 'bain'; document.getElementById('tags').after(base); const titre = document.createElement('div'), piste = document.createElement('div'), pts = new Map(); titre.className = 'titre'; piste.className = 'piste non'; base.append(titre, piste);
  for (const d of [...POINTS.slice(1).map((c) => c.d0), B.LIGNE]) { const u = document.createElement('u'); u.style.left = `${part(d) * 100}%`; if (d === B.LIGNE) u.className = 'fin'; piste.append(u); } let dernier = '', reste = 0;
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.6) { reste = duree; const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } titre.className = 'titre'; void titre.offsetWidth; titre.className = `titre${texte ? ' pop' : ''}`; },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); },
    piste(on, l = []) { piste.classList.toggle('non', !on); if (!on) return; for (const [pid, c, d, moi] of l) { let e = pts.get(pid); if (!e) { pts.set(pid, e = document.createElement('i')); e.style.setProperty('--c', c); if (moi) e.className = 'moi'; piste.append(e); } const g = `${(part(d) * 100).toFixed(1)}%`; if (e.style.left !== g) e.style.left = g; } },
  };
}
export const etape = (d) => ETAPES.reduce((n, e, i) => (d >= e - 0.5 ? i + 1 : n), 1);
