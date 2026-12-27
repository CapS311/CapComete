// Clavier et manettes. Les touches sont repérées par position : WASD = ZQSD sur un clavier français.
const down = new Set(); export const tapped = new Set(); // tapped : appuis plus courts qu'une image
const held = (k) => down.has(k) || tapped.has(k);
export const endPoll = () => tapped.clear();
const typing = () => /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName);
const GAME = new Set(['Space', 'Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
let inGame = () => false;
export const setInGame = (f) => { inGame = f; };
// Dernier appareil touché : 'clavier' ou 'g0' à 'g7'. Les touches dessinées à l'écran suivent (interface/commun.js).
let dernier = 'clavier'; const suiveurs = [];
export const appareil = () => dernier, surAppareil = (f) => suiveurs.push(f);
const signale = (d) => { if (d !== dernier) { dernier = d; for (const f of suiveurs) f(d); } };
const padsVus = Array.from({ length: 8 }, () => ({ b: [], dir: null, a: 0 }));
// Une lecture par image. Rend ce qui vient d'être fait sur les manettes : [{ i, b: boutons enfoncés à l'instant, dir: 'haut', 'droite', 'bas' ou 'gauche', x: stick droit }]
export function lirePads(now) {
  const out = []; const l = navigator.getGamepads?.() ?? [];
  for (let i = 0; i < 8; i++) {
    const g = l[i], v = padsVus[i]; if (!g) { if (dernier === `g${i}`) signale('clavier'); v.b = []; continue; }
    const b = g.buttons.map((q) => q.pressed), neufs = b.flatMap((on, k) => (on && !v.b[k] ? [k] : [])), x = g.axes[0] || 0, z = g.axes[1] || 0, dir = z < -0.55 || b[12] ? 'haut' : z > 0.55 || b[13] ? 'bas' : x < -0.55 || b[14] ? 'gauche' : x > 0.55 || b[15] ? 'droite' : null;
    let pas = null; if (dir !== v.dir) { v.dir = pas = dir; v.a = now + 380; } else if (dir && now > v.a) { pas = dir; v.a = now + 130; } // direction tenue : elle se répète
    v.b = b; if (neufs.length || dir) signale(`g${i}`); const tourne = Math.abs(g.axes[2] || 0) > 0.25 ? g.axes[2] : 0; if (neufs.length || pas || tourne) out.push({ i, b: neufs, dir: pas, x: tourne });
  }
  return out;
}
// Gâchettes : R2 zoome (-1), L2 dézoome (1), plus ou moins vite selon l'appui. Seulement les manettes reconnues : sur les autres, ces numéros peuvent être d'autres boutons.
export function gachettes() { let y = 0; for (const g of navigator.getGamepads?.() ?? []) { if (g?.mapping !== 'standard') continue; const f = (k) => { const b = g.buttons[k], v = Math.max(b?.value || 0, b?.pressed ? 0.3 : 0); return v > 0.12 ? v : 0; }, v = f(6) - f(7); if (Math.abs(v) > Math.abs(y)) y = v; } return y; }
// Famille de la manette, pour dessiner ses vrais boutons.
export const famille = (d) => { const id = navigator.getGamepads?.()[+d[1]]?.id ?? ''; return /054c|sony|dualshock|dualsense|playstation|^wireless controller/i.test(id) ? 'ps' : /057e|nintendo|joy-?con|switch|^pro controller/i.test(id) ? 'switch' : 'xbox'; };
addEventListener('gamepaddisconnected', (e) => { if (dernier === `g${e.gamepad.index}`) signale('clavier'); });
addEventListener('keydown', (e) => { signale('clavier'); if (typing()) return; if (inGame() && GAME.has(e.code)) e.preventDefault(); down.add(e.code); if (!e.repeat) tapped.add(e.code); });
addEventListener('keyup', (e) => { down.delete(e.code); if (inGame() && GAME.has(e.code) && !typing()) e.preventDefault(); });
addEventListener('blur', () => down.clear());

export const DEVICES = [['auto', 'Tout (1 joueur)'], ['k1', 'ZQSD + Espace'], ['k2', 'Flèches + Entrée'], ...Array.from({ length: 8 }, (_, i) => [`g${i}`, `Manette ${i + 1}`])];
const MAC = /Mac/.test(navigator.platform); // pas de Ctrl droit sur un MacBook : Option droite

// Bouton « Prêt » (RB, R1 ou R ; Options ouvre le menu), distinct de l'action pour pouvoir s'entraîner en même temps.
const start = (i) => !!navigator.getGamepads?.()[i]?.buttons[5]?.pressed;
export const readReady = (d) => (d === 'k1' ? held('KeyE') : d === 'k2' ? held('Backspace') : d !== 'auto' ? start(+d[1]) : held('KeyE') || held('Backspace') || [0, 1, 2, 3].some(start));

// Mini-jeux à touches affichées : directions qui viennent d'être appuyées, dans l'ordre (0 haut, 1 droite, 2 bas, 3 gauche). Sur manette : croix, stick ou les quatre boutons.
const QTE = { k1: ['KeyW', 'KeyD', 'KeyS', 'KeyA'], k2: ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'] }, tenues = {};
export function taps(d) {
  if (QTE[d]) return [...tapped].map((c) => QTE[d].indexOf(c)).filter((i) => i >= 0);
  if (d === 'auto') return ['k1', 'k2', 'g0', 'g1', 'g2', 'g3'].flatMap(taps);
  const g = navigator.getGamepads?.()[+d[1]], avant = tenues[d] || [], x = g?.axes[0] || 0, z = g?.axes[1] || 0, b = (...l) => l.some((k) => g?.buttons[k]?.pressed);
  const la = tenues[d] = [b(12, 3) || z < -0.6, b(15, 1) || x > 0.6, b(13, 0) || z > 0.6, b(14, 2) || x < -0.6]; return [0, 1, 2, 3].filter((i) => la[i] && !avant[i]);
}

const axis = (n, p) => (held(p) ? 1 : 0) - (held(n) ? 1 : 0);
function pad(i) {
  const g = navigator.getGamepads?.()[i]; if (!g) return null;
  const b = (k) => !!g.buttons[k]?.pressed, dz = (v) => (Math.abs(v) < 0.22 ? 0 : v);
  return { x: dz(g.axes[0] || 0) || (b(15) ? 1 : 0) - (b(14) ? 1 : 0), z: dz(g.axes[1] || 0) || (b(13) ? 1 : 0) - (b(12) ? 1 : 0), a: b(0) || b(1) || b(2), saut: b(0), b: b(1) || b(2), e: [dz(g.axes[2] || 0), dz(g.axes[3] || 0)] }; // e : stick droit
}
export function read(d) {
  if (d === 'k1') return { x: axis('KeyA', 'KeyD'), z: axis('KeyW', 'KeyS'), a: held('Space'), saut: held('Space'), b: held('KeyF') };
  if (d === 'k2') return { x: axis('ArrowLeft', 'ArrowRight'), z: axis('ArrowUp', 'ArrowDown'), a: held('Enter') || held('ShiftRight'), saut: held('Enter') || held('ShiftRight'), b: held('ControlRight') || held('Numpad0') || (MAC && held('AltRight')) };
  if (d !== 'auto') return pad(+d[1]) || { x: 0, z: 0, a: false, saut: false, b: false };
  const all = [read('k1'), read('k2'), ...[0, 1, 2, 3].map(pad).filter(Boolean)];
  return { x: all.find((r) => r.x)?.x || 0, z: all.find((r) => r.z)?.z || 0, a: all.some((r) => r.a), saut: all.some((r) => r.saut), b: all.some((r) => r.b), e: all.find((r) => r.e?.some(Boolean))?.e };
}
