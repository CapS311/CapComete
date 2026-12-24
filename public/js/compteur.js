// Compteur d'images par seconde et nom de la carte graphique : touche F3, ou ?images dans l'adresse.
export function compteur(world) {
  const el = document.createElement('div'); el.className = 'compteur'; el.hidden = !new URLSearchParams(location.search).has('images'); document.body.append(el);
  const gl = world.renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'), puce = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).replace(/^ANGLE \((.*)\)$/, '$1').slice(0, 70), lent = /swiftshader|basic render|llvmpipe|software/i.test(puce);
  addEventListener('keydown', (e) => { if (e.key === 'F3') { e.preventDefault(); el.hidden = !el.hidden; } });
  let l = [], avant = performance.now(), ecrit = 0;
  const pas = (t) => {
    l.push(t - avant); avant = t; if (l.length > 240) l.shift();
    if (!el.hidden && t - ecrit > 500) { ecrit = t; const moy = l.reduce((a, b) => a + b, 0) / l.length, pire = [...l].sort((a, b) => b - a)[Math.floor(l.length / 100)]; el.textContent = `${Math.round(1000 / moy)} images/s (creux : ${Math.round(1000 / pire)}) · qualité ${world.stage ? 4 - world.stage.level : 4}/4 · ${world.board.map.name}\n${puce} · ${innerWidth} × ${innerHeight}${lent ? '\nAccélération graphique désactivée dans le navigateur !' : ''}`; }
    requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}
