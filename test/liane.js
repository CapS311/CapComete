// Lâche pas la liane ! : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { LIANE as K, balancer, portee } from '../shared/liane.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = false, level = 1, opts = {}) => new Mini('liane', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, opts);
const jusque = (w, e) => { let n = 0; while (w.etape !== e) { w.step(DT); assert(++n < 1200); } }, appui = (w, pid) => { w.input(pid, 0, 0, true); w.input(pid, 0, 0, false); };
// Joue un tour : pousse = 1 dans le bon sens, 0 sans rien faire, -1 à contresens ; lâche au passage voulu.
const saut = (w, pousse, passage, angle = 0.6) => { const p = w.p; jusque(w, 1); appui(w, p.pid); let vu = 0, n = 0; while (w.etape !== 4) { const s = Math.sign(w.v); if (s !== vu) { vu = s; if (s > 0) n++; } w.input(p.pid, s * pousse, 0, w.etape === 2 && s > 0 && n >= passage && w.a > angle); w.step(DT); } return p.dist; };
{ // plus on pousse dans le bon sens, plus on va loin ; à contresens, on perd tout
  const un = saut(make(2), 1, 2), deux = saut(make(2), 1, 3), trois = saut(make(2), 1, 4), rien = saut(make(2), 0, 3), contre = saut(make(2), -1, 3);
  console.log({ un, deux, trois, rien, contre }); assert(un < deux && deux < trois && Math.max(rien, contre) < 15 && un > 25); 
  // 200 m n'est plus un plafond : en gardant le rythme, la liane accélère à chaque aller ; mal pousser fait tout perdre
  const cinq = saut(make(2), 1, 5), sept = saut(make(2), 1, 7); console.log({ cinq, sept }); assert(cinq > trois * 1.3 && sept > 400 && sept < 800 && sept > cinq * 1.2);
  const e = { a: 0, v: K.ELAN, g: 0 }; let max = 0; for (let i = 0; i < 480; i++) balancer(e, Math.sign(e.v), 1 / 60); max = e.g; assert(max > 0.4); for (let i = 0; i < 240; i++) balancer(e, -Math.sign(e.v), 1 / 60); assert(e.g < max / 2);
}
{ // la distance calculée est la bonne ; un seul saut, puis au suivant
  const w = make(2), p = w.p; jusque(w, 1); appui(w, p.pid); while (!(w.v > 0 && w.a > 0.1)) w.step(DT); const d = portee(w.a, w.v); appui(w, p.pid); jusque(w, 4); assert(Math.abs(p.dist - d) <= 4, `${p.dist} ${d}`); assert.equal(p.score, p.dist); jusque(w, 0); assert.notEqual(w.p, p);
}
{ // lâcher vers l'arrière : une distance négative ; un autre joueur ne peut pas lâcher à sa place
  const w = make(2), p = w.p, q = w.players.find((x) => x !== p); jusque(w, 1); appui(w, q.pid); w.step(DT); assert.equal(w.etape, 1); appui(w, p.pid); w.step(DT); assert.equal(w.etape, 2); while (!(w.v < 0 && w.a < -0.1)) w.step(DT); appui(w, q.pid); w.step(DT); assert.equal(w.etape, 2); appui(w, p.pid); jusque(w, 4); assert(p.dist < 0 && p.dist > -60, `${p.dist}`);
}
{ // la liane craque toute seule, et personne ne joue : la partie se termine quand même
  for (const n of [2, 8]) { const w = make(n); let c = 0; while (!w.over) { w.step(DT); c += w.fx.filter((f) => f[0] === 'craque').length; w.fx = []; } assert.equal(c, n); assert(w.fin >= K.FIN && w.t < w.limit); }
}
{ // entraînement : seuls les vrais joueurs sautent, en boucle, sans score ni record
  const w = new Mini('liane', [{ pid: 1, auto: false }, { pid: 2, auto: true }, { pid: 3, auto: false }], 0, { entrainement: true }), vus = []; for (let i = 0; i < 30 * 90; i++) { w.step(DT); if (vus.at(-1) !== w.p.pid) vus.push(w.p.pid); } assert(vus.length > 3 && !vus.includes(2)); assert(!w.over && w.players.every((p) => p.score === 0));
}
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, fort = 0, octets = 0, bat = 0; const d = []; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; });
    while (!w.over) { w.step(DT); for (const p of w.players) assert(Number.isFinite(p.x + p.y + p.z) && p.y >= 0); octets = Math.max(octets, JSON.stringify(w.snap()).length); }
    const r = w.results(); t += w.t; d.push(...r.map((x) => x.score)); bat += !!w.battu; tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1;
  }
  d.sort((a, b) => a - b); console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, distances ${[0.05, 0.25, 0.5, 0.75, 0.95].map((q) => d[Math.floor(q * d.length)]).join(' / ')} m, record battu ${Math.round(100 * bat / N)} %, ex æquo ${Math.round(100 * tie / N)} %, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets`);
}
