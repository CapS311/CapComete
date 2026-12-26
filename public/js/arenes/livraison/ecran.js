// Affichage de Livraison Express : titres, compte à rebours et bords de l'écran qui pulsent.
const CSS = `
#livraison { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fff8e6; text-align: center; }
#livraison .titre { position: absolute; left: 0; right: 0; top: 40vh; font-size: clamp(32px, 6vw, 96px); line-height: 1; -webkit-text-stroke: 16px #3a3560; paint-order: stroke fill; } #livraison .titre small { display: block; font-size: .42em; margin-top: 10px; -webkit-text-stroke-width: 9px; color: #ffe07a; }
#livraison .titre.bas { top: 72vh; }
#livraison div.compte { position: absolute; left: 0; right: 0; top: 22vh; font-size: clamp(56px, 9vw, 150px); line-height: 1; -webkit-text-stroke: 18px #3a3560; paint-order: stroke fill; }
#livraison .bords { position: absolute; inset: 0; box-shadow: inset 0 0 14vmin 2vmin #ff3b4e; opacity: 0; } #livraison .bords.la { animation: livraison-bat .5s ease-in-out infinite alternate; }
#livraison .pop { animation: livraison-pop .35s cubic-bezier(.3, 1.9, .5, 1); }
@keyframes livraison-pop { from { transform: scale(1.7); opacity: 0; } } @keyframes livraison-bat { from { opacity: .08; } to { opacity: .6; } }
`;
export function ecran() {
  document.getElementById('livraison')?.remove(); if (!document.getElementById('livraison-style')) { const s = document.createElement('style'); s.id = 'livraison-style'; s.textContent = CSS; document.head.append(s); }
  const div = (c) => { const d = document.createElement('div'); d.className = c; return d; }, base = div(''), titre = div('titre'), compte = div('compte'), bords = div('bords'); base.id = 'livraison'; base.append(bords, titre, compte); document.getElementById('tags').after(base);
  let dernier = '', reste = 0, chiffre = '', bat = false; const pop = (el) => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.5, bas = false) { reste = duree; if (texte) titre.classList.toggle('bas', bas); const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } if (texte) pop(titre); },
    compte(t = '') { t = `${t}`; if (t === chiffre) return; chiffre = t; compte.textContent = t; if (t) pop(compte); },
    bords(oui) { if (oui !== bat) bords.classList.toggle('la', bat = oui); },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); },
  };
}
