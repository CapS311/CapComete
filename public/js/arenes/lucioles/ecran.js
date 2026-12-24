// Affichage de Chasse aux lucioles : les grands titres (points et chrono sont dans main.js).
const CSS = `
#lucioles { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fff8e6; }
#lucioles .titre { position: absolute; left: 0; right: 0; top: 17vh; text-align: center; font-size: clamp(34px, 6vw, 96px); line-height: 1; -webkit-text-stroke: 14px #14506e; paint-order: stroke fill; } #lucioles .titre small { display: block; font-size: .42em; margin-top: 12px; -webkit-text-stroke-width: 9px; color: #ffe07a; } #lucioles .titre.pop { animation: lucioles-pop .4s cubic-bezier(.3, 1.9, .5, 1); }
@keyframes lucioles-pop { from { transform: scale(1.7); opacity: 0; } }
@media (max-width: 700px) { #lucioles .titre { -webkit-text-stroke-width: 9px; } }`;

export function ecran() {
  document.getElementById('lucioles')?.remove(); if (!document.getElementById('lucioles-style')) { const s = document.createElement('style'); s.id = 'lucioles-style'; s.textContent = CSS; document.head.append(s); }
  const base = document.createElement('div'), titre = document.createElement('div'); base.id = 'lucioles'; document.getElementById('tags').after(base); titre.className = 'titre'; base.append(titre);
  let dernier = '', reste = 0;
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.4) { reste = duree; const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } titre.className = 'titre'; void titre.offsetWidth; titre.className = `titre${texte ? ' pop' : ''}`; },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); },
  };
}
