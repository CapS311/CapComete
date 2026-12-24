---
name: "creer-mini-jeu-cap-comete"
description: "Créer ou retoucher un mini-jeu de Cap Comète, le party game 3D de CapS (Three.js, Node.js, Blender), dans la même DA et en consommant peu."
---

# Créer un mini-jeu de Cap Comète

But : livrer un mini-jeu complet, au même niveau que les autres, en relisant et en refaisant le moins possible. Répondre à CapS en français, simplement et brièvement.

## 1. Avant de coder : est-ce un gros jeu ?

La qualité et la DA ne baissent jamais pour économiser. Ce qui se décide, c'est la quantité.

Un jeu est **gros** s'il demande au moins une de ces choses :
- plus de 6 grandes animations ou cinématiques différentes ;
- deux phases de jeu ou plus, avec des commandes ou des décors différents ;
- un grand décor à parcourir (ville, longue route) ou plus de 15 objets nouveaux à sculpter ;
- des dizaines de variantes d'une même chose.

Si oui, prévenir CapS **avant** de construire : dire en 3 ou 4 lignes ce qui coûte le plus, proposer une version qui consomme moins sans changer la DA, puis attendre son oui ou son non. Si CapS a déjà dit oui en connaissance de cause, ne pas redemander. Sinon, commencer tout de suite.

Pour un détail flou, choisir, avancer, et le dire à la livraison.

## 2. Règles de CapS pour tous les mini-jeux

- De 2 à 8 joueurs, même si CapS dit « 4 ». Bots compris, et deux joueurs possibles sur un clavier.
- Entraînement jouable pendant l'explication des touches, jusqu'à ce que tout le monde soit prêt. Le moteur le fait déjà : vérifier seulement que la manche se rejoue proprement.
- Jamais de pseudo au-dessus des personnages. On se repère à la couleur et à l'anneau au sol.
- Pas de symboles de cartes à jouer sur les cases.
- La partie finit toujours : minuteur, vitesse qui monte ou zone qui rétrécit. Viser 30 à 60 secondes de jeu.
- Lancer simple, commandes réactives, difficulté qui monte. Le hasard ne doit pas se deviner.
- Une courte ouverture et une vraie animation de victoire.
- Tout est original : aucun personnage, décor, logo ou musique repris d'une marque. L'humour potache est bienvenu, avec des personnages adultes, habillés ou en maillot, sans sang ni nudité.

## 3. Direction artistique

- Pâte à modeler : formes rondes, lisses, dodues et propres, peu de petits détails. Style cartoon.
- Couleurs vives et claires, jamais ternes. Une ambiance sombre reste lisible et colorée.
- Un lieu fort et reconnaissable par jeu, riche autour et dégagé au centre. Modèle de référence : Dalles fragiles, avec ses îles volantes.
- Le décor bouge un peu (eau, drapeaux, oiseaux), sans cacher l'action ni encombrer l'image.
- Les spectateurs et les éliminés sont placés loin de la zone de jeu.
- Décor sculpté dans Blender. Eau, effets et formes simples en code.

## 4. Où travailler

- Lire d'abord la mémoire du projet : elle dit quel ordinateur a la version de référence et comment y accéder.
- Un seul dossier : `CapComete/version-complete`. Sur le Mac : `CapComete`. Sur le PC : `CapComete`.
- Si une autre conversation modifie ce dossier en même temps, travailler dans une copie sur un autre port, puis n'ajouter que ses lignes aux fichiers partagés à jour. Sinon, travailler directement dedans.
- Avant de modifier les fichiers partagés, les copier dans `archives/avant-<nom>`.
- Ne pas arrêter un serveur ou un Blender qu'on n'a pas lancé. Le jeu de CapS tourne sur le port 3500.

## 5. Lire peu

Ne pas parcourir tout le code. Lire dans cet ordre, et s'arrêter dès que c'est clair :
1. la classe `Mini` à la fin de `game/minigames.js` ;
2. **un seul** jeu modèle, le plus proche, avec ses fichiers `game/`, `shared/` et `public/js/arenes/` ;
3. les lignes de ce jeu dans les fichiers partagés, avec `grep`.

| Le nouveau jeu ressemble à | Modèle | Fichiers |
|---|---|---|
| survie sur un plateau | Dalles fragiles | `dalles` |
| ramasser, frapper | Averse de pièces | `pluie`, `coup.js` |
| course, obstacles | Gare à la boule | `boule` |
| vue de face, plateformes | Saut de page | `page` |
| viser, points par zone | Vent de face | `vent` |
| équipes, surface à couvrir | Guerre de peinture | `peinture` |
| suivre un tracé, pourcentage | Pipi Picasso | `pipi` |
| marteler, passage chacun son tour, kill cam | Gaz à tous les étages | `prout` |

Certains fichiers ont des lignes très longues : chercher avec `grep`, puis couper avec `cut -c1-300`. Ne pas ouvrir `prout.js`, `room.js`, `main.js` ou `world.js` en entier.

## 6. Fichiers d'un mini-jeu

Choisir un identifiant court, `<id>`.

**À créer**
- `shared/<id>.js` : tous les réglages (durées, vitesses, points), utilisés par le serveur et l'affichage.
- `game/<id>.js` : règles et bots.
- `public/js/arenes/<id>.js` : décor, caméra, animations, sons. Au-delà d'environ 400 lignes, ranger les morceaux dans `public/js/arenes/<id>/`.
- `blender/<id>.py` : décor, exporté en `public/brume3d/<id>.json` et `.bin`.
- `test/<id>.js` : règles, puis parties entre bots à 2, 4 et 8.
- `tester-<nom>.command` et `tester-<nom>.cmd` : copier ceux d'un autre jeu, puis changer le titre et `?essai=<id>`.

**À compléter, en ajoutant seulement ses lignes**
- `game/minigames.js` : l'import et l'entrée dans `DEFS`.
- `shared/content.js` : l'entrée dans `MINIS` (`name`, `format`, `desc`, `action`).
- `public/js/arena.js` : l'import et la ligne dans `buildArena`.
- `public/js/main.js` : l'import, l'appel `load<Id>()` dans le `Promise.all`, et si besoin le chrono, le texte sous le chrono et l'unité du score.
- `LISEZMOI.md` : une ligne.

## 7. Côté règles (`game/<id>.js`)

L'objet exporté contient :
- `time` ; et selon le jeu `survival`, `teams`, `scored`, `fixed` (le jeu gère lui-même les déplacements), `bound` ou `square` (limites), `prelude` (durée de l'ouverture) ;
- `init(w)`, `support(w, p)`, `tick(w, dt)`, `action(w, p)`, `bot(w, p, dt)`, `extra(w)` ;
- au besoin `coup(w, p)` (deuxième bouton), `touche(w, p, d)` (touches affichées), `valeur(w, p)` (classement).

Le serveur décide de tout. `extra(w)` envoie à l'affichage le strict nécessaire, arrondi. Les événements passent par `w.fx.push([nom, x, z, ...])`. Un joueur se lit dans `w.players` : `x y z ix iz held press alive stun score skill auto`.

Les bots doivent être battables, faire des erreurs selon `p.skill`, et ne pas tous jouer pareil.

## 8. Côté affichage (`public/js/arenes/<id>.js`)

- `load<Id>` charge le décor avec `loadPack`, et `<id>Ready` dit s'il est prêt.
- `build<Id>(renderer)` renvoie `root`, `cam` et `update(extra, dt, people, world)`. Au besoin : `fx`, `reset`, `quitte`, `film` (caméra de cinéma), `vise`, `fov`, `musique`, `place` ou `tient` (positions des personnages), `seat` (place des éliminés).
- Une seule scène de cinéma réglable vaut mieux que plusieurs scènes copiées. Pour des variantes, faire varier des paramètres (taille, couleur, objet, trajectoire) avant d'écrire du code neuf.
- Réutiliser les personnages, l'anneau, les particules et les outils de son du jeu modèle.
- Regrouper les objets répétés avec `InstancedMesh`. Ne rien créer à chaque image. Le jeu doit rester fluide sur un MacBook Air M1.

## 9. Décor dans Blender

- Blender 4.5, jamais la 5. Commande : `blender -b --factory-startup --python <id>.py -- cuire`.
- Repartir de l'en-tête et de la fin de `blender/plage.py`, qui reprennent les outils communs. `atelier.py` donne les formes (`box`, `ball`, `tube`, `lathe`, `grid`), la lumière et l'export ; `doux.py` donne des objets déjà faits (sapin, rocher, tonneau, caisse, réverbère, champignon, barque...).
- Réutiliser ces objets avant d'en sculpter de nouveaux.
- Faire d'abord un essai rapide en basse qualité, corriger tout en une fois, puis une seule cuisson finale. Sur le Mac, la cuisson est nettement plus lente que sur le PC.

## 10. Vérifier sans gaspiller

1. `node test/<id>.js`, puis `npm test` une fois à la fin.
2. À l'écran, avec `http://localhost:<port>/?essai=<id>&total=8` : au plus 4 captures bien choisies (ouverture, jeu, moment fort, victoire). Regarder aussi à 2 joueurs si la disposition change.
3. Noter tous les défauts, les corriger ensemble, puis revérifier une seule fois.
4. Vérifier que l'entraînement laisse bien bouger les personnages.

Ne pas relancer des tests déjà passés si rien n'a changé. Ne pas lancer de sous-agents. Pas de longs messages d'avancement.

## 11. Livrer

Message court à CapS :
- comment le lancer : fermer la fenêtre noire du jeu, puis ouvrir le lanceur ;
- le jeu en 3 à 5 lignes ;
- ce qui a été choisi à sa place ;
- ce qui n'a pas été vérifié : les sons ne peuvent pas être écoutés, la fluidité se juge sur son écran ;
- une demande : envoyer **toutes ses remarques en un seul message**.

Joindre une ou deux captures. Ne dire « fini » que lorsque CapS le dit.

## 12. Retouches et conversation trop longue

- Une conversation par jeu. Pour une retouche, n'ouvrir que les fichiers de ce jeu, en commençant par `shared/<id>.js` : beaucoup de réglages y sont.
- Traiter toutes les remarques en un passage, avec une seule série de tests.
- Prévenir CapS quand la conversation devient trop longue : après environ 4 séries de retouches, ou dès que son début a été résumé. Écrire alors dans la mémoire du projet l'état du jeu, les choix validés et ce qui reste à faire, puis proposer de repartir dans une nouvelle conversation.
- Quand un jeu est fini, noter en deux lignes dans la mémoire ce qui a plu ou déplu et qui servira aux suivants.
