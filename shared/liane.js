// Lâche pas la liane ! : mesures communes au serveur et à l'affichage.
// Vue de côté : on part de la gauche et on s'envole vers la droite (x positif). Le grand arbre est en x = 0 ; tout le monde se balance et vole dans le plan z = Z.
// Rythmes et proportions relevés sur la vidéo de référence de CapS : un aller en une seconde quelle que soit la hauteur, élan au maximum en six ou sept secondes, vol de 135 m en 3,4 s.
// ARRIVEE : ouverture ; RETOUR : la caméra revient à l'arbre, le suivant est déjà à la liane ; PRET : attente avant le départ automatique ; TENUE : secondes avant que la liane craque ; CRAC : dernières secondes, où elle prévient ;
// LIT : pause pour lire la distance ; FIN : petite scène de victoire.
// TURBO : une fois bien haut (HAUT : angle atteint), chaque aller réussi accélère la liane. JUSTE : part de l'aller poussée dans le bon sens à partir de laquelle on gagne ; GAIN : accélération d'un aller parfait ; PERTE : la plus grosse perte ; pas de plafond, mais la liane s'use d'autant plus vite (USURE) ;
// PIVOT : hauteur où la liane est nouée ; L : du nœud au milieu du corps ; CORDE : du nœud aux mains ; MAXI : angle le plus haut, presque au-dessus de l'arbre ; W : cadence du balancement (rad/s) ; FROTTE : élan perdu ; ELAN : petite impulsion du départ ;
// POUSSE : élan gagné en poussant dans le sens du mouvement (perdu dans l'autre) ; FRONDE : vitesse de départ [vers l'avant, vers le haut] par rapport à celle du balancement ; ARRIERE : la même, si on lâche vers l'arrière ; DROIT : part d'avance gardée quand on lâche trop tard, à la verticale ;
// VOL : pesanteur du vol ; SOL : hauteur du corps quand il touche ; METRE : mètres affichés par unité ; RECORD : record de départ.
export const LIANE = { ARRIVEE: 3.8, RETOUR: 1.5, PRET: 3, TENUE: 12.5, CRAC: 2.6, HAUT: 1.75, JUSTE: 0.7, GAIN: 0.1, PERTE: 0.16, USURE: 0.55, LIT: 2.4, FIN: 3.6, PIVOT: 11.4, L: 7.2, CORDE: 6, MAXI: 2.65, W: 3, FROTTE: 0.05, ELAN: 0.6, POUSSE: 2.2, FRONDE: [1.2, 1.35], ARRIERE: [0.3, 0.7], DROIT: 0.12, VOL: 20, SOL: 0.5, METRE: 0.8, RECORD: 147, Z: 4.5, PLATEFORME: 5 };
// Place d'attente du i-ième sauteur, en arc autour du tronc, face à la caméra : [x, z].
export const attente = (i, n) => { const a = n < 2 ? -0.5 : -1.15 + 2.3 * i / (n - 1); return [Math.sin(a) * 2.75, Math.cos(a) * 2.2]; };
// Position du milieu du corps quand la liane fait l'angle a (0 = à la verticale, positif vers la droite).
export const corps = (a) => [LIANE.L * Math.sin(a), LIANE.PIVOT - LIANE.L * Math.cos(a)];
// Le balancement, le même calcul au serveur et à l'écran. e : { a : angle, v : vitesse, g : accélération gagnée, b : temps poussé dans le bon sens pendant cet aller, d : durée de cet aller, h : sommet précédent } ; ix : direction poussée. Pousser dans le sens du mouvement donne de l'élan, à contresens en fait perdre.
export function balancer(e, ix, dt) {
  const K = LIANE, n = Math.max(1, Math.ceil(dt * 240 - 1e-6)), h = dt / n; e.g ??= 0; e.b ??= 0; e.d ??= 0;
  for (let i = 0; i < n; i++) {
    const W = K.W * (1 + e.g), plein = (W * K.MAXI) ** 2, avant = Math.sign(e.v); let f = -W * W * e.a - K.FROTTE * e.v; const s = Math.abs(ix) > 0.3 ? Math.sign(ix) : 0;
    if (s && Math.abs(e.v) > 0.05) f += s === Math.sign(e.v) ? s * K.POUSSE * Math.max(0, Math.min(1, (1 - (e.v * e.v + (W * e.a) ** 2) / plein) * 6)) : s * K.POUSSE * 0.6;
    e.d += h; if (s && s === avant) e.b += h;
    e.v += f * h; e.a += e.v * h;
    if (Math.sign(e.v) !== avant && avant) { // au sommet : cet aller a-t-il été bien poussé ?
      if (Math.abs(e.a) > K.HAUT) { const j = e.b / e.d; e.g = Math.max(0, e.g + (j > K.JUSTE ? K.GAIN * (j - K.JUSTE) / (1 - K.JUSTE) : -K.PERTE * Math.min(1, (K.JUSTE - j) / 0.4))); } else e.g = Math.max(0, e.g - K.PERTE / 2);
      e.b = e.d = 0;
    }
  }
}
// Le vol : départ [x, y, vitesse vers la droite, vitesse vers le haut], sa durée, et la position après t secondes.
export function depart(a, v) { const [x, y] = corps(a), s = v * LIANE.L, [fx, fy] = v > 0 ? LIANE.FRONDE : LIANE.ARRIERE; return [x, y, s * (v > 0 ? Math.max(LIANE.DROIT, Math.cos(a)) : Math.cos(a)) * fx, s * Math.sin(a) * fy]; }
export const duree = ([, y, , vy]) => (vy + Math.sqrt(Math.max(0, vy * vy + 2 * LIANE.VOL * (y - LIANE.SOL)))) / LIANE.VOL;
export const vol = ([x, y, vx, vy], t) => [x + vx * t, y + vy * t - LIANE.VOL * t * t / 2];
// Distance, en mètres, si on lâche à l'angle a avec la vitesse v ; négative quand on retombe derrière l'arbre.
export function portee(a, v) { const d = depart(a, v); return Math.round(vol(d, duree(d))[0] * LIANE.METRE); }
