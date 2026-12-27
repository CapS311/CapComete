// Menus à la manette : le stick ou la croix passe d'un bouton à l'autre selon leur place à l'écran, le bouton d'action appuie.
const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
const range = (b, ici) => { const s = b.closest('.morceaux'); if (!s || s.contains(ici)) return false; const r = b.getBoundingClientRect(), q = s.getBoundingClientRect(); return r.bottom < q.top + 8 || r.top > q.bottom - 8; }; // défilé hors de la liste : on n'y saute pas du dehors
const milieu = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
export function naviguer(racines, { dir, appuie }) {
  const l = racines.flatMap((r) => [...r.querySelectorAll('button:not(:disabled), select, summary, input[type=range]')]).filter(visible); if (!l.length) return false;
  const ici = l.includes(document.activeElement) ? document.activeElement : null; if (!ici) { (l.find((b) => b.matches('.btn.grand')) ?? l[0]).focus(); return true; }
  if (ici.type === 'range' && ['gauche', 'droite'].includes(dir)) { ici.value = +ici.value + (dir === 'droite' ? 5 : -5); ici.dispatchEvent(new Event('input')); ici.dispatchEvent(new Event('change')); return true; } // une barre se règle de côté
  if (dir) {
    const [x, y] = milieu(ici), s = { haut: [0, -1], bas: [0, 1], gauche: [-1, 0], droite: [1, 0] }[dir]; let mieux = null, note = Infinity;
    for (const b of l) { if (b === ici || range(b, ici)) continue; const [u, v] = milieu(b), a = (u - x) * s[0] + (v - y) * s[1], c = Math.abs((u - x) * s[1]) + Math.abs((v - y) * s[0]); if (a < 6) continue; const n = a + c * 2.4; if (n < note) { note = n; mieux = b; } }
    if (mieux) { mieux.focus(); mieux.scrollIntoView({ block: 'nearest' }); } return !!mieux;
  }
  if (appuie) { if (ici.tagName === 'SELECT') { ici.selectedIndex = (ici.selectedIndex + 1) % ici.options.length; ici.dispatchEvent(new Event('change')); } else ici.click(); } return true;
}
