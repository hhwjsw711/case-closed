"""Still plates for the website, from the film's own office. Run through shots.py: shot names start with g.
gon / goff: the playable room, lamp on and off. ghero0 / ghero1: the opening. gterm, gphone, gtape: close-ups."""
S.render.resolution_x,S.render.resolution_y=1920,1080
from bpy_extras.object_utils import world_to_camera_view as wv
def still(p,t,lens,f,foc,ex): shot(2,p,p,t,t,lens,f,foc,ex=ex)
def gone(*names):
    for n in names:
        for o in [O[n]]+list(O[n].children_recursive): o.hide_render=True
def shift(n,x=None,y=None,dx=0,dy=0,rz=None,k=None):
    o=O[n]; o.location.x=(x if x is not None else o.location.x)+dx; o.location.y=(y if y is not None else o.location.y)+dy
    if rz is not None: o.rotation_euler[2]=R(rz)
    if k: o.scale=[v*k for v in o.scale]
def area(name,loc,tgt,en,col,sx,sy):
    d=bpy.data.lights.new(name,'AREA'); d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; d.energy=en; d.color=col; o=O.new(name,d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
BX,BZ,BW,BH=.53,1.80,2.66,1.20
def room(on):   # noqa
    # The board leaves the side wall and hangs beside the window, square to the camera; its papers are drawn by the browser.
    for o in O['BOARD'].children_recursive:
        if o.name[:2] in('B_','T_') or o.name.startswith(('pin_','loop','fr')): o.hide_render=True
    ck=O['cork']; ck.parent=None; ck.matrix_world=Matrix.Translation((BX,-.035,BZ))@Matrix.Rotation(math.pi/2,4,'X')
    for v in ck.data.vertices: v.co.x*=BW/2.3; v.co.y*=BH/1.28
    wood=O['sill'].data.materials[0]
    def bar(sx,sz,x,z):
        me=O['sill'].copy(); me.data=O['sill'].data.copy(); S.collection.objects.link(me); d=O['sill'].dimensions; me.location=(x,-.06,z)
        xs=[v.co.x for v in me.data.vertices]; ys=[v.co.y for v in me.data.vertices]; zs=[v.co.z for v in me.data.vertices]; r=lambda q:max(q)-min(q)
        for v in me.data.vertices: v.co=(v.co.x*sx/r(xs),v.co.y*.07/r(ys),v.co.z*sz/r(zs))
    for s in(-1,1): bar(BW+.15,.075,BX,BZ+s*(BH/2+.037)); bar(.075,BH,BX+s*(BW/2+.037),BZ)
    # slide the window wall left, close the gap behind the board
    for n in [o.name for o in O if o.name.split('.')[0] in('w1','w3','w4','jamb','sill','mull','trans','glass') and o.location.y>-.06+1e-4]: O[n].location.x-=1.82
    O['L_SKY'].location.x-=1.82; w=O['w2']; w.location.x=.9
    for v in w.data.vertices: v.co.x*=1.03+1.05
    gone('rail','rail2','skirt','G_hanging_picture_frame_01','G_hanging_picture_frame_01.001','art_map','art_team','CLOCK','G_drawer_cabinet','G_wooden_bookshelf_worn','CHAIR','BIN','G_vintage_suitcase','gaz','lmemo','G_round_spectacles','G_vintage_stapler','G_book_encyclopedia_set_01','blotter','wL','wR','wBack')
    for i in(1,2,3,4): gone(f'G_book_encyclopedia_set_01.00{i}')
    d=O['desktop']; d.location=(0,-1.02,T-.0225)
    for v in d.data.vertices: v.co.x*=2.4; v.co.y*=1.9
    shift('PC',-1.10,-.98,rz=9,k=1.12); shift('PHONE',-.42,-1.02,rz=-8,k=1.55)
    for n in('FOLDER',): shift(n,dx=.18,dy=.13,k=1); O[n].scale=(1.45,1.45,1); O[n].location=(.215-.0-(-.03)*1.45,-1.20+1.44*1.45,0)
    O['loose2'].location=(-.30,-1.47,T+.003); O['loose2'].rotation_euler[2]=R(12); O['loose2'].scale=(1.25,1.0,1)
    shift('G_cassette_player',.90,-1.13,k=1.8); O['LAMP'].location=(.42,.22,0); O['LAMP'].scale=(1,1,.94)
    for n in('L_LAMP','L_POOL'): O[n].location=Vector((.12+.42,-1.16+.22,T+.33))
    for n in('mug','tea','mughandle'): shift(n,dx=1.58,dy=.22)
    for i in('','.001','.002','.003'): shift('G_stationery_supplies'+i,dx=1.18,dy=-.02)
    shift('G_magnifying_glass_01',.55,-1.42)
    shot(2,(0,-6.4,2.08),(0,-6.4,2.08),(0,0,2.08),(0,0,2.08),36*6.4/4,11,(0,-.4,1.4),ex=.6); cam.data.shift_y=-(2.08-1.42)/4.0
    for n in('PC','PHONE','G_cassette_player','mug','tea','mughandle','L_LAMP','L_POOL','G_stationery_supplies','G_stationery_supplies.001','G_stationery_supplies.002','G_stationery_supplies.003','LAMP','FOLDER','loose2','G_magnifying_glass_01'): O[n].location.y+=.2
    lev(MOON=.32,SKY=1.1,KICK=.5,BOARD=0); air(0); seq('PC_scr',20)
    if on:
        lamp(1.25); glow('PC',.5); area('bl',(BX,-1.5,2.8),(BX,-.03,1.62),44,(1,.76,.52),1.7,.15); area('bf',(BX+.2,-2.4,1.3),(BX,-.03,1.6),7,(1,.74,.5),1.4,.6); area('dk',(.25,-2.0,2.6),(.2,-1.1,T),6,(1,.63,.34),1.2,.5)
    else: lamp(0); glow('PC',.9); lev(KICK=1); area('cool',(-1.6,-2.6,2.5),(BX,-.03,1.5),9,(.40,.58,.92),1.5,1)
    bpy.context.view_layer.update()
    def anc(n,*P): q=[wv(S,cam,Vector(a)) for a in P]; print('ANCHOR',n,[round(v,4) for v in(min(a.x for a in q),1-max(a.y for a in q),max(a.x for a in q),1-min(a.y for a in q))],flush=True)
    anc('cork',(BX-BW/2,-.036,BZ-BH/2),(BX+BW/2,-.036,BZ+BH/2))
    for n in('PC','PHONE','FOLDER','G_cassette_player','loose2'): anc(n,*[o.matrix_world@Vector(c) for o in [O[n]]+list(O[n].children_recursive) if o.type in('MESH','CURVE') and not o.hide_render and not o.name.startswith(('cut','cord')) for c in o.bound_box])
def sgon(): room(True)
def sgoff(): room(False)
def hero(on):
    lev(BOARD=0,KICK=.6 if not on else .5); air(.03); lamp(on*2.2); glow('PC',0 if not on else 1.2); seq('PC_scr',60); still((.66,-3.35,1.30),(.50,-.3,1.27),27,2.8,(-.1,-1.4,.95),1.05 if not on else .45)
def sghero0(): hero(0)
def sghero1(): hero(1)
def sgterm():
    lev(BOARD=0,MOON=.5); lamp(0); air(0); glow('PC',0); gone('LAMP','mug','tea','mughandle'); m=O['PC'].matrix_world; p=lambda *v:tuple(m@Vector(v)); w=SC()
    light_spot('k',p(.75,-1.1,.55),p(.1,-.1,.25),20,WARM,50,.12); light_spot('g',p(-.9,-.7,.5),p(-.1,-.1,.25),9,COLD,50,.15); still(p(0,-.76,.285),p(0,-.1,.285),40,4,w,.35)
def sgphone(): lev(BOARD=0); air(.03); glow('PC',0); gone('G_cassette_player','G_vintage_stapler','loose2','lmemo'); phk(); still((.62,-1.86,.98),(.74,-1.10,.86),38,2.2,(.58,-1.20,.86),.45)
def sgtape():
    lev(BOARD=0,MOON=.1,SKY=.5); glow('PC',0); gone('loose2','lmemo','G_round_spectacles','G_vintage_stapler','PHONE'); lamp(.2); light_spot('k',(.35,-1.95,1.45),(.72,-1.48,T+.03),30,WARM,44,.08); light_spot('r',(1.5,-.8,1.25),(.70,-1.45,T),16,COLD,40,.1); still((.80,-1.98,1.09),(.87,-1.44,T+.03),40,2.8,(.70,-1.52,T+.05),.75)
def sgfile(): # the open file, lit low enough to read
    lev(BOARD=0,MOON=.12,SKY=.4,KICK=.3); glow('PC',0); lamp(.42); cover(1); gone('mug','tea','mughandle','G_round_spectacles','G_magnifying_glass_01','loose2','lmemo'); light_spot('fk',(.55,-1.75,1.5),(FX+.02,FY,T),7,WARM,30,.05); still((-.24,-2.02,1.17),(-.21,-1.46,.77),34,3.2,(.03,-1.44,.785),-.25)
