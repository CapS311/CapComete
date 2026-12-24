// Petites pièces communes à tout l'affichage : touches de clavier, icônes au trait, nombres qui défilent, textes mis à jour sans rien redessiner.
import { ITEMS, COLORS } from '/shared/content.js';

export function h(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split('.'), el = document.createElement(name || 'div'); el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'c') el.style.setProperty('--c', v); else if (k === 'style') el.style.cssText = v;
    else if (k in el && k !== 'list') el[k] = v; else el.setAttribute(k, v);
  }
  el.append(...kids.flat(2).filter((x) => x !== null && x !== undefined && x !== false)); return el;
}
export const ecrire = (el, texte) => { const t = String(texte ?? ''); if (el.textContent !== t) el.textContent = t; };
export const montrer = (el, oui) => { if (el.hidden === !!oui) el.hidden = !oui; };
export const rang = (n) => `${n}${n === 1 ? 'er' : 'e'}`;
export const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
export const nomObjet = (i) => ITEMS[i]?.name ?? 'Petit Tonnerre';
export const medaille = (n) => h(`span.medaille.num.m${Math.min(n, 4)}`, {}, String(n));
export const couleur = (p) => COLORS[p?.color ?? 0];

// Relance une animation CSS sur un élément déjà affiché.
export function rejouer(el, classe) { el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe); }
// Un nombre qui défile jusqu'à sa nouvelle valeur, en vert s'il monte, en rouge s'il descend.
export function compter(el, v) {
  if (el.but === v) return; const de = el.but; el.but = v; if (de === undefined) { ecrire(el, v); return; }
  rejouer(el, v > de ? 'monte' : 'descend'); if (v > de) el.classList.remove('descend'); else el.classList.remove('monte');
  const t0 = performance.now(), duree = Math.min(900, 260 + Math.abs(v - de) * 45);
  const pas = () => { if (el.but !== v) return; const u = Math.min(1, (performance.now() - t0) / duree); ecrire(el, Math.round(de + (v - de) * (1 - (1 - u) ** 2))); if (u < 1) requestAnimationFrame(pas); };
  requestAnimationFrame(pas);
}

const TRAITS = {
  carte: 'M9 4 3 6.500v13.500l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20',
  regles: 'M9 9.200a3 3 0 1 1 4.300 2.700c-.9.500-1.300 1-1.300 2.100M12 17.600v.1',
  son: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11',
  muet: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5',
  plein: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  reduire: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
  oui: 'M5 12.500 10 17.500 19 7.500', plus: 'M12 5v14M5 12h14', lien: 'M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1-1',
};
export function trait(nom) { const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'trait'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', TRAITS[nom]); s.append(p); return s; }

// Touches dessinées, selon les commandes du joueur.
const MAC = /Mac/.test(navigator.platform), t = (...l) => h('span.touches', {}, l.map((x) => h('kbd', {}, x)));
export const TOUCHES = {
  bouger: (d) => (d === 'k2' ? t('←', '↑', '↓', '→') : /^g/.test(d) ? t('Stick') : t('Z', 'Q', 'S', 'D')),
  choisir: (d) => (d === 'k1' ? t('Q', 'D') : /^g/.test(d) ? t('Stick') : t('←', '→')),
  action: (d) => (d === 'k2' ? t('Entrée') : /^g/.test(d) ? t('A') : t('Espace')),
  coup: (d) => (d === 'k2' ? t(MAC ? 'Option droite' : 'Ctrl droit') : /^g/.test(d) ? t('B') : t('F')),
  pret: (d) => (d === 'k2' ? t('Retour arrière') : /^g/.test(d) ? t('Start') : t('E')),
  touche: (n) => t(n),
};
