// Affichage de La machine à pince : titres et compte à rebours.
const CSS = `
#peluches { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fff8e6; text-align: center; }
#peluches .titre { position: absolute; left: 0; right: 0; bottom: 9vh; font-size: clamp(32px, 5.4vw, 86px); line-height: 1; -webkit-text-stroke: 14px #6a2fa8; paint-order: stroke fill; } #peluches .titre small { display: block; font-size: .42em; margin-top: 10px; -webkit-text-stroke-width: 9px; color: #ffe07a; }
#peluches .compte { position: absolute; left: 0; right: 0; top: 24vh; font-size: clamp(56px, 9vw, 150px); line-height: 1; -webkit-text-stroke: 18px #6a2fa8; paint-order: stroke fill; }
#peluches .pop { animation: peluches-pop .35s cubic-bezier(.3, 1.9, .5, 1); }
@keyframes peluches-pop { from { transform: scale(1.7); opacity: 0; } }
`;
export function ecran() {
  document.getElementById('peluches')?.remove(); if (!document.getElementById('peluches-style')) { const s = document.createElement('style'); s.id = 'peluches-style'; s.textContent = CSS; document.head.append(s); }
  const base = document.createElement('div'), titre = document.createElement('div'), compte = document.createElement('div'); base.id = 'peluches'; titre.className = 'titre'; compte.className = 'compte'; base.append(titre, compte); document.getElementById('tags').after(base);
  let dernier = '', reste = 0, chiffre = ''; const pop = (el) => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.5) { reste = duree; const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } if (texte) pop(titre); },
    compte(t = '') { t = `${t}`; if (t === chiffre) return; chiffre = t; compte.textContent = t; if (t) pop(compte); },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); },
  };
}
