// Souriez, vous êtes moches !, chacun pour soi : gâcher les photos d'un mariage chic. On maintient pour sortir la tête et faire une grimace qui grossit, on relâche pour se cacher.
import { MOCHES as K, POSE, BILAN, FIN, VISEUR, CHARGE, RATE, DOUTE, REGARDE, CACHE, SORTI, COINCE, SONNE, cachettes } from '../shared/moches.js';
import { rnd, pick } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100;
// Ce que fait le photographe avant la vraie photo : f, un faux flash ; r, il baisse son appareil et regarde.
const SUITES = ['', 'f', 'r', 'fr', 'rf', 'rr', 'ff', 'r', 'fr'];

export const moches = {
  time: K.PHOTOS * (K.BILAN + 12) + K.FIN, fixed: true, scored: true, prelude: K.ARRIVEE, // la partie se termine toujours d'elle-même avant
  init(w) {
    const l = cachettes(w.players.length), ordre = l.map((_, i) => i).sort(() => Math.random() - 0.5); w.players.forEach((p, i) => { const [x, z] = l[ordre[i]]; Object.assign(p, { x, z, y: 0, ang: 0, lieu: ordre[i], grimace: Math.floor(rnd(K.GRIMACES)) }); });
    w.photo = 0; w.suite = null; w.fin = -1; this.prepare(w);
  },
  support: () => true,
  prepare(w) {
    w.photo++; w.etape = POSE; w.depuis = 0; w.double = w.photo === K.PHOTOS ? 2 : 1; const doute = K.DOUTE[0] + (K.DOUTE[1] - K.DOUTE[0]) * (w.photo - 1) / (K.PHOTOS - 1), calme = () => ({ a: VISEUR, d: rnd(...K.ATTENTE) });
    w.suite = w.photo === 1 ? 'r' : pick(SUITES.filter((s) => s !== w.suite)); w.gestes = [{ a: VISEUR, d: 0.7 }];
    for (const g of w.suite) w.gestes.push(calme(), ...(g === 'f' ? [{ a: CHARGE, d: K.CHARGE }, { a: RATE, d: K.RATE }] : [{ a: DOUTE, d: doute }, { a: REGARDE, d: rnd(...K.REGARDE) }]));
    w.gestes.push(calme(), { a: CHARGE, d: K.CHARGE }); this.geste(w);
    for (const p of w.players) Object.assign(p, { etat: CACHE, taille: 0, trop: 0, bloque: 0, gain: 0, plan: null });
  },
  geste(w) { const g = w.gestes.shift(); w.geste = g.a; w.reste = g.d; w.la = 0; if (g.a !== VISEUR) w.fx.push([['', 'charge', 'rate', 'doute', 'regarde'][g.a], 0, 0]); },
  action() {},
  tick(w, dt) {
    w.depuis += dt;
    if (w.etape === BILAN) { if (w.depuis >= K.BILAN) { if (w.photo >= K.PHOTOS) { w.etape = FIN; w.fin = w.depuis = 0; w.fx.push(['fin', 0, 0]); } else this.prepare(w); } return; }
    if (w.etape === FIN) { if ((w.fin += dt) >= K.FIN) w.over = true; return; }
    for (const p of w.players) this.joue(w, p, dt);
    w.la += dt; if (w.geste === REGARDE && w.la >= K.GRACE) for (const p of w.players) if (p.etat === SORTI || p.etat === COINCE) { p.etat = SONNE; p.bloque = K.SONNE; p.taille = 0; w.fx.push(['vu', r2(p.x), r2(p.z), p.pid]); }
    if ((w.reste -= dt) > 0) return; if (w.gestes.length) return this.geste(w);
    w.etape = BILAN; w.depuis = 0; w.fx.push(['flash', 0, 0]); // la vraie photo
    for (const p of w.players) if (p.etat === SORTI || p.etat === COINCE) { p.gain = Math.max(1, Math.round(p.taille * K.POINTS * (p.etat === COINCE ? K.MOITIE : 1))) * w.double; p.score += p.gain; }
  },
  joue(w, p, dt) {
    if (p.etat === SONNE || p.etat === COINCE) { if ((p.bloque -= dt) <= 0) { p.etat = CACHE; p.taille = p.trop = 0; p.lache = true; } return; }
    if (!p.held) { p.etat = CACHE; p.taille = p.trop = 0; p.lache = false; return; }
    if (p.lache) return; // après un blocage, il faut relâcher avant de ressortir
    if (p.etat === CACHE) { p.etat = SORTI; p.grimace = (p.grimace + 1 + Math.floor(rnd(K.GRIMACES - 1))) % K.GRIMACES; w.fx.push(['sort', r2(p.x), r2(p.z), p.pid]); }
    p.taille = Math.min(1, p.taille + dt / K.GROSSIT); if (p.taille < 1 || (p.trop += dt) < K.TIENT) return;
    p.etat = COINCE; p.bloque = K.COINCE; w.fx.push(['coince', r2(p.x), r2(p.z), p.pid]);
  },
  bot(w, p, dt) {
    if (w.etape !== POSE || p.etat === SONNE || p.etat === COINCE) { p.held = false; p.plan = null; return; } const s = Math.min(1.1, p.skill), veille = w.geste === DOUTE || w.geste === REGARDE;
    p.plan ??= { attend: rnd(0.1, 1.9 - s), tient: K.GROSSIT + K.TIENT * rnd(0.1, 1.25 - s * 0.25), reflexe: rnd(0.16, 0.72 - s * 0.32), presse: Math.random() < 0.3 + s * 0.5 }; const o = p.plan;
    if (veille) { if ((o.reflexe -= dt) <= 0) { p.held = false; o.attend = rnd(0.05, 0.9); } if (w.geste === REGARDE && !p.held) o.vu = true; return; }
    if (o.vu) { p.plan = null; return; }
    if (p.held) { if ((o.tient -= dt) <= 0) { p.held = false; p.plan = { ...o, attend: rnd(0.08, 0.7), tient: K.GROSSIT + K.TIENT * rnd(0.1, 1), reflexe: rnd(0.16, 0.72 - s * 0.32) }; } return; }
    if ((o.attend -= dt) <= 0 || (w.geste === CHARGE && o.presse && w.la > 0.2)) p.held = true;
  },
  // s : étape ; t : secondes depuis son début ; r : numéro de la photo ; a : geste du photographe ; j : [numéro, état, taille, grimace, gain, trop, cachette] ; g : heure de la fin ou -1
  extra(w) { return { s: w.etape, t: r2(w.depuis), r: w.photo, a: w.geste, j: w.players.map((p) => [p.pid, p.etat, r2(p.taille), p.grimace, p.gain, r2(p.trop / K.TIENT), p.lieu]), g: r2(w.fin) }; },
};
