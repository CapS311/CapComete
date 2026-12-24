// Saut de page : mesures utilisées à la fois par le serveur et l'affichage. x va vers la droite, y vers le haut.
// H : hauteur visible ; TAILLE : hauteur d'un personnage ; SAUT, RESSORT, TETE : élan d'un rebond simple, sur un trombone, sur une tête ; GRAVITE ; VITESSE : course de côté ; BORD : au-delà du bord de la page, on passe de l'autre côté.
// VIE : secondes avant qu'une plateforme se dissipe selon le nombre de joueurs différents qui ont sauté dessus (1, 2, 3, 4 et plus) ; DECHIRE : la même durée pour le papier déchiré ; GLISSE : vitesse d'un post-it décollé ; SUIVI : part de l'écran à partir de laquelle le meneur fait monter la page.
export const PAGE = { H: 17, TAILLE: 1.8, SAUT: 14.6, RESSORT: 19, TETE: 17.5, GRAVITE: 26, VITESSE: 8.6, BORD: 0.8, VIE: [2.8, 1.5, 0.85, 0.5], DECHIRE: 0.1, GLISSE: 3.4, SUIVI: 0.71, EPAIS: 0.42 };
export const SORTES = { SIMPLE: 0, TROMBONE: 1, POSTIT: 2, DECHIRE: 3, REGLE: 4 };
export const demiPage = (n) => (n < 4 ? 7.5 : n < 6 ? 9 : 11); // demi-largeur de la page selon le nombre de joueurs
// Montée automatique de l'écran (unités par seconde) : douce au début, trop rapide pour tout le monde à la fin.
export const montee = (t) => (t < 2 ? 0 : 0.75 + 3.6 * (Math.min(70, t - 2) / 70) ** 1.35);
// Écart de côté le plus court entre deux points, bords reliés.
export const ecartPage = (d, X) => { const L = 2 * (X + PAGE.BORD); return d - L * Math.round(d / L); };
