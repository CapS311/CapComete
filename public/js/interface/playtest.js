// Playtest de la map : la liste des cases à essayer, puis l'avis sur celle qu'on vient de voir. Pendant l'essai, il ne reste qu'une petite barre pour l'arrêter.
import { TESTS, trouver, nomIssue } from '/shared/playtest.js';
import { NOTES, AVIS_MAX } from '/shared/avis.js';
import { h, ecrire, montrer } from './commun.js';

const bouton = (k, cls, faire, ...t) => { const b = h(`button.${cls}`, { onclick: faire }, ...t); b.dataset.k = `pt-${k}`; return b; };
const nomDe = (t) => { const i = t && !t.clic ? nomIssue(t.id, t.issue) : null; return t ? `${trouver(t.id)?.nom ?? ''}${i ? ` : ${i[0].toLowerCase()}${i.slice(1)}` : ''}` : ''; };

export function creerPlaytest(G, { carte, atelier }) {
  const el = document.getElementById('playtest'); let ouvert = null, vu = '', haut = 0, avis = null, faits = {}; // ouvert : la case dont on choisit l'issue
  const banc = () => (G.st?.phase !== 'lobby' && G.st?.banc) || null, hote = () => G.st.host === G.me, libre = () => !!banc()?.libre && hote();
  function lancer(o) { if (!libre()) return; avis?.envoyer(); if (G.world.overview) carte(); G.say('tester', o); }

  // L'avis sur le dernier essai. Un texte commencé part tout seul quand on lance autre chose.
  function neuf(t) {
    let note = null, attente = null; const etat = h('p.etat-avis', { role: 'status' });
    const zone = (k, titre, aide) => { const z = h('textarea', { rows: 2, maxLength: AVIS_MAX, placeholder: aide, oninput: () => change() }); z.dataset.k = `pt-${k}`; z.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) envoyer(); }); return [z, h('label', {}, h('b', {}, titre), z)]; };
    const [bien, lBien] = zone('bien', 'Ce qui va', 'Ce que tu gardes'), [mal, lMal] = zone('mal', 'Ce qui ne va pas', 'Animation, vitesse, texte…');
    const notes = Object.entries(NOTES).map(([k, l]) => { const b = bouton(`note-${k}`, `pick.n-${k}`, () => { note = note === k ? null : k; marquer(); change(); }, l); b.cle = k; return b; });
    const marquer = () => { for (const b of notes) b.setAttribute('aria-pressed', b.cle === note); }, plein = () => !!(note || bien.value.trim() || mal.value.trim()), change = () => { envoi.disabled = !plein(); if (plein()) ecrire(etat, ''); };
    function envoyer() { if (!plein()) return; G.say('avisCase', { id: t.id, issue: t.clic ? null : t.issue, node: t.node, note, bien: bien.value, mal: mal.value }); attente = [note, bien.value, mal.value]; note = null; bien.value = mal.value = ''; marquer(); change(); ecrire(etat, 'Envoi…'); }
    const envoi = bouton('envoi', 'btn.small', envoyer, 'Envoyer l’avis'); envoi.disabled = true; marquer();
    const rejoue = bouton('encore', 'btn.small.alt', () => lancer(t.clic ? { node: t.node } : { id: t.id, issue: t.issue, node: t.node }), 'Rejouer');
    return { t, envoyer, el: h('section.avis', { 'aria-label': 'Ton avis' }, h('header', {}, h('h3', {}, nomDe(t)), rejoue), h('div.seg', { role: 'group', 'aria-label': 'Note' }, notes), h('div.textes', {}, lBien, lMal), h('div.envoi', {}, etat, envoi)),
      recu(ok) { if (!attente) return; if (!ok) { note ??= attente[0]; bien.value ||= attente[1]; mal.value ||= attente[2]; marquer(); change(); } attente = null; ecrire(etat, ok ? 'C’est noté, merci !' : 'L’avis n’a pas pu être enregistré. Réessaie.'); } };
  }

  function liste() {
    const carteDe = (t) => {
      const f = faits[t.id], choix = t.issues.length > 1, la = ouvert === t.id;
      const b = bouton(t.id, 'pick.case-test', () => { if (!choix) return lancer({ id: t.id }); ouvert = la ? null : t.id; vu = ''; G.render(); }, h('i.jeton', { c: t.color }, t.glyph), h('b', {}, t.nom), f ? h(`em.n-${f}`, { title: `Dernier avis : ${NOTES[f] ?? 'écrit'}` }) : null); if (choix) b.setAttribute('aria-expanded', la);
      return [b, la ? h('div.issues', {}, t.issues.map(([k, l]) => bouton(`${t.id}-${k}`, 'pick', () => lancer({ id: t.id, issue: k }), l))) : null];
    };
    const groupe = (titre, g) => [h('h3', {}, titre), h('div.cases-test', {}, TESTS.filter((t) => t.genre === g).map(carteDe))];
    return h('div.defile', { onscroll: (e) => { haut = e.currentTarget.scrollTop; } }, avis?.el, ...groupe('Les cases', 'case'), ...groupe('Les lieux et rencontres', 'lieu'));
  }

  return {
    get libre() { return libre() && !atelier().ouvert; }, set faits(f) { faits = f; vu = ''; }, lancer, recu(ok) { avis?.recu(ok); },
    maj() {
      if (G.veutAtelier && libre()) { G.veutAtelier = false; atelier().ouvrir(); }
      const b = banc(), oui = !!b && hote(); montrer(el, oui); document.body.classList.toggle('playtest', !!b); document.body.classList.toggle('playtest-libre', !!b?.libre && oui); if (!oui) { if (!b) { avis = null; ouvert = null; } vu = ''; return; }
      const cle = JSON.stringify([b, ouvert, !!G.world.overview]); if (cle === vu && el.childElementCount) return; vu = cle; const y = haut;
      if (!b.libre) { el.replaceChildren(h('div.sheet.barre-test', {}, h('b', {}, nomDe(b.test)), bouton('stop', 'btn.small', () => G.say('couper', { quoi: 'arreter' }), 'Arrêter l’essai'))); return; }
      if (b.test && JSON.stringify(avis?.t) !== JSON.stringify(b.test)) { avis = neuf(b.test); haut = 0; }
      if (G.world.overview) { el.replaceChildren(h('div.sheet.barre-test', {}, bouton('liste', 'btn.small', carte, 'Retour à la liste'))); return; }
      const garde = document.activeElement?.closest?.('.avis') === avis?.el && avis ? document.activeElement : null, l = liste();
      el.replaceChildren(h('section.sheet.panneau-test', {}, h('header', {}, h('h2', {}, 'Playtest'), bouton('jour', 'btn.small.alt', () => G.say('jourNuit'), b.jour ? 'Passer la nuit' : 'Passer le jour'), bouton('quitter', 'btn.small.alt', () => { avis?.envoyer(); G.say('couper', { quoi: 'quitter' }); }, 'Quitter')),
        h('p.aide-test', {}, 'Clique sur une case de la map, ou choisis ici.'), l, h('div.bas-test', {}, bouton('carte', 'btn', carte, 'Choisir sur la carte'), bouton('atelier', 'btn.alt', () => { avis?.envoyer(); atelier().ouvrir(); }, 'PNJ et décors'))));
      l.scrollTop = avis && y !== haut ? 0 : y; garde?.focus();
    },
  };
}
