// Gros fichiers livrés en plusieurs morceaux sur le PC (nom.part1de3, nom.part2de3...) : recollés au lancement du jeu, puis les morceaux sont retirés.
// Rien ne se passe tant qu'il en manque un.
import { appendFileSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs';
import path from 'node:path';

export function recoller(dossier) {
  let noms; try { noms = readdirSync(dossier); } catch { return; }
  for (const nom of noms) {
    const m = nom.match(/^(.+)\.part1de(\d+)$/); if (!m) continue; const liste = Array.from({ length: +m[2] }, (_, i) => path.join(dossier, `${m[1]}.part${i + 1}de${m[2]}`)); if (!liste.every((f) => noms.includes(path.basename(f)))) continue;
    const but = path.join(dossier, m[1]), essai = `${but}.encours`;
    try { rmSync(essai, { force: true }); for (const f of liste) appendFileSync(essai, readFileSync(f)); renameSync(essai, but); for (const f of liste) rmSync(f); console.log(`${m[1]} : prêt`); } catch (e) { console.warn(`${m[1]} : morceaux non recollés.`, e.message); }
  }
}
