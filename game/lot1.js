// Premier lot de mini-jeux ajoutés : 4 chacun pour soi, 2 un contre tous, 2 en équipes, 1 duel, 1 pour la case Objet.
// Même contrat que minigames.js : init, support, tick, action, bot, extra. « fixed » : le mini-jeu place lui-même les joueurs.
import { rnd, pick, clamp, wobble, steer, row, split, alone, jumpAt, charge } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100;
const sink = (w, dt) => { for (const p of w.players) if (!p.alive && p.y > -8) p.y -= 9 * dt; }; // la trappe s'ouvre

export const LOT1 = {
  // ---------- Chacun pour soi ----------
  // Réflexe : 6 éclairs, des leurres, et un point perdu en cas de faux départ.
  foudre: {
    time: 48, fixed: true, scored: true, rounds: 6,
    init(w) { row(w, 4); w.round = 0; this.wait(w); },
    support: () => true,
    wait(w) {
      w.round++; w.sky = 0; w.since = 0; w.left = rnd(1.7, 4.4); w.fake = w.left > 2.6 && Math.random() < 0.75 ? rnd(0.9, w.left - 1.1) : null;
      for (const p of w.players) { p.rt = null; p.foul = false; p.plan = null; }
    },
    tick(w, dt) {
      w.since += dt; w.left -= dt;
      if (w.sky < 2) {
        if (w.fake !== null && w.sky === 0 && w.since >= w.fake) { w.sky = 1; w.fake = null; w.fakeEnd = w.since + 0.55; }
        if (w.sky === 1 && w.since >= w.fakeEnd) w.sky = 0;
        if (w.players.every((p) => p.foul)) this.score(w);
        else if (w.left <= 0) { w.sky = 2; w.since = 0; w.left = 1.1; w.fx.push(['zap', 0, -5]); }
      } else if (w.sky === 2) { if (w.left <= 0 || w.players.every((p) => p.foul || p.rt !== null)) this.score(w); }
      else if (w.left <= 0) { if (w.round >= this.rounds) w.over = true; else this.wait(w); }
    },
    score(w) {
      w.sky = 3; w.since = 0; w.left = 1.4;
      const hit = w.players.filter((p) => p.rt !== null);
      for (const p of hit) { p.score += [5, 3, 2][hit.filter((q) => q.rt < p.rt).length] ?? 1; w.fx.push(['coin', p.x, p.z]); }
    },
    action(w, p) {
      if (p.foul || p.rt !== null || w.sky === 3) return;
      if (w.sky === 2) p.rt = w.since; else { p.foul = true; p.stun = 1; p.score = Math.max(0, p.score - 1); w.fx.push(['hit', p.x, p.z]); }
    },
    bot(w, p) {
      if (p.plan?.sky !== w.sky || p.plan.round !== w.round) p.plan = { sky: w.sky, round: w.round, at: w.sky === 2 ? w.since + 0.22 + (1.1 - p.skill) * 0.16 + rnd(0.26) : w.sky === 1 && Math.random() < 0.34 * (1.05 - p.skill) ? w.since + rnd(0.2, 0.45) : null };
      if (p.plan.at !== null && w.since >= p.plan.at) { p.press = 1; p.plan.at = null; }
    },
    extra: (w) => ({ s: w.sky, r: w.round, f: w.players.filter((p) => p.foul).map((p) => p.pid), m: w.sky === 3 ? w.players.filter((p) => p.rt !== null).map((p) => [p.pid, Math.round(p.rt * 1000)]) : [] }),
  },

  // Mémoire : une suite de cloches à répéter avec les directions (0 haut, 1 droite, 2 bas, 3 gauche).
  carillon: {
    time: 85, fixed: true, scored: true,
    init(w) { row(w, 4.6); w.seq = [pick([0, 1, 2, 3])]; this.show(w); },
    support: () => true,
    show(w) { w.seq.push(Math.floor(rnd(4))); w.stage = 0; w.since = -0.7; w.gap = Math.max(0.36, 0.62 - w.seq.length * 0.03); w.bell = -1; for (const p of w.players) { p.k = 0; p.lit = -1; p.wait = null; } },
    tick(w, dt) {
      sink(w, dt); w.since += dt;
      const live = w.players.filter((p) => p.alive);
      if (w.stage === 0) {
        const i = Math.floor(w.since / w.gap), bell = w.since >= 0 && i < w.seq.length && w.since % w.gap < w.gap * 0.72 ? w.seq[i] : -1;
        if (bell >= 0 && bell !== w.bell) w.fx.push([`cloche${bell}`, 0, -4]);
        w.bell = bell;
        if (w.since >= w.seq.length * w.gap) { w.stage = 1; w.since = 0; w.left = w.seq.length * 0.85 + 1.6; for (const p of live) p.dir = this.dir(p); }
      } else if (w.stage === 1) {
        w.left -= dt;
        if (w.left <= 0) for (const p of live) if (p.alive && p.k < w.seq.length) w.out(p);
        if (w.players.every((p) => !p.alive || p.k >= w.seq.length)) { w.stage = 2; w.since = 0; for (const p of w.players) if (p.alive) { p.score = w.seq.length - 1; w.fx.push(['coin', p.x, p.z]); } }
      } else if (w.since > 0.9) { if (w.players.filter((p) => p.alive).length <= (w.players.length > 1 ? 1 : 0) || w.seq.length >= 10) w.over = true; else this.show(w); }
    },
    turn(w, p) { const d = this.dir(p); if (d !== p.dir && d !== null) this.ring(w, p, d); p.dir = d; },
    // Direction franche seulement ; en diagonale on garde la précédente.
    dir(p) { const x = Math.abs(p.ix), z = Math.abs(p.iz); if (Math.max(x, z) < 0.5) return null; if (Math.abs(x - z) < 0.2) return p.dir ?? null; return x > z ? (p.ix > 0 ? 1 : 3) : p.iz > 0 ? 2 : 0; },
    ring(w, p, d) {
      if (w.stage !== 1 || !p.alive || p.k >= w.seq.length) return;
      p.lit = d; if (w.seq[p.k] === d) p.k++; else { w.out(p); w.fx.push(['hit', p.x, p.z]); }
    },
    action() {},
    bot(w, p, dt) {
      p.ix = p.iz = 0; if (w.stage !== 1 || p.k >= w.seq.length) return;
      p.wait = (p.wait ?? rnd(0.3, 0.8)) - dt; if (p.wait > 0) return;
      p.wait = rnd(0.28, 0.6); const good = w.seq[p.k];
      this.ring(w, p, Math.random() < w.seq.length * 0.0085 * (1.45 - p.skill) ? (good + 1 + Math.floor(rnd(3))) % 4 : good);
    },
    extra: (w) => ({ s: w.stage, b: w.bell, l: w.seq.length, k: w.players.map((p) => [p.pid, p.k, p.lit]) }),
  },

  // Pièces et esquive : ramasser au sol en évitant les rangées de crabes.
  crabes: {
    time: 36, square: 8.2,
    init(w) { w.coins = []; w.crabs = []; w.oid = 0; w.next = 0; w.wave = 2.2; row(w, 0); for (let i = 0; i < w.players.length * 2; i++) this.coin(w); },
    support: () => true,
    coin(w) { w.coins.push({ id: ++w.oid, k: Math.random() < 0.1 ? 1 : 0, x: rnd(-7.6, 7.6), z: rnd(-7.6, 7.6) }); },
    tick(w, dt) {
      w.next -= dt; if (w.next <= 0) { w.next = 2.6 / w.players.length; if (w.coins.length < w.players.length * 4 + 4) this.coin(w); }
      w.wave -= dt;
      if (w.wave <= 0) {
        w.wave = Math.max(1.35, 2.9 - w.t * 0.045); const side = Math.floor(rnd(4)), hole = Math.floor(rnd(1, 8)), v = 4.6 + w.t * 0.09;
        for (let i = 0; i < 10; i++) if (i !== hole && i !== hole + 1 && Math.random() < 0.88) { const a = (i - 4.5) * 1.8, s = side % 2 ? 1 : -1; w.crabs.push({ id: ++w.oid, x: side < 2 ? s * 10 : a, z: side < 2 ? a : s * 10, vx: side < 2 ? -s * v : 0, vz: side < 2 ? 0 : -s * v }); }
      }
      for (const c of w.crabs) {
        c.x += c.vx * dt; c.z += c.vz * dt;
        for (const p of w.players) if (p.y < 0.55 && p.stun <= 0 && !(p.safe > w.t) && Math.hypot(p.x - c.x, p.z - c.z) < 0.95) {
          p.stun = 0.9; p.safe = w.t + 2; p.vx = c.vx * 1.3; p.vz = c.vz * 1.3; p.score -= Math.ceil(p.score / 3); w.fx.push(['hit', p.x, p.z]);
        }
      }
      w.crabs = w.crabs.filter((c) => Math.abs(c.x) < 10.2 && Math.abs(c.z) < 10.2);
      for (const o of w.coins) for (const p of w.players) if (!o.dead && p.stun <= 0 && p.y < 1 && Math.hypot(p.x - o.x, p.z - o.z) < 0.9) { o.dead = true; p.score += o.k ? 3 : 1; w.fx.push(['coin', o.x, o.z]); }
      w.coins = w.coins.filter((o) => !o.dead);
    },
    action: jumpAt(7.2),
    bot(w, p) {
      const danger = w.crabs.find((c) => { const dx = p.x - c.x, dz = p.z - c.z, v = Math.hypot(c.vx, c.vz), ahead = (dx * c.vx + dz * c.vz) / v, side = Math.abs(dx * c.vz - dz * c.vx) / v; return side < 1 && ahead > 0 && ahead < v * 0.36; });
      if (danger && p.grounded && p.seen !== danger.id) { p.seen = danger.id; if (Math.random() < 0.62 + p.skill * 0.3) p.press = 1; }
      const o = [...w.coins].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - (a.k ? 2 : 0) - Math.hypot(b.x - p.x, b.z - p.z) + (b.k ? 2 : 0))[Math.random() < 0.02 ? 1 : 0] || w.coins[0];
      if (o) steer(p, o.x, o.z, 0.1); else p.ix = p.iz = 0;
    },
    extra: (w) => ({ o: w.coins.map((o) => [o.id, o.k, r2(o.x), r2(o.z)]), c: w.crabs.map((c) => [c.id, r2(c.x), r2(c.z), c.vx ? 0 : 1]) }),
  },

  // Comptage : compter les mouettes, pas les cerfs-volants, puis régler son nombre.
  mouettes: {
    time: 60, fixed: true, scored: true, rounds: 3,
    init(w) { row(w, 5); w.round = 0; this.fly(w); },
    support: () => true,
    fly(w) {
      w.round++; w.stage = 0; w.since = 0; w.oid ??= 0; w.count = Math.floor(rnd(1 + w.round * 4, 4 + w.round * 6));
      const kites = Math.floor(rnd(2, 3 + w.round * 2));
      w.birds = Array.from({ length: w.count + kites }, (_, i) => ({ id: ++w.oid, k: i < w.count ? 0 : 1, at: rnd(0.2, 5), s: Math.random() < 0.5 ? 1 : -1, y: rnd(1.6, 6.5), z: rnd(-7, -3), v: rnd(7.5, 11) }));
      for (const p of w.players) { p.guess = 10; p.ok = false; p.dirX = 0; p.wait = null; }
    },
    tick(w, dt) {
      w.since += dt;
      if (w.stage === 0) { if (w.since > 8.2) { w.stage = 1; w.since = 0; } }
      else if (w.stage === 1) {
        for (const p of w.players) if (!p.auto && !p.ok) {
          if (p.dirX && (p.hold -= dt) <= 0) { p.hold = 0.11; p.guess = clamp(p.guess + p.dirX, 0, 40); }
        }
        if (w.since > 7 || w.players.every((p) => p.ok)) { w.stage = 2; w.since = 0; for (const p of w.players) { p.ok = true; const e = Math.abs(p.guess - w.count); p.score += Math.max(0, 10 - e * 2); if (!e) w.fx.push(['coin', p.x, p.z]); } }
      } else if (w.since > 2.6) { if (w.round >= this.rounds) w.over = true; else this.fly(w); }
    },
    turn(w, p) { const d = Math.abs(p.ix) > 0.5 ? Math.sign(p.ix) : 0; if (d === p.dirX) return; p.dirX = d; p.hold = 0.38; if (d && w.stage === 1 && !p.ok) p.guess = clamp(p.guess + d, 0, 40); },
    action(w, p) { if (w.stage === 1 && !p.auto && w.since > 0.35) p.ok = true; },
    bot(w, p, dt) {
      if (w.stage !== 1 || p.ok) return;
      p.wait = (p.wait ?? rnd(1, 4)) - dt; if (p.wait > 0) return;
      p.guess = clamp(Math.round(w.count + wobble(w.count * 0.17 * (1.35 - p.skill))), 0, 40); p.ok = true;
    },
    extra: (w) => ({ s: w.stage, r: w.round, n: w.stage === 2 ? w.count : null, b: w.stage ? [] : w.birds.filter((b) => w.since > b.at && (w.since - b.at) * b.v < 28).map((b) => [b.id, b.k, r2(b.s * ((w.since - b.at) * b.v - 14)), r2(b.y + Math.sin(w.since * 3 + b.id) * 0.3), r2(b.z), b.s]), g: w.players.map((p) => [p.pid, p.guess, p.ok ? 1 : 0]) }),
  },

  // ---------- Un contre tous ----------
  // Le canonnier glisse sur son rail et doit toucher tout le monde.
  canonnier: {
    time: 30, versus: true, won: (w) => !w.foes.some((p) => p.alive), speed: 8, reload: [1.7, 1.25, 1.02, 0.99, 0.96, 0.92, 0.9],
    init(w) {
      alone(w); w.balls = []; w.oid = 0; const n = w.foes.length;
      Object.assign(w.solo, { x: 0, z: -8.3, ang: 0, pace: 1.15 }); w.reload = this.reload[n - 1]; w.load = 1.5;
      w.foes.forEach((p, i) => { p.x = (i - (n - 1) / 2) * 1.9; p.z = 4; p.ang = Math.PI; });
    },
    support: () => true,
    tick(w, dt) {
      const s = w.solo; s.z = -8.3; s.vz = 0; s.x = clamp(s.x, -7, 7); s.ang = 0; w.load -= dt; sink(w, dt);
      for (const p of w.foes) if (p.alive) { p.x = clamp(p.x, -7.4, 7.4); p.z = clamp(p.z, -3.4, 7); }
      for (const b of w.balls) {
        b.z += this.speed * dt;
        for (const p of w.foes) if (p.alive && p.y < 0.95 && Math.hypot(p.x - b.x, p.z - b.z) < 1.05) { w.out(p); w.fx.push(['boom', p.x, p.z]); }
      }
      w.balls = w.balls.filter((b) => b.z < 9);
      if (!w.foes.some((p) => p.alive)) w.over = true;
    },
    action(w, p) {
      if (p !== w.solo) { if (p.grounded) p.vy = 7.2; return; }
      if (w.load > 0) return;
      w.load = w.reload; w.balls.push({ id: ++w.oid, x: p.x, z: -7 }); w.fx.push(['hit', p.x, -7]);
    },
    bot(w, p) {
      if (p === w.solo) {
        const live = w.foes.filter((q) => q.alive); if (!live.length) return;
        if (!p.prey?.alive || Math.random() < 0.012) { p.prey = pick(live); p.off = wobble(0.9 * (1.2 - p.skill)); }
        const q = p.prey, aim = clamp(q.x + q.vx * ((q.z + 7) / this.speed) * (0.35 + p.skill * 0.5) + p.off, -7, 7);
        p.iz = 0; p.ix = clamp((aim - p.x) * 1.6, -1, 1);
        if (w.load <= 0 && Math.abs(aim - p.x) < 0.55) { p.press = 1; p.off = wobble(0.9 * (1.2 - p.skill)); }
        return;
      }
      const b = w.balls.filter((o) => o.z < p.z + 0.5 && p.z - o.z < 8 && Math.abs(o.x - p.x) < 1.35).sort((a, c) => c.z - a.z)[0];
      if (b) {
        if (p.dodge !== b.id) { p.dodge = b.id; p.lag = w.t + rnd(0.1, 0.62 - p.skill * 0.25); p.way = p.x + (p.x >= b.x ? 1.6 : -1.6) > 7 ? -1 : p.x - 1.6 < -7 ? 1 : p.x >= b.x ? 1 : -1; }
        if (w.t > p.lag) { p.ix = p.way; p.iz = 0; if (p.z - b.z < 2.1 && Math.abs(p.x - b.x) < 1.05 && p.grounded && Math.random() < p.skill * 0.12) p.press = 1; }
        return;
      }
      if (!p.spot || Math.hypot(p.spot[0] - p.x, p.spot[1] - p.z) < 0.5) p.spot = [rnd(-6.5, 6.5), rnd(-1, 6.5)];
      steer(p, ...p.spot); p.ix *= 0.55; p.iz *= 0.55;
    },
    extra: (w) => ({ b: w.balls.map((b) => [b.id, r2(b.x), r2(b.z)]), s: r2(w.solo.x), l: w.foes.filter((p) => p.alive).length }),
  },

  // Le veilleur se retourne : qui bouge encore repart du début. La moitié de l'équipe doit passer.
  veilleur: {
    time: 30, versus: true, won: (w) => w.home < w.need, warn: 0.42, stare: 1.2, rest: 0.75, slow: 0.42, pace: [0.4, 0.34, 0.41, 0.37, 0.4, 0.39, 0.42],
    init(w) {
      alone(w); const n = w.foes.length; w.look = 0; w.since = 0; w.rest = 1.6; w.home = 0; w.need = Math.ceil(n / 2);
      Object.assign(w.solo, { x: 0, z: -8.6, ang: Math.PI, pace: 0 });
      w.foes.forEach((p, i) => { p.x = p.lane = (i - (n - 1) / 2) * 2; p.z = 8; p.ang = Math.PI; p.pace = this.pace[n - 1]; });
    },
    support: () => true,
    tick(w, dt) {
      const s = w.solo; w.since += dt; w.rest -= dt; Object.assign(s, { x: 0, z: -8.6, vx: 0, vz: 0, ang: w.look === 2 ? 0 : w.look === 1 ? Math.PI * 0.6 : Math.PI });
      if (w.look === 1 && w.since > this.warn) { w.look = 2; w.since = 0; w.fx.push(['zap', 0, -8]); }
      if (w.look === 2 && w.since > this.stare) { w.look = 0; w.since = 0; w.rest = this.rest; }
      for (const p of w.foes) {
        if (p.home) { p.x = p.home * 1.5 * (p.home % 2 ? 1 : -1); p.z = -7; p.vx = p.vz = 0; p.ang = 0; continue; }
        p.x = clamp(p.x, -8.5, 8.5); p.z = clamp(p.z, -7, 8.4);
        if (p.z < -5.6) { p.home = ++w.home; w.fx.push(['coin', p.x, p.z]); continue; }
        if (w.look === 2 && w.since > 0.1 && p.z < 7.2 && (Math.hypot(p.vx, p.vz) > 0.7 || !p.grounded)) { w.fx.push(['hit', p.x, p.z]); p.z = 8; p.vx = p.vz = 0; p.stun = 0.7; }
      }
      if (w.home >= w.need) w.over = true;
    },
    action(w, p) { if (p === w.solo && w.look === 0 && w.rest <= 0) { w.look = 1; w.since = 0; w.fx.push(['tick', 0, -8]); } },
    bot(w, p, dt) {
      if (p === w.solo) {
        if (w.look !== 0 || w.rest > 0) { p.plan = null; return; }
        const front = Math.min(...w.foes.filter((q) => !q.home).map((q) => q.z)); p.plan ??= rnd(0.1, 1.3 - p.skill * 0.6) + (front > 6 ? 0.8 : 0) - (front < -1 ? 0.4 : 0);
        if ((p.plan -= dt) <= 0) p.press = 1;
        return;
      }
      if (w.look === 0) { p.stopAt = null; p.ix = clamp((p.lane - p.x) * 0.5, -0.3, 0.3); p.iz = w.since < 0.1 + (1 - p.skill) * 0.25 ? 0 : -1; return; }
      if (w.look === 1 && p.stopAt == null) p.stopAt = 0.16 + rnd(this.slow) * (1.4 - p.skill * 0.6);
      if (w.look === 2 || w.since >= p.stopAt) { if (w.look === 1 || w.since + this.warn >= (p.stopAt ?? 0)) p.ix = p.iz = 0; }
    },
    extra: (w) => ({ k: w.look, h: w.home, n: w.need, s: w.solo.pid, w: w.rest <= 0 && w.look === 0 ? 1 : 0 }),
  },

  // ---------- Deux équipes ----------
  // Cadence : chaque battement, le bateau avance selon la justesse moyenne de son équipage.
  rameurs: {
    time: 48, teams: true, fixed: true,
    init(w) {
      split(w); w.boat = [-12, -12]; w.v = [0, 0]; w.period = 1; w.phase = 0.3; w.beat = 0;
      for (const p of w.players) { p.q = 0; p.done = -1; }
      this.seat(w);
    },
    support: () => true,
    seat(w) { for (const t of [0, 1]) { const crew = w.players.filter((p) => p.team === t); crew.forEach((p, i) => { p.x = w.boat[t] + ((crew.length - 1) / 2 - i) * 1.5; p.z = t ? 3.4 : -3.4; p.ang = Math.PI / 2; p.y = 0.25; }); } },
    tick(w, dt) {
      const was = w.phase; w.phase += dt / w.period; // battement à chaque entier, bilan à mi-chemin
      if (was < 1 && w.phase >= 1) { w.phase -= 1; w.beat++; w.period = Math.max(0.68, 1 - w.beat * 0.012); w.fx.push(['tick', 0, 0]); }
      if (was < 0.5 && w.phase >= 0.5) for (const t of [0, 1]) {
        const crew = w.players.filter((p) => p.team === t), q = crew.reduce((n, p) => n + (p.done === w.beat ? p.q : 0), 0) / (crew.length || 1);
        w.v[t] = Math.max(0, w.v[t] + q * 0.78);
      }
      for (const t of [0, 1]) { w.v[t] -= w.v[t] * 0.62 * dt; w.boat[t] += w.v[t] * dt; }
      this.seat(w);
      for (const p of w.players) p.score = w.boat[p.team];
      if (w.boat.some((x) => x >= 12)) w.over = true;
    },
    action(w, p) {
      const beat = w.phase < 0.5 ? w.beat : w.beat + 1; if (p.done === beat) return;
      const off = Math.min(w.phase, 1 - w.phase) * w.period; p.done = beat; p.q = off < 0.09 ? 1 : off < 0.18 ? 0.7 : -0.25; p.flash = w.t;
      if (p.q > 0) w.fx.push(['rame', p.x, p.z]);
    },
    bot(w, p) {
      const beat = w.phase < 0.5 ? w.beat : w.beat + 1;
      if (p.plan?.beat !== beat && w.phase >= 0.5) p.plan = { beat, at: 1 + wobble(0.2 * (1.35 - p.skill)) / w.period };
      if (p.plan?.beat === beat && p.done !== beat && (w.phase >= 0.5 ? w.phase : w.phase + 1) >= p.plan.at) p.press = 1;
    },
    extra: (w) => ({ f: r2(w.phase), b: w.boat.map(r2), q: w.players.map((p) => [p.pid, w.t - (p.flash ?? -9) < 0.45 ? p.q : 0]) }),
  },

  // Adresse à plusieurs : pousser un ballon géant dans le but adverse. Trois buts gagnent.
  ballon: {
    time: 50, teams: true, help: [0.3, 0.18, 0.2], // coup de pouce à l’équipe la moins nombreuse
    init(w) {
      split(w); w.total = [0, 0]; this.kickoff(w);
      const size = [0, 1].map((t) => w.players.filter((p) => p.team === t).length);
      for (const t of [0, 1]) w.players.filter((p) => p.team === t).forEach((p, i, a) => { p.x = t ? 6 : -6; p.z = (i - (a.length - 1) / 2) * 2.2; p.ang = t ? -Math.PI / 2 : Math.PI / 2; p.pace = 1 + (size[t] < size[1 - t] ? this.help[size[t] - 1] ?? 0.1 : 0); p.role = i; });
    },
    kickoff(w) { w.ball = { x: 0, z: rnd(-1.5, 1.5), vx: 0, vz: 0 }; w.pause = 1; },
    support: () => true,
    tick(w, dt) {
      const b = w.ball; w.pause -= dt;
      for (const p of w.players) { p.x = clamp(p.x, -9.6, 9.6); p.z = clamp(p.z, -6.3, 6.3); }
      if (!w.gold && w.t > this.time - 0.1 && w.total[0] === w.total[1]) { w.gold = true; w.limit += 15; } // égalité : but en or
      if (w.pause > 0) { if (w.pause < 0.9 && w.goal) { this.kickoff(w); w.goal = false; } return; }
      b.vx -= b.vx * 0.5 * dt; b.vz -= b.vz * 0.5 * dt; b.x += b.vx * dt; b.z += b.vz * dt;
      const sum = [0, 0, 0, 0];
      for (const p of w.players) {
        const dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz) || 0.01; if (d >= 1.75 || p.y > 1.6) continue;
        const nx = dx / d, nz = dz / d, push = (p.vx - b.vx) * nx + (p.vz - b.vz) * nz;
        sum[0] += nx * (1.75 - d); sum[1] += nz * (1.75 - d);
        if (push > 0) { const k = p.dash > 0 ? 1.15 : 0.95; sum[2] += nx * push * k; sum[3] += nz * push * k; if (p.dash > 0) { p.dash = 0; w.fx.push(['hit', b.x, b.z]); } }
      }
      b.x += sum[0]; b.z += sum[1]; b.vx += sum[2]; b.vz += sum[3];
      const top = Math.hypot(b.vx, b.vz); if (top > 13) { b.vx *= 13 / top; b.vz *= 13 / top; }
      if (Math.abs(b.z) > 5.5) { b.z = Math.sign(b.z) * 5.5; b.vz = -Math.sign(b.z) * Math.max(1.4, Math.abs(b.vz) * 0.75); }
      if (Math.abs(b.x) > 8.8 && Math.abs(b.z) > 3) { b.x = Math.sign(b.x) * 8.8; b.vx = -Math.sign(b.x) * Math.max(1.4, Math.abs(b.vx) * 0.75); }
      if (Math.abs(b.x) > 10.2) {
        const t = b.x > 0 ? 0 : 1; w.total[t]++; w.fx.push(['boom', b.x, b.z]); w.goal = true; w.pause = 1.7;
        for (const p of w.players) p.score = w.total[p.team];
        if (w.total[t] >= 3 || w.gold) w.over = true;
      }
    },
    action: charge,
    bot(w, p) {
      const b = w.ball, s = p.team ? -1 : 1; if (w.pause > 0) { steer(p, -s * (3 + p.role), (p.role % 3 - 1) * 2.5, 0.6); return; }
      if ((p.role % 4 === 3 && b.x * s < 1.5) || (p.role % 4 === 1 && b.x * s < -3)) { // défense : entre le ballon et son but
        steer(p, (b.x - s * 9.5) / 2, b.z / 2, 0.5); if (Math.hypot(b.x - p.x, b.z - p.z) < 2.4 && (b.x - p.x) * s > 0.8 && Math.random() < 0.05) p.press = 1; return;
      }
      const gx = s * 11 - b.x, gz = -b.z, g = Math.hypot(gx, gz) || 1, bx = b.x + b.vx * 0.15 * p.skill, bz = b.z + b.vz * 0.15 * p.skill, tx = bx - (gx / g) * 1.9, tz = bz - (gz / g) * 1.9;
      if (Math.hypot(tx - p.x, tz - p.z) < 0.9) { steer(p, b.x, b.z, 0.1); if (Math.random() < 0.03 + p.skill * 0.06) p.press = 1; return; }
      // contourner le ballon plutôt que de le pousser à l'envers
      if ((p.x - b.x) * s > -0.6 && Math.abs(p.z - b.z) < 2.1) steer(p, tx, b.z + (p.z >= b.z ? 2.6 : -2.6), 0.2); else steer(p, tx, tz, 0.2);
    },
    extra: (w) => ({ b: [r2(w.ball.x), r2(w.ball.z)], n: w.total, g: w.goal ? 1 : 0, o: w.gold ? 1 : 0 }),
  },

  // ---------- Duel ----------
  // Trois longueurs de piste, des haies à sauter au bon moment ; chaque saut propre fait accélérer.
  haies: {
    time: 42, fixed: true, HEDGES: [-10.5, -5.25, 0, 5.25, 10.5],
    init(w) { w.players.forEach((p, i) => { p.d = 0; p.v = 3.6; p.z = (i - (w.players.length - 1) / 2) * 1.8; p.best = 0; p.lead = rnd(0.16, 0.36); this.place(p); }); },
    support: () => true,
    place(p) { const lap = Math.floor(p.d / 28), k = p.d - lap * 28; p.x = lap % 2 ? 14 - k : k - 14; p.ang = lap % 2 ? -Math.PI / 2 : Math.PI / 2; },
    // Distance jusqu'à la prochaine haie
    next(p) { const lap = Math.floor(p.d / 28), k = p.d - lap * 28, h = this.HEDGES.map((x) => x + 14).find((x) => x > k); return h === undefined ? 28 - k + 3.5 : h - k; },
    tick(w, dt) {
      let left = 0;
      for (const p of w.players) {
        if (p.done) { p.y = 0; continue; }
        p.vy -= 20 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y === 0) p.vy = 0; p.grounded = p.y === 0;
        const gap = this.next(p), move = (p.stun > 0 ? 0.25 : 1) * p.v * dt;
        p.d += move;
        if (move >= gap) { if (p.y > 0.36) p.v = Math.min(7.4, p.v + 0.45); else { p.v = 2.8; p.stun = 0.45; w.fx.push(['hit', p.x, p.z]); } }
        if (p.d >= 84) { p.d = 83.99; p.done = true; p.score = 1000 - w.t; w.fx.push(['coin', p.x, p.z]); } else { p.score = p.d; left++; }
        this.place(p);
      }
      if (left < w.players.length && (w.players.length <= 2 || !left)) w.over = true;
    },
    action(w, p) { if (p.grounded && !p.done) { p.vy = 5; p.grounded = false; } },
    bot(w, p) {
      if (p.done || !p.grounded) return;
      if (this.next(p) / p.v <= p.lead) { p.press = 1; p.lead = clamp(0.25 + wobble(0.21 * (1.2 - p.skill * 0.55)), 0.02, 0.6); }
    },
    extra: (w) => ({ l: w.players.map((p) => [p.pid, Math.min(3, Math.floor(p.d / 28) + 1)]) }),
  },

  // ---------- Case Objet ----------
  // Seul : lâcher le grappin au-dessus d'un coffre. opts.items : contenu des coffres (« rate » = Petit Tonnerre).
  pince: {
    time: 12, fixed: true, item: true,
    init(w) { w.items = w.opts.items || ['rate']; w.hook = -8; w.drop = null; w.got = null; w.a = -Math.PI / 2; for (const p of w.players) { p.x = 0; p.z = 6.5; p.ang = Math.PI; } },
    support: () => true,
    spot: (w, i) => (i - (w.items.length - 1) / 2) * 2.9,
    tick(w, dt) {
      if (w.drop === null) { w.a += dt * 1.15; w.hook = Math.sin(w.a) * 8.4; if (w.t > 10) w.drop = 0; return; }
      w.drop += dt;
      if (w.drop >= 0.6 && w.got === null) {
        const i = w.items.findIndex((_, k) => Math.abs(this.spot(w, k) - w.hook) < 1.05); w.got = i; w.item = i < 0 ? null : w.items[i];
        w.fx.push([w.item && w.item !== 'rate' ? 'coin' : 'hit', w.hook, 0]);
      }
      if (w.drop > 1.7) w.over = true;
    },
    action(w) { if (w.drop === null && w.t > 0.3) { w.drop = 0; w.fx.push(['tick', w.hook, 0]); } },
    bot(w, p) {
      if (w.drop !== null) return;
      p.want ??= Math.floor(rnd(w.items.length)); p.miss ??= wobble(1.5 * (1.3 - p.skill));
      if (w.t > 1.8 && Math.abs(this.spot(w, p.want) + p.miss - w.hook) < 0.4) p.press = 1;
    },
    extra: (w) => ({ h: r2(w.hook), y: w.drop === null ? 0 : r2(w.drop < 0.6 ? w.drop / 0.6 : Math.max(0, 1 - (w.drop - 0.6) / 0.8)), i: w.items, g: w.got }),
  },
};
