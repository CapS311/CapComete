// Contenu partagé entre le serveur et l'affichage. Les règles chiffrées sont dans rules.js.
export const COLORS = ['#ff5a5f', '#2f8fff', '#35c46a', '#ffc62e', '#a76bff', '#ff8a2b', '#22c7c9', '#ff7fc4'];

// price : prix en boutique, null si l'objet n'est jamais vendu.
export const ITEMS = {
  cle: { name: 'Clé rouillée', icon: '⚿', price: 3, passive: true, desc: 'Ouvre une porte quand tu arrives devant.' },
  ressort: { name: 'Ressort', icon: '↟', price: 3, desc: 'Ajoute 5 au résultat du dé.' },
  boudeur: { name: 'Dé baisé', icon: '⚀', price: 3, desc: 'Donne-le à un adversaire : son prochain dé ne fera que de 1 à 3.' },
  double: { name: 'Double dé', icon: '⚁', price: 5, desc: 'Lance deux dés. Un double rapporte 10 pièces.' },
  triple: { name: 'Triple dé', icon: '⚂', price: 10, desc: 'Lance trois dés.' },
  malin: { name: 'Dé malin', icon: '◎', price: 12, desc: 'Choisis ton résultat, de 1 à 10.' },
  vortex: { name: 'Vortex', icon: '@', price: 7, desc: 'Échange ta place avec un adversaire tiré au hasard.' },
  souffle: { name: 'Souffle-étoile', icon: '≋', price: 7, desc: 'Envoie l’étoile tomber ailleurs.' },
  catapulte: { name: 'Catapulte dorée', icon: '➶', price: 25, desc: 'T’amène à l’étoile, qu’il faut encore payer.' },
  grappin: { name: 'Grappin', icon: '⚓', price: 20, desc: 'Vole un objet à l’adversaire de ton choix.' },
  mystere: { name: 'Carte mystère', icon: '?', price: 40, desc: 'Fait surgir un bloc caché : des pièces ou une étoile.' },
  appeau: { name: 'Appeau à pie', icon: '♪', price: null, desc: 'Appelle la Pie : elle vole jusqu’à 20 pièces (gratuit) ou une étoile (50 pièces). La victime martèle son bouton pour se défendre.' },
  gant: { name: 'Gant de défi', icon: '✊', price: null, desc: 'Défie l’adversaire de ton choix en duel.' },
  tourbillon: { name: 'Vortex visé', icon: '⊛', price: null, desc: 'Échange ta place avec l’adversaire de ton choix.' },
  jumelle: { name: 'Étoile x2', icon: '🎟', price: null, passive: true, desc: 'Ticket gagnant : devant l’étoile, permet d’en prendre deux au lieu d’une.' },
};

export const CHANCE_ITEMS = ['ressort', 'double', 'triple', 'malin', 'boudeur', 'vortex', 'souffle', 'gant'];
export const SPACE_ITEMS = ['ressort', 'boudeur', 'double', 'triple', 'malin', 'cle', 'vortex', 'tourbillon', 'appeau', 'jumelle'];

// Stocks des boutiques : [première moitié de la partie, seconde moitié]. « prix » : exceptions locales.
export const SHOPS = {
  plage: { name: 'Échoppe du lagon', stock: [['ressort', 'boudeur', 'double', 'vortex', 'malin'], ['ressort', 'boudeur', 'double', 'vortex', 'malin', 'catapulte']] },
  forge: { name: 'Échoppe de la forge', stock: [['cle', 'boudeur', 'double', 'vortex', 'triple', 'malin'], ['cle', 'double', 'vortex', 'souffle', 'triple', 'catapulte']] },
  igloo: { name: 'Échoppe de l’igloo', stock: [['cle', 'boudeur', 'double', 'vortex', 'triple', 'malin'], ['cle', 'catapulte', 'double', 'vortex', 'triple', 'malin']] },
  secrete: { name: 'Échoppe secrète', prix: { souffle: 6 }, stock: [['ressort', 'souffle', 'grappin'], ['ressort', 'souffle', 'grappin', 'mystere']] },
  brume: { name: 'Échoppe de la brume', stock: [['cle', 'ressort', 'boudeur', 'double', 'souffle'], ['cle', 'double', 'triple', 'vortex', 'souffle', 'malin']] },
  konbini: { name: 'Konbini de nuit', stock: [['cle', 'ressort', 'boudeur', 'double', 'vortex', 'malin'], ['cle', 'double', 'triple', 'vortex', 'malin', 'catapulte']] },
  village: { name: 'Épicerie de Roquettes', stock: [['ressort', 'boudeur', 'double', 'vortex', 'malin'], ['double', 'triple', 'vortex', 'malin', 'catapulte']] },
  fete: { name: 'Échoppe des lampions', stock: [['cle', 'ressort', 'boudeur', 'double', 'souffle'], ['cle', 'double', 'triple', 'vortex', 'souffle', 'malin']] },
};

// Cases où l'on s'arrête : couleur, symbole et résumé (aide en jeu).
// Place du départ : on y apparaît, on ne s'y arrête jamais.
export const DEPART = { color: '#fff1c9', glyph: '⚑', name: 'Départ', desc: 'Tout le monde commence ici, puis passe sous l’arche.' };
export const SPACES = {
  B: { color: '#7fb8ff', glyph: '', name: 'Bleue', desc: '+3 pièces, +6 dans les 5 derniers tours.' },
  R: { color: '#ff8e9b', glyph: '', name: 'Rouge', desc: '−3 pièces, −6 dans les 5 derniers tours.' },
  E: { color: '#7ddfb9', glyph: '!', name: 'Événement', desc: 'Déclenche l’événement du plateau.' },
  C: { color: '#c4e67c', glyph: '☘', name: 'Chance', desc: 'Roulette favorable : pièces, objet, clé ou étoile à moitié prix. Un sac d’objets pour la moitié basse du classement.' },
  I: { color: '#ffc07a', glyph: '?', name: 'Objet', desc: 'Un petit jeu en solo pour gagner un objet : la roue, la pince ou les tonneaux. Petit Tonnerre ou doigt d’honneur : rien. Sans effet au dernier tour.' },
  V: { color: '#ffa3d1', glyph: 'VS', name: 'VS', desc: '+3 pièces, puis tout le monde mise et joue : 70, 20 et 10 % de la cagnotte. La case devient ensuite bleue.' },
  X: { color: '#c9a0f5', glyph: '⇄', name: 'Coup du sort', desc: 'Trois blocs : deux désignent des joueurs, celui du milieu l’échange de pièces ou d’étoiles.' },
  K: { color: '#ffe07f', glyph: '¤', name: 'Banque', desc: 'La dépasser coûte 3 pièces (5 à la fin). S’y arrêter : tout le dépôt est à toi.' },
  G: { color: '#857acb', glyph: '🖕', name: 'DTC', desc: 'Roulette de mauvais événements.' },
};
// Lieux placés à côté d'une case : ils agissent au passage.
export const PLACES = {
  S: { color: '#ffd23f', glyph: '$', name: 'Boutique', desc: 'Un seul achat par visite. Fermée au dernier tour.' },
  F: { color: '#ffd23f', glyph: '$', name: 'Échoppe secrète', desc: 'Vend des objets introuvables ailleurs.' },
  O: { color: '#e8edf7', glyph: '♪', name: 'La Pie', desc: 'Vole jusqu’à 20 pièces à un adversaire (gratuit) ou une étoile (50 pièces). Contre un vol de pièces, il martèle son bouton : plus sa jauge monte, moins il perd.' },
  T: { color: '#5fd38d', glyph: '↻', name: 'Garde-phare', desc: '10 pièces pour un tour complet du plateau.' },
  W: { color: '#2b2140', glyph: 'ϟ', name: 'Le Baron', desc: 'Te vend de force un cadeau inutile, de 11 à 20 pièces.' },
  P: { color: '#7fdcff', glyph: '≈', name: 'Puits aux vœux', desc: '5 pièces le jet. À chaque vœu raté, la chance de voir jaillir une étoile augmente pour tout le monde.', lieu: true },
  H: { color: '#ffd23f', glyph: '★', name: 'Télescope', desc: 'L’astronome décroche une étoile pour 30 pièces, puis 5 de plus à chaque étoile vendue.', lieu: true },
  M: { color: '#ffe2ae', glyph: '✣', name: 'Moulin à pièces', desc: 'Son sac grossit de 3 pièces à chaque tour. Le premier qui passe prend tout.', lieu: true },
  N: { color: '#7fdcff', glyph: '➤', name: 'La barque', desc: '5 pièces pour traverser jusqu’au Bois aux lucioles.', lieu: true },
};

// Touches montrées au joueur, au clavier comme à la manette : action (premier bouton), coup (deuxième bouton), qte (directions affichées), ou touches : [[genre, texte], …] pour tout écrire soi-même (genres : interface/commun.js). Jamais de nom de touche dans desc.
// Ce qu'on peut jouer sur une case Objet : la roue, ou un mini-jeu en solo de format « objet ».
export const JEUX_OBJET = ['roue', 'pince', 'tonneaux']; // 'caddie' retiré le temps de trouver pourquoi il fige le Mac
// format : tous (chacun pour soi), seul (un contre tous), equipes, duel ou objet (case Objet, en solo). coins : mini-jeu à pièces.
export const MINIS = {
  bousculade: { name: 'Dégage, c’est ma place !', format: 'tous', desc: 'Charge les autres pour les pousser dans le vide. Quitte vite les anneaux qui rougissent : ils vont s’écrouler. Le dernier debout gagne.', action: 'Charger' },
  dalles: { name: 'Qui a pété le sol ?', format: 'tous', desc: 'Chaque dalle s’écroule après ton passage. Saute par-dessus les trous : elles cassent de plus en plus vite, et au bout de 25 secondes plus rien ne repousse. Le dernier debout gagne.', action: 'Sauter' },
  pluie: { name: 'Aboule le fric', format: 'tous', coins: true, desc: 'Ramasse les pièces, et les sacs qui en valent 5. Quitte les cercles rouges : une bombe te fait perdre 3 pièces. Un coup de poing étourdit un adversaire 2 secondes. Averse d’or à la fin ! Tu gardes ton butin.', action: 'Sauter', coup: 'Frapper' },
  rayon: { name: 'Saute ou t’es cuit', format: 'tous', desc: 'Saute par-dessus les rayons orange. Reste au sol sous le rayon violet. Ils accélèrent sans arrêt et changent de sens sans prévenir ! Un coup de poing étourdit un adversaire. Le dernier debout gagne.', action: 'Sauter', coup: 'Frapper' },
  couleur: { name: 'Daltoniens s’abstenir', format: 'tous', desc: 'Cours sur une dalle de la couleur du panneau : toutes les autres tombent ! Ça va de plus en plus vite, et le panneau peut changer d’avis. Un coup de poing étourdit un adversaire. Le dernier debout gagne.', action: 'Sauter', coup: 'Frapper' },
  peinture: { name: 'Tu peins comme un pied', format: 'equipes', desc: 'Deux équipes, une toile. Tu peins partout où tu passes, et un saut fait une grosse tache. La peinture adverse te ralentit. Ramasse le rouleau géant et les bombes de peinture. La couleur la plus étendue gagne.', action: 'Sauter', coup: 'Frapper' },
  page: { name: 'Monte ou crève', format: 'tous', desc: 'Le saut est automatique : va seulement à gauche ou à droite pour grimper. Plus on est nombreux à sauter sur une plateforme, plus vite elle disparaît. Saute sur une tête pour te propulser. L’écran monte sans arrêt : si tu sors par le bas, tu perds.', action: 'Gauche et droite' },
  boule: { name: 'J’ai les boules', format: 'tous', desc: 'Une boule géante dévale la pente, et tout le monde court à la même vitesse. Esquive ou saute les obstacles, sauf les grandes têtes de pierre, trop hautes. Frappe un voisin pour le pousser. Chaque choc te rapproche de la boule ! Le dernier debout gagne.', action: 'Sauter', coup: 'Frapper' },
  prout: { name: 'Prout de Paris', format: 'tous', qte: true, desc: 'Sur le toit de la tour Eiffel, appuie sur la touche affichée, le plus vite possible : 4 touches, un burger. Une erreur te fait hoqueter. Ensuite, chacun lâche son prout sur Paris. Le plus gros gagne.', action: 'Croquer' },
  vent: { name: 'Crache-test', format: 'tous', desc: 'Allongé sur la plage, choisis une direction, maintiens pour doser, relâche pour cracher. Le vent emporte tout : lis la rose des vents et vise à côté ! Tête et maillot : 5 points, ventre : 2, bras et pieds : 1. Sur toi-même : −1. Le meilleur score au bout du temps gagne.', action: 'Maintenir puis relâcher' },
  extincteur: { name: 'Ça va pschitter', format: 'tous', desc: 'Martèle pour secouer ton extincteur. Ensuite, chacun son tour, il explose et t’envoie valser le long de l’avenue. Appuie juste quand tu touches la route pour rebondir sans perdre de vitesse, et dirige-toi en l’air. Un dernier souffle te relance, une seule fois. Celui qui va le plus loin gagne.', action: 'Secouer, puis rebondir', coup: 'Dernier souffle' },
  volee: { name: 'Poulpe fiction', format: 'tous', desc: 'Faites la queue ! Chacun son tour, tu reprends de volée le ballon du pélican, puis tu retournes au bout de la file. Rien à viser : appuie pile quand le ballon arrive devant ton pied. Pile à l’heure : lucarne, 3 points. Presque : but, 2 points. Limite : poteau rentrant, 1 point. Sinon, il part à l’autre bout du stade ! Un seul essai par ballon, le pélican tire de plus en plus vite, et ton dernier ballon compte double.', action: 'Frapper au bon moment' },
  bain: { name: 'Ça va mousser', format: 'tous', desc: 'Traverse la baignoire géante : rebondis sur les bouées, passe entre les gants, tiens sur les rouleaux, saute les brosses à dents et grimpe la pente savonneuse. Si tu tombes à l’eau, tu repars du dernier point de passage. Le premier arrivé gagne.', action: 'Sauter', coup: 'Pousser' },
  hockey: { name: 'Palet des glaces', format: 'equipes', desc: 'Hockey en équipe. Avec le palet : maintiens pour armer ton tir, relâche pour tirer, ou fais une passe. Sans le palet : charge le porteur pour le lui faire perdre, ou demande la passe. Le premier à 3 buts gagne ; à égalité au bout du temps, but en or sans gardiens.', action: 'Tirer (maintenir) ou charger', coup: 'Passer ou demander la passe' },
  pipi: { name: 'La Joconde pipi', format: 'tous', desc: 'Tu as beaucoup trop bu ! Recopie le dessin dans la neige : dirige ton jet le long de la ligne bleue, et relâche pour changer d’endroit sans rien gâcher. Ton pourcentage monte quand tu suis la ligne et descend dès que tu es à côté. Plus ta vessie se vide, plus ça tremble. Le meilleur pourcentage gagne.', action: 'Maintenir pour faire pipi' },
  cache: { name: 'Ferme-la, on se cache !', format: 'seul', desc: 'Seul : ton rideau reste fermé pendant que les autres se cachent, puis tu as 3 chances pour trouver tout le monde. Une cachette remue ? C’est quelqu’un… ou le vent. Équipe : choisis une des 5 cachettes, à plusieurs si tu veux. Un seul oublié, et vous gagnez.', action: 'Choisir une cachette', touches: [['choisir', 'choisir une cachette'], ['action', 'valider']] },
  chat: { name: 'Pas touche à mon caillou', format: 'seul', desc: 'Seul : garde l’étoile ! Fonce pour renverser les autres, souffle pour les repousser. Équipe : attrapez le gardien pour faire tomber ses étoiles. Un plongeon va plus loin, mais raté, tu restes par terre. Gare aux planètes ! S’il reste une étoile à la fin, le gardien gagne.', action: 'Foncer ou plonger', coup: 'Souffle de l’étoile' },
  lucioles: { name: 'T’es pas une lumière', format: 'equipes', desc: 'Attrape des lucioles, à la main ou au filet, et rapporte-les à ta lanterne. Cinq d’un coup : 2 en cadeau, et la reine vaut 3. L’équipe qui en a le plus gagne. Fonce sur un rival pour qu’il lâche tout, et esquive les grenouilles !', action: 'Foncer', coup: 'Coup de filet' },
  foudre: { name: 'T’es pas au courant ?', format: 'tous', desc: 'Lève ta canne dès que l’éclair jaune frappe l’antenne : le plus rapide marque 5 points. Banane, éclair au chocolat, éclair rose, flash sans éclair… ce sont des pièges ! Un faux départ coûte un point et te fait manquer l’éclair. Le dernier éclair, en or, compte double. Le plus de points gagne.', action: 'Lever sa canne' },
  slip: { name: 'Ça va partir en slip', format: 'tous', desc: 'Assis dans ton slip géant, vise à gauche ou à droite, maintiens pour tendre, relâche quand c’est bon : tout le monde s’envole en même temps ! Tendu trop longtemps, l’élastique craque. En l’air, dirige-toi, et appuie une fois pour gonfler ton slip en parachute. Percuter quelqu’un : 1 point. La dernière manche compte double. Le plus de points gagne.', action: 'Tendre, puis parachute' },
  liane: { name: 'Lâche pas la liane !', format: 'tous', desc: 'Chacun son tour, un seul saut ! Balance-toi en poussant toujours dans le sens de la liane : à droite quand elle va à droite, à gauche quand elle revient. Une fois bien haut, garde le rythme : chaque aller réussi accélère la liane, sans limite, mais elle s’use plus vite et finit par craquer. Lâche en remontant vers la droite pour t’envoler jusque dans l’espace ! Vers l’arrière, tu perds des mètres. Le saut le plus long gagne.', action: 'Lâcher la liane', touches: [['choisir', 'se balancer'], ['action', 'lâcher la liane']] },
  moches: { name: 'Souriez, vous êtes moches !', format: 'tous', desc: 'Gâche les photos d’un mariage très chic ! Maintiens pour sortir la tête et faire une grimace qui grossit, relâche pour te cacher. Plus elle est énorme au moment du flash, plus tu marques. Attention aux faux flashs, et cache-toi quand le photographe baisse son appareil, sinon bouquet en pleine figure ! Tenue trop longtemps, ta grimace reste coincée. La dernière photo compte double. Le plus de points gagne.', action: 'Maintenir pour grimacer' },
  rot: { name: 'Rot de Janeiro', format: 'tous', desc: 'Au carnaval, fais s’envoler les chapeaux des danseurs avec tes rots ! Vise à gauche ou à droite, maintiens pour boire du soda, relâche pour roter : plus tu as bu, plus ça souffle loin. Un rot pile sur le gros coup de tambour compte double. Trop de soda, et tu as le hoquet. Les files du fond et les chapeaux en or rapportent plus. Tu peux aussi roter sur ton voisin ! Le plus de points gagne.', action: 'Boire, puis roter' },
  trone: { name: 'Game of Trône', format: 'tous', desc: 'Une seule toilette, à roulettes, et tout le monde a très envie ! Assieds-toi pour remplir ta jauge : tu la gardes même si on t’éjecte. Assis, choisis une direction et appuie pour avancer d’un prout, mais trois d’affilée et tu es à sec. Debout, lance ta ventouse et reste appuyé pour tirer le roi hors du trône. Attention aux murs ! La première jauge pleine, ou la plus remplie à la fin, gagne.', action: 'Prout, ou ventouse' },
  perruque: { name: 'Perruque-toi de là !', format: 'tous', desc: 'Grand concours de coiffure ! Le jury réclame une perruque : porte-la quand le flash part et tu prends 3 points. Appuie pour plonger devant toi et échanger ta perruque avec celle que tu attrapes. Une autre perruque vaut 1 point, un crâne chauve zéro. Méfie-toi, le jury change parfois d’avis au dernier moment ! Le plus de points après huit photos gagne.', action: 'Arracher une perruque' },
  ascenseur: { name: 'Ascenseur pour les gros gaz', format: 'tous', desc: 'Papy sort de table et l’ascenseur est bien trop petit ! Appuie pour souffler ses nuages verts sur les autres avec ton éventail. Un nuage qui te touche te fait puer, l’air propre te nettoie doucement. À chaque étage, le liftier vire la personne qui pue le plus. La dernière personne dans l’ascenseur gagne ; à deux, c’est la première à tenir trois étages.', action: 'Coup d’éventail' },
  fromage: { name: 'File-moi le fromage', format: 'tous', desc: 'Va tremper ton pain dans la raclette géante, puis recule pour étirer ton fil. Appuie pour l’aspirer : plus il est long, plus tu marques. Tire par petits coups, car un fil trop tendu casse et finit dans ta figure ! Fonce dans le fil fin d’un autre pour le casser, mais gare aux fils épais : tu restes collé dedans.', action: 'Aspirer le fil' },
  fiente: { name: 'Fiente alors !', format: 'tous', desc: 'Tous les pigeons sont sur le même fil, juste au-dessus du défilé ! Picore les miettes pour grossir, puis appuie pour tout lâcher : plus tu es gros, plus ça éclabousse. La mariée vaut 3 points et le maire 5, mais les parapluies protègent. Un gros lâcher fait fouetter le fil et sauter tes voisins. Trop plein, ça part tout seul !', action: 'Tout lâcher' },
  transat: { name: 'Transat en commun', format: 'tous', desc: 'Te voilà coincé dans ton transat, et il n’y a qu’un seul parasol sur la plage ! Maintiens le bouton pour l’ouvrir en grand, puis relâche : clac, il te fait bondir. Retombe sur quelqu’un pour le replier comme un sandwich et prendre sa place à l’ombre. Mais si tu maintiens trop longtemps, il se referme sur toi. La dernière personne pas cuite gagne !', action: 'Maintenir puis relâcher : bondir' },
  nez: { name: 'Ça me monte au nez', format: 'tous', desc: 'Te voilà crotte de nez, et le nez a un gros rhume ! Quand il fait « At… at… », attrape un poil, ou les pieds de quelqu’un qui en tient déjà un. Si on s’accroche à toi, martèle le bouton pour secouer : un poil trop chargé s’arrache avec toute la grappe. Et gare au doigt qui vient fouiller ! La dernière crotte accrochée gagne.', action: 'Attraper, puis marteler : secouer' },
  beton: { name: 'Laisse béton', format: 'seul', desc: 'Seul : tu tiens tous les chiens en laisse. Lisse le béton frais en marchant dessus, et maintiens pour ramener les chiens, mais pas trop longtemps. Équipe : couvrez la dalle d’empreintes avant qu’elle sèche. Maintiens pour planter tes pattes, et tirez tous du même côté pour le faire tomber dedans !', action: 'Tirer ou se planter (maintenir)' },
  livraison: { name: 'Livraison Express', format: 'equipes', equilibre: true, desc: 'Le porteur emmène ses colis jusqu’au camion. Plus il court, plus la pile part en arrière : freine ou recule pour la rattraper, ou maintiens le bouton pour la stabiliser. Appuie devant un obstacle pour sauter. L’ouvreur appuie sur les boutons des portes, rattrape les colis tombés et souffle sur l’équipe d’en face. Les rôles s’échangent à mi-temps ! L’équipe qui livre le plus de points gagne.', action: 'Stabiliser (maintenir), sauter ou appuyer', coup: 'Passer la pile' },
  panne: { name: 'L’ascenseur en panne', format: 'seul', desc: 'Seul : aux commandes de la grue, lâche des poids sur la cabine et coupe le câble le plus proche. Équipe : courez du côté qui remonte pour garder la cabine droite, et plongez pour esquiver les poids. S’il reste au moins une personne dans la cabine au bout de 45 secondes, l’équipe gagne !', action: 'Lâcher un poids ou plonger', coup: 'Couper un câble (grue)' },
  peluches: { name: 'La machine à pince', format: 'tous', desc: 'À cheval sur ta pince, place ton ombre sur une peluche et descends l’attraper, puis rapporte-la au-dessus de ta goulotte. Ours : 1 point, lapin : 3, étoile dorée : 5 ; une bombe attrapée explose et fait tout lâcher autour d’elle. Fonce dans une pince chargée pour lui faire lâcher prise !', action: 'Descendre la pince' },
  menteur: { name: 'Menteur !', format: 'tous', desc: 'Quatre coffres : trois pleins de pièces, un piégé. À chaque tour, le Maître voit la mèche et plante son panneau « ICI » avec gauche et droite, pour aider ou pour mentir. Les autres ont 5 secondes pour se placer sur le tapis d’un coffre et bousculer les voisins. Coffre plein : +2. Bombe : -2. Si personne ne saute, le Maître perd 2 points.', action: 'Bousculer, ou crier « ICI ! »' },
  carillon: { name: 'Carillon', format: 'tous', desc: 'Retiens l’ordre des cloches, puis refais-le avec les directions. La suite s’allonge et une erreur élimine.', action: 'Directions seulement' },
  crabes: { name: 'Marée de crabes', format: 'tous', coins: true, desc: 'Ramasse les pièces et saute par-dessus les crabes. Un pincement fait perdre un tiers de ton butin. Tu gardes le reste.', action: 'Sauter' },
  mouettes: { name: 'Vol de mouettes', format: 'tous', desc: 'Compte les mouettes, pas les cerfs-volants. Règle ton nombre avec gauche et droite, puis valide.', action: 'Valider' },
  canonnier: { name: 'Canon à cocos', format: 'seul', desc: 'Seul : glisse à gauche et à droite et tire des noix de coco. Équipe : esquive ou saute. Un seul survivant suffit.', action: 'Tirer ou sauter' },
  veilleur: { name: 'Le Veilleur', format: 'seul', desc: 'Seul : retourne-toi pour surprendre l’équipe. Équipe : avance vers la ligne jaune et fige-toi dès l’œil orange. La moitié doit passer.', action: 'Se retourner' },
  rameurs: { name: 'Tous en cadence', format: 'equipes', desc: 'Deux bateaux. Appuie quand l’anneau touche le tambour : plus l’équipage est juste, plus le bateau file.', action: 'Ramer' },
  ballon: { name: 'Ballon géant', format: 'equipes', desc: 'Deux équipes. Pousse le ballon dans le but adverse. Trois buts donnent la victoire ; à égalité, but en or.', action: 'Charger' },
  haies: { name: 'Haies au galop', format: 'duel', desc: 'Trois longueurs de piste. Tu cours tout seul : saute chaque haie au bon moment pour accélérer.', action: 'Sauter' },
  caddie: { name: 'Caddie qui rit', format: 'objet', desc: 'Dévale le parking et finis dans le rayon de l’objet que tu veux. La roue tordue tire toujours du même côté : un coup de pied la redresse un instant. Évite les mamies, les plots et les flaques. Petit Tonnerre : rien.', action: 'Coup de pied dans la roue' },
  tonneaux: { name: 'Le fût du hasard', format: 'objet', desc: 'Un poulpe cache cinq objets et un doigt d’honneur sous six tonneaux, puis mélange tout. Suis ton objet, place-toi devant son tonneau et choisis.', action: 'Choisir ce tonneau' },
  pince: { name: 'Pince à trésors', format: 'objet', desc: 'Lâche la pince au-dessus du coffre que tu veux. À côté ou sur Petit Tonnerre : rien.', action: 'Lâcher' },
  course: { name: 'Cours, y a du gâteau !', format: 'tous', desc: 'Martèle pour courir jusqu’au gâteau ! Haut et bas : changer de couloir. Évite le caramel, attrape les bonbons pétillants, et reste juste derrière un rival pour aller plus vite. À la fin, plonge sur le tapis rose : trop tôt, tu finis à plat ventre. Le premier gagne.', action: 'Courir (marteler)', coup: 'Plonger' },
};
export const MINI_TYPES = { tous: 'Chacun pour soi', seul: 'Un contre tous', equipes: 'Équipes', pieces: 'À pièces' };
export const FORMATS = { ...MINI_TYPES, duel: 'Duel', objet: 'Case Objet' };
export const miniType = (id) => (MINIS[id].coins ? 'pieces' : MINIS[id].format);
export const BARON_MINIS = ['rayon', 'dalles', 'couleur'];

export const ZONE_COLORS = [['Rouge', '#ff5a5f'], ['Bleu', '#2f8fff'], ['Vert', '#35c46a'], ['Jaune', '#ffc62e'], ['Violet', '#a76bff']];
export const TEAM_COLORS = ['#ff7a3d', '#2fb8d8'];
