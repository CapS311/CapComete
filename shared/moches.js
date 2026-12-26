// Souriez, vous êtes moches ! : mesures communes au serveur et à l'affichage.
// Chacun est caché derrière un objet du mariage, face à la caméra. Le photographe est sur le côté gauche ; les mariés posent au centre.
// ARRIVEE : ouverture ; FIN : album et victoire ; PHOTOS : nombre de photos ; BILAN : pause sur chaque photo ;
// GROSSIT : secondes pour une grimace énorme ; TIENT : secondes tenues à fond avant qu'elle reste coincée ; COINCE : durée du blocage ; SONNE : durée avec le bouquet en pleine figure ;
// CHARGE : sifflement du flash, le même pour un vrai et un faux ; RATE : pause après un faux flash ; DOUTE : le photographe hésite avant de baisser son appareil [première photo, dernière] ;
// REGARDE : il surveille ; GRACE : tolérance au début ; POINTS : grimace énorme, au moment du flash ; ATTENTE : temps calmes entre deux gestes.
export const MOCHES = { ARRIVEE: 3.4, FIN: 4.6, PHOTOS: 6, BILAN: 2.1, GROSSIT: 1.5, TIENT: 0.9, COINCE: 2, SONNE: 2.1, CHARGE: 0.55, RATE: 0.45, DOUTE: [0.5, 0.34], REGARDE: [0.9, 1.35], GRACE: 0.12, POINTS: 10, MOITIE: 0.5, ATTENTE: [0.7, 1.8], GRIMACES: 6 };
// Étapes de la partie, gestes du photographe, états d'un joueur.
export const POSE = 0, BILAN = 1, FIN = 2;
export const VISEUR = 0, CHARGE = 1, RATE = 2, DOUTE = 3, REGARDE = 4;
export const CACHE = 0, SORTI = 1, COINCE = 2, SONNE = 3;
// Cachettes : [x, z, hauteur]. Quatre devant, de part et d'autre des mariés ; à partir de cinq joueurs, les autres sont derrière, sur l'estrade, comme sur une photo de groupe.
export const ESTRADE = 1.9;
export const cachettes = (n) => { const d = Math.min(4, n), f = n - d, g = Math.ceil(d / 2); return [...Array.from({ length: d }, (_, i) => [i < g ? -1.95 * (g - i) : 1.95 * (i - g + 1), i === 0 && g > 1 || i === 3 ? -1.2 : -1.6, 0]), ...Array.from({ length: f }, (_, i) => [(i - (f - 1) / 2) * 2.05, -4, ESTRADE])]; };
