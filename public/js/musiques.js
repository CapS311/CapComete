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

// Musique d'une scène, à la place de celle du lieu. de : secondes sautées au début du fichier (un blanc) ; fondu : durée du fondu à la fin de la scène.
// Le dossier /musique/perso reste sur l'ordinateur qui héberge la partie, jamais sur GitHub (.gitignore). Fichier absent : la musique du lieu continue.
export const MUSIQUES_SCENES = {
  arrivee: { f: 'perso/arrivee-bateau.mp3', vol: 1, de: 0.6, fondu: 2.2 }, // le bateau arrive à Brumebourg (voyage.js)
};

// Ce que le joueur peut choisir dans le panneau du son : tout un style, ou un seul morceau.
export const STYLES = [
  { id: 'lofi', nom: 'Lofi', morceaux: [
    { f: 'a-cup-of-tea.mp3', nom: 'A cup of tea', vol: 1.6 },
    { f: 'bartender.mp3', nom: 'Bartender', vol: 2.31 },
    { f: 'cat-caffe.mp3', nom: 'Cat caffe', vol: 2.45 },
    { f: 'countryside.mp3', nom: 'Countryside', vol: 1.99 },
    { f: 'cue.mp3', nom: 'Cue', vol: 1.6 },
    { f: 'florist.mp3', nom: 'Florist', vol: 1.66 },
    { f: 'morning-rain.mp3', nom: 'Morning rain', vol: 2.78 },
    { f: 'oceanside.mp3', nom: 'Oceanside', vol: 1.6 },
    { f: 'rainy-forest.mp3', nom: 'Rainy forest', vol: 1.6 },
  ] },
  { id: 'bossa', nom: 'Bossa et jazz', morceaux: [
    { f: 'lobby-time.mp3', nom: 'Lobby Time', vol: 1.77 },
    { f: 'bossa-antigua.mp3', nom: 'Bossa Antigua', vol: 2.16 },
    { f: 'george-street-shuffle.mp3', nom: 'George Street Shuffle', vol: 1.62 },
  ] },
  { id: 'ukulele', nom: 'Ukulélé', morceaux: [
    { f: 'life-of-riley.mp3', nom: 'Life of Riley', vol: 1.6 },
    { f: 'daily-beetle.mp3', nom: 'Daily Beetle', vol: 1.6 },
    { f: 'rainbows.mp3', nom: 'Rainbows', vol: 1.6 },
  ] },
];
