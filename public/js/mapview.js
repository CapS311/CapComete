// Vue de carte : le plateau vu du ciel, chemin et cases redessinés à plat pour être lisibles d'un coup d'œil.
import { SPACES, DEPART, PLACES, COLORS } from '/shared/content.js';

const VALEUR = { M: (l) => (l ? ` En ce moment : ${l.sac} pièces.` : ''), H: (l) => (l ? ` Prix du moment : ${l.prix} pièces.` : '') };
const NS = 'http://www.w3.org/2000/svg';
const s = (tag, props = {}, ...kids) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(props)) el.setAttribute(k, v); el.append(...kids); return el; };

// Nombre de cases jusqu'à l’étoile, sans compter les portes fermées ni un chemin noyé.
export function stepsTo(nodes, from, to, closed) {
  let front = [from], d = 0; const seen = new Set(front);
  while (front.length) { if (front.includes(to)) return d; front = front.flatMap((i) => nodes[i].next.filter((k) => (nodes[i].door || !nodes[k].door) && (!closed || nodes[i].path === closed || nodes[k].path !== closed))).filter((k) => !seen.has(k) && seen.add(k)); d++; }
  return null;
}

// Distance à l’étoile la plus proche (il y en a deux à partir de 5 joueurs).
export function pres(nodes, from, st) { const L = [st.comet, st.comet2].filter((c) => c !== null && c !== undefined).map((c) => stepsTo(nodes, from, c, st.closed)).filter((d) => d !== null); return L.length ? Math.min(...L) : null; }

export function drawMap(world, st) {
  const { nodes } = world.board, at = nodes.map((n) => world.projectMap(n)), unit = Math.abs(world.projectMap({ x: 1, y: 0, z: 0 })[0] - world.projectMap({ x: 0, y: 0, z: 0 })[0]), R = Math.max(unit * 1.22, nodes[0].trajets ? innerHeight * 0.0105 : 0); // Roquettes est immense : cases lisibles, et chemins avec leurs virages
  const svg = s('svg', { class: 'plan', viewBox: `0 0 ${innerWidth} ${innerHeight}`, role: 'img', 'aria-label': 'Carte du plateau' }), info = document.createElement('div'); info.className = 'plan-info';
  const tell = (title, text) => { const b = document.createElement('b'), p = document.createElement('span'); b.textContent = title; p.textContent = text; info.replaceChildren(b, p); };
  tell(world.board.map.name, st.banc ? 'Clique sur une case ou un lieu pour tomber dessus.' : 'Passe la souris sur une case ou un lieu pour savoir ce qu’il fait.');
  const lines = nodes.flatMap((n, i) => n.next.map((k) => (n.trajets ? `M${n.trajets[k].map(([x, y, z]) => world.projectMap({ x, y, z }).map((v) => v.toFixed(1)).join(' ')).join('L')}` : `M${at[i][0]} ${at[i][1]}L${at[k][0]} ${at[k][1]}`))).join('');
  svg.append(s('path', { d: lines, class: 'route-edge', 'stroke-width': R * 2.9 }), s('path', { d: lines, class: 'route', 'stroke-width': R * 2.45 }));
  nodes.forEach((n, i) => n.next.forEach((k) => { // sens de circulation
    if (n.next.length < 2 && i % 5 !== 2) return; const [ax, ay] = at[i], [bx, by] = at[k], a = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
    svg.append(s('path', { d: `M${-R * 0.2} ${-R * 0.42}L${R * 0.24} 0L${-R * 0.2} ${R * 0.42}`, class: nodes[k].door && !n.door ? 'way lock' : 'way', 'stroke-width': R * 0.26, transform: `translate(${(ax + bx) / 2} ${(ay + by) / 2}) rotate(${a})` }));
  }));
  nodes.forEach((n, i) => {
    const type = n.type === 'V' && st.usedVs?.includes(n.id) ? 'B' : n.type, k = SPACES[type] ?? DEPART, g = s('g', { class: 'spot', transform: `translate(${at[i][0]} ${at[i][1]})` }, s('circle', { r: R, fill: k.color }), s('text', { 'font-size': R * (k.glyph.length > 1 ? 0.95 : 1.35), dy: R * 0.05, style: 'fill:#3a2468' }, k.glyph));
    g.addEventListener('pointerenter', () => tell(`Case ${k.name}`, type === 'E' ? world.board.map.eventDesc : k.desc)); if (type !== 'D') g.addEventListener('click', () => world.touche?.(n.id)); svg.append(g);
  });
  // Lieux de passage : pastille du côté dégagé de la case
  nodes.forEach((n, i) => {
    if (!n.place) return; const k = PLACES[n.place]; let best = null;
    for (let a = 0; a < 6.28; a += 0.26) { const x = at[i][0] + Math.cos(a) * R * 3, y = at[i][1] + Math.sin(a) * R * 3, d = Math.min(...at.map(([X, Y]) => Math.hypot(X - x, Y - y))); if (!best || d > best[2]) best = [x, y, d]; }
    const g = s('g', { class: 'lieu', transform: `translate(${best[0]} ${best[1]})` }, s('circle', { r: R * 1.35, stroke: k.color }), s('text', { 'font-size': R * 1.6, fill: k.color, dy: R * 0.06 }, k.glyph)); g.addEventListener('pointerenter', () => tell(k.name, `${k.desc}${VALEUR[n.place]?.(st.lieux) ?? ''}`)); g.addEventListener('click', () => world.touche?.(n.id));
    svg.append(s('line', { x1: at[i][0], y1: at[i][1], x2: best[0], y2: best[1], class: 'lien', 'stroke-width': R * 0.2 }), g);
  });
  for (const c of [st.comet, st.comet2]) if (at[c]) {
    const [x, y] = at[c], pts = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? R * 0.8 : R * 1.9, a = (i * Math.PI) / 5 - Math.PI / 2; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(' '), g = s('g', { class: 'but', transform: `translate(${x} ${y})` }, s('path', { d: `M${R * 0.6} ${-R}L${R * 3.4} ${-R * 3}L${R * 1.2} ${R * 0.1}Z`, class: 'traine' }), s('polygon', { points: pts })); g.addEventListener('pointerenter', () => tell('L’étoile', 'Coûte 20 pièces en passant devant.')); svg.append(g);
  }
  const groups = new Map(); for (const p of st.players) if (p.node !== undefined) { if (!groups.has(p.node)) groups.set(p.node, []); groups.get(p.node).push(p); }
  for (const [id, list] of groups) list.forEach((p, i) => {
    const n = list.length, a = (i / n) * Math.PI * 2 - Math.PI / 2, far = n > 1 ? R * (1.1 + n * 0.16) : 0, r = R * (st.active === p.pid ? 1.5 : 1.25), g = s('g', { class: `pion${st.active === p.pid ? ' actif' : ''}`, transform: `translate(${at[id][0] + Math.cos(a) * far} ${at[id][1] + Math.sin(a) * far})` }, s('circle', { r, fill: COLORS[p.color] }), s('image', { href: world.portrait(p.color, p.perso), x: -r * 0.9, y: -r * 0.9, width: r * 1.8, height: r * 1.8 }));
    g.addEventListener('pointerenter', () => { const d = pres(nodes, p.node, st); tell(p.name, d === null ? `${p.comets} étoile(s), ${p.coins} pièces.` : `À ${d} case${d > 1 ? 's' : ''} de l’étoile la plus proche. ${p.coins} pièces.`); }); svg.append(g);
  });
  const box = document.createElement('div'); box.className = 'plan-box'; box.append(svg, info); return box;
}
