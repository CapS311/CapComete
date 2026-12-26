// La mer autour de l'île : dégradé des hauts-fonds vers le large, vagues et écume qui vient mourir sur la plage.
// carte.json donne la distance au rivage (cote) sur une grille d'un point par unité.
import * as THREE from 'three';

export function creerMer({ cote: c, eau }) {
  const brut = Uint8Array.from(atob(c.d), (x) => x.charCodeAt(0)), tex = new THREE.DataTexture(brut, c.w, c.h, THREE.RedFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
  const u = { t: { value: 0 }, n: { value: 0 }, cote: { value: tex }, cadre: { value: new THREE.Vector4(c.x, c.z, (c.w - 1) * c.pas, (c.h - 1) * c.pas) }, fogColor: { value: new THREE.Color() } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `
    uniform float t, n; uniform sampler2D cote; uniform vec4 cadre; varying vec3 p;
    float d(vec2 q){ vec2 v = (q - cadre.xy) / cadre.zw; float k = texture2D(cote, clamp(v, 0., 1.)).r * 24. - 16.; vec2 h = max(abs(v - .5) - .5, 0.) * cadre.zw; return k - length(h); }
    void main(){
      vec2 q = p.xz; float k = -d(q), o = sin(q.x * .35 + sin(q.y * .27 + t * .3) * 1.6) * .35 + sin(q.y * .5 - q.x * .2 + t * .4) * .3; // k : éloignement du rivage
      vec3 large = mix(vec3(.02, .30, .72), vec3(.03, .05, .30), n), pres = mix(vec3(.08, .68, .82), vec3(.07, .22, .55), n), c = mix(pres, large, smoothstep(.5, 13., k + o * 2.));
      vec2 e = q + vec2(sin(q.y * .45 + t * .5), sin(q.x * .38 - t * .4)) * 1.6; float w = sin(e.x * .55 + sin(e.y * .9 + t * .6) * 1.2) + sin(e.y * 1.5 - t * .7 + sin(e.x * .7) * 1.5); c += smoothstep(1.55, 1.95, w) * mix(.11, .07, n);
      float v = fract(k * .16 - t * .11 + o * .12), bord = smoothstep(7.5, 1., k), ecume = smoothstep(.0, .05, v) * smoothstep(.17, .07, v) * bord; ecume = max(ecume, smoothstep(1.15 + o * .5 + sin(t * .7) * .25, .75 + o * .5 + sin(t * .7) * .25, k));
      c = mix(c, mix(vec3(.93, 1., 1.), vec3(.45, .55, .95), n), clamp(ecume, 0., 1.) * .85);
      c = mix(c, mix(vec3(.60, .86, 1.), vec3(.21, .20, .75), n), smoothstep(70., 175., length(q - vec2(8., 0.))));
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(230, 48).rotateX(-Math.PI / 2), mat); mesh.position.set(8, eau, 0); mesh.matrixAutoUpdate = true;
  return { mesh, update(t, nuit) { u.t.value = t; u.n.value = nuit; } };
}
