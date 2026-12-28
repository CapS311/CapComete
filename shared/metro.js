// Métro, boulot, solo ! : mesures communes au serveur et à l'affichage, et le juge qui compte les points.
// Le rythme se juge sur l'écran du joueur, à l'instant où il entend la musique ; le serveur refait le même calcul avec cet instant : une connexion lente ne coûte aucun point.
import { MORCEAUX } from './morceaux/index.js';

// ARRIVEE : ouverture, depuis le tunnel ; TIRAGE : roulette qui choisit la chanson, dont TOURNE secondes à tourner ; CHOIX : temps pour choisir son instrument ; AVANT : secondes entre le choix et le début du morceau ; FIN : tableau des scores ; QUEUE : temps laissé aux derniers appuis.
// PARFAIT, BIEN, MOYEN : écart accepté, en secondes ; DESCENTE : temps qu'une note met à descendre, au début puis à la fin du morceau ; TOTAL : points d'un sans-faute, quel que soit l'instrument ; PALIERS : combo à partir duquel chaque note compte double, triple, quadruple.
// RETARD, AVANCE : décalage accepté entre l'instant annoncé par un écran et l'horloge du serveur ; PLACES : musiciens par instrument.
export const METRO = { ARRIVEE: 5.2, TIRAGE: 6, TOURNE: 4.2, CHOIX: 9, AVANT: 3.4, FIN: 7, QUEUE: 0.7, PARFAIT: 0.045, BIEN: 0.085, MOYEN: 0.125, DESCENTE: [1.45, 0.78], TOTAL: 20000, PALIERS: [10, 20, 35], RETARD: 0.65, AVANCE: 0.25, PLACES: 2 };
export const INSTRUMENTS = [
  { id: 'guitare', nom: 'Guitare' }, { id: 'batterie', nom: 'Batterie' }, { id: 'basse', nom: 'Contrebasse' }, { id: 'chant', nom: 'Mégaphone' },
];
export const VOIES = 3, VOIE = { 3: 0, 2: 1, 1: 2 }; // direction appuyée (voir Mini.touche) → voie : gauche, bas, droite
export const PARFAIT = 1, BIEN = 2, MOYEN = 3, RATE = 4, FAUSSE = 5, POIDS = [0, 100, 60, 25, 0];
// Les notes tombent de plus en plus vite ; la musique, elle, garde sa vitesse.
export const descente = (T, duree) => { const k = Math.max(0, Math.min(1, T / (duree * 0.88))), [a, b] = METRO.DESCENTE; return a + (b - a) * k; };
export const multiple = (combo) => 1 + METRO.PALIERS.filter((n) => combo >= n).length;
export const partition = (m, i) => { const l = MORCEAUX[m].notes[INSTRUMENTS[i].id], out = []; for (let k = 0; k < l.length; k += 2) out.push({ t: l[k] / 1000, v: l[k + 1] }); return out; };

export class Juge {
  constructor(notes) {
    this.notes = notes; this.etat = new Uint8Array(notes.length); this.i = 0; this.combo = this.max = this.brut = this.appuis = this.fausses = 0; this.n = [0, 0, 0, 0, 0]; this.dernier = null; // n : nombre de notes par jugement ; dernier : { v : voie, j : jugement, i : note }
    this.parfait = 0; for (let c = 1; c <= notes.length; c++) this.parfait += POIDS[PARFAIT] * multiple(c);
  }
  get score() { return Math.round(METRO.TOTAL * this.brut / Math.max(1, this.parfait)); }
  // Part de réussite, de 0 à 100 : une note parfaite compte entière.
  get precision() { const vues = this.n[1] + this.n[2] + this.n[3] + this.n[4]; return vues ? Math.round((this.n[1] * 100 + this.n[2] * 70 + this.n[3] * 35) / vues) : 100; }
  juger(i, j) { this.etat[i] = j; this.n[j]++; if (j === RATE) this.combo = 0; else { this.combo++; this.max = Math.max(this.max, this.combo); this.brut += POIDS[j] * multiple(this.combo); } this.dernier = { v: this.notes[i].v, j, i }; }
  // Les notes passées sans appui sont ratées. Rend leur nombre.
  avance(t) { let rates = 0; while (this.i < this.notes.length && (this.etat[this.i] || this.notes[this.i].t < t - METRO.MOYEN)) { if (!this.etat[this.i]) { this.juger(this.i, RATE); rates++; } this.i++; } return rates; }
  // Appui sur une voie à l'instant q du morceau. Rend le jugement ; FAUSSE : aucune note à cet endroit, le combo retombe.
  frappe(v, q) {
    this.avance(q); this.appuis++; let mieux = -1, d = METRO.MOYEN + 1e-6;
    for (let i = this.i; i < this.notes.length && this.notes[i].t <= q + METRO.MOYEN; i++) { const e = Math.abs(this.notes[i].t - q); if (!this.etat[i] && this.notes[i].v === v && e < d) { mieux = i; d = e; } }
    if (mieux < 0) { this.fausses++; this.combo = 0; this.dernier = { v, j: FAUSSE, i: -1 }; return FAUSSE; }
    const j = d <= METRO.PARFAIT ? PARFAIT : d <= METRO.BIEN ? BIEN : MOYEN; this.juger(mieux, j); return j;
  }
  // Un écran qui arrive en cours de morceau reprend les comptes du serveur ; les notes déjà passées ne comptent plus pour lui.
  reprend(t, brut, combo, max, n) { for (let i = 0; i < this.notes.length && this.notes[i].t < t; i++) this.etat[i] ||= RATE; Object.assign(this, { brut, combo, max, n: [0, ...n] }); }
}
export { MORCEAUX };
