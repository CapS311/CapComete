// Réglages du casier gardés sur cet ordinateur, un jeu de réglages par skin.
import { styleValide } from '/shared/style.js';

const lire = () => { try { const o = JSON.parse(localStorage.getItem('styles')); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
// 27 décembre 2026 : tous les skins prennent les animations de CapS. « Normale », enregistrée d'office avant cela, est retirée une seule fois ; elle reste au choix dans le casier.
try { if (!localStorage.getItem('styles-capture')) { const o = lire(); for (const s of Object.values(o)) if (s?.demarche === 'normale') delete s.demarche; localStorage.setItem('styles', JSON.stringify(o)); localStorage.setItem('styles-capture', '1'); } } catch { /* stockage indisponible */ }
export const styleDe = (perso) => styleValide(perso, lire()[perso]);
export function regleStyle(perso, change) { const s = styleValide(perso, { ...styleDe(perso), ...change }); try { localStorage.setItem('styles', JSON.stringify({ ...lire(), [perso]: s })); } catch { /* stockage indisponible */ } return s; }
export const memeStyle = (a, b) => JSON.stringify(a) === JSON.stringify(b);
