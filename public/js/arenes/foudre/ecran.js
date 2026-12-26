// Affichage de Coup de foudre : titres, obscurité et éclat de l'éclair.
const CSS = `
#foudre { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fff8e6; }
#foudre .noir { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 34%, #5a50b8 0%, #221c62 55%, #150f45 100%); mix-blend-mode: multiply; opacity: 0; }
#foudre .eclat { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 40%, rgba(255, 250, 214, .95), rgba(255, 233, 130, .4) 60%, rgba(255, 233, 130, .1)); opacity: 0; }
#foudre .titre { position: absolute; left: 0; right: 0; bottom: 9vh; text-align: center; font-size: clamp(32px, 5.4vw, 86px); line-height: 1; -webkit-text-stroke: 14px #3b2f8f; paint-order: stroke fill; } #foudre .titre.pied { bottom: 2.5vh; font-size: clamp(28px, 4vw, 64px); } #foudre .titre small { display: block; font-size: .42em; margin-top: 10px; -webkit-text-stroke-width: 9px; color: #ffe07a; } #foudre .titre.pop { animation: foudre-pop .4s cubic-bezier(.3, 1.9, .5, 1); }
@keyframes foudre-pop { from { transform: scale(1.7); opacity: 0; } }
`;
export function ecran() {
  document.getElementById('foudre')?.remove(); if (!document.getElementById('foudre-style')) { const s = document.createElement('style'); s.id = 'foudre-style'; s.textContent = CSS; document.head.append(s); }
  const faire = (c) => { const d = document.createElement('div'); d.className = c; return d; }, base = faire(''), noir = faire('noir'), eclat = faire('eclat'), titre = faire('titre'); base.id = 'foudre'; document.getElementById('tags').after(base); base.append(noir, eclat, titre);
  let dernier = '', reste = 0, vN = 0, vE = 0; const regle = (el, v) => { el.style.opacity = v.toFixed(3); };
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.4, place = '') { reste = duree; const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } titre.className = 'titre'; void titre.offsetWidth; titre.className = `titre${place ? ` ${place}` : ''}${texte ? ' pop' : ''}`; },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); },
    ciel(n, e) { if (Math.abs(n - vN) > 0.004 || (n === 0 && vN)) regle(noir, vN = n); if (Math.abs(e - vE) > 0.004 || (e === 0 && vE)) regle(eclat, vE = e); }, // obscurité et éclat, de 0 à 1
  };
}
