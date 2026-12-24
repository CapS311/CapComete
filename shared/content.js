// Contenu partagé entre le serveur et l'affichage. Les règles chiffrées sont dans rules.js.
export const COLORS = ['#ff5a5f', '#2f8fff', '#35c46a', '#ffc62e', '#a76bff', '#ff8a2b', '#22c7c9', '#ff7fc4'];

// price : prix en boutique, null si l'objet n'est jamais vendu.
export const ITEMS = {
  cle: { name: 'Clé rouillée', icon: '⚿', price: 3, passive: true, desc: 'Ouvre une porte quand tu arrives devant.' },
  ressort: { name: 'Ressort', icon: '↟', price: 3, desc: 'Ajoute 5 au résultat du dé.' },
  boudeur: { name: 'Dé boudeur', icon: '⚀', price: 3, desc: 'Un dé qui ne fait que de 1 à 3.' },
  double: { name: 'Double dé', icon: '⚁', price: 5, desc: 'Lance deux dés. Un double rapporte 10 pièces.' },
  triple: { name: 'Triple dé', icon: '⚂', price: 10, desc: 'Lance trois dés.' },
  malin: { name: 'Dé malin', icon: '◎', price: 12, desc: 'Choisis ton résultat, de 1 à 10.' },
  vortex: { name: 'Vortex', icon: '@', price: 7, desc: 'Échange ta place avec un adversaire tiré au hasard.' },
  souffle: { name: 'Souffle-comète', icon: '≋', price: 7, desc: 'Envoie la comète tomber ailleurs.' },
  catapulte: { name: 'Catapulte dorée', icon: '➶', price: 25, desc: 'T’amène à la comète, qu’il faut encore payer.' },
  grappin: { name: 'Grappin', icon: '⚓', price: 20, desc: 'Vole un objet à l’adversaire de ton choix.' },
  mystere: { name: 'Carte mystère', icon: '?', price: 40, desc: 'Fait surgir un bloc caché : des pièces ou une comète.' },
  appeau: { name: 'Appeau à pie', icon: '♪', price: null, desc: 'Appelle la Pie : elle vole des pièces (gratuit) ou une comète (50 pièces).' },
  gant: { name: 'Gant de défi', icon: '✊', price: null, desc: 'Défie l’adversaire de ton choix en duel.' },
  tourbillon: { name: 'Vortex visé', icon: '⊛', price: null, desc: 'Échange ta place avec l’adversaire de ton choix.' },
  jumelle: { name: 'Comète jumelle', icon: '⁂', price: null, passive: true, desc: 'Devant la comète, permet d’en prendre deux au lieu d’une.' },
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
  fete: { name: 'Échoppe des lampions', stock: [['cle', 'ressort', 'boudeur', 'double', 'souffle'], ['cle', 'double', 'triple', 'vortex', 'souffle', 'malin']] },
};

// Cases où l'on s'arrête : couleur, symbole et résumé (aide en jeu).
export const SPACES = {
  B: { color: '#2f7df0', glyph: '+', name: 'Bleue', desc: '+3 pièces, +6 dans les 5 derniers tours.' },
  R: { color: '#d8344a', glyph: '–', name: 'Rouge', desc: '−3 pièces, −6 dans les 5 derniers tours.' },
  E: { color: '#17a673', glyph: '!', name: 'Événement', desc: 'Déclenche l’événement du plateau.' },
  C: { color: '#8bc926', glyph: '♣', name: 'Chance', desc: 'Roulette favorable : pièces, objet, clé ou comète à moitié prix. Un sac d’objets pour la moitié basse du classement.' },
  I: { color: '#ff9f2e', glyph: '◆', name: 'Objet', desc: 'Arrête la roue ou lâche la pince au bon moment pour gagner un objet. Petit Tonnerre : rien. Sans effet au dernier tour.' },
  V: { color: '#e8542f', glyph: 'VS', name: 'VS', desc: '+3 pièces, puis tout le monde mise et joue : 70, 20 et 10 % de la cagnotte. La case devient ensuite bleue.' },
  X: { color: '#a23bd1', glyph: '⇄', name: 'Troc du destin', desc: 'Trois blocs : deux désignent des joueurs, celui du milieu l’échange de pièces ou de comètes.' },
  K: { color: '#c98a1b', glyph: '¤', name: 'Banque', desc: 'La dépasser coûte 3 pièces (5 à la fin). S’y arrêter : tout le dépôt est à toi.' },
  G: { color: '#2b2140', glyph: 'ϟ', name: 'Baron Tonnerre', desc: 'Roulette de mauvais événements.' },
};
// Lieux placés à côté d'une case : ils agissent au passage.
export const PLACES = {
  S: { color: '#ffd23f', glyph: '$', name: 'Boutique', desc: 'Un seul achat par visite. Fermée au dernier tour.' },
  F: { color: '#ffd23f', glyph: '$', name: 'Échoppe secrète', desc: 'Vend des objets introuvables ailleurs.' },
  O: { color: '#e8edf7', glyph: '♪', name: 'La Pie', desc: 'Vole des pièces à un adversaire (gratuit) ou une comète (50 pièces).' },
  T: { color: '#5fd38d', glyph: '↻', name: 'Garde-phare', desc: '10 pièces pour un tour complet du plateau.' },
  W: { color: '#2b2140', glyph: 'ϟ', name: 'Le Baron', desc: 'Te vend de force un cadeau inutile, de 11 à 20 pièces.' },
};

// format : tous (chacun pour soi), seul (un contre tous), equipes, duel ou objet (case Objet, en solo). coins : mini-jeu à pièces.
export const MINIS = {
  bousculade: { name: 'Bousculade', format: 'tous', desc: 'Charge les autres pour les pousser dans le vide. Quitte vite les anneaux qui rougissent : ils vont s’écrouler. Le dernier debout gagne.', action: 'Charger' },
  dalles: { name: 'Dalles fragiles', format: 'tous', desc: 'Chaque dalle s’écroule après ton passage. Saute par-dessus les trous : elles cassent de plus en plus vite, et au bout de 25 secondes plus rien ne repousse. Le dernier debout gagne.', action: 'Sauter' },
  pluie: { name: 'Averse de pièces', format: 'tous', coins: true, desc: 'Ramasse les pièces, et les sacs qui en valent 5. Quitte les cercles rouges : une bombe te fait perdre 3 pièces. Un coup de poing étourdit un adversaire 2 secondes. Averse d’or à la fin ! Tu gardes ton butin.', action: 'Sauter', coup: 'Frapper' },
  rayon: { name: 'Phare fou', format: 'tous', desc: 'Saute par-dessus les rayons orange. Reste au sol sous le rayon violet. Ils accélèrent sans arrêt et changent de sens sans prévenir ! Un coup de poing étourdit un adversaire. Le dernier debout gagne.', action: 'Sauter', coup: 'Frapper' },
  couleur: { name: 'Bonne couleur', format: 'tous', desc: 'Cours sur une dalle de la couleur du panneau : toutes les autres tombent ! Ça va de plus en plus vite, et le panneau peut changer d’avis. Un coup de poing étourdit un adversaire. Le dernier debout gagne.', action: 'Sauter', coup: 'Frapper' },
  peinture: { name: 'Guerre de peinture', format: 'equipes', desc: 'Deux équipes, une toile. Tu peins partout où tu passes, et un saut fait une grosse tache. La peinture adverse te ralentit. Ramasse le rouleau géant et les bombes de peinture. La couleur la plus étendue gagne.', action: 'Sauter', coup: 'Frapper' },
  page: { name: 'Saut de page', format: 'tous', desc: 'Le saut est automatique : va seulement à gauche ou à droite pour grimper. Plus on est nombreux à sauter sur une plateforme, plus vite elle disparaît. Saute sur une tête pour te propulser. L’écran monte sans arrêt : si tu sors par le bas, tu perds.', action: 'Gauche et droite' },
  boule: { name: 'Gare à la boule', format: 'tous', desc: 'Une boule géante dévale la pente, et tout le monde court à la même vitesse. Esquive ou saute les obstacles, sauf les grandes têtes de pierre, trop hautes. Frappe un voisin pour le pousser. Chaque choc te rapproche de la boule ! Le dernier debout gagne.', action: 'Sauter', coup: 'Frapper' },
  prout: { name: 'Gaz à tous les étages', format: 'tous', qte: true, desc: 'Sur le toit de la tour Eiffel, appuie sur la touche affichée, le plus vite possible : 4 touches, un burger. Une erreur te fait hoqueter. Ensuite, chacun lâche son prout sur Paris. Le plus gros gagne.', action: 'Croquer' },
  vent: { name: 'Vent de face', format: 'tous', desc: 'Allongé sur la plage, choisis une direction, maintiens pour doser, relâche pour cracher. Le vent emporte tout : lis la rose des vents et vise à côté ! Tête et maillot : 5 points, ventre : 2, bras et pieds : 1. Sur toi-même : −1. Le meilleur score au bout du temps gagne.', action: 'Maintenir puis relâcher' },
  extincteur: { name: 'Extincteur Express', format: 'tous', desc: 'Martèle pour secouer ton extincteur. Ensuite, chacun son tour, il explose et t’envoie valser le long de l’avenue. Appuie juste quand tu touches la route pour rebondir sans perdre de vitesse, et dirige-toi en l’air. Un dernier souffle te relance, une seule fois. Celui qui va le plus loin gagne.', action: 'Secouer, puis rebondir', coup: 'Dernier souffle' },
  volee: { name: 'Pleine volée', format: 'tous', desc: 'Un pélican centre, tout le monde reprend de volée en même temps. Rien à viser : appuie pile quand le ballon arrive devant ton pied. Pile à l’heure : lucarne, 3 points. Presque : but, 2 points. Limite : poteau rentrant, 1 point. Sinon, il part à l’autre bout du stade ! Un seul essai par ballon, et le dernier compte double.', action: 'Frapper au bon moment' },
  bain: { name: 'Tous à la baille !', format: 'tous', desc: 'Traverse la baignoire géante : rebondis sur les bouées, passe entre les gants, tiens sur les rouleaux, saute les brosses à dents et grimpe la pente savonneuse. Si tu tombes à l’eau, tu repars du dernier point de passage. Le premier arrivé gagne.', action: 'Sauter', coup: 'Pousser' },
  hockey: { name: 'Palets givrés', format: 'equipes', desc: 'Hockey en équipe. Avec le palet : maintiens pour armer ton tir, relâche pour tirer, ou fais une passe. Sans le palet : charge le porteur pour le lui faire perdre, ou demande la passe. Le premier à 3 buts gagne ; à égalité au bout du temps, but en or sans gardiens.', action: 'Tirer (maintenir) ou charger', coup: 'Passer ou demander la passe' },
  pipi: { name: 'Pipi Picasso', format: 'tous', desc: 'Tu as beaucoup trop bu ! Recopie le dessin dans la neige : dirige ton jet le long de la ligne bleue, et relâche pour changer d’endroit sans rien gâcher. Ton pourcentage monte quand tu suis la ligne et descend dès que tu es à côté. Plus ta vessie se vide, plus ça tremble. Le meilleur pourcentage gagne.', action: 'Maintenir pour faire pipi' },
  cache: { name: 'Cache-cache à la ferme', format: 'seul', desc: 'Seul : ton rideau reste fermé pendant que les autres se cachent, puis tu as 3 chances pour trouver tout le monde. Une cachette remue ? C’est quelqu’un… ou le vent. Équipe : choisis une des 5 cachettes, à plusieurs si tu veux. Un seul oublié, et vous gagnez.', action: 'Clique, ou gauche et droite puis action' },
  chat: { name: 'Gardien de la comète', format: 'seul', desc: 'Seul : garde la comète ! Fonce pour renverser les autres, souffle pour les repousser. Équipe : attrapez le gardien pour faire tomber ses étoiles. Un plongeon va plus loin, mais raté, tu restes par terre. Gare aux planètes ! S’il reste une étoile à la fin, le gardien gagne.', action: 'Foncer ou plonger', coup: 'Souffle de la comète' },
  lucioles: { name: 'Chasse aux lucioles', format: 'equipes', desc: 'Attrape des lucioles, à la main ou au filet, et rapporte-les à ta lanterne. Cinq d’un coup : 2 en cadeau, et la reine vaut 3. L’équipe qui en a le plus gagne. Fonce sur un rival pour qu’il lâche tout, et esquive les grenouilles !', action: 'Foncer', coup: 'Coup de filet' },
  foudre: { name: 'Coup de foudre', format: 'tous', desc: 'Appuie dès que l’éclair jaune tombe, avant les autres. La lune rose est un piège : un faux départ coûte un point.', action: 'Réagir' },
  carillon: { name: 'Carillon', format: 'tous', desc: 'Retiens l’ordre des cloches, puis refais-le avec les directions. La suite s’allonge et une erreur élimine.', action: 'Directions seulement' },
  crabes: { name: 'Marée de crabes', format: 'tous', coins: true, desc: 'Ramasse les pièces et saute par-dessus les crabes. Un pincement fait perdre un tiers de ton butin. Tu gardes le reste.', action: 'Sauter' },
  mouettes: { name: 'Vol de mouettes', format: 'tous', desc: 'Compte les mouettes, pas les cerfs-volants. Règle ton nombre avec gauche et droite, puis valide.', action: 'Valider' },
  canonnier: { name: 'Canon à cocos', format: 'seul', desc: 'Seul : glisse à gauche et à droite et tire des noix de coco. Équipe : esquive ou saute. Un seul survivant suffit.', action: 'Tirer ou sauter' },
  veilleur: { name: 'Le Veilleur', format: 'seul', desc: 'Seul : retourne-toi pour surprendre l’équipe. Équipe : avance vers la ligne jaune et fige-toi dès l’œil orange. La moitié doit passer.', action: 'Se retourner' },
  rameurs: { name: 'Tous en cadence', format: 'equipes', desc: 'Deux bateaux. Appuie quand l’anneau touche le tambour : plus l’équipage est juste, plus le bateau file.', action: 'Ramer' },
  ballon: { name: 'Ballon géant', format: 'equipes', desc: 'Deux équipes. Pousse le ballon dans le but adverse. Trois buts donnent la victoire ; à égalité, but en or.', action: 'Charger' },
  haies: { name: 'Haies au galop', format: 'duel', desc: 'Trois longueurs de piste. Tu cours tout seul : saute chaque haie au bon moment pour accélérer.', action: 'Sauter' },
  pince: { name: 'Pince à trésors', format: 'objet', desc: 'Lâche la pince au-dessus du coffre que tu veux. À côté ou sur Petit Tonnerre : rien.', action: 'Lâcher' },
  course: { name: 'Sprint final', format: 'tous', desc: 'Martèle pour courir jusqu’au gâteau ! Haut et bas : changer de couloir. Évite le caramel, attrape les bonbons pétillants, et reste juste derrière un rival pour aller plus vite. À la fin, plonge sur le tapis rose : trop tôt, tu finis à plat ventre. Le premier gagne.', action: 'Courir (marteler)', coup: 'Plonger' },
};
export const MINI_TYPES = { tous: 'Chacun pour soi', seul: 'Un contre tous', equipes: 'Équipes', pieces: 'À pièces' };
export const FORMATS = { ...MINI_TYPES, duel: 'Duel', objet: 'Case Objet' };
export const miniType = (id) => (MINIS[id].coins ? 'pieces' : MINIS[id].format);
export const BARON_MINIS = ['rayon', 'dalles', 'couleur'];

export const ZONE_COLORS = [['Rouge', '#ff5a5f'], ['Bleu', '#2f8fff'], ['Vert', '#35c46a'], ['Jaune', '#ffc62e'], ['Violet', '#a76bff']];
export const TEAM_COLORS = ['#ff7a3d', '#2fb8d8'];
