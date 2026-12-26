// Dessins du Coup du sort : faces des blocs, pastilles et plaques. Tout est peint une fois, puis gardé.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { ACTIONS } from '/shared/sort.js';

const ENCRE = '#2b2170', CREME = '#fffaf0', N = 512, TAU = Math.PI * 2;
const FONDS = { pieces: ['#2fc7b4', '#5fe0cf'], gros: ['#ff7a2f', '#ffa257'], echangePieces: ['#2f8fff', '#69b1ff'], comete: ['#8a5cf0', '#ac86ff'], echangeCometes: ['#e8478f', '#ff7db4'], attente: ['#5b47b8', '#6f5bd0'] };
const image = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const police = (g, t) => { g.font = `400 ${t}px "Lilita One"`; g.textAlign = 'center'; g.textBaseline = 'middle'; };
export function texte(g, t, x, y, taille, fond = CREME, trait = taille * 0.2) { police(g, taille); g.lineJoin = 'round'; g.lineWidth = trait; g.strokeStyle = ENCRE; g.strokeText(t, x, y + taille * 0.05); g.strokeText(t, x, y); g.fillStyle = fond; g.fillText(t, x, y); }

function toile(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.peins = (...l) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); f(g, ...l); t.needsUpdate = true; }; return t; }
// Fond d'une face : aplat franc et rayons plus clairs.
function fond(g, [a, b]) { g.fillStyle = a; g.fillRect(0, 0, N, N); g.fillStyle = b; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(N / 2, N / 2); g.arc(N / 2, N / 2, N, (i / 12) * TAU, ((i + 0.5) / 12) * TAU); g.fill(); } }
const contour = (g, chemin, couleur, trait = 34) => { g.lineJoin = g.lineCap = 'round'; g.beginPath(); chemin(); g.lineWidth = trait; g.strokeStyle = ENCRE; g.stroke(); g.fillStyle = couleur; g.fill(); };
// Flèche large, de x0 à x1.
const fleche = (g, x0, x1, y, e, couleur) => { const s = Math.sign(x1 - x0), p = x1 - s * e * 1.75; contour(g, () => { g.moveTo(x0, y - e * 0.62); g.lineTo(p, y - e * 0.62); g.lineTo(p, y - e * 1.4); g.lineTo(x1, y); g.lineTo(p, y + e * 1.4); g.lineTo(p, y + e * 0.62); g.lineTo(x0, y + e * 0.62); g.closePath(); }, couleur); };
const pose = (g, im, x, y, t) => { if (!im) return; g.save(); g.shadowColor = 'rgba(35,20,90,.45)'; g.shadowBlur = 18; g.shadowOffsetY = 9; g.drawImage(im, x - t / 2, y - t / 2, t, t); g.restore(); };

export async function creerFaces(world) {
  const [piece, comete] = await Promise.all(['piece', 'comete'].map((n) => image(`/icones/${n}.webp`))), gardees = new Map();
  const garde = (cle, f) => { if (!gardees.has(cle)) { const t = toile(N, N, f); t.peins(); gardees.set(cle, envoie(t)); } return gardees.get(cle); };
  const portraits = new Map(), envoie = (t) => { world.renderer.initTexture(t); return t; }; // tout part à la carte graphique avant que ça défile : aucun à-coup ensuite
  return {
    piece, comete,
    attente: () => garde('attente', (g) => { fond(g, FONDS.attente); texte(g, '?', N / 2, N / 2, 330, '#ffd84a'); }),
    action: (k) => garde(k, (g) => {
      fond(g, FONDS[k]); const im = k === 'comete' || k === 'echangeCometes' ? comete : piece;
      if (k.startsWith('echange')) { fleche(g, 70, 446, 108, 50, CREME); fleche(g, 442, 66, 404, 50, '#ff3b4e'); pose(g, im, 172, 256, 170); pose(g, im, 340, 256, 170); return; }
      fleche(g, 66, 452, 380, 58, k === 'gros' ? '#ffd84a' : CREME); pose(g, im, k === 'comete' ? 256 : 158, 170, k === 'comete' ? 270 : 218); if (k !== 'comete') texte(g, String(ACTIONS[k].n), 338, 178, 196, '#ffd84a');
    }),
    // Portrait en grand ; peint dès que l'image est prête.
    joueur(p) {
      const cle = `${p.color}:${p.perso ?? ''}`; if (portraits.has(cle)) return portraits.get(cle); const c = COLORS[p.color], clair = `#${new THREE.Color(c).lerp(new THREE.Color('#fff'), 0.3).getHexString()}`;
      const t = toile(N, N, (g, im) => { fond(g, [c, clair]); g.beginPath(); g.arc(N / 2, N / 2, 206, 0, TAU); g.fillStyle = ENCRE; g.fill(); g.beginPath(); g.arc(N / 2, N / 2, 190, 0, TAU); g.fillStyle = CREME; g.fill(); if (im) { g.save(); g.beginPath(); g.arc(N / 2, N / 2, 190, 0, TAU); g.clip(); g.drawImage(im, 42, 48, 428, 428); g.restore(); } });
      t.peins(null); image(world.portrait(p.color, p.perso, 420)).then((im) => { t.peins(im); envoie(t); }); portraits.set(cle, t); return t;
    },
    // Côtés des blocs : les deux flèches de la case.
    cote: () => garde('cote', (g) => { fond(g, ['#7a5fd6', '#8d73e6']); fleche(g, 90, 430, 180, 52, CREME); fleche(g, 422, 82, 332, 52, '#ff3b4e'); }),
    // Étiquette sous un bloc : son rôle.
    role: (mot) => { if (!gardees.has(`r${mot}`)) { const t = toile(448, 136, (g) => { g.beginPath(); g.roundRect(4, 4, 440, 128, 60); g.fillStyle = ENCRE; g.fill(); g.beginPath(); g.roundRect(16, 16, 416, 104, 48); g.fillStyle = '#ffce3a'; g.fill(); texte(g, mot, 224, 68, 78, CREME); }); t.peins(); gardees.set(`r${mot}`, envoie(t)); } return gardees.get(`r${mot}`); },
    pastille: (etat) => { if (!gardees.has(`p${etat}`)) { const t = toile(160, 160, (g) => { const ok = etat === 'ok'; g.beginPath(); g.arc(80, 80, 74, 0, TAU); g.fillStyle = ENCRE; g.fill(); g.beginPath(); g.arc(80, 80, 61, 0, TAU); g.fillStyle = ok ? '#35c46a' : '#ffce3a'; g.fill(); if (ok) { g.lineJoin = g.lineCap = 'round'; for (const [l, c] of [[34, ENCRE], [18, CREME]]) { g.lineWidth = l; g.strokeStyle = c; g.beginPath(); g.moveTo(51, 82); g.lineTo(72, 103); g.lineTo(110, 60); g.stroke(); } } else texte(g, etat, 80, 80, 84, CREME); }); t.peins(); gardees.set(`p${etat}`, envoie(t)); } return gardees.get(`p${etat}`); },
    // Plaque d'un socle : pièces et étoiles du joueur.
    plaque: () => toile(384, 128, (g, pieces, cometes) => { g.beginPath(); g.roundRect(5, 5, 374, 118, 44); g.fillStyle = ENCRE; g.fill(); g.beginPath(); g.roundRect(15, 15, 354, 98, 36); g.fillStyle = CREME; g.fill(); if (piece) g.drawImage(piece, 26, 25, 78, 78); if (comete) g.drawImage(comete, 218, 21, 86, 86); police(g, 74); g.fillStyle = ENCRE; g.fillText(String(pieces), 155, 68); g.fillText(String(cometes), 333, 68); }),
  };
}
