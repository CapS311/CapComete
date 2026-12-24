// Affichage de Gardien de la comète : titres, et recharges de la charge et du souffle pour le gardien de cet écran.
const CSS = `
#chat { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fff8e6; }
#chat .titre { position: absolute; left: 0; right: 0; top: 17vh; text-align: center; font-size: clamp(34px, 6vw, 96px); line-height: 1; -webkit-text-stroke: 14px #2f3283; paint-order: stroke fill; } #chat .titre small { display: block; font-size: .42em; margin-top: 12px; -webkit-text-stroke-width: 9px; color: #ffe07a; } #chat .titre.pop { animation: chat-pop .4s cubic-bezier(.3, 1.9, .5, 1); }
@keyframes chat-pop { from { transform: scale(1.7); opacity: 0; } }
#chat .pouvoirs { position: absolute; left: 50%; bottom: 3.4vh; transform: translateX(-50%); display: flex; gap: 16px; transition: opacity .3s; } #chat .pouvoirs.non { opacity: 0; }
#chat .pouvoirs div { position: relative; overflow: hidden; min-width: clamp(130px, 13vw, 210px); padding: 8px 20px; text-align: center; border-radius: 18px; border: 5px solid #fff8e6; background: #6a6fb8; font-size: clamp(17px, 1.7vw, 27px); } #chat .pouvoirs div.pret { box-shadow: 0 0 0 4px #ffd23f; }
#chat .pouvoirs i { position: absolute; inset: 0; transform-origin: left; background: #ff8a2e; } #chat .pouvoirs div + div i { background: #1fb5a8; } #chat .pouvoirs b { position: relative; font-weight: normal; }
@media (max-width: 700px) { #chat .titre { -webkit-text-stroke-width: 9px; } }`;

export function ecran() {
  document.getElementById('chat')?.remove(); if (!document.getElementById('chat-style')) { const s = document.createElement('style'); s.id = 'chat-style'; s.textContent = CSS; document.head.append(s); }
  const base = document.createElement('div'), titre = document.createElement('div'), barre = document.createElement('div'); base.id = 'chat'; document.getElementById('tags').after(base); titre.className = 'titre'; barre.className = 'pouvoirs non';
  const cases = ['Foncer', 'Souffle'].map((n) => { const d = document.createElement('div'), i = document.createElement('i'), b = document.createElement('b'); b.textContent = n; d.append(i, b); barre.append(d); return { d, i, v: -1 }; }); base.append(titre, barre);
  let dernier = '', reste = 0;
  return {
    fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.4) { reste = duree; const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } titre.className = 'titre'; void titre.offsetWidth; titre.className = `titre${texte ? ' pop' : ''}`; },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); },
    pouvoirs(on, ...l) { barre.classList.toggle('non', !on); if (!on) return; l.forEach((r, k) => { const c = cases[k], v = Math.round((1 - r) * 50) / 50; if (v === c.v) return; c.v = v; c.i.style.transform = `scaleX(${v})`; c.d.className = v >= 1 ? 'pret' : ''; }); }, // recharges, de 1 (vient de servir) à 0 (prêt)
  };
}
