// Affichage de Perruque-toi de là ! : titres, éclair du flash, photo du moment et album de fin. Les photos sont de vraies images de la partie.
const CSS = `
#perruque { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fff8e6; text-align: center; }
#perruque .titre { position: absolute; left: 0; right: 0; bottom: 8vh; font-size: clamp(32px, 5.2vw, 84px); line-height: 1; -webkit-text-stroke: 14px #7a2fae; paint-order: stroke fill; } #perruque .titre small { display: block; font-size: .42em; margin-top: 10px; -webkit-text-stroke-width: 9px; color: #ffe07a; }
#perruque .alerte { position: absolute; inset: 0; opacity: 0; transition: opacity .1s; box-shadow: inset 0 0 9vmin 1.6vmin #ff2f4f; } #perruque .eclair { position: absolute; inset: 0; background: #fffdf2; opacity: 0; }
#perruque .photo { background: #fffdf6; border-radius: 6px; padding: 1.1% 1.1% 0; box-shadow: 0 10px 26px rgba(40, 20, 60, .4); color: #6a3f8a; } #perruque .photo canvas { display: block; width: 100%; border-radius: 3px; } #perruque .photo span { display: block; line-height: 1; padding: 6px 0 8px; }
#perruque .moment { position: absolute; right: 2.5vw; bottom: 3vh; width: min(25vw, 46vh); transform: rotate(3deg); } #perruque .moment span { font-size: clamp(16px, 1.9vw, 30px); }
#perruque .album { position: absolute; right: 3vw; top: 13vh; width: min(60vw, 118vh); padding: 2vh 2vw 2.4vh; background: #ff9ad0; border: 6px solid #fff3d6; border-radius: 26px; box-shadow: 0 16px 40px rgba(40, 20, 60, .45); box-sizing: border-box; } #perruque .album b { display: block; font-weight: 400; font-size: clamp(22px, 3vw, 48px); line-height: 1.1; margin-bottom: 1.4vh; -webkit-text-stroke: 8px #7a2fae; paint-order: stroke fill; }
#perruque .album > div { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.6vh 1.2vw; } #perruque .album .photo { padding: 3% 3% 0; } #perruque .album .photo span { font-size: clamp(10px, 1.05vw, 17px); padding: 5px 0 6px; } #perruque .album .photo:nth-child(odd) { transform: rotate(-2.5deg); } #perruque .album .photo:nth-child(even) { transform: rotate(2deg); }
#perruque .pop { animation: perruque-pop .35s cubic-bezier(.3, 1.9, .5, 1); } #perruque .tombe { animation: perruque-tombe .4s cubic-bezier(.3, 1.5, .5, 1) backwards; }
@keyframes perruque-pop { from { scale: 1.6; opacity: 0; } } @keyframes perruque-tombe { from { scale: 2.2; opacity: 0; } }
`;
const LEGENDES = ['Tout naturel', 'Volume maxi', 'Brushing raté', 'Ma vraie couleur', 'Trop de laque', 'Coiffée au pétard', 'Chez le coiffeur', 'À recoiffer'];
export function ecran() {
  document.getElementById('perruque')?.remove(); if (!document.getElementById('perruque-style')) { const s = document.createElement('style'); s.id = 'perruque-style'; s.textContent = CSS; document.head.append(s); }
  const el = (c, dans) => { const d = document.createElement('div'); d.className = c; dans?.append(d); return d; }, base = el(''), alerte = el('alerte', base), eclair = el('eclair', base), moment = el('photo moment', base), titre = el('titre', base); base.id = 'perruque'; moment.hidden = true; document.getElementById('tags').after(base);
  const photos = []; let dernier = '', reste = 0, blanc = 0, rouge = false, tient = 0; const pop = (e) => { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };
  const cadre = (d, i) => { const s = document.createElement('span'); s.textContent = LEGENDES[i % 8]; d.replaceChildren(photos[i], s); return d; };
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.5) { reste = duree; const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } if (texte) pop(titre); },
    alerte(oui) { if (oui !== rouge) { rouge = oui; alerte.style.opacity = oui ? 0.85 : 0; } },
    eclair(force = 1) { blanc = force; },
    // Garde le centre de l'image qui vient d'être dessinée, au format 3/2.
    garde(source) { const c = document.createElement('canvas'), w = source.width, h = source.height, k = Math.min(w / 3, h / 2); c.width = 540; c.height = 360; c.getContext('2d').drawImage(source, (w - k * 3) / 2, (h - k * 2) / 2, k * 3, k * 2, 0, 0, 540, 360); photos.push(c); cadre(moment, photos.length - 1); moment.hidden = false; tient = 1.5; pop(moment); },
    album() { moment.hidden = true; if (!photos.length) return; const a = el('album pop', base), t = document.createElement('b'), g = document.createElement('div'); t.textContent = 'L’album du concours'; a.append(t, g); photos.slice(-8).forEach((_, i) => { const p = cadre(el('photo tombe', g), i); p.style.animationDelay = `${0.2 + i * 0.12}s`; }); },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); if (blanc > 0 || eclair.style.opacity > 0) { blanc = Math.max(0, blanc - dt * 3.2); eclair.style.opacity = blanc; } if (tient > 0 && (tient -= dt) <= 0) moment.hidden = true; },
  };
}
