// Mesures des arènes utilisées à la fois par le serveur et l'affichage.
export const BOUSCULADE = { R: [2.7, 4.4, 6, 7.5, 9], N: [6, 8, 10, 12], ALERTE: 2.6 }; // R : socle puis bord de chaque anneau, ALERTE : secondes de prévenance
// Dalles fragiles. S : rayon d'une dalle à six côtés ; REPOUSSE : durée (s) pendant laquelle les dalles reviennent ; POUSSE : fin du retour, visible mais pas encore solide.
export const DALLES = { S: 1.04, REPOUSSE: 25, POUSSE: 0.8 };
// Temps entre le premier pas et la chute d'une dalle : long au début, puis de plus en plus court jusqu'à la 32e seconde.
export const tenue = (t) => 2.6 - 2.15 * Math.min(1, t / 32);
// Rangées de dalles selon le nombre de joueurs : 91, 127 ou 169 dalles.
export const rangees = (n) => (n < 4 ? 5 : n < 6 ? 6 : 7);
// Averse de pièces. HAUT : départ de la chute ; CHUTE : vitesse ; SOL : hauteur d'un objet posé ; RESTE : secondes au sol ; FINAL : averse d'or des dernières secondes ; SOUFFLE : rayon d'une bombe, puis d'une grosse.
export const AVERSE = { HAUT: 14, CHUTE: 8, SOL: 0.6, RESTE: 6, FINAL: 10, SOUFFLE: { 1: 1.8, 3: 2.8 },
  COUP: { PORTEE: 1.75, RECHARGE: 2, KO: 2, REPIT: 1.5 } }; // coup de poing : portée, secondes avant le suivant, secondes d'étourdissement, puis de protection
export const placeAverse = (n) => (n < 4 ? 8 : n < 6 ? 9 : 10); // rayon de la place selon le nombre de joueurs
// Phare fou. R0 et R1 : bords de la piste ; LARGEUR : demi-épaisseur d'un rayon ; SEUIL : hauteur des pieds pour passer au-dessus d'un rayon bas ; SEUIL_HAUT : hauteur à partir de laquelle le rayon haut touche ; SAUT et GRAVITE : saut court et vif ; APPUI : un appui en l'air ou étourdi compte encore pendant ce temps ; ENTREE_* : arrivée des rayons ajoutés (s) ; POUSSE : temps pour s'allonger ; VIRAGE : durée d'un changement de sens.
export const PHARE = { R0: 3.2, R1: 8.4, LARGEUR: 0.24, SEUIL: 0.3, SEUIL_HAUT: 0.6, SAUT: 7.6, GRAVITE: 27, APPUI: 0.16, ENTREE_HAUT: 12, ENTREE_TROIS: 28, POUSSE: 1, VIRAGE: 0.24, COUP: { PORTEE: 1.75, RECHARGE: 3, KO: 0.5, REPIT: 2.5 } };
// Vitesse des rayons (radians par seconde) : elle monte sans arrêt, et de plus en plus fort.
export const allure = (t) => 1 + 1.9 * (Math.min(45, t) / 45) ** 1.25;
// Bonne couleur. S : côté d'une dalle ; CHUTE : durée pendant laquelle les mauvaises dalles sont tombées ; FEINTE : première manche où le panneau peut changer d'avis ; SAUT, GRAVITE, APPUI : comme Phare fou.
export const COULEUR = { S: 2.7, FEINTE: 5, SAUT: 7.6, GRAVITE: 27, APPUI: 0.16, COUP: { PORTEE: 1.75, RECHARGE: 3, KO: 0.6, REPIT: 2 } };
export const cases = (n) => (n < 4 ? 5 : n < 6 ? 6 : 7); // côté de la grille selon le nombre de joueurs : 25, 36 ou 49 dalles
export const rares = (r, n) => Math.max(1, n * 0.2 * 0.76 ** (r - 1)); // dalles d'une couleur rare à la manche r : de moins en moins, puis une seule
export const chute = (r) => Math.max(1, 1.55 - 0.05 * r); // durée de la chute
export const trajet = (r) => Math.max(0.6, Math.min(1, 1.42 - 0.07 * r)); // part du trajet du joueur le plus loin qui est laissée : à la fin, le plus loin n'a plus le temps
export const marge = (r) => Math.max(0.6, 2.7 - 0.3 * r); // secondes laissées en plus du trajet
// Guerre de peinture. C : côté d'une case de toile ; TRAIT et GEANT : demi-largeur du trait, puis avec le rouleau géant (DUREE secondes) ; TACHE : rayon d'une tache (saut ou coup) ; BOMBE : tache au pied de la bombe ; GOUTTE : rayons des gouttes qu'elle projette sur toute la toile ; COLLE et CHEZ_SOI : vitesse sur la peinture adverse, puis sur la sienne ; FINAL : dernières secondes, traits plus larges.
export const PEINTURE = { C: 0.5, TRAIT: 0.78, GEANT: 1.6, DUREE: 3.5, TACHE: 1.35, BOMBE: 1.7, GOUTTE: [0.85, 1.5], COLLE: 0.76, CHEZ_SOI: 1.1, FINAL: 10, SAUT: 7.6, GRAVITE: 27, APPUI: 0.16, COUP: { PORTEE: 1.75, RECHARGE: 3, KO: 0.6, REPIT: 2 } };
export const toile = (n) => (n < 4 ? [8, 6] : n < 6 ? [9.5, 7] : [11, 8]); // demi-largeur et demi-profondeur selon le nombre de joueurs
export function lireToile(s, n, out = new Uint8Array(n)) { for (let i = 0; i < s.length; i++) { const v = s.charCodeAt(i) - 48; for (let k = 0; k < 3; k++) if (i * 3 + k < n) out[i * 3 + k] = Math.floor(v / [9, 3, 1][k]) % 3; } return out; }
// Plateau rond de dalles : n rangées autour de la dalle centrale. cells : [x, z, a, b], near : voisines, at(x, z) : dalle à cet endroit ou -1.
export function hexes(n) {
  const S = DALLES.S, W = Math.sqrt(3) * S, cells = [], idx = new Map(), key = (a, b) => `${a},${b}`;
  for (let b = -n; b <= n; b++) for (let a = Math.max(-n, -n - b); a <= Math.min(n, n - b); a++) { idx.set(key(a, b), cells.length); cells.push([W * (a + b / 2), 1.5 * S * b, a, b]); }
  const get = (a, b) => idx.get(key(a, b)) ?? -1, near = cells.map(([, , a, b]) => [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]].map(([i, j]) => get(a + i, b + j)).filter((i) => i >= 0));
  const at = (x, z) => {
    const fb = z / (1.5 * S), fa = x / W - fb / 2, fc = -fa - fb; let a = Math.round(fa), b = Math.round(fb); const c = Math.round(fc), da = Math.abs(a - fa), db = Math.abs(b - fb), dc = Math.abs(c - fc);
    if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c;
    return get(a + 0, b + 0); // + 0 : jamais de « -0 »
  };
  return { n, cells, near, at };
}
