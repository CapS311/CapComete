// Animations capturées de CapS (modèle Meshy). source : nom dans le modèle, lu par outils/animations.mjs ; boucles : nombre de passages quand elle est lancée comme emote ; sol : hauteur ajoutée (m, dans le modèle d'origine) quand l'animation est enregistrée sous le sol.
export const CAPTURES = {
  repos: { source: 'Idle_6', sol: 0.031 }, marche: { source: 'Walking' }, course: { source: 'Running' },
  salto: { source: 'Backflip_inplace', nom: 'Salto arrière' }, breakdance: { source: 'Breakdance_1990', nom: 'Breakdance', boucles: 8, sol: 1.445 }, hiphop: { source: 'Hip_Hop_Dance', nom: 'Hip-hop', boucles: 2, raccord: true },
  basses: { source: 'Bass_Beats', nom: 'Basses à fond' }, eclair: { source: 'Fast_Lightning', nom: 'L’Éclair' }, galop: { source: 'Gangnam_Groove', nom: 'Le Galop' },
  pop: { source: 'Cherish_Pop_Dance', nom: 'Pop sucrée' }, secoue: { source: 'Shake_It_Off_Dance', nom: 'Secoue tout' }, groove: { source: 'You_Groove', nom: 'Le Groove' }, frime: { source: 'Stylish_Walk', nom: 'La Frime', boucles: 2, raccord: true },
};
