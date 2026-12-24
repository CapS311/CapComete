// Grands titres de Palets givrés : ouverture, but, but en or, victoire.
const CSS = `
#hockey { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fffaf0; }
#hockey .titre { position: absolute; left: 0; right: 0; top: 20vh; text-align: center; font-size: clamp(38px, 7.4vw, 116px); line-height: 1; -webkit-text-stroke: 14px #23306b; paint-order: stroke fill; color: var(--c, #fffaf0); } #hockey .titre.haut { top: 4vh; } #hockey .titre small { display: block; font-size: .38em; margin-top: 12px; -webkit-text-stroke-width: 9px; color: #fffaf0; } #hockey .titre.pop { animation: hockey-pop .4s cubic-bezier(.3, 1.9, .5, 1); }
@keyframes hockey-pop { from { transform: scale(1.8); opacity: 0; } }`;
export function ecran() {
  document.getElementById('hockey')?.remove(); if (!document.getElementById('hockey-style')) { const s = document.createElement('style'); s.id = 'hockey-style'; s.textContent = CSS; document.head.append(s); }
  const base = document.createElement('div'), titre = document.createElement('div'); base.id = 'hockey'; titre.className = 'titre'; base.append(titre); document.getElementById('tags').after(base); let dernier = '';
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', c = '', haut = false) { const cle = texte + sous; if (cle === dernier) return; dernier = cle; titre.style.setProperty('--c', c || '#fffaf0'); titre.style.fontSize = texte.length > 14 ? 'clamp(30px, 5vw, 80px)' : ''; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } titre.className = `titre${haut ? ' haut' : ''}`; void titre.offsetWidth; if (texte) titre.classList.add('pop'); },
  };
}
