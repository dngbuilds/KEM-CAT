# ---------- đồ mùa hè và túi xách, thêm vào các bảng của wear.py
_bd=lambda x:CP+f'<g clip-path="url(#bd)">{x}</g>'
def frill(y,c,d,sag=12,amp=9):
    """Đường bèo lượn sóng theo vòng thân."""
    pts=[70+i*20 for i in range(9)];f=lambda x:y+sag*(1-((x-150)/80)**2)
    return P(f'M70 {f(70):.0f}'+''.join(f'Q{x-10} {f(x-10)+amp*2:.0f} {x} {f(x):.0f}' for x in pts[1:]),c,d,3)
def bikini(c,d,deco=lambda ps:'',tie=None):
    """Hai mảnh: áo ngắn có bèo và quần có bèo, thắt nơ."""
    t=P('M66 232C110 250 190 250 234 232V262C190 280 110 280 66 262Z',c)+deco([(96,254),(122,260),(178,260),(204,254)])+frill(262,c,d)
    b=P('M60 306C110 322 190 322 240 306V350H60Z',c)+deco([(100,330),(126,336),(150,338),(174,336),(200,330)])+frill(306,c,d)
    return (_bd(t+b),P('M112 240L104 212M188 240L196 212',s=c,w=8)+bow(150,256,.42,tie or d,d)+bow(92,318,.26,tie or d,d)+bow(208,318,.26,tie or d,d))
def swimsuit(c,d,x='',over='',b=None): return (shirt(c,x,140)+_bd(frill(318,b or c,d)),P('M112 240L104 212M188 240L196 212',s=d,w=9)+over)
seeds=lambda ps:''.join(E(x,y,3,5,INK) for x,y in ps)
_duck=(E(150,318,104,34,YEL)+P('M58 306C90 290 210 290 242 306',s='#FFE999',w=8)+P('M70 336C110 352 190 352 230 336',s=GOLD,w=5)
  +E(228,276,25,23,YEL)+P('M248 272L272 280L248 288Z','#F5832A')+E(234,270,4,5,INK)+E(235.5,268,1.4,1.8,W)+P('M58 318C44 306 38 296 40 286C56 288 70 298 76 310Z',YEL,GOLD,3))
DRESS.update({
'bikinihong':('Bikini hồng',*bikini(PK,DP,tie=W)),
'bikinibi':('Bikini chấm bi',*bikini('#3FB6D8','#2487A8',lambda ps:dots(ps,5,W),YEL)),
'bikinidua':('Bikini dưa hấu',*bikini('#F0616F','#4FA64F',seeds,'#7BC66B')),
'boicauvong':('Đồ bơi cầu vồng',*swimsuit(W,'#F47C8E',''.join(R(60,196+i*25,180,26,c) for i,c in enumerate(RB)),bow(150,240,.45,W,PK),LP)),
'phaovit':('Phao vịt',*swimsuit('#5CCBC0','#2F958B',dots([(108,236),(150,250),(192,236),(128,270),(172,270)],5,W),_duck)),
'hoabien':('Váy hoa biển',*gown('#FF9F6E','#FFC59A',W,''.join(blossom(x,y,.75,c) for (x,y),c in zip(SP,[W,PK,W,YEL,W,PK,W])),'#FFC59A',blossom(150,250,.9,W)))})
HAT['vanh']=('Mũ rộng vành',E(150,58,142,28,'#FBE3A8','stroke="#D9B25F" stroke-width="4"')+P('M88 54C90 -16 210 -16 212 54C180 68 120 68 88 54Z','#FCEBC0','#D9B25F',3)+P('M88 42C120 58 180 58 212 42',s='#FF7FA8',w=15)+blossom(206,44,1.3,'#FF9F6E')+blossom(232,54,.8,W))
SHOE['chanvit']=('Chân vịt',sh(P('M94 344C92 332 132 332 130 344L156 384C140 394 84 394 68 384Z','#2FB6C6','#1C8494',4)+P('M112 352V386M100 352L88 386M124 352L136 386',s='#1C8494',w=4)))
HAND_['traidua']=('Nước dừa',at(E(6,30,30,28,'#8A5A33')+E(6,12,24,10,'#FFF7E6','stroke="#6E4524" stroke-width="4"')+P('M10 12L26 -34L40 -38',s=PK,w=6)+P('M-20 4C-34 -30 20 -34 14 2Z','#FF9F6E')+P('M-3 3L-6 -24M-3 3L-20 -14M-3 3L10 -18',s=W,w=2.5)))
BACK['vansong']=('Ván lướt sóng',G('rotate(14 150 230)',E(150,196,60,178,'#FFD968','stroke="#E59A2C" stroke-width="5"')+P('M112 66C130 190 130 240 112 330M188 66C170 190 170 240 188 330',s='#FF7FA8',w=11)+blossom(150,46,1.5,W)))
SETS['bien']=('Đi biển',dict(hair='bui',hat='vanh',dress='bikinihong',glass='heart',shoes='sandal',hand='traidua'))
SETS['luotsong']=('Lướt sóng',dict(hair='duoi',hat='flower',dress='boicauvong',glass='sun',back='vansong'))

# --- túi xách, cùng một quai và một chỗ cầm
_qu=lambda c,h=-14:P(f'M-14 16C-14 {h} 26 {h} 26 16',s=c,w=6)
_eyes=lambda y:E(-5,y,3,4,INK)+E(17,y,3,4,INK)+E(6,y+7,4,3,DP)
BAGS={'timdo':('Túi trái tim',_qu(DP)+hrt(6,36,2.5,RED)+hrt(-8,28,.5,'#FF9C8E')),
'dautay':('Túi dâu tây',_qu(LEAF)+P('M6 66C-26 54 -34 24 -22 14C-10 6 0 12 6 14C12 12 22 6 34 14C46 24 38 54 6 66Z','#F0485A')+P('M-18 14L-8 22L0 12L6 22L12 12L20 22L30 14C18 4 -6 4 -18 14Z',LEAF)+''.join(E(x,y,2.4,3.6,'#FFF0B0') for x,y in[(-14,32),(2,34),(18,32),(-6,46),(12,46),(4,57)])),
'meo':('Túi mèo',_qu(VIO)+P('M-26 28L-24 2L-4 14ZM38 28L36 2L16 14Z',LIL)+R(-28,12,68,48,LIL,20)+_eyes(32)+P('M-22 40H-12M24 40H34',s=VIO,w=3)),
'tho':('Túi thỏ',_qu(PK)+E(-8,2,8,20,W,'stroke="#E5C6D3" stroke-width="3"')+E(20,2,8,20,W,'stroke="#E5C6D3" stroke-width="3"')+E(-8,2,3,12,LP)+E(20,2,3,12,LP)+E(6,38,34,25,W,'stroke="#E5C6D3" stroke-width="3"')+_eyes(34)+E(-16,42,5,3,LP)+E(28,42,5,3,LP)),
'gaunau':('Túi gấu',_qu('#8A5A33')+E(-18,14,11,11,'#B98352')+E(30,14,11,11,'#B98352')+E(6,38,33,26,'#C99463')+E(6,44,14,10,'#F3DFC0')+E(-7,33,3,4,INK)+E(19,33,3,4,INK)+E(6,40,4,3,INK)),
'saovang':('Túi ngôi sao',_qu(GOLD)+star(6,36,2.6,YEL,'#C98A00')+E(0,34,2.5,3.5,INK)+E(12,34,2.5,3.5,INK)+P('M2 41C4 44 8 44 10 41',s=INK,w=2.5)),
'duahau':('Túi dưa hấu',_qu('#4FA64F')+P('M-34 18H46C46 48 26 64 6 64C-14 64 -34 48 -34 18Z','#4FA64F')+P('M-27 18H39C39 42 22 56 6 56C-10 56 -27 42 -27 18Z','#F0616F')+seeds([(-12,28),(6,30),(24,28),(-2,42),(14,42)])),
'cauvong':('Túi cầu vồng',_qu('#B59BEA')+R(-28,14,68,48,W,14)+''.join(f'<path d="M{-20+i*5} 56A{26-i*5} {30-i*5} 0 0 1 {32-i*5} 56" stroke="{c}" stroke-width="5.4"/>' for i,c in enumerate(['#F47C8E','#F9B15C','#8FD6A0','#86BDEE']))+R(-28,14,68,48,'none',14,'stroke="#B59BEA" stroke-width="4"')),
'ngoctrai':('Túi ngọc trai',''.join(E(x,y,4.5,4.5,'#FFFDF6','stroke="#D8C9A8" stroke-width="1.6"') for x,y in[(-20,12),(-20,1),(-15,-9),(-6,-16),(6,-18),(18,-16),(27,-9),(32,1),(32,12)])+R(-28,16,68,44,'#FCD3E1',14)+P('M-28 30C-10 44 22 44 40 30',s=PK,w=4)+E(6,40,8,8,'#FFFDF6','stroke="#D8C9A8" stroke-width="2"')),
'coi':('Túi cói đi biển',_qu('#C98545')+P('M-32 16H44L36 62H-24Z','#EBCB8B','#C99F55',3)+P('M-29 30H41M-27 44H39M-14 16L-10 62M6 16V62M26 16L22 62',s='#C99F55',w=2.5)+blossom(6,36,1,'#FF9F6E')),
'donut':('Túi bánh vòng',_qu('#8A5A33')+E(6,36,30,28,'#E0A35C')+E(6,34,27,24,'#F78FB4')+E(6,35,9,8,W)+P('M-10 24L-6 21M8 18L13 19M24 28L25 33M-14 40L-10 43M12 50L17 48M-2 51L-6 49',s=YEL,w=3.5)+P('M22 44L20 48M-16 30L-14 34',s=SKY,w=3.5)),
'keo':('Túi viên kẹo',_qu(VIO)+P('M-20 38L-40 22V54ZM32 38L52 22V54Z','#F9B15C')+E(6,38,28,24,'#F9A9C9')+P('M-8 20C2 32 2 46 -8 58M10 14C20 30 20 46 10 62M26 24C30 34 30 44 26 52',s=W,w=5))}
for k,v in BAGS.items(): HAND_['tui'+k]=(v[0],at(v[1]))
def summer_drawers(T):
    ic=lambda s_,d,k,vb:(s_+'_'+k,d[k][0],T(vb,''.join(d[k][1:])))
    st=lambda k:('set_'+k,SETS[k][0],T('-34 -46 368 446',full(SETS[k][1])))
    dr=lambda k,vb='66 200 168 156':ic('dress',DRESS,k,vb)
    return [('summer','Mùa hè',[st('bien'),st('luotsong'),dr('bikinihong'),dr('bikinibi'),dr('bikinidua'),dr('boicauvong'),dr('phaovit','30 200 250 162'),dr('hoabien','38 186 224 186'),
      ic('hat',HAT,'vanh','2 -16 296 106'),ic('shoes',SHOE,'chanvit','60 326 180 72'),ic('hand',HAND_,'traidua','182 240 92 116'),ic('back',BACK,'vansong','20 0 260 460')]),
     ('bag','Túi xách',[ic('hand',HAND_,'tui'+k,'180 266 96 96') for k in BAGS])]
