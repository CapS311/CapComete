// Clavier et manettes. Les touches sont repérées par position : WASD = ZQSD sur un clavier français.
const down = new Set(), tapped = new Set(); // tapped : appuis plus courts qu'une image
const held = (k) => down.has(k) || tapped.has(k);
export const endPoll = () => tapped.clear();
const typing = () => /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName);
const GAME = new Set(['Space', 'Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
let inGame = () => false;
export const setInGame = (f) => { inGame = f; };
addEventListener('keydown', (e) => { if (typing()) return; if (inGame() && GAME.has(e.code)) e.preventDefault(); down.add(e.code); if (!e.repeat) tapped.add(e.code); });
addEventListener('keyup', (e) => { down.delete(e.code); if (inGame() && GAME.has(e.code) && !typing()) e.preventDefault(); });
addEventListener('blur', () => down.clear());

export const DEVICES = [['auto', 'Tout (1 joueur)'], ['k1', 'ZQSD + Espace'], ['k2', 'Flèches + Entrée'], ...Array.from({ length: 8 }, (_, i) => [`g${i}`, `Manette ${i + 1}`])];
// Deuxième bouton (frapper), seulement pour les mini-jeux qui en ont un.
const MAC = /Mac/.test(navigator.platform); // pas de Ctrl droit sur un MacBook : Option droite
export const coupKey = (d) => ({ auto: 'F, ou bouton B', k1: 'F', k2: MAC ? 'Option droite' : 'Ctrl droit' }[d] || 'bouton B');
export const describe = (d) => ({ auto: 'ZQSD ou flèches + Espace, ou manette', k1: 'ZQSD + Espace', k2: 'Flèches + Entrée' }[d] || `Manette ${+d[1] + 1} : stick + bouton A`);

// Bouton « Prêt », distinct de l'action pour pouvoir s'entraîner en même temps.
const start = (i) => !!navigator.getGamepads?.()[i]?.buttons[9]?.pressed;
export const readReady = (d) => (d === 'k1' ? held('KeyE') : d === 'k2' ? held('Backspace') : d !== 'auto' ? start(+d[1]) : held('KeyE') || held('Backspace') || [0, 1, 2, 3].some(start));
export const readyKey = (d) => ({ auto: 'E ou Start', k1: 'E', k2: 'Retour arrière' }[d] || 'Start');

// Mini-jeux à touches affichées : directions qui viennent d'être appuyées, dans l'ordre (0 haut, 1 droite, 2 bas, 3 gauche). Sur manette : croix, stick ou les quatre boutons.
const QTE = { k1: ['KeyW', 'KeyD', 'KeyS', 'KeyA'], k2: ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'] }, tenues = {};
export const qteKeys = (d) => ({ auto: 'ZQSD, flèches ou manette', k1: 'ZQSD', k2: 'Flèches' }[d] || `Manette ${+d[1] + 1} : croix, stick ou boutons`);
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
  return { x: dz(g.axes[0] || 0) || (b(15) ? 1 : 0) - (b(14) ? 1 : 0), z: dz(g.axes[1] || 0) || (b(13) ? 1 : 0) - (b(12) ? 1 : 0), a: b(0) || b(1) || b(2), saut: b(0), b: b(1) || b(2) };
}
export function read(d) {
  if (d === 'k1') return { x: axis('KeyA', 'KeyD'), z: axis('KeyW', 'KeyS'), a: held('Space'), saut: held('Space'), b: held('KeyF') };
  if (d === 'k2') return { x: axis('ArrowLeft', 'ArrowRight'), z: axis('ArrowUp', 'ArrowDown'), a: held('Enter') || held('ShiftRight'), saut: held('Enter') || held('ShiftRight'), b: held('ControlRight') || held('Numpad0') || (MAC && held('AltRight')) };
  if (d !== 'auto') return pad(+d[1]) || { x: 0, z: 0, a: false, saut: false, b: false };
  const all = [read('k1'), read('k2'), ...[0, 1, 2, 3].map(pad).filter(Boolean)];
  return { x: all.find((r) => r.x)?.x || 0, z: all.find((r) => r.z)?.z || 0, a: all.some((r) => r.a), saut: all.some((r) => r.saut), b: all.some((r) => r.b) };
}
