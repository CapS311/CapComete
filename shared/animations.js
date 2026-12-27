// Durée des scènes animées, en secondes. Le serveur attend, l'écran joue la scène (public/js/regie.js) : les deux lisent ces valeurs.
export const SCENES = {
  envol: 3.75, // début de la partie : le salon s'envole (public/js/voyage.js), puis chaque écran charge la map
  voyage: 11.75, // ensuite, la navette arrive à Brumebourg
  tour: 3.4, // on passe au joueur suivant
  achat: 4.8, // une étoile est gagnée
  vol: 6, // l’étoile change de place
  chute: 5.4, // première étoile de la partie
  annonce: 5, // du plateau au mini-jeu
  tirage: 9.8, // pareil, avec le manège qui tire le mini-jeu du tour au sort
  objet: 3.2, // pareil, en plus court, pour une case Objet
  entree: 3.2, // arrivée des joueurs, avant 3, 2, 1
  fin: 4, // « Terminé ! » puis les gagnants
  finCourte: 2.4, // seulement les gagnants : le mini-jeu a déjà sa propre scène de fin
  rideau: 0.65, // retour au plateau
  puits: 5.4, // une pièce jetée dans le puits de Brumebourg
  telescope: 5.8, // la coupole s'ouvre et le télescope vise le ciel
  moulin: 2.6, // le sac du moulin est vidé
  barque: 8.4, // la traversée
  cloche: 4.2, // la cloche du village sonne
  rafale: 3.4, // coup de vent au moulin
  prout: 4.8, // l'arbre fesses du bois se lâche
  feufollet: 3.8, // le feu follet emporte un joueur
  peche: 4.6, // pêche au bout du quai
};
// Chargement de la map au lancement, en secondes : durée la plus courte, écran sans nouvelles que l'on n'attend plus, attente la plus longue.
export const CHARGE = { MIN: 2.6, SILENCE: 20, MAX: 120 };
// Dés, en secondes : chute d'un dé jusqu'à l'arrêt, écart entre deux dés, temps pour lire les chiffres, mise en ligne de l'addition, temps pour voir le total.
export const DES = { pose: 1.3, ecart: 0.8, lire: 0.5, aligner: 0.4, total: 1.25 };
export const dureeDes = (n, plus = 0) => DES.pose + DES.ecart * (n - 1) + (n > 1 || plus ? DES.lire * 2 + DES.aligner + 0.18 : 0) + DES.total;
// L'arbre fesses renvoie un joueur en arrière : secondes par point du trajet, puis le temps de se relever.
export const RECUL = { PAS: 0.36, POSE: 1.1 };
// Mini-jeux qui ont déjà leur propre scène d'arrivée et de fin.
export const sceneMaison = (id, def) => !!def?.prelude || id === 'bain';
