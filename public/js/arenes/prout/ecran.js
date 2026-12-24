// Habillage par-dessus la 3D : touches à appuyer, fiches des prouts, bandeaux de la kill cam.
import { touche, PROUT as K } from '/shared/prout.js';

const FLECHES = ['M12 3 21 13H15.5V21H8.5V13H3Z', 'M21 12 11 21V15.5H3V8.5H11V3Z', 'M12 21 3 11H8.5V3H15.5V11H21Z', 'M3 12 13 3V8.5H21V15.5H13V21Z'], TONS = ['#ff5a5f', '#2f8fff', '#35c46a', '#ffb81c'];
const CSS = `
#gaz { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fffaf0; }
#gaz .noir { position: absolute; inset: 0; background: #000; opacity: 0; }
#gaz .bande { position: absolute; left: 0; right: 0; height: 11vh; background: #17122b; transition: transform .35s cubic-bezier(.3, 1.2, .5, 1); } #gaz .haut { top: 0; transform: translateY(-101%); } #gaz .bas { bottom: 0; transform: translateY(101%); } #gaz.cine .bande { transform: none; }
#gaz .piste { position: absolute; left: calc(var(--l) * 100%); bottom: 5vh; transform: translateX(-50%) scale(var(--e)); transform-origin: 50% 100%; display: flex; gap: 14px; align-items: center; padding: 12px 22px 16px; background: rgba(59, 47, 122, .5); border-radius: 40px; } #gaz .piste.multi { background: rgba(59, 47, 122, .62); border: 7px solid var(--j); }
#gaz .t { --k: 58px; width: var(--k); height: var(--k); border-radius: 30%; display: grid; place-items: center; background: #fff6e6; box-shadow: 0 5px 0 #b9a6e2; opacity: .8; } #gaz .t svg { width: 62%; fill: var(--c); } #gaz .t:first-child { --k: 108px; background: var(--c); box-shadow: inset 0 5px 6px rgba(255,255,255,.5), 0 7px 0 rgba(40, 25, 80, .55); opacity: 1; } #gaz .t:first-child svg { fill: #fff; }
body:has(.center.cote) #gaz .piste { left: calc(var(--l) * 62%); } #gaz .piste.ok .t:first-child { animation: gaz-ok .13s; } #gaz .piste.non { animation: gaz-non .38s; } #gaz .piste.non .t { filter: grayscale(1) brightness(.75); }
#gaz .reste { display: flex; gap: 5px; margin-right: 4px; } #gaz .reste i { width: 13px; height: 13px; border-radius: 50%; background: rgba(255,255,255,.35); } #gaz .reste i.on { background: #ffce3a; }
@keyframes gaz-ok { 40% { transform: scale(.82) translateY(6px); } } @keyframes gaz-non { 20%, 60% { translate: -16px; } 40%, 80% { translate: 16px; } }
#gaz .fiche { position: absolute; left: 4vw; bottom: 13vh; padding: 16px 26px 18px; min-width: 290px; background: #fff6e6; color: #3b2f7a; border-radius: 30px; border: 6px solid var(--c); box-shadow: 0 8px 0 rgba(40, 25, 80, .4); transition: transform .3s cubic-bezier(.3, 1.6, .5, 1), opacity .2s; } #gaz .fiche.non { transform: translateX(-130%); opacity: 0; }
#gaz .fiche b { display: block; font-size: 34px; line-height: 1.05; font-weight: 400; color: var(--c); } #gaz .fiche span { font-size: 21px; } #gaz .jauge { height: 20px; border-radius: 12px; background: #e0d3f5; overflow: hidden; margin: 9px 0 6px; } #gaz .jauge i { display: block; height: 100%; width: 0; border-radius: 12px; background: linear-gradient(90deg, #8bd34a, #ffce3a 50%, #ff5a4a); }
#gaz .titre { position: absolute; left: 0; right: 0; top: 20vh; text-align: center; font-size: clamp(34px, 6vw, 92px); line-height: 1; -webkit-text-stroke: 14px #2a1f55; paint-order: stroke fill; } #gaz .titre small { display: block; font-size: .42em; margin-top: 12px; -webkit-text-stroke-width: 9px; color: #ffe07a; } #gaz .titre.pop { animation: gaz-pop .4s cubic-bezier(.3, 1.9, .5, 1); } #gaz .titre.pied { top: auto; bottom: 14vh; }
@keyframes gaz-pop { from { transform: scale(1.9); opacity: 0; } }
#gaz .cam { position: absolute; left: 4vw; top: 2.6vh; font-size: 5vh; letter-spacing: .06em; display: none; align-items: center; gap: 16px; } #gaz .cam i { width: 2.6vh; height: 2.6vh; border-radius: 50%; background: #ff4d4d; animation: gaz-rec 1s steps(2) infinite; } #gaz .cam em { font-style: normal; font-size: .6em; color: #cfe85a; } #gaz .temps { position: absolute; left: 4vw; bottom: 3.4vh; font-size: 3.4vh; display: none; } #gaz.kill .cam, #gaz.kill .temps { display: flex; }
@keyframes gaz-rec { to { opacity: 0; } }
#gaz .liste { position: absolute; right: 3vw; top: 13vh; display: grid; gap: 8px; justify-items: end; } #gaz .liste div { display: flex; align-items: center; gap: 12px; padding: 6px 16px 8px; border-radius: 18px; background: rgba(28, 20, 58, .82); font-size: 21px; animation: gaz-in .22s; } #gaz .liste svg { width: 34px; } @keyframes gaz-in { from { transform: translateX(60px); opacity: 0; } }
@media (max-width: 700px) { #gaz .fiche { min-width: 0; padding: 10px 16px; } #gaz .fiche b { font-size: 24px; } #gaz .t { --k: 42px; } #gaz .t:first-child { --k: 80px; } #gaz .liste div { font-size: 15px; } }`;
const NUAGE = '<svg viewBox="0 0 40 26"><path fill="#cfe85a" d="M10 24a8 8 0 0 1-1-15.9A10 10 0 0 1 28 6a8.500 8.500 0 0 1 3 18z"/></svg>';

export function ecran() {
  document.getElementById('gaz')?.remove(); if (!document.getElementById('gaz-style')) { const s = document.createElement('style'); s.id = 'gaz-style'; s.textContent = CSS; document.head.append(s); }
  const el = (c, p, h = '') => { const d = document.createElement('div'); d.className = c; d.innerHTML = h; p.append(d); return d; }, base = document.createElement('div'); base.id = 'gaz'; document.getElementById('tags').after(base);
  const noir = el('noir', base); el('bande haut', base); el('bande bas', base); const pistes = new Map(), fiche = el('fiche non', base), titre = el('titre', base), cam = el('cam', base, '<i></i>KILL CAM<em></em>'), temps = el('temps', base), liste = el('liste', base);
  const nom = document.createElement('b'), info = document.createElement('span'), jauge = el('jauge', fiche, '<i></i>').firstChild, verdict = document.createElement('span'); fiche.prepend(nom, info); fiche.append(verdict); let dit = '';
  return {
    base, fin() { base.remove(); },
    mode({ cine = false, kill = false }) { base.classList.toggle('cine', cine); base.classList.toggle('kill', kill); },
    // Touches d'un joueur de cet écran : la première est à appuyer, les autres se préparent.
    piste(pid, { n, graine, bloque, k, m, couleur }) {
      let p = pistes.get(pid); if (!p) { const d = el('piste', base, `<div class="reste">${'<i></i>'.repeat(K.BOUCHEES)}</div>`); p = { d, n: -1, t: [] }; for (let i = 0; i < 4; i++) p.t.push(el('t', d)); p.d.append(p.d.firstChild); pistes.set(pid, p); }
      p.d.classList.toggle('multi', m > 1); p.d.style.setProperty('--l', (k + 0.5) / m); p.d.style.setProperty('--j', couleur); const large = document.body.querySelector('.center.cote') ? 0.62 : 1; p.d.style.setProperty('--e', Math.min(1, innerWidth * large / m / 490)); // chaque joueur de l'écran a sa bande, à sa couleur
      if (bloque !== p.bloque) { p.bloque = bloque; p.d.classList.toggle('non', bloque); } if (n === p.n) return;
      if (p.n >= 0) { p.d.classList.remove('ok'); void p.d.offsetWidth; p.d.classList.add('ok'); } p.n = n; p.t.forEach((t, i) => { const d = touche(graine, n + i); t.style.setProperty('--c', TONS[d]); t.innerHTML = `<svg viewBox="0 0 24 24"><path d="${FLECHES[d]}"/></svg>`; });
      [...p.d.querySelectorAll('.reste i')].forEach((i, k) => i.classList.toggle('on', k < n % K.BOUCHEES));
    },
    sansPistes() { for (const p of pistes.values()) p.d.remove(); pistes.clear(); },
    fiche(o) { fiche.classList.toggle('non', !o); if (!o) return; fiche.style.setProperty('--c', o.couleur); nom.textContent = o.nom; info.textContent = o.info; },
    jauge(k, texte = '') { jauge.style.width = `${Math.round(k * 100)}%`; if (verdict.textContent !== texte) verdict.textContent = texte; },
    titre(texte = '', sous = '', bas = false) { const c = texte + sous; if (c === dit) return; dit = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } titre.className = 'titre'; void titre.offsetWidth; titre.className = `titre${texte ? ' pop' : ''}${bas ? ' pied' : ''}`; },
    noir(k) { noir.style.opacity = k; }, cam(t, nom) { cam.lastChild.textContent = t; if (nom) cam.childNodes[1].textContent = nom; }, temps(t) { if (temps.textContent !== t) temps.textContent = t; },
    tue(a, b, ca = '#ffce3a', cb = '#fff') { const d = el('', liste, `<span></span>${NUAGE}<span></span>`); d.firstChild.textContent = a; d.firstChild.style.color = ca; d.lastChild.textContent = b; d.lastChild.style.color = cb; while (liste.children.length > 9) liste.firstChild.remove(); },
    vide() { liste.replaceChildren(); fiche.classList.add('non'); this.titre(); this.sansPistes(); this.mode({}); },
  };
}
