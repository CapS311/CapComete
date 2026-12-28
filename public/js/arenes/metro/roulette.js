// La roulette de Métro, boulot, solo ! : elle tourne au début de la partie et s'arrête sur la chanson tirée par le serveur. La même pour tous les écrans.
import { METRO as K, MORCEAUX } from '/shared/metro.js';

// Classes en mr- : le jeu a déjà une .roue (case Chance), dont le style effaçait celle-ci.
const CSS = `
#metro-roulette { position: fixed; inset: 0; display: grid; place-items: center; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fff8e6; text-align: center; background: radial-gradient(circle, rgba(38, 16, 78, .62), rgba(38, 16, 78, .12) 62%, transparent 75%); transition: opacity .3s; }
#metro-roulette.cache { opacity: 0; }
#metro-roulette .mr-roue { position: relative; width: min(66vh, 60vw); aspect-ratio: 1; margin-top: 8vh; animation: mr-entree .5s cubic-bezier(.3, 1.6, .5, 1); } @keyframes mr-entree { from { transform: scale(.2) rotate(-90deg); } }
#metro-roulette canvas { width: 100%; height: 100%; display: block; will-change: transform; filter: drop-shadow(0 12px 0 rgba(20, 8, 44, .45)); }
#metro-roulette .mr-aiguille { position: absolute; left: 50%; top: -3.4vh; width: 7vh; height: 8vh; margin-left: -3.5vh; transform-origin: 50% 20%; } #metro-roulette .mr-aiguille path { fill: #ffd23f; stroke: #47206b; stroke-width: 7; stroke-linejoin: round; }
#metro-roulette .mr-mot { position: absolute; top: 5vh; left: 0; right: 0; font-size: clamp(28px, 6vh, 72px); line-height: 1; -webkit-text-stroke: 12px #47206b; paint-order: stroke fill; }
#metro-roulette .mr-tiree { position: absolute; left: 50%; top: 54%; transform: translate(-50%, -50%); min-width: 34vw; padding: 2.4vh 3vw 2.8vh; border-radius: 28px; background: #47206b; border: 6px solid #ffd23f; box-shadow: 0 10px 0 rgba(20, 8, 44, .5); font-size: clamp(34px, 8vh, 96px); line-height: 1.05; white-space: nowrap; animation: mr-tombe .4s cubic-bezier(.3, 1.9, .5, 1); } #metro-roulette .mr-tiree small { display: block; margin-top: .8vh; font-size: .42em; color: #ffe07a; } #metro-roulette .mr-tiree[hidden] { display: none; }
@keyframes mr-tombe { from { transform: translate(-50%, -50%) scale(.3); } }
`;
const TEINTES = ['#ff5fa2', '#ffb51f', '#22b8e8', '#8a5cf0', '#2fc27a', '#ff6b3d'], TAU = Math.PI * 2, TOURS = 6;

export function roulette(son) {
  document.getElementById('metro-roulette')?.remove(); if (!document.getElementById('metro-roulette-style')) { const s = document.createElement('style'); s.id = 'metro-roulette-style'; s.textContent = CSS; document.head.append(s); }
  let base = null, roue, aiguille, mot, gagne, t = 0, vise = 0, part = 1, cran = 0, elan = 0, fini = false;

  function peindre(l, n) {
    const c = roue, T = c.width = c.height = 1024, g = c.getContext('2d'), R = T / 2 - 14; part = TAU / n; g.translate(T / 2, T / 2); g.textAlign = 'right'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (let i = 0; i < n; i++) { // la part i commence en haut et tourne vers la droite
      const m = MORCEAUX[l[i % l.length]], a = i * part - Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R - 30, a, a + part); g.closePath(); g.fillStyle = TEINTES[(i % l.length) % TEINTES.length]; g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff8e6'; g.stroke();
      g.save(); g.rotate(a + part / 2); let s = 62; do g.font = `${s -= 2}px "Lilita One", sans-serif`; while (g.measureText(m.titre).width > R * 0.6 || s > part * R * 0.42); g.lineWidth = s * 0.2; g.strokeStyle = '#47206b'; g.strokeText(m.titre, R - 62, 0); g.fillStyle = '#fff'; g.fillText(m.titre, R - 62, 0); g.restore();
    }
    g.beginPath(); g.arc(0, 0, R - 18, 0, TAU); g.lineWidth = 36; g.strokeStyle = '#47206b'; g.stroke(); for (let i = 0; i < 24; i++) { g.beginPath(); g.arc(Math.cos(i * TAU / 24) * (R - 18), Math.sin(i * TAU / 24) * (R - 18), 9, 0, TAU); g.fillStyle = i % 2 ? '#fff8e6' : '#ffd23f'; g.fill(); }
    g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 16; g.strokeStyle = '#47206b'; g.stroke(); g.fillStyle = '#47206b'; for (const x of [-30, 26]) { g.beginPath(); g.ellipse(x, 30, 20, 15, -0.35, 0, TAU); g.fill(); g.fillRect(x + 11, -42, 8, 72); } g.beginPath(); g.moveTo(-19, -46); g.lineTo(45, -56); g.lineTo(45, -34); g.lineTo(-19, -24); g.fill();
  }
  function ouvrir(l, m, r) {
    base = document.createElement('div'); base.id = 'metro-roulette'; roue = document.createElement('canvas'); mot = document.createElement('div'); mot.className = 'mr-mot'; mot.textContent = 'Quelle chanson ?'; gagne = document.createElement('div'); gagne.className = 'mr-tiree'; gagne.hidden = true;
    const d = document.createElement('div'); d.className = 'mr-roue'; d.append(roue); d.insertAdjacentHTML('beforeend', '<svg class="mr-aiguille" viewBox="0 0 70 80"><path d="M8 8h54L35 72z"/></svg>'); aiguille = d.lastChild; base.append(d, mot, gagne); (document.getElementById('metro') ?? document.getElementById('tags')).after(base);
    const fois = Math.max(1, Math.round(9 / l.length)), n = l.length * fois; peindre(l, n); const i = l.indexOf(m) + l.length * (Math.floor(r * 97) % fois); vise = TOURS * TAU - (i + 0.5 + (r - 0.5) * 0.7) * part; t = 0; cran = 0; elan = 0; fini = false;
  }
  return {
    // l : chansons possibles ; m : celle qui est tirée ; r : hasard du serveur, de 0 à 1 ; ts : secondes depuis le début du tirage
    montre(l, m, r, ts, dt) {
      if (!base) ouvrir(l, m, r); t += dt; if (Math.abs(t - ts) > 0.2) t = ts;
      const u = Math.min(1, t / K.TOURNE), a = vise * (1 - (1 - u) ** 3.4), c = Math.floor(a / part); roue.style.transform = `rotate(${a}rad)`; if (c !== cran) { cran = c; elan = 1; son('cran'); } elan = Math.max(0, elan - dt * 9); aiguille.style.transform = `rotate(${-elan * 22}deg)`;
      if (u === 1 && !fini) { fini = true; const s = document.createElement('small'); s.textContent = MORCEAUX[m].auteur; gagne.textContent = MORCEAUX[m].titre; gagne.append(s); gagne.hidden = false; mot.textContent = 'En piste !'; son('gagne'); }
    },
    range() { if (!base) return; const b = base; base = null; b.classList.add('cache'); setTimeout(() => b.remove(), 320); },
  };
}
