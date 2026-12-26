// Icônes sculptées (blender/icones.py). Chaque symbole du contenu partagé a son image ; sans image, le symbole reste affiché.
import { ITEMS } from '/shared/content.js';

const NAMES = { ...Object.fromEntries(Object.entries(ITEMS).map(([k, i]) => [i.icon, k])), 'ϟ': 'tonnerre', '¤': 'piece', 'dé': 'de' };
export function image(name, cls = 'pic', alt = '') { const el = new Image(); el.src = `/icones/${name}.webp`; el.className = cls; el.alt = alt; el.draggable = false; return el; }
export const icon = (glyph) => (NAMES[glyph] ? image(NAMES[glyph]) : glyph);
export const comet = () => image('comete', 'ico', 'étoiles');
