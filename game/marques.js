// Décision de l'hôte sur chaque mini-jeu, gardée dans sauvegardes/marques-mini-jeux.json : « valide » (on n'y touche plus) ou « supprimer » (à retirer à la prochaine passe de corrections). Un jeu sans décision n'y figure pas.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { MARQUES } from '../shared/avis.js';

let fichier = null, liste = {}; // id du jeu -> { marque, nom, par, date }
const ecrireFichier = (l) => { if (!fichier) return; mkdirSync(path.dirname(fichier), { recursive: true }); writeFileSync(`${fichier}.encours`, `${JSON.stringify(l, null, 2)}\n`); renameSync(`${fichier}.encours`, fichier); };

// notes : les dernières notes des avis. Au tout premier lancement, un jeu déjà noté « validé » garde sa validation.
export function ouvrirMarques(f, notes = {}) {
  fichier = f; liste = {};
  try { liste = JSON.parse(readFileSync(f, 'utf8')); return; } catch (e) {
    if (e.code !== 'ENOENT') { console.error('Décisions illisibles, mises de côté :', e.message); try { renameSync(f, `${f}.abime`); } catch { /* rien à garder */ } return; }
  }
  for (const [id, n] of Object.entries(notes)) if (n === 'valide') liste[id] = { marque: 'valide', date: new Date().toISOString() };
  if (Object.keys(liste).length) try { ecrireFichier(liste); } catch (e) { console.error('Décisions non enregistrées :', e.message); }
}
export const marques = () => Object.fromEntries(Object.entries(liste).map(([id, m]) => [id, m.marque]));
// marque : « valide », « supprimer », ou null pour annuler. Rend false si rien n'a pu être enregistré.
export function marquer(id, marque, { nom = '', par = '' } = {}) {
  const l = { ...liste }; if (marque === null) delete l[id]; else if (Object.hasOwn(MARQUES, String(marque))) l[id] = { marque, nom, par, date: new Date().toISOString() }; else return false;
  try { ecrireFichier(l); } catch (e) { console.error('Décision non enregistrée :', e.message); return false; }
  liste = l; return true;
}
