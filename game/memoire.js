// Ce que Gaz à tous les étages retient d'une partie à l'autre : le record de burgers, et les animations déjà vues, pour ne pas revoir les mêmes.
// Gardé dans un fichier de cet ordinateur dès que server.js appelle ouvrir() ; sinon (tests), seulement en mémoire.
import { mkdirSync, readFileSync, writeFile } from 'node:fs';
import path from 'node:path';

let fichier = null, M = { record: null, sacs: {} }, attente = null;
const liste = (s) => Array.isArray(s) && s.every((v) => Number.isInteger(v) && v >= 0);
export function ouvrir(f) {
  fichier = f; try { mkdirSync(path.dirname(f), { recursive: true }); const d = JSON.parse(readFileSync(f, 'utf8')), r = d.record; M = { record: r && Number.isFinite(r.burgers) ? { burgers: r.burgers, nom: String(r.nom ?? '').slice(0, 24) } : null, sacs: Object.fromEntries(Object.entries(d.sacs ?? {}).filter(([, s]) => liste(s))) }; } catch { /* premier lancement */ }
}
function garder() { if (!fichier || attente) return; attente = setTimeout(() => { attente = null; writeFile(fichier, JSON.stringify(M), () => {}); }, 300); attente.unref?.(); }
export const record = () => M.record;
export function nouveauRecord(burgers, nom) { if (M.record && burgers <= M.record.burgers) return; M.record = { burgers, nom }; garder(); }
// Tire une animation parmi n : toutes passent une fois avant qu'une seule revienne.
export function tirer(cle, n) {
  let s = (M.sacs[cle] ?? []).filter((v) => v < n); const der = M.sacs[`${cle}:vu`]?.[0];
  if (!s.length) { s = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } if (n > 1 && s.at(-1) === der) s.unshift(s.pop()); }
  const v = s.pop(); M.sacs[cle] = s; M.sacs[`${cle}:vu`] = [v]; garder(); return v;
}
