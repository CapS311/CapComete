"""Quartiers pas encore refaits : les constructions d'avant, replacées sur le nouveau tracé."""
from socle import *
def village_(W):
    W.pose(-33.0, -20.2, .75, .96, lambda A: chaumiere(A, ROUGE, 5.0), 3.6); W.pose(-26.6, -20.2, .2, 1.05, lambda A: chaumiere(A, BLEU, 5, h=3.1, pic=3.2, mur='#ffd9e2', volet=ROUGE, ch=-1, pt='#4a8fe8'), 4); W.pose(-20.6, -20.6, -.05, 1, lambda A: chaumiere(A, PRUNE, 5, 4.4, volet=VERT, pt='#3fae9a'), 3.8); W.pose(-8.6, -20.2, -.2, .95, lambda A: chaumiere(A, VERT, 4.7, h=2.9, pic=3.3, mur='#fff2b8', volet=PRUNE, ch=-1), 3.6)
    a, b = case('main', 17), case('ruelle', 0); W.pose(mix(a['x'], b['x'], .5), mix(a['z'], b['z'], .5), math.atan2(b['x'] - a['x'], b['z'] - a['z']), 1, grille, 0); n = case('ruelle', 1); W.pose(n['x'] + 3.1, n['z'] - .8, -.5, .9, etal, 2)
def manoir_(W):
    W.pose(17, -29, 0, 1.08, manoir, 13); W.pose(17.5, -11.4, 0, 1, lambda A: fontaine(A, (0, 0, 0)), 2.8)
    for x, z, a in ((9.2, -20.6, 0), (25.6, -21, 3.1), (6.2, -17, .5), (13.6, -9, 1.2), (23.2, -8.9, 1.9)): W.lampe(x, z, a)
def phare_(W):
    n = case('main', 0); W.pose(n['x'], n['z'] - 2.75, 0, .95, portail, 3); W.pose(8.4, 14.4, -.2, .9, phare, 2.4)
    for k, dx, dz, s, f in ((6, 2.9, -2.9, .92, etal), (33, -3.3, .5, .92, lambda A: etal(A, CREME, ROUGE))): c = cases[k]; W.pose(c['x'] + dx, c['z'] + dz, -.2 if k == 6 else .6, s, f, 2.2)
    for x, z, a in ((-7.4, 18.6, -1.4), (-16.4, 14.8, .4), (-32.6, 5.5, 0), (-26.2, -5.4, 3.1), (-21.3, -17, -1.2), (-9.4, -16.6, -1.8), (28.4, -4, .2), (24.4, 11.4, 1.8), (11, 13.4, .1)): W.lampe(x, z, a)
def etang_(W):
    c = case('sud', 1); W.pose(c['x'] + 3.0, c['z'] - 1.6, .3, 1, puits, 1.8); c = case('pont', 4); W.pose(c['x'] + .4, c['z'] - 3.2, .2, .85, baron, 2.2, y=.6)
def cimetiere_(W):
    c = case('cimetiere', 4); W.pose(c['x'] + 2.6, c['z'] - 2.2, 0, 1, pie, 2); W.pose(-31.3, 11.5, .3, .8, crypte, 2.6)
    for i in range(400):
        x, z = -46 + rnd() * 30, 2 + rnd() * 26
        if math.hypot((x + 33) / 10, (z - 14) / 9) < 1 and dist(x, z) > 2.6 and not W.pres(x, z, .75): W.pose(x, z, (rnd() - .5) * .6, .95 + rnd() * .25, lambda A: tombe(A, i % 4), .8, (rnd() - .5) * .1)
def bois_(W): pass
def colline_(W): pass
def moulin_(W): W.pose(41, 10, -.2, 1.05, moulin, 4)
def potager_(W): W.pose(18, -4.2, 0, 1, epouvantail, 1.5)
def quai_(W): pass
