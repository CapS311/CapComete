// Mouvements des personnages. Repère : z vers l'avant, y vers le haut ; un bras ou une jambe qui part vers l'avant a rotation.x négatif.
// Les pieds sont posés au sol, puis hanches, genoux et chevilles sont calculés pour les rejoindre : ils ne glissent pas et le corps peut fléchir.
import * as THREE from 'three';
import { OS, squelette, traits } from './os.js';
import { jouer } from './emotes.js';
import { capture, captureALaPhase, foulee, instant, passage } from './capture.js';
import { DEMARCHES as ALLURES, NORMALE } from './demarches.js';
import { DEMARCHES } from '/shared/style.js';

const { PI, sin, cos, abs, min, max, exp, sqrt, acos, hypot } = Math, TAU = PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), X = V(1, 0, 0), BAS = V(0, -1, 0), ID = Q();
const borne = (x, a = 0, b = 1) => max(a, min(b, x)), mix = (a, b, k) => a + (b - a) * k, doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); }, tour = (d) => { d %= TAU; return d > PI ? d - TAU : d < -PI ? d + TAU : d; };
// Même angle à un tour près, au plus près du précédent : la manche ne fait pas un demi-tour d'une image à l'autre.
const proche = (a, avant) => { const p = avant + tour(a - avant); return abs(p) > 4.4 ? tour(a) : p; };
const v = V(), w = V(), q = Q(), q2 = Q(), e = new THREE.Euler(), eCap = new THREE.Euler(0, 0, 0, 'YXZ'), m4 = new THREE.Matrix4(), hasard = (a, b) => a + Math.random() * (b - a);

// Ressort amorti : suit sa cible avec du retard et un petit rebond.
const ressort = (k = 120, c = 11) => ({ x: 0, v: 0, va(but, dt) { const n = max(1, Math.ceil(dt / 0.012)), h = dt / n; for (let i = 0; i < n; i++) { this.v += (k * (but - this.x) - c * this.v) * h; this.x += this.v * h; } return this.x; } });
const JOINTS = ['body', 'buste', 'bassin', 'head', 'aL', 'aR', 'lL', 'lR', 'pL', 'pR', 'mL', 'mR'], NOMBRES = ['cL', 'cR', 'gL', 'gR', 'by', 'bx', 'bz', 'sL', 'sR', 'vL', 'vR'];
const DANSES = ['groove', 'basses', 'hiphop', 'galop', 'pop', 'secoue'];
const GESTES = ['etire', 'nuque', 'hanches', 'epaules', 'pied', 'salut'];

// root, membres : le personnage ; mes : mesures (hanche, bras, jambe, taille).
export function animer(root, membres, mes, ami, numero) {
  const { body, torse, head, aL, aR, lL, lR } = membres, buste = new THREE.Group(), bassin = new THREE.Group(); buste.name = 'buste'; bassin.name = 'bassin'; body.add(buste, bassin);
  const nid = (g, ...l) => { for (const o of l) THREE.Group.prototype.add.call(g, o); }; nid(buste, aL, aR, head); nid(bassin, lL, lR); head.userData.cou = head.position.y; // hauteur du cou, propre à chaque skin
  const S = squelette(membres, mes), J = mes.jambe, B = mes.bras, L1 = -J.pli, L2 = J.pli - J.bout, H = lL.position.y, CHEV = H + J.bout, ecart = abs(lR.position.x), leste = J.long / 0.52, hautTete = head.position.y, hautBras = aL.position.y;
  const o = { pL: Q(), pR: Q(), mL: Q(), mR: Q(), cL: 0, cR: 0, gL: 0, gR: 0, axL: 0, axR: 0, sL: 0, sR: 0, vL: 0, vR: 0, bras: [] }, cible = { L: V(), R: V() }, avant = { p: V(), vit: V(), ry: 0, neuf: true }, sortie = {}, ecarts = {}; for (const k of JOINTS) { sortie[k] = Q(); ecarts[k] = Q(); } for (const k of NOMBRES) { sortie[k] = 0; ecarts[k] = 0; }
  const penche = ressort(90, 13), cote = ressort(90, 13), choc = ressort(260, 17), meche = [ressort(150, 8), ressort(150, 8), ressort(220, 10)], main = [ressort(170, 13), ressort(170, 13)];
  let T = Math.random() * 20, phase = Math.random(), v0 = 0, marche = 0, sens = 0, etat = '', depuis = 0, repos = 0, geste = null, tG = 0, attend = hasard(4, 9), clin = hasard(1.5, 4), vue = [0, 0], vise = [0, 0], change = hasard(0.6, 2), rebond = 0, ay = 0, vy = 0, bond = 0, pAL = 0, pAR = 0, pLL = 0, pLR = 0, sourire = 1, oeil = 1, hautSaut = 0, suivi = 1, rx = 0, ry = 0, saisi = false, capt = 0, direct = null, biais = 0, brut = false, D = NORMALE, pasCapte = mes.demarche ? 'marche' : null, marcheur = !!mes.demarche; // D, pasCapte : démarche choisie au casier, écrite ou capturée ; brut : geste du jeu (pose, coup, charge), sans animation capturée dessous
  const peaux = [0, 0];

  // Personnages classiques : grosse tête et cheveux, les bras levés s'écartent pour ne pas les traverser.
  const bras = (l, x, y, z, coude) => { const g = l < 0 ? aL : aR; if (!ami && z > 1.95) z = 1.95 + (z - 1.95) * 0.5; g.rotation.set(x, y * -l, z * l); if (l < 0) o.cL = coude; else o.cR = coude; };
  // Sens du coude. 0 : l'avant-bras plie vers l'avant du bras ; positif : vers l'extérieur ; négatif : vers le ventre.
  // naturel : sens qui ramène la main devant soi, ou derrière la tête quand le bras est levé. humain : ramène un sens voulu dans ce qu'une épaule permet.
  const COUDE = -0.15, sens2 = (a) => Math.atan2(a, 1 - abs(a));
  const naturel = (l, g) => { v.set(0, -1, 0).applyQuaternion(g.quaternion); const haut = v.y; w.set(-l * 0.17, 0.15 + 0.3 * doux(0.2, 0.9, haut), mix(0.45, -0.3, doux(0.1, 0.85, haut))).addScaledVector(v, -0.29).applyQuaternion(q.copy(g.quaternion).invert()); return [Math.atan2(w.x * l, w.z), haut]; };
  const humain = (l, g, s) => { const [n, haut] = naturel(l, g), d = tour(s - n); return n + borne(d, -1.7, mix(0.45, 1.5, doux(-0.95, -0.4, haut))); };
  // La jambe n'est jamais tendue d'un coup : près de sa longueur, le genou s'ouvre de moins en moins et la jambe s'allonge d'un rien.
  // Bras levé par l'avant : l'épaule s'ouvre vers le côté, comme une vraie, au lieu de rouler par-dessous ; le bras garde sa direction.
  const ouvre = (l, g) => { const c = g.quaternion, k = 2.2 * doux(-0.3, 0.9, v.set(0, -1, 0).applyQuaternion(c).y) * doux(0.4, 0.9, c.x * c.x / (c.x * c.x + c.z * c.z + 1e-6)); c.multiply(q.setFromAxisAngle(w.set(0, 1, 0), -l * k)); return l * k; };
  // Pied posé en (x, y, z) dans le repère du personnage, pointe inclinée de « pointe » (positif : talon levé).
  const pied = (l, x, y, z, pointe = 0, ouvert = 0.1, cap = null) => {
    const g = l < 0 ? lL : lR; body.updateMatrix(); bassin.updateMatrix(); v.set(x, y + CHEV, z).sub(w.copy(g.position).applyMatrix4(bassin.matrix).applyMatrix4(body.matrix)); q.copy(body.quaternion).multiply(bassin.quaternion).invert(); v.applyQuaternion(q);
    if (cap !== null) v.set(x, y + CHEV, z).applyMatrix4(m4.multiplyMatrices(body.matrix, bassin.matrix).invert()).sub(g.position); // emote : corps étiré ou qui tourne
    const long = (L1 + L2) * 1.05, d = borne(v.length(), 0.12 * leste, long), mou = (L1 + L2) * 0.026, da = L1 + L2 - mou, D = d > da ? L1 + L2 - mou * exp((da - d) / mou) : d, etire = d / D, plie = PI - acos(borne((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1)), a = acos(borne((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    g.quaternion.setFromUnitVectors(BAS, v.normalize()).multiply(q2.setFromAxisAngle(X, -a)); g.scale.y = etire; if (l < 0) o.gL = plie; else o.gR = plie;
    q2.setFromAxisAngle(X, plie).premultiply(g.quaternion).premultiply(q.invert()).invert(); (l < 0 ? o.pL : o.pR).copy(q2).multiply(cap === null ? q.setFromEuler(e.set(pointe, ouvert * l, 0)) : q.setFromEuler(eCap.set(pointe, cap + ouvert * l, 0)));
  };
  // Membre orienté par deux directions, dans le repère du buste ou du bassin : haut (épaule ou hanche vers le pli), puis bas (avant-bras ou tibia).
  const membre = (l, haut, bas, jambe = false) => {
    const g = jambe ? (l < 0 ? lL : lR) : l < 0 ? aL : aR, s = jambe ? -1 : 1; v.set(...haut).normalize(); w.set(...bas).normalize(); const angle = acos(borne(v.dot(w), -1, 1));
    if (jambe) { w.addScaledVector(v, -v.dot(w)).normalize().multiplyScalar(s); v.negate(); g.quaternion.setFromRotationMatrix(m4.makeBasis(new THREE.Vector3().crossVectors(v, w), v, w)); if (l < 0) o.gL = angle; else o.gR = angle; return; }
    g.rotation.set(Math.atan2(-v.z, -v.y), 0, Math.asin(v.x)); w.applyQuaternion(q.copy(g.quaternion).invert()); const a = Math.atan2(w.x * l, w.z), n = abs(sin(a)), tw = Math.sign(a) * n / (n + cos(a)); if (l < 0) { o.cL = angle; o.axL = tw; } else { o.cR = angle; o.axR = tw; }
  };
  const raz = () => { direct = null; ami?.natif?.debut(membres); body.position.set(0, 0, 0); body.rotation.set(0, 0, 0, 'XYZ'); body.scale.setScalar(1); buste.rotation.set(0, 0, 0); bassin.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); for (const g of [aL, aR, lL, lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } o.cL = o.cR = o.gL = o.gR = 0; for (const k of ['pL', 'pR', 'mL', 'mR']) o[k].identity(); o.axL = o.axR = COUDE; o.vL = o.vR = 0; saisi = false; };

  // ---------- Animations capturées (capture.js) : toutes les parties du corps à la fois ----------
  // m : une image. Le bassin est placé, puis remonté ou baissé pour que le pied le plus bas touche le sol comme pendant la capture, malgré des jambes d'une autre longueur.
  // cap : pas de côté ou en arrière, le bassin se tourne vers la marche et le buste reste face au jeu.
  function capte(m, cap = 0) {
    if (!m) return false; const [corps, dos, tete, bG, mG, bD, mD, jG, pG, jD, pD] = m.q, [x, y, z, cG, tG2, vG, cD, tD, vD, gG, gD, sol] = m.n; saisi = true;
    body.quaternion.copy(corps); buste.quaternion.copy(dos); head.quaternion.copy(tete); aL.quaternion.copy(bG); aR.quaternion.copy(bD); lL.quaternion.copy(jG); lR.quaternion.copy(jD); o.mL.copy(mG); o.mR.copy(mD); o.pL.copy(pG); o.pR.copy(pD);
    o.cL = cG; o.cR = cD; o.sL = tG2; o.sR = tD; o.vL = vG; o.vR = vD; o.gL = gG; o.gR = gD; let bas = 9;
    for (const [g, plie] of [[lL, gG], [lR, gD]]) { v.set(0, -L2, 0).applyAxisAngle(X, plie); v.y -= L1; v.applyQuaternion(g.quaternion).add(g.position); v.y -= H; bas = min(bas, v.applyQuaternion(body.quaternion).y); }
    body.position.set(x * H, sol * H + CHEV - bas, z * H).sub(w.set(0, H, 0).applyQuaternion(body.quaternion));
    if (abs(cap) > 0.02) { // le bassin garde sa place
      v.set(0, H, 0).applyQuaternion(body.quaternion).add(body.position); q.setFromAxisAngle(w.set(0, 1, 0), cap * 0.25).multiply(body.quaternion).multiply(buste.quaternion); body.quaternion.premultiply(q2.setFromAxisAngle(w, cap)); buste.quaternion.copy(q2.copy(body.quaternion).invert()).multiply(q); body.position.copy(v).sub(w.set(0, H, 0).applyQuaternion(body.quaternion));
    }
    let fond = 0; const touche = (r) => { fond = min(fond, v.applyQuaternion(body.quaternion).y + body.position.y - r); }, dansLeDos = () => { v.y -= mes.taille; v.applyQuaternion(buste.quaternion); v.y += mes.taille; }; // au sol ou tête en bas : rien ne s'enfonce, ni tête, ni épaules, ni mains, ni bassin
    v.set(0, ami ? 0.2 : 0.16, 0).applyQuaternion(head.quaternion).add(head.position); dansLeDos(); touche(ami ? 0.24 : 0.42); v.set(0, H, 0); touche(0.14);
    for (const [g, plie, sens] of [[aL, cG, tG2], [aR, cD, tD]]) { v.copy(g.position); dansLeDos(); touche(0.1); v.set(0, B.bout - B.pli - 0.06, 0).applyAxisAngle(X, -plie); v.y += B.pli; v.applyAxisAngle(w.set(0, 1, 0), sens).applyQuaternion(g.quaternion).add(g.position); dansLeDos(); touche(0.05); }
    body.position.y -= fond; return true;
  }

  // ---------- Sur place : souffle, poids d'une jambe sur l'autre, regard, petits gestes ----------
  const regarde = (dt) => { if ((change -= dt) < 0) { change = hasard(0.8, 3); vise = Math.random() < 0.4 ? [0, 0] : [hasard(-0.5, 0.5), hasard(-0.12, 0.14)]; } };
  function calme(dt) {
    if (mes.demarche && !brut && capte(capture('repos', T))) { direct = { cle: 'repos', liste: [['repos', instant('repos', T), 1]] }; regarde(dt); if (ami?.natif) return; head.quaternion.multiply(q.setFromEuler(e.set(vue[1] * 0.8, vue[0] * 0.8, vue[0] * 0.08))); return; }
    const s = sin(T * 0.7), r = sin(T * 1.9), a = 0.028 * leste; body.position.set(s * a, r * 0.0015, 0); bassin.rotation.set(0, s * 0.05, s * 0.045); buste.rotation.set(0.015 + r * 0.012, -s * 0.07, -s * 0.06); body.rotation.z = -s * 0.012;
    bras(-1, 0.05 + s * 0.05 - r * 0.02, 0, 0.17 + r * 0.03, 0.32 + s * 0.06); bras(1, 0.05 - s * 0.05 - r * 0.02, 0, 0.17 + r * 0.03, 0.32 - s * 0.06);
    regarde(dt); head.rotation.set(vue[1] * 0.8 - r * 0.012, vue[0] * 0.8, -s * 0.03 + vue[0] * 0.08);
    let hg = 0, hd = 0, zg = 0, zd = 0, pd = 0;
    repos += dt; if (!geste && repos > 3 && (attend -= dt) < 0) { geste = GESTES[Math.floor(Math.random() * GESTES.length)]; tG = 0; }
    if (geste) {
      tG += dt; const L = { etire: 2.4, nuque: 2, hanches: 3.4, epaules: 1.6, pied: 2.2, salut: 1.9 }[geste], k = doux(0, 0.4, tG) * (1 - doux(L - 0.45, L, tG)), f = sin(tG * 11);
      const place = (l, x, z, c) => { const g = l < 0 ? aL : aR, p = l < 0 ? o.cL : o.cR; g.rotation.x = mix(g.rotation.x, x, k); g.rotation.z = mix(g.rotation.z, z * l, k); if (l < 0) o.cL = mix(p, c, k); else o.cR = mix(p, c, k); };
      if (geste === 'etire') { place(-1, -2.75, 0.3, 0.1); place(1, -2.75, 0.3, 0.1); buste.rotation.x -= 0.16 * k; head.rotation.x -= 0.3 * k; hg = hd = 0.05 * k * leste; body.position.y += 0.05 * k * leste; oeil = min(oeil, 1 - 0.85 * k); }
      else if (geste === 'nuque') { place(1, -2.35, -0.05, 1.5 + f * 0.12); head.rotation.z += 0.16 * k; head.rotation.x += 0.12 * k; }
      else if (geste === 'hanches') { place(-1, 0.15, 0.75, 1.25); place(1, 0.15, 0.75, 1.25); o.axL = o.axR = mix(COUDE, -1, k); buste.rotation.z += sin(tG * 2.6) * 0.1 * k; bassin.rotation.z -= sin(tG * 2.6) * 0.09 * k; }
      else if (geste === 'epaules') { const m = sin(tG * 7) * k; buste.rotation.y += m * 0.22; aL.rotation.x += m * 0.3; aR.rotation.x -= m * 0.3; head.rotation.z += m * 0.12; }
      else if (geste === 'pied') { const m = max(0, sin(tG * 9)) * k; pd = -0.35 * m; head.rotation.x += 0.3 * k; head.rotation.y = mix(head.rotation.y, 0.25, k); }
      else { place(1, -0.2, 2.68 + f * 0.1, 0.16 - f * 0.1); o.axR = mix(COUDE, 1, k); head.rotation.z -= 0.1 * k; buste.rotation.z += 0.05 * k; sourire = 1 + 0.35 * k; }
      if (tG > L) { geste = null; attend = hasard(5, 11); }
    }
    const e0 = ecart * 1.12; pied(-1, -e0, hg, zg - 0.01, hg * 5); pied(1, e0, hd, zd + 0.02, pd + hd * 5);
  }

  // ---------- Marche et course ----------
  function allure(dt, vit, avantX, avantZ) {
    const c = doux(1.6 * leste, 3.4 * leste, vit);
    if (pasCapte && mes.demarche && !brut && ami) { // de côté ou en arrière, le bassin se tourne vers la marche ; en arrière, le pas est joué à l'envers
      const cap = Math.atan2(avantX, avantZ), recule = abs(cap) > 1.9; biais += ((recule ? cap - Math.sign(cap) * PI : cap) - biais) * (1 - exp(-dt * 12)); const long = foulee(c, pasCapte) * H, ph = (phase + (recule ? -1 : 1) * dt * min(2.7, vit / max(0.1, long)) + 1) % 1; if (long && capte(captureALaPhase(ph, c, pasCapte), biais)) { phase = ph; vise = [0, 0]; direct = { cle: 'marche', liste: [[pasCapte, instant(pasCapte, null, ph), 1 - c], ['course', instant('course', null, ph), c]], tourne: biais }; return; } }
    const appui = D.appui ?? mix(0.62, 0.34, c), A0 = mix(0.24, 0.3, c) * leste * D.pas, f = borne(vit * appui / (2 * A0), mix(1.15, 2.1, c), 3.3) * D.rythme, A = min(A0 * 1.12, vit * appui / (2 * f)), k = marche; phase = (phase + dt * f) % 1;
    // Hauteur du bassin : au plus haut jambe tendue en marchant, en l'air entre deux appuis en courant.
    const d2 = cos((phase - appui / 2) * TAU * 2), monte = mix(0.017 * d2, -0.03 * d2 + 0.012, c) * leste, pousse = sin((phase - appui / 2) * TAU);
    body.position.set(-cos((phase - appui / 2) * TAU) * mix(0.03, 0.012, c) * leste * k, (monte - (0.018 + D.bas + D.bond * d2) * leste) * k, -sin(D.penche * avantZ * k) * H * 0.8); body.rotation.set((mix(0.05, 0.2, c) + D.penche) * k * avantZ, 0, -mix(0.05, 0.14, c) * k * avantX + cos((phase - appui / 2) * TAU) * D.balance * k);
    const jambe = (l, ph) => { // un cycle : appui, puis la jambe revient, talon vers la fesse quand il court
      let av, haut, pt; if (ph < appui) { const u = ph / appui; av = 1 - 2 * u; haut = doux(0.6, 1, u) * mix(0.03, 0.055, c) * leste; pt = -mix(0.32, 0.12, c) * (1 - doux(0, 0.22, u)) + doux(0.55, 1, u) * mix(0.55, 0.8, c); }
      else { const u = (ph - appui) / (1 - appui); av = -cos(u * PI) * (1 + sin(u * PI) * 0.12); haut = (mix(0.1, 0.23, c) * sin(PI * u ** mix(0.8, 0.72, c)) + mix(0.03, 0.055, c) * (1 - doux(0, 0.25, u))) * leste; pt = mix(0.55, 1.15, c) * (1 - doux(0.15, 0.75, u)) - mix(0.32, 0.12, c) * doux(0.6, 1, u); }
      if (D.haut || D.bond) haut = max(ph < appui ? haut : 0.012 * leste, haut + (ph < appui ? 0 : sin(PI * (ph - appui) / (1 - appui)) * (D.haut + D.bond) * leste)); if (D.pointe) pt = max(pt, D.pointe * (ph < appui ? 0.7 : 1));
      const z = av * A * avantZ + mix(0, 0.02, c), x = av * A * avantX; pied(l, l * ecart * mix(1, 0.72, c) * mix(1, D.large, k) + x * k, haut * k, z * k, pt * k * (avantZ < -0.3 ? -0.5 : 1), 0.08 + D.ouvert * k); return av;
    };
    const roule = cos((phase - appui / 2) * TAU), ba = pousse * k * borne(A / A0); bassin.rotation.set(0, -ba * 0.2, roule * mix(0.07, 0.05, c) * k * D.roule); buste.rotation.set((mix(0.02, 0.06, c) + D.buste[0]) * k, ba * mix(0.2, 0.36, c) * D.epaule, (-roule * 0.05 * D.roule + D.buste[1]) * k);
    const g = jambe(-1, phase), d = jambe(1, (phase + 0.5) % 1), amp = mix(0.55, 1.0, c) * borne(A / A0 * 1.2) * k, serre = mix(0.14, 0.24, c);
    // Bras opposés aux jambes, coudes pliés à angle droit en courant, plus fermés devant que derrière.
    for (const [l, j] of [[-1, g], [1, d]]) { if (D.bras) { const [x, z, coude, cote = 0] = D.bras(D.saccade ? doux(-0.35, 0.35, j) * 2 - 1 : borne(j, -1, 1), l, T); bras(l, x * k, 0, mix(0.17, z, k), mix(0.3, coude, k)); if (cote) { if (l < 0) o.axL = mix(COUDE, cote, k); else o.axR = mix(COUDE, cote, k); } continue; } const s = j * (abs(j) > 1 ? 0.95 : 1); bras(l, s * amp + mix(0.03, 0.12, c), 0, serre + abs(s) * 0.05, mix(0.3, mix(0.38, 1.5, c) - s * mix(0.2, 0.32, c), k)); }
    head.rotation.set(-body.rotation.x * 0.75 - buste.rotation.x + d2 * 0.035 * k, -buste.rotation.y * 0.85, -body.rotation.z * 0.6 + roule * 0.02 * k); head.rotation.x += D.tete[0] * k; head.rotation.z += D.tete[1] * k; if (D.saccade) head.rotation.y = Math.round(sin(T * 1.7)) * 0.35 * k; vise = [0, 0];
  }

  // ---------- En l'air ----------
  function vole(dt) { // monte : bras lancés, un genou haut ; retombe : bras qui moulinent, jambes qui cherchent le sol
    const m = borne(vy / 5, -1, 1), chute = doux(0.1, -0.8, m), mou = T * 13, f = chute * min(1, depuis * 2); body.position.y = 0.02; body.rotation.set(mix(0.12, -0.1, chute), 0, sin(T * 6) * 0.06 * f); buste.rotation.set(-0.08, sin(mou) * 0.12 * f, 0);
    bras(-1, mix(-1.0, sin(mou) * 0.6 * f, chute), 0, mix(2.2, 2.4 + cos(mou) * 0.3 * f, chute), 0.22 + cos(mou) * 0.12 * f); bras(1, mix(0.2, sin(mou + 2) * 0.6 * f, chute), 0, mix(2.45, 2.4 + cos(mou + 2) * 0.3 * f, chute), 0.22 + cos(mou + 2) * 0.12 * f); o.axL = o.axR = 0.8;
    const p = sin(T * 11) * f; pied(-1, -ecart * 1.2, mix(0.2, 0.1, chute) * leste + p * 0.05, mix(0.16, 0.04, chute) * leste + p * 0.12, 0.5); pied(1, ecart * 1.2, mix(0.07, 0.12, chute) * leste - p * 0.05, mix(-0.17, -0.02, chute) * leste - p * 0.12, 0.8);
    head.rotation.set(mix(-0.2, 0.22, chute), 0, sin(T * 7) * 0.08 * f); sourire = chute > 0.5 ? -0.7 : 1.15;
  }
  function saute(u) { // saut net, pieds joints : détente, genoux qui remontent, jambes qui se déplient pour l'atterrissage
    const k = sin(u * PI), d = 1 - doux(0, 0.22, u), r = doux(0.72, 1, u); body.rotation.x = 0.05 * k + 0.07 * r; buste.rotation.x = 0.05 * k; body.scale.set(1 - k * 0.03, 1 + k * 0.05, 1 - k * 0.03);
    const b = mix(0.5, 1, doux(0, 0.3, u)); for (const l of [-1, 1]) { bras(l, -0.9 * k * b + 0.5 * d, 0, 0.25 + k * 1.15, 0.4 - k * 0.15); pied(l, l * ecart * 0.95, 0.1 * leste * doux(0.1, 0.5, u) * (1 - r), 0.03 * leste * k, 0.75 * k * (1 - r) - 0.12 * r, 0.05); } o.axL = o.axR = mix(COUDE, 0.5, k); head.rotation.set(mix(-0.14, 0.12, u), 0, 0);
  }
  function bondit(u) { // d'une case à l'autre : foulée bondissante, une jambe après l'autre
    const k = sin(u * PI), l = bond % 2 ? 1 : -1; body.rotation.set(0.16, 0, 0); body.position.y = -0.028 * leste * (1 - k); buste.rotation.set(0.04, l * 0.26 * k, 0); bassin.rotation.y = -l * 0.14 * k;
    pied(l, l * ecart, 0.17 * leste * k, mix(0.02, 0.26, k) * leste, -0.15 + 0.35 * k); pied(-l, -l * ecart, 0.12 * leste * k, mix(0.02, -0.25, k) * leste, 0.95 * k); bras(l, 0.85 * k, 0, 0.3 + 0.25 * k, 1.15); bras(-l, -1.35 * k, 0, 0.25 + 0.2 * k, 1.05); head.rotation.set(-0.16 + 0.06 * k, -l * 0.2 * k, 0);
  }

  // ---------- Fêtes ----------
  // Animation de CapS à la place d'un geste du jeu, pour les personnages qui ont les leurs. nom : repos, marche, course, ou danse (chacun la sienne).
  function anime(nom) {
    if (!mes.demarche) return false; if (nom === 'danse') nom = DANSES[numero % DANSES.length]; const t = nom === 'marche' || nom === 'course' ? T * 1.15 : T;
    if (!capte(capture(nom, t))) return false; direct = { cle: `${nom}-${passage(nom, t)}`, liste: [[nom, instant(nom, t), 1]] }; return true;
  }
  function fete() {
    if (anime('danse')) { sourire = 1.4; return; }
    const t = T * 1.45 + numero, style = numero % 3, s = sin(t * PI), h = max(0, sin((t * 1.6 % 1) * PI * 1.35)), bas = max(0, -sin((t * 1.6 % 1) * PI * 1.35)); sourire = 1.4;
    if (style === 0) { // sauts de joie, poings en l'air
      body.position.y = h * 0.3 - bas * 0.045 * leste; for (const l of [-1, 1]) { bras(l, -0.25, 0, 2.5 + h * 0.15 + sin(t * 9 + l) * 0.1, 0.06 + bas * 0.3); pied(l, l * ecart * 1.15, h > 0 ? h * 0.3 + h * 0.13 * leste : 0, -0.12 * h * leste, h); } o.axL = o.axR = 0.9; head.rotation.set(-0.22, 0, s * 0.12); buste.rotation.x = -0.1 * h;
    } else if (style === 1) { // un poing après l'autre, hanches qui suivent
      const a = sin(t * TAU), b = abs(a); body.position.set(a * 0.05 * leste, -0.022 * leste * b, 0); bassin.rotation.set(0, a * 0.18, -a * 0.12); buste.rotation.set(-0.04, -a * 0.3, a * 0.14); bras(-1, -2.4 * doux(-0.6, 0.8, a) - 0.4, 0, 0.35, mix(1.9, 0.08, doux(-0.4, 0.6, a))); bras(1, -2.4 * doux(-0.6, 0.8, -a) - 0.4, 0, 0.35, mix(1.9, 0.08, doux(-0.4, 0.6, -a)));
      pied(-1, -ecart * 1.45, max(0, a) * 0.05, 0, max(0, a) * 0.5); pied(1, ecart * 1.45, max(0, -a) * 0.05, 0, max(0, -a) * 0.5); head.rotation.set(-0.12 + b * 0.1, a * 0.2, -a * 0.12);
    } else { // danse : pas de côté et bras qui balancent au-dessus de la tête
      const a = sin(t * PI * 1.5), b = abs(cos(t * PI * 1.5)); body.position.set(a * 0.11 * leste, b * 0.09, 0); bassin.rotation.set(0, a * 0.25, a * 0.1); buste.rotation.set(0, -a * 0.3, -a * 0.16); for (const l of [-1, 1]) bras(l, -0.3, 0, 2.4 + a * l * 0.28, 0.2 - a * l * 0.12); o.axL = o.axR = 0.7;
      pied(-1, -ecart * 1.2 + min(0, a) * 0.1, max(0, a) * b * 0.16 + b * 0.09, 0, max(0, a) * 0.6); pied(1, ecart * 1.2 + max(0, a) * 0.1, max(0, -a) * b * 0.16 + b * 0.09, 0, max(0, -a) * 0.6); head.rotation.set(-0.1, a * 0.12, a * 0.18);
    }
  }
  function bravo() { const c = abs(sin(T * 9 + numero)), s = sin(T * 2 + numero); body.position.set(s * 0.02, -0.004, 0); buste.rotation.set(0.03, s * 0.06, s * 0.04); for (const l of [-1, 1]) { bras(l, -0.95, 0, -0.05 + c * 0.32, 0.95); pied(l, l * ecart * 1.1, 0, 0); } head.rotation.set(-0.12, 0.12 * s, s * 0.08); }
  function sonne() { // étourdi : genoux mous, buste qui tangue, tête qui tourne
    const a = T * 6; body.position.set(sin(a) * 0.05 * leste, (-0.03 - 0.014 * sin(a * 1.7)) * leste, 0); body.rotation.set(cos(a) * 0.1 + 0.06, 0, sin(a) * 0.16); buste.rotation.set(cos(a + 0.8) * 0.1, 0, sin(a + 0.8) * 0.13); head.rotation.set(cos(a + 1.7) * 0.3, sin(a * 0.5) * 0.2, sin(a + 1.7) * 0.36); bras(-1, 0.15 * sin(a), 0, 0.35 + 0.12 * cos(a), 0.4); bras(1, -0.15 * sin(a), 0, 0.35 - 0.12 * cos(a), 0.4); pied(-1, -ecart * 1.35, 0, 0.03, 0); pied(1, ecart * 1.35, 0, -0.03, 0); sourire = -0.6;
  }

  // Poses écrites par les mini-jeux avec des membres raides : on ajoute coudes, genoux et chevilles sans déplacer mains ni pieds.
  const corde = (g, angle, ax, az) => { const r = min(1.12, 1 / cos(angle / 2)); g.quaternion.multiply(q.setFromAxisAngle(w.set(ax, 0, az).normalize(), -angle / 2)); g.scale.y *= r; };
  function assouplir(dt) {
    const vr = (g, p) => borne((g.rotation.x - p) / max(dt, 0.004), -20, 20), a = vr(aL, pAL), b = vr(aR, pAR), c = vr(lL, pLL), d = vr(lR, pLR); pAL = aL.rotation.x; pAR = aR.rotation.x; pLL = lL.rotation.x; pLR = lR.rotation.x; buste.rotation.y += borne((pAR - pAL) * 0.1, -0.16, 0.16);
    [[aL, a, -1, 0], [aR, b, 1, 1]].forEach(([g, t, l, i]) => {
      const leve = min(1, hypot(g.rotation.x, g.rotation.z) / 1.6), lache = main[i].va(borne(-t * 0.03, -0.25, 0.35), dt), [s, haut] = naturel(l, g), ax = -cos(s), az = l * sin(s); let p;
      if (g.scale.y < 0.995 && g.scale.x === 1) { p = 2 * acos(borne(g.scale.y, 0.5, 1)); g.scale.y = 1; corde(g, p, ax, az); g.scale.y = 1; } else { p = borne((0.2 + 0.42 * leve + lache) * mix(1, 0.12, doux(-0.35, 0.35, haut)), 0.03, 1.1); if (g.scale.x === 1) corde(g, p, ax, az); else p = 0.1; } if (l < 0) { o.cL = p; o.sL = s; } else { o.cR = p; o.sR = s; }
    });
    for (const [g, t, l] of [[lL, c, -1], [lR, d, 1]]) { const x = g.rotation.x, tenu = borne(0.14 + 0.34 * abs(min(0, x)) + 0.25 * max(0, x), 0, 0.85), elan = borne(-t * 0.075, 0, 1.0) * borne(1.4 - abs(x)); corde(g, tenu, 1, 0); if (l < 0) o.gL = tenu + elan; else o.gR = tenu + elan; (l < 0 ? o.pL : o.pR).setFromAxisAngle(X, -tenu / 2 + elan * 0.25); }
  }

  // Passage d'un mouvement à l'autre : on part de la position affichée, et l'écart fond en un dixième de seconde.
  function fondre(dt, rupture) {
    const vals = { body: body.quaternion, buste: buste.quaternion, bassin: bassin.quaternion, head: head.quaternion, aL: aL.quaternion, aR: aR.quaternion, lL: lL.quaternion, lR: lR.quaternion, pL: o.pL, pR: o.pR, mL: o.mL, mR: o.mR }, nb = { cL: o.cL, cR: o.cR, gL: o.gL, gR: o.gR, by: body.position.y, bx: body.position.x, bz: body.position.z, sL: o.sL, sR: o.sR, vL: o.vL, vR: o.vR }, fond = exp(-dt * 13);
    for (const k of JOINTS) { const c = ecarts[k], t = vals[k]; if (avant.neuf) c.identity(); else if (rupture || (etat === 'pose' && sortie[k].angleTo(q.copy(c).multiply(t)) > 0.55 + dt * 14)) c.copy(sortie[k]).multiply(q.copy(t).invert()); c.slerp(ID, 1 - fond); t.premultiply(c); sortie[k].copy(t); }
    for (const k of NOMBRES) { if (avant.neuf) ecarts[k] = 0; else if (rupture) ecarts[k] = k[0] === 's' || k[0] === 'v' ? tour(sortie[k] - nb[k]) : sortie[k] - nb[k]; ecarts[k] *= fond; nb[k] += ecarts[k]; sortie[k] = nb[k]; }
    o.cL = nb.cL; o.cR = nb.cR; o.gL = nb.gL; o.gR = nb.gR; o.sL = nb.sL; o.sR = nb.sR; o.vL = nb.vL; o.vR = nb.vR; body.position.set(nb.bx, nb.by, nb.bz);
  }

  function visage(dt) {
    clin -= dt; let k = 1; if (clin < 0.16) k = abs(clin - 0.08) / 0.08; if (clin < 0) { clin = Math.random() < 0.18 ? 0.3 : hasard(1.8, 5); k = 1; } k = min(k, oeil); for (let i = 0; i < 2; i++) vue[i] += (vise[i] - vue[i]) * (1 - exp(-dt * 7));
    if (ami) { ami.neutre?.(neutre, avant.neuf ? 1 : 1 - exp(-dt * 13)); if (ami.mimique) ami.mimique(dt, { sourire, neutre, clin: 1 - k, regard: [borne(vise[0] - vue[0], -0.4, 0.4) * 1.2 + vue[0] * 0.5, vue[1]], etat, vy, T }); else ami.cligne?.(1 - k); return; } const yy = 0.03; S.autour(OS.YEUX, 0, yy, 0.3, ID, 1, max(0.07, k), 1);
    const iris = traits(head).find((x) => x.name === 'iris'); if (iris) iris.position.set(borne(vise[0] - vue[0], -0.4, 0.4) * 0.03 + vue[0] * 0.018, -vue[1] * 0.05, 0);
    const sc = traits(head).find((x) => x.name === 'sourcils'); if (sc) sc.position.y = (sourire > 1.1 ? 0.02 : sourire < 0 ? 0.028 : 0) + (1 - k) * -0.015;
    bouche += (sourire - bouche) * (avant.neuf ? 1 : 1 - exp(-dt * 14)); q.setFromAxisAngle(w.set(0, 0, 1), bouche < 0 ? PI : 0); S.autour(OS.BOUCHE, 0, bouche < 0 ? -0.17 : -0.155, 0.3, q, 1 + max(0, bouche - 1) * 0.25, max(0.12, abs(bouche)), 1);
  }
  let bouche = 1, neutre = false; // neutre : aucune expression, bouche fermée (accueil, salon, casier)

  return { buste, bassin, squelette: S.sk,
    // Démarche choisie au casier (shared/style.js). marcheur : il va à pied de case en case sur le plateau, au lieu de sauter. L'attente et les danses des mini-jeux restent celles de CapS, quelle que soit la démarche.
    get marcheur() { return marcheur; },
    regleDemarche(id) { if (!ami) return; const d = DEMARCHES.find((x) => x.id === id); pasCapte = d?.anime ?? null; marcheur = !!d && d.id !== 'normale'; D = ALLURES[id] ?? NORMALE; },
    update(dt, { speed = 0, air = false, stun = false, cheer = false, rush = 0, squash = 0, coup = 0, saut = null, bond: saute2 = null, bravo: applaudit = false, pose = null, emote = null } = {}) {
      dt = min(dt, 0.1); T += dt; const ech = max(0.05, root.scale.y), pas = max(dt, 0.001), p = root.position;
      // Ce que fait vraiment le personnage : direction, virage, accélération, chute.
      v.copy(p).sub(avant.p).divideScalar(ech); if (v.length() > 1.5 + dt * 30 || !root.visible) { v.set(0, 0, 0); avant.neuf = avant.neuf || !root.visible; } const tourne = avant.neuf ? 0 : tour(root.rotation.y - avant.ry) / pas; avant.p.copy(p); avant.ry = root.rotation.y; const nvy = v.y / pas; v.y = 0; const reel = v.length() / pas, sy = sin(root.rotation.y), cy = cos(root.rotation.y), av = (v.x * sy + v.z * cy) / pas, lat = (v.x * cy - v.z * sy) / pas; ay = (nvy - vy) / pas; vy += (nvy - vy) * min(1, dt * 25);
      const vit = speed / ech, vif = max(vit, min(1.4, abs(tourne) * 0.14)), lisse = 1 - exp(-dt * 13), va = v0; v0 += (vif - v0) * lisse; marche += ((v0 > 0.25 ? 1 : 0) - marche) * (1 - exp(-dt * 12)); ry += (borne(tourne, -9, 9) - ry) * (1 - exp(-dt * 10));
      let ax = 0, az = 1; if (reel > vit * 0.5 && reel > 0.4) { ax = lat / reel; az = av / reel; } if (abs(ax) < 0.45 && az > 0) { ax = 0; az = 1; } sens += (ax - sens) * lisse; rx += (az - rx) * lisse;
      raz(); sourire = 1; oeil = 1; neutre = false; const special = pose ? 'pose' : emote && !stun && !air && saut === null && saute2 === null && marche < 0.12 ? `emote-${emote.n}` : stun ? 'sonne' : squash > 0 ? 'ecrase' : rush > 0 ? 'charge' : cheer ? 'fete' : saut !== null ? 'saut' : saute2 !== null ? 'bond' : air ? 'air' : marche > 0.12 ? 'marche' : applaudit ? 'bravo' : 'calme';
      const rupture = special !== etat; if (rupture) { if (['saut', 'air', 'bond'].includes(etat) && !['saut', 'air', 'bond', 'pose'].includes(special)) choc.v -= etat === 'air' ? 3.4 : 1.9; etat = special; depuis = 0; if (etat !== 'calme') { geste = null; repos = 0; } } depuis += dt; brut = coup > 0 || etat === 'pose' || etat === 'charge';
      if (saute2 !== null && saute2 < hautSaut) bond++; hautSaut = saute2 ?? 1;
      if (etat === 'pose') { calme(0); buste.rotation.set(0, 0, 0); bassin.rotation.set(0, 0, 0); body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); for (const g of [lL, lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } aL.rotation.set(0, 0, -0.2); aR.rotation.set(0, 0, 0.2); pose(membres, dt); if (pose.anime && mes.demarche) { raz(); anime(pose.anime); } else assouplir(dt); }
      else if (etat.startsWith('emote-')) { const m = jouer(emote.nom, emote.t, { body, buste, bassin, head, lL, lR, bras, pied, o, ecart, leste, H, w, membre, capte, devant: mes.devant ?? 0.2, long: -mes.bras.pli, epaule: abs(aR.position.x) }); if (m) { if (m.direct) direct = m.direct; sourire = m.sourire; oeil = m.oeil; neutre = !!m.neutre; if (neutre) vise = [0, 0]; } else calme(dt); }
      else if (etat === 'sonne') sonne(); else if (etat === 'fete') fete(); else if (etat === 'saut') saute(saut); else if (etat === 'bond') bondit(saute2); else if (etat === 'air') vole(dt); else if (etat === 'bravo') bravo();
      else if (etat === 'ecrase') { const k = sin(min(1, squash / 0.35) * PI) * 0.24; body.scale.set(1 + k, 1 - k, 1 + k); body.rotation.x = -0.3; for (const l of [-1, 1]) { bras(l, -0.3, 0, 1.75, 0.6); pied(l, l * ecart * 1.4, 0, 0); } o.axL = o.axR = 0.8; head.rotation.x = -0.25; sourire = -0.8; }
      else { if (etat === 'calme') calme(dt); else allure(dt, v0, sens, rx);
        if (etat === 'charge') { const k = min(1, rush * 8); body.rotation.x = 0.55 * k; body.rotation.y = 0.35 * k; head.rotation.x = -0.45 * k; bras(-1, 1.1 * k, 0, 0.35, 0.8); bras(1, -0.7 * k, 0, 0.3, 1.9); body.scale.set(1 - 0.05 * k, 1 - 0.05 * k, 1 + 0.14 * k); }
      }
      if (coup > 0 && etat !== 'pose') { // coup de poing : le bras se détend loin devant, comme un ressort ; les hanches et l'épaule accompagnent
        const k = sin(min(1, coup / 0.3) ** 1.6 * PI); aR.scale.set(1 + k * 0.7, 1 + k * 1.1, 1 + k * 0.7); aR.rotation.set(-1.55, 0, 0.1); o.cR = 0.9 * (1 - k); bras(-1, 0.5 * k, 0, 0.3, 1.7); body.rotation.set(0.2 * k, -0.45 * k, 0); buste.rotation.set(0.05, -0.2 * k, 0); head.rotation.set(0, 0.6 * k, 0); sourire = 0.6;
      }
      // Élan : penché à l'accélération, retenu au freinage, incliné dans les virages, tassé à l'atterrissage.
      if (etat !== 'pose') {
        const acc = borne((v0 - va) / pas, -30, 30) * borne(rx, 0); body.rotation.x += penche.va(borne(acc * 0.011, -0.2, 0.2), dt); body.rotation.z += cote.va(borne(-ry * min(v0, 6) * 0.008, -0.24, 0.24), dt); head.rotation.y += borne(ry * 0.045, -0.4, 0.4); head.rotation.z -= cote.x * 0.6;
        const c = borne(choc.va(0, dt), -0.06, 0.03); if (abs(c) > 0.002 && !['saut', 'air', 'bond', 'fete'].includes(etat)) { if (!saisi) body.position.y += c * leste; buste.rotation.x -= c * 1.6; head.rotation.x += c * 0.9; aL.rotation.z += c * 3; aR.rotation.z -= c * 3; const l1 = etat === 'calme'; if (l1 && !saisi) { pied(-1, -ecart * 1.12, 0, -0.01); pied(1, ecart * 1.12, 0, 0.02); } }
      } else { choc.va(0, dt); penche.va(0, dt); cote.va(0, dt); }
      if (etat !== 'pose' && !saisi) { o.sL = sens2(o.axL); o.sR = sens2(o.axR); } capt += ((saisi ? 1 : 0) - capt) * (1 - exp(-dt * 13)); suivi += ((etat === 'pose' ? 0 : 1) - suivi) * (1 - exp(-dt * 13)); fondre(dt, rupture); if (ami) ami.epaules?.(); else for (const g of [aL, aR]) g.position.y = hautBras + 0.05 * (1 + v.set(0, -1, 0).applyQuaternion(g.quaternion).y); // l'épaule monte avec le bras
      // Os : plis, mains molles, souffle, cheveux qui traînent.
      const souffle = sin(T * (1.9 + marche * 2.5)) * (0.012 + marche * 0.006); buste.position.set(0, mes.taille, 0).sub(w.set(0, mes.taille, 0).applyQuaternion(buste.quaternion)); bassin.position.set(0, H, 0).sub(w.set(0, H, 0).applyQuaternion(bassin.quaternion));
      S.autour(OS.BASSIN, 0, H, 0, bassin.quaternion); S.autour(OS.BUSTE, 0, mes.taille, 0, buste.quaternion, 1 + souffle, 1, 1 + souffle * 2.2); S.autour(OS.TAILLE, 0, mes.taille, 0, q.copy(bassin.quaternion).slerp(buste.quaternion, 0.5));
      const poignet = (l, g, c, i) => { if (saisi) return l < 0 ? o.mL : o.mR; const r = etat === 'pose' ? 0 : main[i].va(borne(-(g.rotation.x - (l < 0 ? pAL : pAR)) / pas * 0.03, -0.25, 0.25), dt); if (etat !== 'pose') { if (l < 0) pAL = g.rotation.x; else pAR = g.rotation.x; } return (l < 0 ? o.mL : o.mR).setFromEuler(e.set(-0.05 - c * 0.03 + r, 0, 0)); };
      const libre = etat !== 'pose'; for (const [l, g, c, s, vr, i] of [[-1, aL, o.cL, o.sL, o.vL, 0], [1, aR, o.cR, o.sR, o.vR, 1]]) { const m = poignet(l, g, c, i), sens = saisi ? s : l * (libre ? humain(l, g, s) : s), k = ouvre(l, g); S.plie(i, borne(c, 0.03, saisi ? 2.5 : 2.2), 1, m, sens + k, peaux[i] = proche(sens * suivi + k * mix(0.4, 1, capt) + vr, peaux[i])); if (ami?.natif) o.bras[i] = { tour: sens + k, peau: peaux[i], main: m, coude: borne(c, 0.03, 2.5) }; } if (ami?.natif) ami.natif.pose(dt, direct, { body, buste, bassin, membres, o }, avant.neuf); S.plie(2, o.gL, -1, o.pL); S.plie(3, o.gR, -1, o.pR);
      if (!avant.neuf) { const m0 = meche[0].va(borne((av - avant.vit.z) / pas * 0.006 + av * 0.028 + body.rotation.x * 0.3 - head.rotation.x * 0.4, -0.45, 0.45), dt), m1 = meche[1].va(borne(-(lat - avant.vit.x) / pas * 0.004 + ry * 0.04 - head.rotation.z * 0.5, -0.4, 0.4), dt), m2 = meche[2].va(borne(-(ay * 0.0025) + (body.position.y - rebond) / pas * -0.05, -0.12, 0.12), dt); S.autour(OS.CHEVEUX, 0, 0.12, -0.05, q.setFromEuler(e.set(m0, 0, m1)), 1, 1 + m2, 1); }
      rebond = body.position.y; avant.vit.set(lat, 0, av); visage(dt); S.suit(); avant.neuf = false;
    } };
  }
