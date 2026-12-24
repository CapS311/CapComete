// Personnages des amis, en plus des personnages classiques. Pour en ajouter un : ses fichiers perso_<id> dans public/brume3d, ses voix dans public/voix/<id>, et une ligne ici.
// peau et maillot : couleurs reprises par les mini-jeux qui changent la tenue ; manches : cache les petites taches bleues que le modèle a sous les bras.
export const PERSOS = [
  { id: 'arth', nom: 'CapS', peau: '#e8ab8b', maillot: '#dedbd5', manches: '#efece6', voix: ['presentation', 'de', 'saut', 'gagne-mini-jeu', 'perd-mini-jeu', 'gagne-partie', 'dernier', 'coup', 'chute', 'pieces', 'vole', 'etoile', 'provocation', 'rire', 'libre'] },
];
export const persoValide = (id) => (PERSOS.some((p) => p.id === id) ? id : null);
