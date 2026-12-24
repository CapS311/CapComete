// Durée des scènes animées, en secondes. Le serveur attend, l'écran joue la scène (public/js/regie.js) : les deux lisent ces valeurs.
export const SCENES = {
  tour: 3.4, // on passe au joueur suivant
  achat: 4.8, // une comète est gagnée
  vol: 6, // la comète change de place
  chute: 5.4, // première comète de la partie
  annonce: 5, // du plateau au mini-jeu
  objet: 3.2, // pareil, en plus court, pour une case Objet
  entree: 3.2, // arrivée des joueurs, avant 3, 2, 1
  fin: 4, // « Terminé ! » puis les gagnants
  finCourte: 2.4, // seulement les gagnants : le mini-jeu a déjà sa propre scène de fin
  rideau: 0.65, // retour au plateau
};
// Mini-jeux qui ont déjà leur propre scène d'arrivée et de fin.
export const sceneMaison = (id, def) => !!def?.prelude || id === 'bain';
