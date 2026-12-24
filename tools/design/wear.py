# ---------- wardrobe v3: girl cat, 12 drawers, layered styles
BLU='#2F6FD0';RED='#D2372A';GOLD='#E0A100';PK='#F078A8';LP='#F9A9C9';DP='#D63C74';LIL='#B69AE6';VIO='#7A5BC7';SKY='#8CCBEE';MNT='#7FD1B5';BLK='#2B2A33';JEA='#4A7DB8'
flip=lambda b:G('translate(300 0) scale(-1 1)',b)
both=lambda b:b+flip(b)
def star(x,y,z=1,c=YEL,st=None): return G(f'translate({x} {y}) scale({z})',P('M0 -13L4 -4L13 -3L6 3L8 12L0 7L-8 12L-6 3L-13 -3L-4 -4Z',c,st,1.6 if st else 0))
def hrt(x,y,z=1,c=DP): return G(f'translate({x} {y}) scale({z})',P('M0 11C-16 1 -15 -11 -7 -11C-3 -11 -1 -9 0 -6C1 -9 3 -11 7 -11C15 -11 16 1 0 11Z',c))
def dots(ps,r,c): return ''.join(E(x,y,r,r,c) for x,y in ps)
def bow(x,y,z,c,d): return G(f'translate({x} {y}) scale({z})',P('M0 0C-22 -26 -44 -26 -46 -12C-48 12 -40 26 -30 24C-18 22 -8 12 0 4C8 12 18 22 30 24C40 26 48 12 46 -12C44 -26 22 -26 0 0Z',c,d,4)+E(0,1,10,11,d))
def blossom(x,y,z,c,m=YEL): return G(f'translate({x} {y}) scale({z})',''.join(G(f'rotate({a})',E(0,-11,8,11,c)) for a in range(0,360,72))+E(0,0,6,6,m))
# --- clips
CP=('<clipPath id="bd"><path d="M150 190C206 190 226 262 226 304C226 322 218 334 206 344H94C82 334 74 322 74 304C74 262 94 190 150 190Z"/></clipPath>')
def shirt(c,x='',hb=162): return CP+f'<g clip-path="url(#bd)">{R(70,186,160,hb,c)}{x}</g>'
def slv(c,cuff=None,long=True):
    a=P('M96 236C80 252 76 264 79 278M204 236C220 252 224 264 221 278' if long else 'M96 236C88 244 82 250 79 258M204 236C212 244 218 250 221 258',s=c,w=36)
    return a+(P('M66 284L94 282M206 282L234 284' if long else 'M64 262L92 266M208 266L236 262',s=cuff,w=10) if cuff else '')
collar=lambda c:P('M100 212C128 232 172 232 200 212',s=c,w=14)
puff=lambda c,t=W:both(E(86,246,25,22,c)+P('M66 262C74 270 90 272 102 264',s=t,w=6))
# --- skins: base colours plus a pattern on head and body
HEADC='<clipPath id="hc"><path d="M150 40C222 40 264 82 264 132C264 188 214 216 150 216C86 216 36 188 36 132C36 82 78 40 150 40Z"/></clipPath>'
hp=lambda x:HEADC+f'<g clip-path="url(#hc)">{x}</g>'
BODC='<clipPath id="bc"><path d="M150 190C206 190 226 262 226 304C226 346 194 362 150 362C106 362 74 346 74 304C74 262 94 190 150 190Z"/></clipPath>'
bp=lambda x:BODC+f'<g clip-path="url(#bc)">{x}</g>'
HS=[(70,84),(108,64),(150,56),(192,64),(230,84),(52,128),(248,128),(62,180),(238,180),(100,204),(200,204),(150,84)]
BS=[(90,270),(92,312),(210,270),(208,312),(104,342),(196,342)]
ro=lambda x,y:E(x,y,10,8,'#8A5A22')+E(x,y,5,4,'#E9B24C')
SKIN={'cam':('Vàng cam','#F2A23A','#D97F1E','#E8942B','',''),'tuyet':('Trắng tuyết','#F4F0EA','#CDC2B4','#E6DFD5','',''),
'hong':('Hồng kẹo','#F9AFC8',ORD,ARMC,'',''),'tim':('Tím mộng mơ','#C0A5EC','#8360C6','#B093E0','',''),
'troi':('Xanh trời','#8FC8EE','#4A8FC4','#7CB9E2','',''),'bacha':('Xanh bạc hà','#93D9BA','#469F7B','#80CBAA','',''),
'tamthe':('Tam thể','#F7F1E6','#F7F1E6','#EADFCC',hp(P('M20 20H120C130 70 100 110 40 110Z','#F0A046')+P('M200 20H290V140C240 130 196 90 200 20Z','#5B5360')+E(60,200,40,30,'#5B5360')),bp(E(84,250,40,34,'#F0A046')+E(222,320,40,44,'#5B5360'))),
'bao':('Báo đốm','#F2C160','#F2C160','#E5B04B',hp(''.join(ro(*p) for p in HS)),bp(''.join(ro(*p) for p in BS))),
'kylan':('Kỳ lân','#FBF3FF','#E7D3F5','#EFE0FA',hp(E(60,60,70,46,'#FBC4DA')+E(240,60,70,46,'#BFE3F8')+E(150,34,54,34,'#D9C6F7')+E(50,196,46,28,'#FFF0B0')+E(250,196,46,28,'#C6F0DC')),bp(E(80,300,30,60,'#FBC4DA')+E(222,300,30,60,'#BFE3F8'))),
'dau':('Dâu tây','#F27C8D','#F27C8D','#E66B7D',hp(''.join(E(x,y,4,6,'#FFF0B0') for x,y in HS)+P('M84 30L104 66L124 44L150 74L176 44L196 66L216 30Z',LEAF)),bp(''.join(E(x,y,4,6,'#FFF0B0') for x,y in BS))),
'nganha':('Ngân hà','#8478D2','#8478D2','#7468C4',hp(E(70,60,60,40,'#A884DE')+E(236,186,60,40,'#6C9BE0')+''.join(star(x,y,.8 if i%2 else .55,'#FFF3B0') for i,(x,y) in enumerate(HS))),bp(''.join(star(x,y,.6,'#FFF3B0') for x,y in BS))),
'timtim':('Trái tim','#FCD3E1','#FCD3E1','#F5C2D4',hp(''.join(hrt(x,y,.8,'#EF6FA0') for x,y in HS)),bp(''.join(hrt(x,y,.7,'#EF6FA0') for x,y in BS)))}
# --- hair: (behind body, in front of head)
def bangs(c,d,k='mai'):
    b={'mai':'M66 96C60 50 104 30 150 30C196 30 240 50 234 96C222 92 214 84 210 74C204 88 190 92 180 90C174 86 170 80 168 74C162 88 146 92 134 90C128 86 126 80 124 74C116 88 104 94 94 92C88 88 86 82 86 78C82 88 76 94 66 96Z',
     'ngoi':'M60 116C50 56 100 28 150 30C200 28 250 56 240 116C228 90 196 82 150 48C104 82 72 90 60 116Z',
     'lech':'M58 112C52 54 100 28 152 30C206 30 246 60 240 108C214 104 178 88 164 58C146 88 100 100 58 112Z'}[k]
    return P(b,c,d,3.5)
longb=lambda c,d:P('M62 70C30 120 24 220 44 306C60 322 84 318 96 306L204 306C216 318 240 322 256 306C276 220 270 120 238 70Z',c,d,4)
strand=lambda d:both(P('M56 190C52 230 54 260 60 292M76 216C74 250 76 270 80 298',s=d,w=3.5))
curl=lambda c,d:both(''.join(E(x,y,r_,r_,c,f'stroke="{d}" stroke-width="3.5"') for x,y,r_ in[(52,130,26),(40,172,27),(46,216,27),(58,256,25),(76,288,20)]))
HAIR={'bim':('Hai bím',both(''.join(E(46-i*2,190+i*26,17-i,16,'#9A5B33','stroke="#6E3D1E" stroke-width="3.5"') for i in range(4))+P('M36 288L40 312L48 290Z','#9A5B33')+bow(40,284,.42,PK,DP)),bangs('#9A5B33','#6E3D1E')),
'thang':('Tóc dài',longb('#3E3448','#26202E')+strand('#5E5170'),bangs('#3E3448','#26202E')),
'xoan':('Tóc xoăn vàng',curl('#F4CF62','#CFA02C'),bangs('#F4CF62','#CFA02C','ngoi')),
'bui':('Búi hai bên','',both(E(72,30,30,28,'#F58DB4','stroke="#D25A8A" stroke-width="4"')+P('M58 24C66 14 82 16 86 28C88 38 74 44 70 34',s='#D25A8A',w=3.5))+bangs('#F58DB4','#D25A8A')),
'duoi':('Đuôi ngựa',P('M196 40C262 -10 306 60 288 130C282 176 292 196 300 214C262 214 240 180 246 130C250 90 230 70 196 70Z','#C4622D','#8E4118',4),bangs('#C4622D','#8E4118','lech')+E(204,42,13,13,PK)),
'bob':('Tóc ngắn tím',P('M62 60C20 100 18 170 40 214C64 226 90 214 96 196H204C210 214 236 226 260 214C282 170 280 100 238 60Z','#A586E8','#7A5BC7',4),bangs('#A586E8','#7A5BC7')),
'bang':('Bím tuyết',P('M210 80C280 120 284 190 262 214C250 224 240 214 226 200Z','#F3E9C8','#CDBB84',4),bangs('#F3E9C8','#CDBB84','lech')+''.join(E(244-i*7,198+i*24,19-i,16,'#F3E9C8','stroke="#CDBB84" stroke-width="3.5"') for i in range(4))+P('M210 288L214 314L226 290Z','#F3E9C8')+star(222,286,.9,SKY)),
'cauvong':('Tóc cầu vồng',CP.replace('bd','lh').replace('M150 190C206 190 226 262 226 304C226 322 218 334 206 344H94C82 334 74 322 74 304C74 262 94 190 150 190Z','M62 70C30 120 24 220 44 306C60 322 84 318 96 306L204 306C216 318 240 322 256 306C276 220 270 120 238 70Z')+'<g clip-path="url(#lh)">'+''.join(R(20+i*18,60,18,270,c)+R(262-i*18,60,18,270,c) for i,c in enumerate(['#F47C8E','#F9B15C','#FBE07A','#8FD6A0','#86BDEE','#B59BEA','#F59AC2']))+'</g>',bangs('#F59AC2','#D0689A')),
'chum':('Hai chùm xanh',both(P('M66 60C20 40 -14 90 2 160C8 200 -4 220 -10 236C24 236 44 210 42 170C42 130 50 110 72 90Z','#5CCBC0','#2F958B',4)),bangs('#5CCBC0','#2F958B')+both(E(64,66,11,11,PK))),
'tiencá':('Tóc nàng tiên cá',P('M62 70C20 110 44 140 24 176C8 210 44 230 26 268C20 300 56 330 96 312H204C244 330 280 300 274 268C256 230 292 210 276 176C256 140 280 110 238 70Z','#E2553B','#A93420',4),bangs('#E2553B','#A93420','lech')),
'xu':('Tóc xù',''.join(E(x,y,38,38,'#7A4A2B') for x,y in[(60,150),(40,112),(48,70),(76,38),(112,16),(150,8),(188,16),(224,38),(252,70),(260,112),(240,150)]),P('M70 88C74 44 226 44 230 88C214 74 196 80 184 72C170 82 156 72 150 72C144 72 130 82 116 72C104 80 86 74 70 88Z','#7A4A2B')),
'keobong':('Kẹo bông',both(''.join(E(x,y,r_,r_,c) for x,y,r_,c in[(40,110,34,'#F9B4D2'),(26,156,34,'#C9B4F4'),(34,204,34,'#A9D8F6'),(56,246,28,'#F9B4D2')])),bangs('#F9B4D2','#E58BB4','ngoi'))}
HAIR['tienca']=HAIR.pop('tiencá')
# --- dresses and full suits (under arms, over arms)
SK='M98 266C72 294 52 324 42 350C60 362 78 350 96 358C114 366 132 352 150 360C168 352 186 366 204 358C222 350 240 362 258 350C248 324 228 294 202 266Z'
SKC=f'<clipPath id="sk"><path d="{SK}"/></clipPath>'
gsk=lambda c,x='',d=None:P(SK,c,d,3)+SKC+f'<g clip-path="url(#sk)">{x}</g>'
belt=lambda c:P('M98 270C128 284 172 284 202 270',s=c,w=10)
SP=[(74,336),(100,310),(124,338),(150,312),(176,338),(200,310),(228,336)]
def gown(bod,sk,tr,deco='',slev=None,extra=''): return (shirt(bod)+gsk(sk,deco)+belt(tr),(puff(slev or sk,tr))+collar(tr)+extra)
bands=lambda cs,y=276,h_=16:''.join(R(30,y+i*h_,240,h_+1,c) for i,c in enumerate(cs))
RB=['#F47C8E','#F9B15C','#FBE07A','#8FD6A0','#86BDEE','#B59BEA']
snowf=lambda x,y,z,c=W:G(f'translate({x} {y})',P(f'M0 -{z}V{z}M-{z*.87:.0f} -{z/2:.0f}L{z*.87:.0f} {z/2:.0f}M-{z*.87:.0f} {z/2:.0f}L{z*.87:.0f} -{z/2:.0f}',s=c,w=3))
tutu=lambda c,d:''.join(E(x,y,30,17,cc) for y,cc in((318,d),(304,c)) for x in(62,96,132,168,204,238))
DRESS={'princess':('Đầm công chúa',*gown(PK,LP,YEL,dots(SP,6,W))),
'ice':('Đầm nữ hoàng băng',*gown('#6DB9E8','#BFE6FA',W,''.join(snowf(x,y,9) for x,y in SP),'#D9F1FC')),
'rainbow':('Đầm cầu vồng',*gown('#F59AC2',W,W,bands(RB,268,16),'#B59BEA')),
'ballet':('Đầm múa ba lê',shirt('#F9B4D2',hb=100)+tutu('#FDD5E5','#F9B4D2')+belt(PK),P('M112 214L108 236M188 214L192 236',s=PK,w=8)+bow(150,270,.5,PK,DP)),
'dau':('Đầm dâu tây',*gown('#E94B5B','#F0616F',LEAF,''.join(E(x,y,4,6,'#FFF0B0') for x,y in SP),'#E94B5B')),
'huong':('Đầm hướng dương',*gown('#F6C63C','#FBD95E',W,''.join(blossom(x,y,.7,W,'#8A5A22') for x,y in SP),W)),
'buom':('Đầm bướm tím',*gown('#8F6BE0','#C3A9F3',YEL,''.join(G(f'translate({x} {y})',E(-6,-3,6,7,PK)+E(6,-3,6,7,PK)+E(-4,6,4,4,PK)+E(4,6,4,4,PK)) for x,y in SP),'#C3A9F3')),
'bi':('Đầm chấm bi',*gown(RED,RED,W,dots(SP+[(60,350),(240,350)],8,W),RED)),
'nganha':('Đầm ngân hà',*gown('#3E3A86','#4C47A3',YEL,''.join(star(x,y,.7) for x,y in SP),'#6E68C8')),
'hanbok':('Hanbok',shirt('#FFF3D6')+gsk('#EF6FA0',R(30,340,240,20,YEL)+''.join(blossom(x,y,.55,W) for x,y in SP[1::2])),slv('#8FD6A0',W)+P('M118 210L150 250L182 210',s=W,w=9)+P('M150 252C140 270 138 290 142 310M152 252C160 270 162 280 160 296',s=DP,w=8)),
'aodai':('Áo dài hồng',shirt('#F27FA6')+P('M94 320L76 368H224L206 320Z','#F27FA6')+P('M150 312V368',s='#C9547D',w=4)+blossom(150,276,1.1,YEL,RED)+blossom(108,340,.8,YEL,RED)+blossom(194,344,.8,YEL,RED),slv('#F27FA6',YEL)+collar(YEL)),
'hocsinh':('Đầm học sinh',shirt(W)+P('M112 236L118 272H182L188 236Z','#33558F')+gsk('#33558F',P('M80 262L58 366M112 262L104 366M150 262V366M188 262L196 366M220 262L242 366',s='#24406F',w=4)),slv(W,None,False)+P('M110 212L150 240L190 212',s=W,w=12)+bow(150,240,.45,RED,'#9E2318')),
# suits used by whole sets
'super':('Áo siêu nhân',shirt(PK,E(150,258,28,24,YEL)+star(150,258,1.4,DP))+gsk('#7A5BC7',R(30,344,240,20,YEL))+belt(YEL),slv(PK,YEL)+collar(YEL)),
'astro':('Áo phi hành gia',shirt('#F3F5F8',R(70,310,160,12,LP)+R(116,250,68,46,'#C9D3DC',10)+E(132,266,7,7,PK)+E(150,266,7,7,YEL)+E(168,266,7,7,MNT)+R(126,280,48,8,LIL,4)),slv('#F3F5F8',PK)+P('M96 214C126 236 174 236 204 214',s='#8C9AA8',w=18)),
'bee':('Áo ong',shirt(YEL,''.join(R(70,216+i*44,160,22,BLK) for i in range(3)))+tutu(YEL,BLK),slv(YEL,BLK)),
'santa':('Đầm Noel',shirt(RED,R(138,190,24,120,W))+gsk(RED,R(30,340,240,24,W))+P('M98 270C128 284 172 284 202 270',s=BLK,w=12)+R(136,268,28,22,YEL,5),slv(RED,W)+collar(W)),
'mermaid':('Đuôi nàng tiên cá',P('M76 276C72 320 100 344 130 354C110 366 96 384 92 396C118 392 138 384 150 368C162 384 182 392 208 396C204 384 190 366 170 354C200 344 228 320 224 276C180 296 120 296 76 276Z','#3DBFAE','#23897C',4)+P('M92 302C100 314 114 314 120 302C128 314 142 314 150 302C158 314 172 314 180 302C188 314 202 314 208 302M108 324C116 334 128 334 134 324C142 334 158 334 166 324C174 334 186 334 192 324',s='#9BE8DB',w=4)+E(124,254,24,20,'#A586E8')+E(176,254,24,20,'#A586E8')+P('M124 236V270M112 240L116 268M136 240L132 268M176 236V270M164 240L168 268M188 240L184 268',s='#7A5BC7',w=3),''),
'idol':('Đầm ca sĩ',*gown('#EF4F9A','#F987BE',W,''.join(star(x,y,.8,W) for x,y in SP),'#C9B4F4',star(150,250,1.3,YEL)))}
DTAB=['princess','ice','rainbow','ballet','dau','huong','buom','bi','nganha','hanbok','aodai','hocsinh']
# --- tops
def top(c,x='',cuff=None,long=False,col=None,over=''): return (shirt(c,x,110),slv(c,cuff,long)+(collar(col) if col else '')+over)
srow=lambda cs,h_=16:''.join(R(70,206+i*h_,160,h_+1,c) for i,c in enumerate(cs))
TOP={'tim':('Áo thun trái tim',*top('#F9A9C9',hrt(150,260,1.8,DP),W,col=W)),
'sao':('Áo thun ngôi sao',*top(YEL,star(150,260,1.9,W,'#C98A00'),W,col=W)),
'ke':('Áo kẻ sọc',*top(W,''.join(R(70,212+i*24,160,11,BLU) for i in range(4)),BLU,True,BLU)),
'no':('Sơ mi nơ',*top('#FFF7FB',dots([(150,264),(150,282)],4,DP),LP,True,'#FFF7FB',bow(150,240,.55,PK,DP))),
'len':('Áo len hoa',*top('#C9B4F4',''.join(blossom(x,y,.8,W) for x,y in[(112,270),(150,256),(188,270)]),'#A586E8',True,'#A586E8')),
'cauvong':('Áo cầu vồng',*top('#F47C8E',srow(RB),'#B59BEA',True,W)),
'thocon':('Áo thỏ con',*top(MNT,E(150,266,24,20,W)+E(140,242,7,16,W)+E(160,242,7,16,W)+E(142,264,3,4,INK)+E(158,264,3,4,INK)+E(150,272,4,3,PK),W,col=W)),
'dau':('Áo dâu tây',*top('#F0616F',''.join(E(x,y,4,6,'#FFF0B0') for x,y in[(104,262),(128,280),(150,256),(172,280),(196,262)]),LEAF,col=LEAF)),
'bo':('Áo khoác bò',*top(JEA,R(134,190,32,120,W)+R(98,250,26,18,'#3A6496',3)+R(176,250,26,18,'#3A6496',3),'#8FB4DD',True,'#8FB4DD')),
'baba':('Áo bà ba',*top('#9B6BD0',P('M150 214V300',s='#6F45A3',w=4)+dots([(158,240),(158,258),(158,276)],4,YEL),None,True,'#6F45A3')),
'kimsa':('Áo kim sa',*top('#EF4F9A',dots([(x,y) for y in(226,246,266,286) for x in range(90 if y%40 else 100,220,20)],5,'#FFC4DE'),YEL,col=YEL)),
'thuythu':('Áo thủy thủ',*top(W,'',BLU,True,None,P('M96 214L150 256L204 214L196 206C172 226 128 226 104 206Z',BLU)+bow(150,256,.45,RED,'#9E2318')))}
# --- skirts
SS='M94 276C74 296 62 318 56 338C74 348 92 338 110 344C130 350 170 350 190 344C208 338 226 348 244 338C238 318 226 296 206 276Z'
SSC=f'<clipPath id="ss"><path d="{SS}"/></clipPath>'
def skt(c,x='',b_=W): return P(SS,c)+SSC+f'<g clip-path="url(#ss)">{x}</g>'+P('M94 278C124 292 176 292 206 278',s=b_,w=10)
pl=lambda d:P('M84 280L66 350M108 280L98 350M136 280L132 350M164 280L168 350M192 280L202 350M216 280L234 350',s=d,w=4)
SQ=[(78,328),(104,306),(128,328),(150,308),(172,328),(196,306),(222,328)]
SKIRT={'xeply':('Váy xếp ly hồng',skt(PK,pl(DP),DP)),'tutu':('Váy tutu',tutu('#D9C6F7','#B69AE6')+P('M94 284C124 296 176 296 206 284',s=VIO,w=10)),
'cauvong':('Váy cầu vồng',skt(W,bands(RB,280,12))),'bo':('Váy bò',skt(JEA,P('M150 280V350',s='#3A6496',w=4)+R(92,300,30,22,'#3A6496',4)+R(178,300,30,22,'#3A6496',4),'#2E5686')),
'caro':('Váy ca-rô',skt(RED,P('M70 300H230M56 324H244',s='#F5B0A8',w=5)+P('M90 270V350M130 270V350M170 270V350M210 270V350',s='#8F1F16',w=5),'#8F1F16')),
'hoa':('Váy hoa',skt('#A9E0C6',''.join(blossom(x,y,.7,PK) for x,y in SQ),'#469F7B')),'bi':('Váy chấm bi',skt(YEL,dots(SQ,8,W))),
'sao':('Váy đêm sao',skt('#4C47A3',''.join(star(x,y,.75) for x,y in SQ),YEL)),
'tang':('Váy bèo tầng',''.join(P(f'M{94-i*13} {280+i*20}H{206+i*13}L{216+i*13} {306+i*20}C{190+i*8} {316+i*20} {170} {300+i*20} 150 {308+i*20}C130 {300+i*20} {110-i*8} {316+i*20} {84-i*13} {306+i*20}Z',c) for i,c in reversed(list(enumerate([W,LP,PK]))))+P('M94 280C124 292 176 292 206 280',s=DP,w=9)),
'dau':('Váy dâu tây',skt('#F0616F',''.join(E(x,y,4,6,'#FFF0B0') for x,y in SQ),LEAF)),'timhong':('Váy trái tim',skt('#FCD3E1',''.join(hrt(x,y,.8,DP) for x,y in SQ),PK)),
'canhhoa':('Váy cánh hoa',''.join(P(f'M{100+i*20} 276C{44+i*42} 300 {42+i*42} 336 {60+i*36} 350C{84+i*32} 340 {112+i*20} 310 {110+i*18} 276Z',LP if i%2 else PK,DP,2.5) for i in(0,5,1,4,2,3))+P('M94 278C124 292 176 292 206 278',s=LEAF,w=10))}
# --- trousers
PN='M75 286C120 300 180 300 225 286C228 316 224 342 216 358H156L150 342L144 358H84C76 342 72 316 75 286Z'
PS='M75 286C120 300 180 300 225 286C227 306 226 320 223 332H156L150 322L144 332H77C74 320 73 306 75 286Z'
def pan(c,x='',w_=W,short=False):
    d=PS if short else PN;i='ps' if short else 'pn'
    return P(d,c)+f'<clipPath id="{i}"><path d="{d}"/></clipPath><g clip-path="url(#{i})">{x}</g>'+P('M76 288C120 302 180 302 224 288',s=w_,w=9)
PQ=[(92,312),(118,322),(96,342),(128,344),(150,314),(182,322),(208,312),(174,344),(204,342)]
PANT={'jean':('Quần jean',pan(JEA,P('M88 306H112M188 306H212',s='#2E5686',w=5)+R(84,346,60,14,'#8FB4DD')+R(156,346,60,14,'#8FB4DD'),'#2E5686')),
'hong':('Quần hồng',pan(LP,'',PK)),'tim':('Quần trái tim',pan('#FFF0F6',''.join(hrt(x,y,.7,DP) for x,y in PQ),PK)),
'sao':('Quần ngôi sao',pan('#4C47A3',''.join(star(x,y,.65) for x,y in PQ),YEL)),
'soc':('Quần kẻ sọc',pan(W,''.join(R(72,300+i*18,160,9,PK) for i in range(4)),DP)),
'cauvong':('Quần cầu vồng',pan(W,bands(RB,288,12))),
'yem':('Quần yếm',pan('#6FA3DA','','#3F75AF')+P('M112 244H188L194 292H106Z','#6FA3DA')+hrt(150,268,1.1,W)+P('M114 246L104 218M186 246L196 218',s='#6FA3DA',w=11)+E(116,250,5,5,YEL)+E(184,250,5,5,YEL)),
'bao':('Quần da báo',pan('#E9B24C',''.join(E(x,y,8,6,'#8A5A22')+E(x,y,4,3,'#E9B24C') for x,y in PQ),'#8A5A22')),
'dui':('Quần đùi bò',pan(JEA,P('M76 330H224',s='#C9DDF2',w=6),'#2E5686',True)),'duihoa':('Quần đùi hoa',pan(MNT,''.join(blossom(x,y,.6,W) for x,y in PQ[:2]+PQ[4:7]),'#469F7B',True)),
'duivang':('Quần đùi vàng',pan(YEL,dots(PQ[:2]+PQ[4:7],5,W),GOLD,True)),'theo':('Quần tím nơ',pan('#C9B4F4','',VIO)+bow(150,296,.4,PK,DP))}
# --- shoes (left foot, mirrored)
def sh(b): return both(b)
SO='M76 368C74 348 90 340 112 340C136 340 148 350 148 368C148 378 140 382 112 382C84 382 78 378 76 368Z'
BT='M84 322H140V350C148 354 150 362 149 370C148 380 140 383 112 383C84 383 76 380 76 368C76 358 84 352 84 344Z'
SHOE={'bupbe':('Giày búp bê',sh(P(SO,PK)+E(112,356,20,9,'#F4F0EA')+P('M90 354C104 346 122 346 134 354',s=DP,w=6)+E(134,354,4,4,YEL))),
'thuytinh':('Giày thủy tinh',sh(P(SO,'#CDEBF7','#7FB6D3',4)+star(112,358,.9,W)+P('M88 366L96 356',s=W,w=5))),
'ung':('Ủng vàng',sh(P(BT,YEL)+R(80,318,64,12,GOLD,6)+P('M80 374H146',s=GOLD,w=6))),
'thethao':('Giày thể thao',sh(P(SO,W,'#C9D3DC',3)+P('M80 374H146',s=PK,w=8)+P('M100 350L124 354M98 358L122 362',s=SKY,w=4)+hrt(136,362,.5))),
'bale':('Giày ba lê',sh(P('M80 368C80 354 94 350 112 350C132 350 144 356 144 368C144 378 134 382 112 382C90 382 80 378 80 368Z','#F9B4D2')+P('M92 352L132 326M132 352L92 326',s=PK,w=5))),
'tho':('Dép thỏ bông',sh(E(100,340,7,16,LP)+E(124,340,7,16,LP)+P(SO,'#FCE3EC')+E(100,360,3,4,INK)+E(124,360,3,4,INK)+E(112,367,4,3,PK))),
'patin':('Giày trượt patin',sh(P(BT,W,'#C9D3DC',3)+P('M98 334L126 338M98 344L126 348',s=PK,w=4)+E(92,386,8,8,PK)+E(112,386,8,8,PK)+E(132,386,8,8,PK))),
'cauvong':('Bốt cầu vồng',sh(P(BT,'#F59AC2')+P('M86 330H138M86 340H138M84 350H142',s=YEL,w=5)+P('M86 335H138M86 345H138',s=SKY,w=5))),
'sandal':('Xăng đan hoa',sh(P('M78 372H146',s='#C98545',w=10)+P('M86 366C96 350 128 350 138 366',s=LEAF,w=8)+blossom(112,354,.8,W))),
'noel':('Bốt Noel',sh(P(BT,RED)+R(78,316,68,16,W,8))),'kimtuyen':('Giày kim tuyến',sh(P(SO,VIO)+dots([(92,362),(104,352),(116,362),(128,352),(138,364),(104,372),(126,372)],3.6,YEL))),
'meo':('Dép mèo',sh(P('M84 346L88 330L100 342ZM124 342L138 330L140 346Z',LIL)+P(SO,LIL)+E(100,358,3,4,INK)+E(124,358,3,4,INK)+E(112,364,4,3,PK)))}
# --- hats
nonla=G('translate(150 58)',P('M-118 16C-60 -24 -20 -62 0 -72C20 -62 60 -24 118 16C70 34 -70 34 -118 16Z','#EBCB8B')+P('M-84 4C-40 18 40 18 84 4M-52 -20C-24 -10 24 -10 52 -20M-26 -46C-10 -40 10 -40 26 -46',s='#C99F55',w=3.5))
crown=G('translate(150 48)',P('M-60 14L-68 -48L-32 -18L0 -62L32 -18L68 -48L60 14Z',YEL,'#C98A00',4)+hrt(0,-6,.9,DP)+E(-34,0,6,6,SKY)+E(34,0,6,6,SKY))
HAT={'no':('Nơ hồng',bow(150,34,1.25,PK,DP)),'crown':('Vương miện',crown),
'tiara':('Vương miện băng',G('translate(150 50)',P('M-66 12C-50 -14 -36 -8 -30 -30C-18 -18 -12 -34 0 -62C12 -34 18 -18 30 -30C36 -8 50 -14 66 12C30 -4 -30 -4 -66 12Z','#CDEBF7','#6DB9E8',4)+E(0,-22,7,10,'#6DB9E8'))),
'vonghoa':('Vòng hoa',P('M66 74C100 34 200 34 234 74',s=LEAF,w=9)+''.join(blossom(x,y,1.05,c) for x,y,c in[(72,68,PK),(102,48,W),(134,38,'#C9B4F4'),(168,38,PK),(200,48,W),(230,68,'#C9B4F4')])),
'tho':('Tai thỏ',both(P('M104 50C74 0 78 -50 96 -52C116 -50 128 0 126 44Z',W,'#E5C6D3',4)+P('M108 36C92 4 92 -28 98 -32C108 -28 116 4 116 34Z',LP))+P('M84 60C120 38 180 38 216 60',s=PK,w=11)),
'kylan':('Sừng kỳ lân',P('M130 52L150 -46L170 52Z','#FFE9A8',GOLD,4)+P('M134 34L166 24M139 10L161 2M144 -14L156 -18',s=PK,w=5)+blossom(118,52,.95,PK)+blossom(182,52,.95,LIL)+blossom(150,56,.95,SKY)),
'beret':('Mũ nồi',P('M62 56C56 6 130 -14 190 2C240 16 252 44 234 62C190 40 110 40 62 56Z',RED)+P('M156 0L162 -16',s='#9E2318',w=8)+P('M66 58C110 40 190 40 232 62',s='#9E2318',w=8)),
'comua':('Mũ cói',E(150,58,122,24,'#F0D08A')+P('M88 54C88 -14 212 -14 212 54C180 66 120 66 88 54Z','#F7DFA4')+P('M88 46C120 60 180 60 212 46',s=PK,w=13)+blossom(204,44,1.2,W)),
'nonla':('Nón lá',nonla),'party':('Mũ sinh nhật',G('translate(150 48)',P('M-48 10L0 -80L48 10C20 22 -20 22 -48 10Z',LIL)+P('M-32 -20C-12 -8 14 -8 32 -20M-18 -46C-6 -40 6 -40 18 -46',s=YEL,w=7)+E(0,-82,13,13,PK))),
'tainghe':('Tai nghe mèo',P('M42 128C36 20 264 20 258 128',s=LIL,w=13)+P('M84 42L88 8L114 30ZM216 42L212 8L186 30Z',LIL)+R(24,104,32,56,PK,16)+R(244,104,32,56,PK,16)),
'santa':('Mũ Noel',G('translate(150 52)',P('M-84 6C-60 -64 30 -90 100 -34C76 -36 78 -12 84 6Z',RED)+R(-96,-4,192,28,W,14)+E(102,-30,17,17,W))),
'antennae':('Râu ong',G('translate(150 50)',P('M-30 0C-34 -30 -46 -44 -62 -48M30 0C34 -30 46 -44 62 -48',s=INK,w=6)+hrt(-66,-50,1.4,PK)+hrt(66,-50,1.4,PK)+P('M-78 8C-40 -14 40 -14 78 8',s=INK,w=10))),
'helmet':('Mũ phi hành gia',f'<ellipse cx="150" cy="122" rx="140" ry="130" stroke="#FFFFFF" stroke-width="12"/>'+P('M52 70C64 44 84 28 104 22',s=W,w=9)),
'khan':('Khăn đóng',G('translate(150 56)',P('M-88 6C-80 -44 80 -44 88 6C50 -16 -50 -16 -88 6Z','#F27FA6')+P('M-84 -8C-50 -34 50 -34 84 -8M-74 -22C-44 -44 44 -44 74 -22',s=YEL,w=5))),
'saobien':('Sao biển',star(216,52,2.2,'#F9A05C','#D9731A')+E(192,66,6,6,W)+E(236,72,5,5,W)),
'flower':('Hoa mướp',flower(226,48,1))}
HTAB=['no','crown','tiara','vonghoa','tho','kylan','beret','comua','nonla','party','tainghe','santa']
# --- face
def pair(a,b): return G('translate(104 120)',a)+G('translate(196 120)',b)
bridge=lambda c:P('M136 116C144 108 156 108 164 116M70 112L48 104M230 112L252 104',s=c,w=6)
HRT='M0 30C-44 4 -40 -30 -18 -30C-8 -30 -2 -24 0 -16C2 -24 8 -30 18 -30C40 -30 44 4 0 30Z'
STR='M0 -38L11 -13L38 -11L17 6L24 33L0 18L-24 33L-17 6L-38 -11L-11 -13Z'
ring=lambda c,f,o:f'<circle r="33" fill="{f}" fill-opacity="{o}" stroke="{c}" stroke-width="8"/>'
GLASS={'round':('Kính tròn hồng',pair(ring(DP,W,.15),ring(DP,W,.15))+bridge(DP)),
'heart':('Kính trái tim',bridge(DP)+pair(P(HRT,'#F0588F','#B8245C',5),P(HRT,'#F0588F','#B8245C',5))),
'star':('Kính ngôi sao',bridge(GOLD)+pair(P(STR,YEL,'#C98A00',5),P(STR,YEL,'#C98A00',5))),
'sun':('Kính râm mèo',bridge('#1E1B26')+pair(P('M-46 -34L30 -22C38 10 20 30 0 30C-24 30 -36 6 -46 -34Z','#1E1B26')+P('M-22 -12L-8 -12',s='#8E8AA0',w=6),P('M46 -34L-30 -22C-38 10 -20 30 0 30C24 30 36 6 46 -34Z','#1E1B26')+P('M-10 -12L4 -12',s='#8E8AA0',w=6))),
'hoa':('Kính bông hoa',bridge(LEAF)+pair(*[''.join(G(f'rotate({a})',E(0,-26,13,14,LP)) for a in range(0,360,60))+f'<circle r="24" fill="#FFFFFF" fill-opacity="0.9" stroke="{PK}" stroke-width="6"/>'+E(0,0,13,16,'#1C130D')]*2)),
'dive':('Kính lặn',P('M40 116H260',s=INK,w=12)+f'<rect x="66" y="82" width="168" height="74" rx="34" fill="#A9E3F2" fill-opacity="0.35" stroke="{PK}" stroke-width="11"/>'+P('M92 104L104 98',s=W,w=6)),
'mask':('Mặt nạ siêu nhân',f'<path fill-rule="evenodd" fill="{VIO}" d="M42 104C70 70 124 78 150 96C176 78 230 70 258 104C258 146 214 168 176 152C162 146 138 146 124 152C86 168 42 146 42 104ZM104 92A24 26 0 1 0 104.1 92ZM196 92A24 26 0 1 0 196.1 92Z"/>'),
'clown':('Mũi hề',E(150,154,21,20,RED)+E(143,147,6,5,'#FF9C8E'))}
PAINT={'tim':('Má trái tim',both(hrt(72,162,1.3,DP))),'sao':('Má ngôi sao',both(star(72,162,1.2,YEL,'#C98A00'))),
'cauvong':('Má cầu vồng',both(P('M54 172C54 146 92 146 92 172',s='#F47C8E',w=6)+P('M61 172C61 155 85 155 85 172',s=YEL,w=6)+P('M67 172C67 163 79 163 79 172',s=SKY,w=6))),
'buom':('Bướm trên má',both(G('translate(72 162)',E(-9,-5,9,10,VIO)+E(9,-5,9,10,VIO)+E(-6,8,6,6,PK)+E(6,8,6,6,PK))))}
# --- jewellery and things to hold
NC='M102 216C120 240 180 240 198 216'
NECK={'ngoctrai':('Vòng ngọc trai',dots([(104,218),(116,226),(129,232),(143,235),(157,235),(171,232),(184,226),(196,218)],8,'#FFFDF6')+''.join(f'<circle cx="{x}" cy="{y}" r="8" stroke="#D8C9A8" stroke-width="2"/>' for x,y in[(104,218),(116,226),(129,232),(143,235),(157,235),(171,232),(184,226),(196,218)])),
'timvang':('Vòng cổ trái tim',P(NC,s=GOLD,w=6)+hrt(150,250,1.5,DP)),'sao':('Vòng cổ ngôi sao',P(NC,s=GOLD,w=6)+star(150,250,1.5,YEL,'#C98A00')),
'hoa':('Vòng cổ hoa',''.join(blossom(x,y,.85,c) for x,y,c in[(106,216,PK),(126,230,W),(150,236,YEL),(174,230,W),(194,216,PK)]) ),
'chuong':('Chuông mèo',P(NC,s=RED,w=11)+E(150,248,16,16,YEL,'stroke="#C98A00" stroke-width="4"')+P('M138 248H162M150 252V262',s='#8A5A00',w=4)),
'khan':('Khăn len',P('M96 214C126 236 174 236 204 214',s=LIL,w=22)+P('M176 232L186 282L206 276L196 226Z',LIL)+P('M184 270L204 264',s=W,w=5))}
at=lambda b:G('translate(222 292)',b)
HAND_={'dua':('Đũa phép',at(P('M0 6L30 -62',s=GOLD,w=8)+star(34,-72,2.1,YEL,'#C98A00')+star(62,-46,.6,PK)+star(8,-92,.6,PK))),
'tui':('Túi xách',at(P('M-14 14C-14 -16 26 -16 26 14',s=DP,w=6)+R(-26,12,64,46,PK,12)+R(-26,12,64,18,DP,9)+E(6,32,6,6,YEL))),
'gau':('Gấu bông',at(E(-14,-20,11,11,'#B98352')+E(26,-20,11,11,'#B98352')+E(6,38,24,26,'#B98352')+E(6,-2,28,24,'#C99463')+E(6,6,12,9,'#F3DFC0')+E(-5,-6,3,4,INK)+E(17,-6,3,4,INK)+E(6,2,4,3,INK)+bow(6,22,.4,PK,DP))),
'hoa':('Bó hoa',at(P('M-10 26L-24 -20H36L20 26Z','#FBE3EE',PK,3)+blossom(-14,-30,1.1,PK)+blossom(8,-40,1.1,YEL,ORD)+blossom(30,-30,1.1,LIL)+blossom(8,-20,1,W))),
'micro':('Micro',at(P('M-4 22L14 -22',s=BLK,w=13)+E(20,-38,18,18,PK)+P('M8 -46L32 -30M10 -30L30 -46',s=W,w=3)+star(48,-58,.7))),
'o':('Ô xinh',at(P('M6 16V-120',s='#8A5A22',w=6)+P('M-52 -104C-46 -160 58 -160 64 -104C50 -114 36 -114 26 -104C18 -114 -6 -114 -14 -104C-24 -114 -40 -114 -52 -104Z',PK,DP,3)+dots([(-26,-128),(6,-138),(38,-128)],6,W)))}
# --- back
wing=lambda c,d:P('M150 250C120 150 20 120 -4 176C-22 220 40 262 150 250Z',c,d,5)+P('M150 256C96 256 24 280 40 324C54 356 126 326 150 256Z',c,d,5)
BACK={'bfly':('Cánh bướm tím',both(wing('#8F6BE0','#5B3BA8')+E(44,190,16,14,YEL)+E(74,300,13,12,'#F78FB4'))),
'bflyh':('Cánh bướm hồng',both(wing('#F78FB4','#C9447A')+E(44,190,16,14,W)+E(74,300,13,12,YEL))),
'tien':('Cánh tiên',both(P('M140 246C110 150 40 96 -8 110C-20 160 30 236 140 246Z','#D6F5E8','#6CC3A0',4)+P('M140 252C90 250 26 276 20 316C60 330 120 306 140 252Z','#E4F2FC','#86BDEE',4)+star(24,146,.8)+star(54,296,.7,PK))),
'angel':('Cánh thiên thần',both(P('M130 250C110 180 50 130 -10 140C-8 164 0 178 10 186C0 188 -4 190 -8 192C0 214 14 224 26 228C20 232 16 236 14 240C44 268 96 270 130 250Z',W,'#BFD0DC',5))),
'beew':('Cánh ong',both(P('M130 240C80 160 0 160 -4 214C-6 256 70 268 130 240Z','#DDF1F8','#8FBDD0',5)+P('M112 232C80 206 44 196 20 206',s='#8FBDD0',w=4))),
'cape':('Áo choàng hồng',P('M108 210C40 262 24 330 14 376C60 356 96 384 150 368C204 384 240 356 286 376C276 330 260 262 192 210Z',PK)+star(40,330,1)+star(260,330,1)+star(70,290,.7)+star(232,290,.7)),
'capebang':('Áo choàng băng',P('M108 210C40 262 24 330 14 376C60 356 96 384 150 368C204 384 240 356 286 376C276 330 260 262 192 210Z','#D9F1FC','#8FCBE8',4)+snowf(44,332,11,'#6DB9E8')+snowf(256,332,11,'#6DB9E8')),
'nolon':('Nơ khổng lồ',bow(150,262,2.9,PK,DP)),
'balo':('Ba lô mèo',R(54,214,192,130,LIL,40)+P('M66 226L70 186L108 214ZM234 226L230 186L192 214Z',LIL)+R(54,290,192,54,VIO,26)),
'balloon':('Bong bóng',P('M204 280C240 220 250 170 262 120M204 280C250 230 290 210 296 160M204 280C226 220 214 160 306 80',s=INK,w=3)+E(262,96,28,32,PK)+E(306,142,26,30,LIL)+E(310,60,26,30,YEL)+E(253,84,6,9,'#FFFFFF','opacity="0.6"')),
'rainbow':('Cầu vồng',''.join(f'<path d="M{-20+i*13} 330A{170-i*13} {200-i*13} 0 0 1 {320-i*13} 330" stroke="{c}" stroke-width="14"/>' for i,c in enumerate(RB))+E(0,334,34,20,W)+E(300,334,34,20,W)),
'jet':('Tên lửa',both(R(38,210,46,110,'#C9D3DC',22)+P('M38 232C38 200 84 200 84 232Z',PK)+P('M44 322H78L70 340H52Z','#6B7F8C')+P('M50 342C44 364 56 372 61 388C66 372 78 364 72 342Z','#F0862B')))}
BVB={'bfly':'-32 118 364 232','bflyh':'-32 118 364 232','tien':'-20 100 340 230','beew':'-12 158 324 94','angel':'-20 130 340 135','cape':'4 200 292 184','capebang':'4 200 292 184','nolon':'0 176 300 168','balo':'44 180 212 170','balloon':'196 24 146 262','rainbow':'-38 140 376 220','jet':'30 194 240 200'}
# --- whole sets
SETS={'princess':('Công chúa',dict(hair='xoan',hat='crown',dress='princess',shoes='thuytinh',hand='dua')),
'ice':('Nữ hoàng băng',dict(hair='bang',hat='tiara',dress='ice',back='capebang',shoes='thuytinh')),
'mermaid':('Nàng tiên cá',dict(hair='tienca',hat='saobien',dress='mermaid',neck='ngoctrai')),
'unicorn':('Kỳ lân',dict(skin='kylan',hair='cauvong',hat='kylan',dress='rainbow',shoes='cauvong')),
'fairy':('Tiên bướm',dict(hair='bui',hat='vonghoa',dress='buom',back='bfly',hand='dua',shoes='bale')),
'ballet':('Vũ công ba lê',dict(hair='bui',hat='tiara',dress='ballet',shoes='bale')),
'aodai':('Áo dài Tết',dict(hair='thang',hat='khan',dress='aodai',hand='hoa',shoes='bupbe')),
'idol':('Ca sĩ',dict(hair='chum',hat='tainghe',dress='idol',hand='micro',shoes='kimtuyen',paint='sao')),
'super':('Nữ siêu nhân',dict(hair='duoi',hat='sao0',dress='super',glass='mask',back='cape',shoes='cauvong')),
'bee':('Ong mật',dict(hair='bob',hat='antennae',dress='bee',back='beew',shoes='bupbe')),
'santa':('Cô bé Noel',dict(hair='bim',hat='santa',dress='santa',shoes='noel',hand='gau')),
'astro':('Phi hành gia',dict(hat='helmet',dress='astro',back='jet',shoes='thethao'))}
SETS['super'][1]['hat']='no'
def body():
    return P('M214 330C280 344 296 290 270 258',s=ORD,w=26)+P('M214 330C280 344 296 290 270 258',s=OR,w=18)+E(112,362,34,16,ORD)+E(188,362,34,16,ORD)+P('M150 190C206 190 226 262 226 304C226 346 194 362 150 362C106 362 74 346 74 304C74 262 94 190 150 190Z',OR)+P('M80 280L96 284M76 304L92 306M220 280L204 284M224 304L208 306',s=ORD,w=8)
BELLY=E(150,300,48,54,CREAM)
ARMS=P('M96 236C76 256 74 278 86 296',s=ARMC,w=30)+P('M204 236C224 256 226 278 214 296',s=ARMC,w=30)
_h=head
def headparts(eyes,mouth):
    m=_h(eyes,mouth,' ')
    i=m.index('<ellipse cx="104"') if eyes=='open' else m.index('<path d="M80 124')
    return m[:i],m[i:]
# layer order, back to front: (slot, catalogue, part index)
LAY=[('back',BACK,1),('hair',HAIR,1),('#body',),('skin',SKIN,5),('#belly',),('shoes',SHOE,1),('top',TOP,1),('pants',PANT,1),('skirt',SKIRT,1),('dress',DRESS,1),('#arms',),('top',TOP,2),('dress',DRESS,2),('neck',NECK,1),('#nbow',),('#head',),('skin',SKIN,4),('#face',),('paint',PAINT,1),('glass',GLASS,1),('hair',HAIR,2),('hat',HAT,1),('hand',HAND_,1)]
def full(o):
    sk=SKIN[o.get('skin','hong')];hb,fc=headparts('happy','smile');r_=''
    for l in LAY:
        k=l[0]
        r_+={'#body':lambda:tint(body(),*sk[1:4]),'#belly':lambda:BELLY,'#arms':lambda:tint(ARMS,*sk[1:4]),'#nbow':lambda:'' if o.get('dress') or o.get('top') or o.get('neck') else NBOW,'#head':lambda:tint(hb,*sk[1:4]),'#face':lambda:fc}[k]() if k[0]=='#' else (sk[l[2]] if k=='skin' else l[1][o[k]][l[2]] if o.get(k) else flower(226,48,1) if k=='hat' else '')
    return r_
def fit(vb,mw,mh):
    x,y,w,h=map(float,vb.split());k=min(mw/w,mh/h);return round(w*k),round(h*k)
def th(vb,b,mw,mh): w,h=fit(vb,mw,mh);return svg(w,h,vb,b)
def catalogue(T):
    hd=lambda k:tint(''.join(_h('open','smile',' ')),*SKIN[k][1:4])
    def skinic(k):
        a,f=headparts('open','smile');return tint(a,*SKIN[k][1:4])+SKIN[k][4]+f
    white=lambda:tint(headparts('open','smile')[0],*SKIN['tuyet'][1:4])+headparts('open','smile')[1]
    t=lambda s_,d,vb,ks=None,f=None:[(s_+'_'+k,d[k][0],T(vb(k) if callable(vb) else vb,(f(k) if f else ''.join(d[k][1:])))) for k in (ks or d)]
    return [('set','Bộ đồ',t('set',SETS,'-34 -46 368 446',None,lambda k:full(SETS[k][1]))),
     ('skin','Skin',t('skin',SKIN,'30 4 240 218',None,skinic)),
     ('hair','Tóc',t('hair',HAIR,'-14 -32 328 356',None,lambda k:HAIR[k][1]+white()+HAIR[k][2])),
     ('dress','Đầm',t('dress',DRESS,'38 186 224 186',DTAB)),
     ('top','Áo',t('top',TOP,'54 192 192 116')),
     ('skirt','Váy',t('skirt',SKIRT,'36 266 228 88')),
     ('pants','Quần',t('pants',PANT,lambda k:'66 210 168 152' if k=='yem' else '66 278 168 84')),
     ('shoes','Giày',t('shoes',SHOE,'68 312 164 84')),
     ('hat','Mũ và nơ',t('hat',HAT,'22 -62 256 156',HTAB)),
     ('face','Kính và má',t('glass',GLASS,lambda k:'106 122 88 64' if k=='clown' else '38 66 224 100')+t('paint',PAINT,'46 136 52 52')),
     ('acc','Phụ kiện',t('neck',NECK,'90 200 120 90')+t('hand',HAND_,lambda k:'164 126 128 190' if k=='o' else '182 196 110 160')),
     ('back','Cánh và lưng',t('back',BACK,lambda k:BVB[k]))]
SLOTS=['skin','hair','dress','top','skirt','pants','shoes','hat','glass','paint','neck','hand','back']
def wardrobe(name,w,h,cx,cy,cw,pad):
    ih,iw=(100,124) if pad else (60,80)
    T=lambda vb,b:th(vb,b,iw-(14 if pad else 6),ih-(16 if pad else 6))
    tabs=catalogue(T)
    H=lambda x:tint(x,'{{ fur }}','{{ dark }}','{{ arm }}')
    lay=lambda m:svg(cw,round(cw*1.3),'0 0 300 390',m,'position: absolute; left: 0; top: 0; overflow: visible')
    ho,fo=headparts('open','smile');hh,fh=headparts('happy','open')
    c=''
    for l in LAY:
        k=l[0]
        if k=='#body': c+=lay(H(body()))
        elif k=='#belly': c+=lay(BELLY)
        elif k=='#arms': c+=lay(H(ARMS))
        elif k=='#nbow': c+=sif('nbow',lay(NBOW))
        elif k=='#head': c+=lay(H(ho))
        elif k=='#face': c+=sif('calm',lay(fo))+sif('joy',lay(fh),'false')
        else: c+=''.join(sif(f'on_{k}_{q}',lay(v[l[2]]),'false') for q,v in l[1].items() if v[l[2]])
    if pad: mx,my,mw,mh=48,124,500,660;step,n=80,14
    else: mx,my,mw,mh=66,124,258,410;step,n=52,8
    bg=R(0,0,w,h,'#F4C6D6')+''.join(R(i*step,0,step//2,h,'#F7D3DF') for i in range(n))
    bg+=R(mx,my,mw,mh,'#D66C97',40)+R(mx+12,my+12,mw-24,mh-24,'#E3F1F6',30)+P(f'M{mx+30} {my+96}L{mx+96} {my+30}M{mx+30} {my+142}L{mx+142} {my+30}',s=W,w=10)+bow(mx+mw/2,my+4,.95 if pad else .7,PK,DP)
    top_=topbar((80,95,90,90),pad=32 if pad else 18,s=68 if pad else 52)
    top_=top_.replace('top: 58px','top: 32px' if pad else 'top: 54px')
    b=bgsvg(w,h,bg)+top_+f'<div style="position: absolute; left: {cx}px; top: {cy}px; width: {cw}px; height: {round(cw*1.3)}px; pointer-events: none">{c}</div>'
    dice=R(3,3,26,26,W,7,'stroke="#3B2314" stroke-width="2.4"')+''.join(E(x,y,2.7,2.7,DP) for x,y in[(10,10),(22,10),(16,16),(10,22),(22,22)])
    ds=80 if pad else 52
    b+=abs_(mx+mw-ds-(10 if pad else 8),my+mh-ds-(12 if pad else 8),btn(svg(round(ds*.66),round(ds*.66),'0 0 32 32',dice),'Thay đồ ngẫu nhiên',ds,YEL,'','button','onClick="{{ rnd }}"'))
    ti={'set':('0 0 32 32',I['star']),'skin':('30 4 240 218',tint(''.join(headparts('open','smile')),*SKIN['hong'][1:4])),'hair':('-14 -32 328 356',HAIR['bim'][1]+tint(headparts('open','smile')[0],*SKIN['tuyet'][1:4])+HAIR['bim'][2]),
     'dress':('38 186 224 186',''.join(DRESS['princess'][1:])),'top':('54 192 192 116',''.join(TOP['tim'][1:])),'skirt':('36 266 228 88',SKIRT['xeply'][1]),'pants':('66 278 168 84',PANT['jean'][1]),'shoes':('68 312 164 84',SHOE['bupbe'][1]),
     'hat':('88 -10 124 86',HAT['no'][1]),'face':('38 78 224 82',GLASS['heart'][1]),'acc':('186 208 100 144',HAND_['tui'][1]),'back':(BVB['bfly'],BACK['bfly'][1])}
    ts=60 if pad else 48
    tb=[btn(th(*ti[k],ts*.76,ts*.76),l,ts,'{{ tb_%s }}'%k,'','button','onClick="{{ tab_%s }}" aria-pressed="{{ is_%s }}"'%(k,k)) for k,l,_ in tabs]
    if pad: b+=f'<div role="group" aria-label="Ngăn tủ" style="position: absolute; left: 588px; top: 124px; width: 400px; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 14px 8px; justify-items: center">{"".join(tb)}</div>'
    else:
        for x,g in((10,tb[:6]),(332,tb[6:])): b+=f'<div role="group" aria-label="Ngăn tủ" style="position: absolute; left: {x}px; top: 134px; display: flex; flex-direction: column; gap: 18px">{"".join(g)}</div>'
    for k,l,it in tabs:
        g=''.join(drag(i,n_,ic_,'100%',ih,24 if pad else 18) for i,n_,ic_ in it)
        pos='left: 588px; width: 400px; top: 276px; gap: 13px 14px' if pad else 'left: 18px; right: 18px; top: 549px; gap: 7px 9px'
        b+=sif('is_'+k,f'<div style="position: absolute; {pos}; grid-template-columns: repeat({3 if pad else 4}, minmax(0, 1fr)); display: grid">{g}</div>','true' if k=='set' else 'false')
    J=lambda x:json.dumps(x,ensure_ascii=False)
    allon={s_:list(d) for s_,d in dict(skin=SKIN,hair=HAIR,dress=DRESS,top=TOP,skirt=SKIRT,pants=PANT,shoes=SHOE,hat=HAT,glass=GLASS,paint=PAINT,neck=NECK,hand=HAND_,back=BACK).items()}
    blank={s_:'' for s_ in SLOTS};blank.update(skin='hong',hat='flower')
    logic=f'''state = {{ d: null, tab: 'set', joy: false, ...{J(blank)} }};
BLANK = {J(blank)};
SETS = {J({k:v[1] for k,v in SETS.items()})};
FUR = {J({k:v[1:4] for k,v in SKIN.items()})};
TABS = {J({k:[i for i,_,_ in it] for k,_,it in tabs})};
ALL = {J(allon)};
hit(x, y) {{ return x > {mx-10} && x < {mx+mw+10} && y > {my-30} && y < {my+mh}; }}
onGrab() {{}}
miss() {{}}
smile(p) {{
  clearTimeout(this.t);
  this.setState({{ ...p, joy: true }});
  this.t = setTimeout(() => this.setState({{ joy: false }}), 1300);
}}
wearing(k, v) {{
  const s = this.state;
  if (k !== 'set') return s[k] === v;
  return Object.entries(this.SETS[v]).every(([q, x]) => s[q] === x);
}}
fits(k) {{
  if (k === 'dress') return {{ top: '', skirt: '', pants: '' }};
  if (k === 'skirt') return {{ dress: '', pants: '' }};
  if (k === 'pants') return {{ dress: '', skirt: '' }};
  if (k === 'top') return {{ dress: '' }};
  return {{}};
}}
use(id) {{
  const [k, v] = id.split('_'), on = this.wearing(k, v);
  if (k === 'skin') this.skin = v;
  const mine = {{ ...this.BLANK, skin: this.skin || 'hong' }};
  if (k === 'set') this.smile(on ? mine : {{ ...mine, ...this.SETS[v] }});
  else if (k === 'skin') this.smile({{ skin: v }});
  else if (on) this.smile({{ [k]: this.BLANK[k] }});
  else this.smile({{ ...this.fits(k), [k]: v }});
}}
random() {{
  const p = (t, chance) => {{
    if (Math.random() > (chance ?? 1)) return {{}};
    const ids = this.TABS[t], [k, v] = ids[Math.floor(Math.random() * ids.length)].split('_');
    return {{ [k]: v }};
  }};
  const outfit = Math.random() < 0.5 ? p('dress') : {{ ...p('top'), ...p(Math.random() < 0.6 ? 'skirt' : 'pants') }};
  this.smile({{ ...this.BLANK, ...p('skin'), ...p('hair', 0.9), ...outfit, ...p('shoes'), ...p('hat'), ...p('face', 0.4), ...p('acc', 0.6), ...p('back', 0.5) }});
}}'''+DRAGJS
    vals='''const s = this.state, f = this.FUR[s.skin];
const o = { fur: f[0], dark: f[1], arm: f[2], calm: !s.joy, joy: s.joy, nbow: !s.dress && !s.top && !s.neck, rnd: () => this.random() };
for (const k of Object.keys(this.TABS)) {
  o['is_' + k] = s.tab === k; o['tb_' + k] = s.tab === k ? '#FFD447' : '#FFF8E8'; o['tab_' + k] = () => this.setState({ tab: k });
  for (const id of this.TABS[k]) { const [q, v] = id.split('_'); this.item(o, id, this.wearing(q, v)); }
}
for (const k of Object.keys(this.ALL)) for (const v of this.ALL[k]) o['on_' + k + '_' + v] = s[k] === v;
this.common(o);
return o;'''
    page(name,'iPad: tủ đồ' if pad else 'Tủ đồ',w,h,b+nav('wear',pad,72 if pad else 54,F if pad else None),'#F4C6D6',logic,vals)
    return tabs
_t=wardrobe('Wardrobe',390,844,85,206,220,False)
wardrobe('WardrobePad',1112,834,114,250,368,True)
print({k:len(i) for k,_,i in _t})
