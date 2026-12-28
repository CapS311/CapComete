// L'heure du morceau. Le serveur la donne à peu près ; la musique, lancée d'après elle, devient ensuite la seule référence : les notes et le jugement suivent ce que le joueur entend.
import { atelierSon, reserver } from '../../audio.js';

const tampons = new Map(), maintenant = () => performance.now() / 1000;
const charger = (f, ctx) => { if (!tampons.has(f)) tampons.set(f, fetch(`/musique/${f}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).catch((e) => { console.warn(`Morceau ${f} indisponible.`, e); tampons.delete(f); return null; })); return tampons.get(f); };

export function horloge() {
  let morceau = null, tampon = null, demande = false, source = null, gain = null, depart = 0, releves = [], ecart = null, vu = null, recu = 0, T = null, image = 0, loin = 0, coupe = false;
  // Le son sort un peu après l'heure du contexte audio : ce retard est déduit, on juge ce qui est entendu.
  const sortie = (ctx) => ctx.outputLatency || ctx.baseLatency || 0;
  const arrete = () => { if (!source) return; const s = source; source = null; s.onended = null; try { s.stop(); } catch { /* pas encore partie */ } s.disconnect(); gain.disconnect(); gain = null; };
  function lance(ctx, sorti, t) {
    arrete(); const s = ctx.createBufferSource(), g = ctx.createGain(), m = morceau, quand = ctx.currentTime - sortie(ctx) - t; s.buffer = tampon; g.gain.value = m.vol ?? 2.4; s.connect(g).connect(sorti); // quand : instant du contexte où le morceau est à zéro
    if (quand > ctx.currentTime) s.start(quand, m.debut ?? 0); else { const deja = ctx.currentTime + 0.03 - quand; if (deja + (m.debut ?? 0) >= tampon.duration) { g.disconnect(); return; } s.start(ctx.currentTime + 0.03, (m.debut ?? 0) + deja); }
    s.onended = () => { if (source === s) arrete(); }; source = s; gain = g; depart = quand; loin = 0;
  }
  // Partie en pause ou fenêtre cachée : plus d'image, donc plus de musique.
  const garde = setInterval(() => { if (source && maintenant() - image > 0.35) { arrete(); releves = []; ecart = null; } }, 120);
  return {
    get T() { return T; }, get joue() { return !!source; },
    prepare(m) { if (morceau !== m) { morceau = m; tampon = null; demande = false; } reserver(true); const s = atelierSon(); if (s && !demande) { demande = true; charger(m.f, s.ctx).then((b) => { if (morceau === m) tampon = b; }); } },
    zero() { arrete(); releves = []; ecart = vu = T = null; coupe = false; },
    // snap : message du serveur ; t : son heure du morceau, ou null quand il n'y en a pas. À appeler à chaque image.
    avance(snap, t, dt) {
      const n = maintenant(); image = n; if (t === null) { if (T !== null) this.zero(); return null; }
      if (snap !== vu) { if (vu && n - recu > 0.4) { releves = []; ecart = null; } vu = snap; recu = n; releves.push([n, t - n]); while (releves.length > 1 && n - releves[0][0] > 1.6) releves.shift(); }
      if (n - recu > 0.4) { arrete(); return T; } // le serveur ne dit plus rien : on attend avec lui
      const mieux = Math.max(...releves.map((r) => r[1])); ecart = ecart === null || Math.abs(mieux - ecart) > 0.2 ? mieux : ecart + (mieux - ecart) * Math.min(1, dt * 2); const estime = n + ecart, s = atelierSon();
      if (s && tampon && !coupe) {
        if (!source && estime < (morceau.duree ?? 0)) lance(s.ctx, s.music, estime);
        if (source) { const a = s.ctx.currentTime - sortie(s.ctx) - depart; if (Math.abs(a - estime) > 0.2) loin += dt; else loin = 0; if (loin > 0.6) lance(s.ctx, s.music, estime); else { const p = T === null ? a : T + dt; T = Math.abs(a - p) > 0.06 ? a : p + (a - p) * Math.min(1, dt * 6); return T; } }
      }
      return T = estime;
    },
    // Note ratée : la musique s'étouffe un court instant.
    etouffe() { const s = atelierSon(); if (!gain || !s) return; const g = gain.gain, t = s.ctx.currentTime, v = morceau.vol ?? 2.4; g.cancelScheduledValues(t); g.setValueAtTime(v * 0.45, t); g.linearRampToValueAtTime(v, t + 0.28); },
    finit() { coupe = true; const s = atelierSon(); if (gain && s) { gain.gain.linearRampToValueAtTime(0, s.ctx.currentTime + 0.5); setTimeout(arrete, 600); } reserver(false); },
    ferme() { clearInterval(garde); arrete(); reserver(false); },
    // Pour vérifier la synchronisation (test/sync) : instant du contexte où le morceau est à zéro.
    get depart() { return depart; },
  };
}
