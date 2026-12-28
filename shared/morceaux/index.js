// Morceaux de Métro, boulot, solo !, tirés au hasard. Chaque morceau : fichier dans public/musique, tempo, durée jouée et une partition par instrument (guitare, batterie, basse, chant).
// debut : secondes sautées au début du fichier ; vol : volume. Un morceau rangé dans /musique/perso reste sur l'ordinateur qui héberge la partie : là où le fichier manque, il n'est pas proposé. secours : morceau joué seulement si aucun autre n'est là.
// Nouvelle chanson : python3 outils/morceaux/chanson.py (mode d'emploi en tête du fichier), puis une ligne ici.
import { backinblack } from './backinblack.js';
import { cinquantamila } from './cinquantamila.js';
import { dreams } from './dreams.js';
import { numb } from './numb.js';
import { terminus } from './terminus.js';

export const MORCEAUX = [terminus, cinquantamila, dreams, numb, backinblack];
