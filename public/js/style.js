// Réglages du casier gardés sur cet ordinateur, un jeu de réglages par skin.
import { styleValide } from '/shared/style.js';

const lire = () => { try { const o = JSON.parse(localStorage.getItem('styles')); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
export const styleDe = (perso) => styleValide(perso, lire()[perso]);
export function regleStyle(perso, change) { const s = styleValide(perso, { ...styleDe(perso), ...change }); try { localStorage.setItem('styles', JSON.stringify({ ...lire(), [perso]: s })); } catch { /* stockage indisponible */ } return s; }
export const memeStyle = (a, b) => JSON.stringify(a) === JSON.stringify(b);
