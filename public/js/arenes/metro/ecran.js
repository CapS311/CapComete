// Affichage de Métro, boulot, solo ! : choix de l'instrument, partitions des joueurs de cet écran, pastilles des autres, titres et tableau final.
import { COLORS } from '/shared/content.js';
import { BIEN, FAUSSE, INSTRUMENTS, METRO as K, descente, MOYEN, PARFAIT, RATE, VOIES, multiple } from '/shared/metro.js';

const CSS = `
#metro { position: fixed; inset: 0; overflow: hidden; pointer-events: none; font-family: "Lilita One", sans-serif; color: #fff8e6; text-align: center; }
#metro canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
#metro .titre { position: absolute; left: 0; right: 0; top: 15vh; font-size: clamp(32px, 5.4vw, 86px); line-height: 1; -webkit-text-stroke: 14px #47206b; paint-order: stroke fill; } #metro .titre small { display: block; font-size: .42em; margin-top: 10px; -webkit-text-stroke-width: 9px; color: #ffe07a; }
#metro.seul .titre { right: 63%; font-size: clamp(24px, 3.4vw, 56px); -webkit-text-stroke-width: 10px; } /* à côté des notes */
#metro .instruments { position: absolute; left: 50%; bottom: 7vh; transform: translateX(-50%); width: min(1080px, 92vw); transition: opacity .25s; } #metro .instruments h3 { margin: 0 0 1.6vh; font-weight: 400; font-size: clamp(22px, 3vw, 46px); -webkit-text-stroke: 9px #47206b; paint-order: stroke fill; }
#metro .teles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.4vw; }
#metro .tele { position: relative; padding: .8vw .8vw .5vw; border-radius: 22px; background: #2a2c3c; box-shadow: 0 6px 0 #14151f, inset 0 2px 0 #4a4d66; transition: transform .2s cubic-bezier(.3, 1.7, .5, 1); } #metro .tele::before, #metro .tele::after { content: ""; position: absolute; top: -18px; left: 50%; width: 4px; height: 22px; border-radius: 4px; background: #2a2c3c; transform-origin: bottom; transform: rotate(-28deg); } #metro .tele::after { transform: rotate(28deg); }
#metro .tele .verre { display: grid; place-items: center; height: clamp(84px, 15vh, 160px); border-radius: 16px; background: radial-gradient(#8b90a8, #5c6078); } #metro .tele svg { height: 78%; fill: #fffaf0; } #metro .tele b { display: block; margin-top: .4vh; font-weight: 400; font-size: clamp(14px, 1.5vw, 24px); } #metro .tele.vise { transform: scale(1.07); } #metro .tele.vise .verre { background: radial-gradient(#4aa8ff, #1b5fd9); }
#metro .tetes { height: clamp(30px, 3.3vw, 54px); align-items: center; display: flex; justify-content: center; gap: 4px; } #metro .tetes img { width: clamp(26px, 2.9vw, 46px); aspect-ratio: 1; border-radius: 50%; object-fit: cover; border: 3px solid var(--c); background: color-mix(in srgb, var(--c) 30%, white); } #metro .tetes img.pret { box-shadow: 0 0 0 4px #7be04e; } #metro .tetes img.moi { transform: scale(1.22); }
#metro .autres { position: absolute; right: 1.6vw; top: 2.6vh; display: flex; flex-direction: column; gap: .8vh; align-items: flex-end; transition: opacity .3s; }
#metro .autres.milieu { left: 30%; right: 30%; flex-flow: row wrap; justify-content: center; }
#metro .autre { --c: #fff; display: flex; align-items: center; gap: 8px; box-sizing: border-box; height: 5.6vh; max-height: 50px; padding: 0 14px 0 4px; border-radius: 99px; border: 3px solid var(--c); background: rgba(30, 20, 52, .78); } #metro .autre img { height: 88%; aspect-ratio: 1; object-fit: cover; border-radius: 50%; background: color-mix(in srgb, var(--c) 30%, white); } #metro .autre svg { height: 62%; fill: #fff; } #metro .autre b { font-weight: 400; font-size: clamp(15px, 1.7vw, 26px); min-width: 3.1em; text-align: right; } #metro .autre i { font-style: normal; font-size: clamp(12px, 1.2vw, 18px); color: #7fe3ff; min-width: 2.4em; } #metro .autre.mene b::before { content: "★ "; color: #ffd23f; }
#metro .tableau { position: absolute; left: 50%; bottom: 6vh; transform: translateX(-50%); padding: 1.6vh 1.6vw; border-radius: 26px; background: rgba(28, 18, 50, .9); box-shadow: 0 8px 0 rgba(12, 6, 26, .5); } #metro table { border-collapse: collapse; font-size: clamp(12px, min(1.5vw, 2.6vh), 24px); } #metro th { font-weight: 400; text-align: right; padding: .3vh 1vw; color: #ffe07a; white-space: nowrap; } #metro td { padding: .3vh 1vw; min-width: 4.2vw; } #metro td.premier { background: rgba(255, 210, 63, .2); } #metro tr.points td { font-size: 1.35em; } #metro td img { width: clamp(34px, 3.8vw, 60px); aspect-ratio: 1; object-fit: cover; border-radius: 50%; border: 3px solid var(--c); background: color-mix(in srgb, var(--c) 30%, white); display: block; margin: 0 auto; } #metro td small { display: block; margin-top: 2px; font-size: .72em; color: #d9c9ff; }
#metro .cache { opacity: 0; } #metro .pop { animation: metro-pop .35s cubic-bezier(.3, 1.9, .5, 1); } @keyframes metro-pop { from { transform: scale(1.5); opacity: 0; } }
@media (min-width: 1000px) { #metro.essai .titre { left: 0; right: 38%; } #metro.essai .instruments { left: 30.5%; width: 56vw; } #metro.essai .tele { border-radius: 16px; } } #metro.essai .autres { opacity: 0; }
`;
const ICONES = [ // guitare, batterie, contrebasse, mégaphone
  'M20.300 2.200l1.500 1.500-1.600 1.700.3.900-6.300 6.300c.9 1.500.7 3-.4 4-.7.700-1.300.800-1.600 1.700-.3 1-.6 1.700-1.400 2.400-1.900 1.700-4.900 1.300-6.700-.5s-2.200-4.800-.5-6.700c.7-.8 1.400-1.100 2.400-1.400.9-.3 1-.9 1.700-1.600 1-1.100 2.500-1.300 4-.4l6.300-6.300.9.300zM8.200 13.200a2.100 2.100 0 1 0 0 4.200a2.100 2.100 0 1 0 0-4.200z',
  'M2 5.200l7-1.500.3 1-3 .7V11h1.200a6 6 0 0 1 9 0h1.200V5.400l-3-.7.3-1 7 1.500-.2 1-2.600-.5V11H22v5h-3.400a6.600 6.600 0 0 1-1.200 3l1.400 2.300-1.300.8-1.300-2.100a6.600 6.600 0 0 1-8.400 0l-1.300 2.100-1.300-.8L6.600 19a6.600 6.600 0 0 1-1.200-3H2v-5h2.700V5.700L2.200 6.200zM12 11.200a4 4 0 1 0 0 8a4 4 0 1 0 0-8z',
  'M11 1h2l.3 1.500-.5 1V9c2 .2 3.300 1.300 3.300 2.900 0 1-.6 1.400-.6 2.100 0 .9 1.900 1.700 1.900 4.200 0 2.900-2.300 4.300-4.900 4.300v1.300h-1v-1.300c-2.600 0-4.900-1.400-4.900-4.300 0-2.500 1.900-3.300 1.900-4.200 0-.7-.6-1.100-.6-2.100C7.900 10.300 9.200 9.200 11.200 9V3.500l-.5-1zM9.300 13.500c.8 1 .8 2.300 0 3.300l.6.4c1.100-1.300 1.100-2.900 0-4.100zm5.400 0l-.6-.4c-1.100 1.200-1.100 2.800 0 4.100l.6-.4c-.8-1-.8-2.300 0-3.300z',
  'M3 9.500h3.500L17 4v16L6.500 14.500H6L7.300 20H4.800L3.400 14.500H3a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1zM18.500 9.200a3 3 0 0 1 0 5.600zM20 5.500l1.300-1.200a11 11 0 0 1 0 15.400L20 18.500a9.300 9.300 0 0 0 0-13z',
];
const icone = (i) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${ICONES[i]}"/></svg>`;
const TEINTES = ['#ff5fa2', '#ffc928', '#2fd0ff'], TOUR = [-Math.PI / 2, Math.PI, Math.PI / 2], MOTS = { [PARFAIT]: ['Parfait !', '#7dffb0'], [BIEN]: ['Bien', '#8fe3ff'], [MOYEN]: ['Moyen', '#ffd98a'], [RATE]: ['Raté', '#ff8a8a'], [FAUSSE]: ['Oups', '#ff8a8a'] }; // TOUR : sens de chaque flèche, dessinée vers le haut
const borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export function ecran() {
  document.getElementById('metro')?.remove(); if (!document.getElementById('metro-style')) { const s = document.createElement('style'); s.id = 'metro-style'; s.textContent = CSS; document.head.append(s); }
  const div = (c, ...k) => { const d = document.createElement('div'); d.className = c; d.append(...k); return d; };
  const toile = document.createElement('canvas'), g = toile.getContext('2d'), titre = div('titre'), teles = div('teles'), choix = div('instruments cache'), autres = div('autres cache'), tableau = div('tableau'), base = div('', toile, autres, choix, tableau, titre); tableau.hidden = true; base.id = 'metro'; document.getElementById('tags').after(base);
  const h3 = document.createElement('h3'); choix.append(h3, teles);
  const postes = INSTRUMENTS.map(({ nom }, i) => { const v = div('verre'), b = document.createElement('b'), t = div('tetes'), e = div('tele', v, b, t); v.innerHTML = icone(i); b.textContent = nom; teles.append(e); return { e, t }; });
  let dernier = '', reste = 0, essai = false, cleChoix = '', cleAutres = '', cleTable = ''; const cases = new Map(), tete = (world, pid) => { const p = world.people.get(pid), i = document.createElement('img'); i.src = world.portrait(p.color, p.perso); i.alt = ''; i.style.setProperty('--c', COLORS[p.color]); return i; };

  // ---------- Partition ---------- les notes descendent et se jouent sur les trois cases du bas
  const fleche = (c, x, y, s, a) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -s * 0.52); c.lineTo(s * 0.5, s * 0.04); c.lineTo(s * 0.2, s * 0.04); c.lineTo(s * 0.2, s * 0.48); c.lineTo(-s * 0.2, s * 0.48); c.lineTo(-s * 0.2, s * 0.04); c.lineTo(-s * 0.5, s * 0.04); c.closePath(); c.restore(); };
  const boite = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const etoile = (c, x, y, r, a) => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = r * (i % 2 ? 0.48 : 1), b = a + i * Math.PI / 5 - Math.PI / 2; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(b) * q, y + Math.sin(b) * q); } c.closePath(); };
  const pierre = new Map(); // chaque note est dessinée une fois, puis recopiée
  const galet = (v, s) => { const n = `${v}/${Math.round(s)}`; if (!pierre.has(n)) { if (pierre.size > 24) pierre.clear(); const o = document.createElement('canvas'), k = Math.ceil(s * 1.5); o.width = o.height = k; const c = o.getContext('2d'), m = k / 2, r = s / 2; c.fillStyle = 'rgba(20,10,40,.45)'; boite(c, m - r, m - r + s * 0.1, s, s, s * 0.3); c.fill(); const d = c.createLinearGradient(0, m - r, 0, m + r); d.addColorStop(0, '#ffffff'); d.addColorStop(0.22, TEINTES[v]); d.addColorStop(1, TEINTES[v]); c.fillStyle = d; boite(c, m - r, m - r, s, s, s * 0.3); c.fill(); c.lineWidth = s * 0.075; c.strokeStyle = '#fff'; c.stroke(); fleche(c, m, m, s * 0.66, TOUR[v]); c.fillStyle = '#fff'; c.strokeStyle = 'rgba(40,16,70,.75)'; c.lineWidth = s * 0.11; c.lineJoin = 'round'; c.stroke(); c.fill(); pierre.set(n, o); } return pierre.get(n); };
  // l : un par joueur de cet écran, { juge, couleur, score, combo, flash: [par voie, secondes et jugement], mot, secoue, bond } ; T : instant du morceau
  function partitions(l, T, battement, duree) {
    base.classList.toggle('seul', l.length === 1 && T !== null && !essai);
    const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; if (toile.width !== Math.round(W * dpr) || toile.height !== Math.round(H * dpr)) { toile.width = Math.round(W * dpr); toile.height = Math.round(H * dpr); } g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); if (!l.length || T === null) return;
    const large = essai && W >= 1000 ? W * 0.6 : W, n = l.length, w = Math.min(H * 0.42, large * (n > 2 ? 0.215 : n > 1 ? 0.27 : 0.32), 360), bord = Math.max(14, large * 0.02), haut = essai ? H * 0.09 : 0;
    const chute = descente(T, duree);
    l.forEach((p, i) => {
      const gauche = Math.ceil(n / 2), seul = n === 1 && !essai, x0 = seul ? (W - w) / 2 : essai ? bord + i * (w + bord * 0.6) : i < gauche ? bord + i * (w + bord * 0.6) : W - bord - (n - i) * w - (n - i - 1) * bord * 0.6, pas = w / VOIES, s = Math.min(pas * 0.74, H * 0.105), yB = H * 0.74, x = x0 + Math.sin(p.secoue * 60) * p.secoue * 26, c = p.couleur, mult = multiple(p.combo);
      const f = g.createLinearGradient(0, haut, 0, H); f.addColorStop(0, 'rgba(26,14,58,.12)'); f.addColorStop(0.3, `rgba(26,14,58,${seul ? 0.5 : 0.62})`); f.addColorStop(1, `rgba(26,14,58,${seul ? 0.78 : 0.86})`); g.fillStyle = f; boite(g, x, haut - 30, w, H - haut + 60, 24); g.fill(); g.lineWidth = mult > 1 ? 5 : 3; g.strokeStyle = c; g.globalAlpha = 0.55 + 0.45 * (mult > 1 ? battement : 0); g.stroke(); g.globalAlpha = 1;
      for (let v = 0; v < VOIES; v++) {
        const cx = x + pas * (v + 0.5), [t, j] = p.flash[v], app = borne(1 - t / 0.13); g.strokeStyle = TEINTES[v]; g.globalAlpha = 0.35 + app * 0.5; g.lineWidth = 3 + app * 5; g.beginPath(); g.moveTo(cx, haut); g.lineTo(cx, yB - s * 0.6); g.stroke(); g.globalAlpha = 1;
        const e = s * (1.1 - app * 0.12); g.fillStyle = '#1b4fc9'; boite(g, cx - e / 2, yB - e / 2, e, e, e * 0.26); g.fill(); g.fillStyle = TEINTES[v]; g.globalAlpha = 0.25 + app * 0.6; g.fill(); g.globalAlpha = 1; g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); fleche(g, cx, yB, s * 0.68, TOUR[v]); g.fillStyle = app > 0 ? '#fff' : 'rgba(14,20,60,.85)'; g.fill();
        if (t < 0.32 && j && j <= MOYEN) { const k = t / 0.32, r = s * (0.75 + k * 0.85) * (j === PARFAIT ? 1.15 : j === BIEN ? 0.95 : 0.75); etoile(g, cx, yB, r, k * 0.5); g.globalAlpha = 1 - k; g.lineJoin = 'round'; g.lineWidth = s * 0.26 * (1 - k); g.strokeStyle = 'rgba(90,240,255,.55)'; g.stroke(); g.lineWidth = s * 0.11 * (1 - k * 0.5); g.strokeStyle = '#f2ffff'; g.stroke(); g.globalAlpha = 1; }
      }
      // Notes à venir ; une note ratée continue de descendre, pâlie.
      const q = p.juge?.notes ?? [], k0 = p.juge?.i ?? 0; let a = k0; while (a > 0 && q[a - 1].t > T - 0.45) a--;
      for (let k = a; k < q.length && q[k].t < T + chute; k++) { const e = p.juge.etat[k]; if (e && e !== RATE) continue; const u = (q[k].t - T) / chute, y = yB - u * (yB - haut + s), cx = x + pas * (q[k].v + 0.5), im = galet(q[k].v, s); g.globalAlpha = e === RATE ? 0.3 : borne((1 - u) * 5); g.drawImage(im, cx - im.width / 2, y - im.height / 2); g.globalAlpha = 1; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const ecrit = (mot, px, py, t, coul, tour = '#2a1050') => { g.font = `${t}px "Lilita One", sans-serif`; g.lineWidth = t * 0.24; g.strokeStyle = tour; g.strokeText(mot, px, py); g.fillStyle = coul; g.fillText(mot, px, py); };
      if (p.mot && p.mot.t < 0.55) { const [m, coul] = MOTS[p.mot.j], k = p.mot.t / 0.55; g.globalAlpha = borne((1 - k) * 3); ecrit(m, x + w / 2, yB - s * 1.15 - k * 18, w * 0.13 * (1 + 0.35 * borne(1 - p.mot.t / 0.09)), coul); g.globalAlpha = 1; }
      const y1 = yB + s * 0.6 + (H - yB - s * 0.6) * 0.3, y2 = yB + s * 0.6 + (H - yB - s * 0.6) * 0.72, t = Math.min(w * 0.13, H * 0.046); ecrit(`Combo ${p.combo}`, x + w * (mult > 1 ? 0.38 : 0.5), y1, t * (1 + 0.3 * p.bond), '#7fe3ff'); if (mult > 1) ecrit(`×${mult}`, x + w * 0.83, y1, t * 1.45 * (1 + 0.12 * battement), ['', '', '#ffe07a', '#ffa640', '#ff6fb0'][mult]); ecrit(p.score.toLocaleString('fr-FR'), x + w / 2, y2, t * 1.4, '#ffffff', c);
    });
  }

  return {
    partitions, fin() { base.remove(); },
    titre(texte = '', sous = '', duree = 1.5) { reste = duree; const c = texte + sous; if (c === dernier) return; dernier = c; titre.textContent = texte; if (sous) { const s = document.createElement('small'); s.textContent = sous; titre.append(s); } if (texte) { titre.classList.remove('pop'); void titre.offsetWidth; titre.classList.add('pop'); } },
    cote(oui) { if (oui !== essai) base.classList.toggle('essai', essai = oui); }, // l'entraînement laisse la droite au panneau
    // j : joueurs, tels que le serveur les envoie ; mien(pid) ; reste : secondes pour choisir
    choix(j, mien, world, reste) {
      choix.classList.toggle('cache', !j); if (!j) { cleChoix = ''; return; } const mot = `Choisis ton instrument ! ${Math.max(0, Math.ceil(reste))}`; if (h3.textContent !== mot) h3.textContent = mot;
      const cle = j.map((p) => `${p[0]}${p[1]}${p[2]}${world.people.get(p[0])?.color}`).join(); if (cle === cleChoix) return; cleChoix = cle;
      postes.forEach(({ e, t }, i) => { const l = j.filter((p) => p[1] === i); e.classList.toggle('vise', l.some((p) => mien(p[0]))); t.replaceChildren(...l.map((p) => { const im = tete(world, p[0]); im.className = `${p[2] ? 'pret ' : ''}${mien(p[0]) ? 'moi' : ''}`; return im; })); });
    },
    // l : [numéro, instrument, points, combo], du premier au dernier
    autres(l, world, milieu = false) {
      autres.classList.toggle('cache', !l); if (!l) return; autres.classList.toggle('milieu', milieu); const cle = l.map((p) => `${p[0]}/${p[1]}`).join(); if (cle !== cleAutres) { cleAutres = cle; autres.replaceChildren(...l.map(([pid, inst]) => { let k = cases.get(pid); if (!k || k.inst !== inst) { const e = div('autre', tete(world, pid)), b = document.createElement('b'), i = document.createElement('i'); e.insertAdjacentHTML('beforeend', icone(inst)); e.append(b, i); e.style.setProperty('--c', COLORS[world.people.get(pid).color]); cases.set(pid, k = { e, b, i, inst }); } return k.e; })); }
      l.forEach(([pid, , score, combo], i) => { const k = cases.get(pid), s = score.toLocaleString('fr-FR'), c = combo > 4 ? `×${multiple(combo)}` : ''; if (k.b.textContent !== s) k.b.textContent = s; if (k.i.textContent !== c) k.i.textContent = c; k.e.classList.toggle('mene', !i && score > 0); });
    },
    // l : { pid, inst, score, precision, max, n : [parfaites, bien, moyennes, ratées] }, du premier au dernier
    tableau(l, world) {
      tableau.hidden = !l; if (!l) { cleTable = ''; return; } const cle = l.map((p) => `${p.pid}${p.score}`).join(); if (cle === cleTable) return; cleTable = cle; const t = document.createElement('table'), top = l[0].score;
      const rang = (nom, f, c = '') => { const r = t.insertRow(), h = document.createElement('th'); r.className = c; h.textContent = nom; r.append(h); for (const p of l) { const d = r.insertCell(); if (p.score === top) d.className = 'premier'; const v = f(p); d.append(...(Array.isArray(v) ? v : [v])); } };
      rang('', (p) => { const s = document.createElement('small'); s.textContent = INSTRUMENTS[p.inst].nom; return [tete(world, p.pid), s]; }); rang('Points', (p) => p.score.toLocaleString('fr-FR'), 'points'); rang('Précision', (p) => `${p.precision} %`); rang('Meilleur combo', (p) => p.max); ['Parfait', 'Bien', 'Moyen', 'Raté'].forEach((nom, i) => rang(nom, (p) => p.n[i])); tableau.replaceChildren(t); tableau.classList.remove('pop');
    },
    passe(dt) { if (dernier && (reste -= dt) <= 0) this.titre(); },
  };
}
