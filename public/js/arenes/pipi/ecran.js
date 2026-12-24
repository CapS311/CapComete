// Grands titres par-dessus la 3D.
const CSS = `
#pipi { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fffaf0; }
#pipi div { position: absolute; left: 0; right: 0; bottom: 13vh; text-align: center; font-size: clamp(34px, 6vw, 92px); line-height: 1; -webkit-text-stroke: 14px #2a1f55; paint-order: stroke fill; } #pipi small { display: block; font-size: .42em; margin-top: 12px; -webkit-text-stroke-width: 9px; color: #ffe07a; } #pipi .pop { animation: pipi-pop .4s cubic-bezier(.3, 1.9, .5, 1); }
@keyframes pipi-pop { from { transform: scale(1.9); opacity: 0; } }`;

export function ecran() {
  document.getElementById('pipi')?.remove(); if (!document.getElementById('pipi-style')) { const s = document.createElement('style'); s.id = 'pipi-style'; s.textContent = CSS; document.head.append(s); }
  const base = document.createElement('div'), d = document.createElement('div'); base.id = 'pipi'; base.append(d); document.getElementById('tags').after(base); let dit = '';
  return {
    titre(texte = '', sous = '') { if (texte + sous === dit) return; dit = texte + sous; d.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; d.append(s); } d.className = ''; void d.offsetWidth; d.className = texte ? 'pop' : ''; },
    fin() { base.remove(); },
  };
}