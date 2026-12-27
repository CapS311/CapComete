// Après un mini-jeu essayé : l'encadré d'avis, et le choix de la suite.
import { MINIS } from '/shared/content.js';
import { NOTES, AVIS_MAX } from '/shared/avis.js';
import { h, ecrire } from './commun.js';
import { jouables, boutonsMarque } from './galerie.js';

export function creerAvis(G) {
  let ici = null; // l'encadré affiché : il garde son texte quand l'écran est redessiné
  function neuf(r) {
    let note = null, part = false; const a = { r };
    const etat = h('p.etat-avis', { role: 'status' }), change = () => { envoi.disabled = !plein(); if (plein()) ecrire(etat, ''); };
    const zone = (k, titre, aide) => { const el = h('textarea', { rows: 2, maxLength: AVIS_MAX, placeholder: aide, oninput: () => change() }); el.dataset.k = `avis-${k}`; el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) envoyer(); }); return [el, h('label', {}, h('b', {}, titre), el)]; };
    const [bien, labelBien] = zone('bien', 'Ce qui va', 'Ce que tu gardes'), [mal, labelMal] = zone('mal', 'Ce qui ne va pas', 'Bugs, règles, décor, vitesse…');
    const notes = Object.entries(NOTES).filter(([k]) => k !== 'valide').map(([k, l]) => { const b = h(`button.pick.n-${k}`, { 'aria-pressed': false, onclick: () => { note = note === k ? null : k; marquer(); change(); } }, l); b.cle = k; b.dataset.k = `note-${k}`; return b; });
    const marquer = () => { for (const b of notes) b.setAttribute('aria-pressed', b.cle === note); };
    const plein = () => !!(note || bien.value.trim() || mal.value.trim());
    function envoyer() { if (!plein()) return; G.say('avis', { jeu: r.id, note, bien: bien.value, mal: mal.value }); a.attente = [note, bien.value, mal.value]; note = null; bien.value = mal.value = ''; marquer(); change(); ecrire(etat, 'Envoi…'); }
    a.recu = (ok) => { // un envoi raté rend son texte
      if (!a.attente) return; if (!ok) { const [n, b, m] = a.attente; note ??= n; bien.value ||= b; mal.value ||= m; marquer(); change(); } a.attente = null; ecrire(etat, ok ? 'C’est noté, merci !' : 'L’avis n’a pas pu être enregistré. Réessaie.');
    };
    const suite = (v, id) => { if (part) return; part = true; envoyer(); G.say('suite', { v, id }); }; // un texte pas encore envoyé part avec
    const envoi = h('button.btn.small', { disabled: true, onclick: envoyer }, 'Envoyer l’avis'); envoi.dataset.k = 'avis-envoi';
    const pied = h('footer'), decision = h('div.decision', { role: 'group', 'aria-label': 'Garder ou supprimer ce jeu' }); a.envoyer = envoyer;
    a.el = h('section.panel.avis', { 'aria-label': 'Ton avis' }, h('h2', {}, 'Ton avis sur ce jeu'), decision, h('div.seg', { role: 'group', 'aria-label': 'Note' }, notes), h('div.textes', {}, labelBien, labelMal), h('div.envoi', {}, etat, envoi), pied);
    a.maj = () => {
      const hote = G.st.host === G.me, marque = G.marques[r.id] ?? null; if (hote !== a.hote || marque !== a.marque) { a.marque = marque; decision.hidden = !hote; decision.replaceChildren(...(hote ? boutonsMarque(G, r.id, true) : [])); }
       if (a.hote === hote) return; a.hote = hote;
      const l = jouables(G.st), suivant = l[(l.indexOf(r.id) + 1) % l.length], b = (k, cls, faire, ...t) => { const x = h(`button.btn${cls}`, { onclick: faire }, ...t); x.dataset.k = `suite-${k}`; return x; };
      pied.replaceChildren(...(hote ? [b('encore', '.alt', () => suite('encore'), 'Rejouer'), b('liste', '.alt', () => suite('liste'), 'Tous les jeux'), b('suivant', '.suivant', () => suite('suivant', suivant), h('small', {}, 'Suivant'), MINIS[suivant].name)] : [h('p.note', {}, 'L’hôte choisit la suite.')]));
    };
    return a;
  }
  return {
    panneau(r) { if (ici?.r !== r) ici = neuf(r); ici.maj(); return ici.el; },
    // Les résultats ont quitté l'écran : un avis commencé est envoyé, jamais perdu.
    surveiller(r) { if (ici && ici.r !== r) { ici.envoyer(); ici = null; } },
    recu(ok) { ici?.recu(ok); },
  };
}
