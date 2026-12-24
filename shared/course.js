// Sprint final : mesures utilisées à la fois par le serveur et l'affichage.
// x va vers l'arrivée, z vers la caméra. Un couloir par joueur (quatre au moins), numérotés du fond vers l'avant.
// L : ligne d'arrivée ; PAS : largeur d'un couloir ; ELAN : vitesse gagnée par appui à l'arrêt, VMAX : vitesse où un appui n'apporte plus rien ; FREIN : ralentissement naturel ; CADENCE : secondes au moins entre deux appuis ;
// COLLE : frein en plus dans le caramel ; PETILLE et DUREE_P : élan d'un bonbon et sa durée ; ASPIRE : bonus d'élan juste derrière quelqu'un, entre A0 et A1 mètres ;
// RETARD et AIDE : petit coup de pouce aux derniers, par mètre de retard sur la tête, et son maximum ;
// CHANGE : secondes pour changer de couloir ; FINALE : mètres de la dernière ligne droite, SPRINT : bonus d'élan qu'elle donne ;
// PLONGEON : vitesse, durée de l'envol, frein de la glissade, durée totale par terre ; ZONE : mètres du tapis rose, où plonger est toujours bon ;
// RESTE : secondes laissées après le premier arrivé ; MAX : durée la plus longue ; FIN : scène de victoire ; ARRIVEE : ouverture.
export const COURSE = { L: 110, PAS: 1.6, ELAN: 2.4, VMAX: 14, FREIN: 1.3, CADENCE: 0.07, COLLE: 2, PETILLE: 2.4, DUREE_P: 0.8, RETARD: 0.02, AIDE: 0.24, ASPIRE: 1.14, A0: 0.8, A1: 5, CHANGE: 0.2, FINALE: 24, SPRINT: 1.2,
  PLONGEON: { V: 17, VOL: 0.3, FREIN: 7, SOL: 1.7 }, ZONE: 6, RESTE: 8, MAX: 45, FIN: 4.6, ARRIVEE: 4.6 };
export const couloirs = (n) => Math.max(4, n);
export const zDe = (i, n) => (i - (couloirs(n) - 1) / 2) * COURSE.PAS;
// Tirage reproductible : la même graine donne la même piste au serveur et à l'écran.
const hasard = (g) => () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Objets posés sur la piste : { x, c : couloir, k : 0 caramel, 1 bonbon }. Il reste toujours au moins un couloir sans caramel par rangée.
export function piste(graine, n) {
  const r = hasard(graine), N = couloirs(n), l = [];
  for (let x = 13; x < COURSE.L - COURSE.FINALE - 2; x += 7.5 + r() * 2) {
    const ordre = Array.from({ length: N }, (_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ordre[i], ordre[j]] = [ordre[j], ordre[i]]; }
    const colle = Math.max(1, Math.round(N * (0.28 + r() * 0.2 + x / 900))), doux = Math.max(1, Math.round(N * 0.22));
    ordre.slice(0, colle).forEach((c) => l.push({ x: x + (r() - 0.5) * 2, c, k: 0 })); ordre.slice(colle, colle + doux).forEach((c) => l.push({ x: x + (r() - 0.5) * 3, c, k: 1 }));
  }
  return l;
}
export const FLAQUE = 1.35; // demi-longueur d'une flaque de caramel
