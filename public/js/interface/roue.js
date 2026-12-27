// Roue d'emotes : huit parts autour d'un moyeu qui nomme celle qu'on vise. Sert en jeu (emotes.js) et dans le casier, pour la remplir (menus.js).
import { EMOTES } from '/shared/emotes.js';
import { PARTS } from '/shared/style.js';
import { h, trait } from './commun.js';

const NS = 'http://www.w3.org/2000/svg', TEINTES = ['#2f8fff', '#8a5be0', '#e8566b', '#d9791a', '#1f9d7a', '#2f8fff', '#8a5be0', '#d9791a'], TOUR = Math.PI * 2;
export const nomEmote = (id) => EMOTES.find((e) => e.id === id)?.nom ?? '';
// Part visée depuis le centre : la première est en haut, puis dans le sens des aiguilles.
export const partVisee = (x, y) => Math.round((Math.atan2(x, -y) / TOUR) * PARTS + PARTS) % PARTS;
const secteur = (i, R, r) => { const e = 0.022, a = ((i - 0.5) / PARTS) * TOUR + e, b = ((i + 0.5) / PARTS) * TOUR - e, p = (t, d) => `${(50 + Math.sin(t) * d).toFixed(2)} ${(50 - Math.cos(t) * d).toFixed(2)}`, c = (e * R) / r - e; return `M${p(a, R)}A${R} ${R} 0 0 1 ${p(b, R)}L${p(b - c, r)}A${r} ${r} 0 0 0 ${p(a + c, r)}Z`; };

// quand(i) : une part est choisie ; vide : texte du moyeu quand aucune part n'est visée.
export function creerRoue({ quand, vide = '', touches = false }) {
  const fond = document.createElementNS(NS, 'svg'); fond.setAttribute('viewBox', '0 0 100 100'); fond.setAttribute('aria-hidden', 'true');
  const parts = TEINTES.map((c, i) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', secteur(i, 48, 18.5)); p.style.setProperty('--e', c); fond.append(p); return p; }), moyeu = h('div.moyeu', { 'aria-live': 'polite' });
  const boutons = parts.map((_, i) => { const a = (i / PARTS) * TOUR, b = h('button.part', { type: 'button', style: `left:${(50 + Math.sin(a) * 33.6).toFixed(2)}%;top:${(50 - Math.cos(a) * 33.6).toFixed(2)}%`, onclick: () => quand(i) }); return b; });
  const el = h('div.roue-emotes', { role: 'group', 'aria-label': 'Roue d’emotes' }, fond, boutons, moyeu); let ids = [], sel = -1;
  return { el, boutons, get sel() { return sel; },
    remplir(l) { if (l.join() === ids.join()) return; ids = [...l]; boutons.forEach((b, i) => { b.replaceChildren(trait(ids[i]), h('b', {}, nomEmote(ids[i])), ...(touches ? [h('kbd.au-clavier', {}, String(i + 1))] : [])); b.setAttribute('aria-label', nomEmote(ids[i])); }); this.viser(sel); },
    viser(i) { sel = i; parts.forEach((p, k) => p.classList.toggle('vise', k === i)); boutons.forEach((b, k) => { b.classList.toggle('vise', k === i); b.setAttribute('aria-pressed', k === i); }); moyeu.textContent = i < 0 ? vide : nomEmote(ids[i]); },
  };
}
