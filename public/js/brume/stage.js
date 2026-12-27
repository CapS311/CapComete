// Mise en scène de Brumebourg : ciel, jour et nuit, halo lumineux, étalonnage et qualité automatique.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const MOODS = {
  jour: { sun: '#ffe0b0', sunI: 3.1, dir: [15, 30, 17], sky: '#d6e4ff', ground: '#8c7a66', hemi: 1.25, fog: '#b7c1d4', near: 42, far: 165, expo: 1, env: 0.42, bloom: 0.07, top: '#6f95d6', low: '#d9d3dd' },
  nuit: { sun: '#9db6ff', sunI: 2.5, dir: [-17, 28, 11], sky: '#7079e0', ground: '#3b2a63', hemi: 1.15, fog: '#2b2a68', near: 30, far: 125, expo: 1.08, env: 0.3, bloom: 0.2, top: '#0b0d30', low: '#4a3f93' },
};
// Style « pâte à modeler » : ciel franc, lumière claire, presque pas de contraste ajouté.
const DOUX = {
  jour: { ...MOODS.jour, sun: '#fff0d0', sunI: 3.2, sky: '#e6f2ff', ground: '#b9d7a0', hemi: 2.1, fog: '#cdeaff', near: 75, far: 240, expo: 0.8, env: 0.3, bloom: 0, top: '#3f9bff', low: '#d2f0ff' },
  nuit: { ...MOODS.nuit, sun: '#a9b8ff', sunI: 2.3, sky: '#a3a8ff', ground: '#7d63c8', hemi: 1.9, fog: '#5560d8', near: 45, far: 190, expo: 1, env: 0.35, bloom: 0.16, top: '#1f2592', low: '#7f7bf5' },
};
const NETTETES = [2, 1.75, 1.5];
// Étalonnage du plateau, calculé en même temps que chaque objet au lieu d'une image à part : couleurs un peu plus franches, puis carte vue de haut assombrie (exposition négative). Doit rester inscrit avant la première image.
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) {
  float plan = step( toneMappingExposure, 0. ); vec3 c = sqrt( max( NeutralToneMapping( color * sign( toneMappingExposure ) ), 0. ) ); float l = dot( c, vec3( .3, .59, .11 ) );
  vec3 g = mix( vec3( l ), c, 1.16 ); g = mix( g, g * g * ( 3. - 2. * g ), .22 ); c = mix( c, g, .2 ); c = max( mix( c, vec3( l ) * .28 + c * .39, plan ), 0. ); return c * c; }`);
const tmp = new THREE.Color(), tmpV = new THREE.Vector3();
const LEVELS = [{ ratio: 1.75, bloom: true, shadow: 2048, mist: true, msaa: 4 }, { ratio: 1.25, bloom: true, shadow: 2048, mist: true, msaa: 4 }, { ratio: 1, bloom: true, shadow: 1024, mist: true, msaa: 0 }, { ratio: 0.8, bloom: false, shadow: 1024, mist: false, msaa: 0 }];

export class Stage {
  constructor(renderer, scene, camera, hemi, sun) {
    Object.assign(this, { renderer, scene, camera, hemi, sun, on: false, night: 1, goal: 1, level: 0, crans: {}, slow: 0, n: 0 });
    this.base = { hemiSky: hemi.color.clone(), hemiGround: hemi.groundColor.clone(), hemi: hemi.intensity, sun: sun.intensity, expo: renderer.toneMappingExposure, tone: renderer.toneMapping };
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(190, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, n: { value: 1 }, t: { value: 0 } },
      vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform vec3 top, low; uniform float n, t; varying vec3 d;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float v(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ vec3 e = normalize(d); vec3 c = mix(low, top, smoothstep(-.02, .55, e.y));
          vec2 g = vec2(atan(e.x, -e.z), e.y) * 34.; float s = h(floor(g)); vec2 f = fract(g) - .5 - (vec2(h(floor(g) + 3.), h(floor(g) + 7.)) - .5) * .6; c += n * step(.86, s) * smoothstep(.1, 0., length(f)) * (.6 + .4 * sin(t * 2. + s * 90.)) * smoothstep(.02, .2, e.y) * 1.4;
          vec3 m = normalize(vec3(-.46, .43, -.8)); float k = dot(e, m), disc = smoothstep(.9975, .9979, k); vec3 lune = mix(vec3(1.15, 1.02, .78), vec3(.85, .74, .62), smoothstep(.4, .65, v(e.xy * 38.))); c = mix(c, lune * 1.25, disc * n); c += n * vec3(.5, .45, .75) * pow(max(k, 0.), 140.) * .4 * (1. - disc);
          float q = v(e.xz / (e.y + .22) * 1.6 + t * .012) * .6 + v(e.xz / (e.y + .22) * 3.6 - t * .01) * .4; c = mix(c, mix(vec3(.95, .93, .97), vec3(.3, .25, .55), n), smoothstep(.52, .8, q) * .5 * smoothstep(0., .18, e.y));
          gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
    this.sky.frustumCulled = false; this.sky.renderOrder = -1; this.sky.visible = false; scene.add(this.sky);
    // Bords de l'image assombris et teinte de nuit, posés par-dessus le plateau en une seule fois.
    this.voile = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, uniforms: { n: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: 'uniform float n; varying vec2 u; void main(){ gl_FragColor = vec4(n * vec3(.0018, .0009, .006), 1. - .2 * smoothstep(.34, .86, length((u - .5) * vec2(1.05, 1.))) * mix(.32, .55, n)); }' }));
    this.voile.frustumCulled = false; this.voile.renderOrder = 999; this.voile.visible = false; scene.add(this.voile);
    this.fog = new THREE.Fog('#2b2a68', 30, 125);
    // Reflets : un petit studio lumineux converti en carte d'environnement.
    const studio = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer), panel = (c, i, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); studio.add(m); };
    studio.background = new THREE.Color('#39406e'); panel('#ffffff', 5, 7, 3, [-3, 8, -4]); panel('#ffd9a8', 3, 4, 4, [8, 4, 3]); panel('#8fb0ff', 2.5, 8, 4, [-8, 3, 4]); panel('#3b3350', 1, 30, 30, [0, -6, 0]); this.env = pm.fromScene(studio, 0.03).texture; pm.dispose();
  }
  setup() {
    const L = LEVELS[this.level], size = this.renderer.getSize(new THREE.Vector2()); this.composer?.dispose(); this.bloom?.dispose();
    this.ratio = Math.min(devicePixelRatio, L.ratio); const rt = new THREE.WebGLRenderTarget(Math.max(1, size.x * this.ratio), Math.max(1, size.y * this.ratio), { type: THREE.HalfFloatType, samples: L.msaa });
    this.composer = new EffectComposer(this.renderer, rt); this.composer.renderTarget1.samples = 0; /* la scène est dessinée dans l'autre image : le lissage ne sert que là */ this.composer.setPixelRatio(this.ratio); this.composer.setSize(size.x, size.y); this.pass = new RenderPass(this.scene, this.camera); this.composer.addPass(this.pass);
    this.bloom = L.bloom ? new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.4, 0.55, 0.92) : null; if (this.bloom) this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, n: { value: 1 }, map: { value: 0 }, doux: { value: 0 }, teinte: { value: new THREE.Color(1, 1, 1) }, bande: { value: 0 }, eclat: { value: 0 }, onde: { value: 0 }, temps: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D tDiffuse; uniform float n, map, doux, bande, eclat, onde, temps; uniform vec3 teinte; varying vec2 u;
        void main(){ vec2 v = u; vec3 c;
          if (bande + onde > .001) { // bande vidéo qui saute, et image secouée par une onde de choc
            float l0 = floor(v.y * 90.); v.x += bande * (fract(sin(l0 * 91.7 + floor(temps * 24.) * 7.3) * 4375.5) - .5) * .02 * step(.72, fract(sin(floor(v.y * 9. + temps * 6.) * 12.9) * 437.5)); v += (v - .5) * sin(length(v - .5) * 26. - temps * 30.) * onde * .03;
            float d = (bande * .003 + onde * .006); c = vec3(texture2D(tDiffuse, v + vec2(d, 0.)).r, texture2D(tDiffuse, v).g, texture2D(tDiffuse, v - vec2(d, 0.)).b); c *= 1. - bande * .16 * (.5 + .5 * sin(v.y * 900.));
          } else c = texture2D(tDiffuse, v).rgb;
          c = c * teinte + eclat; float l = dot(c, vec3(.3, .59, .11)); vec3 brut = c; c = mix(vec3(l), c, 1.16); c = mix(c, c * c * (3. - 2. * c), .22); c += n * vec3(.012, .006, .04) * (1. - l);
          vec2 p = (u - .5) * vec2(1.05, 1.); c *= 1. - smoothstep(.34, .86, length(p)) * mix(.32, .55, n) * (1. - map); c = mix(c, brut, doux); c = mix(c, vec3(l) * .3 + c * .42, map); gl_FragColor = vec4(c, 1.); }` }); this.composer.addPass(this.grade);
    this.ombres(L.shadow);
  }
  resize() { if (!this.composer) return; const s = this.renderer.getSize(new THREE.Vector2()); this.composer.setSize(s.x, s.y); }
  // Scène « directe » (plateau, accueil, salon) : dessinée sans passer par les effets, à la finesse native de l'écran et avec le lissage du navigateur, bien moins cher. Les effets et leurs grandes images ne sont créés qu'au premier mini-jeu.
  // NETTETES : crans si l'image rame vraiment ; le lissage reste toujours. Dernier cran : ombres plus légères. Chaque scène garde le sien.
  get cran() { return (this.crans[this.board?.id ?? 'plateau'] ??= { net: 0, was: null, fixe: false }); }
  finesse() {
    const direct = this.board?.direct, net = direct ? this.cran.net : 0, r = Math.min(devicePixelRatio, direct ? NETTETES[Math.min(net, NETTETES.length - 1)] : 1.75); if (this.renderer.getPixelRatio() !== r) this.renderer.setPixelRatio(r);
    if (direct) this.ombres(net >= NETTETES.length ? 1024 : 2048); else if (!this.composer) this.setup(); else this.ombres(LEVELS[this.level].shadow);
  }
  ombres(n) { const o = this.sun.shadow; if (o.mapSize.x === n) return; o.mapSize.set(n, n); o.map?.dispose(); o.map = null; }
  enter(board) { this.board = board; this.finesse(); this.n = this.slow = this.sum = 0; this.modele = !!board.modele; this.voile.visible = !!board.etalonne; if (this.modele) this.renderer.toneMapping = board.etalonne ? THREE.CustomToneMapping : THREE.NeutralToneMapping; if (this.on) return; this.on = true; this.sky.visible = true; this.keep = { fog: this.scene.fog, background: this.scene.background }; this.scene.fog = this.fog; this.scene.background = null; this.scene.environment = this.env; this.was = null; }
  leave() { if (!this.on) return; this.on = false; this.sky.visible = this.voile.visible = false; const b = this.base; Object.assign(this.scene, { fog: this.keep.fog, background: this.keep.background, environment: null }); this.hemi.color.copy(b.hemiSky); this.hemi.groundColor.copy(b.hemiGround); this.hemi.intensity = b.hemi; this.sun.intensity = b.sun; this.sun.color.set('#ffe2b0'); this.renderer.toneMappingExposure = b.expo; this.renderer.toneMapping = b.tone; }
  setNight(v, now = false) { this.goal = v ? 1 : 0; if (now) this.night = this.goal; }
  // Appliqué après le calcul de la caméra, qui place aussi la lumière principale.
  update(dt, t, mapView) {
    this.night += Math.sign(this.goal - this.night) * Math.min(Math.abs(this.goal - this.night), dt / 2.4); const n = this.night, a = this.board.mood ? (this.board.ton ??= { ...DOUX.jour, ...this.board.mood }) : (this.modele ? DOUX : MOODS).jour, b = this.board.nuit ? (this.board.tonNuit ??= { ...DOUX.nuit, ...this.board.nuit }) : (this.modele ? DOUX : MOODS).nuit, L = (k) => a[k] + (b[k] - a[k]) * n, C = (o, k) => o.set(a[k]).lerp(tmp.set(b[k]), n);
    C(this.sun.color, 'sun'); this.sun.intensity = L('sunI') * (1 - 0.75 * Math.sin(Math.PI * n)); C(this.hemi.color, 'sky'); C(this.hemi.groundColor, 'ground'); this.hemi.intensity = L('hemi'); C(this.fog.color, 'fog'); const loin = this.board.voileCarte ?? [300, 600]; /* Roquettes : carte vue de plus haut */ this.fog.near = mapView ? loin[0] : L('near'); this.fog.far = mapView ? loin[1] : L('far');
    this.scene.environmentIntensity = L('env'); this.renderer.toneMappingExposure = L('expo') * (mapView ? 1.25 : 1) * (this.board.etalonne ? (mapView ? -1 : 1) * (1 + 0.05 * n) : 1); const d = n > 0.5 ? b.dir : a.dir; this.sun.position.copy(this.sun.target.position).addScaledVector(tmpV.set(...d), mapView ? this.board.ombre?.recul ?? 1 : 1);
    const u = this.sky.material.uniforms; C(u.top.value, 'top'); C(u.low.value, 'low'); u.n.value = n; u.t.value = t; this.sky.position.copy(this.camera.position); this.sky.position.y *= 0.3; this.voile.visible = !!this.board.etalonne && !mapView; this.voile.material.uniforms.n.value = n;
    if (!this.board.direct) {
      if (this.bloom) { this.bloom.strength = mapView ? 0 : L('bloom'); this.bloom.enabled = this.bloom.strength > 0.001; this.bloom.threshold = this.board.seuil ?? 0.92; } const e = this.board.effet, g = this.grade.uniforms; g.doux.value = this.modele ? 0.8 : 0; g.n.value = n; g.map.value = mapView ? 1 : 0;
      if (e) g.teinte.value.copy(e.teinte); else g.teinte.value.setRGB(1, 1, 1); g.bande.value = e?.bande ?? 0; g.eclat.value = e?.eclat ?? 0; g.onde.value = e?.onde ?? 0; g.temps.value = t % 100;
    }
    this.board.mist.visible = (this.board.direct || LEVELS[this.level].mist) && !mapView;
    // Qualité : si l'image reste lente, on descend d'un cran, sans jamais couper le jeu.
    const ici = performance.now(), vrai = (ici - (this.avant ?? ici)) / 1000; this.avant = ici; // durée réelle : « dt » est plafonné à 50 ms
    if (document.visibilityState === 'visible' && !(this.board.direct ? this.cran.fixe : this.locked) && vrai < 0.5) { this.n++; if (vrai > 1 / (this.board.id === 'salon' ? 28 : 42)) this.slow++; this.sum = (this.sum || 0) + vrai; if (this.n >= 150) {
      const mean = this.sum / this.n, lent = this.slow > 90; // was : durée et cran d'avant la première baisse. Un écran à 60 Hz passe d'un coup de 33 à 17 ms : un seul cran ne change parfois rien, on essaie donc les suivants avant de conclure.
      if (this.board.direct) { // mêmes règles : on n'accepte une image moins fine que si elle devient vraiment plus fluide
        const c = this.cran, fin = NETTETES.length; if (lent && c.net < fin) { c.was ??= { mean, net: c.net }; do c.net++; while (c.net < fin && Math.min(devicePixelRatio, NETTETES[c.net]) === this.renderer.getPixelRatio()); this.finesse(); }
        else if (lent && c.was && mean > c.was.mean * 0.92) { c.net = c.was.net; c.fixe = true; this.finesse(); }
        else if (!lent) c.was = null;
      }
      else if (lent && this.level < LEVELS.length - 1) { this.was ??= { mean, level: this.level }; this.level++; this.setup(); }
      else if (lent && this.was && mean > this.was.mean * 0.92 && mean < 0.036) { this.level = this.was.level; this.locked = true; this.setup(); } // l'écran est bridé, baisser ne sert à rien
      else this.was = null;
      this.n = this.slow = this.sum = 0;
    } }
  }
  // fige : la vue ne bouge pas (carte de Roquettes). Une fois dessinée, l'image reste à l'écran sans être refaite, jusqu'au prochain changement de cette clé.
  render(camera = this.camera, fige = null) {
    if (fige) { const s = this.renderer.domElement, k = this.fige ??= { n: 0 }; if (k.cle !== fige || k.ville !== this.board.ville || k.w !== s.width || k.h !== s.height) Object.assign(k, { cle: fige, ville: this.board.ville, w: s.width, h: s.height, n: 0 }); if (k.n++ > 2) return; } else this.fige = null;
    if (this.board?.direct) { this.renderer.render(this.scene, camera); return; } this.pass.camera = camera; this.composer.render();
  }
  get pointScale() { return (this.renderer.getSize(new THREE.Vector2()).y * (this.board?.direct ? this.renderer.getPixelRatio() : this.ratio)) / (2 * Math.tan((this.camera.fov * Math.PI) / 360)); }
}
