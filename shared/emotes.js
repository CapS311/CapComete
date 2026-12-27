// Emotes que chaque joueur peut mettre dans sa roue, au casier (réglages : style.js). Les trois premières sont écrites dans public/js/brume/emotes.js ; les suivantes sont les animations capturées de captures.js.
import { CAPTURES } from './captures.js';
export const EMOTES = [{ id: 'saluer', nom: 'Saluer' }, { id: 'moquer', nom: 'Se moquer' }, { id: 'bouder', nom: 'Bouder' }, ...Object.entries(CAPTURES).filter(([, c]) => c.nom).map(([id, { nom }]) => ({ id, nom }))];
