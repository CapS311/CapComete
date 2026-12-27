# Textures réalistes de « Prout de Paris » : zinc des toits, parquet, fenêtres, boutiques, garde-corps, feuillage, façades lointaines.
# Le grain vient des mêmes photos libres de droits que l'avenue ; le reste est dessiné ici.
# python textures_paris.py   (demande numpy, scipy, pillow)  ->  public/brume3d/pa-*.webp
import math, os
from PIL import ImageDraw, ImageFont, ImageFilter
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'textures_avenue.py'), encoding='utf8').read().split('\n# Briques')[0])
R = np.random.default_rng(21)
SANS = next((p for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', '/System/Library/Fonts/Supplemental/Georgia Bold.ttf', 'C:/Windows/Fonts/georgiab.ttf') if os.path.exists(p)), None)
police = lambda t: ImageFont.truetype(SANS, t) if SANS else ImageFont.load_default(t)
sortie = lambda n: os.path.join(DST, f'pa-{n}.webp')
def ecrire(nom, coul, haut, rug, force, ao=6, q=86):
    im = lambda a, f, q: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(sortie(f'{nom}_{f}'), quality=q, method=6)
    dx = (np.roll(haut, -1, 1) - np.roll(haut, 1, 1)) * force; dy = (np.roll(haut, -1, 0) - np.roll(haut, 1, 0)) * force; k = 1 / np.sqrt(dx * dx + dy * dy + 1); creux = np.clip(1 - np.clip(flou(haut, ao) - haut, 0, 1) * 2.2, .25, 1)
    im(coul, 'couleur', q); im(np.stack([-dx * k * .5 + .5, dy * k * .5 + .5, k * .5 + .5], -1), 'normale', 88); im(np.stack([creux, np.clip(rug, .05, 1), np.zeros_like(rug)], -1), 'creux', 80); print(nom, flush=True)

# ---------- Zinc : feuilles à joints debout, patine bleutée ----------
n = 7; u = X / N * n; c = np.floor(u).astype(int) % n; f = u % 1; joint = np.exp(-((np.minimum(f, 1 - f)) / .035) ** 2); dec = R.uniform(0, 1, n)[c]; v = (Y / N * 2 + dec) % 1; pli = np.exp(-((np.minimum(v, 1 - v)) / .008) ** 2); num = c * 3 + np.floor(Y / N * 2 + dec).astype(int) % 2
c_ = hexa('#98a2ad') * R.normal(1, .06, 40)[num][..., None] * (1 + (g2 - 1) * .5) * (1 + sal * .06 + coule * .07)[..., None] * (1 + joint * .25 - np.roll(joint, 14, 1) * .3 - pli * .25)[..., None]; ecrire('zinc', c_, joint * 1.4 + pli * .4 + g2.mean(-1) * .12, .46 + sal * .05 + fin * .02, 1.8, 5)

# ---------- Pierre de Paris : calcaire blond, blocs réguliers à joints fins ----------
num, m = appareil(5, 12, .9, .5); l = R.normal(1, .04, 60); c_ = hexa('#e2d5ba') * l[num][..., None] * (1 + (g2 - 1) * .55) * (1 + sal * .03 + coule * .045)[..., None] * (.78 + .22 * m)[..., None]; ecrire('pierre', c_, m * .6 + g2.mean(-1) * .35, .84 + fin * .03, 1.2, 5)

# ---------- Parquet de pont : lames de teck, veines, abouts ----------
n = 8; u = X / N * n; c = np.floor(u).astype(int) % n; f = u % 1; dec = R.uniform(0, 1, n)[c]; lame = c * 2 + (np.floor(Y / N + dec).astype(int) % 2); v = (Y / N + dec) % 1; j = np.clip(np.minimum(f, 1 - f) / .03, 0, 1) * np.clip(np.minimum(v, 1 - v) / .003, 0, 1)
gr = flou(R.normal(size=(N, N)).astype(np.float32), (46, .9)); gr /= gr.std(); gr2 = flou(R.normal(size=(N, N)).astype(np.float32), (120, 5)); gr2 /= gr2.std(); ve = np.sin((X / N * 46 + gr2 * 2.2 + lame * 3.7)) * .5
P = np.array([hexa(q) for q in ('#a9713f', '#9a6436', '#b67d49', '#8f5b31', '#a56b3a', '#bd8752')]); t = R.integers(0, 6, 16)[lame]; c_ = P[t] * (1 + gr * .07 + ve * .06 + sal * .04)[..., None] * (.25 + .75 * j)[..., None]
for k in range(n):
    for y in (12, N - 12):
        yy = int((y / N - dec[0, int((k + .5) * N / n)]) * N) % N
        for x in (.2, .8): xx = int((k + x) * N / n); c_[(yy + np.arange(-3, 4)[:, None]) % N, (xx + np.arange(-3, 4)) % N] *= .5
ecrire('parquet', c_, j + gr * .05 + ve * .04, .62 + gr * .05, 1.6, 4)

# ---------- Fenêtres : 4 colonnes, 3 rangées (deux rangées courantes, une rangée pour les monuments) ----------
W, H = 256, 350; S = 2; at = Image.new('RGB', (W * 4 * S, H * 3 * S), '#d9ccb2'); d = ImageDraw.Draw(at)
def ciel(x, y, w, h, haut=(88, 122, 158), bas=(24, 32, 44)):
    for j in range(h): k = (j / h) ** .8; d.line((x, y + j, x + w, y + j), fill=tuple(int(a * (1 - k) + b * k) for a, b in zip(haut, bas)))
def chassis(x, y, w, h, c='#f3efe6', rangs=4, e=9):
    d.rectangle((x, y, x + w, y + h), outline=c, width=e * S); d.rectangle((x + w / 2 - e * S, y, x + w / 2 + e * S, y + h), fill=c); d.line((x + w / 2, y, x + w / 2, y + h), fill='#b9b3a6', width=S)
    for k in range(1, rangs): d.rectangle((x, y + h * k / rangs - 2.4 * S, x + w, y + h * k / rangs + 2.4 * S), fill=c)
for i in range(8):
    x, y, w, h = i % 4 * W * S, i // 4 * H * S, W * S, H * S; ciel(x, y, w, h, *(((210, 168, 104), (120, 74, 38)) if i == 5 else ()))
    if i in (0, 2, 4, 6):  # voilages
        for s in (0, 1):
            for k in range(10): l = 9 * S; a = x + 8 * S + k * l if s == 0 else x + w - 8 * S - (k + 1) * l; q = 205 + 32 * math.sin(k * 2.1); d.polygon([(a, y), (a + l, y), (a + l * (.55 if s == 0 else 1.0), y + h), (a if s == 0 else a + l * .45, y + h)], fill=(int(q), int(q * .98), int(q * .93)))
    if i == 3: d.rectangle((x, y, x + w, y + h * .42), fill='#cfc4ac')
    if i == 7:  # persiennes fermées
        for s in (0, 1):
            a = x + s * w / 2; d.rectangle((a, y, a + w / 2, y + h), fill='#e9e5da')
            for k in range(26): yy = y + 14 * S + k * (h - 28 * S) / 26; d.rectangle((a + 14 * S, yy, a + w / 2 - 14 * S, yy + 7 * S), fill='#c4bfb2'); d.line((a + 14 * S, yy + 8 * S, a + w / 2 - 14 * S, yy + 8 * S), fill='#8f8a7e', width=2 * S)
        d.line((x + w / 2, y, x + w / 2, y + h), fill='#77736a', width=2 * S); continue
    if i == 6: d.rectangle((x, y, x + w * .5, y + h), fill='#141a24'); d.rectangle((x + w * .02, y, x + w * .13, y + h), fill='#efeadf')
    chassis(x, y, w, h); d.rectangle((x, y, x + w, y + 7 * S), fill='#8d8674')
x, y, w, h = 0, 2 * H * S, W * S, H * S; ell = lambda cx, cy, r, **k: d.ellipse((x + w * (cx - r), y + h * (cy - r), x + w * (cx + r), y + h * (cy + r)), **k)  # rosace
d.rectangle((x, y, x + w, y + h), fill='#8f8468'); ell(.5, .5, .5, fill='#d8caa8')
VI = ['#2748c8', '#c2263c', '#5a34b8', '#e0a52a', '#1f8fc4', '#2a9a68']
for r, m, q in ((.40, 24, .042), (.28, 16, .045), (.17, 12, .036)):
    for k in range(m): a = k / m * 6.283; ell(.5 + np.cos(a) * r, .5 + np.sin(a) * r, q, fill=VI[(k + int(r * 100)) % 6])
ell(.5, .5, .09, fill='#e0a52a'); ell(.5, .5, .055, fill='#c2263c')
x = W * S; d.rectangle((x, y, x + w, y + h), fill='#23305c')  # vitrail en lancette
for j in range(14):
    for i in range(6): d.rectangle((x + i * w / 6 + 3, y + j * h / 14 + 3, x + (i + 1) * w / 6 - 3, y + (j + 1) * h / 14 - 3), fill=VI[R.integers(6)] if R.random() < .75 else '#1b2444')
d.rectangle((x + w / 2 - 9 * S, y, x + w / 2 + 9 * S, y + h), fill='#cdbf9e')
x = 2 * W * S; d.rectangle((x, y, x + w, y + h), fill='#5b2f1c')  # porte de bois
for i in range(8): d.line((x + i * w / 8, y, x + i * w / 8, y + h), fill='#3a1c10', width=3 * S)
for j in (.2, .5, .8): d.rectangle((x, y + h * j, x + w, y + h * j + 8 * S), fill='#2a2622'); [d.ellipse((x + w * k - 14 * S, y + h * j - 10 * S, x + w * k + 14 * S, y + h * j + 18 * S), outline='#2a2622', width=4 * S) for k in (.2, .8)]
d.rectangle((x + w / 2 - 3 * S, y, x + w / 2 + 3 * S, y + h), fill='#1d120c')
x = 3 * W * S; d.rectangle((x, y, x + w, y + h), fill='#16130f')  # abat-sons
for j in range(16): d.rectangle((x, y + j * h / 16, x + w, y + j * h / 16 + 11 * S), fill='#6d614c'); d.line((x, y + j * h / 16, x + w, y + j * h / 16), fill='#a39372', width=3 * S)
at = at.resize((1024, 1050), Image.LANCZOS); at.save(sortie('fenetre_couleur'), quality=88, method=6)
g = np.asarray(at, np.float32).mean(-1) / 255; r = np.where(g > .55, .7, .08 + g * .5); r[700:, 256:] = .5; Image.fromarray((np.stack([np.ones_like(r), r, r * 0], -1) * 255).astype(np.uint8)).save(sortie('fenetre_creux'), quality=82); print('fenetre')

# ---------- Boutiques : 2 colonnes, 4 rangées ----------
W, H = 512, 292; at = Image.new('RGB', (W * 2 * S, H * 4 * S)); d = ImageDraw.Draw(at); LOT = [('BOULANGERIE', '#0f6a58', '#ffe08a'), ('CAFÉ DE LA PAIX', '#a81824', '#ffe9b0'), ('FROMAGERIE', '#f0b429', '#4a2410'), ('FLEURS', '#1f7a3c', '#ffffff'), ('LIBRAIRIE', '#173f8a', '#ffe9b0'), ('BISTROT', '#6a1230', '#ffd87a'), ('PÂTISSERIE', '#e88aa6', '#ffffff'), ('TABAC', '#c4301c', '#ffffff')]
for i, (nom, c, l) in enumerate(LOT):
    x, y, w, h = i % 2 * W * S, i // 2 * H * S, W * S, H * S; sombre = tuple(int(q * 170) for q in hexa(c)); d.rectangle((x, y, x + w, y + h), fill=c); d.rectangle((x, y + 62 * S, x + w, y + 67 * S), fill=sombre); d.rectangle((x + 10 * S, y + 8 * S, x + w - 10 * S, y + 56 * S), outline=l, width=2 * S); d.text((x + w / 2, y + 32 * S), nom, font=police(36 * S), fill=l, anchor='mm')
    for a, b in ((16, 196), (316, 496)):
        for j in range(170 * S): k = j / (170 * S); d.line((x + a * S, y + 76 * S + j, x + b * S, y + 76 * S + j), fill=tuple(int(q) for q in np.array((250, 196, 118)) * (1 - k * .55)))
        for r_ in range(3):
            yy = y + (128 + r_ * 44) * S; d.rectangle((x + a * S, yy, x + b * S, yy + 5 * S), fill='#5a3820'); xx = a + 5
            while xx < b - 16: q = int(R.integers(9, 22)); t = int(R.integers(10, 32)); d.rounded_rectangle((x + xx * S, yy - t * S, x + (xx + q) * S, yy), 4 * S, fill=['#c8782c', '#8a3a20', '#e8d0a0', '#b8283a', '#3f7a48', '#2f5a9a', '#f0c040', '#d86a8a'][R.integers(8)]); xx += q + int(R.integers(2, 6))
        d.polygon([(x + (a + 20) * S, y + 246 * S), (x + (a + 70) * S, y + 76 * S), (x + (a + 95) * S, y + 76 * S), (x + (a + 45) * S, y + 246 * S)], fill='#ffe2b0' if i % 3 == 0 else None); d.rectangle((x + a * S, y + 76 * S, x + b * S, y + 246 * S), outline=sombre, width=5 * S); d.rectangle((x + (a + 6) * S, y + 256 * S, x + (b - 6) * S, y + 284 * S), outline=sombre, width=3 * S)
    d.rectangle((x + 212 * S, y + 76 * S, x + 300 * S, y + 288 * S), fill='#2a2420'); d.rectangle((x + 212 * S, y + 76 * S, x + 300 * S, y + 288 * S), outline=sombre, width=6 * S); d.rectangle((x + 224 * S, y + 90 * S, x + 288 * S, y + 226 * S), fill='#e0a45c'); d.ellipse((x + 282 * S, y + 236 * S, x + 290 * S, y + 244 * S), fill='#ffd87a')
at.resize((1024, 1168), Image.LANCZOS).save(sortie('devanture_couleur'), quality=88, method=6); print('devanture')

# ---------- Garde-corps en fer forgé (transparent) ----------
W, H = 256, 128; K = 4; at = Image.new('L', (W * K, H * K), 0); d = ImageDraw.Draw(at); e = 3 * K
for y in (3, 22, 104, 122): d.rectangle((0, y * K, W * K, y * K + e * 1.2), fill=255)
for i in range(4):
    x = i * 64 * K; d.rectangle((x, 0, x + e, H * K), fill=255); d.ellipse((x + 12 * K, 30 * K, x + 54 * K, 72 * K), outline=255, width=e); d.ellipse((x + 12 * K, 62 * K, x + 54 * K, 104 * K), outline=255, width=e); d.ellipse((x + 25 * K, 58 * K, x + 41 * K, 74 * K), fill=255); [d.ellipse((x + (8 + k * 16) * K, 7 * K, x + (20 + k * 16) * K, 21 * K), outline=255, width=e) for k in range(4)]; [d.line((x + (16 + k * 16) * K, 104 * K, x + (16 + k * 16) * K, 122 * K), fill=255, width=e) for k in range(3)]
a = np.asarray(at.resize((W * 2, H * 2), Image.LANCZOS)); Image.fromarray(np.dstack([np.full_like(a, 255)] * 3 + [a])).save(sortie('garde_couleur'), quality=90, method=6); print('garde')

# ---------- Feuillage (transparent) : quelques rameaux de feuilles ----------
K = 2; W = 512 * K; at = Image.new('RGBA', (W, W), (70, 110, 40, 0)); lum = []
for k in range(330): a = R.uniform(0, 6.283); r = W * .43 * np.sqrt(R.random()); lum.append((W / 2 + np.cos(a) * r, W / 2 + np.sin(a) * r, R.uniform(0, 6.283), R.uniform(30, 56) * K, k / 330))
for x, y, a, l, t in lum:
    q = (.55 + .6 * t) * R.uniform(.85, 1.15); c = np.clip(np.array([118, 150, 62]) * q * (1, 1, R.uniform(.7, 1.1)), 0, 255).astype(int); p = [(x + np.cos(a) * s * l + -np.sin(a) * o * l, y + np.sin(a) * s * l + np.cos(a) * o * l) for s, o in ((-.5, 0), (-.2, .26), (.15, .24), (.55, 0), (.15, -.24), (-.2, -.26))]; m = ImageDraw.Draw(at); m.polygon(p, fill=(*c, 255)); m.line((p[0], p[3]), fill=(*np.clip(c * 1.25, 0, 255).astype(int), 255), width=K)
at.resize((512, 512), Image.LANCZOS).save(sortie('feuilles_couleur'), quality=88, method=6); print('feuilles')

# ---------- Façade haussmannienne entière, pour les quartiers éloignés ----------
fe = Image.open(sortie('fenetre_couleur')); de = Image.open(sortie('devanture_couleur')); T = 1024; g3 = Image.fromarray((np.clip(hexa('#e0d3b8') * (1 + (g2 - 1) * .8) * (1 + sal * .04 + coule * .04)[..., None], 0, 1) * 255).astype(np.uint8)); im = g3.copy(); d = ImageDraw.Draw(im); px = T / 9.2; py = T / 6.45; Yy = lambda y: T - y * py
for k in range(3): im.paste(de.crop((k % 2 * 512, k // 2 * 292, k % 2 * 512 + 512, k // 2 * 292 + 292)).resize((int(2.8 * px), int(1.6 * py))), (int((.13 + k * 3.07) * px), int(Yy(1.66))))
y = 1.85
for e, (h, b) in enumerate(((1.2, .86), (1.2, .88), (1.15, .8), (1.05, .68))):
    d.rectangle((0, Yy(y + .04), T, Yy(y - .05)), fill='#e2d8c0'); d.rectangle((0, Yy(y - .05), T, Yy(y - .09)), fill='#8f8570')
    for i in range(6):
        x = (i + .5) * 9.2 / 6; k = int(R.integers(8)); x0, x1, y0, y1 = int((x - .31) * px), int((x + .31) * px), int(Yy(y + .1 + b)), int(Yy(y + .1)); d.rectangle((x0 - 7, y0 - 10, x1 + 7, y1), fill='#e4dac4'); d.rectangle((x0 - 2, y0 - 2, x1 + 2, y1), fill='#5c5344'); im.paste(fe.crop((k % 4 * 256 + 4, k // 4 * 350 + 4, k % 4 * 256 + 252, k // 4 * 350 + 346)).resize((x1 - x0, y1 - y0)), (x0, y0))
        if e in (1, 2): [d.line((q, Yy(y + .36), q, y1), fill='#23252a', width=2) for q in range(x0 - 4, x1 + 6, 6)]; d.line((x0 - 5, Yy(y + .36), x1 + 5, Yy(y + .36)), fill='#23252a', width=4)
    if e in (0, 3): [d.line((q, Yy(y + .36), q, Yy(y + .04)), fill='#23252a', width=2) for q in range(0, T, 7)]; d.rectangle((0, Yy(y + .38), T, Yy(y + .35)), fill='#1d1f24'); d.rectangle((0, Yy(y - .09), T, Yy(y - .16)), fill='#6f6654')
    y += h
im.save(sortie('facade_couleur'), quality=87, method=6); g = np.asarray(im.filter(ImageFilter.GaussianBlur(1)), np.float32).mean(-1) / 255; r = np.where(g < .4, .25, .85); Image.fromarray((np.stack([np.ones_like(r), r, r * 0], -1) * 255).astype(np.uint8)).save(sortie('facade_creux'), quality=80); print('facade')
