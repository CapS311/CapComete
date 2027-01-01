# Cap Comète : version complète

Réunit les nouveaux graphismes (plateau **Brumebourg**) et les dix mini-jeux en plus. Elle tourne sur http://localhost:3500, à côté des autres versions, qui restent telles quelles.

## Casier
Pour chaque skin : sa démarche, son emote de victoire et les huit emotes de sa roue. Listes et contrôle : `shared/style.js` ; démarches écrites : `public/js/brume/demarches.js` ; roue : `public/js/interface/roue.js` et `emotes.js` ; test : `node test/style.js`. Pour ranger un autre modèle sous un skin, ajouter `variante: '<id du skin>'` à sa ligne dans `shared/personnages.js`.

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
- **Gaz à tous les étages** (nouveau, idée de CapS) : `tester-gaz-tour-eiffel.cmd`, ou http://localhost:3500/?essai=prout. Règles et bots : `game/prout.js` ; durées et touches : `shared/prout.js` ; décor réaliste : `blender/paris.py`, textures `blender/textures_paris.py`, matières `public/js/arenes/prout/matieres.js` (Poséidon, bombe et fantômes : `blender/prout.py`) ; scènes et caméras : `public/js/arenes/prout.js` ; ville, gaz, sons et textes : `public/js/arenes/prout/` ; les 134 animations de prouts : `gags.js`, les 66 fins de kill cam et le record : `finals.js` (mettre à jour `NB_GAGS` et `NB_FINALS` dans `shared/prout.js` si on en ajoute) ; objets : `blender/gags.py` ; record et animations déjà vues : `sauvegardes/gaz.json`, à effacer pour repartir de zéro ; test : `node test/prout.js`.
- **Vent de face** (nouveau, idée de CapS) : `tester-vent-de-face.cmd`, ou http://localhost:3500/?essai=vent. Règles et bots : `game/vent.js` ; vent, zones et points : `shared/vent.js` ; plage et tenues : `blender/plage.py` et `blender/maillot.py` ; animations : `public/js/arenes/vent.js` et `public/js/arenes/vent/` ; test : `node test/vent.js`.
- **Pleine volée** (nouveau, idée de CapS) : `tester-pleine-volee.cmd` ou `.command`, ou http://localhost:3500/?essai=volee. Règles et bots : `game/volee.js` ; précision demandée, points et trajectoires : `shared/volee.js` ; stade : `blender/volee.py` ; animations : `public/js/arenes/volee.js` et `public/js/arenes/volee/` ; test : `node test/volee.js`.
- **Extincteur Express** (nouveau, idée de CapS) : `tester-extincteur.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=extincteur. Règles et bots : `game/extincteur.js` ; vitesses, rebonds, obstacles et rue : `shared/extincteur.js` ; décor réaliste de la ville : `blender/avenue.py` (+ `avenue_rue.py`, textures : `textures_avenue.py`, photos CC0 : OpenGameArt et Poly Haven), matières : `public/js/arenes/extincteur/matieres.js` ; grande fin : `blender/extincteur.py` ; vol et ouverture : `public/js/arenes/extincteur.js` ; rue, poses, sons, textes et grande fin : `public/js/arenes/extincteur/` ; test : `node test/extincteur.js`.
- **Cache-cache à la ferme** (nouveau, idée de CapS) : `tester-cache-cache.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=cache. Règles et bots : `game/cache.js` ; durées, chances, cachettes et fiabilité des indices : `shared/cache.js` ; décor : `blender/cache.py` ; animations : `public/js/arenes/cache.js` ; rideau et textes : `public/js/arenes/cache/` ; test : `node test/cache.js`.
- **Tous à la baille !** (nouveau, idée de CapS) : `tester-tous-a-la-baille.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=bain. Règles et bots : `game/bain.js` ; parcours, vitesses et mécanismes : `shared/bain.js` ; décor : `blender/bain.py` ; animations et caméras : `public/js/arenes/bain.js` ; salle, eau, barre d'avancée et titres : `public/js/arenes/bain/` ; écran partagé (une image par joueur) : `partage` dans `public/js/world.js` ; test : `node test/bain.js`.
- **Sprint final** (refait dans Blender) : `tester-sprint-final.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=course. Règles et bots : `game/course.js` ; longueur, vitesses, plongeon et objets : `shared/course.js` ; décor : `blender/course.py` ; animations et caméra : `public/js/arenes/course.js` et `public/js/arenes/course/` ; test : `node test/course.js`.
- **Gardien de l’étoile** (refait dans Blender) : `tester-gardien.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=chat. Règles et bots : `game/chat.js` ; durée, étoiles, vitesses, planètes : `shared/chat.js` ; décor : `blender/chat.py` ; animations et caméra : `public/js/arenes/chat.js` et `public/js/arenes/chat/` ; test : `node test/chat.js`.
- **L’ascenseur en panne** (nouveau) : `tester-panne.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=panne. Règles et bots : `game/panne.js` ; durées, pentes et recharges : `shared/panne.js` ; cage, cabine et grue : `blender/panne.py` ; animations et caméra : `public/js/arenes/panne.js` et `public/js/arenes/panne/` ; test : `node test/panne.js`.
- **La machine à pince** (nouveau) : `tester-peluches.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=peluches. Règles et bots : `game/peluches.js` ; durées, vitesses et points : `shared/peluches.js` ; machine, peluches et fête foraine : `blender/peluches.py` ; animations et caméra : `public/js/arenes/peluches.js` et `public/js/arenes/peluches/` ; test : `node test/peluches.js`.
- **Menteur !** (nouveau) : `tester-menteur.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=menteur. Règles et bots : `game/menteur.js` ; durées, points et places des coffres : `shared/menteur.js` ; salle des coffres : `blender/menteur.py` ; animations et caméra : `public/js/arenes/menteur.js` et `public/js/arenes/menteur/` ; test : `node test/menteur.js`.
- **Laisse béton** (nouveau) : `tester-beton.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=beton. Règles et bots : `game/beton.js` ; durées, laisses et part à abîmer : `shared/beton.js` ; rue en travaux, chiens et outils : `blender/beton.py` ; animations et caméra : `public/js/arenes/beton.js` et `public/js/arenes/beton/` ; test : `node test/beton.js`.
- **Caddie qui rit** (nouveau, case Objet) : `tester-caddie.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=caddie. Règles et bots : `game/caddie.js` ; mesures, réglages et piste : `shared/caddie.js` ; parking et magasin : `blender/caddie.py` ; animations et caméra : `public/js/arenes/caddie.js` et `public/js/arenes/caddie/` ; test : `node test/caddie.js`. Jeux possibles sur une case Objet : `JEUX_OBJET` dans `shared/content.js`.
- **Le fût du hasard** (nouveau, case Objet) : `tester-tonneaux.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=tonneaux. Règles et bots : `game/tonneaux.js` ; durées, vitesse et mélange : `shared/tonneaux.js` ; port, poulpe et tonneaux : `blender/tonneaux.py` ; animations et caméra : `public/js/arenes/tonneaux.js` et `public/js/arenes/tonneaux/` ; test : `node test/tonneaux.js`.
- **Livraison Express** (nouveau) : `tester-livraison.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=livraison. Règles, robots et bots : `game/livraison.js` ; mesures et réglages : `shared/livraison.js` ; usine, colis et robots : `blender/livraison.py` ; animations et caméra : `public/js/arenes/livraison.js` et `public/js/arenes/livraison/` ; test : `node test/livraison.js`.
- **Ça me monte au nez** (nouveau) : `tester-nez.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=nez. Règles et bots : `game/nez.js` ; durées, poils et usure : `shared/nez.js` ; narine, poils, doigt et mouchoir : `blender/nez.py` ; animations et caméra : `public/js/arenes/nez.js` et `public/js/arenes/nez/` ; test : `node test/nez.js`.
- **Transat en commun** (nouveau) : `tester-transat.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=transat. Règles et bots : `game/transat.js` ; durées, bonds et ombre : `shared/transat.js` ; parasol géant et transats : `blender/transat.py` (le reste de la plage vient de `blender/plage.py`) ; animations et caméra : `public/js/arenes/transat.js` et `public/js/arenes/transat/` ; test : `node test/transat.js`.
- **Quel boulet !** (nouveau, idée de CapS) : `tester-canons.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=canons. Règles et bots : `game/canons.js` ; durées, vitesses, places et protection du canon : `shared/canons.js` ; fort, plateaux et canons : `blender/canons.py` ; animations et caméra : `public/js/arenes/canons.js` et `public/js/arenes/canons/` ; test : `node test/canons.js`.
- **Fiente alors !** (nouveau) : `tester-fiente.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=fiente. Règles et bots : `game/fiente.js` ; durées, points et tailles : `shared/fiente.js` ; place, pigeons et défilé : `blender/fiente.py` ; fil, animations et caméra : `public/js/arenes/fiente.js` et `public/js/arenes/fiente/` ; test : `node test/fiente.js`.
- **File-moi le fromage** (nouveau) : `tester-fromage.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=fromage. Règles et bots : `game/fromage.js` ; durées, tension et longueurs : `shared/fromage.js` ; chalet et raclette : `blender/fromage.py` ; fils, animations et caméra : `public/js/arenes/fromage.js` et `public/js/arenes/fromage/` ; test : `node test/fromage.js`.
- **Ascenseur pour les gros gaz** (nouveau) : `tester-ascenseur.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=ascenseur. Règles et bots : `game/ascenseur.js` ; durées, gaz et cabine : `shared/ascenseur.js` ; décor et étages : `blender/ascenseur.py` ; animations et caméra : `public/js/arenes/ascenseur.js` et `public/js/arenes/ascenseur/` ; test : `node test/ascenseur.js`.
- **Perruque-toi de là !** (nouveau) : `tester-perruque.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=perruque. Règles et bots : `game/perruque.js` ; durées, points et scène : `shared/perruque.js` ; décor et perruques : `blender/perruque.py` ; animations et caméra : `public/js/arenes/perruque.js` et `public/js/arenes/perruque/` ; test : `node test/perruque.js`.
- **Game of Trône** (nouveau) : `tester-trone.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=trone. Règles et bots : `game/trone.js` ; durées, vitesses et salle : `shared/trone.js` ; décor : `blender/trone.py` ; animations et caméra : `public/js/arenes/trone.js` et `public/js/arenes/trone/` ; test : `node test/trone.js`.
- **Rot de Janeiro** (nouveau) : `tester-rot.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=rot. Règles et bots : `game/rot.js` ; durées, danseurs, tambour et points : `shared/rot.js` ; décor : `blender/rot.py` ; animations et caméra : `public/js/arenes/rot.js` et `public/js/arenes/rot/` ; test : `node test/rot.js`.
- **Souriez, vous êtes moches !** (nouveau) : `tester-moches.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=moches. Règles et bots : `game/moches.js` ; durées, points et photographe : `shared/moches.js` ; décor : `blender/moches.py` ; animations et caméra : `public/js/arenes/moches.js` et `public/js/arenes/moches/` ; test : `node test/moches.js`.
- **T'as perdu la boule** (nouveau) : `tester-neige.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=neige. Règles et bots : `game/neige.js` ; durées, tailles et vitesses des boules, plateau : `shared/neige.js` ; décor : `cd blender && python reel.py neige` (`blender/neige.py`) ; animations et caméra : `public/js/arenes/neige.js` et `public/js/arenes/neige/` ; test : `node test/neige.js`.
- **Lâche pas la liane !** (nouveau) : `tester-liane.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=liane. Règles et bots : `game/liane.js` ; durées, élan, vol et record : `shared/liane.js` ; décor : `blender/liane.py` ; animations et caméra : `public/js/arenes/liane.js` et `public/js/arenes/liane/` ; test : `node test/liane.js`.
- **Métro, boulot, solo !** (nouveau) : `tester-metro.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=metro. Jeu de rythme à 3 touches. Règles et bots : `game/metro.js` ; durées, précision et points : `shared/metro.js` ; morceaux et notes : `shared/morceaux/` (fabriqués par `outils/morceaux/` ; pour une chanson enregistrée : `chanson.py`) ; chansons privées, jamais envoyées : `public/musique/perso/` ; sons : `public/musique/metro/` ; décor : `blender/metro.py` ; affichage : `public/js/arenes/metro.js` et `public/js/arenes/metro/` ; test : `node test/metro.js`.
- **Ça va partir en slip** (nouveau) : `tester-slip.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=slip. Règles et bots : `game/slip.js` ; durées, vol, cibles et points : `shared/slip.js` ; décor : `blender/slip.py` ; animations et caméra : `public/js/arenes/slip.js` et `public/js/arenes/slip/` ; test : `node test/slip.js`.
- **Coup de foudre** (refait dans Blender) : `tester-foudre.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=foudre. Règles et bots : `game/foudre.js` ; éclairs, leurres, points, durées : `shared/foudre.js` ; décor : `blender/foudre.py` ; animations et caméra : `public/js/arenes/foudre.js` et `public/js/arenes/foudre/` ; test : `node test/foudre.js`.
- **Chasse aux lucioles** (refait dans Blender) : `tester-lucioles.command` (Mac) ou `.cmd` (Windows), ou http://localhost:3500/?essai=lucioles. Règles et bots : `game/lucioles.js` ; durée, filet, reine, grenouilles : `shared/lucioles.js` ; décor : `blender/lucioles.py` ; animations et caméra : `public/js/arenes/lucioles.js` et `public/js/arenes/lucioles/` ; test : `node test/lucioles.js`.
- **Pipi Picasso** (nouveau, idée de CapS) : `tester-pipi-picasso.cmd`, ou http://localhost:3500/?essai=pipi. Règles et bots : `game/pipi.js` ; dessins, durées et score : `shared/pipi.js` ; décor : `blender/pipi.py` ; scènes et caméras : `public/js/arenes/pipi.js` ; toile de neige, sons et titres : `public/js/arenes/pipi/` ; test : `node test/pipi.js`.
- `?essai=` marche aussi avec les autres mini-jeux, qui gardent leur ancien décor pour l'instant.
- **Tous les mini-jeux** : bouton du salon qui ouvre la liste complète, même seul, sans lancer de partie. Un mini-jeu ajouté à `MINIS` y apparaît tout seul. Après chaque manche, un encadré demande un avis ; ils sont gardés dans `sauvegardes/avis-mini-jeux.jsonl` (un par ligne, le plus récent en bas). Serveur : `game/avis.js` et `trial` dans `game/room.js` . Les boutons **Valider** et **Supprimer** (après un essai et dans la liste, hôte seulement, un deuxième clic annule) sont gardés dans `sauvegardes/marques-mini-jeux.json` par `game/marques.js` : `valide`, on ne touche plus au jeu ; `supprimer`, il est à retirer à la prochaine passe ; affichage : `public/js/interface/galerie.js`, `avis.js` et `public/essais.css` ; test : `node test/essais.js`.

## Personnages des amis

Dans le salon, chaque joueur choisit un personnage sous son pseudo ; le choix est retenu sur l'ordinateur. Liste : `shared/personnages.js`. Pour chaque ami : un modèle Meshy découpé et allégé par `blender/perso_meshy.py` vers `public/brume3d/perso_<id>` (json, bin, webp) et ses voix dans `public/voix/<id>/<moment>.mp3`. Affichage et accessoires : `public/js/brume/perso.js` ; moments où les voix se déclenchent : `public/js/main.js` et `public/js/voix.js` ; test : `node test/personnages.js`. Un modèle Meshy avec squelette s'importe tel quel : `python3 outils/natif.py <modele.glb> <id>` écrit `perso_<id>.glb` et lui ajoute les animations de Costume qu'il n'a pas, puis une ligne `natif: true` dans `shared/personnages.js`. Tous les skins attendent, marchent, courent et dansent avec les animations de `shared/captures.js`.

## Graphismes
Les règles sont inchangées. Deux tours de nuit alternent avec deux tours de jour, uniquement pour l'ambiance. `M` ouvre la carte.

La carte et les personnages sont sculptés avec Blender 4.5, à partir de scripts du dossier `blender` : aucun modèle ni image extérieurs.
- Plateau Brumebourg (107 cases, dix quartiers) : tracé et cases dans `shared/maps.js`, décor dans `blender/brumebourg.py` et `blender/brumebourg/`, vie de chaque quartier dans `public/js/brume/quartiers/`, fichiers `public/brume3d/carte-*.bin`. L'ancienne map est dans `archives/avant-map-brumebourg`.
- `blender/carte.py` : toute l’ancienne carte. `blender -b --factory-startup --python carte.py -- cuire` la recalcule avec sa lumière de jour et de nuit (environ 10 minutes, ajouter `rendu` pour des images)
- `blender/reel.py` et `blender/reel/<jeu>.py` : décors réalistes et colorés de course, bousculade, dalles, pluie, phare, boule, peinture, couleur, plage (vent), volee, pipi, hockey, bain, slip et liane. `python blender/reel.py <jeu>` reprend la scène `blender/<jeu>.py`, donne à chaque forme une vraie matière et recuit la lumière (ajouter `rapide` pour un essai). Ne plus lancer `blender/<jeu>.py` directement pour ces jeux : il remettrait l'ancien décor lisse. Images des matières : `blender/textures_reelles.py` ; affichage : `public/js/brume/matieres.js`
- `blender/doux.py` : manoir, maisons, moulin, arbres, objets ; `blender/textures_douces.py` : matières ; `blender/personnage.py` : personnages
- `public/brume3d` : résultat chargé par le jeu
- `public/js/brume/carte.js` : cases, eau, lumières, animations ; `paquet.js` : chargement ; `humain.js` : personnages et couleurs
- `public/js/brume/stage.js` : ciel, jour et nuit, halo, qualité automatique
- `public/js/brume/board.js`, `pieces.js`, `kit.js` : ancienne version, affichée seulement si la nouvelle ne peut pas se charger
- `public/js/mapview.js` : carte vue du ciel
- `public/pate.css` : style des menus, panneaux et choix (chargé après `style.css`, retirer sa ligne dans `index.html` pour revenir à l'ancien habillage) ; `blender/icones.py` : icônes, rangées dans `public/icones` ; `public/js/icones.js` : symbole vers image

Party game de plateau original, de 2 à 8 joueurs, sur le même écran ou en ligne.

## Jouer
1. Double-clique sur `jouer.cmd`. Le jeu s'ouvre dans le navigateur ; laisse la fenêtre noire ouverte.
   Sous Windows, ouvre une fois `mettre-sur-le-bureau.cmd` : il pose l'icône du jeu sur le bureau.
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
- Dé de 1 à 10, un objet au plus avant de lancer, 3 objets dans le sac, étoile à 20 pièces.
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
- `shared/animations.js` : la durée des scènes animées (changement de joueur, étoile gagnée ou qui change de place, annonce et fin des mini-jeux). `public/js/regie.js` : ce que fait la caméra et les personnages pendant ces scènes ; `public/js/regie-ecran.js` et `public/animations.css` : le rideau, les titres et les cartes.
  Un nouveau mini-jeu reçoit ces scènes tout seul. S'il a sa propre arrivée (`prelude`) et sa propre fin, seuls l'annonce, le nom du gagnant et le rideau sont ajoutés.
  On passe une scène avec Action ou un clic : le joueur dont c'est le tour décide seul, sinon tout le monde doit passer. Version d'avant : `archives/avant-animations-plateau`.

Tests : `npm test` (règles, puis parties complètes entre bots), et `node test/online.js` quand le serveur tourne.

- Accueil et salon : `public/js/salon3d.js` (places des amis : table `AMIS`), images `public/brume3d/fond-accueil.webp` et `fond-salon.webp`, poses dans `public/js/brume/emotes.js` (table `POSES`). Version d'avant : `archives/avant-accueil`.

## Shibuya
Grand plateau de 107 cases, toujours de nuit, à choisir dans le salon.
- `blender/shibuya/convertir.mjs` : part de la ville exportée de Blender (.glb entier, non fusionné) et fabrique `public/brume3d/shibuya.glb` (24 Mo) et `shared/shibuya.js` (cases, lampes, caméra). À relancer après chaque nouvel export ; la commande est en haut du fichier.
- `public/js/brume/shibuya.js` : chargement, regroupement des objets, lampes, et immeubles qui s'effacent devant le joueur.
- `shared/maps.js` : chemins, types de cases et lieux.
- `F3` (ou `?images` dans l'adresse) : images par seconde et carte graphique.
- Cases, flèches et dés sont ceux de Brumebourg ; ils tournent avec la caméra (`azimut` de chaque case) et penchent avec la route (`pente`).

## Roquettes
Vrai village, de jour, 105 cases, où l'on se déplace en kart (choix du kart dans le salon).
- `blender/roquettes/` : `map_roquettes.blend` et les scripts qui fabriquent `public/brume3d/roquettes-ville.bin` et `shared/roquettes.js` (cases, trajets, caméra).
- `public/js/brume/roquettes.js` : plateau ; `public/js/karts.js` et `public/js/karts/` : karts ; `shared/karts.js` : fiches.
- Les cases sont loin l'une de l'autre : le pas suit la rue (`trajets`), et les flèches des croisements pointent vers la rue, pas vers la case.
