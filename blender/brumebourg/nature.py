"""Végétation de toute l'île : un modèle, beaucoup de copies. Les quartiers réservent leur place avant (W.pris) ou refusent la leur (SANS)."""
from socle import *
FIGE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vegetation.json')
SANS = [] # (x, z, rx, rz) : pas de végétation sauvage ici (champs, cours, quais)
def libre(x, z): return all(math.hypot((x - a) / rx, (z - b) / rz) > 1 for a, b, rx, rz in SANS)
def roseau(A):
    for i in range(5): a = i * 1.26; A.tube('uni', [(math.cos(a) * .15, 0, math.sin(a) * .15), (math.cos(a) * .25, .8, math.sin(a) * .25), (math.cos(a) * .42, 1.25 + .2 * (i % 2), math.sin(a) * .42)], [.05, .045, .03], 7, 2, '#4cb85a', jit=0); i % 2 or A.ball('uni', .1, (math.cos(a) * .42, 1.45 + .2 * (i % 2), math.sin(a) * .42), (1, 2.2, 1), 10, tint='#a8643c', jit=0)
bouquet = lambda cs: lambda A: [fleur(A, (math.cos(k * 2.4) * .34 * k ** .5, 0, math.sin(k * 2.4) * .34 * k ** .5), 1 - .1 * k, c) for k, c in enumerate(cs)]
def arbre_rond(c1, c2, c3): # feuillage en boules, tronc à racines
    def f(A):
        T = '#a3663f'; A.tube('uni', [(0, -.2, 0), (.08, .9, 0), (-.05, 1.9, .05), (0, 2.7, 0)], [.42, .27, .23, .18], 12, 4, T, jit=0); [A.tube('uni', [(math.cos(a) * .12, .45, math.sin(a) * .12), (math.cos(a) * .5, .08, math.sin(a) * .5), (math.cos(a) * .8, -.12, math.sin(a) * .8)], [.2, .14, .06], 8, 3, T, jit=0) for a in np.arange(5) / 5 * TAU]
        for x, y, z, r, c in ((0, 3.5, 0, 1.35, c1), (.95, 3.0, .2, .85, c2), (-.9, 3.1, .3, .9, c1), (.1, 3.0, .95, .85, c2), (-.1, 3.1, -.9, .85, c3), (.35, 4.4, .1, .85, c2), (-.5, 4.25, -.1, .7, c1)): A.ball('uni', r, (x, y, z), (1.05, .9, 1), 20, tint=c, jit=.03)
        for i in range(26): a = i * 2.4; t = math.acos(1 - 1.3 * (i + .5) / 26); n = Vector((math.sin(t) * math.cos(a), math.cos(t), math.sin(t) * math.sin(a))); feuille(A, (n.x * 1.65, 3.55 + n.y * 1.45, n.z * 1.6), n + Vector((0, .15, 0)), .5, .2, (c2, c3)[i % 2], .5, K=3)
    return f
def construire(W):
    M = dict(sapinA=lambda A: sapin(A, (0, 0, 0), 1, .7), sapinB=lambda A: sapin(A, (0, 0, 0), 1, .7), arbre=arbre_rond('#ff9340', '#ffab4a', '#ffbf5a'), arbreV=arbre_rond('#46b956', '#62cf5a', '#86dd66'), arbreR=arbre_rond('#ff7f9f', '#ff9dba', '#ffc1d2'), buisson=lambda A: buisson(A, (0, 0, 0), 1), rocher=lambda A: rocher(A, (0, 0, 0), 1), champignon=lambda A: champignon(A, (0, 0, 0)), bouquetA=bouquet(('#ff6fa0', '#ffc02e', '#ffffff')), bouquetB=bouquet(('#4fb4ff', '#ff7d5a', '#c07bff')), touffe=lambda A: touffe(A, (0, 0, 0)), roseau=roseau, nenuphar=lambda A: nenuphar(A, (0, 0, 0)))
    [W.modele(n, f) for n, f in M.items()]; arb = []; avant = {n: len(W.inst.get(n, ())) for n in M}
    # Végétation figée : semée une seule fois, puis relue. Changer un quartier ne déplace plus les arbres du reste de l'île (effacer le fichier pour tout ressemer).
    if os.path.exists(FIGE):
        for n, L in json.load(open(FIGE)).items(): W.inst.setdefault(n, []).extend((x, (sol(x, z) + y) if n != 'nenuphar' else y, z, ry, s) for x, y, z, ry, s in L)
        return
    for i in range(9000):
        x, z = uni(-50, 66), uni(-48, 44); d = dist(x, z)
        if len(arb) >= 190: break
        if d < 3.4 or cote(x, z) < 2.4 or dedans(x, z) or etang(x, z) < 1.25 or W.pres(x, z, 1.7) or not libre(x, z): continue
        foret = x < -5 and z < -16 or z < -36; y, s = sol(x, z), uni(.75, 1.25); h = 8.2 if foret else 4.8
        if not foret and rnd() < .45: continue
        if not degage(x, z, h * s * 1.35, y, .7 if foret else 1.7 * s) or any(math.hypot(a - x, b - z) < (2.7 if foret else 3.6) for a, b in arb): continue
        arb.append((x, z)); W.pris.append((x, z, 1.0)); W.copie(('sapinA', 'sapinB', 'sapinA', 'arbreV')[i % 4] if foret else ('arbre', 'arbreV', 'arbreV', 'arbreR')[i % 4], x, z, s, d=.15)
    for i in range(6500):
        x, z = uni(-50, 66), uni(-48, 44); d = dist(x, z); c = cote(x, z)
        if d < 2.75 or c < .8 or dedans(x, z) or etang(x, z) < 1.1 or W.pres(x, z, .35) or not libre(x, z): continue
        y, t, massif = sol(x, z), rnd(), bruit(x * .16, z * .16, 9)
        if c < 2.6:
            if t < .03: W.copie('rocher', x, z, uni(.4, .9), d=.1); W.pris.append((x, z, .8))
            continue
        if t < .05 and d > 3.2 and not W.pres(x, z, 1.0): W.copie('buisson', x, z, uni(.65, 1.1), d=.1); W.pris.append((x, z, 1.1))
        elif t < .065: W.copie('rocher', x, z, uni(.35, .8), d=.1); W.pris.append((x, z, .7))
        elif t < .08: W.copie('champignon', x, z, uni(.8, 1.4)); W.pris.append((x, z, .4))
        elif massif > .08 and t < .3: W.copie(('bouquetA', 'bouquetB')[i % 2], x, z, uni(.9, 1.3), d=.02); W.pris.append((x, z, .45))
        elif t > .925: W.copie('touffe', x, z, uni(.8, 1.35), d=.03); W.pris.append((x, z, .3))
    for i in range(80):
        a = rnd() * TAU; x, z = ETANG[0] + math.cos(a) * ETANG[2] * 1.02, ETANG[1] + math.sin(a) * ETANG[3] * 1.02
        if dist(x, z) > 2.3 and not W.pres(x, z, .3) and (math.sin(a) < .2 or rnd() < .4): W.copie('roseau', x, z, uni(.7, 1.2), d=.05)
    for i in range(90):
        a = rnd() * TAU; r = uni(.35, .85); x, z = ETANG[0] + math.cos(a) * ETANG[2] * r, ETANG[1] + math.sin(a) * ETANG[3] * r
        if dist(x, z) > 2.4 and math.hypot(x - ILE[0], z - ILE[1]) > 4.6 and all(math.hypot(x - q[0], z - q[2]) > 1.5 for q in W.inst.get('nenuphar', ())): W.copie('nenuphar', x, z, uni(.8, 1.4), y=-.43)
    json.dump({n: [[round(float(v), 4) for v in (x, y - (sol(x, z) if n != 'nenuphar' else 0), z, ry, s)] for x, y, z, ry, s in W.inst.get(n, [])[k:]] for n, k in avant.items()}, open(FIGE, 'w'))
