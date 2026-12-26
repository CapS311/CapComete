// La vie de chaque quartier : ce qui bouge en continu, et les scènes de ses lieux.
// Un quartier est une fonction (ctx) => { update(t, dt, nuit), etat(salon), lieux: { nom(m) } }. ctx vient de carte.js.
import { moulin } from './moulin.js';
import { colline } from './colline.js';
import { etang } from './etang.js';
import { quai } from './quai.js';
import { bois } from './bois.js';
import { cimetiere } from './cimetiere.js';
import { manoir } from './manoir.js';
import { phare } from './phare.js';
import { potager } from './potager.js';
import { village } from './village.js';

// Le bois passe avant le moulin : tous deux connaissent la rafale, et le bois laisse la main hors de ses arbres.
export const QUARTIERS = [bois, moulin, quai, etang, colline, village, phare, cimetiere, potager, manoir];
