# Textures réalistes de l'avenue (« Ça va pschitter ») : brique, pierre, béton, bitume, trottoir, façades lointaines, reflets.
# Le grain vient de vraies photos libres de droits (CC0, OpenGameArt) rangées dans textures-avenue ; les joints, dalles et fissures sont dessinés ici, pour que tout se répète sans raccord.
# python textures_avenue.py   (demande numpy, scipy, pillow)  ->  public/brume3d/av-*.webp
# Le fichier « creux » porte l'ombre des creux dans le rouge et la rugosité dans le vert.
import os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom
ICI = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(ICI, 'textures-avenue'); DST = os.path.join(ICI, '..', 'public', 'brume3d'); N = 1024
R = np.random.default_rng(7)
flou = lambda a, s: gaussian_filter(a, s, mode='wrap')
def photo(nom, n=N, rep=1):
    im = Image.open(os.path.join(SRC, nom)).convert('RGB').resize((n // rep, n // rep), Image.LANCZOS); a = np.asarray(im, np.float32) / 255
    a = np.tile(a, (rep, rep, 1)); bas = np.stack([flou(a[..., c], n / 10) for c in range(3)], -1); return a / bas.mean((0, 1)) * (bas.mean((0, 1)) / bas) ** .7  # moyenne 1, grandes taches adoucies
def nuage(n, *echelles):
    """bruit doux qui se répète, moyenne 0, écart 1"""
    out = 0
    for s, p in echelles: b = flou(R.normal(size=(n, n)).astype(np.float32), s); out = out + b / b.std() * p
    return out / np.std(out)
def fissures(n, k, long, seed=1):
    r = np.random.default_rng(seed); m = np.zeros((n, n), np.float32)
    for _ in range(k):
        x, y = r.uniform(0, n, 2); a = r.uniform(0, 6.28)
        for _ in range(int(long * r.uniform(.4, 1))): a += r.normal(0, .11); x += np.cos(a); y += np.sin(a); m[int(y) % n, int(x) % n] = 1
    return np.clip(flou(m, .8) * 3, 0, 1)
def ecrire(nom, coul, haut, rug, force, ao=6, q=86):
    """coul : couleur (0 à 1, sRVB) ; haut : relief ; rug : rugosité"""
    im = lambda a, f, q: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(os.path.join(DST, f'av-{nom}_{f}.webp'), quality=q, method=6)
    dx = (np.roll(haut, -1, 1) - np.roll(haut, 1, 1)) * force; dy = (np.roll(haut, -1, 0) - np.roll(haut, 1, 0)) * force; k = 1 / np.sqrt(dx * dx + dy * dy + 1)
    creux = np.clip(1 - np.clip(flou(haut, ao) - haut, 0, 1) * 2.2, .25, 1)
    im(coul, 'couleur', q); im(np.stack([-dx * k * .5 + .5, dy * k * .5 + .5, k * .5 + .5], -1), 'normale', 88); im(np.stack([creux, np.clip(rug, .05, 1), np.zeros_like(rug)], -1), 'creux', 80); print(nom, flush=True)
Y, X = np.mgrid[0:N, 0:N].astype(np.float32)
hexa = lambda c: np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
def appareil(nx, ny, joint, decale=.5, tremble=0):
    """mur monté bloc par bloc : numéro du bloc et distance au joint (en points)"""
    y = Y + tremble; r = np.floor(y / (N / ny)).astype(int); x = X + tremble + (r % 2) * decale * N / nx; c = np.floor(x / (N / nx)).astype(int) % nx; r = r % ny
    d = np.minimum(np.minimum(x % (N / nx), N / nx - x % (N / nx)), np.minimum(y % (N / ny), N / ny - y % (N / ny))); return r * nx + c, np.clip((d - joint) / 1.6, 0, 1)
g1, g2, bit = photo('concrete1_seamless_diffuse_1k.png'), photo('concrete2_seamless_diffuse_1k.png'), photo('RealPavement.png', rep=2)
sal = nuage(N, (90, 1), (30, .5)); fin = nuage(N, (1.2, 1), (3, 1))
coule = flou(nuage(N, (3, 1)), (60, 1.5)); coule /= coule.std()  # traces de pluie, verticales

# Briques : dix par rang, trente-deux rangs.
for nom, cols, joint in (('brique', ['#8c4a38', '#7d3f30', '#9a5641', '#70382c', '#a0604a', '#5f322a'], '#a89c8e'), ('claire', ['#b99a72', '#a98a62', '#c6a982', '#9c7f5c', '#c2a27a', '#8d7355'], '#b3a894')):
    num, m = appareil(10, 32, 2.2, .5, nuage(N, (14, 1)) * .7); P = np.array([hexa(c) for c in cols]); t = R.integers(0, len(cols), 320); l = R.normal(1, .05, 320); m = m * np.clip(1.15 + fin * .12, 0, 1)
    c = P[t[num]] * l[num][..., None] * (1 + (g1 - 1) * .75); j = hexa(joint) * (1 + (g2 - 1) * 1.6) * .82; k = m[..., None]; c = (c * k + j * (1 - k)) * (1 + sal * .05 + coule * .035)[..., None]
    ecrire(nom, c, m * .8 + g1.mean(-1) * .35 + R.normal(0, .12, 320)[num] * m, .86 + .1 * (1 - m) + fin * .02, 2.6, 5)
# Pierre de taille : grands blocs à joint fin.
num, m = appareil(4, 8, 1.6, .5); l = R.normal(1, .035, 32)
c = hexa('#c9bfab') * l[num][..., None] * (1 + (g2 - 1) * .9) * (1 + sal * .035 + coule * .035)[..., None] * (.55 + .45 * m)[..., None]; ecrire('pierre', c, m * .9 + g2.mean(-1) * .5, .8 + fin * .03, 1.8, 6)
# Béton nu, avec coulures.
c = hexa('#b6b3ab') * (1 + (g2 - 1) * 1.15) * (1 + sal * .05 + coule * .028)[..., None]; ecrire('beton', c, g2.mean(-1) * .8, .84 + fin * .03, 2)
# Bitume usé : gravier, taches d'huile, rustines et fissures colmatées.
f = fissures(N, 4, 420, 5); tache = np.clip(nuage(N, (26, 1), (9, .4)) - 1.5, 0, 1); rus = np.clip((nuage(N, (60, 1)) - 1.2) * 6, 0, 1)
c = hexa('#6b6a69') * (1 + (bit - 1) * .75) * (1 + sal * .07 - tache * .28 - rus * .16)[..., None]; c = c * (1 - f * .45)[..., None]; ecrire('bitume', c, bit.mean(-1) * .8 - f * .5, np.clip(.88 - tache * .3 - f * .3 + fin * .03, 0, 1), 1.5, 4)
# Trottoir : dalles coulées, joints, chewing-gums et fissures.
num, m = appareil(4, 4, 2.5, 0); l = R.normal(1, .045, 16); f = fissures(N, 5, 240, 9); gum = np.zeros((N, N), np.float32)
for _ in range(60): gum[R.integers(N), R.integers(N)] = 1
gum = np.clip(flou(gum, 2.6) * 60, 0, 1); c = hexa('#aba69c') * l[num][..., None] * (1 + (g1 - 1) * .8) * (1 + sal * .06 - gum * .3 - f * .4)[..., None] * (.5 + .5 * m)[..., None]; ecrire('trottoir', c, m * .9 + g1.mean(-1) * .4 - f * .4, .88 + fin * .03, 1.8, 5)
# Façades vues de loin : quatre travées sur quatre étages, fenêtres en creux, stores plus ou moins baissés.
for nom, mur, g, (a0, a1, b0, b1) in (('loin', '#a99680', g2, (.26, .74, .2, .82)), ('verre', '#6f7a80', g2, (.05, .95, .06, .8))):
    u, v = X / N * 4 % 1, 1 - Y / N * 4 % 1; i = (np.floor(X / N * 4) + 4 * np.floor(Y / N * 4)).astype(int); w = 7 / 256
    b = np.clip(np.minimum(np.minimum(u - a0, a1 - u), np.minimum(v - b0, b1 - v)) / w * 3, -1, 1); dedans = np.clip(b * 3, 0, 1); croix = np.clip((np.abs(u - (a0 + a1) / 2) - .012) * 200, 0, 1) * np.clip((np.abs(v - (b0 + b1) / 2) - .012) * 200, 0, 1); dedans = dedans * croix
    store = R.uniform(0, 1, 16)[i]; bas = v > b1 - (b1 - b0) * np.where(store > .55, store * .75, 0); vit = np.where(bas[..., None], hexa('#8f897c'), hexa('#26323b') * (1 + .5 * (v - b0))[..., None]); c = hexa(mur) * (1 + (g - 1)) * (1 + sal * .05 + coule * .05)[..., None]
    c = c * np.where((v > b0 - .06) & (v < b0) & (u > a0 - .04) & (u < a1 + .04), 1.18, 1)[..., None]; k = dedans[..., None]; ecrire(nom, c * (1 - k) + vit * k, 1 - dedans, np.where(dedans > .5, .12, .85), 3, 8)
# Reflets des vitres et des carrosseries : une vraie place de grande ville (Poly Haven, CC0), sous un ciel bleu. Valeurs divisées par deux, rétablies à l'affichage.
try:
    import bpy
    im = bpy.data.images.load(os.path.join(SRC, 'potsdamer.exr')); w, h = im.size; a = np.array(im.pixels[:], np.float32).reshape(h, w, 4)[::-1, :, :3]; y = np.linspace(1, -1, h)[:, None, None]
    ciel = np.clip((a.min(-1, keepdims=True) - .75) * 3, 0, 1) * (y > 0); haut = np.clip(y * 1.4, 0, 1); bleu = np.array([1.15, 1.2, 1.25]) * (1 - haut) + np.array([.32, .56, 1.0]) * haut; n = flou(R.normal(size=(h, w)).astype(np.float32), (5, 14)); n = np.clip(n / n.std() - .4, 0, 1)[..., None] * .7
    gris = a.mean(-1, keepdims=True); a = np.where(y < 0, gris * .75 + a * .1, a * .85); a = a * (1 - ciel) + (bleu + n) * ciel; Image.fromarray((np.clip(a / 2, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).save(os.path.join(DST, 'av-reflets.webp'), quality=88)
except ImportError: print('bpy absent : reflets laissés tels quels')
