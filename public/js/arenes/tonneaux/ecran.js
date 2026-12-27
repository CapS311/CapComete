// Affichage du Fût du hasard : titres, consigne du moment et temps qui reste pour choisir.
const CSS = `
#tonneaux { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fff8e6; text-align: center; }
#tonneaux .titre { position: absolute; left: 0; right: 0; top: 76vh; font-size: clamp(30px, 5.4vw, 86px); line-height: 1; -webkit-text-stroke: 16px #3a3560; paint-order: stroke fill; } #tonneaux .titre small { display: block; font-size: .44em; margin-top: 10px; -webkit-text-stroke-width: 9px; color: #ffe07a; }
#tonneaux .fut-etat { position: absolute; left: 50%; top: 20px; transform: translateX(-50%); min-width: 260px; padding: 9px 24px 12px; border-radius: 22px; background: #3a3560e8; box-shadow: 0 6px 0 #2a2648; font-size: clamp(20px, 2.1vw, 32px); transition: opacity .25s, background .2s, box-shadow .2s; } #tonneaux .fut-etat.choix { background: #ff4f5e; box-shadow: 0 6px 0 #b92c3d; }
#tonneaux .fut-etat i { display: block; height: 9px; margin-top: 7px; border-radius: 9px; background: #00000038; overflow: hidden; } #tonneaux .fut-etat i::before { content: ""; display: block; height: 100%; border-radius: 9px; background: #fff3a0; transform-origin: left; transform: scaleX(var(--k, 1)); } #tonneaux .fut-etat:not(.choix) i { display: none; }
#tonneaux .cache { opacity: 0; } @media (min-width: 1000px) { #tonneaux.essai .fut-etat, #tonneaux.essai .titre { left: 32.5%; right: auto; transform: translateX(-50%); } #tonneaux.essai .titre { width: 60%; font-size: 46px; } }
#tonneaux .pop { animation: tonneaux-pop .35s cubic-bezier(.3, 1.9, .5, 1); } @keyframes tonneaux-pop { from { scale: 1.7; opacity: 0; } }
`;
export function ecran() {
  document.getElementById('tonneaux')?.remove(); if (!document.getElementById('tonneaux-style')) { const s = document.createElement('style'); s.id = 'tonneaux-style'; s.textContent = CSS; document.head.append(s); }
  const div = (c) => { const d = document.createElement('div'); d.className = c; return d; }, base = div(''), titre = div('titre'), etat = div('fut-etat cache'), mot = document.createElement('span'), jauge = document.createElement('i'); base.id = 'tonneaux'; etat.append(mot, jauge); base.append(etat, titre); document.getElementById('tags').after(base);
  let dernier = '', reste = 0, dit = '', part = -1, essai = false; const saute = (e) => { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.5) { reste = duree; const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } if (texte) saute(titre); },
    cote(oui) { if (oui !== essai) base.classList.toggle('essai', essai = oui); }, // l'entraînement laisse la droite au panneau
    etat(texte, k = null) { if (texte !== dit) { dit = texte; etat.classList.toggle('cache', !texte); etat.classList.toggle('choix', k !== null); if (texte) { mot.textContent = texte; saute(mot); } } if (k !== null) { k = Math.round(k * 60) / 60; if (k !== part) jauge.style.setProperty('--k', part = k); } },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); },
  };
}
