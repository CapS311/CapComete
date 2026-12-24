// Habillage de Pleine volée : verdict de chaque frappe, titres.
const CSS = `
#volee { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fffaf0; }
#volee .mot { position: absolute; left: 0; top: 0; text-align: center; font-size: 22px; line-height: 1; white-space: nowrap; -webkit-text-stroke: 7px #2a1f55; paint-order: stroke fill; color: var(--j); animation: volee-mot 1.7s forwards; } #volee .mot.moi { font-size: 40px; } #volee .mot small { display: block; margin-top: 5px; font-size: 20px; color: #fffaf0; -webkit-text-stroke-width: 5px; }
@keyframes volee-mot { 0% { transform: translate(-50%, -60%) scale(.3); } 9% { transform: translate(-50%, -100%) scale(1.25); } 16% { transform: translate(-50%, -100%) scale(1); } 82% { opacity: 1; } 100% { transform: translate(-50%, -150%); opacity: 0; } }
#volee .titre { position: absolute; left: 0; right: 0; top: 25vh; text-align: center; font-size: clamp(34px, 6.4vw, 100px); line-height: 1; -webkit-text-stroke: 14px #2a1f55; paint-order: stroke fill; } #volee .titre small { display: block; font-size: .42em; margin-top: 12px; -webkit-text-stroke-width: 9px; color: #ffe07a; } #volee .titre.pop { animation: volee-pop .4s cubic-bezier(.3, 1.9, .5, 1); } #volee .titre.or { color: #ffd23f; } #volee .titre.pied { top: auto; bottom: 7vh; }
@keyframes volee-pop { from { transform: scale(1.8); opacity: 0; } }
@media (max-width: 700px) { #volee .mot { font-size: 15px; } #volee .mot.moi { font-size: 26px; } #volee .mot small { font-size: 14px; } }`;

export function ecran() {
  document.getElementById('volee')?.remove(); if (!document.getElementById('volee-style')) { const s = document.createElement('style'); s.id = 'volee-style'; s.textContent = CSS; document.head.append(s); }
  const base = document.createElement('div'), titre = document.createElement('div'); base.id = 'volee'; titre.className = 'titre'; base.append(titre); document.getElementById('tags').after(base); let dernier = '';
  return {
    fin() { base.remove(); }, vider() { for (const m of base.querySelectorAll('.mot')) m.remove(); },
    mot(x, y, texte, sous, c, moi) { const d = document.createElement('div'); d.className = `mot${moi ? ' moi' : ''}`; d.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; d.append(s); } d.style.cssText = `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--j:${c}`; base.append(d); setTimeout(() => d.remove(), 1700); },
    titre(texte = '', sous = '', genre = '') { const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } titre.className = 'titre'; void titre.offsetWidth; titre.className = `titre${texte ? ' pop' : ''}${genre && ` ${genre}`}`; },
  };
}
