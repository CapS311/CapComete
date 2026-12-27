// Musiques du jeu (/musique). Ambiance → morceaux joués l'un après l'autre ; « plateau-<id de la map> » passe avant « plateau ».
// vol : 1.6 par défaut. Auteur et licence de chaque morceau : credits.js.
export const MUSIQUES = {
  calme: [{ f: 'cat-caffe.mp3', vol: 2.45 }, { f: 'bartender.mp3', vol: 2.31 }, { f: 'morning-rain.mp3', vol: 2.78 }],
  plateau: [{ f: 'a-cup-of-tea.mp3', vol: 1.6 }, { f: 'countryside.mp3', vol: 1.99 }, { f: 'rainy-forest.mp3', vol: 1.6 }],
  'plateau-shibuya': [{ f: 'cue.mp3', vol: 1.6 }, { f: 'bartender.mp3', vol: 2.31 }, { f: 'cat-caffe.mp3', vol: 2.45 }],
  'plateau-roquettes': [{ f: 'countryside.mp3', vol: 1.99 }, { f: 'oceanside.mp3', vol: 1.6 }, { f: 'florist.mp3', vol: 1.66 }],
  action: [{ f: 'cue.mp3', vol: 1.6 }, { f: 'oceanside.mp3', vol: 1.6 }, { f: 'florist.mp3', vol: 1.66 }, { f: 'a-cup-of-tea.mp3', vol: 1.6 }],
  temple: [{ f: 'rainy-forest.mp3', vol: 1.6 }, { f: 'cue.mp3', vol: 1.6 }],
};
