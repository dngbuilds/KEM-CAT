"""Sinh src/art/generated.ts từ mã vẽ trong tools/design. Chạy: python3 tools/build-art.py"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'design')
read = lambda n: open(os.path.join(SRC, n), encoding='utf-8').read()

ns = {}
gen = read('gen.py')
exec(gen[:gen.index('# ---------- UI')], ns)            # hình cơ bản, mèo, biểu tượng
exec(gen[gen.index('# GAMES\n'):gen.index('cards=[')], ns)  # cá, giỏ
exec(gen[gen.index('def tiles('):gen.index('def bgsvg(')], ns)  # nền gạch, cửa sổ
feed = read('feed.py')
exec(feed[:feed.index('FOODS=')], ns)
exec(re.search(r'^def tint.*$', feed, re.M).group(0), ns)

# Tách tay áo trái/phải để tay mèo xoay được cùng tay áo.
wear = read('wear.py')
cut = wear.index("collar=lambda c:")
exec(wear[:cut], ns)
P, both, flip, E = ns['P'], ns['both'], ns['flip'], ns['E']
def slv(c, cuff=None, long=True):
    l = P('M96 236C80 252 76 264 79 278' if long else 'M96 236C88 244 82 250 79 258', s=c, w=36)
    r = P('M204 236C220 252 224 264 221 278' if long else 'M204 236C212 244 218 250 221 258', s=c, w=36)
    if cuff:
        l += P('M66 284L94 282' if long else 'M64 262L92 266', s=cuff, w=10)
        r += P('M206 282L234 284' if long else 'M208 266L236 262', s=cuff, w=10)
    return f'[[L]]{l}[[/L]][[R]]{r}[[/R]]'
def puff(c, t='#FFFFFF'):
    b = E(86, 246, 25, 22, c) + P('M66 262C74 270 90 272 102 264', s=t, w=6)
    return f'[[L]]{b}[[/L]][[R]]{flip(b)}[[/R]]'
ns['slv'] = slv
rest = wear[cut:wear.index('def wardrobe(')]
rest = re.sub(r'^puff=.*$', '', rest, flags=re.M)
ns['puff'] = puff
exec(rest, ns)
base_drawers = ns['catalogue'](lambda vb, b: (vb, b))  # trước khi thêm đồ mới, để các ngăn cũ giữ nguyên
exec(read('summer.py'), ns)

F, D, A = ns['OR'], ns['ORD'], ns['ARMC']
tok = lambda x: x.replace(F, '%F').replace(D, '%D').replace(A, '%A')
def split(x):
    g = lambda k: ''.join(re.findall(rf'\[\[{k}\]\](.*?)\[\[/{k}\]\]', x, re.S))
    return dict(l=g('L'), r=g('R'), over=re.sub(r'\[\[([LR])\]\].*?\[\[/\1\]\]', '', x, flags=re.S))

head = ns['head']
CHEEK, NOSE = '<ellipse cx="76" cy="160"', '<path d="M138 148H162'
def cutat(m, s): i = m.index(s); return m[:i], m[i:]
none = head('none', 'none', ' ')
base, tail = cutat(none, CHEEK)
muzzle, nose = cutat(tail, NOSE)
eyes = {e: cutat(head(e, 'none', ' '), CHEEK)[0][len(base):] for e in ('open', 'up', 'happy', 'sleep', 'squint')}
def mouth(k):
    t = cutat(head('none', k, ' '), CHEEK)[1]
    return cutat(t[len(muzzle):], NOSE)[0]
mouths = {m: mouth(m) for m in ('smile', 'open', 'wide', 'o', 'sleep')}

body = ns['body']()
ti = body.index('<ellipse cx="112" cy="362"')
arm = lambda d: P(d, s='%A', w=30)
CAT = dict(
    tail=tok(body[:ti]), body=tok(body[ti:]), belly=ns['BELLY'],
    armL=arm('M96 236C76 256 74 278 86 296'), armR=arm('M204 236C224 256 226 278 214 296'),
    bow=ns['NBOW'], head=tok(base), muzzle=muzzle, nose=nose.strip(), eyes=eyes, mouths=mouths,
    flower=ns['flower'](226, 48, 1))

WEAR = {}
for slot, d in dict(hair='HAIR', dress='DRESS', top='TOP', skirt='SKIRT', pants='PANT', shoes='SHOE', hat='HAT',
                    glass='GLASS', paint='PAINT', neck='NECK', hand='HAND_', back='BACK').items():
    WEAR[slot] = {}
    for k, v in ns[d].items():
        o = dict(name=v[0], under=v[1])
        if slot in ('dress', 'top'): o.update(split(v[2]))
        elif slot == 'hair': o['over'] = v[2]
        WEAR[slot][k] = o
SKIN = {k: dict(name=v[0], fur=v[1], dark=v[2], arm=v[3], head=v[4], body=v[5]) for k, v in ns['SKIN'].items()}
SETS = {k: dict(name=v[0], items=v[1]) for k, v in ns['SETS'].items()}

strip = lambda x: re.sub(r'\[\[/?[LR]\]\]', '', x)
drawers = [dict(id=k, name=l, items=[dict(id=i, name=n, vb=ic[0], art=strip(ic[1])) for i, n, ic in it])
           for k, l, it in base_drawers + ns['summer_drawers'](lambda vb, b: (vb, b))]
HP = ns['headparts']
tint = ns['tint']
tabs = {
    'summer': ('0 -14 300 112', ns['HAT']['vanh'][1]), 'bag': ('180 266 96 96', ns['HAND_']['tuitimdo'][1]),
    'set': ('0 0 32 32', ns['I']['star']),
    'skin': ('30 4 240 218', tint(''.join(HP('open', 'smile')), *ns['SKIN']['hong'][1:4])),
    'hair': ('-14 -32 328 356', ns['HAIR']['bim'][1] + tint(HP('open', 'smile')[0], *ns['SKIN']['tuyet'][1:4]) + ns['HAIR']['bim'][2]),
    'dress': ('38 186 224 186', ''.join(ns['DRESS']['princess'][1:])), 'top': ('54 192 192 116', ''.join(ns['TOP']['tim'][1:])),
    'skirt': ('36 266 228 88', ns['SKIRT']['xeply'][1]), 'pants': ('66 278 168 84', ns['PANT']['jean'][1]),
    'shoes': ('68 312 164 84', ns['SHOE']['bupbe'][1]), 'hat': ('88 -10 124 86', ns['HAT']['no'][1]),
    'face': ('38 78 224 82', ns['GLASS']['heart'][1]), 'acc': ('186 208 100 144', ns['HAND_']['tui'][1]),
    'back': (ns['BVB']['bfly'], ns['BACK']['bfly'][1])}
for d in drawers: d['tab'] = dict(vb=tabs[d['id']][0], art=strip(tabs[d['id']][1]))

foods = {k: re.sub(r'^<svg[^>]*>|</svg>$', '', ns['food'](k, 80)) for k in ('fish', 'melon', 'pho', 'milk', 'banhmi', 'kem', 'ot', 'chanh')}
icons = dict(ns['I'])
PROPS = dict(basket=ns['basket'](), fish=ns['fishg'](0, 0), fishOrange=ns['fishg'](0, 0, 1, 0, '#F28F5B', '#D0642F'),
             fishGold=ns['fishg'](0, 0, 1, 0, '#F2C14E', '#C98A00'), vineWindow=ns['window'](0, 0), nightWindow=ns['window'](0, 0, 1, True))

J = lambda x: json.dumps(x, ensure_ascii=False, indent=1)
out = '// TỰ SINH bởi tools/build-art.py, đừng sửa tay.\n'
types = {
 'CAT': '{ tail: string; body: string; belly: string; armL: string; armR: string; bow: string; head: string; muzzle: string; nose: string; flower: string; eyes: Record<string, string>; mouths: Record<string, string> }',
 'SKINS': 'Record<string, { name: string; fur: string; dark: string; arm: string; head: string; body: string }>',
 'WEAR': 'Record<string, Record<string, { name: string; under: string; over?: string; l?: string; r?: string }>>',
 'SETS': 'Record<string, { name: string; items: Record<string, string> }>',
 'DRAWERS': '{ id: string; name: string; tab: { vb: string; art: string }; items: { id: string; name: string; vb: string; art: string }[] }[]',
 'ICONS': 'Record<string, string>', 'FOOD_ART': 'Record<string, string>', 'PROPS': 'Record<string, string>'}
for n, v in dict(CAT=CAT, SKINS=SKIN, WEAR=WEAR, SETS=SETS, DRAWERS=drawers, ICONS=icons, FOOD_ART=foods, PROPS=PROPS).items():
    out += f'export const {n}: {types[n]} = {J(v)};\n'
assert '[[' not in out.replace('[[]]', ''), 'còn sót dấu tách tay áo'
open(os.path.join(ROOT, 'src/art/generated.ts'), 'w', encoding='utf-8').write(out)
print(len(out) // 1024, 'KB', {d['id']: len(d['items']) for d in drawers})
