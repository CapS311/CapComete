# Tenue de plage des personnages, pour Vent de face : torse et bras nus, short de bain, pieds nus, lunettes, joues gonflées. Mêmes pivots que personnage.py.
# blender -b --factory-startup --python maillot.py
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'personnage.py'), encoding='utf8').read().split('\n# --- Tête')[0])

def torse(A):
    B(A, .215, (0, .92, 0), (1.14, .98, .78)); B(A, .222, (0, .74, .012), (1.03, 1, .88)); B(A, .13, (0, 1.05, 0), (1.45, .65, .9)); B(A, .09, (0, 1.14, 0), (1, 1.3, 1)); [B(A, .098, (s * .225, 1.0, 0)) for s in (-1, 1)]; [B(A, .11, (s * .1, .945, .105), (1.05, .8, .6)) for s in (-1, 1)]; B(A, .19, (0, .6, 0), (1.1, .7, .86))
def teint_torse(x, y, z):
    k = math.exp(-(x * x + (y - .715) ** 2) / .00035) * (z > .1); rose = .35 * math.exp(-((abs(x) - .23) ** 2 + (y - 1.03) ** 2) / .006); return [1 - .35 * k, 1 - .5 * k - .22 * rose, 1 - .5 * k - .22 * rose]  # nombril et petits coups de soleil
fondre('corps.skin', torse, .012, 7, 4200, lambda x, y, z: np.array(teint_torse(x, y, z)))
fondre('corps.short', lambda A: (B(A, .24, (0, .55, 0), (1.05, .62, .88)), [B(A, .135, (s * .125, .5, 0), (1, .85, 1.02)) for s in (-1, 1)], A.lathe('uni', [(.2, -.035), (.238, -.04), (.252, 0), (.238, .035), (.2, .035), (.2, -.035)], 30, (0, .652, .003), s=(1.02, 1, .9), jit=0)), .012, 5, 2600, lambda x, y, z: g(.78 if y > .625 else 1))
def cordon(A):
    for s in (-1, 1):
        A.tube('uni', [(0, .645, .226), (s * .05, .668, .232), (s * .075, .642, .23), (s * .03, .632, .234), (0, .645, .23)], .0095, 8, 4, '#fff8ea', jit=0); A.tube('uni', [(0, .645, .23), (s * .03, .6, .232), (s * .035, .56, .228)], .009, 8, 4, '#fff8ea', jit=0)
        A.tube('uni', [(s * .247, .64, .0), (s * .254, .56, .0), (s * .262, .47, .0)], [.022, .026, .024], 10, 5, '#fff8ea', jit=0)
brut('corps.fixe', cordon)
fondre('bras.skin', lambda A: (A.tube('uni', [(0, .02, 0), (0, -.1, 0), (0, -.22, .012), (0, -.36, .034)], [.088, .082, .068, .058], 18, 5, jit=0), B(A, .09, (0, .008, 0)), B(A, .078, (0, -.425, .045), (.92, 1.02, .8)), B(A, .086, (0, -.455, .055), (.95, .95, .85)), A.tube('uni', [(-.04, -.4, .07), (-.085, -.425, .105), (-.085, -.46, .125)], [.043, .041, .034], 12, 4, jit=0)), .0095, 6, 1800)
fondre('jambe.short', lambda A: (A.tube('uni', [(0, .02, 0), (0, -.09, .003), (0, -.2, .003)], [.135, .138, .146], 20, 5, jit=0), A.lathe('uni', [(.09, -.02), (.148, -.024), (.156, 0), (.148, .02), (.09, .02), (.09, -.02)], 24, (0, -.2, .003), jit=0)), .011, 4, 1300, lambda x, y, z: g(.78 if y < -.182 else 1))
def jambe(A):
    A.tube('uni', [(0, -.1, 0), (0, -.2, .004), (0, -.3, -.004), (0, -.4, -.006)], [.104, .1, .09, .078], 18, 5, jit=0); B(A, .088, (0, -.43, -.02), (.95, .85, 1)); B(A, .088, (0, -.452, .06), (1.0, .68, 1.35)); B(A, .09, (-.004, -.455, .13), (1.12, .6, 1))
    for i, (x, r) in enumerate(((-.07, .044), (-.027, .034), (.01, .031), (.044, .028), (.074, .025))): B(A, r, (x, -.452, .215 - i * i * .0032), (1, .95, 1.15))
fondre('jambe.skin', jambe, .0085, 5, 2600, lambda x, y, z: np.array([1, 1 - .16 * ss(-.47, -.5, y), 1 - .14 * ss(-.47, -.5, y)]))
def lunettes(A):
    for s in (-1, 1):
        with A.at((s * .13, .035, .318), s * .24, 1, -.05):
            A.ball('uni', .118, (0, 0, 0), (1.05, .86, .28), 26, tint='#2a2350', jit=0); A.tube('uni', [(math.cos(a) * .122, math.sin(a) * .1, .004) for a in np.linspace(0, TAU, 21)], .018, 10, 2, '#fff4de', cap=False, jit=0); A.ball('uni', .03, (-.035, .042, .03), (1.6, .6, .25), 12, (0, 0, .5), tint='#a99bff', jit=0)
        A.tube('uni', [(s * .24, .06, .275), (s * .33, .065, .17), (s * .36, .05, .0)], .016, 9, 4, '#fff4de', jit=0)
    A.tube('uni', [(-.03, .055, .352), (0, .068, .358), (.03, .055, .352)], .015, 9, 3, '#fff4de', jit=0)
brut('tete.lunettes', lunettes)
# Joue gonflée (centrée, le jeu la pose et la grossit) et bouche en cul-de-poule.
fondre('joue.skin', lambda A: B(A, .1, (0, 0, 0)), .012, 3, 500, lambda x, y, z: np.array([1, .86, .86]))
def levres(A): A.lathe('uni', [(.026 + math.cos(a) * .021, .012 + math.sin(a) * .024) for a in np.linspace(-PI, PI, 11)], 20, (0, 0, 0), '#d8616a', r=(PI / 2, 0, 0), jit=0); A.ball('uni', .024, (0, 0, .002), (1, 1, .4), 12, tint='#4a1626', jit=0)
brut('bouche.fixe', levres)
exporter(list(OBJ.values()), os.path.join(HERE, '..', 'public', 'brume3d', 'maillot'))
