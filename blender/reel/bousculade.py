# Station dans l'espace : tôles peintes boulonnées sur un châssis d'acier.
MODELES = {'planete': 'crepi', 's*': ('laque', {'#8d95a3': 'metal', '#c9d0da': 'metal', '#3a3f4c': 'metal', '#ffc234': 'metal'}), 'decor': ('laque', {'#fff0dc': 'metal', '#a98be0': 'metal', '#ffc234': 'metal'}), 'socle': ('laque', {'#ffc234': 'metal', '#a98be0': 'metal', '#8d95a3': 'metal'})}
COULEURS = {}; DEFAUT = 'laque'; COMMUN = False
def refaire(G):
    SEG, part, R_, N_, T_ = G['SEG'], G['part_anneau'], G['R'], G['N'], G['TOUR']; D, S = G['D'], G['S']; lin = G['lin']
    P = (('#ff8a2a', '#ffe3bf'), ('#7a45e6', '#d9c9ff'), ('#ff8a2a', '#ffe3bf'), ('#12b3a6', '#c4f2ea'))
    for k in range(4):
        for i in range(N_[k]):
            A = SEG[f's{k}_{i}'] = Atelier(30 + k * 20 + i); r0, r1 = R_[k], R_[k + 1]; a0 = lambda u: (i + u) / N_[k] * TAU + T_[k]; j = lambda r: .13 / r
            part(A, r0, r1, i, N_[k], -.3, .56, '#8d95a3', .05, .06, tour=T_[k]); part(A, r0 + .1, r1 - .1, i, N_[k], -.04, .1, P[k][i % 2], .035, .26, tour=T_[k])
            part(A, r0 + .42, r1 - .42, i, N_[k], .003, .03, lin(P[k][i % 2]) * .86, .012, .9, tour=T_[k])
            for r in (r0 + .24, r1 - .24):
                for u in (0, .5, 1): a = a0(u) + {0: 1, .5: 0, 1: -1}[u] * (.3 / r); A.lathe('uni', [(.0005, .045), (.05, .045), (.07, .03), (.07, 0)][::-1], 6, (math.sin(a) * r, .008, math.cos(a) * r), '#c9d0da', jit=0)
            part(A, r0 + .3, r1 - .3, i, N_[k], -.72, .4, '#3a3f4c', .06, .5, tour=T_[k])
            for u in (.25, .5, .75): a = a0(u); m = (r0 + r1) / 2; A.box('uni', .12, .3, r1 - r0 - .3, (math.sin(a) * m, -.86, math.cos(a) * m), (0, a, 0), b=.03, tint='#8d95a3', jit=0)
            if k == 3:
                a = a0(.5); x, z = math.sin(a) * (r1 - .04), math.cos(a) * (r1 - .04); A.lathe('uni', [(.0005, -.14), (.17, -.14), (.17, .02), (.0005, .02)], 20, (x, -.3, z), '#3a3f4c', r=(PI / 2, a, 0), jit=0); A.ball('lumiere', .11, (math.sin(a) * (r1 + .04), -.3, math.cos(a) * (r1 + .04)), n=14, tint='#ffd98a', jit=0)
