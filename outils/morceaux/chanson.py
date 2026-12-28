# Fabrique les partitions de Métro, boulot, solo ! à partir d'une chanson enregistrée à tempo régulier.
# python3 outils/morceaux/chanson.py <chanson.mp3> <id> <titre> <auteur> <début s> <fin s> [bpm approché]
# début et fin : premier temps de la première et de la dernière mesure du passage ; une mesure de plus est gardée avant, en fondu, pour entrer dans le rythme.
# L'extrait va dans public/musique/perso (jamais envoyé sur GitHub), les notes dans shared/morceaux/<id>.js. Demande numpy et ffmpeg.
import os, subprocess, sys
import numpy as np

SOURCE, ID, TITRE, AUTEUR, DEBUT, FIN = *sys.argv[1:5], float(sys.argv[5]), float(sys.argv[6]); BPM = float(sys.argv[7]) if len(sys.argv) > 7 else 120
RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); SR, PAS, FEN = 44100, 221, 1024
S = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', SOURCE, '-map', '0:a', '-ac', '2', '-ar', str(SR), '-f', 's16le', '-'], check=True, capture_output=True).stdout, '<i2').reshape(-1, 2).astype('f') / 32768
centre, cote = S.mean(1), (S[:, 0] - S[:, 1]) / 2

def spectre(x, fen):
    n = (len(x) - fen) // PAS; w = np.hanning(fen).astype('f'); return np.concatenate([np.abs(np.fft.rfft(np.stack([x[i * PAS:i * PAS + fen] for i in range(a, min(n, a + 4000))]) * w)).astype('f') for a in range(0, n, 4000)])
A, C = spectre(centre, FEN), spectre(cote, FEN); f = np.fft.rfftfreq(FEN, 1 / SR); large = spectre(centre, 4096); fl = np.fft.rfftfreq(4096, 1 / SR)
def attaque(X, a, b, g=30):
    L = np.log1p(g * X[:, (f >= a) & (f < b)]); d = np.maximum(0, L[2:] - L[:-2]).mean(1); d = np.concatenate([[0, 0], d]); return d / d.std()
instant = lambda t: int(round((t * SR - FEN / 2) / PAS)) + 1 # le haut d'une attaque se lit une trame après son début
tout = sum(attaque(A, a, b) for a, b in ((40, 200), (200, 1500), (1500, 6000), (6000, 15000)))

# ---------- Grille : période et décalage qui tombent le mieux sur les attaques ----------
def note_grille(p, d): t = np.arange(DEBUT + d, FIN, p); i = ((t * SR - FEN / 2) / PAS + 1).round().astype(int); return tout[i].mean()
P = max((note_grille(60 / b, d), 60 / b, d) for b in np.arange(BPM - .6, BPM + .61, .05) for d in np.arange(-.06, .061, .004))[1:]; D = max((note_grille(P[0], d), d) for d in np.arange(P[1] - .02, P[1] + .021, .001))[1]; P = P[0]
T0 = DEBUT + D; MES = round((FIN - DEBUT) / P / 4); TEMPS = MES * 4
# Écart local : la grille suit le jeu des musiciens, lissé sur deux mesures.
t = T0 + np.arange(TEMPS) * P; e = np.array([np.average(np.arange(-8, 9), weights=np.maximum(0, tout[instant(x) - 8:instant(x) + 9] - 1) ** 2 + 1e-6) * PAS / SR for x in t])
noyau = np.hanning(11)[1:-1]; e = np.convolve(np.pad(e, 4, 'edge'), noyau / noyau.sum(), 'valid'); heure = lambda q: T0 + q * P + np.interp(q, np.arange(TEMPS), e)
print(f'{60 / P:.2f} bpm, début {T0:.3f} s, {MES} mesures, écart local de {1000 * e.min():.0f} à {1000 * e.max():.0f} ms')

# ---------- Force de chaque croche, par instrument ----------
N = TEMPS * 2; pic = lambda d: np.array([d[max(0, instant(heure(k / 2)) - 5):instant(heure(k / 2)) + 6].max() for k in range(N)]); bruit = lambda v: (v - np.median(v)) / (np.percentile(v, 90) - np.median(v))
grave, caisse, cymbale = (bruit(pic(attaque(A, a, b))) for a, b in ((40, 120), (1500, 6000), (7000, 15000))); gratte = bruit(pic(attaque(C, 500, 5000, 60))) + .5 * bruit(pic(attaque(A, 1500, 5000)))
def hauteur(k, bas, haut, harm): # note tenue après l'attaque, en demi-tons
    a = int((heure(k / 2) * SR + .06 * SR - 2048) / PAS) + 9; X = np.sqrt(large[a:a + 18].mean(0)); h = np.arange(bas, haut, .25); F = 440 * 2 ** ((h - 69) / 12); s = sum(np.interp(F * n, fl, X) * .8 ** n for n in range(1, harm + 1)); return h[s.argmax()], s.max() / X[(fl > 100) & (fl < 4000)].mean()
voix = [hauteur(k, 57, 77, 5) for k in range(N)]; ligne = [hauteur(k, 31, 53, 4)[0] for k in range(N)]
souffle = bruit(pic(attaque(A, 350, 3200))) ; tenue = np.array([v[1] for v in voix]); tenue = (tenue - tenue.mean()) / tenue.std(); saut = np.array([0] + [min(2, abs(voix[k][0] - voix[k - 1][0]) / 2) for k in range(1, N)]); chant = souffle + .5 * tenue + .35 * saut

# ---------- Partitions : les croches les plus marquées de chaque mesure ----------
vol = np.array([np.sqrt((centre[int(heure(m * 4) * SR):int(heure(m * 4) * SR + 4 * P * SR)] ** 2).mean()) for m in range(MES)]); vif = np.argsort(np.argsort(vol)) / max(1, MES - 1)
def choisir(force, m, n, bonus): s = force[m * 8:m * 8 + 8] + np.array(bonus); return sorted(np.argsort(-s)[:n] + m * 8)
def contour(ks, h): # la main suit la mélodie : plus haut à droite, plus bas à gauche
    out, v = [], 1
    for i, k in enumerate(ks):
        if i: d = h[k] - h[ks[i - 1]]; v = v if abs(d) < .75 else min(2, v + 1) if d > 0 else max(0, v - 1)
        if i > 2 and out[-1][1] == out[-2][1] == out[-3][1] == v and abs(h[k] - h[ks[i - 1]]) >= .75: v = 1 if v != 1 else (2 if h[k] > np.median(h) else 0)
        out.append((k, v))
    return out
notes = {k: [] for k in ('guitare', 'batterie', 'basse', 'chant')}; kc, kb = [], []
for m in range(MES):
    fort = vif[m] > .45; dur = m >= 4
    for k in choisir(np.maximum(grave, caisse), m, 5 + fort * dur, (1.2, 0, 1.2, 0, 1.2, 0, 1.2, 0)): q = k % 8; notes['batterie'].append((k, 1 if q in (2, 6) else 0 if q in (0, 4) or grave[k] >= cymbale[k] else 2))
    g = choisir(gratte, m, 5 + fort * dur, (.2, 1.2, 0, 1.2, .2, 1.2, 0, 1.2)); a = m % 4
    for i, k in enumerate(g): notes['guitare'].append((k, ((0, 1, 0, 2, 1, 2), (2, 1, 2, 0, 1, 0), (0, 0, 1, 1, 2, 1), (2, 2, 1, 0, 1, 2))[a][i]))
    kb += choisir(grave, m, 5 + dur, (.8, 0, .4, 0, .8, 0, .4, 0)); kc += choisir(chant, m, 5 + fort * dur, (.2, 0, .1, 0, .2, 0, .1, 0))
notes['basse'] = contour(kb, np.array(ligne)); notes['chant'] = contour(kc, np.array([v[0] for v in voix]))

# ---------- Extrait et fichier ----------
COUPE = heure(0) - 4 * P; DUREE = heure(TEMPS - .001) + P - COUPE + 1.2; sortie = os.path.join(RACINE, 'public', 'musique', 'perso', f'{ID}.mp3'); os.makedirs(os.path.dirname(sortie), exist_ok=True)
X = S[int(COUPE * SR):int((COUPE + DUREE) * SR)].copy(); n = int(1.4 * SR); X[:n] *= np.linspace(0, 1, n)[:, None] ** 2; n = int(1.1 * SR); X[-n:] *= np.linspace(1, 0, n)[:, None]; COUPE = int(COUPE * SR) / SR
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-map_metadata', '-1', '-b:a', '192k', sortie], input=(X * 32767).astype('<i2').tobytes(), check=True)
L = {i: [(round(1000 * (heure(k / 2) - COUPE)), v) for k, v in l] for i, l in notes.items()}
for i, l in L.items(): t = [a for a, _ in l]; print(i, len(l), 'notes, écart minimum', min(np.diff(t)), 'ms, voies', [sum(v == q for _, v in l) for q in range(3)])
print('niveau', round(float(np.sqrt((X ** 2).mean())), 3), 'durée', round(DUREE, 2))
corps = ',\n'.join(f"    {i}: [{', '.join(f'{a}, {b}' for a, b in l)}]" for i, l in L.items()); vol = round(2.4 * .19 / float(np.sqrt((X ** 2).mean())), 2)
open(os.path.join(RACINE, 'shared', 'morceaux', f'{ID}.js'), 'w', encoding='utf8').write(f"// Fabriqué par outils/morceaux/chanson.py. Partitions : [milliseconde, voie, milliseconde, voie…] ; voie : 0 gauche, 1 bas, 2 droite.\nexport const {ID} = {{\n  id: '{ID}', titre: {TITRE!r}, auteur: {AUTEUR!r}, f: 'perso/{ID}.mp3', bpm: {60 / P:.2f}, debut: 0, duree: {DUREE:.2f}, vol: {vol},\n  notes: {{\n{corps},\n  }},\n}};\n")
