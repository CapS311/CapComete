// Réglages du son, dans le panneau du bouton du coin et dans les paramètres du menu (pause.js) : volume de la musique, volume des bruitages, tout couper, et choix de la musique. Chaque joueur a ses réglages.
import { STYLES } from '../musiques.js';
import { sfx, volume, regleVolume, toggleMute, isMuted, musiqueChoisie, choisirMusique, enLecture } from '../audio.js';

export function reglagesSon(h, change) {
  const barre = (quoi, nom) => {
    const pct = h('output', {}), b = h('input', { type: 'range', min: 0, max: 100, step: 1, 'aria-label': `Volume : ${nom}` });
    b.addEventListener('input', () => { regleVolume(quoi, b.value / 100); peindre(); change(); });
    b.addEventListener('change', () => { if (quoi === 'bruitages') sfx('coin'); }); // un son d'essai quand on lâche la barre
    return { el: h('label.barre-son', {}, h('b', {}, nom), b, pct), peindre() { const v = Math.round(volume(quoi) * 100); if (+b.value !== v) b.value = v; b.style.setProperty('--v', `${v}%`); pct.textContent = `${v} %`; } };
  };
  const barres = [barre('musique', 'Musique'), barre('bruitages', 'Bruitages et voix')];
  const muet = h('button.pick', { onclick: () => { toggleMute(); peindre(); change(); } });
  const ligne = (c, nom, sous) => { const b = h('button.morceau', { type: 'button', role: 'radio', onclick: () => { choisirMusique(c); peindre(); } }, h('span', {}, nom), sous ? h('small', {}, sous) : null); b.c = c; return b; };
  const lignes = [ligne('auto', 'Automatique', 'Lofi, selon le lieu')], listes = [lignes[0]];
  for (const s of STYLES) { const l = [ligne(`style:${s.id}`, `Tout : ${s.nom}`), ...s.morceaux.map((m) => ligne(m.f, m.nom))]; lignes.push(...l); listes.push(h('h3', {}, s.nom), ...l); }
  const liste = h('div.morceaux', { role: 'radiogroup', 'aria-label': 'Musique du jeu' }, listes);
  function peindre() {
    for (const b of barres) b.peindre(); muet.textContent = isMuted() ? 'Remettre le son' : 'Tout couper'; muet.setAttribute('aria-pressed', isMuted()); for (const b of barres) b.el.classList.toggle('coupe', isMuted());
    const c = musiqueChoisie(), f = enLecture(); for (const l of lignes) { l.setAttribute('aria-checked', l.c === c); l.classList.toggle('joue', l.c === f); }
  }
  return { muet, barres: barres.map((b) => b.el), liste, peindre, choisie: () => lignes.find((l) => l.c === musiqueChoisie()) };
}

export function creerSon(h, bouton, change) {
  const { muet, barres, liste, peindre, choisie } = reglagesSon(h, change);
  const el = h('div.panneau-son', { role: 'dialog', 'aria-label': 'Son et musique', hidden: true }, h('header', {}, h('h2', {}, 'Son'), muet), barres, h('h2', {}, 'Choix du morceau'), liste);
  let tic = 0;
  const dehors = (e) => { if (!el.contains(e.target) && !bouton.contains(e.target)) fermer(); };
  const echap = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } };
  function fermer() { if (el.hidden) return; el.hidden = true; bouton.classList.remove('actif'); clearInterval(tic); removeEventListener('pointerdown', dehors, true); removeEventListener('keydown', echap, true); if (el.contains(document.activeElement)) document.activeElement.blur(); }
  function ouvrir() {
    if (!el.hidden) return fermer();
    el.hidden = false; bouton.classList.add('actif'); peindre(); choisie()?.scrollIntoView({ block: 'nearest' }); tic = setInterval(peindre, 500); addEventListener('pointerdown', dehors, true); addEventListener('keydown', echap, true);
  }
  el.addEventListener('keydown', (e) => e.stopPropagation()); // les flèches règlent la barre sans bouger le personnage
  return { el, ouvrir, fermer };
}
