# « Direct au terminus », morceau original de Métro, boulot, solo ! : fabrique la musique et ses quatre partitions, notées à partir des mêmes événements.
# python3 outils/morceaux/terminus.py      (demande numpy et ffmpeg)
import os, subprocess, json, wave
import numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.join(ICI, '..', '..')
SR = 44100; BPM = 132; N = 60 / BPM; MESURES = 26; DUREE = MESURES * 4 * N + 1.6; r = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
piste = {k: np.zeros(int(DUREE * SR) + SR) for k in ('batterie', 'basse', 'guitare', 'chant')}; notes = {k: [] for k in piste}
def met(k, t, s, v=1.0): i = int(t * SR); s = s[:len(piste[k]) - i]; piste[k][i:i + len(s)] += s * v
def bande(x, bas, haut): # filtre simple, par le spectre
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (bas / np.maximum(f, 1)) ** 4) / (1 + (f / haut) ** 4); return np.fft.irfft(X, len(x))
t_ = lambda d: np.arange(int(d * SR)) / SR
def corde(f, d, amorti=.996, dur=.5): # corde pincée (Karplus-Strong), par périodes entières
    n = max(2, int(SR / f)); b = r.uniform(-1, 1, n); b = dur * b + (1 - dur) * np.roll(b, 1); out = []; k = int(d * SR / n) + 2
    for _ in range(k): out.append(b); b = amorti * .5 * (b + np.roll(b, 1))
    x = np.concatenate(out); q = np.interp(np.arange(int(d * SR)) * f / (SR / n), np.arange(len(x)), x); q[-400:] *= np.linspace(1, 0, 400); return q
# ---------- Instruments ----------
def grosse(): t = t_(.32); return np.sin(2 * np.pi * (48 * t + 62 * .045 * (1 - np.exp(-t / .045)))) * np.exp(-t / .11) + .25 * r.normal(size=len(t)) * np.exp(-t / .004)
def claire(): t = t_(.26); return .55 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / .06) + .75 * bande(r.normal(size=len(t)), 900, 9000) * np.exp(-t / .085)
def charley(o=0): t = t_(.3 if o else .07); return bande(r.normal(size=len(t)), 7000, 16000) * np.exp(-t / (.11 if o else .02))
def crash(): t = t_(1.5); return bande(r.normal(size=len(t)), 3500, 15000) * np.exp(-t / .42)
def tom(f): t = t_(.3); return np.sin(2 * np.pi * (f * t + f * .02 * (1 - np.exp(-t / .03)))) * np.exp(-t / .12)
def accord(m, d, etouffe): x = sum(corde(hz(m + k), d, .975 if etouffe else .997, .7) for k in (0, 7, 12)); x = np.tanh(x * 3.2); return bande(x, 110, 4200 if not etouffe else 2400)
def solo(m, d): t = t_(d); x = corde(hz(m), d, .9985, .8); return bande(np.tanh(x * 5), 200, 5200)
def voix(m, d, m0=None): # « wa » au mégaphone : dents de scie passées dans trois résonances qui s'ouvrent
    t = t_(d); f = hz(m) * (1 + .012 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / .18)); f = f * (1 - .12 * np.exp(-t / .03)); ph = np.cumsum(f) / SR; x = 2 * (ph % 1) - 1; a = sum(bande(x, q * .82, q * 1.18) * g for q, g in ((430, 1), (900, .5), (2500, .35))); o = sum(bande(x, q * .82, q * 1.18) * g for q, g in ((800, 1), (1250, .9), (2700, .5)))
    k = np.clip(t / .09, 0, 1); e = np.minimum(1, t / .012) * np.minimum(1, (d - t) / .05); return bande(np.tanh((a * (1 - k) + o * k) * 3), 380, 3600) * e
# ---------- Le morceau : couplet, refrain, pont, refrain ; mi mineur ----------
def note(k, temps, voie): notes[k].append((round(temps * N * 1000), voie))
MI, SOL, LA, DO, RE, SI = 40, 43, 45, 48, 50, 47
for m in range(MESURES):
    b = m * 4; partie = 'intro' if m < 2 else 'couplet' if m < 10 else 'refrain' if m < 14 else 'pont' if m < 18 else 'refrain2' if m < 24 else 'fin'; fort = partie.startswith('refrain') or partie == 'fin'; g = (m % 4)
    if m == MESURES - 2: # final : trois coups, puis l'accord tenu
        for i, q in enumerate((0, .5, 1, 2, 2.5, 3)):
            t = (b + q) * N; met('batterie', t, grosse(), .9); met('batterie', t, claire(), .6); met('guitare', t, accord(MI + (0, 3, 5)[i % 3], .3, False), .3); met('basse', t, np.tanh(2 * corde(hz(28 + (0, 3, 5)[i % 3]), .3)), .5); met('chant', t, voix(64 + (0, 3, 5)[i % 3], .22), .5)
            for k in notes: note(k, b + q, i % 3)
        continue
    if m == MESURES - 1:
        t = b * N; met('batterie', t, crash(), .7); met('batterie', t, grosse(), 1); met('guitare', t, accord(MI, 2.4, False), .4); met('basse', t, np.tanh(2 * corde(hz(28), 2.2)), .6); met('chant', t, voix(76, 1.5), .5)
        for k in notes: note(k, b, 0); note(k, b, 2)
        continue
    # batterie
    if m % 4 == 0 or fort and m % 2 == 0: met('batterie', b * N, crash(), .42)
    pieds = (0, 1.5, 2) if not fort else (0, .5, 1.5, 2, 2.5); [met('batterie', (b + q) * N, grosse(), .9) for q in pieds]; [met('batterie', (b + q) * N, claire(), .75) for q in (1, 3)]
    for q in np.arange(0, 4, .5): met('batterie', (b + q) * N, charley(fort and q % 1 == .5), .34 if q % 1 else .24)
    casse = m % 4 == 3 and partie != 'intro'
    if casse: [met('batterie', (b + 3 + i * .25) * N, tom((190, 150, 120, 95)[i]), .7) for i in range(4)]
    if partie == 'intro': [note('batterie', b + q, v) for q, v in ((0, 1), (1, 2), (2, 1), (3, 2))]
    elif not fort: [note('batterie', b + q, v) for q, v in ((0, 1), (1, 2), (1.5, 1), (2, 1) if g % 2 else (2.5, 0), (3, 2))]; casse and note('batterie', b + 3.5, 0)
    else: [note('batterie', b + q, v) for q, v in ((0, 1), (.5, 0), (1, 2), (1.5, 1), (2, 1), (2.5, 0), (3, 2))]; (casse or m > 20) and note('batterie', b + 3.5, 0 if m % 2 else 1)
    # basse
    fond = {'intro': (MI, MI, MI, MI), 'couplet': (MI, MI, SOL, LA), 'pont': (DO, RE, MI, SI - 12 + 12), 'refrain': (MI, DO, SOL, RE), 'refrain2': (MI, DO, SOL, RE)}.get(partie, (MI,) * 4)[g] - 12
    motif = [(0, 0), (.75, 0), (1.5, 12), (2, 0), (2.75, 7), (3.5, 10)] if not fort else [(q / 2, (0, 0, 7, 0, 12, 0, 7, 5)[q]) for q in range(8)]
    for q, d in motif: met('basse', (b + q) * N, np.tanh(2.2 * corde(hz(fond + d), .34 if not fort else .22, .994, .35)), .52)
    garde = [(0, 0), (1.5, 12), (2, 0), (3.5, 10)] if partie == 'intro' else [(0, 0), (1, 7), (2, 0), (2.75, 7), (3.5, 10)] if not fort else [(q / 2, (0, 0, 7, 0, 12, 0, 7, 5)[q]) for q in range(8) if q != 1]
    if partie == 'couplet' or partie == 'pont': garde = [x for x in motif if x[0] != .75]
    for q, d in garde: note('basse', b + q, 0 if d == 0 else 1 if d in (5, 7) else 2)
    # guitare : riff étouffé au couplet, accords ouverts au refrain, solo au pont
    ac = {'couplet': (MI, MI, SOL, LA), 'refrain': (MI, DO, SOL, RE), 'refrain2': (MI, DO, SOL, RE)}.get(partie, (MI,) * 4)[g]
    if partie == 'pont':
        gamme = [64, 67, 69, 71, 74, 76, 79, 76]; ordre = [[0, 1, 2, 3, 4, 3, 2], [2, 3, 4, 5, 4, 3, 1], [3, 4, 5, 6, 5, 4, 3], [6, 5, 4, 3, 2, 1, 0]][g]
        for i, d in enumerate(ordre):
            met('guitare', (b + i * .5) * N, solo(gamme[d], .42), .42); v = 0 if i == 0 and d < 3 else (2 if i and d > ordre[i - 1] else 0) if i % 3 != 1 else 1; note('guitare', b + i * .5, v)
    elif fort:
        for i, (q, d) in enumerate(((0, .9), (1, .4), (1.5, .4), (2, .9), (3, .4), (3.5, .4))): met('guitare', (b + q) * N, accord(ac + (0, 0, 2, 0, 0, 3)[i], d * N * 1.05, False), .3); note('guitare', b + q, (0, 1, 2, 0, 1, 2)[i] if g % 2 == 0 else (2, 1, 0, 2, 0, 1)[i])
        if m > 19: note('guitare', b + 2.5, 1); met('guitare', (b + 2.5) * N, accord(ac, .2, True), .3)
    else:
        for i, (q, d, e) in enumerate(((0, 0, 0), (.5, 0, 1), (1, 3, 0), (1.5, 0, 1), (2, 5, 0), (2.5, 0, 1), (3, 3, 0), (3.5, 0, 1))): met('guitare', (b + q) * N, accord(ac + d, .17 if e else .24, bool(e)), .3)
        [note('guitare', b + q, v) for q, v in (((0, 0), (1, 1), (2, 2), (3, 1)) if m < 4 else ((0, 0), (.5, 0), (1, 1), (2, 2), (3, 1)) if g % 2 == 0 else ((0, 0), (1, 1), (1.5, 0), (2, 2), (2.5, 0), (3, 1)))]
    # chant au mégaphone
    if partie != 'intro':
        air = {'couplet': [[(0, 64), (.5, 64), (1, 67), (2, 64)], [(0, 64), (.5, 67), (1.5, 69), (2.5, 67)], [(0, 67), (.5, 67), (1, 71), (2, 67)], [(0, 69), (1, 71), (2, 69), (3, 67)]], 'pont': [[(0, 72), (2, 71)], [(0, 74), (2, 71)], [(0, 76), (1, 74), (2, 71)], [(0, 71), (1, 71), (2, 71), (3, 74)]]}.get(partie, [[(0, 76), (.5, 76), (1, 74), (1.5, 71), (2, 74), (3, 76)], [(0, 76), (.5, 74), (1, 72), (2, 74), (3, 72)], [(0, 71), (.5, 71), (1, 74), (1.5, 76), (2, 79), (3, 76)], [(0, 74), (.5, 74), (1, 76), (2, 74), (2.5, 71), (3, 69)]])[g]; av = None
        for i, (q, h) in enumerate(air):
            s = air[i + 1][0] if i + 1 < len(air) else 4; met('chant', (b + q) * N, voix(h, min(1.6, (s - q) * N * .88)), .5); note('chant', b + q, 1 if av is None or h == av else 2 if h > av else 0); av = h
        if partie == 'pont': note('chant', b + 3, 0) if (b + 3) * N * 1000 not in [x[0] for x in notes['chant']] and air[-1][0] < 3 else None; air[-1][0] < 3 and met('chant', (b + 3) * N, voix(air[-1][1] - 2, .3), .4)
    else: [(met('chant', (b + q) * N, voix(64, .16), .5), note('chant', b + q, v)) for q, v in ((0, 1), (1, 1), (2, 0), (3, 2))]
# ---------- Mélange ----------
def salle(x, d=.18, k=.16): y = x.copy(); [y.__iadd__(np.concatenate([np.zeros(int(SR * d * q)), x])[:len(x)] * k * p) for q, p in ((.21, 1), (.37, .8), (.61, .6), (1, .5))]; return y
G = piste['batterie'] * .8 + piste['basse'] * .75 + salle(piste['guitare']) * .95 + salle(piste['chant']) * .5; D = piste['batterie'] * .8 + piste['basse'] * .75 + salle(piste['guitare'], .23) * .62 + salle(piste['chant'], .27) * .62
S = np.stack([G, D], 1)[:int(DUREE * SR)]; S = np.tanh(S * 1.15 / np.percentile(np.abs(S), 99.6)) * .86; S[-SR // 3:] *= np.linspace(1, 0, SR // 3)[:, None]
wav = '/tmp/son/terminus.wav'; os.makedirs('/tmp/son', exist_ok=True)
with wave.open(wav, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((S * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-b:a', '160k', os.path.join(RACINE, 'public', 'musique', 'metro', 'terminus.mp3')], check=True)
# ---------- Partitions ---------- [milliseconde, voie, milliseconde, voie…] ; voie : 0 gauche, 1 bas, 2 droite
sortie = {k: sorted(set(v)) for k, v in notes.items()}
for k, v in sortie.items(): e = sorted({a for a, _ in v}); print(k, len(v), 'notes, écart minimum', min(b - a for a, b in zip(e, e[1:])), 'ms, voies', [sum(q == i for _, q in v) for i in range(3)])
L = ',\n'.join(f"    {k}: [{', '.join(f'{a}, {b}' for a, b in v)}]" for k, v in sortie.items())
open(os.path.join(RACINE, 'shared', 'morceaux', 'terminus.js'), 'w', encoding='utf8').write(f"// Fabriqué par outils/morceaux/terminus.py. Partitions : [milliseconde, voie, milliseconde, voie…] ; voie : 0 gauche, 1 bas, 2 droite.\nexport const terminus = {{\n  id: 'terminus', secours: true, titre: 'Direct au terminus', auteur: 'Morceau original de Cap Comète', f: 'metro/terminus.mp3', bpm: {BPM}, debut: 0, duree: {round(DUREE, 2)}, vol: 2.4,\n  notes: {{\n{L},\n  }},\n}};\n")
