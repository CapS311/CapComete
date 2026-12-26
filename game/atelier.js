// Atelier de la map : les demandes de CapS sur chaque personnage et chaque décor, gardées dans sauvegardes/atelier-map.jsonl (une demande par ligne, la plus récente en bas ; pour un même id, la dernière remplace les autres). Les photos vont dans sauvegardes/atelier-map/.
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { element, endroit, quartierDe, QUARTIERS, DECISIONS, FICHE_MAX } from '../shared/atelier.js';
import { persoValide } from '../shared/personnages.js';

const PHOTO_MAX = 4e6, ATTENTE = 60000;
let fichier = null; const fiches = {}, photos = new Map(); // photos : jeton -> fichier attendu
const texte = (t, n = FICHE_MAX) => String(t ?? '').trim().slice(0, n), nombres = (l, n) => (Array.isArray(l) && l.length === n && l.every(Number.isFinite) ? l.map((v) => Math.round(v * 100) / 100) : null);
const retenir = (f) => { if (typeof f?.id === 'string') fiches[f.id] = f; };

export function ouvrirAtelier(f) {
  fichier = f; let lignes = []; try { lignes = readFileSync(f, 'utf8').split('\n'); } catch { /* aucune demande pour l'instant */ }
  for (const l of lignes) if (l.trim()) try { retenir(JSON.parse(l)); } catch { /* ligne abîmée : les autres restent lisibles */ }
}
export const fichesMap = () => fiches;
// Rend { ok, jeton } : le jeton sert une seule fois, pour envoyer la photo de la vue.
export function noterFiche(m, par) {
  const e = element(m.id), l = e ? null : endroit(m.id); if (!e && !l) return null; const date = new Date().toISOString();
  const f = { date, id: m.id, nom: e?.nom ?? 'Un endroit de la map', genre: e?.genre ?? 'lieu', quartier: QUARTIERS[e?.zone ?? quartierDe(...l)], par, decision: Object.hasOwn(DECISIONS, String(m.decision)) ? m.decision : null, nouveauNom: texte(m.nouveauNom, 40), perso: persoValide(m.perso), couleur: Number.isInteger(m.couleur) && m.couleur >= 0 && m.couleur < 8 ? m.couleur : null, look: texte(m.look), dit: texte(m.dit), role: texte(m.role), changer: texte(m.changer), exemplaire: Number.isInteger(m.exemplaire) ? m.exemplaire : null, position: nombres(m.position, 3), vue: nombres(m.vue, 6), photo: null };
  let jeton = null; if (m.photo) { f.photo = `${date.slice(0, 19).replace(/[T:]/g, '-')}-${m.id.replace(/[^a-z0-9-]+/gi, '_')}.jpg`; jeton = randomBytes(12).toString('hex'); }
  try { if (fichier) { mkdirSync(path.dirname(fichier), { recursive: true }); appendFileSync(fichier, `${JSON.stringify(f)}\n`); } } catch (err) { console.error('Demande non enregistrée :', err.message); return { ok: false, jeton: null }; }
  retenir(f); if (jeton) { photos.set(jeton, f.photo); setTimeout(() => photos.delete(jeton), ATTENTE).unref(); } return { ok: true, jeton };
}
// Photo envoyée par la page : un JPEG, avec un jeton encore valable. Rend le code de réponse HTTP.
export async function recevoirPhoto(req, jeton) {
  const nom = photos.get(jeton); if (!nom || !fichier) return 404; photos.delete(jeton);
  const l = []; let n = 0; for await (const b of req) { n += b.length; if (n > PHOTO_MAX) return 413; l.push(b); }
  const image = Buffer.concat(l); if (image[0] !== 0xff || image[1] !== 0xd8) return 415;
  const dossier = path.join(path.dirname(fichier), 'atelier-map'); mkdirSync(dossier, { recursive: true }); await writeFile(path.join(dossier, nom), image); return 204;
}
