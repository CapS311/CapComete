// Une toile de neige : le modèle y est creusé en bleu, le jet la fait fondre en jaune. Rouge de la texture : trace ; vert : modèle.
import * as THREE from 'three';
import { PIPI as K, DESSINS } from '/shared/pipi.js';

const W = 832, H = Math.round(W * K.H / K.L), E = W / K.L, px = (x) => (x + K.L / 2) * E, py = (y) => (K.H / 2 - y) * E;
const LARGEURS = [[0.36, 60], [0.3, 105], [0.25, 150], [0.2, 200], [0.14, 235], [0.07, 255]]; // du bord fondu vers le creux
const geo = new THREE.PlaneGeometry(K.L, K.H); geo.userData.partage = true;

export function toile() {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 4;
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, pas: { value: new THREE.Vector2(1.6 / W, 1.6 / H) }, guide: { value: 1 }, jour: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D map; uniform vec2 pas; uniform float guide, jour; varying vec2 u;
      float al(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float br(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(al(i), al(i + vec2(1, 0)), f.x), mix(al(i + vec2(0, 1)), al(i + 1.), f.x), f.y); }
      float ht(vec2 p){ vec4 t = texture2D(map, p); return .55 * br(p * vec2(26., 21.)) * (1. - t.r) + .3 * br(p * vec2(70., 56.)) * (1. - t.r) - 1.9 * t.r - .75 * t.g * guide; }
      void main(){
        vec4 t = texture2D(map, u); float r = t.r + (br(u * vec2(60., 48.)) - .5) * .12 * step(.05, t.r), w = smoothstep(.42, .56, r);
        vec3 n = normalize(vec3(ht(u - vec2(pas.x, 0.)) - ht(u + vec2(pas.x, 0.)), ht(u - vec2(0., pas.y)) - ht(u + vec2(0., pas.y)), .85)), l = normalize(vec3(.45, .7, .75));
        float d = clamp(dot(n, l) / l.z, 0., 1.5); vec3 neige = vec3(.93, .97, 1.) * (.62 + .56 * d); neige = mix(neige, vec3(.1, .3, 1.), t.g * .88 * guide); neige = mix(neige, vec3(1., .9, .45), smoothstep(.16, .42, r) * .75);
        vec3 pipi = mix(vec3(.95, .42, .01), vec3(1.1, .68, .02), smoothstep(.5, .95, r)) * (.6 + .4 * d); pipi = mix(pipi, vec3(.5, .3, .1), t.g * .5 * guide); pipi += vec3(1., .95, .7) * pow(max(0., dot(n, normalize(l + vec3(0., 0., 1.)))), 60.) * .55;
        vec3 c = mix(neige, pipi, w); c += (1. - w) * step(.9965, al(floor(u * vec2(330., 266.)))) * .35; vec2 b = min(u, 1. - u); c *= .8 + .2 * smoothstep(0., .035, min(b.x * 1.24, b.y));
        gl_FragColor = vec4(c * jour, 1.); }` });
  let modele = -1, pts = [], sale = true;
  const trait = (a, b) => { g.globalCompositeOperation = 'lighten'; g.lineCap = g.lineJoin = 'round'; for (const [l, v] of LARGEURS) { g.strokeStyle = `rgb(${v},0,0)`; g.lineWidth = l * E; g.beginPath(); g.moveTo(px(a[0]), py(a[1])); g.lineTo(px(b[0]) + 0.01, py(b[1])); g.stroke(); } sale = true; };
  const T = {
    mat, geo, get n() { return pts.length; },
    vide(m) { // neige fraîche, avec le modèle creusé dedans
      modele = m; pts = []; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'lighten';
      for (const [l, v] of [[0.13, 70], [0.1, 160], [0.07, 255]]) { g.strokeStyle = `rgb(0,${v},0)`; g.lineWidth = l * E; for (const t of DESSINS[m].traits) { g.beginPath(); t.forEach(([x, y], i) => (i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y)))); g.stroke(); } } sale = true;
    },
    // Points reçus du serveur, à partir du rang « de » : [x, y, début de trait] à plat. Ceux déjà connus sont ignorés.
    recoit(m, de, plat, total) {
      if (m !== modele || total < pts.length) T.vide(m);
      for (let k = 0; k < plat.length; k += 3) { const i = de + k / 3; if (i < 0 || pts[i]) continue; const p = pts[i] = [plat[k], plat[k + 1], plat[k + 2]], a = pts[i - 1], z = pts[i + 1]; trait(p[2] || !a ? p : a, p); if (z && !z[2]) trait(p, z); }
    },
    envoie() { if (!sale) return false; sale = false; tex.needsUpdate = true; return true; },
  };
  return T;
}

// Petit panneau de texte : plaque du musée, pancarte d'essai.
export function pancarte(w, h, larg = 512) {
  const c = document.createElement('canvas'), haut = Math.round(larg * h / w); c.width = larg; c.height = haut; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; let dit = '';
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.3, 1.3, 1.3), transparent: true, fog: false })); m.userData.partage = true;
  m.ecrit = (grand, petit = '', fond = '#fff6e6', encre = '#3b2f7a') => {
    const cle = [grand, petit, fond, encre].join('|'); if (cle === dit) return; dit = cle; const r = haut * 0.26, b = haut * 0.055; g.clearRect(0, 0, larg, haut); g.fillStyle = '#e0a030'; g.beginPath(); g.roundRect(0, 0, larg, haut, r); g.fill(); g.fillStyle = fond; g.beginPath(); g.roundRect(b, b, larg - 2 * b, haut - 2 * b, r - b); g.fill();
    g.fillStyle = encre; g.textAlign = 'center'; g.textBaseline = 'middle'; const ecris = (s, taille, y) => { g.font = `${taille}px "Lilita One", sans-serif`; const l = g.measureText(s).width, k = Math.min(1, larg * 0.88 / l); g.font = `${taille * k}px "Lilita One", sans-serif`; g.fillText(s, larg / 2, y); };
    if (petit) { ecris(petit, haut * 0.25, haut * 0.23); ecris(grand, haut * 0.6, haut * 0.66); } else ecris(grand, haut * 0.62, haut * 0.54); t.needsUpdate = true;
  };
  return m;
}
