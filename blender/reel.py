# Version réaliste et colorée d'un décor de mini-jeu. Reprend la scène du jeu (blender/<jeu>.py), donne à chaque forme une vraie matière (bois, pierre, tissu, biscuit…),
# transforme les boules vertes en vrai feuillage, casse les rochers, puis cuit la lumière et exporte au même endroit que la scène d'origine.
# python reel.py <jeu> [rapide]      (demande bpy 4.5 ; « rapide » : lumière à gros grain, pour essayer)
# Les réglages d'un jeu sont dans blender/reel/<jeu>.py : MODELES (matière par modèle), COULEURS (matière par couleur), et refaire(G) qui remodèle des objets avant la cuisson.
import sys, os, math, time
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
JEU = sys.argv[1]; RAPIDE = 'rapide' in sys.argv
import numpy as np, bpy, atelier
from atelier import Atelier, Vector, lin, bruit, mix, ss, PI, TAU
SORTES = 'bois peint pierre rocaille sable terre herbe gazon feuillage ecorce tissu bouclette metal laque lisse email caoutchouc crepi beton neige glace papier toile biscuit mie creme glacage sucre peau fruit poil plume paille nuage'.split()
FIL = {'bois', 'peint', 'ecorce', 'poil', 'paille', 'metal'}  # matières qui ont un sens
FEUILLE = np.array((.17, .28, .05))  # couleur moyenne de l'image des feuilles
R = {'BISEAU': .55, 'FEUILLES': 1.0, 'MODELES': {}, 'COULEURS': {}, 'DEFAUT': 'lisse', 'COMMUN': True, 'TEINTES': {}}  # réglages, complétés par ceux du jeu

# ---------- Matières pour Blender (la lumière cuite n'a besoin que de la couleur) ----------
_mat = atelier.materials
def materials(*a, **k):
    if G.get('refaire'): G['refaire'](G)
    if 'liste' in sys.argv: lister(G.get('M') or {**G['SEG'], 'decor': G['S'], 'socle': G['D']}); sys.exit()
    out = _mat(*a, **k)
    class D(dict):
        def __missing__(d, nom):
            m = bpy.data.materials.new(nom); m.use_nodes = True; T = m.node_tree; b = T.nodes['Principled BSDF']; v = T.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'teinte'; b.inputs['Roughness'].default_value = .7
            if nom == 'feuilles': mu = T.nodes.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1; mu.inputs[7].default_value = (*FEUILLE, 1); T.links.new(v.outputs[0], mu.inputs[6]); T.links.new(mu.outputs[2], b.inputs['Base Color'])
            else: T.links.new(v.outputs[0], b.inputs['Base Color'])
            d[nom] = m; return m
    return D(out)
atelier.materials = materials

def lister(M):
    from collections import Counter
    h = lambda c: '#' + ''.join('%02x' % int(round(min(1, 12.92 * v if v <= .0031308 else 1.055 * v ** (1 / 2.4) - .055) * 255)) for v in c)
    for n, A in M.items():
        for m, L in A.parts.items():
            c = Counter(); t = {}
            for w, f, C, u, l in L: k = h(C.mean(0)) if C.std(0).max() < .06 else 'mêlé'; c[k] += 1; t[k] = max(t.get(k, 0), float((w.max(0) - w.min(0)).max()))
            print(n, m, ' '.join(f'{k}x{v}({t[k]:.1f})' for k, v in c.most_common(14)))
# ---------- Choix de la matière ----------
def _cle(c): c = np.asarray(c, float); m = max(1e-4, c.max()); return c / m, m
COMMUN = {'#d79a5e': 'bois', '#a8693c': 'bois', '#a6683b': 'bois', '#eab478': 'bois', '#c98050': 'bois', '#b8713f': 'bois', '#8a4f38': 'bois', '#d99b5f': 'bois', '#8b5b3a': 'bois', '#a06a42': 'ecorce', '#c58a55': 'ecorce', '#e0a970': 'ecorce',
    '#ffc234': 'metal', '#ffc52e': 'metal', '#ffd24a': 'metal', '#4a4580': 'laque', '#f0d9a8': 'paille', '#fff0dc': 'peint', '#ffffff': 'lisse', '#ff6f61': 'tissu', '#ffd15c': 'tissu', '#5cc9a7': 'tissu', '#ff9f43': 'tissu', '#7ab8ff': 'tissu'}
TEINTES = {'#4a4580': '#2c3040'}  # couleurs d'origine remplacées : ferronneries
def nature(w, C):
    """sol, plantes, rochers : la forme et la couleur suffisent à deviner"""
    r, g, b = C.mean(0); d = w.max(0) - w.min(0); plat = d[1] < .3 * max(d[0], d[2])
    if g > r * 1.08 and g > b * 1.25: return 'gazon' if plat and max(d) > 1.6 else 'feuillage' if len(w) > 60 and np.sort(d)[0] > .3 * d.max() else 'peau'
    if r > b * 1.25 and r > g * 1.05: return ('sable' if plat and g > .45 else 'rocaille') if max(d) > 1.2 else 'ecorce'
    if max(C.mean(0)) - min(C.mean(0)) < .28 and max(d) > .5: return 'rocaille'
    return 'peau'
def plante(C):
    r, g, b = C.mean(0); return 'feuillage' if g > r * 1.12 and g > b * 1.3 else 'ecorce' if r > g > b * 1.2 and r < .5 and r > g * 1.15 else 'peau'
def sorte(modele, C, w=None):
    reg = R['MODELES'].get(modele); par = {**(COMMUN if R['COMMUN'] else {}), **R['COULEURS']}; base = None
    if reg is None: reg = next((v for k, v in R['MODELES'].items() if k.endswith('*') and modele.startswith(k[:-1])), None)
    if reg == 'plante': return plante(C)
    if reg == 'nature': return nature(w, C)
    if isinstance(reg, str): return reg
    if isinstance(reg, tuple): base, perso = reg; par = {**par, **perso}
    k, m = _cle(C.mean(0)); mieux = (.09, None)
    if C.std(0).max() < .06 or len(C) < 3:
        for h, s in par.items(): k2, m2 = _cle(lin(h)); d = np.abs(k - k2).sum() + max(0, abs(math.log(m / m2)) - .75) * .5; mieux = min(mieux, (d, s), key=lambda t: t[0])
    s = mieux[1] or base or R['DEFAUT']; return plante(C) if s == 'plante' else nature(w, C) if s == 'nature' else s
def _aires(w, f):
    A = []; N = []; Cc = []
    for q in f: p = w[q]; n = np.zeros(3); [n.__iadd__(np.cross(p[i] - p[0], p[i + 1] - p[0])) for i in range(1, len(p) - 1)]; l = np.linalg.norm(n); A.append(l / 2); N.append(n / (l + 1e-9)); Cc.append(p)
    return np.array(A), np.array(N), Cc
def feuiller(A, w, f, C, taille=None, dens=1.0, r=None):
    """recouvre une forme de bouquets de feuilles : la forme, assombrie et cabossée, reste dessous"""
    r = r or A.r; aires, N, P = _aires(w, f); S = aires.sum(); dim = (w.max(0) - w.min(0)); t = taille or float(np.clip(np.sort(dim)[1] * .27, .16, 1.9)); n = int(min(260, max(10, 2.1 * dens * R['FEUILLES'] * S / t ** 2))); ch = r.choice(len(f), n, p=aires / S); V = []; F = []; T = []; U = []; col = C.mean(0); c0 = w.mean(0)
    for i in ch:
        p = P[i]; u = r.dirichlet(np.ones(len(p))); c = (p * u[:, None]).sum(0); nn = N[i]; 
        if np.dot(nn, c - c0) < 0 and dim.min() > .3 * dim.max(): nn = -nn
        nn = nn + r.normal(0, .42, 3) + np.array((0, .12, 0)); nn /= np.linalg.norm(nn); a = np.cross(nn, r.normal(size=3)); a /= np.linalg.norm(a); b = np.cross(nn, a); s = t * r.uniform(.6, 1.15) * .75; c = c + nn * s * .12; k = len(V)
        V += [c - a * s - b * s - nn * s * .28, c + a * s - b * s, c + a * s + b * s - nn * s * .28, c - a * s + b * s]; F.append([k, k + 1, k + 2, k + 3]); U.append(np.array([(0, 0), (1, 0), (1, 1), (0, 1)], float)); h = (c[1] - w[:, 1].min()) / (dim[1] + 1e-6)
        T += [np.clip(col * r.uniform(.82, 1.28) * (.72 + .55 * h) * np.array((1 + r.normal(0, .07), 1, 1)) / FEUILLE, 0, 1.98)] * 4
    return np.array(V), F, np.array(T), U
def casser(w, amp, freq):
    """déplace les points selon leur place : deux points au même endroit bougent pareil"""
    k = freq; d = np.array([[bruit(*(p * k + o)) + .5 * bruit(*(p * k * 2.3 + o)) for o in ((0, 0, 0), (31, 7, 3), (5, 41, 17))] for p in w]); return w + d * amp
_build = Atelier.build
def build(self, name, mats):
    parts = {}
    for mat, L in self.parts.items():
        if mat not in ('uni', 'metal'): parts.setdefault(mat, []).extend(L); continue
        for w, f, C, uv, lisse in L:
            s = sorte(name, C, w) if mat == 'uni' else 'metal'
            if s == 'uni': parts.setdefault('uni', []).append((w, f, C, None, lisse)); continue
            for a, b in {**TEINTES, **R['TEINTES']}.items():
                if np.abs(C.mean(0) - lin(a)).max() < .012: C = np.tile(lin(b), (len(C), 1))
            axe = ''
            if '-' in s: s, axe = s.split('-')
            dim = w.max(0) - w.min(0)
            if s == 'feuillage' and np.sort(dim)[1] > .28 and len(f) > 24:
                parts.setdefault('feuilles', []).append((lambda v: (v[0], v[1], v[2], v[3], True))(feuiller(self, w, f, C))); c = w.mean(0); w = c + (casser(w, dim.min() * .10, 2.6 / dim.max()) - c) * .93; C = C * .5
            if s == 'rocaille' and len(w) > 30: w = casser(w, dim.min() * .16, 3.2 / dim.max())
            if s in FIL and not axe: axe = 'xyz'[int(np.argmax(dim))]
            parts.setdefault(f'r-{s}' + (f'-{axe}' if axe in ('x', 'z') else ''), []).append((w, f, C, None, lisse))
    self.parts = parts; return _build(self, name, mats)
Atelier.build = build
_box = Atelier.box
def box(self, mat, w, h, d, p=(0, 0, 0), r=(0, 0, 0), b=.05, tint='#ffffff', seg=2, jit=.06, **k): return _box(self, mat, w, h, d, p, r, b * R['BISEAU'], tint, seg, max(jit, .035), **k)
Atelier.box = box
atelier.UV['feuilles'] = 1
# atelier.materials() charge une image par matière de UV : « feuilles » n'en a pas
_un = _mat
def _mat(*a, **k):
    atelier.UV.pop('feuilles', None); o = _un(*a, **k); atelier.UV['feuilles'] = 1; return o

# ---------- Cuisson en une seule pièce ----------
def cuire(objs, attr, passes, samples=256):
    t = time.time(); n = 12 if RAPIDE else min(samples, 32); vus = [o for o in objs if not o.name.endswith('lumiere')]; cache = {o: o.hide_render for o in vus}; lum = [o for o in objs if o.name.endswith('lumiere')]
    J = atelier.reunir(vus); atelier.cuire_reuni(J, attr, passes, n); bpy.data.objects.remove(J[0], do_unlink=True)
    for o, h in cache.items(): o.hide_render = h
    print('cuit', attr, round(time.time() - t, 1), 's', flush=True)
atelier.cuire = cuire
G = {'__name__': '__main__', 'R': R, 'feuiller': feuiller, 'casser': casser}
src = open(os.path.join(ICI, JEU + '.py'), encoding='utf8').read(); G['__file__'] = os.path.join(ICI, JEU + '.py')
reg = os.path.join(ICI, 'reel', JEU + '.py')
if os.path.exists(reg): exec(compile(open(reg, encoding='utf8').read(), reg, 'exec'), G); R.update({k: G[k] for k in R if k in G})
sys.argv = [G['__file__'], '--', 'cuire'] + (['liste'] if 'liste' in sys.argv else [])
exec(compile(src, G['__file__'], 'exec'), G)
