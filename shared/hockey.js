// Palets givrés : tous les réglages, utilisés par le serveur et par l'affichage. Distances en unités du jeu, durées en secondes.
export const HOCKEY = {
  BUTS: 3, // le premier à 3 gagne
  DUREE: 75, OR: 20, // temps de jeu, puis but en or, cages vides, en cas d'égalité
  ENGAGEMENT: 1.1, FETE: 2.6, FIN: 5.2, // avant la mise en jeu, après un but, remise de la coupe
  COIN: 3.2, // rayon des coins de la patinoire
  CAGE: { X: 2.3, L: [1.45, 1.7, 2], P: 1.15 }, // distance entre la ligne de but et la bande, demi-largeur selon la glace, profondeur
  JOUEUR: { V: 7.4, PALET: 0.9, ARME: 0.55, GLISSE: 4.2, R: 0.42 }, // vitesse, ralentissement palet au pied puis tir armé, adhérence à la glace
  PALET: { R: 0.2, FREIN: 0.42, REBOND: 0.72, PRISE: 0.95, DEVANT: 0.85 },
  TIR: { MIN: 13, MAX: 23, ARMER: 0.65, VISEE: 0.85 }, // vitesse d'un tir bref, d'un tir armé à fond ; temps pour armer ; angle d'aide à la visée
  PERCE: 0.12, CONTRE: 0.36, // un tir passe d'abord les crosses toutes proches, puis ne s'attrape que de très près
  VOL: { R: 0.36, ATTENTE: 1 }, // crosse adverse posée sur le palet ; répit après l'avoir pris
  PASSE: 14, REPRISE: 0.4, // une passe reçue juste après l'appui part aussitôt au but
  CHARGE: { V: 14, T: 0.26, RECHARGE: 2.2, KO: 0.85, REPIT: 1.2 },
  GARDIEN: { AVANCE: 0.55, L: 0.5, V: 2.3, RETARD: 0.16, FATIGUE: 0.35 }, // demi-largeur couverte, vitesse ; il ralentit peu à peu
};
// Demi-longueur et demi-largeur de la glace, selon le nombre de joueurs.
export const PATINOIRES = [[9.6, 5.7], [11.2, 6.5], [13, 7.4]];
export const patinoire = (n) => (n <= 2 ? 0 : n <= 4 ? 1 : 2);
