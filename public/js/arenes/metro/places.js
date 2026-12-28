// Places des musiciens sur le quai (dans l'ordre de INSTRUMENTS), et de l'instrument autour d'eux. À trois ou plus par instrument, on se serre.
const SPOTS = [[[6, 0.4], [8.9, 1.9], [4.1, 2.6]], [[-6, -0.6], [-9.4, 0.9], [-7.6, 3.2]], [[2, -1.2], [4.3, -2.3], [-0.2, -2.9]], [[-2, 1.7], [0.9, 2.6], [-4.4, 3]]];
export const place = (inst, rang) => SPOTS[inst][Math.min(rang, 2)];
export const COULEURS = ['#8a5cff', '#ff3fa0', '#2fd0ff', '#ffb52e']; // lumière de chaque place
