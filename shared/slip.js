// Ça va partir en slip : mesures communes au serveur et à l'affichage.
// Chacun est assis dans un slip géant tendu entre deux poteaux, dos à la caméra. On vole vers le fond de la cour (z négatif).
// ARRIVEE : ouverture ; FIN : petite scène de victoire ; VISE : secondes pour viser et tendre ; PRET : attente quand tout le monde a lâché ; BILAN : pause pour lire les points ;
// TEND : secondes pour tendre à fond ; CRAQUE : secondes tenues à fond avant que l'élastique craque ; MOU : tension de celui qui n'a rien fait ;
// ANGLE : visée maximale ; TOURNE : vitesse de visée ; GRAVITE, MONTE, FILE : le vol (au repos, puis ajouté à pleine tension) ; DIRIGE : ce qu'on peut corriger en l'air ;
// TOILE : secondes de parachute ; PLANE : vitesse de chute sous le slip gonflé ; CHOC : distance d'une collision ; MUR : façade du fond ; BORD : façades des côtés.
export const SLIP = { ARRIVEE: 3.4, FIN: 3.2, VISE: 7, PRET: 0.7, BILAN: 2.4, MANCHES: 3, TEND: 1.7, CRAQUE: 0.6, MOU: 0.1, ANGLE: 0.62, TOURNE: 0.75, GRAVITE: 13, MONTE: [8, 5.5], FILE: [5, 11.5], DIRIGE: 4.5, DIRIGE_TOILE: 9, TOILE: 1.6, PLANE: 2.3, FREIN: 0.9, CHOC: 1.15, MUR: -26, BORD: 14, H: 1.1, Z: 9 };
// Cibles, dans l'ordre des numéros. haut : hauteur où l'on y tombe ; r : rayon ; pour le drap, on s'y emballe en le traversant : large et haut.
export const CIBLES = [
  { nom: 'Panier', points: 1, haut: 0.95, r: 1.15 },
  { nom: 'Drap', points: 2, large: 1.75, bas: 0.25, haut: 2.8 },
  { nom: 'Bain moussant', points: 3, haut: 1.0, r: 1.35 },
  { nom: 'Culotte en or', points: 5, haut: 1.55, r: 1.05 },
];
export const PANIER = 0, DRAP = 1, BAIN = 2, OR = 3;
// Lance-slips, en ligne face à la cour : [x, z].
export const places = (n) => { const e = Math.min(3, 19 / Math.max(1, n - 1)); return Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * e, SLIP.Z]); };
export const depart = (k) => [SLIP.MONTE[0] + SLIP.MONTE[1] * k, SLIP.FILE[0] + SLIP.FILE[1] * k]; // vitesse vers le haut, vitesse vers l'avant
// Distance parcourue, sans rien corriger, jusqu'à la hauteur h.
export function portee(k, h = 0) { const [vy, vh] = depart(k); return vh * (vy + Math.sqrt(vy * vy + 2 * SLIP.GRAVITE * (SLIP.H - h))) / SLIP.GRAVITE; }
export function tension(d, h = 0) { let a = 0, b = 1; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (portee(m, h) < d) a = m; else b = m; } return (a + b) / 2; }
