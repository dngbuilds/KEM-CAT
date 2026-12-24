import json,os,datetime
OUT='/tmp/root/project/'
INK='#3B2314';CREAM='#FFF8E8';OR='#F9AFC8';ORD='#DE6E95';ARMC='#F09CB9';GRN='#1F6F5C';LEAF='#5FA845';YEL='#FFD447';COR='#CC3570';PINK='#F27FA4'
def svg(w,h,vb,body,style=''):
    return f'<svg aria-hidden="true" width="{w}" height="{h}" viewBox="{vb}" fill="none" style="display: block; {style}">{body}</svg>'
def P(d,f='none',s=None,w=0,x=''):
    return f'<path d="{d}" fill="{f}"'+(f' stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if s else '')+f' {x}/>'
def E(cx,cy,rx,ry,f,x=''): return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{f}" {x}/>'
def R(x,y,w,h,f,r=0,e=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {e}/>'
def G(t,b): return f'<g transform="{t}">{b}</g>'
# ---------- character
def flower(x,y,s=1):
    b=''.join(G(f'rotate({a})',E(0,-13,9,13,YEL)) for a in range(0,360,72))+E(0,0,7,7,'#D9731A')
    return G(f'translate({x} {y}) scale({s})',P('M4 6C22 4 34 14 36 28C20 30 8 22 4 6Z',LEAF)+b)
def head(eyes='open',mouth='smile',hat=''):
    b=P('M52 92C40 52 42 22 54 14C68 8 100 34 116 52Z',OR)+P('M248 92C260 52 258 22 246 14C232 8 200 34 184 52Z',OR)
    b+=P('M62 74C56 50 57 36 62 32C70 32 86 46 94 56Z',PINK)+P('M238 74C244 50 243 36 238 32C230 32 214 46 206 56Z',PINK)
    b+=P('M150 40C222 40 264 82 264 132C264 188 214 216 150 216C86 216 36 188 36 132C36 82 78 40 150 40Z',OR)
    b+=P('M150 44V74M126 48L131 70M174 48L169 70',s=ORD,w=10)+P('M40 122H60M42 146L62 142M260 122H240M258 146L238 142',s=ORD,w=8)
    if eyes=='open':
        for x in(104,196): b+=E(x,118,27,30,'#FFFFFF')+E(x+(4 if x<150 else -4),121,18,22,'#2E5E4E')+E(x+(4 if x<150 else -4),121,11,16,'#1C130D')+E(x-3,111,6,7,'#FFFFFF')
    elif eyes=='up':
        for x in(104,196): b+=E(x,118,27,30,'#FFFFFF')+E(x,108,18,20,'#2E5E4E')+E(x,107,11,14,'#1C130D')+E(x-5,99,6,6,'#FFFFFF')
    if eyes in('open','up'): b+=P('M83 98L70 88M77 108L62 102M217 98L230 88M223 108L238 102',s=INK,w=5)
    if eyes=='sleep': b+=P('M84 126L76 135M104 131V142M124 126L131 135M176 126L169 135M196 131V142M216 126L224 135',s=INK,w=4)
    if eyes=='happy': b+=P('M80 124C88 100 120 100 128 124M172 124C180 100 212 100 220 124',s=INK,w=8)
    elif eyes=='sleep': b+=P('M80 116C88 136 120 136 128 116M172 116C180 136 212 136 220 116',s=INK,w=7)
    elif eyes=='squint': b+=P('M84 104L124 120L84 136M216 104L176 120L216 136',s=INK,w=8)
    b+=E(76,160,15,9,PINK,'opacity="0.75"')+E(224,160,15,9,PINK,'opacity="0.75"')
    b+=E(132,166,26,21,CREAM)+E(168,166,26,21,CREAM)
    if mouth=='open': b+=P('M122 168C130 164 170 164 178 168C184 206 166 212 150 212C134 212 116 206 122 168Z','#7A1F1F')+E(150,202,17,9,'#F0706A')
    elif mouth=='wide': b+=P('M108 164C128 160 172 160 192 164C196 208 172 214 150 214C128 214 104 208 108 164Z','#7A1F1F')+P('M112 165C130 161 170 161 188 165L186 178H114Z','#FFFFFF')+P('M118 199C130 193 170 193 182 199L176 208C160 214 140 214 124 208Z','#FFFFFF')+P('M128 164V178M150 163V178M172 164V178M138 197V210M162 197V210',s='#D8CDBB',w=2)
    elif mouth=='o': b+=E(150,186,12,14,'#7A1F1F')
    elif mouth=='smile': b+=P('M150 160V170C148 182 130 184 126 174M150 170C152 182 170 184 174 174',s=INK,w=5)
    elif mouth=='sleep': b+=P('M150 160V168M140 174C146 178 154 178 160 174',s=INK,w=5)
    b+=P('M138 148H162C166 150 156 162 150 162C144 162 134 150 138 148Z','#E0606A')
    b+=P('M58 172L22 166M60 184L26 190M242 172L278 166M240 184L274 190',s='#A8416A',w=3)
    return b+(hat or flower(226,48,1))
NBOW=P('M100 212C128 232 172 232 200 212',s='#E8578F',w=11)+P('M150 234C132 214 116 216 114 226C112 246 118 256 126 254C136 252 144 244 150 238C156 244 164 252 174 254C182 256 188 246 186 226C184 216 168 214 150 234Z','#E8578F','#B8326A',3)+E(150,236,8,9,'#FFB3D0')
def cat(eyes='open',mouth='smile',arms='down',hat='',top='',front=''):
    b=P('M214 330C280 344 296 290 270 258',s=ORD,w=26)+P('M214 330C280 344 296 290 270 258',s=OR,w=18)
    b+=E(112,362,34,16,ORD)+E(188,362,34,16,ORD)
    b+=P('M150 190C206 190 226 262 226 304C226 346 194 362 150 362C106 362 74 346 74 304C74 262 94 190 150 190Z',OR)+E(150,300,48,54,CREAM)
    b+=P('M80 280L96 284M76 304L92 306M220 280L204 284M224 304L208 306',s=ORD,w=8)
    L={'down':'M96 236C76 256 74 278 86 296','up':'M96 238C62 232 40 214 34 188','ear':'M96 238C60 240 34 216 30 158','hold':'M96 244C84 272 104 288 126 286'}
    Rr={'down':'M204 236C224 256 226 278 214 296','up':'M204 238C238 232 260 214 266 188','ear':'M204 236C224 256 226 278 214 296','hold':'M204 244C216 272 196 288 174 286'}
    b+=top
    arm=P(L[arms],s=ARMC,w=30)+P(Rr[arms],s=ARMC,w=30)
    scarf=NBOW
    if arms in('ear','up'): return b+scarf+arm+head(eyes,mouth,hat)+front
    return b+arm+scarf+head(eyes,mouth,hat)+front
def catsvg(w,**k): return svg(w,round(w*390/300),'0 0 300 390',cat(**k),'overflow: visible')
# ---------- icons 32x32
W='#FFFFFF'
I={
'home':P('M4 15L16 4L28 15V27H4Z',COR)+R(12,17,8,10,CREAM,2),
'food':P('M3 15H29C29 23 23 27 16 27C9 27 3 23 3 15Z','#2F7FB5')+P('M8 12C8 7 13 9 13 4M17 12C17 7 22 9 22 4',s='#8A6A4A',w=2.6),
'bath':P('M3 15H29V19C29 24 25 26 22 26H10C7 26 3 24 3 19Z','#2F7FB5')+E(9,10,4,4,'#9BD3EE')+E(16,7,3,3,'#9BD3EE')+E(21,11,3.4,3.4,'#9BD3EE'),
'sleep':P('M20 4C12 5 7 11 8 18C9 25 17 29 26 24C18 23 14 14 20 4Z','#6352A8')+E(25,9,2,2,'#E0A100'),
'game':P('M9 9H23C29 9 30 24 26 25C23 26 21 21 19 21H13C11 21 9 26 6 25C2 24 3 9 9 9Z',GRN)+P('M10 12V18M7 15H13',s=W,w=2.4)+E(21,13.4,1.8,1.8,YEL)+E(24,16.6,1.8,1.8,W),
'wear':P('M11 5L3 10L6 16L9 14V27H23V14L26 16L29 10L21 5C20 9 12 9 11 5Z','#B8447C'),
'star':P('M16 3L20 12L29 13L22 19L24 28L16 23L8 28L10 19L3 13L12 12Z',YEL,'#C98A00',1.6),
'heart':P('M16 27C4 19 3 13 4 10C6 4 13 5 16 10C19 5 26 4 28 10C29 13 28 19 16 27Z',COR),
'mic':R(11,3,10,16,'currentColor',5)+P('M6 15C6 28 26 28 26 15M16 25V29',s='currentColor',w=2.8),
'lock':R(6,14,20,14,'currentColor',4)+P('M10 14V10C10 3 22 3 22 10V14',s='currentColor',w=3),
'pause':R(8,6,6,20,'currentColor',2)+R(18,6,6,20,'currentColor',2),
'back':P('M20 6L9 16L20 26',s='currentColor',w=4.4),
'bolt':P('M18 3L6 18H14L12 29L25 13H17Z','#E0A100'),
'brush':P('M5 27L18 14',s='#2F7FB5',w=5)+P('M17 9L24 16L28 12L21 5Z',W,'#8FB4C8',1.6),
'drop':P('M16 3C22 11 26 15 26 20C26 26 21 29 16 29C11 29 6 26 6 20C6 15 10 11 16 3Z','#3E9BD0'),
'soap':R(4,12,24,15,'#F28FB0',7)+R(9,16,14,6,'#FBC9DA',3)+E(23,7,4,4,'#BFE4F4')+E(16,5,2.4,2.4,'#BFE4F4'),
'shower':P('M6 28V9C6 3 17 3 17 9',s='#6B7F8C',w=3)+P('M10 10H24V14H10Z','#6B7F8C')+P('M12 18V21M17 18V24M22 18V21M12 25V27M22 25V28',s='#3E9BD0',w=2.6),
'towel':R(6,5,20,23,'#F2C14E',3)+R(6,19,20,4,COR),
'note':P('M12 24V7L26 4V21',s='#6352A8',w=3)+E(8.5,24,4.5,3.8,'#6352A8')+E(22.5,21,4.5,3.8,'#6352A8'),
'lamp':P('M9 4H23L28 17H4Z','#F2B632')+P('M16 17V27M9 28H23',s='#7A5230',w=3),
'scene':'<rect x="2" y="4" width="28" height="24" rx="6" fill="#8FD3F5"/><circle cx="22" cy="11" r="3.6" fill="#FFD447"/><path d="M2 24C7 13 12 13 17 22C20 17 25 17 30 23C30 26 28 28 24 28H8C4 28 2 27 2 24Z" fill="#5FA845"/><rect x="2" y="4" width="28" height="24" rx="6" fill="none" stroke="#CC3570" stroke-width="3"/>',
 'book':P('M16 8C12 4 6 4 3 6V26C7 24 12 24 16 27C20 24 25 24 29 26V6C26 4 20 4 16 8Z','#2F7FB5')+P('M16 8V26',s=W,w=2),
'clock':E(16,16,13,13,'#2F7FB5')+P('M16 9V17L21 20',s=W,w=3),
'trash':P('M7 10H25L23 28H9ZM5 7H27M13 4H19',COR,COR,2),
'mouse':E(9,10,6,6,'#9AA5AE')+E(23,10,6,6,'#9AA5AE')+E(16,18,11,10,'#B9C3CA')+E(12,16,1.8,2.2,INK)+E(20,16,1.8,2.2,INK)+E(16,22,2.4,1.8,'#E0606A'),
'catv':P('M5 4L13 9H19L27 4V18C27 25 22 28 16 28C10 28 5 25 5 18Z',OR)+E(11,16,2,2.6,INK)+E(21,16,2,2.6,INK)+E(16,21,2.2,1.6,'#E0606A'),
'bear':E(7,9,5,5,'#7A5230')+E(25,9,5,5,'#7A5230')+E(16,17,12,11,'#8F6239')+E(16,21,6,5,'#E5C9A0')+E(11,14,1.8,2.2,INK)+E(21,14,1.8,2.2,INK)+E(16,19,2.4,1.7,INK),
'check':P('M6 17L13 24L27 8',s='currentColor',w=4.6),
}
def ic(n,s=30): return svg(s,s,'0 0 32 32',I[n])
def food(n,s):
    d={
    'fish':P('M58 30C48 14 22 12 8 30C22 48 48 46 58 30Z','#4F9FCC')+P('M52 30L72 16V44Z','#2F7FB5')+E(20,27,4,4,INK)+P('M32 20C38 26 38 34 32 40',s='#2F7FB5',w=3),
    'melon':P('M6 18H74C74 40 58 54 40 54C22 54 6 40 6 18Z',LEAF)+P('M12 18H68C68 36 55 47 40 47C25 47 12 36 12 18Z','#E9514A')+E(28,28,2.4,3.6,INK)+E(40,34,2.4,3.6,INK)+E(52,28,2.4,3.6,INK),
    'milk':P('M24 20H56V56H24Z',W,'#7FB6D3',3)+P('M24 20L32 6H48L56 20Z','#7FB6D3')+E(40,38,9,9,OR),
    'pho':P('M6 26H74C74 46 60 56 40 56C20 56 6 46 6 26Z',W,'#C7392B',3)+E(40,26,33,8,'#E8B872')+P('M18 26C24 22 28 30 34 26C40 22 44 30 50 26C56 22 58 28 62 26',s=CREAM,w=3)+E(30,24,5,2.4,LEAF)+E(50,25,6,2.6,'#A5573A'),
    }[n]
    return svg(s,round(s*.75),'0 0 80 60',d)
# ---------- UI
SH='box-shadow: 0 4px 0 rgba(59,35,20,0.22)'
def btn(inner,label,size=60,bg=CREAM,extra='',tag='button',attr=''):
    t='type="button"' if tag=='button' else ''
    return f'<{tag} {t} {attr} aria-label="{label}" style="width: {size}px; height: {size}px; box-sizing: border-box; padding: 0; border: 0; border-radius: {size//3}px; background: {bg}; color: {INK}; {SH}; display: flex; align-items: center; justify-content: center; flex: none; cursor: pointer; text-decoration: none; {extra}">{inner}</{tag}>'
def link(inner,label,href,size=60,bg=CREAM,extra=''): return btn(inner,label,size,bg,extra,'a',f'href="{href}"')
ROOMS=[('home','Phòng khách','Main'),('food','Bếp','Feed'),('bath','Phòng tắm','Bath'),('sleep','Phòng ngủ','Sleep'),('game','Trò chơi','Games'),('wear','Tủ đồ','Wardrobe')]
def nav(cur,vertical=False,big=54,files=None):
    files=files or {}
    b=''.join(link(ic(i,round(big*.6)),n,files.get(f,f)+'.dc.html',big,YEL if i==cur else CREAM,'transform: translateY(-6px)' if i==cur and not vertical else '') for i,n,f in ROOMS)
    if vertical: return f'<nav aria-label="Các phòng" style="position: absolute; right: 28px; top: 0; bottom: 0; display: flex; flex-direction: column; justify-content: center; gap: 16px">{b}</nav>'
    return f'<nav aria-label="Các phòng" style="position: absolute; left: 0; right: 0; bottom: 34px; display: flex; justify-content: center; gap: 8px">{b}</nav>'
def meter(i,pct,label,s=48):
    c=2*3.14159*20
    col='#2E8B57' if pct>50 else '#D9731A'
    return f'<div role="img" aria-label="{label} {pct}%" style="position: relative; width: {s}px; height: {s}px">'+svg(s,s,'0 0 48 48',E(24,24,24,24,CREAM)+f'<circle cx="24" cy="24" r="20" stroke="#E4D6BC" stroke-width="5"/><circle cx="24" cy="24" r="20" stroke="{col}" stroke-width="5" stroke-linecap="round" stroke-dasharray="{c*pct/100:.1f} {c:.1f}" transform="rotate(-90 24 24)"/>'+G('translate(13 13) scale(0.69)',I[i]))+'</div>'
def topbar(vals=(80,45,70,90),pad=18,s=56,live=''):
    ks=[('food','No bụng'),('drop','Sạch sẽ'),('bolt','Tỉnh táo'),('heart','Vui vẻ')]
    m=''.join(live if (live and i=='food') else meter(i,v,l,s) for (i,l),v in zip(ks,vals))
    return f'<div style="position: absolute; top: 58px; left: {pad}px; right: {pad}px; display: flex; justify-content: {"flex-start" if pad>18 else "center"}; gap: 16px">{m}</div>'
def abs_(x,y,inner,extra=''): return f'<div style="position: absolute; left: {x}px; top: {y}px; {extra}">{inner}</div>'
def tray(inner,bottom=112,extra=''): return f'<div style="position: absolute; left: 18px; right: 18px; bottom: {bottom}px; display: flex; justify-content: center; gap: 12px; {extra}">{inner}</div>'
def page(name,title,w,h,body,bg,logic='',vals='',css=''):
    s=f'''<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&display=swap">
<style>
body{{margin:0}}
a{{color:{INK}}}a:hover{{color:{INK}}}
button:focus-visible,a:focus-visible{{outline:4px solid #1C4FA0;outline-offset:3px}}{css}
</style>
</helmet>
<div data-stage="1" style="position: relative; width: {w}px; height: {h}px; overflow: hidden; background: {bg}; color: {INK}; font-family: 'Baloo 2', 'Nunito', system-ui, sans-serif; line-height: 1.3">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
{logic}
renderVals() {{
{vals or 'return {};'}
}}
}}
</script>
</body>
</html>
'''
    open(OUT+name+'.dc.html','w').write(s)
F={'Main':'HomePad','Feed':'FeedPad','Wardrobe':'WardrobePad'}
# ---------- rooms
def tiles(w,y,h,a,b,s=65):
    o=R(0,y,w,h,a)
    for r in range(int(h//s)+1):
        for c in range(int(w//s)+2):
            cx=c*s;cy=y+r*s+s/2
            o+=P(f'M{cx} {cy-s*.3}L{cx+s*.3} {cy}L{cx} {cy+s*.3}L{cx-s*.3} {cy}Z',b)
    return o
def window(x,y,s=1,night=False,vine=True):
    sky='#27306B' if night else '#A9DDF0'
    b=R(-8,-8,176,196,'#FFFFFF',10)+R(0,0,160,180,sky)
    if night: b+=E(110,50,24,24,'#FFE9A8')+E(100,44,20,20,sky)+E(30,40,2.5,2.5,W)+E(58,92,2.5,2.5,W)+E(136,116,2.5,2.5,W)+E(26,130,2,2,W)
    else: b+=E(122,44,20,20,YEL)+P('M0 180V130C30 104 60 118 82 132C110 104 140 112 160 128V180Z','#7DBB62')+E(44,60,22,10,W)+E(60,54,18,10,W)
    b+=R(76,0,8,180,W)+R(0,84,160,8,W)
    for sx in(-66,172):
        b+=R(sx,-8,60,196,'#D66C97',6)+''.join(R(sx+9,6+i*20,42,9,'#B04E78',3) for i in range(9))
    if vine and not night: b+=P('M-60 -14C0 -34 60 4 110 -20C150 -36 190 -20 224 -4',s='#3F8238',w=5)+''.join(G(f'translate({a} {c}) rotate({r})',E(0,8,8,13,LEAF)) for a,c,r in[(-30,-20,20),(20,-16,-20),(70,-10,10),(150,-26,-15),(196,-14,25)])+flower(46,-12,.8)+flower(120,-22,.8)
    return G(f'translate({x} {y}) scale({s})',b)
def bgsvg(w,h,b): return svg(w,h,f'0 0 {w} {h}',b,'position: absolute; left: 0; top: 0')
def living(w,h,fy,wx,wy,ws):
    b=R(0,0,w,h,'#FCDDE7')+R(0,fy-26,w,26,'#FFFFFF')+tiles(w,fy,h-fy,'#FBE9DD','#EFA3BD')
    return b+window(wx,wy,ws)
def bubble(txt,x,y,extra=''): return abs_(x,y,txt,f'background: #FFFFFF; border-radius: 24px; padding: 8px 18px; font-size: 21px; font-weight: 700; white-space: nowrap; {extra}')
def wave(hs,c,hmax=34): return f'<div aria-hidden="true" style="display: flex; align-items: center; gap: 4px; height: {hmax}px">'+''.join(f'<div style="width: 6px; height: {x}px; border-radius: 3px; background: {c}"></div>' for x in hs)+'</div>'
def sif(v,b,ph='true'): return f'<sc-if value="{{{{ {v} }}}}" hint-placeholder-val="{{{{ {ph} }}}}">{b}</sc-if>'
def voicebtns(s=56):
    o=''
    for k,i,n in[('mouse','mouse','Giọng chuột'),('cat','catv','Giọng mèo'),('bear','bear','Giọng gấu')]:
        o+=btn(ic(i,round(s*.64)),n,s,'{{ v_%s }}'%k,'', 'button','onClick="{{ pick_%s }}"'%k)
    return o
HLOG="state = { mode: 'listen', voice: 'cat' };"
HV="""const s = this.state, v = (k) => s.voice === k ? '#FFD447' : '#FFF8E8';
return {
  isIdle: s.mode === 'idle', isListen: s.mode === 'listen', isTalk: s.mode === 'talk',
  next: () => this.setState({ mode: { idle: 'listen', listen: 'talk', talk: 'idle' }[s.mode] }),
  v_mouse: v('mouse'), v_cat: v('cat'), v_bear: v('bear'),
  pick_mouse: () => this.setState({ voice: 'mouse' }),
  pick_cat: () => this.setState({ voice: 'cat' }),
  pick_bear: () => this.setState({ voice: 'bear' })
};"""
def homecat(w):
    f=lambda **k: f'<button type="button" onClick="{{{{ next }}}}" aria-label="Chạm vào Mướp" style="border: 0; padding: 0; background: transparent; cursor: pointer; display: block">{catsvg(w,**k)}</button>'
    return sif('isListen',f(eyes='open',mouth='smile',arms='ear'))+sif('isTalk',f(eyes='happy',mouth='open',arms='up'),'false')+sif('isIdle',f(eyes='open',mouth='smile'),'false')
def micbar():
    b=lambda t,bars,bg,fg,mc:f'<button type="button" onClick="{{{{ next }}}}" style="height: 72px; width: 300px; box-sizing: border-box; border: 0; border-radius: 36px; padding: 0 22px 0 8px; background: {bg}; color: {fg}; {SH}; display: flex; align-items: center; gap: 12px; font: 700 19px \'Baloo 2\', system-ui, sans-serif; cursor: pointer"><span style="width: 56px; height: 56px; border-radius: 28px; background: {mc[0]}; color: {mc[1]}; display: flex; align-items: center; justify-content: center; flex: none">{svg(30,30,"0 0 32 32",I["mic"])}</span><span style="flex: 1; text-align: left; white-space: nowrap">{t}</span>{bars}</button>'
    return sif('isListen',b('Đang nghe bé',wave([10,22,32,18,28,12],YEL),COR,'#FFFFFF',('#FFFFFF',COR)))+sif('isTalk',b('Mướp nhại lại',wave([14,30,20,34,16,26],YEL),GRN,'#FFFFFF',('#FFFFFF',GRN)),'false')+sif('isIdle',b('Bé nói gì đi!',wave([6,6,6,6,6,6],'#8A6A4A'),CREAM,INK,(COR,'#FFFFFF')),'false')
# HOME
b=bgsvg(390,844,living(390,844,520,116,158,1)+E(195,584,178,40,'#FFF3F7')+E(195,584,148,31,'#F087AB'))
b+=topbar()+abs_(54,218,homecat(282))
b+=tray(micbar(),178)+tray(voicebtns(56),110)
# feet/mic spacing handled below
page('Main','Phòng khách: nhại giọng',390,844,b+nav('home'),'#FCDDE7',HLOG,HV)
# FEED
def kitchen(w,h,ty):
    b=R(0,0,w,h,'#FDE6EC')
    s=52
    for r in range(3):
        for c in range(w//s+1): b+=R(c*s+2,150+r*s+2+90,s-4,s-4,'#FFFFFF' if (r+c)%2 else '#FBC6D6',6)
    b+=R(0,206,w,14,'#9A5B33',4)
    for x,c in[(26,'#C9694A'),(74,GRN),(118,'#2F7FB5')]: b+=R(x,166,34,40,c,8)+R(x+4,158,26,10,CREAM,4)
    b+=R(w-128,150,150,ty-150,'#F6AFC6',18)+R(w-128,300,150,6,'#D9789A')+R(w-112,232,10,46,'#FFFFFF',5)+R(w-112,326,10,70,'#FFFFFF',5)
    return b
def feedarc(x1,y1,x2,y2): return P(f'M{x1} {y1}C{x1-20} {y1-90} {x2+90} {y2+50} {x2+30} {y2+12}',s=INK,w=4,x='stroke-dasharray="2 13"')
exec(open('/tmp/gen/feed.py').read())
# BATH
def foam(pts): return ''.join(E(x,y,r,r,'#FFFFFF')+E(x-r*.3,y-r*.3,r*.28,r*.28,'#CDEBF7') for x,y,r in pts)
b='';s=49
bb=R(0,0,390,844,'#A7D8E8')
for r in range(12):
    for c in range(8): bb+=R(c*s+1.5,r*s+1.5,s-3,s-3,'#BDE4F0' if (r*3+c)%5 else '#8CC9DE',5)
bb+=tiles(390,570,274,'#EAF4F2','#5BA6B8')
bb+=P('M330 600V190C330 140 262 140 262 178',s='#7C8E99',w=10)+P('M228 178H296L286 200H238Z','#7C8E99')+P('M240 214L234 246M262 214V254M284 214L290 246M240 262L236 282M284 262L288 284',s='#4AA6D6',w=5)
b=bgsvg(390,844,bb)+topbar((80,40,70,90))
b+=abs_(54,232,catsvg(280,eyes='happy',mouth='smile',arms='up',hat=foam([(106,40,24),(140,24,30),(180,30,26),(206,52,18),(82,58,16)])+E(150,30,0,0,W)))
tub=P('M18 520H372C376 640 340 676 290 676H100C50 676 14 640 18 520Z','#F9BDD1')+R(6,506,378,28,'#F2DFC0',14)+E(86,684,20,12,'#D9A441')+E(304,684,20,12,'#D9A441')+foam([(50,508,22),(84,500,26),(122,508,20),(270,506,22),(306,498,28),(344,508,20),(230,512,14),(160,512,14)])
tub+=G('translate(196 560)',E(30,40,40,26,YEL)+E(52,12,20,20,YEL)+E(58,8,3,3,INK)+P('M70 12L88 16L70 22Z','#E5761E')+P('M16 38C26 50 40 48 46 36',s='#D9A000',w=4))
b+=bgsvg(390,844,G('translate(0 -42)',tub)+foam([(330,300,10),(352,340,14),(36,330,12),(24,376,8)]))
def tool(i,l,on=False,href=None):
    st=f'width: 76px; height: 78px; box-sizing: border-box; border: 0; border-radius: 24px; background: {YEL if on else CREAM}; {SH}; padding: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; color: {INK}; text-decoration: none; font: 700 16px \'Baloo 2\', system-ui, sans-serif; cursor: pointer; flex: none'
    return f'<a href="{href}.dc.html" style="{st}">{ic(i,36)}<span>{l}</span></a>' if href else f'<button type="button" style="{st}">{ic(i,36)}<span>{l}</span></button>'
b+=tray(tool('soap','Xà bông',True)+tool('shower','Vòi sen')+tool('towel','Khăn')+tool('brush','Răng',href='Teeth'),112,'gap: 10px')
page('Bath','Phòng tắm',390,844,b+nav('bath'),'#A7D8E8')
# TEETH
b=bgsvg(390,844,R(0,0,390,844,'#F7B8A8')+E(195,430,330,330,'#FBD0C2')+R(0,700,390,144,'#8CC9DE'))
b+=f'<div style="position: absolute; top: 58px; left: 18px; right: 18px; display: flex; align-items: center; gap: 14px">{link(svg(26,26,"0 0 32 32",I["back"]),"Quay lại phòng tắm","Bath.dc.html",52)}<div role="img" aria-label="Đã chải 80 trên 120 giây" style="flex: 1; height: 26px; border-radius: 13px; background: {CREAM}; padding: 4px; box-sizing: border-box"><div style="width: 66%; height: 18px; border-radius: 9px; background: #2E8B57"></div></div><div style="font-size: 24px; font-weight: 800">0:40</div></div>'
b+=abs_(24,136,'<h1 style="margin: 0; font-size: 30px; font-weight: 800; line-height: 1.15; text-align: center">Chải răng cùng Mướp</h1>','width: 342px')
b+=abs_(-45,236,svg(480,368,'0 0 300 230',head('open','wide'),'overflow: visible'))
germ=lambda x,y,c:G(f'translate({x} {y})',E(0,0,13,12,c)+P('M-13 -8L-18 -13M13 -8L18 -13M0 -12V-19',s=c,w=4)+E(-4,-2,2.6,3,INK)+E(4,-2,2.6,3,INK)+P('M-4 5C-2 8 2 8 4 5',s=INK,w=2))
b+=bgsvg(390,844,germ(146,554,'#7FB069')+G('translate(214 516) rotate(24)',R(0,-14,64,24,W,6)+R(0,-26,56,14,'#7FC4E3',3)+R(60,-12,170,20,COR,10))+foam([(206,508,12),(226,496,9),(196,528,8),(242,520,7)]))
def zone(l,done): 
    a='#FFFFFF' if done else INK
    return f'<div style="flex: 1; height: 64px; border-radius: 22px; background: {GRN if done else CREAM}; color: {a}; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 19px; font-weight: 700">{svg(20,20,"0 0 32 32",I["check"]) if done else ""}{l}</div>'
b+=tray(zone('Trên',1)+zone('Dưới',0)+zone('Trong',0),60)
page('Teeth','Đánh răng',390,844,b,'#F7B8A8')
# SLEEP
def bed(w,cx,y):
    return R(cx-170,y-150,340,240,'#7A4A2B',36)+R(cx-150,y-128,300,160,'#8F5A36',26)+R(cx-125,y-70,250,110,'#F3EEFF',40)
def blanket(cx,y):
    b=P(f'M{cx-176} {y+30}C{cx-120} {y} {cx+120} {y} {cx+176} {y+30}V{y+190}H{cx-176}Z','#4D7FC4')+P(f'M{cx-176} {y+30}C{cx-120} {y} {cx+120} {y} {cx+176} {y+30}V{y+62}C{cx+120} {y+32} {cx-120} {y+32} {cx-176} {y+62}Z','#F3EEFF')
    for x,yy in[(-120,90),(-40,76),(50,78),(128,94),(-80,140),(92,142)]: b+=G(f'translate({cx+x-13} {y+yy-13}) scale(0.8)',P('M16 3L20 12L29 13L22 19L24 28L16 23L8 28L10 19L3 13L12 12Z',YEL))
    return b+R(cx-184,y+160,368,40,'#7A4A2B',14)
b=bgsvg(390,844,R(0,0,390,844,'#5B5FA8')+R(0,640,390,204,'#3E3F7C')+window(115,166,.95,True)+E(195,734,180,28,'#5B5FA8')+bed(390,195,500))
b+=abs_(62,372,svg(266,204,'0 0 300 230',head('sleep','sleep',hat=G('translate(150 46)',P('M-84 10C-60 -60 30 -86 96 -30C70 -34 74 -10 84 10Z','#C9527C')+R(-94,0,188,24,'#F3EEFF',12)+E(98,-28,15,15,'#F3EEFF'))),'overflow: visible'))
b+=bgsvg(390,844,blanket(195,526)+G('translate(300 384)',P('M0 0H18L0 20H18',s=W,w=5)+G('translate(26 -34) scale(1.35)',P('M0 0H18L0 20H18',s=W,w=5))))
b+=sif('dark',f'<div aria-hidden="true" style="position: absolute; inset: 0; background: #12143C; opacity: 0.55; pointer-events: none"></div>','false')
b+=topbar((80,95,25,90))
lamp=f'<button type="button" onClick="{{{{ toggle }}}}" aria-pressed="{{{{ dark }}}}" style="width: 104px; height: 78px; border: 0; border-radius: 24px; background: {YEL}; {SH}; padding: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; color: {INK}; font: 700 16px \'Baloo 2\', system-ui, sans-serif; cursor: pointer">{ic("lamp",36)}<span>{{{{ lampLabel }}}}</span></button>'
b+=tray(lamp+tool('note','Hát ru').replace('width: 76px','width: 104px')+tool('book','Kể chuyện').replace('width: 76px','width: 104px'),112)
page('Sleep','Phòng ngủ',390,844,b+nav('sleep'),'#5B5FA8',"state = { dark: false };","return { dark: this.state.dark, lampLabel: this.state.dark ? 'Bật đèn' : 'Tắt đèn', toggle: () => this.setState({ dark: !this.state.dark }) };")
# GAMES
def basket(): return P('M-62 0H62L48 52H-48Z','#A9672F')+P('M-54 16H54M-50 34H50',s='#D59A58',w=5)+R(-68,-8,136,16,'#C98545',8)
def fishg(x,y,s=1,r=0,c='#4F9FCC',d='#2F7FB5'): return G(f'translate({x} {y}) rotate({r}) scale({s})',P('M26 0C16 -16 -10 -18 -24 0C-10 18 16 16 26 0Z',c)+P('M20 0L40 -14V14Z',d)+E(-12,-3,3.6,3.6,INK))
cards=[('Hứng cá','#A9DDF0',fishg(80,34,.8,-60)+fishg(40,58,.6,-70,'#F28F5B','#D0642F')+G('translate(82 96) scale(0.8)',basket()),'Catch'),
('Lật hình','#F7CF7A',R(18,22,52,64,CREAM,10)+G('translate(28 38) scale(1)',I['catv'])+R(88,22,52,64,COR,10)+flower(114,54,.9)+R(54,68,52,56,GRN,10)+flower(80,96,.9),None),
('Nhạc nhí','#C9BDEB',''.join(R(16+i*32,34,28,84-i*9,c,8)+E(30+i*32,46,4,4,W) for i,c in enumerate([COR,'#E5861E','#2E8B57','#2F7FB5'])),None),
('Bong bóng','#F9B7C4',E(50,58,30,34,COR)+E(104,48,28,32,'#2F7FB5')+E(80,92,26,28,'#E0A100')+E(40,46,7,10,W,'opacity="0.6"')+E(94,36,7,9,W,'opacity="0.6"')+E(72,82,6,8,W,'opacity="0.6"'),None)]
gc=''
for n,c,art,href in cards:
    st=f'height: 216px; box-sizing: border-box; border: 0; border-radius: 32px; background: {c}; {SH}; padding: 16px 8px 12px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; color: {INK}; text-decoration: none; font: 800 24px \'Baloo 2\', system-ui, sans-serif; cursor: pointer'
    inn=svg(158,140,'0 0 158 140',art)+f'<span>{n}</span>'
    gc+=f'<a href="{href}.dc.html" style="{st}">{inn}</a>' if href else f'<button type="button" style="{st}">{inn}</button>'
b=bgsvg(390,844,R(0,0,390,844,'#7DBB62')+R(0,0,390,250,'#CDEBF3')+P('M0 250C80 190 150 210 210 240C280 200 340 200 390 236V300H0Z','#7DBB62')+P('M0 800C120 760 280 770 390 800V844H0Z','#5FA045'))
b+=topbar((80,95,90,60))+abs_(24,130,'<h1 style="margin: 0; font-size: 36px; font-weight: 800; line-height: 1.1">Chơi gì nào?</h1>')
b+=f'<div style="position: absolute; left: 22px; right: 22px; top: 208px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px">{gc}</div>'
page('Games','Chọn trò chơi',390,844,b+nav('game'),'#7DBB62')
# CATCH
b=bgsvg(390,844,R(0,0,390,844,'#A9DDF0')+E(320,190,40,40,YEL)+E(70,220,46,20,W)+E(104,208,36,20,W)+E(250,300,40,16,W)+P('M0 610C90 560 180 590 240 606C300 570 350 580 390 600V844H0Z','#7DBB62')+P('M0 700C120 670 280 672 390 700V844H0Z','#4E93B8')
 +fishg(88,330,1.1,-70)+fishg(230,250,1,-60,'#F28F5B','#D0642F')+fishg(318,396,1.1,-75)+fishg(176,414,1,-65,'#F2C14E','#C98A00')+G('translate(48 470) scale(1.3)',I['star']))
b+=abs_(76,442,catsvg(230,eyes='up',mouth='smile',arms='hold',front=G('translate(150 286) scale(1.25)',fishg(-22,-10,.8,-80)+fishg(18,-8,.8,-100,'#F28F5B','#D0642F')+basket())))
b+=bgsvg(390,844,P('M34 660L14 680L34 700M14 680H58M330 680H374M354 660L374 680L354 700',s=W,w=8))
b+=f'<div style="position: absolute; top: 58px; left: 18px; right: 18px; display: flex; align-items: center; justify-content: space-between">{link(svg(26,26,"0 0 32 32",I["pause"]),"Tạm dừng","Games.dc.html",56)}<div style="font-size: 52px; font-weight: 800; line-height: 1">12</div><div role="img" aria-label="Còn 35 giây" style="width: 56px; height: 56px; border-radius: 28px; background: {CREAM}; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 800">35</div></div>'
page('Catch','Trò chơi: Hứng cá',390,844,b,'#A9DDF0')
exec(open('/tmp/gen/wear.py').read())
# MIC PERMISSION
def big(t,href,bg=COR,fg='#FFFFFF',ex=''): return f'<a href="{href}.dc.html" style="display: flex; align-items: center; justify-content: center; height: 60px; border-radius: 30px; background: {bg}; color: {fg}; font-size: 21px; font-weight: 700; text-decoration: none; {ex}">{t}</a>'
pt=lambda i,t:f'<div style="display: flex; gap: 12px; align-items: center; font-size: 18px; font-weight: 500; line-height: 1.35">{ic(i,30)}<span style="flex: 1">{t}</span></div>'
b=bgsvg(390,844,R(0,0,390,844,'#FCDDE7')+E(195,360,270,290,'#F9BDD1'))+abs_(45,130,catsvg(300,arms='ear'))
b+=f'<div style="position: absolute; left: 0; right: 0; bottom: 0; height: 330px; box-sizing: border-box; padding: 30px 26px 44px; border-radius: 40px 40px 0 0; background: {CREAM}; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center"><h1 style="margin: 0; font-size: 32px; font-weight: 800; line-height: 1.15">Nói với Mướp nhé!</h1><p style="margin: 0; font-size: 20px; font-weight: 500">Cho Mướp mượn micro để nghe bé nói.</p><a href="Main.dc.html" aria-label="Bật micro và vào chơi" style="margin-top: auto; width: 112px; height: 112px; border-radius: 56px; background: {COR}; color: #FFFFFF; box-shadow: 0 6px 0 rgba(59,35,20,0.22); display: flex; align-items: center; justify-content: center">{svg(60,60,"0 0 32 32",I["mic"])}</a></div>'
page('MicPermission','Mở app lần đầu',390,844,b,'#FCDDE7')
# IPAD

lamp=''
b=bgsvg(1112,834,living(1112,834,580,474,150,1.15)+E(556,716,300,58,'#FFF3F7')+E(556,716,254,46,'#F087AB')
 +R(70,470,260,150,'#E0789B',36)+R(50,520,60,120,'#C95F84',26)+R(290,520,60,120,'#C95F84',26)+R(104,530,192,60,'#F087AB',20)
 +R(860,440,14,200,'#7A5230',6)+P('M810 440H924L896 360H838Z','#F2B632')+R(830,632,74,14,'#7A5230',7))
b+=topbar(pad=32,s=68).replace('top: 58px','top: 32px')+abs_(366,236,homecat(380))
b+=f'<div style="position: absolute; left: 32px; bottom: 36px; display: flex; gap: 14px">{voicebtns(72)}</div><div style="position: absolute; left: 0; right: 0; bottom: 34px; display: flex; justify-content: center; pointer-events: none"><div style="pointer-events: auto">{micbar()}</div></div>'
page('HomePad','iPad: phòng khách',1112,834,b+nav('home',True,72,F),'#FCDDE7',HLOG,HV)
# INDEX
rows=[(0,'Chăm sóc Mướp',[('Main','Phòng khách, nhại giọng'),('Feed','Bếp, kéo thả đồ ăn'),('Bath','Phòng tắm'),('Teeth','Đánh răng'),('Sleep','Phòng ngủ')]),
(1250,'Chơi và thay đồ',[('Games','Chọn trò chơi'),('Catch','Hứng cá'),('Wardrobe','Tủ đồ, kéo thả thay đồ'),('MicPermission','Mở app lần đầu')]),
(2500,'Trên iPad',[('HomePad','iPad, phòng khách'),('FeedPad','iPad, bếp'),('WardrobePad','iPad, tủ đồ')])]
bo={};order=[];notes={}
for y,t,it in rows:
    pad=it[0][0].endswith('Pad');w,h=(1112,834) if pad else(390,844)
    for i,(f,ti) in enumerate(it):
        bo[f+'.dc.html']=dict(x=i*(w+80),y=y,w=w,h=h,title=ti,is_interactive=True,radius=28 if pad else 44);order.append(f+'.dc.html')
    notes['row'+str(y)]=dict(x=0,y=y-240,text=t,kind='title1',maxW=len(it)*(w+80)-80)
json.dump({"v":3,"createdOnFiles":{"v":1,"at":"2026-12-23T06:11:11Z"},"title":"Thiết kế game mèo nhại giọng bé","launch":{"view":"canvas"},"pages":[],"boards":bo,"order":order,"notes":notes,"designSystems":[]},open(OUT+'canvas.json','w'),ensure_ascii=False,indent=1)
