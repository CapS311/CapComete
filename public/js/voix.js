// Voix enregistrées des amis : une par moment. Jamais plus de deux à la fois, et un même joueur attend un peu avant de reparler.
import { PERSOS } from '/shared/personnages.js';
import { atelierSon } from './audio.js';

const sons = new Map(), dernier = new Map(); let enCours = 0;
function charger(id, moment) { const cle = `${id}/${moment}`; if (!sons.has(cle)) sons.set(cle, fetch(`/voix/${cle}.mp3`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => atelierSon().ctx.decodeAudioData(b)).catch(() => null)); return sons.get(cle); }
export function preparerVoix(joueurs) { if (atelierSon()) for (const id of new Set(joueurs.map((p) => p.perso).filter(Boolean))) for (const m of PERSOS.find((p) => p.id === id)?.voix ?? []) charger(id, m); }
// chance : pour les moments fréquents ; fort : moment important, qui passe même si le joueur vient de parler.
export async function voix(p, moment, { chance = 1, fort = false } = {}) {
  const S = atelierSon(); if (!S || !p?.perso || !PERSOS.find((q) => q.id === p.perso)?.voix.includes(moment) || Math.random() > chance) return;
  const t = performance.now(); if (enCours >= 2 || (!fort && t - (dernier.get(p.pid) ?? -1e9) < 2600)) return; dernier.set(p.pid, t); enCours++;
  const b = await charger(p.perso, moment); if (!b || performance.now() - t > 1200) { enCours--; return; }
  const s = S.ctx.createBufferSource(), g = S.ctx.createGain(); s.buffer = b; g.gain.value = 1.5; s.connect(g).connect(S.master); s.onended = () => { enCours--; }; s.start();
}
