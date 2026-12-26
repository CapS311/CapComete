// Affichage de Ascenseur pour les gros gaz : titres et compte à rebours.
const CSS = `
#ascenseur { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fff8e6; text-align: center; }
#ascenseur .titre { position: absolute; left: 0; right: 0; bottom: 9vh; font-size: clamp(32px, 5.4vw, 86px); line-height: 1; -webkit-text-stroke: 14px #1f7f3a; paint-order: stroke fill; } #ascenseur .titre small { display: block; font-size: .42em; margin-top: 10px; -webkit-text-stroke-width: 9px; color: #ffe07a; }
#ascenseur .compte { position: absolute; left: 0; right: 0; top: 24vh; font-size: clamp(56px, 9vw, 150px); line-height: 1; -webkit-text-stroke: 18px #1f7f3a; paint-order: stroke fill; }
#ascenseur .pop { animation: ascenseur-pop .35s cubic-bezier(.3, 1.9, .5, 1); }
@keyframes ascenseur-pop { from { transform: scale(1.7); opacity: 0; } }
`;
export function ecran() {
  document.getElementById('ascenseur')?.remove(); if (!document.getElementById('ascenseur-style')) { const s = document.createElement('style'); s.id = 'ascenseur-style'; s.textContent = CSS; document.head.append(s); }
  const base = document.createElement('div'), titre = document.createElement('div'), compte = document.createElement('div'); base.id = 'ascenseur'; titre.className = 'titre'; compte.className = 'compte'; base.append(titre, compte); document.getElementById('tags').after(base);
  let dernier = '', reste = 0, chiffre = ''; const pop = (el) => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.5) { reste = duree; const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } if (texte) pop(titre); },
    compte(t = '') { t = `${t}`; if (t === chiffre) return; chiffre = t; compte.textContent = t; if (t) pop(compte); },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); },
  };
}
