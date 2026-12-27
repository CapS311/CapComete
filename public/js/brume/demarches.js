// Démarches écrites, au choix dans le casier (liste : shared/style.js). Chacune change la marche et la course calculées par gestes.js ; un réglage absent garde la marche normale.
//  pas, rythme : longueur et cadence   appui : part du pas au sol (moins de 0,5 : les deux pieds quittent le sol)   bond : hauteur ajoutée en l'air
//  haut : pied levé en plus   pointe : talon levé   large : écart des pieds   ouvert : pointes vers l'extérieur
//  bas : corps descendu   penche : corps vers l'avant   roule : hanches de côté   epaule : épaules qui tournent   balance : corps de côté à chaque pas
//  buste, tete : inclinaisons ajoutées [avant, côté]   saccade : mouvements du haut du corps par à-coups
//  bras(s, l, t) : [vers l'avant, vers le côté, coude, pli de côté] ; s : jambe du même côté (-1 à 1), l : -1 gauche, 1 droite, t : temps
const { sin } = Math;
export const DEMARCHES = {
  patron: { pas: 0.95, large: 1.45, ouvert: 0.38, roule: 1.5, epaule: 1.9, balance: 0.05, buste: [-0.1, 0], tete: [-0.05, 0], bras: (s) => [s * 0.6, 0.46, 0.4, 0.3] },
  cabri: { appui: 0.36, bond: 0.075, haut: 0.1, rythme: 0.9, epaule: 0.8, tete: [-0.06, 0], bras: (s) => [s * 1.05, 0.5, 0.85] },
  espion: { bas: 0.075, haut: 0.09, pointe: 0.5, penche: 0.22, buste: [0.16, 0], tete: [-0.3, 0], epaule: 0.6, bras: (s, l, t) => [-0.75 + s * 0.3, 0.12, 1.55 + sin(t * 9 + l) * 0.08] },
  defile: { large: 0.12, roule: 3.2, epaule: 1.1, pas: 1.08, buste: [-0.07, 0], tete: [-0.04, 0], bras: (s) => [s * 0.55 + 0.05, 0.3, 0.2, 0.6] },
  lundi: { bas: 0.025, haut: -0.035, pas: 0.85, epaule: 0.5, buste: [0.34, 0], tete: [0.62, 0.08], bras: (s) => [-0.3 + s * 0.22, 0.08, 0.12] },
  ninja: { bas: 0.05, penche: 0.4, epaule: 0.25, roule: 0.5, tete: [-0.3, 0], bras: (s) => [1.25 + s * 0.05, 0.3, 0.06] },
  zombie: { haut: -0.04, pas: 0.8, balance: 0.1, roule: 1.4, epaule: 0.4, buste: [0.08, 0.1], tete: [0.05, 0.32], bras: (s, l, t) => [-1.42 + s * 0.12 + sin(t * 2 + l) * 0.05, -0.04, 0.14] },
  robot: { haut: 0.05, roule: 0, epaule: 0, saccade: true, bras: (s) => [s * 0.75 - 0.1, 0.12, 1.5] },
  canard: { bas: 0.06, large: 1.35, ouvert: 0.75, pas: 0.8, roule: 2, balance: 0.15, buste: [0.12, 0], tete: [-0.16, 0], bras: (s) => [0.4 + s * 0.1, 0.62, 0.35, 0.9] },
};
export const NORMALE = { pas: 1, rythme: 1, appui: null, bond: 0, haut: 0, pointe: 0, large: 1, ouvert: 0, bas: 0, penche: 0, roule: 1, epaule: 1, balance: 0, buste: [0, 0], tete: [0, 0], saccade: false, bras: null };
for (const k of Object.keys(DEMARCHES)) DEMARCHES[k] = { ...NORMALE, ...DEMARCHES[k] };
