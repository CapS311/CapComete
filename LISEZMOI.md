# Cap Comète : version complète

Réunit les nouveaux graphismes (plateau **Brumebourg**) et les dix mini-jeux en plus. Elle tourne sur http://localhost:3500, à côté des autres versions, qui restent telles quelles.

## Mini-jeux refaits un par un
- **Bousculade** (fini) : double-clique sur `tester-bousculade.cmd`, ou ouvre http://localhost:3500/?essai=bousculade quand le jeu est lancé. Options : `&total=2` à `8` joueurs, `&niveau=0` à `2` pour les bots, `&ecran=2` pour deux joueurs sur le même clavier.
- Règles et bots : `game/bousculade.js` ; tailles des anneaux : `shared/arenes.js` ; décor : `blender/bousculade.py` ; animations et effets : `public/js/arenes/bousculade.js`.
- **Dalles fragiles** (fini) : `tester-dalles.cmd`, ou http://localhost:3500/?essai=dalles. Règles et bots : `game/dalles.js` ; durée de repousse : `shared/arenes.js` ; décor : `blender/dalles.py` ; animations : `public/js/arenes/dalles.js` ; test : `node test/dalles.js`.
- **Averse de pièces** (fini) : `tester-averse.cmd`, ou http://localhost:3500/?essai=pluie. Règles et bots : `game/pluie.js` ; réglages : `shared/arenes.js` ; décor : `blender/pluie.py` ; animations : `public/js/arenes/pluie.js` ; test : `node test/pluie.js`.
- **Phare fou** (fini) : `tester-phare.cmd`, ou http://localhost:3500/?essai=rayon. Règles et bots : `game/phare.js` ; vitesse et réglages : `shared/arenes.js` ; décor : `blender/phare.py` ; animations : `public/js/arenes/phare.js` ; test : `node test/phare.js`. Coup de poing commun avec Averse de pièces : `game/coup.js`.
- **Bonne couleur** (fini) : `tester-couleur.cmd`, ou http://localhost:3500/?essai=couleur. Règles et bots : `game/couleur.js` ; réglages : `shared/arenes.js` ; décor : `blender/couleur.py` ; animations : `public/js/arenes/couleur.js` ; test : `node test/couleur.js`.
- **Palets givrés** (hockey en équipe, en cours) : `tester-hockey.cmd` ou `tester-hockey.command`, ou http://localhost:3500/?essai=hockey. Règles et bots : `game/hockey.js` ; réglages : `shared/hockey.js` ; décor : `blender/hockey.py` ; affichage : `public/js/arenes/hockey.js` et le dossier `hockey/`. `node test/hockey.js` vérifie les règles.
- **Guerre de peinture** (en cours) : `tester-peinture.cmd`, ou http://localhost:3500/?essai=peinture. Règles et bots : `game/peinture.js` ; réglages : `shared/arenes.js` ; décor : `blender/peinture.py` ; animations : `public/js/arenes/peinture.js` ; test : `node test/peinture.js`.
- **Saut de page** (fini, idée de CapS) : `tester-saut-de-page.cmd`, ou http://localhost:3500/?essai=page. Règles et bots : `game/page.js` ; réglages : `shared/page.js` ; décor en papier et animations : `public/js/arenes/page.js` ; test : `node test/page.js`.
- **Gare à la boule** (fini, idée de CapS) : `tester-gare-a-la-boule.cmd`, ou http://localhost:3500/?essai=boule. Règles et bots : `game/boule.js` ; vitesse, piste et obstacles : `shared/boule.js` ; décor : `blender/boule.py` ; animations : `public/js/arenes/boule.js` ; test : `node test/boule.js`.
- **Gaz à tous les étages** (nouveau, idée de CapS) : `tester-gaz-tour-eiffel.cmd`, ou http://localhost:3500/?essai=prout. Règles et bots : `game/prout.js` ; durées et touches : `shared/prout.js` ; décor : `blender/prout.py` ; scènes et caméras : `public/js/arenes/prout.js` ; ville, gaz, sons et textes : `public/js/arenes/prout/` ; les 134 animations de prouts : `gags.js`, les 66 fins de kill cam et le record : `finals.js` (mettre à jour `NB_GAGS` et `NB_FINALS` dans `shared/prout.js` si on en ajoute) ; objets : `blender/gags.py` ; record et animations déjà vues : `sauvegardes/gaz.json`, à effacer pour repartir de zéro ; test : `node test/prout.js`.
- **Vent de face** (nouveau, idée de CapS) : `tester-vent-de-face.cmd`, ou http://localhost:3500/?essai=vent. Règles et bots : `game/vent.js` ; vent, zones et points : `shared/vent.js` ; plage et tenues : `blender/plage.py` et `blender/maillot.py` ; animations : `public/js/arenes/vent.js` et `public/js/arenes/vent/` ; test : `node test/vent.js`.
- **Pleine volée** (nouveau, idée de CapS) : `tester-pleine-volee.cmd` ou `.command`, ou http://localhost:3500/?essai=volee. Règles et bots : `game/volee.js` ; précision demandée, points et trajectoires : `shared/volee.js` ; stade : `blender/volee.py` ; animations : `public/js/arenes/volee.js` et `public/js/arenes/volee/` ; test : `node test/volee.js`.
- **Extincteur Express** (nouveau, idée de CapS) : `tester-extincteur.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=extincteur. Règles et bots : `game/extincteur.js` ; vitesses, rebonds, obstacles et rue : `shared/extincteur.js` ; décor : `blender/extincteur.py` ; vol et ouverture : `public/js/arenes/extincteur.js` ; rue, poses, sons, textes et grande fin : `public/js/arenes/extincteur/` ; test : `node test/extincteur.js`.
- **Cache-cache à la ferme** (nouveau, idée de CapS) : `tester-cache-cache.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=cache. Règles et bots : `game/cache.js` ; durées, chances, cachettes et fiabilité des indices : `shared/cache.js` ; décor : `blender/cache.py` ; animations : `public/js/arenes/cache.js` ; rideau et textes : `public/js/arenes/cache/` ; test : `node test/cache.js`.
- **Tous à la baille !** (nouveau, idée de CapS) : `tester-tous-a-la-baille.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=bain. Règles et bots : `game/bain.js` ; parcours, vitesses et mécanismes : `shared/bain.js` ; décor : `blender/bain.py` ; animations et caméras : `public/js/arenes/bain.js` ; salle, eau, barre d'avancée et titres : `public/js/arenes/bain/` ; écran partagé (une image par joueur) : `partage` dans `public/js/world.js` ; test : `node test/bain.js`.
- **Sprint final** (refait dans Blender) : `tester-sprint-final.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=course. Règles et bots : `game/course.js` ; longueur, vitesses, plongeon et objets : `shared/course.js` ; décor : `blender/course.py` ; animations et caméra : `public/js/arenes/course.js` et `public/js/arenes/course/` ; test : `node test/course.js`.
- **Gardien de la comète** (refait dans Blender) : `tester-gardien.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=chat. Règles et bots : `game/chat.js` ; durée, étoiles, vitesses, planètes : `shared/chat.js` ; décor : `blender/chat.py` ; animations et caméra : `public/js/arenes/chat.js` et `public/js/arenes/chat/` ; test : `node test/chat.js`.
- **Chasse aux lucioles** (refait dans Blender) : `tester-lucioles.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=lucioles. Règles et bots : `game/lucioles.js` ; durée, filet, reine, grenouilles : `shared/lucioles.js` ; décor : `blender/lucioles.py` ; animations et caméra : `public/js/arenes/lucioles.js` et `public/js/arenes/lucioles/` ; test : `node test/lucioles.js`.
- **Pipi Picasso** (nouveau, idée de CapS) : `tester-pipi-picasso.cmd`, ou http://localhost:3500/?essai=pipi. Règles et bots : `game/pipi.js` ; dessins, durées et score : `shared/pipi.js` ; décor : `blender/pipi.py` ; scènes et caméras : `public/js/arenes/pipi.js` ; toile de neige, sons et titres : `public/js/arenes/pipi/` ; test : `node test/pipi.js`.
- `?essai=` marche aussi avec les autres mini-jeux (sauf la pince), qui gardent leur ancien décor pour l'instant.

## Personnages des amis

Dans le salon, chaque joueur choisit un personnage sous son pseudo ; le choix est retenu sur l'ordinateur. Liste : `shared/personnages.js`. Pour chaque ami : un modèle Meshy découpé et allégé par `blender/perso_meshy.py` vers `public/brume3d/perso_<id>` (json, bin, webp) et ses voix dans `public/voix/<id>/<moment>.mp3`. Affichage et accessoires : `public/js/brume/perso.js` ; moments où les voix se déclenchent : `public/js/main.js` et `public/js/voix.js` ; test : `node test/personnages.js`.

## Graphismes
Les règles sont inchangées. Deux tours de nuit alternent avec deux tours de jour, uniquement pour l'ambiance. `M` ouvre la carte.

La carte et les personnages sont sculptés avec Blender 4.5, à partir de scripts du dossier `blender` : aucun modèle ni image extérieurs.
- `blender/carte.py` : toute la carte. `blender -b --factory-startup --python carte.py -- cuire` la recalcule avec sa lumière de jour et de nuit (environ 10 minutes, ajouter `rendu` pour des images)
- `blender/doux.py` : manoir, maisons, moulin, arbres, objets ; `blender/textures_douces.py` : matières ; `blender/personnage.py` : personnages
- `public/brume3d` : résultat chargé par le jeu
- `public/js/brume/carte.js` : cases, eau, lumières, animations ; `paquet.js` : chargement ; `humain.js` : personnages et couleurs
- `public/js/brume/stage.js` : ciel, jour et nuit, halo, qualité automatique
- `public/js/brume/board.js`, `pieces.js`, `kit.js` : ancienne version, affichée seulement si la nouvelle ne peut pas se charger
- `public/js/mapview.js` : carte vue du ciel
- `public/pate.css` : style des menus, panneaux et choix (chargé après `style.css`, retirer sa ligne dans `index.html` pour revenir à l'ancien habillage) ; `blender/icones.py` : icônes, rangées dans `public/icones` ; `public/js/icones.js` : symbole vers image

## Shibuya
Grand plateau de 107 cases, toujours de nuit, à choisir dans le salon.
- `blender/shibuya/convertir.mjs` : part de la ville exportée de Blender (.glb entier, non fusionné) et fabrique `public/brume3d/shibuya.glb` (24 Mo) et `shared/shibuya.js` (cases, lampes, caméra). À relancer après chaque nouvel export ; la commande est en haut du fichier.
- `public/js/brume/shibuya.js` : chargement, regroupement des objets, lampes, cases, et immeubles qui s'effacent devant le joueur.
- `shared/maps.js` : chemins, types de cases et lieux.
- `F3` (ou `?images` dans l'adresse) : images par seconde et carte graphique.

Party game de plateau original, de 2 à 8 joueurs, sur le même écran ou en ligne.

## Jouer
1. Double-clique sur `jouer.cmd`. Le jeu s'ouvre dans le navigateur ; laisse la fenêtre noire ouverte.
2. Crée un salon, puis ajoute des joueurs sur ton écran ou des bots.

## Inviter des amis en ligne
1. Une seule fois : `winget install --id Cloudflare.cloudflared`
2. Lance `jouer.cmd`, puis `inviter-des-amis.cmd`.
3. Ouvre toi-même l'adresse en `trycloudflare.com`, crée le salon et envoie le lien copié à tes amis.

Tes amis n'ont rien à installer. L'adresse change à chaque lancement et ton PC doit rester allumé.
Toute personne qui a l'adresse peut ouvrir le jeu : ferme la fenêtre quand vous avez fini.

## Les règles
Le bouton « Règles », en bas à droite, résume tout en jeu : tour, cases, lieux, objets et prix.

- Partie de 10 à 30 tours. L'essai de 3 tours sert seulement à tester.
- Dé de 1 à 10, un objet au plus avant de lancer, 3 objets dans le sac, comète à 20 pièces.
- Mini-jeu à chaque tour : 10, 3, 2 puis 0 pièce. En équipe, rien pour les perdants. Gains doublés tous les 5 tours, sauf au dernier.
- 5 derniers tours : cases bleues et rouges doublées, duel sur la même case, banque à 5 pièces.
- Dernier tour : boutiques fermées, cases Objet sans effet, pas d'objet sur les cases Chance.
- Une fois par partie, l'hôte peut ajouter des tours, jamais pendant le dernier.

Tout est prévu pour 2 à 8 joueurs. Les adaptations au-delà de 4 sont dans le bloc « ADAPTATIONS » de `shared/rules.js`.

## Commandes
| | Bouger | Action | Prêt |
|---|---|---|---|
| Clavier 1 | ZQSD | Espace | E |
| Clavier 2 | Flèches | Entrée | Retour arrière |
| Manettes | Stick gauche | A | Start |

Avant chaque mini-jeu, on s'entraîne pendant l'explication : rien ne compte, et la manche démarre quand tous les joueurs sont prêts (ou après 2 minutes). Code : `practice` dans `game/room.js` ; test : `node test/entrainement.js`.

Sur le plateau, `M` montre toute l'île.

## Modifier le jeu
- `shared/maps.js` : les plateaux (tracé, cases, couleurs, événement)
- `shared/rules.js` : tous les gains, prix fixes, probabilités et adaptations selon le nombre de joueurs
- `shared/content.js` : les objets, leurs prix, les stocks des boutiques et les textes
- `game/minigames.js` et `public/js/arena.js` : les règles et les décors des mini-jeux
- `blender/personnage.py` et `public/js/brume/humain.js` : les personnages, à compléter pour les futurs skins
- `public/js/brume/gestes.js` : tous les mouvements des personnages (marche, course, sauts, chute, attente, fêtes, regard). `public/js/brume/os.js` : leurs articulations.
  Un mini-jeu écrit ses poses comme avant, avec des membres droits (`aL.rotation`, `lL.rotation`…) : coudes, genoux et passages en douceur sont ajoutés tout seuls, sans déplacer les mains ni les pieds.
  Pour un nouvel ami, `mesures` dans `public/js/brume/perso.js` donne la hauteur des coudes, poignets, genoux, chevilles et taille.
  Version d'avant : `archives/avant-animations`.
- `shared/animations.js` : la durée des scènes animées (changement de joueur, comète gagnée ou qui change de place, annonce et fin des mini-jeux). `public/js/regie.js` : ce que fait la caméra et les personnages pendant ces scènes ; `public/js/regie-ecran.js` et `public/animations.css` : le rideau, les titres et les cartes.
  Un nouveau mini-jeu reçoit ces scènes tout seul. S'il a sa propre arrivée (`prelude`) et sa propre fin, seuls l'annonce, le nom du gagnant et le rideau sont ajoutés.
  On passe une scène avec Action ou un clic : le joueur dont c'est le tour décide seul, sinon tout le monde doit passer. Version d'avant : `archives/avant-animations-plateau`.

Tests : `npm test` (règles, puis parties complètes entre bots), et `node test/online.js` quand le serveur tourne.
