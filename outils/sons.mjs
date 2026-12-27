// Range les bruitages cités dans public/js/banque.js en deux paquets : public/sons/base.bin (toujours chargé) et mini.bin (au premier mini-jeu).
// Usage : node outils/sons.mjs <dossier des mp3>. Pour ajouter un son : le citer dans banque.js, puis relancer. Les mp3 absents du dossier sont repris des paquets actuels.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { TABLE, AMBIANCES } from '../public/js/banque.js';
const dossier = process.argv[2], sortie = new URL('../public/sons/', import.meta.url), anciens = new Map();
for (const n of ['base', 'mini']) { const u = new URL(`${n}.bin`, sortie); if (!existsSync(u)) continue; const b = readFileSync(u), l = b.readUInt32LE(0); for (const [f, [d, t]] of Object.entries(JSON.parse(b.subarray(4, 4 + l)))) anciens.set(f, b.subarray(4 + l + d, 4 + l + d + t)); }
const noms = (g) => Object.values(TABLE[g]).flat().flatMap((c) => c.split(' ')[0].split('|'));
const base = new Set([...noms('base'), ...Object.values(AMBIANCES).flat().map((c) => c.split(' ')[0])]), mini = new Set(Object.keys(TABLE).filter((g) => g !== 'base').flatMap(noms).filter((f) => !base.has(f)));
for (const [n, liste] of [['base', base], ['mini', mini]]) {
  const index = {}, morceaux = []; let d = 0;
  for (const f of [...liste].sort()) { const c = dossier && `${dossier}/${f}.mp3`, b = c && existsSync(c) ? readFileSync(c) : anciens.get(f); if (!b) throw new Error(`Son introuvable : ${f}`); index[f] = [d, b.length]; d += b.length; morceaux.push(b); }
  const tete = Buffer.from(JSON.stringify(index)), l = Buffer.alloc(4); l.writeUInt32LE(tete.length); writeFileSync(new URL(`${n}.bin`, sortie), Buffer.concat([l, tete, ...morceaux])); console.log(n, liste.size, 'sons', Math.round(d / 1024), 'Ko');
}
