// Enseigne de Brumebourg : un panneau de bois suspendu à une potence de fer, une lanterne et un corbeau.
const SOUS = { brumebourg: 'Le manoir de l’astronome', shibuya: 'Le grand carrefour', roquettes: 'En kart !' };
export function logo(id = 'brumebourg', nom = 'Brumebourg') {
  const el = document.createElement('div'); el.className = 'enseigne';
  const letters = [...nom], step = 53.5, x0 = 332.75 - (nom.length - 1) * step / 2, wob = [0, -5, 3, -3, 4, -4, 3, -2, 4, -3], tilt = [-4, 3, -2, 2, -3, 4, -2, 3, -3, 4];
  const word = (cls) => letters.map((c, i) => `<text class="${cls}" x="${x0 + i * step}" y="${196 + wob[i % 10]}" transform="rotate(${tilt[i % 10]} ${x0 + i * step} 180)">${c}</text>`).join('');
  el.innerHTML = `<svg viewBox="0 0 700 330" role="img" aria-label="${nom}">
    <defs>
      <linearGradient id="bois" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0b878"/><stop offset="1" stop-color="#c98048"/></linearGradient>
      <linearGradient id="lettre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#fff1bf"/><stop offset="1" stop-color="#ffce3a"/></linearGradient>
      <radialGradient id="lueur"><stop offset="0" stop-color="#ffd27a" stop-opacity=".95"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
    </defs>
    <path d="M22 40H650q26 0 26 24t-20 22q-14-2-12-16" fill="none" stroke="#4a3a8c" stroke-width="13" stroke-linecap="round"/>
    <path d="M130 44V112M540 44V112" stroke="#4a3a8c" stroke-width="7" stroke-dasharray="11 7" stroke-linecap="round"/>
    <path d="M34 104 58 96 640 100 664 108 656 146 668 182 654 224 640 238 330 232 52 240 32 226 42 186 28 150Z" fill="url(#bois)" stroke="#4a3a8c" stroke-width="11" stroke-linejoin="round"/>
    <path d="M56 140q140-10 290 0t290-4M52 200q160 10 300 2t294 4" fill="none" stroke="#a8643a" stroke-width="4" opacity=".55"/>
    ${word('ombre')}${word('mot')}
    <circle cx="640" cy="262" r="66" fill="url(#lueur)"/><path d="M640 226v14M622 240h36l5 10h-46zM624 250h32l-4 34h-24zM620 284h40v8h-40z" fill="#ffcf70" stroke="#4a3a8c" stroke-width="6" stroke-linejoin="round"/>
    <g fill="#4a3a8c"><path d="M196 34q-10-34 24-40 10-24 34-20 18 4 18 18l20 8-20 6q0 24-26 30l-44 6-26 20 4-20z"/><circle cx="254" cy="-10" r="4.5" fill="#ffd27a"/></g>
    <text class="sous" x="350" y="284">${SOUS[id] ?? ''}</text>
  </svg>`;
  return el;
}
