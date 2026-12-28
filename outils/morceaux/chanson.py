# Fabrique les partitions de Métro, boulot, solo ! à partir d'une chanson enregistrée, même si son tempo bouge un peu.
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

# ---------- Grille : les temps sont suivis un par un, la chanson peut donc accélérer ou ralentir ----------
IPS = SR / PAS; vers = lambda i: (np.asarray(i) - 1) / IPS + FEN / 2 / SR; net = np.maximum(0, tout - np.convolve(tout, np.ones(200) / 200, 'same')); net /= net.std()
def suivre(bpm): # chaîne de temps qui tombe sur les attaques les plus fortes en gardant un tempo régulier
    p = 60 * IPS / bpm; ecarts = np.arange(int(p * .9), int(p * 1.1) + 1); peine = -1200 * np.log(ecarts / p) ** 2; C = net.copy(); avant = np.full(len(net), -1)
    for k in range(ecarts[-1], len(net)): c = C[k - ecarts] + peine; j = c.argmax(); C[k] += c[j]; avant[k] = k - ecarts[j]
    k = len(net) - int(8 * p) + C[-int(8 * p):-int(6 * p)].argmax(); l = []
    while k > 0: l.append(k); k = avant[k]
    return np.array(l[::-1])
suite = suivre(BPM); brut = vers(suite); i0 = np.abs(brut - DEBUT).argmin(); TEMPS = int(round((np.abs(brut - FIN).argmin() - i0) / 4)) * 4; MES = TEMPS // 4
def lisser(i, l=6): # droite ajustée aux temps voisins, pondérée par la force des attaques
    k = np.arange(max(0, i - l), min(len(brut), i + l + 1)); w = np.sqrt((1 - (np.abs(k - i) / (l + 1)) ** 2) * (.05 + net[suite[k]])); return np.polyval(np.polyfit(k - i, brut[k], 1, w=w), 0)
temps = np.array([lisser(i) for i in range(i0 - 4, min(len(brut), i0 + TEMPS + 5))]); heure = lambda q: float(np.interp(q + 4, np.arange(len(temps)), temps)); P = (heure(TEMPS) - heure(0)) / TEMPS; d = np.diff(temps)
print(f'{60 / P:.2f} bpm (de {60 / np.percentile(d, 98):.1f} à {60 / np.percentile(d, 2):.1f}), de {heure(0):.2f} à {heure(TEMPS):.2f} s, {MES} mesures')
# Chaque note se cale sur l'attaque entendue la plus proche, si elle est nette.
seuil = np.percentile(net, 90)
def caler(q): t = heure(q); i = instant(t); z = net[i - 6:i + 7] * np.hanning(17)[2:-2]; j = z.argmax(); return t + (float(vers(i - 6 + j)) - t) * min(1, net[i - 6 + j] / seuil / 1.5) if net[i - 6 + j] > seuil * .6 else t

# ---------- Force de chaque croche, par instrument ----------
N = TEMPS * 2; pic = lambda d: np.array([d[max(0, instant(heure(k / 2)) - 5):instant(heure(k / 2)) + 6].max() for k in range(N)]); bruit = lambda v: (v - np.median(v)) / (np.percentile(v, 90) - np.median(v))
grave, caisse, cymbale = (bruit(pic(attaque(A, a, b))) for a, b in ((40, 120), (1500, 6000), (7000, 15000))); gratte = bruit(pic(attaque(C, 500, 5000, 60))) + .5 * bruit(pic(attaque(A, 1500, 5000)))
def hauteur(k, bas, haut, harm): # note tenue après l'attaque, en demi-tons
    a = int((heure(k / 2) * SR + .06 * SR - 2048) / PAS) + 9; X = np.sqrt(large[a:a + 18].mean(0)); h = np.arange(bas, haut, .25); F = 440 * 2 ** ((h - 69) / 12); s = sum(np.interp(F * n, fl, X) * .8 ** n for n in range(1, harm + 1)); return h[s.argmax()], s.max() / X[(fl > 100) & (fl < 4000)].mean()
voix = [hauteur(k, 57, 77, 5) for k in range(N)]; ligne = [hauteur(k, 31, 53, 4)[0] for k in range(N)]
souffle = bruit(pic(attaque(A, 350, 3200))) ; tenue = np.array([v[1] for v in voix]); tenue = (tenue - tenue.mean()) / tenue.std(); saut = np.array([0] + [min(2, abs(voix[k][0] - voix[k - 1][0]) / 2) for k in range(1, N)]); chant = souffle + .5 * tenue + .35 * saut

# ---------- Partitions : les croches les plus marquées, de plus en plus nombreuses ; jamais deux touches à la fois ----------
vol = np.array([np.sqrt((centre[int(heure(m * 4) * SR):int(heure(m * 4) * SR + 4 * P * SR)] ** 2).mean()) for m in range(MES)]); vif = np.argsort(np.argsort(vol)) / max(1, MES - 1)
PALIERS = (.12, .35, .6, .8); palier = lambda m: sum((m + .5) / MES > p for p in PALIERS) # de 0 (début) à 4 (fin)
def choisir(force, m, bonus, plus=0): n = min(8, (5, 6, 7, 7, 8)[palier(m)] + plus - (vif[m] < .25)); s = force[m * 8:m * 8 + 8] + np.array(bonus); return sorted(np.argsort(-s)[:n] + m * 8)
def contour(ks, h): # la main suit la mélodie : plus haut à droite, plus bas à gauche ; plus on avance, moins une touche se répète
    out, v = [], 1
    for i, k in enumerate(ks):
        n = 1 if palier(k // 8) > 2 else 2 if palier(k // 8) > 0 else 3
        if i: e = h[k] - h[ks[i - 1]]; v = v if abs(e) < .75 else min(2, v + 1) if e > 0 else max(0, v - 1)
        if i >= n and all(o[1] == v for o in out[-n:]): v = 1 if v != 1 else (2 if h[k] >= np.median(h) else 0) if k % 4 else (0 if h[k] >= np.median(h) else 2)
        out.append((k, v))
    return out
notes = {k: [] for k in ('guitare', 'batterie', 'basse', 'chant')}; kc, kb = [], []
RIFFS = ((0, 1, 0, 2, 1, 2, 0, 1), (2, 1, 2, 0, 1, 0, 2, 1), (0, 1, 2, 1, 0, 1, 2, 0), (2, 0, 1, 2, 1, 0, 1, 2))
for m in range(MES):
    for k in choisir(np.maximum(grave, caisse), m, (1.2, 0, 1.2, 0, 1.2, 0, 1.2, 0)): q = k % 8; notes['batterie'].append((k, 1 if q in (2, 6) else 0 if q in (0, 4) or grave[k] >= cymbale[k] else 2))
    for i, k in enumerate(choisir(gratte, m, (.2, 1.2, 0, 1.2, .2, 1.2, 0, 1.2))): notes['guitare'].append((k, RIFFS[m % 4][i]))
    kb += choisir(grave, m, (.8, 0, .4, 0, .8, 0, .4, 0)); kc += choisir(chant, m, (.2, 0, .1, 0, .2, 0, .1, 0))
notes['basse'] = contour(kb, np.array(ligne)); notes['chant'] = contour(kc, np.array([v[0] for v in voix]))
# Enchaînements rapides : une note glissée entre deux croches voisines, là où la chanson en a le plus. Aller-retour entre deux touches, pour que ça reste jouable.
def entre(a, b, X=A): d = attaque(X, a, b); return np.array([d[max(0, instant(heure(k / 2 + .25)) - 5):instant(heure(k / 2 + .25)) + 6].max() for k in range(N)])
fin = {'batterie': entre(1500, 15000), 'basse': entre(40, 400), 'guitare': entre(500, 5000, C) + entre(1500, 5000), 'chant': entre(350, 3200)}; rapides = {}
for nom, l in notes.items():
    voie = dict(l); rapides[nom] = []
    for m in range(MES):
        n = (0, 0, 1, 2, 3)[palier(m)] - (vif[m] < .25); pris = []
        for k in sorted(range(m * 8, m * 8 + 7), key=lambda k: -fin[nom][k]):
            if len(pris) >= n: break
            if k in voie and k + 1 in voie and all(abs(k - j) > 1 for j in pris): pris.append(k); a, c = voie[k], voie[k + 1]; milieu = c if c != a else (1 if a != 1 else 2 if m % 2 else 0); voie[k + 1] = a; rapides[nom].append((k, milieu))
    notes[nom] = sorted(voie.items())

# ---------- Extrait et fichier ----------
COUPE = max(0, heure(0) - 4 * P); DUREE = heure(TEMPS) - COUPE + 1.7; sortie = os.path.join(RACINE, 'public', 'musique', 'perso', f'{ID}.mp3'); os.makedirs(os.path.dirname(sortie), exist_ok=True)
X = S[int(COUPE * SR):int((COUPE + DUREE) * SR)].copy(); n = int(1.4 * SR); X[:n] *= np.linspace(0, 1, n)[:, None] ** 2; n = int(1.1 * SR); X[-n:] *= np.linspace(1, 0, n)[:, None]; COUPE = int(COUPE * SR) / SR
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-map_metadata', '-1', '-b:a', '192k', sortie], input=(X * 32767).astype('<i2').tobytes(), check=True)
L = {i: sorted([(round(1000 * (caler(k / 2) - COUPE)), v) for k, v in l] + [(round(1000 * ((caler(k / 2) + caler((k + 1) / 2)) / 2 - COUPE)), v) for k, v in rapides[i]]) for i, l in notes.items()}
for i, l in L.items(): t = [a for a, _ in l]; print(i, len(l), 'notes, dont', len(rapides[i]), 'rapides, par quart', [sum(DUREE * q <= a / 250 < DUREE * (q + 1) for a, _ in l) for q in range(4)], ', écart minimum', min(np.diff(t)), 'ms, voies', [sum(v == q for _, v in l) for q in range(3)])
print('niveau', round(float(np.sqrt((X ** 2).mean())), 3), 'durée', round(DUREE, 2))
corps = ',\n'.join(f"    {i}: [{', '.join(f'{a}, {b}' for a, b in l)}]" for i, l in L.items()); vol = round(2.4 * .19 / float(np.sqrt((X ** 2).mean())), 2)
open(os.path.join(RACINE, 'shared', 'morceaux', f'{ID}.js'), 'w', encoding='utf8').write(f"// Fabriqué par outils/morceaux/chanson.py. Partitions : [milliseconde, voie, milliseconde, voie…] ; voie : 0 gauche, 1 bas, 2 droite.\nexport const {ID} = {{\n  id: '{ID}', titre: {TITRE!r}, auteur: {AUTEUR!r}, f: 'perso/{ID}.mp3', bpm: {60 / P:.2f}, debut: 0, duree: {DUREE:.2f}, vol: {vol},\n  notes: {{\n{corps},\n  }},\n}};\n")
