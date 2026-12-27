// Karts de Roquettes : une fiche par modèle. Pour en ajouter un : une ligne ici et sa forme dans public/js/karts/<id>.js.
export const KARTS = [
  { id: 'roquette', nom: 'La Roquette', desc: 'Une fusée sur roues. Elle ne décolle jamais.' },
];
export const MAPS_KART = new Set(['roquettes']); // maps où l'on se déplace en kart
export const kartJoueur = (id) => (KARTS.some((k) => k.id === id) ? id : KARTS[0].id);
