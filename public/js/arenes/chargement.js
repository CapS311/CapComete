// Décors des mini-jeux, chargés au moment où l'on en a besoin : dès l'annonce, pendant que le rideau se ferme.
import { loadBousculade } from './bousculade.js';
import { loadDalles } from './dalles.js';
import { loadPluie } from './pluie.js';
import { loadPhare } from './phare.js';
import { loadCouleur } from './couleur.js';
import { loadPeinture } from './peinture.js';
import { loadProut } from './prout.js';
import { loadBoule } from './boule.js';
import { loadVent } from './vent.js';
import { loadVolee } from './volee.js';
import { loadExtincteur } from './extincteur.js';
import { loadHockey } from './hockey.js';
import { loadBain } from './bain.js';
import { loadCourse } from './course.js';
import { loadChat } from './chat.js';
import { loadFoudre } from './foudre.js';
import { loadSlip } from './slip.js';
import { loadLiane } from './liane.js';
import { loadNeige } from './neige.js';
import { loadMetro } from './metro.js';
import { loadMoches } from './moches.js';
import { loadRot } from './rot.js';
import { loadTrone } from './trone.js';
import { loadPerruque } from './perruque.js';
import { loadAscenseur } from './ascenseur.js';
import { loadFromage } from './fromage.js';
import { loadFiente } from './fiente.js';
import { loadTransat } from './transat.js';
import { loadCanons } from './canons.js';
import { loadNez } from './nez.js';
import { loadLivraison } from './livraison.js';
import { loadBeton } from './beton.js';
import { loadMenteur } from './menteur.js';
import { loadPeluches } from './peluches.js';
import { loadCaddie } from './caddie.js';
import { loadTonneaux } from './tonneaux.js';
import { loadPanne } from './panne.js';
import { loadLucioles } from './lucioles.js';
import { loadCache } from './cache.js';
import { loadPipi } from './pipi.js';

// identifiant du mini-jeu : [chargement, fichiers]
const DECORS = {
  bousculade: [loadBousculade, ['bousculade']],
  dalles: [loadDalles, ['dalles']],
  pluie: [loadPluie, ['pluie']],
  rayon: [loadPhare, ['phare']],
  couleur: [loadCouleur, ['couleur']],
  peinture: [loadPeinture, ['peinture']],
  prout: [loadProut, ['paris', 'prout', 'gags']],
  boule: [loadBoule, ['boule']],
  vent: [loadVent, ['vent', 'maillot']],
  volee: [loadVolee, ['volee', 'dalles']],
  extincteur: [loadExtincteur, ['avenue', 'extincteur', 'gags']],
  hockey: [loadHockey, ['hockey']],
  bain: [loadBain, ['bain']],
  course: [loadCourse, ['course']],
  chat: [loadChat, ['chat']],
  foudre: [loadFoudre, ['foudre']],
  slip: [loadSlip, ['slip']],
  liane: [loadLiane, ['liane']],
  neige: [loadNeige, ['neige']],
  metro: [loadMetro, ['metro']],
  moches: [loadMoches, ['moches']],
  rot: [loadRot, ['rot']],
  trone: [loadTrone, ['trone']],
  perruque: [loadPerruque, ['perruque']],
  ascenseur: [loadAscenseur, ['ascenseur']],
  fromage: [loadFromage, ['fromage']],
  fiente: [loadFiente, ['fiente']],
  transat: [loadTransat, ['transat', 'vent']],
  canons: [loadCanons, ['canons']],
  nez: [loadNez, ['nez']],
  livraison: [loadLivraison, ['livraison']],
  beton: [loadBeton, ['beton']],
  menteur: [loadMenteur, ['menteur']],
  peluches: [loadPeluches, ['peluches']],
  caddie: [loadCaddie, ['caddie']],
  tonneaux: [loadTonneaux, ['tonneaux']],
  panne: [loadPanne, ['panne']],
  lucioles: [loadLucioles, ['lucioles']],
  cache: [loadCache, ['cache']],
  pipi: [loadPipi, ['pipi']],
};
const finis = new Set(), enCours = new Map();
export const prete = (id) => !DECORS[id] || finis.has(id);
export function charger(id) {
  if (prete(id)) return Promise.resolve();
  if (!enCours.has(id)) enCours.set(id, DECORS[id][0]().catch((e) => console.warn(`Décor ${id} indisponible, version simple utilisée.`, e)).then(() => { finis.add(id); enCours.delete(id); }));
  return enCours.get(id);
}
// Par internet ou en Wi-Fi : les fichiers sont pris d'avance, un par un, dans la réserve du navigateur. Inutile sur l'ordinateur qui héberge la partie.
export async function prechauffer() {
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return;
  await new Promise((f) => setTimeout(f, 3000));
  for (const nom of new Set(Object.values(DECORS).flatMap((d) => d[1]))) for (const ext of ['json', 'bin']) try { await (await fetch(`/brume3d/${nom}.${ext}`, { priority: 'low' })).blob(); } catch { return; }
}
