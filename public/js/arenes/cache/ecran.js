// Habillage de Cache-cache à la ferme : le rideau du chercheur, les titres, la consigne, les chances et les joueurs trouvés.
import { TOUCHES } from '../../interface/commun.js';

const LOUPE = '<svg viewBox="0 0 40 40"><circle cx="17" cy="17" r="11" fill="#bfeeff" stroke="#fff6e6" stroke-width="5"/><path d="M26 26 L35 35" stroke="#ffb52e" stroke-width="7" stroke-linecap="round"/></svg>';
const PLIS = 'repeating-linear-gradient(90deg, #a81f3a 0, #d8344a 2.4vw, #ff6472 4vw, #e0405a 5.4vw, #a81f3a 8vw)';
const CSS = `
#cch { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fffaf0; }
#cch .pan { position: absolute; top: -2vh; bottom: -2vh; width: 53vw; background: ${PLIS}; border-radius: 0 0 40px 40px; } #cch .pan.g { left: -1vw; transform-origin: 0 0; } #cch .pan.d { right: -1vw; transform-origin: 100% 0; }
#cch .pan::after { content: ""; position: absolute; left: 0; right: 0; bottom: 3vh; height: 5vh; background: radial-gradient(circle at 50% 0, #ffd23f 62%, transparent 65%) 0 0 / 4vh 5vh repeat-x, linear-gradient(#ffb52e, #ffb52e) 0 0 / 100% 1.2vh no-repeat; }
#cch .lambris { position: absolute; left: -1vw; right: -1vw; top: 0; height: 15vh; background: radial-gradient(ellipse at 50% 0, #e8405a 66%, #ffd23f 67% 72%, transparent 73%) 0 0 / 12.75vw 15vh repeat-x; }
#cch .tenture.non { display: none; }
#cch .titre { position: absolute; left: 0; right: 0; top: 17vh; text-align: center; font-size: clamp(32px, 6vw, 94px); line-height: 1.02; -webkit-text-stroke: 14px #2a1f55; paint-order: stroke fill; } #cch .titre small { display: block; font-size: .42em; margin-top: 12px; -webkit-text-stroke-width: 9px; color: #ffe08a; } #cch .titre.pop { animation: cch-pop .3s cubic-bezier(.3, 1.7, .5, 1); }
@keyframes cch-pop { from { transform: scale(1.7); opacity: 0; } }
#cch .bas { position: absolute; left: 50%; width: 92vw; bottom: 3vh; transform: translateX(-50%); display: grid; gap: 10px; justify-items: center; }
#cch .consigne { padding: 8px 26px 10px; border-radius: 26px; background: #fff6e6; color: #3b2f7a; font-size: clamp(17px, 2vw, 28px); box-shadow: 0 5px 0 rgba(43, 31, 85, .4); text-align: center; } #cch .consigne:empty { display: none; }
#cch .etat { display: flex; align-items: center; gap: 8px; padding: 6px 16px; border-radius: 26px; background: rgba(43, 31, 85, .88); } #cch .etat.non { display: none; } #cch .etat svg { width: 36px; height: 36px; display: block; transition: .3s; } #cch .etat svg.fini { opacity: .25; transform: scale(.8); }
#cch .etat i { width: 26px; height: 26px; border-radius: 50%; border: 4px solid rgba(255, 246, 230, .45); background: transparent; box-sizing: border-box; } #cch .etat i.vu { background: var(--c); border-color: #fff6e6; animation: cch-pop .35s; } #cch .etat b { width: 3px; height: 26px; border-radius: 2px; background: rgba(255, 246, 230, .35); margin: 0 6px; }
#cch .touches { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -14%); display: flex; gap: 1.4vw; } #cch .touches.non { display: none; } #cch .touches div { width: 13vw; padding: 14px 6px 12px; border-radius: 22px; background: #fff6e6; color: #3b2f7a; text-align: center; font-size: clamp(13px, 1.5vw, 21px); line-height: 1.15; box-shadow: 0 6px 0 rgba(43, 31, 85, .45); } #cch .touches strong { display: block; font-size: 2.1em; line-height: 1.1; color: #e0405a; font-weight: 400; } #cch .touches .touches { position: static; transform: none; display: inline-flex; } #cch .touches kbd { font-size: 22px; height: 38px; min-width: 38px; }
@media (min-width: 1000px) { #cch.essai .titre { right: 35vw; font-size: clamp(28px, 4vw, 64px); } #cch.essai .bas { left: 32.5vw; width: 60vw; } #cch.essai .touches { left: 32.5vw; } #cch.essai .touches div { width: 10vw; } }
@media (max-width: 700px) { #cch .titre { -webkit-text-stroke-width: 9px; } #cch .etat svg { width: 26px; height: 26px; } }`;
const ORDRE = [['←', 'Meule de foin'], ['↑', 'Cabane'], ['↓', 'Puits'], ['→', 'Poulailler'], ['Action', 'Tonneau']];

export function ecran() {
  document.getElementById('cch')?.remove(); if (!document.getElementById('cch-style')) { const s = document.createElement('style'); s.id = 'cch-style'; s.textContent = CSS; document.head.append(s); }
  const el = (c, p, h = '') => { const d = document.createElement('div'); d.className = c; d.innerHTML = h; p.append(d); return d; }, base = document.createElement('div'); base.id = 'cch'; document.getElementById('tags').after(base);
  const tenture = el('tenture non', base, '<div class="pan g"></div><div class="pan d"></div><div class="lambris"></div>'), [g, d, haut] = tenture.children, touches = el('touches non', base, ORDRE.map(([t, n]) => `<div><strong>${t}</strong>${n}</div>`).join('')), titre = el('titre', base), bas = el('bas', base), consigne = el('consigne', bas), etat = el('etat non', bas); touches.lastChild.firstChild.replaceChildren(TOUCHES.action('auto')); let dernier = '', cle = '';
  return {
    fin() { base.remove(); },
    // k : 1 fermé, 0 ouvert.
    rideau(k) { tenture.classList.toggle('non', k <= 0); if (k <= 0) return; const s = k >= 1 ? 1 : 0.1 + 0.9 * k, x = (1 - k) * 12; g.style.transform = `translateX(${-x}vw) scaleX(${s})`; d.style.transform = `translateX(${x}vw) scaleX(${s})`; haut.style.transform = `translateY(${-(1 - k) * 110}%)`; },
    essai(on) { base.classList.toggle('essai', on); }, // panneau d'entraînement affiché à droite : tout se décale à gauche
    touches(on) { touches.classList.toggle('non', !on); },
    titre(texte = '', sous = '') { const c = `${texte}|${sous}`; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } titre.classList.remove('pop'); void titre.offsetWidth; titre.classList.add('pop'); },
    consigne(t = '') { if (consigne.textContent !== t) consigne.textContent = t; },
    etat(chances, total, gens) { // gens : [couleur, trouvé]
      etat.classList.toggle('non', !gens); if (!gens) return; const c = JSON.stringify([chances, gens]); if (c === cle) return; cle = c;
      etat.innerHTML = Array.from({ length: total }, (_, i) => (i < chances ? LOUPE : LOUPE.replace('<svg', '<svg class="fini"'))).join('') + '<b></b>' + gens.map(([k, vu]) => `<i class="${vu ? 'vu' : ''}" style="--c:${k}"></i>`).join('');
    },
  };
}
