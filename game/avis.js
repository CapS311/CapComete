// Avis des joueurs, gardés dans sauvegardes/ : un avis par ligne, le plus récent en bas. Un carnet pour les mini-jeux (avis-mini-jeux.jsonl), un pour les cases de la map (avis-cases.jsonl).
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { NOTES, AVIS_MAX } from '../shared/avis.js';

const texte = (t) => String(t ?? '').trim().slice(0, AVIS_MAX);
// cle : le champ qui dit de quoi parle l'avis.
function carnet(cle) {
  let fichier = null; const faits = {}; // sujet -> dernière note donnée, ou « ecrit » pour un avis sans note
  const retenir = (a) => { if (typeof a?.[cle] === 'string') faits[a[cle]] = Object.hasOwn(NOTES, a.note ?? '') ? a.note : faits[a[cle]] ?? 'ecrit'; };
  return {
    faits: () => faits,
    ouvrir(f) {
      fichier = f; let lignes = []; try { lignes = readFileSync(f, 'utf8').split('\n'); } catch { /* aucun avis pour l'instant */ }
      for (const l of lignes) if (l.trim()) try { retenir(JSON.parse(l)); } catch { /* ligne abîmée : les autres restent lisibles */ }
    },
    // Rend 'vide', 'erreur' ou 'ok'.
    noter({ bien, mal, note, ...contexte }) {
      const a = { date: new Date().toISOString(), ...contexte, note: Object.hasOwn(NOTES, String(note)) ? note : null, bien: texte(bien), mal: texte(mal) };
      if (!a.note && !a.bien && !a.mal) return 'vide';
      try { if (fichier) { mkdirSync(path.dirname(fichier), { recursive: true }); appendFileSync(fichier, `${JSON.stringify(a)}\n`); } } catch (e) { console.error('Avis non enregistré :', e.message); return 'erreur'; }
      retenir(a); return 'ok';
    },
  };
}
const jeux = carnet('jeu');
export const ouvrirAvis = jeux.ouvrir, noterAvis = jeux.noter, avisFaits = jeux.faits, avisCases = carnet('case');
