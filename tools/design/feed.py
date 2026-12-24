# drag & drop kitchen, phone and iPad
_f=food
def food(n,s):
    d={'banhmi':P('M6 40C4 22 60 4 72 14C82 26 26 54 12 50C8 49 6 45 6 40Z','#E0A04A')+P('M12 42C24 38 58 24 70 17',s='#7DB35A',w=6)+P('M16 45C30 41 56 30 70 21',s='#E9514A',w=4)+P('M24 24L30 32M38 17L44 25M52 12L57 19',s='#B87428',w=3),
    'kem':P('M28 30H52L40 58Z','#D9A05B')+E(40,22,16,14,'#F59AB5')+E(40,10,10,8,'#FFF3D6')+E(40,3,4,4,COR)+P('M33 36L44 48M47 36L36 48',s='#B87A36',w=2),
    'ot':P('M20 14C40 8 66 22 70 50C52 48 24 42 16 26C14 20 16 16 20 14Z','#D9301E')+P('M20 16C14 14 10 10 10 4',s=LEAF,w=6)+P('M28 22C40 22 52 30 58 38',s='#F58A7C',w=4),
    'chanh':E(40,30,27,24,'#8CC63F')+E(40,30,22,19,'#EAF5C8')+''.join(G(f'rotate({a} 40 30)',P('M40 27L36 15H44Z','#A9D65C')) for a in range(0,360,60))}
    return svg(s,round(s*.75),'0 0 80 60',d[n]) if n in d else _f(n,s)
FOODS=[('fish','Cá'),('melon','Dưa hấu'),('pho','Phở'),('milk','Sữa'),('banhmi','Bánh mì'),('kem','Kem'),('ot','Ớt cay'),('chanh','Chanh chua')]
def tint(x,a,b_,c): return x.replace(OR,a).replace(ARMC,c).replace(ORD,b_)
def drag(id_,label,inner,w,h,rad=22):
    return f'<button type="button" aria-label="{label}" onPointerDown="{{{{ dn_{id_} }}}}" onPointerMove="{{{{ mv }}}}" onPointerUp="{{{{ up }}}}" onPointerCancel="{{{{ cancel }}}}" onClick="{{{{ kb_{id_} }}}}" style="position: relative; z-index: {{{{ z_{id_} }}}}; background: {{{{ bg_{id_} }}}}; box-shadow: {{{{ sh_{id_} }}}}; width: {w}; height: {h}px; box-sizing: border-box; border: 0; padding: 0; border-radius: {rad}px; display: flex; align-items: center; justify-content: center; touch-action: none; user-select: none; cursor: grab">{inner}</button>'
HAND='<svg aria-hidden="true" width="52" height="60" viewBox="0 0 52 60" fill="none" style="display: block">'+P('M17 32V9C17 2 27 2 27 9V26C40 25 47 28 46 38C45 50 40 57 29 57C18 57 13 50 6 39C3 33 9 29 13 33L17 37Z',W,INK,3.5)+'</svg>'
DRAGJS='''
componentWillUnmount() { clearTimeout(this.t); }
grab(id) {
  return (e) => {
    const el = e.currentTarget;
    this.k = (el.getBoundingClientRect().width / el.offsetWidth) || 1;
    this.g = { id, sx: e.clientX, sy: e.clientY, moved: false };
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    this.onGrab();
    this.setState({ d: { id } });
  };
}
move(e) {
  const g = this.g;
  if (!g) return;
  const x = (e.clientX - g.sx) / this.k, y = (e.clientY - g.sy) / this.k;
  if (Math.hypot(x, y) > 8) g.moved = true;
  e.currentTarget.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(1.25)';
}
drop(e) {
  const g = this.g;
  if (!g) return;
  this.g = null;
  e.currentTarget.style.transform = '';
  const r = e.currentTarget.closest('[data-stage]').getBoundingClientRect();
  const x = (e.clientX - r.left) / this.k, y = (e.clientY - r.top) / this.k;
  this.setState({ d: null });
  if (!g.moved || this.hit(x, y)) this.use(g.id); else this.miss();
}
item(o, id, on) {
  const d = this.state.d, me = d && d.id === id;
  o['z_' + id] = me ? 9 : 1;
  o['bg_' + id] = me ? 'transparent' : on ? '#FFD447' : '#FFF8E8';
  o['sh_' + id] = me ? 'none' : '0 4px 0 rgba(59,35,20,0.22)';
  o['dn_' + id] = this.grab(id);
  o['kb_' + id] = (e) => { if (e.detail === 0) this.use(id); };
}
common(o) {
  o.mv = (e) => this.move(e); o.up = (e) => this.drop(e);
  o.cancel = (e) => { this.g = null; e.currentTarget.style.transform = ''; this.setState({ d: null }); this.miss(); };
}'''
def feed(name,w,h,ty,cx,cy,cw,pad):
    k=cw/300;mx,my=cx+150*k,cy+190*k
    c=2*3.14159*20;ms=68 if pad else 56
    live=f'<div role="img" aria-label="No bụng" style="position: relative; width: {ms}px; height: {ms}px">'+svg(ms,ms,'0 0 48 48',E(24,24,24,24,CREAM)+'<circle cx="24" cy="24" r="20" stroke="#E4D6BC" stroke-width="5"/><circle cx="24" cy="24" r="20" stroke="{{ mcol }}" stroke-width="5" stroke-linecap="round" stroke-dasharray="{{ dash }}" transform="rotate(-90 24 24)"/>'+G('translate(13 13) scale(0.69)',I['food']))+'</div>'
    top=topbar((35,45,70,90),pad=32 if pad else 18,s=ms,live=live)
    if pad: top=top.replace('top: 58px','top: 32px')
    b=bgsvg(w,h,kitchen(w,h,ty+30))+top
    heart=lambda x,y,z:G(f'translate({x} {y}) scale({z})',I['heart'])
    flame=G('translate(150 196)',P('M-16 0C-60 20 -74 52 -58 84C-52 74 -46 70 -40 70C-44 88 -32 108 -8 116C-12 104 -6 96 2 92C8 108 26 104 40 82C54 58 36 20 16 0Z','#E5531E')+P('M-8 6C-34 28 -40 46 -28 62C-20 56 -14 58 -10 64C-8 78 2 84 8 86C6 72 20 66 24 50C26 32 18 18 8 6Z',YEL))
    snow=''.join(G(f'translate({x} {y})',P(f'M0 -{z}V{z}M-{z*.87:.0f} -{z/2:.0f}L{z*.87:.0f} {z/2:.0f}M-{z*.87:.0f} {z/2:.0f}L{z*.87:.0f} -{z/2:.0f}',s=W,w=5)) for x,y,z in[(10,60,16),(288,90,18),(24,240,12),(280,236,14)])
    faces={'idle':cat('up','smile','down'),'wait':cat('up','open','up'),
     'yum':cat('happy','smile','hold',front=heart(4,20,1.3)+heart(256,-4,1.6)+heart(270,200,1.1)),
     'hot':tint(cat('squint','open','up',front=flame),'#EE6A45','#B93A1E','#E2562F'),
     'cold':tint(cat('open','wide','hold',front=snow),'#8CC4E8','#4C8FC0','#78B4DC'),
     'sour':tint(cat('squint','o','ear'),'#D9CF4A','#A89A1C','#CBBF38')}
    for f,m in faces.items():
        b+=abs_(cx,cy,sif('f_'+f,svg(cw,round(cw*1.3),'0 0 300 390',m,'overflow: visible'),'true' if f=='idle' else 'false'),'pointer-events: none')
    plate=w/2
    b+=bgsvg(w,h,R(-10,ty,w+20,h,'#C9809A',18)+R(-10,ty,w+20,22,'#E3A2B8',11)+E(plate,ty+11,74*k,13*k,W)+E(plate,ty+9,52*k,8*k,'#DCE9EE')).replace('position: absolute;','position: absolute; pointer-events: none;')
    if pad:
        cards=''.join(drag('fd_'+i,l,food(i,78),'92px',104,28) for i,l in FOODS)
        tr=f'<div style="position: absolute; left: 116px; width: 840px; bottom: 60px; display: flex; justify-content: space-between">{cards}</div>'
        sx,sy=162,h-60-104-8
    else:
        cards=''.join(drag('fd_'+i,l,food(i,64),'100%',74) for i,l in FOODS)
        tr=f'<div style="position: absolute; left: 18px; right: 18px; top: {ty+36}px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px">{cards}</div>'
        sx,sy=60,ty+30
    ex,ey=mx-44*k,my+18*k
    hint=bgsvg(w,h,P(f'M{sx} {sy}C{sx-10} {sy-110} {ex-70} {ey+60} {ex} {ey}',s=INK,w=5,x='stroke-dasharray="1 14"')).replace('position: absolute;','position: absolute; pointer-events: none;')
    b+=tr+sif('hint',hint+f'<div class="hand" style="position: absolute; left: {sx+6}px; top: {sy+26}px; pointer-events: none">{HAND}</div>')
    ids="['"+"', '".join('fd_'+i for i,_ in FOODS)+"']"
    logic=f'''state = {{ d: null, full: 35, face: 'idle', hint: true }};
hit(x, y) {{ return Math.hypot(x - {mx:.0f}, y - {my:.0f}) < {105*k:.0f}; }}
onGrab() {{ clearTimeout(this.t); this.setState({{ face: 'wait', hint: false }}); }}
miss() {{ this.setState({{ face: 'idle' }}); }}
use(id) {{
  clearTimeout(this.t);
  const face = {{ fd_ot: 'hot', fd_kem: 'cold', fd_chanh: 'sour' }}[id] || 'yum';
  this.setState((s) => ({{ face, hint: false, full: Math.min(100, s.full + 12) }}));
  this.t = setTimeout(() => this.setState({{ face: 'idle' }}), 1800);
}}'''+DRAGJS
    vals=f'''const s = this.state, o = {{ hint: s.hint, mcol: s.full > 50 ? '#2E8B57' : '#D9731A', dash: (s.full * {c/100:.4f}).toFixed(1) + ' {c:.1f}' }};
for (const f of ['idle', 'wait', 'yum', 'hot', 'cold', 'sour']) o['f_' + f] = s.face === f;
for (const id of {ids}) this.item(o, id, false);
this.common(o);
return o;'''
    page(name,'iPad: bếp' if pad else 'Bếp: kéo thả đồ ăn',w,h,b+nav('food',pad,72 if pad else 54,F if pad else None),'#FDE6EC',logic,vals,
     f'\n.hand{{animation:drag 2.6s ease-in-out infinite}}@keyframes drag{{0%{{transform:none}}70%,100%{{transform:translate({ex-sx:.0f}px,{ey-sy-10:.0f}px)}}}}\n@media (prefers-reduced-motion: reduce){{.hand{{animation:none}}}}')
feed('Feed',390,844,530,56,196,278,False)
feed('FeedPad',1112,834,578,376,170,360,True)
