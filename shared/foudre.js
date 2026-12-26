// Coup de foudre : mesures utilisées à la fois par le serveur et l'affichage.
// ARRIVEE : ouverture ; FIN : scène de victoire ; REACTION : secondes laissées pour lever sa canne ; BILAN : pause pour lire les points, COURT : la même avant l'éclair jumeau ;
// ATTENTE : silence avant l'éclair (au plus court, au plus long), JUMEAU : la même après un premier éclair double ; LEURRE : durée d'un leurre ; ECART : silence entre deux leurres, SUITE : silence entre le dernier leurre et l'éclair ; PRESSE : part du silence perdue petit à petit, du premier au dernier éclair ; GONFLE : secondes où la Nuée gonfle les joues avant de cracher (éclair ou leurre, pareil) ;
// POINTS : du premier au dernier, puis RESTE ; FAUTE : points perdus pour un faux départ ; OR : multiplicateur de l'éclair d'or ; MONTE : hauteur gagnée par un socle à chaque point.
export const FOUDRE = { ARRIVEE: 5, FIN: 5.6, REACTION: 0.9, BILAN: 1.3, COURT: 0.65, ATTENTE: [0.9, 2.3], JUMEAU: [0.35, 1.2], LEURRE: 0.42, ECART: [0.4, 1.2], SUITE: [0.45, 1.5], PRESSE: 0.35, GONFLE: [0.15, 0.4], POINTS: [5, 3, 2], RESTE: 1, FAUTE: 1, OR: 2, MONTE: 0.042, PIED: 0.75 };
// Les éclairs, dans l'ordre. l : leurres avant, [au moins, au plus] ; jumeau : il tombe juste après le précédent, sans prévenir ; noir : le ciel s'éteint ; or : compte double.
export const ECLAIRS = [{ l: [0, 1] }, { l: [1, 2] }, { l: [1, 3] }, { l: [0, 0], jumeau: 1 }, { l: [1, 3] }, { l: [1, 3], noir: 1 }, { l: [2, 5] }, { l: [0, 0], jumeau: 1 }, { l: [0, 4] }, { l: [2, 5], or: 1 }];
// Leurres. Les OBJETS premiers tombent sur l'antenne : leurre0 à leurre5 de blender/foudre.py, puis deux faits dans foudre/decor.js. Les autres sont des feintes : FLASH, ciel blanc et tonnerre sans éclair ; ROSE, éclair rose qui part de travers, sur une bobine.
export const LEURRES = ['banane', 'canard', 'lune', 'chaussette', 'poisson', 'cœur', 'éclair au chocolat', 'éclair en carton', 'flash', 'éclair rose'];
export const OBJETS = 8, FLASH = 8, ROSE = 9;
// Places en arc de cercle, ouvert vers la caméra : [x, z]. ANTENNE : le point où tombe la foudre.
export const ANTENNE = [0, 2.6];
export const places = (n) => Array.from({ length: n }, (_, i) => { const large = [0, 0, 0.62, 0.8, 0.95, 1.08, 1.2, 1.3, 1.38][n] ?? 1.4, a = n < 2 ? 0 : (i / (n - 1) * 2 - 1) * large; return [Math.sin(a) * 8.3, 1.9 - Math.cos(a) * 4.9]; });
