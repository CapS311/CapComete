# Cap Comète

Party game de plateau en 3D, dans le navigateur, de 2 à 8 joueurs, sur le même écran ou en ligne. Créé par CapS avec Claude, pour jouer entre amis.

**Copie du 26 décembre 2026, au soir.** Tests passés sur cette version. « Caddie qui rit » est retiré du tirage des cases Objet, le temps de trouver pourquoi il plante.

## Jouer
1. Installe [Node.js](https://nodejs.org) (version LTS).
2. Télécharge ce dépôt : bouton **Code**, puis **Download ZIP**.
3. Mac : `jouer.command`. Windows : `jouer.cmd`. Sinon : `npm install`, puis `npm start`.

Le premier lancement a besoin d'internet.

## Dans ce dépôt
- `game`, `shared`, `server.js` : règles, bots et serveur
- `public` : affichage, sons et décors 3D
- `blender` : scripts qui fabriquent les décors
- `test` : `npm test`
- `LISEZMOI.md` : guide détaillé, mini-jeu par mini-jeu
- `docs` : conversations avec Claude (version publique), idées de mini-jeux et skills

Le personnage « CapS » (`public/brume3d/perso_arth*`) et ses voix (`public/voix/arth`) représentent une vraie personne : ne pas les réutiliser.
