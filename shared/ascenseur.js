// Ascenseur pour les gros gaz : mesures communes au serveur et à l'affichage.
// La cabine vue de haut : x de gauche à droite, z vers la caméra, les portes au fond. ARRIVEE : ouverture ; FIN : scène de victoire ; DING : arrêt à un étage ; VIRE : moment du coup de pied pendant l'arrêt ; CABINE : demi-largeur et demi-profondeur ; RP, RJ : rayons de papy et d'un joueur ;
// COURT : vitesse ; PAPY : vitesse de papy ; SOUFFLE : portée de l'éventail ; ANGLE : demi-ouverture ; FORCE : vitesse donnée aux nuages ; RECHARGE : attente entre deux coups ; PUE : puanteur prise par seconde dans un nuage ; RESPIRE : puanteur perdue par seconde à l'air propre ; VIE : durée d'un nuage ; GROS : taille d'un nuage au premier étage, et en plus à chaque étage ; ATTIRE : les nuages glissent vers le nez le plus proche ; CADENCE : secondes entre deux nuages, et multiplicateur à chaque étage.
export const ASCENSEUR = { ARRIVEE: 3.4, FIN: 4, DING: 3, VIRE: 1.55, CABINE: [5.6, 3.4], RP: 0.7, RJ: 0.46, COURT: 4.9, PAPY: 1.1, SOUFFLE: 3.4, ANGLE: 0.62, FORCE: 8.5, RECHARGE: 0.42, PUE: 0.34, RESPIRE: 0.032, VIE: 7.5, ATTIRE: 2.6, GROS: [1.05, 0.12], CADENCE: [0.8, 0.9] };
export const ETAGES = ['La piscine', 'Le zoo', 'L’opéra', 'La banquise', 'La pâtisserie', 'La lune'];
// Joueurs virés à un étage, selon combien il en reste ; à 2 joueurs, on ne vire pas pour de bon : trois étages gagnants.
export const vires = (reste) => (reste >= 6 ? 2 : 1);
export const MANCHES = 3;
// Secondes de montée, selon le nombre de joueurs au départ et l'étage.
export const montee = (n, etage) => Math.max(5.5, ([0, 0, 8, 13, 11, 9.5, 9.5, 8.5, 8.5][n] ?? 9) - etage * 0.6);
export const departs = (n) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + 0.5; return [Math.sin(a) * 4.0, Math.cos(a) * 2.4]; });
