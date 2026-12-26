// La Pie chapardeuse : elle arrache la bourse d'un joueur, qui martèle un bouton pour la garder. Réglages communs au serveur et à l'affichage.
// ARRIVEE : secondes avant de pouvoir se défendre ; DUREE : temps pour marteler ; MAX : pièces prises à une victime qui ne fait rien.
// GAIN : part de jauge par appui ; FUITE : part perdue par seconde. Pour la remplir : environ 10 appuis par seconde du début à la fin.
// CADENCE : appuis comptés par seconde, au plus ; AVANCE : appuis arrivés d'un coup et comptés quand même ; GRACE : délai pour les derniers appuis d'un écran lointain.
// PAS : secondes entre deux nouvelles de la jauge ; ROBOTS : appuis par seconde, selon le niveau.
// PERTE : quand la victime perd ses pièces, après la fin du duel ; REMISE : quand le voleur les reçoit ; VOL et RATE : durée de la fin, pièces volées ou non.
import { attente } from './gains.js';
export const PIE = { ARRIVEE: 3.4, DUREE: 5, MAX: 20, GAIN: 1 / 34, FUITE: 0.1, CADENCE: 14, AVANCE: 6, GRACE: 0.25, PAS: 0.1, ROBOTS: [[4, 6], [5.5, 8], [7, 9.5]], PERTE: 0.35, REMISE: 2.7, VOL: 4.4, RATE: 3.2 };
// Fin d'un vol réussi, en secondes : le temps que toutes les pièces tombent sur le voleur.
export const finVol = (n) => Math.max(PIE.VOL, PIE.REMISE + attente(n));
// Pièces volées à une victime qui en a « pieces », selon la jauge de 0 à 1.
export const butin = (jauge, pieces) => Math.round(Math.min(PIE.MAX, pieces) * (1 - Math.min(1, Math.max(0, jauge))));
