"""Cameras, light cues and movement for every shot.  blender -b film/office.blend -P film/shots.py -- <shot> <out> [f0 f1 | frame,frame] [scale%] [samples]"""
import bpy, sys, math, os, random
from mathutils import Vector, Matrix
R=math.radians; O=bpy.data.objects; S=bpy.context.scene; cam=O['CAM']; T=.76; L=lambda n:O[n].data
a=sys.argv[sys.argv.index('--')+1:]; SH,OUT=a[0],a[1]; FR=a[2] if len(a)>2 else 'all'; PC=int(a[3]) if len(a)>3 else 100; SPP=int(a[4]) if len(a)>4 else 48
def ez(o,path,keys,interp='BEZIER',idx=-1):
    """Keyframe a property; keys = [(frame,value)...]"""
    for f,v in keys:
        t=o; p=path
        if '.' in path and '[' not in path: h,p=path.rsplit('.',1); t=o.path_resolve(h)
        if idx>=0: q=getattr(t,p); q[idx]=v
        else: setattr(t,p,v)
        t.keyframe_insert(p,frame=f,index=idx) if idx>=0 else t.keyframe_insert(p,frame=f)
    idb=t.id_data if hasattr(t,'id_data') else t; ac=idb.animation_data.action
    for l in ac.layers:
        for st in l.strips:
            for cb in st.channelbags:
                for fc in cb.fcurves:
                    if fc.data_path.endswith(p) and (idx<0 or fc.array_index==idx):
                        for k in fc.keyframe_points: k.interpolation=interp
def shot(n,p0,p1,t0,t1,lens,f,foc,ex=.4,ease=False,roll=0):
    """Dolly from p0 to p1 looking from t0 to t1. foc: point, or list of (frame,point) for a rack."""
    S.frame_start,S.frame_end=1,n; cam.data.lens=lens; cam.data.dof.aperture_fstop=f; S.view_settings.exposure=ex; cam.rotation_mode='QUATERNION'; pq=None
    fk=foc if isinstance(foc,list) else [(1,foc),(n,foc)]
    for i in range(1,n+1):
        u=(i-1)/(n-1)
        if ease: u=u*u*(3-2*u)
        p=Vector(p0).lerp(Vector(p1),u); q=Vector(t0).lerp(Vector(t1),u); cam.location=p; r=(q-p).to_track_quat('-Z','Y')
        if roll: r=r@Matrix.Rotation(R(roll),4,'Z').to_quaternion()
        if pq and pq.dot(r)<0: r.negate()
        pq=r.copy(); cam.rotation_quaternion=r
        for (fa,va),(fb,vb) in zip(fk,fk[1:]):
            if fa<=i<=fb: w=(i-fa)/max(1,fb-fa); w=w*w*(3-2*w); fp=Vector(va).lerp(Vector(vb),w)
        d=(fp-p).dot(r@Vector((0,0,-1))); cam.data.dof.focus_distance=d
        cam.keyframe_insert('location',frame=i); cam.keyframe_insert('rotation_quaternion',frame=i); cam.data.dof.keyframe_insert('focus_distance',frame=i)
E0={n:L(n).energy for n in ('L_LAMP','L_POOL','L_MOON','L_SKY','L_BOARD','L_KICK')}
bulb=bpy.data.materials['bulb'].node_tree.nodes['EMIT'].inputs[1]
def lamp(k=1,cue=None):
    for n in ('L_LAMP','L_POOL'): L(n).energy=E0[n]*k
    bulb.default_value=30*k
    if cue:
        for f,v in cue:
            for n in ('L_LAMP','L_POOL'): L(n).energy=E0[n]*v; L(n).keyframe_insert('energy',frame=f)
            bulb.default_value=30*v; bulb.keyframe_insert('default_value',frame=f)
def lev(**k):
    for n,v in k.items(): L('L_'+n).energy=E0['L_'+n]*v
def air(d): bpy.data.materials['air'].node_tree.nodes['VOL'].inputs['Density'].default_value=d; O['AIR'].hide_render=d==0
def seq(m,off,n=None):
    u=bpy.data.materials[m].node_tree.nodes['IMG'].image_user; u.frame_offset=off
def glow(pc,v): bpy.data.materials[pc+'_scr'].node_tree.nodes['GLOW'].outputs[0].default_value=v
def glowk(pc,ks):
    o=bpy.data.materials[pc+'_scr'].node_tree.nodes['GLOW'].outputs[0]
    for f,v in ks: o.default_value=v; o.keyframe_insert('default_value',frame=f)
BM=O['BOARD'].matrix_world.copy(); b=lambda x,y,z=0:tuple(BM@Vector((x,y,z)))
def bshot(n,p0,p1,t0,t1,*k,**kw): shot(n,b(*p0),b(*p1),b(*t0),b(*t1),*k,**kw)
def cover(t):
    kb=O['COVER'].data.shape_keys.key_blocks; x=t*16
    for i in range(1,17): kb[f'o{i}'].value=max(0,1-abs(x-i))
    for i in range(1,17): kb[f'o{i}'].keyframe_insert('value')
def clock(h,m,s=None):
    O['MINUTE'].rotation_euler[2]=-2*math.pi*m/60; O['HOUR'].rotation_euler[2]=-2*math.pi*(h+m/60)/12
    if s is not None: O['SECOND'].rotation_euler[2]=-2*math.pi*s/60
clock(1,38,12); air(0); CK=O['CLOCK'].matrix_world.copy(); c=lambda x,y,z=0:tuple(CK@Vector((x,y,z)))
def only_dust(on): 
    for o in O['DUST'].children: o.hide_render=not on
def light_spot(name,loc,tgt,en,col,ang=40,size=.05):
    d=bpy.data.lights.new(name,'SPOT'); d.energy=en; d.color=col; d.spot_size=R(ang); d.spot_blend=.8; d.shadow_soft_size=size; o=O.new(name,d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
WARM=(1,.62,.32); COLD=(.40,.58,.92); FX,FY=-.03,-1.44; FL=(FX,FY,T+.02)
def s01():
    lamp(0); lev(BOARD=0,KICK=.6); air(.03); glow('PC',0); shot(144,(.34,-4.35,1.42),(.26,-3.75,1.36),(-.12,-.3,1.38),(-.12,-.3,1.34),27,2.8,(-.1,-1.3,1.0),ex=1.0)
def s02():
    lamp(0); lev(BOARD=0); glow('PC',0); shot(72,(-1.0,-.62,1.72),(-.94,-.60,1.71),(-1.18,.02,1.70),(-1.12,.02,1.69),62,1.6,[(1,(-1.18,.02,1.7)),(18,(-1.18,.02,1.7)),(46,(-2.2,9,1.7)),(72,(-2.2,9,1.7))],ex=.75); O['beacon'].hide_render=False
    e=bpy.data.materials['beacon'].node_tree.nodes['EMIT'].inputs[1]
    for f,v in ((1,60),(52,60),(53,20),(54,48),(56,6),(58,0),(72,0)): e.default_value=v; e.keyframe_insert('default_value',frame=f)
def s03():
    lamp(0); lev(BOARD=0,KICK=0,SKY=.4); light_spot('k',(1.15,-1.7,2.35),c(0,0),22,COLD,30); shot(72,c(-.20,-.10,.30),c(-.15,-.085,.29),c(.012,-.004,0),c(.016,0,0),60,2.0,c(.0,.03,.01),ex=.6)
    for i in range(1,73): clock(1,39+i/1440,30+math.floor(i/24*1.0)); O['SECOND'].keyframe_insert('rotation_euler',frame=i)
    O['SECOND'].rotation_euler[2]; 
def s04():
    lamp(1,[(1,0),(20,0),(21,.55),(22,.05),(24,.7),(26,.9),(34,1),(144,1)]); lev(BOARD=.0,KICK=.5); air(.05); glow('PC',0); shot(144,(.42,-3.35,1.45),(.14,-2.38,1.26),(-.02,-1.2,.98),(-.02,-1.3,.90),35,2.0,(-.03,-1.4,.8),ex=.35,ease=True)
def s05():
    lev(BOARD=0); glow('PC',0); shot(72,(-.30,-1.90,.93),(-.21,-1.86,.92),(-.06,-1.44,.77),(-.02,-1.43,.77),50,2.8,(-.10,-1.42,.785),ex=-.1)
def s06():
    lev(BOARD=0); glow('PC',0); shot(90,(-.05,-1.86,1.18),(-.02,-1.80,1.20),(-.09,-1.43,.77),(-.05,-1.43,.77),35,3.2,(.0,-1.44,.79),ex=-.1)
    for n in ('mug','tea','mughandle'): O[n].hide_render=True
    for i in range(1,91):
        u=min(1,max(0,(i-8)/62)); u=u*u*(3-2*u); S.frame_set(i); cover(u)
def s07():
    lev(BOARD=0); glow('PC',0); O['gaz'].hide_render=False; g=(-.30,-1.63,T+.01); shot(72,(-.45,-1.89,.95),(-.40,-1.88,.945),(-.355,-1.60,.765),(-.32,-1.595,.765),58,1.6,[(1,(-.36,-1.38,.85)),(12,(-.36,-1.38,.85)),(36,(-.30,-1.585,.765)),(72,(-.30,-1.585,.765))],ex=.35)
def s08():
    lev(BOARD=1,SKY=.5); air(.03); bshot(90,(-1.05,-.10,1.25),(-.55,-.06,1.18),(-.40,.04,0),(-.05,.03,0),32,2.0,b(-.2,.05,0),ex=1.0)
def s09():
    lev(BOARD=1); p=O['pin_chit']; q=O['T_watch_chit']; z=p.location.z
    for f,v in ((1,.09),(9,.075),(13,0),(72,0)): p.location.z=z+v; p.keyframe_insert('location',index=2,frame=f)
    P=p.location; x,y=P.x,P.y; q.hide_render=False; bshot(72,(x-.16,y-.10,.17),(x-.13,y-.09,.165),(x-.012,y-.004,.01),(x-.006,y,.01),75,2.4,b(x,y,.018),ex=1.15)
    cu=q.data; base=[pt.co.copy() for pt in cu.splines[0].points]
    for i in range(1,73):
        s=.03*math.exp(-max(0,i-13)/7)*(math.cos((i-13)*.9) if i>13 else 1)
        for k,pt in enumerate(cu.splines[0].points): w=k/24; pt.co=base[k]+Vector((0,-s*4*w*(1-w),s*.5*4*w*(1-w),0)); pt.keyframe_insert('co',frame=i)
def s10():
    lev(BOARD=1); bshot(72,(-.74,-.46,.47),(-.44,-.44,.43),(-.70,-.235,0),(-.34,-.23,0),32,1.2,[(1,b(-.80,-.24,0)),(22,b(-.80,-.24,0)),(46,b(-.22,-.22,0)),(72,b(-.22,-.22,0))],ex=1.15)
def ring(f0=1,f1=999,k=1):
    h=O['HANDSET']; r0=h.rotation_euler.copy(); z0=h.location.z
    for i in range(1,S.frame_end+1):
        on=1 if (f0<=i<=f1 and ((i-f0)%48<10 or 15<=(i-f0)%48<25)) else 0; h.rotation_euler=(r0.x+R(.5)*on*math.sin(i*2.6),r0.y+R(.8)*on*math.sin(i*2.9),r0.z); h.location.z=z0+.0011*on*abs(math.sin(i*2.7)); h.keyframe_insert('rotation_euler',frame=i); h.keyframe_insert('location',frame=i)
def phk(): light_spot('pk',(.12,-1.75,1.32),(.58,-1.15,.85),7,WARM,40,.09); light_spot('pr',(1.15,-.45,1.35),(.6,-1.1,.88),14,COLD,40,.1)
def s11():
    lev(BOARD=0); air(.03); glow('PC',0); shot(90,(.40,-1.74,.93),(.46,-1.60,.915),(.58,-1.13,.85),(.59,-1.13,.855),45,2.0,(.58,-1.20,.86),ex=.1); phk(); ring(5)
SC=lambda x=0,z=0: tuple(O['PC'].matrix_world@Vector((x,-.10,.285+z)))
def s12():
    lev(BOARD=0); lamp(.35); air(.02); m=O['PC'].matrix_world; p=lambda *v:tuple(m@Vector(v)); shot(84,p(.20,-1.02,.40),p(.07,-.70,.32),p(.02,-.1,.25),p(0,-.1,.285),40,2.4,SC(),ex=.1,ease=True)
    glowk('PC',[(1,0),(7,0),(8,2.6),(9,.3),(11,3),(12,1.2),(16,2.2),(84,2.2)]); seq('PC_scr',20)
def s12b():
    lev(BOARD=0); lamp(.35); air(0); m=O['PC'].matrix_world; p=lambda *v:tuple(m@Vector(v)); use('PC','scr_web'); seq('PC_scr',30); shot(60,p(-.10,-.62,.30),p(-.05,-.55,.295),p(-.02,-.1,.285),p(0,-.1,.285),40,2.4,SC(),ex=.1); glowk('PC',[(1,.2),(2,2.4),(3,.6),(5,1.5),(60,1.4)])
def s13():
    lev(BOARD=0,KICK=0); lamp(.12); air(.02); e=O['PC2']; e.location=(-.10,-1.10,T); e.rotation_euler=(0,0,R(-12)); O['PC'].location=(-.62,-1.12,T)
    for n in ('FOLDER','mug','tea','mughandle','LAMP','gaz','blotter','round_spectacles'): 
        for o in [O.get(n) or O.get('G_'+n)]+list((O.get(n) or O.get('G_'+n)).children_recursive): o.hide_render=True
    for g in [o for o in O if o.name.startswith(('G_stationery','G_magnifying'))]:
        for o in g.children_recursive: o.hide_render=True
    use('PC','scr_left'); glow('PC',1.5); glow('PC2',1.5); shot(108,(-.62,-2.06,1.17),(-.18,-2.06,1.17),(-.44,-1.15,1.03),(-.30,-1.15,1.03),36,2.8,(-.36,-1.24,1.04),ex=.1)
def use(pc,d):
    n=bpy.data.materials[pc+'_scr'].node_tree.nodes['IMG']; i=bpy.data.images.load(bpy.path.abspath(f'//tex/{d}/0001.jpg')); i.source='SEQUENCE'; n.image=i; n.image_user.frame_duration=len(os.listdir(bpy.path.abspath(f'//tex/{d}'))); n.image_user.use_auto_refresh=True; n.image_user.frame_start=1
def s14():
    lev(BOARD=0); glow('PC',0); O['TRANSCRIPT'].hide_render=False
    for n in ('loose2','lmemo'): O[n].hide_render=True
    seq('transcript',20); lamp(.10); light_spot('k',(.95,-1.95,1.45),(.56,-1.48,T),22,WARM,46); shot(126,(.44,-1.80,1.02),(.45,-1.74,.985),(.565,-1.46,.775),(.52,-1.455,.775),31,2.4,[(1,(.68,-1.47,.81)),(24,(.68,-1.47,.81)),(50,(.44,-1.47,.767)),(126,(.44,-1.47,.767))],ex=.1)
def s15():
    lev(BOARD=0); glow('PC',0)
    for o in O['FOLDER'].children_recursive: o.hide_render=True
    O['TILL'].hide_render=False; shot(72,(FX-.05,FY-.30,1.08),(FX+.0,FY-.28,1.06),(FX,FY-.005,T),(FX+.005,FY-.005,T),44,2.8,(FX,FY,T+.01),ex=-.2)
def s16a(): # watch
    lev(BOARD=1); bshot(18,(-.72,-.36,.22),(-.73,-.35,.205),(-.80,-.25,0),(-.80,-.25,0),55,2.0,b(-.80,-.25,0),ex=1.15)
def s16b(): # map
    lev(BOARD=1); bshot(18,(.62,.10,.26),(.65,.11,.25),(.78,.22,0),(.78,.22,0),50,2.0,b(.78,.22,0),ex=1.15)
def s16c(): # telephone dial
    lev(BOARD=0); air(.02); glow('PC',0); shot(18,(.50,-1.46,.93),(.51,-1.44,.925),(.585,-1.17,.84),(.585,-1.17,.84),60,2.0,(.585,-1.19,.84),ex=.1); phk(); ring(1)
def s16d(): # portraits
    lev(BOARD=1); bshot(18,(-.12,-.05,.30),(-.08,-.05,.29),(.10,.07,0),(.13,.07,0),50,1.8,b(.12,.07,0),ex=1.15)
def s16e(): # terminal characters
    lev(BOARD=0); lamp(.2); m=O['PC'].matrix_world; p=lambda *v:tuple(m@Vector(v)); seq('PC_scr',100); glow('PC',2.2); shot(18,p(-.16,-.30,.31),p(-.15,-.285,.31),p(-.07,-.1,.30),p(-.07,-.1,.30),50,1.8,p(-.07,-.1,.30),ex=.1)
def s16f(): # note
    lev(BOARD=1); bshot(18,(1.05,-.30,.22),(1.04,-.29,.205),(1.0,-.18,0),(1.0,-.18,0),60,2.0,b(1.0,-.175,0),ex=1.15)
def s16g(): lev(BOARD=1); bshot(9,(-.33,-.30,.16),(-.325,-.295,.155),(-.22,-.215,0),(-.22,-.215,0),60,2.2,b(-.22,-.21,0),ex=1.15)
def s16h(): lev(BOARD=1); bshot(9,(.22,.24,.2),(.225,.245,.195),(.25,.35,0),(.25,.35,0),55,2.0,b(.25,.35,0),ex=1.15)
def s16i(): lev(BOARD=1); bshot(9,(.24,-.55,.2),(.245,-.545,.195),(.30,-.42,0),(.30,-.42,0),55,2.0,b(.30,-.42,0),ex=1.15)
def s16j(): lev(BOARD=1); bshot(9,(-.40,.20,.2),(-.395,.205,.195),(-.34,.29,0),(-.34,.29,0),60,2.0,b(-.34,.29,0),ex=1.15)
def s17():
    lamp(0); lev(BOARD=0,KICK=0,SKY=.5); light_spot('k',(1.05,-1.6,2.45),c(0,0),20,WARM,30); shot(72,c(-.10,-.09,.34),c(-.04,-.04,.24),c(0,0,0),c(.0,.005,0),55,2.4,c(0,.03,.01),ex=.5,ease=True)
    for i in range(1,73):
        if i<=24: m=119+min(1,i/20); 
        else: u=(i-24)/44; u=min(1,u); u=u*u*(3-2*u); m=120-60*u
        clock(0,m,(i/24*1 if i<=24 else -m*1.0)); [O[n].keyframe_insert('rotation_euler',frame=i) for n in ('HOUR','MINUTE','SECOND')]
def s18():
    lev(BOARD=.6,KICK=.6); air(.03); glow('PC',1.6); seq('PC_scr',60); fl=L('L_FLASH')
    lamp(1.6,[(1,1),(20,1),(21,.3),(23,.9),(40,1),(41,.1),(43,.8),(46,.25),(48,.7),(56,.6),(58,0),(65,0)])
    for f,v in ((1,0),(2,3600),(4,600),(5,2800),(11,150),(20,0),(38,0),(39,4200),(41,900),(42,3400),(52,100),(60,0)): fl.energy=v; fl.keyframe_insert('energy',frame=f)
    shot(65,(.55,-4.2,1.5),(.44,-3.9,1.45),(.22,-.5,1.22),(.22,-.5,1.20),26,2.8,(0,-1.5,1.0),ex=.35); ring(1)
def s20():
    lev(BOARD=0,MOON=.5); air(0); glow('PC',0); m=bpy.data.materials['cover']; t=m.node_tree; I=t.nodes['IMG']; I.image=bpy.data.images.load(bpy.path.abspath('//tex/coverblank.jpg'))
    for o in O['FOLDER'].children_recursive: 
        if o.name!='COVER' and not o.name.startswith('f'): o.hide_render=True
    for n in ('G_round_spectacles','G_magnifying_glass_01','loose2','mug','tea','mughandle'):
        for o in [O[n]]+list(O[n].children_recursive): o.hide_render=True
    bs=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED'); N=t.nodes.new; K=t.links.new; uv=N('ShaderNodeTexCoord').outputs['UV']; prev=bs.inputs['Base Color'].links[0].from_socket
    def layer(img,cx,cy,w,h,col,prev,wipe=None):
        mp=N('ShaderNodeMapping'); mp.vector_type='TEXTURE'; mp.inputs['Location'].default_value=(cx-w/2,cy-h/2,0); mp.inputs['Scale'].default_value=(w,h,1); K(uv,mp.inputs[0]); im=N('ShaderNodeTexImage'); im.image=bpy.data.images.load(bpy.path.abspath('//tex/'+img)); im.extension='CLIP'; K(mp.outputs[0],im.inputs[0]); al=im.outputs['Alpha']
        k=N('ShaderNodeMath'); k.operation='MULTIPLY'; K(al,k.inputs[0]); k.inputs[1].default_value=.93; al=k.outputs[0]
        if wipe:
            s=N('ShaderNodeSeparateXYZ'); K(mp.outputs[0],s.inputs[0]); lt=N('ShaderNodeMath'); lt.operation='LESS_THAN'; K(s.outputs[0],lt.inputs[0]); 
            for f,v in wipe: lt.inputs[1].default_value=v; lt.inputs[1].keyframe_insert('default_value',frame=f)
            q=N('ShaderNodeMath'); q.operation='MULTIPLY'; K(al,q.inputs[0]); K(lt.outputs[0],q.inputs[1]); al=q.outputs[0]
        x=N('ShaderNodeMix'); x.data_type='RGBA'; K(al,x.inputs[0]); K(prev,x.inputs[6]); x.inputs[7].default_value=(*col,1); return x.outputs[2],al
    AR=.36/.252; w=.62; h=w*AR*520/1500; prev,al=layer('stamp.png',.5,.60,w,h,(.22,.006,.006),prev)
    n1=len(TAG); prev,_=layer('tag.png',.5,.27,.74,.74*AR*90/1500,(.035,.028,.022),prev,[(62+int(i*2.2),(i+1)/n1) for i in range(-1,n1)])
    prev,_=layer('url.png',.5,.188,.74,.74*AR*70/1500,(.05,.09,.26),prev,[(150,0),(151,1)]) ; K(prev,bs.inputs['Base Color'])
    mr=N('ShaderNodeMapRange'); mr.inputs[3].default_value=.8; mr.inputs[4].default_value=.66; K(al,mr.inputs[0]); K(mr.outputs[0],bs.inputs['Roughness'])
    st=O['STAMP']; cx,cy=FX,FY+.10*.252; z=T+.0185; st.rotation_euler=(0,0,0); st.scale=(.36*.62/.232*1.03,)*3
    for f,p,r in ((1,0,0),(13,0,0),(20,.02,6),(30,.20,16),(40,.55,20)): st.location=(cx+p*.55,cy-p*.2,z+p); st.rotation_euler=(R(r*.5),R(r),0); st.keyframe_insert('location',frame=f); st.keyframe_insert('rotation_euler',frame=f)
    lamp(1,[(1,1),(200,1),(232,0),(235,0)]); L('L_SKY').energy=E0['L_SKY']*.5
    shot(235,(FX,FY-.20,1.235),(FX,FY-.17,1.185),(FX,FY+.0,T),(FX,FY+.0,T),40,4,(FX,FY,T+.016),ex=-.35)
TAG='One of them is lying about the time.'
if SH[0]=='g': exec(open('film/plates.py').read())   # stills for the website
KEY=os.environ.get('KEYS'); ring=(lambda *a,**k:None) if KEY else ring; globals()['s'+SH](); 
if KEY and SH=='18':
    for n in ('L_FLASH','L_LAMP','L_POOL'): L(n).animation_data_clear()
    L('L_FLASH').energy=350; lamp(1.6)
if SH[:2] in('01','04','18'): S.cycles.volume_step_rate=2 if hasattr(S.cycles,'volume_step_rate') else 1
only_dust(SH in('01','04','05','06','07','11','12','14','18'))
if SH!='13' and 'PC2' in O:
    for o in O['PC2'].children_recursive: o.hide_render=True
if SH!='20':
    for o in O['STAMP'].children_recursive: o.hide_render=True
S.render.resolution_percentage=PC; S.cycles.samples=SPP; S.cycles.seed=0; S.cycles.use_animated_seed=True
S.render.use_persistent_data=True; S.render.use_motion_blur=False; S.render.use_simplify=True; S.cycles.texture_limit_render='2048'
if SH in ('12','12b','13','14','15','16e','18'): S.render.use_simplify=False; S.render.use_persistent_data=False   # film playing on screens and paper
for o in [o for o in O if o.hide_render and o.name!='AIR' and not o.name.startswith('cut')]: O.remove(o)          # nothing hidden is loaded
bpy.ops.outliner.orphans_purge(do_recursive=True)
p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices()
for d in p.devices: d.use=d.type=='METAL'
F=range(S.frame_start,S.frame_end+1)
if FR!='all': F=[int(x) for x in FR.split(',') if x] if ',' in FR or '-' not in FR else range(int(FR.split('-')[0]),min(S.frame_end,int(FR.split('-')[1]))+1)
S.render.image_settings.file_format='JPEG'; S.render.image_settings.quality=95; os.makedirs(OUT,exist_ok=True); import time
if SH[0]=='g' and os.environ.get('TILES'):   # large stills in overlapping tiles, to stay inside 8 GB
    NX,NY=map(int,os.environ['TILES'].split('x')); S.render.use_border=S.render.use_crop_to_border=True; S.render.image_settings.quality=98; S.frame_set(1); W_=S.render.resolution_x*PC//100; H_=S.render.resolution_y*PC//100; ov=24
    for j in range(NY):
        for i in range(NX):
            x0,x1=max(0,W_*i//NX-ov),min(W_,W_*(i+1)//NX+ov); y0,y1=max(0,H_*j//NY-ov),min(H_,H_*(j+1)//NY+ov); fp=f'{OUT}/{SH}_{x0}_{y0}_{x1}_{y1}.png'
            if os.path.exists(fp): continue
            S.render.image_settings.file_format='PNG'; S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=x0/W_,x1/W_,y0/H_,y1/H_; S.render.filepath=os.path.abspath(fp); t=time.time(); bpy.ops.render.render(write_still=True); print('FRAME',SH,fp.split('/')[-1],round(time.time()-t,1),flush=True)
    F=[]
for f in F:
    fp=f'{OUT}/{SH}_{f:04d}.jpg'
    if os.path.exists(fp) and FR=='all': continue
    t=time.time(); S.frame_set(f); S.render.filepath=os.path.abspath(fp); bpy.ops.render.render(write_still=True); print('FRAME',SH,f,round(time.time()-t,1),flush=True)
