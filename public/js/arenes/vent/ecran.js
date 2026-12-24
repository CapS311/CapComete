// Habillage de Vent de face : rose des vents, prochain vent annoncé, points gagnés et titres.
const FLECHE = '<svg viewBox="0 0 100 100"><path d="M50 6 82 48H63V92H37V48H18Z"/></svg>';
const CSS = `
#vent { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fffaf0; }
#vent .meteo { position: absolute; left: 50%; bottom: 2.4vh; transform: translateX(-50%); display: flex; align-items: center; gap: 14px; transition: opacity .3s; } #vent.scene .meteo { opacity: 0; } body:has(.center.cote) #vent .meteo { left: 32.5%; }
#vent .rose { position: relative; width: clamp(92px, 15vh, 156px); aspect-ratio: 1; border-radius: 50%; background: #fff6e6; border: 7px solid var(--c, #3f9fd8); box-shadow: 0 7px 0 rgba(40, 25, 80, .4), inset 0 -8px 0 #f0dfc0; transition: border-color .2s; }
#vent .rose svg { position: absolute; inset: 7%; width: 86%; height: 86%; fill: var(--c, #3f9fd8); transform: rotate(var(--a, 0deg)) scale(var(--s, 1)); }
#vent .force { min-width: 132px; padding: 8px 18px 10px; border-radius: 24px; background: rgba(43, 31, 85, .82); line-height: 1; } #vent .force b { font-weight: 400; font-size: 40px; font-variant-numeric: tabular-nums; } #vent .force small { color: #fffaf0; font-size: 19px; margin-left: 5px; } #vent .force span { display: block; font-size: 17px; margin-top: 4px; color: #ffe07a; }
#vent .suite { display: flex; align-items: center; gap: 10px; padding: 8px 18px 8px 10px; border-radius: 24px; background: #fff6e6; color: #3b2f7a; border: 5px solid var(--c, #3f9fd8); font-size: 20px; line-height: 1.05; transition: transform .25s cubic-bezier(.3, 1.7, .5, 1), opacity .2s; } #vent .suite.non { transform: scale(.6); opacity: 0; }
#vent .suite svg { width: 52px; fill: var(--c, #3f9fd8); transform: rotate(var(--a, 0deg)); } #vent .suite.rafale { animation: vent-alerte .4s infinite alternate; } @keyframes vent-alerte { to { background: #ffd3c4; } }
#vent .pts { position: absolute; left: 0; top: 0; font-size: 30px; white-space: nowrap; -webkit-text-stroke: 8px #2a1f55; paint-order: stroke fill; color: var(--j); animation: vent-pts 1.3s forwards; } #vent .pts.grand { font-size: 46px; }
@keyframes vent-pts { 0% { transform: translate(-50%, 0) scale(.4); } 14% { transform: translate(-50%, -26px) scale(1.2); } 24% { transform: translate(-50%, -30px) scale(1); } 75% { opacity: 1; } 100% { transform: translate(-50%, -84px); opacity: 0; } }
#vent .titre { position: absolute; left: 0; right: 0; top: 18vh; text-align: center; font-size: clamp(34px, 6.4vw, 100px); line-height: 1; -webkit-text-stroke: 14px #2a1f55; paint-order: stroke fill; } #vent .titre small { display: block; font-size: .42em; margin-top: 12px; -webkit-text-stroke-width: 9px; color: #ffe07a; } #vent .titre.pop { animation: vent-pop .4s cubic-bezier(.3, 1.9, .5, 1); } #vent .titre.pied { top: auto; bottom: 13vh; }
@keyframes vent-pop { from { transform: scale(1.8); opacity: 0; } }
@media (max-width: 700px) { #vent .force { min-width: 0; } #vent .force b { font-size: 28px; } #vent .suite { font-size: 15px; } #vent .suite svg { width: 34px; } #vent .pts { font-size: 22px; } #vent .pts.grand { font-size: 32px; } }`;
const cap = (x, z) => Math.atan2(x, -z) * 180 / Math.PI, couleur = (v) => (v >= 40 ? '#ff4f4a' : v >= 24 ? '#ff9a2e' : v >= 14 ? '#2f9fd8' : '#35b97a');

export function ecran() {
  document.getElementById('vent')?.remove(); if (!document.getElementById('vent-style')) { const s = document.createElement('style'); s.id = 'vent-style'; s.textContent = CSS; document.head.append(s); }
  const el = (c, p, h = '') => { const d = document.createElement('div'); d.className = c; d.innerHTML = h; p.append(d); return d; }, base = document.createElement('div'); base.id = 'vent'; document.getElementById('tags').after(base);
  const meteo = el('meteo', base), rose = el('rose', meteo, FLECHE), force = el('force', meteo, '<b>0</b><small>km/h</small><span></span>'), suite = el('suite non', meteo, `${FLECHE}<div></div>`), titre = el('titre', base), kmh = force.querySelector('b'), mot = force.querySelector('span'), dit = suite.lastChild; let dernier = '';
  const ecrire = (n, t) => { if (n.textContent !== t) n.textContent = t; };
  return {
    fin() { base.remove(); }, scene(on) { base.classList.toggle('scene', on); },
    vent([x, z], [nx, nz], c, r, annonce) {
      const v = Math.hypot(x, z), n = Math.hypot(nx, nz), la = c < annonce && c > 0;
      if (v > 1) rose.style.setProperty('--a', `${cap(x, z).toFixed(1)}deg`); rose.style.setProperty('--s', Math.min(1, 0.55 + v / 90).toFixed(2)); rose.style.setProperty('--c', couleur(v)); ecrire(kmh, String(Math.round(v))); ecrire(mot, v >= 40 ? 'Rafale !' : v >= 24 ? 'Vent fort' : v >= 14 ? 'Bon vent' : 'Petite brise');
      suite.classList.toggle('non', !la); suite.classList.toggle('rafale', la && !!r); if (la) { suite.style.setProperty('--a', `${cap(nx, nz).toFixed(1)}deg`); suite.style.setProperty('--c', couleur(n)); ecrire(dit, `${r ? 'Rafale' : 'Ensuite'} ${Math.round(n)} km/h dans ${Math.ceil(c)} s`); }
    },
    points(x, y, texte, c, grand) { const d = el(`pts${grand ? ' grand' : ''}`, base); d.textContent = texte; d.style.cssText = `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--j:${c}`; setTimeout(() => d.remove(), 1300); },
    titre(texte = '', sous = '', bas = false) { const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } titre.className = 'titre'; void titre.offsetWidth; titre.className = `titre${texte ? ' pop' : ''}${bas ? ' pied' : ''}`; },
  };
}
