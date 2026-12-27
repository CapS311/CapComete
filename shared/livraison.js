// Livraison Express : mesures communes au serveur et à l'affichage.
// Une usine vue en maquette : x de gauche (chargement) à droite (camion), z vers la caméra. Chaque équipe a sa moitié, en miroir : le couloir du porteur contre le muret central, la passerelle de l'ouvreur à l'extérieur.
// Les distances en z ci-dessous se comptent depuis le muret : COTE[équipe] donne le signe.
// ARRIVEE : ouverture ; DUREE : temps de jeu ; MI : échange des rôles ; GEL : arrêt pendant l'échange ; OR : durée maximale de la mort subite ; FIN : petite scène de victoire ;
// LONG : bouts de l'arène ; COULOIR : bords du couloir ; PONT : début et fin du pont, et son bord ; PASSERELLE : bords ; TAPIS : début et fin des tapis, vitesse, secondes entre deux changements, séparation des deux files ;
// PORTES, OUVERTE : durée d'ouverture ; BOUTONS : porte 1, porte 2, sabotage ; ROULEAU : place, course, tours par seconde avant et après l'échange ; PISTON : place, course, coups par seconde ;
// PORTEUR et OUVREUR : vitesse et nervosité ; POSE : vitesse en tenant la pile ; TURBO : gain et durée après une pile parfaite ; ANGLE : inclinaison qui fait tomber un colis ; ELAN : effet d'un départ, d'un arrêt ou d'un demi-tour sur la pile ; TRAINE : à pleine vitesse, la pile traîne derrière le porteur, il faut freiner ou reculer pour la rattraper ; BASCULE : vitesse à laquelle une pile trop penchée tombe ; SOL : temps pour ramasser ;
// PASSE : distance et attente ; RECHARGE : attente du sabotage ; VENT : durée d'une bourrasque ; CAISSE : vitesse d'une caisse ; DORE : secondes entre deux colis dorés, et leurs places sur le muret ; TUBE : retour au départ.
export const LIVRAISON = { ARRIVEE: 3.4, DUREE: 60, MI: 30, GEL: 1.7, OR: 25, FIN: 4.2, LONG: [-11.9, 11.6], COULOIR: [0.95, 3.2], PONT: [4.2, 7.4, 2.35], PASSERELLE: [3.8, 5.5], TAPIS: [-9, -3.7, 1.5, 8, 2.1], PORTES: [-2.5, 1.7], OUVERTE: 3.2, BOUTONS: [[-4.3, 4.7], [-0.2, 4.7], [5.8, 4.7]],
  ROULEAU: [-0.4, 1.05, 3.1, 0.3, 0.42], PISTON: [3.1, 1.9, 0.42], PORTEUR: [3.7, 4.2], POSE: 2.2, OUVREUR: [6.4, 11], TURBO: [1.4, 3], ANGLE: 0.66, ELAN: 0.12, TRAINE: 0.13, BASCULE: 1.6, SOL: 3, PASSE: [3, 1.5], RECHARGE: 5, VENT: 1.3, CAISSE: 2.6, DORE: 15, PLACES: [-6.3, -0.4, 5], DEPOT: 9.8, DEPART: -10.9, TUBE: 1, MAX: 5 };
export const COTE = [1, -1]; // équipe 0 (orange) devant, équipe 1 (bleue) derrière
export const VERT = 0, DORE = 1, ROUGE = 2, POINTS = [1, 3, 2];
const K = LIVRAISON, lisse = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// Bord extérieur du couloir du porteur : il se resserre sur le pont.
export const bord = (x) => K.COULOIR[1] - (K.COULOIR[1] - K.PONT[2]) * lisse(K.PONT[0] - 0.9, K.PONT[0], x) * (1 - lisse(K.PONT[1], K.PONT[1] + 0.9, x));
// Sens d'une file de tapis (0 : contre le muret, 1 : côté passerelle) : 1 vers le camion, -1 vers le départ.
export const sens = (t, file) => ((Math.floor(t / K.TAPIS[3]) + file) % 2 ? -1 : 1);
export const surTapis = (x) => x > K.TAPIS[0] && x < K.TAPIS[1];
export const rouleau = (h) => (K.ROULEAU[1] + K.ROULEAU[2]) / 2 - Math.cos(h * Math.PI * 2) * (K.ROULEAU[2] - K.ROULEAU[1]) / 2;
// Sortie du piston, 0 à 1 : il jaillit d'un coup puis rentre lentement.
export const piston = (h) => { const u = (h * K.PISTON[2] / K.ROULEAU[3]) % 1; return u < 0.45 ? 0 : u < 0.55 ? (u - 0.45) / 0.1 : u < 0.68 ? 1 : 1 - (u - 0.68) / 0.32; };
