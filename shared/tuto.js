// Le tuto de Brumebourg : les chapitres de la cinématique, dans l'ordre. Le serveur attend « d » secondes, l'écran joue les plans (public/js/tuto.js).
// texte : **mots** en évidence. Les chiffres viennent des règles, pour rester justes si elles changent.
// signe : lieu ou case affiché dans la pastille (PLACES, SPACES), ou « comete ». cases : légende affichée à droite.
import * as K from './rules.js';
import { PIE } from './pie.js';

const { COMET_PRICE: C } = K;
export const TUTO = [
  { id: 'accueil', d: 8.5, signe: 'comete', titre: 'Bienvenue à Brumebourg !', texte: 'Une île, **dix quartiers**, 107 cases et plein de chemins. Visite guidée : ce que tout fait, puis les bons chemins.' },
  { id: 'comete', d: 11, signe: 'comete', titre: 'Le but : les étoiles', texte: `Le plus d’**étoiles** à la fin gagne. Une étoile coûte **${C} pièces** : il suffit de **passer devant**. Achetée, elle retombe ailleurs.` },
  { id: 'bonnes', d: 14, signe: 'B', titre: 'Les cases sympas', texte: 'La case où tu **t’arrêtes** fait toujours quelque chose.', cases: [['B', `+${K.BLUE} pièces`], ['C', 'Roulette qui fait du bien'], ['I', 'Un objet à gagner'], ['V', 'Tout le monde mise et joue'], ['K', 'Arrête-toi : le dépôt est à toi']] },
  { id: 'mauvaises', d: 13, signe: 'R', titre: 'Les cases à surprises', texte: `La **banque** se sert aussi quand tu la dépasses : ${K.BANK_FEE} pièces.`, cases: [['R', `−${K.RED} pièces`], ['G', 'Mauvais coup du Baron'], ['X', 'Échange entre deux joueurs'], ['E', 'Change selon le quartier']] },
  { id: 'phare', d: 11.5, signe: 'T', titre: '1. Le phare', texte: `Tout le monde part de la **place du départ**, au bord de l’eau. Passe devant le phare après au moins **25 cases** de marche : le garde-phare te donne **${K.LAP_COINS} pièces**.` },
  { id: 'boutique', d: 9, signe: 'S', titre: 'Les deux boutiques', texte: `Elles s’ouvrent quand tu passes devant. **Un achat par visite**, **${K.MAX_ITEMS} objets** au plus dans le sac.` },
  { id: 'cimetiere', d: 10.5, signe: 'O', titre: '2. Le cimetière', texte: `La **Pie** vole **jusqu’à ${PIE.MAX} pièces**, ou une étoile pour ${K.PIE_COMET} pièces. Si elle t’attaque, **martèle** ! Le Baron attend juste après.` },
  { id: 'village', d: 11.5, signe: 'E', titre: '3. Le village', texte: 'La **cloche** fait changer l’étoile de place. Avec une **clé**, la ruelle mène à l’échoppe secrète.' },
  { id: 'bois', d: 11, signe: 'I', titre: '4. Le bois aux lucioles', texte: 'Un détour avec des **objets** et des cases Chance. Gare à l’**arbre fesses** : son prout géant te fait **reculer de 5 cases**, jusqu’au départ.' },
  { id: 'manoir', d: 9, signe: 'X', titre: '5. Le manoir', texte: 'Une étoile peut tomber dans la cour. Plus loin, le **Coup du sort** peut tout renverser.' },
  { id: 'etang', d: 11.5, signe: 'W', titre: '6. L’étang', texte: `Le pont relie toute la map. Côté est, le **Baron** fait payer de **${K.GIFT_PRICE[0]} à ${K.GIFT_PRICE[1]} pièces**. Le feu follet, lui, t’emporte ailleurs.` },
  { id: 'puits', d: 9.5, signe: 'P', titre: 'Le puits aux vœux', texte: `**${K.WELL_PRICE} pièces** le vœu. La première fois, 1 chance sur ${K.WELL_ODDS} d’avoir une étoile. **Chaque vœu raté** augmente la chance pour tous.` },
  { id: 'colline', d: 10.5, signe: 'H', titre: '7. La colline aux étoiles', texte: `L’astronome vend une étoile **${K.SCOPE_PRICE} pièces**, sans attendre qu’elle tombe. Le prix monte de ${K.SCOPE_STEP} à chaque vente.` },
  { id: 'moulin', d: 9.5, signe: 'M', titre: '8. Le moulin', texte: `Son sac grossit de **${K.MILL_GAIN} pièces par tour**. Le premier qui passe **prend tout**.` },
  { id: 'potager', d: 8.5, signe: 'C', titre: '9. Le potager', texte: 'Le chemin court entre l’étang et l’est de l’île. Une étoile peut y tomber.' },
  { id: 'quai', d: 15, signe: 'N', titre: '10. Le quai des brumes', texte: `La pêche rapporte de **${K.QUAY_COINS[0]} à ${K.QUAY_COINS[1]} pièces**. Pour **${K.BOAT_PRICE} pièces**, la **barque** te dépose au bois, de l’autre côté.` },
  { id: 'suivre', d: 10.5, signe: 'comete', titre: 'Quel chemin choisir ?', texte: `Avec **${C} pièces**, vise l’étoile : le haut de l’écran dit **à combien de cases** elle est. Aux croisements, **clique sur une flèche**. La **carte** montre toute l’île.` },
  { id: 'court', d: 11, signe: 'W', titre: 'Pressé : pont, puis potager', texte: `**12 cases au lieu de 23** pour rejoindre l’est. Garde de quoi payer le Baron, ou sors avant lui, au milieu du pont.` },
  { id: 'pauvre', d: 10, signe: 'M', titre: 'Fauché : moulin, puis quai', texte: 'Le **sac du moulin** d’abord, la **pêche** ensuite. Regarde le sac avant : si quelqu’un vient de le vider, passe tout droit.' },
  { id: 'riche', d: 10, signe: 'H', titre: 'Riche : la colline', texte: `Avec **${K.SCOPE_PRICE} pièces**, monte au télescope. En redescendant, tu passes **aussi au moulin**.` },
  { id: 'boucle', d: 10, signe: 'T', titre: 'Tranquille : le grand tour', texte: `**44 cases**, deux boutiques et **${K.LAP_COINS} pièces** à l’arrivée. Trop de raccourcis, et tu perds cette prime.` },
  { id: 'fin', d: 10.5, signe: 'comete', titre: 'À toi de jouer !', texte: `Un **mini-jeu** termine chaque tour. Les **${K.FINAL_TURNS} derniers tours**, les cases bleues et rouges comptent double. Bonne chance !` },
];
