// Affichage de Caddie qui rit : titres, les six rayons en haut de l'écran (celui d'en face est allumé) et l'état de la roue tordue.
import { image } from '../../icones.js';

const CSS = `
#caddie { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fff8e6; text-align: center; }
#caddie .titre { position: absolute; left: 0; right: 0; top: 38vh; font-size: clamp(32px, 6vw, 96px); line-height: 1; -webkit-text-stroke: 16px #3a3560; paint-order: stroke fill; } #caddie .titre small { display: block; font-size: .42em; margin-top: 10px; -webkit-text-stroke-width: 9px; color: #ffe07a; }
#caddie .titre.bas { top: 78vh; font-size: clamp(28px, 4.6vw, 74px); }
#caddie .rayons { position: absolute; left: 50%; top: 18px; transform: translateX(-50%); display: flex; gap: 8px; padding: 8px 10px 10px; border-radius: 26px; background: #3a3560e0; box-shadow: 0 6px 0 #2a2648; transition: opacity .3s; }
#caddie .rayon { width: clamp(44px, 5.2vw, 78px); aspect-ratio: 1; border-radius: 18px; display: grid; place-items: center; background: #fffaf0; opacity: .62; transition: transform .12s, opacity .12s, box-shadow .12s; } #caddie .rayon img { width: 82%; height: 82%; object-fit: contain; }
#caddie .rayon.la { opacity: 1; transform: translateY(7px) scale(1.2); box-shadow: 0 0 0 5px #ffd23f; z-index: 1; } #caddie .rayon.rate { background: #cfc4ff; }
#caddie .tordue { position: absolute; left: 50%; top: calc(18px + clamp(44px, 5.2vw, 78px) + 36px); transform: translateX(-50%); min-width: 250px; padding: 7px 18px 9px; border-radius: 18px; background: #ff4f5e; font-size: 19px; box-shadow: 0 5px 0 #b92c3d; transition: opacity .3s; } #caddie .tordue.droite { background: #35b566; box-shadow: 0 5px 0 #1f7f45; }
#caddie .tordue i { display: block; height: 7px; margin-top: 5px; border-radius: 9px; background: #00000038; overflow: hidden; } #caddie .tordue i::before { content: ""; display: block; height: 100%; border-radius: 9px; background: #fff3a0; transform-origin: left; transform: scaleX(var(--k, 1)); }
#caddie .cache { opacity: 0; } @media (min-width: 1000px) { #caddie.essai .rayons, #caddie.essai .tordue { left: 32.5%; } }
#caddie .pop { animation: caddie-pop .35s cubic-bezier(.3, 1.9, .5, 1); } @keyframes caddie-pop { from { transform: scale(1.7); opacity: 0; } }
@media (max-width: 999px) { #caddie .rayons { top: auto; bottom: 88px; } #caddie .tordue { top: auto; bottom: calc(88px + clamp(44px, 5.2vw, 78px) + 34px); } }
`;
export function ecran() {
  document.getElementById('caddie')?.remove(); if (!document.getElementById('caddie-style')) { const s = document.createElement('style'); s.id = 'caddie-style'; s.textContent = CSS; document.head.append(s); }
  const div = (c) => { const d = document.createElement('div'); d.className = c; return d; }, base = div(''), titre = div('titre'), rayons = div('rayons cache'), roue = div('tordue cache'), mot = document.createElement('span'), jauge = document.createElement('i'); base.id = 'caddie'; roue.append(mot, jauge); base.append(rayons, roue, titre); document.getElementById('tags').after(base);
  let dernier = '', reste = 0, cle = '', vu = -1, etat = '', part = -1, cases = [], essai = false;
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.5, bas = false) { reste = duree; if (texte) titre.classList.toggle('bas', bas); const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } if (texte) { titre.classList.remove('pop'); void titre.offsetWidth; titre.classList.add('pop'); } },
    objets(l) { const c = l.join(); if (c === cle) return; cle = c; vu = -1; cases = l.map((it) => { const d = div(`rayon${it === 'rate' ? ' rate' : ''}`); d.append(image(it === 'rate' ? 'tonnerre' : it, '')); return d; }); rayons.replaceChildren(...cases); },
    montre(oui) { rayons.classList.toggle('cache', !oui); roue.classList.toggle('cache', !oui); },
    cote(oui) { if (oui !== essai) base.classList.toggle('essai', essai = oui); }, // l'entraînement laisse la droite au panneau
    face(i) { if (i === vu) return; cases[vu]?.classList.remove('la'); cases[vu = i]?.classList.add('la'); },
    roue(cote, droite, k) { const e = droite ? 'La roue file droit !' : cote < 0 ? '◀ ◀  La roue tire à gauche' : 'La roue tire à droite  ▶ ▶'; if (e !== etat) { etat = e; mot.textContent = e; roue.classList.toggle('droite', droite); } k = Math.round(k * 40) / 40; if (k !== part) jauge.style.setProperty('--k', part = k); },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); },
  };
}
