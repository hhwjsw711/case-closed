"""Builds the detective's office and saves film/office.blend.   blender -b -P film/office.py"""
import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix
random.seed(5); R=math.radians; A='film/assets'; TX='film/tex'
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=bpy.context.collection
T=.76
# ------------------------------------------------ materials
def bsdf(m): return next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
def mat(name,col=(.5,.5,.5),rough=.6,metal=0,coat=0,wear=0,scale=30,bump=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=bsdf(m); t=m.node_tree
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.12
    if wear or bump:
        co=t.nodes.new('ShaderNodeTexCoord'); n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.68; t.links.new(co.outputs['Object'],n.inputs['Vector'])
        r=t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=.32; r.inputs[2].default_value=.7; r.inputs[3].default_value=max(.03,rough-wear); r.inputs[4].default_value=min(1,rough+wear); t.links.new(n.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],b.inputs['Roughness'])
        if bump: p=t.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value=bump; p.inputs['Distance'].default_value=.0015; t.links.new(n.outputs[0],p.inputs['Height']); t.links.new(p.outputs[0],b.inputs['Normal'])
        x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=(*[c*.55 for c in col],1); x.inputs[7].default_value=(*col,1); t.links.new(r.outputs[0],x.inputs[0]); t.links.new(x.outputs[2],b.inputs['Base Color'])
    return m
def load(f,nc=False):
    i=bpy.data.images.load(os.path.abspath(f),check_existing=True)
    if nc: i.colorspace_settings.name='Non-Color'
    return i
def tiled(name,folder,sc,tint,rot=0,nrm=.8,rmul=1):
    m=mat(name); t=m.node_tree; b=bsdf(m); co=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(sc,)*3; mp.inputs['Rotation'].default_value[2]=rot; t.links.new(co.outputs['Object'],mp.inputs['Vector'])
    def img(f,nc=False):
        n=t.nodes.new('ShaderNodeTexImage'); n.image=load(f'{A}/{folder}/{f}.jpg',nc); n.projection='BOX'; n.projection_blend=.2; t.links.new(mp.outputs[0],n.inputs[0]); return n.outputs[0]
    x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; t.links.new(img('Diffuse'),x.inputs[6]); x.inputs[7].default_value=(*tint,1); t.links.new(x.outputs[2],b.inputs['Base Color'])
    k=t.nodes.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=rmul; t.links.new(img('Rough',True),k.inputs[0]); t.links.new(k.outputs[0],b.inputs['Roughness'])
    nm=t.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=nrm; t.links.new(img('nor_gl',True),nm.inputs['Color']); t.links.new(nm.outputs[0],b.inputs['Normal']); return m
def printed(name,file,rough=.82,gloss=0,seq=0,tint=(.82,.80,.76),fibre=.25):
    """A printed sheet: UV image, paper fibre bump, optional image sequence."""
    m=mat(name,rough=rough); t=m.node_tree; b=bsdf(m); n=t.nodes.new('ShaderNodeTexImage'); n.name='IMG'; n.image=load(file); n.extension='EXTEND'
    if seq: n.image.source='SEQUENCE'; n.image_user.frame_duration=seq; n.image_user.use_auto_refresh=True; n.image_user.frame_start=1
    x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[7].default_value=(*tint,1); t.links.new(n.outputs[0],x.inputs[6]); t.links.new(x.outputs[2],b.inputs['Base Color'])
    if gloss: b.inputs['Coat Weight'].default_value=gloss; b.inputs['Coat Roughness'].default_value=.22
    if fibre:
        co=t.nodes.new('ShaderNodeTexCoord'); z=t.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=420; z.inputs['Detail'].default_value=5; p=t.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value=fibre; p.inputs['Distance'].default_value=.0004; t.links.new(co.outputs['Object'],z.inputs['Vector']); t.links.new(z.outputs[0],p.inputs['Height']); t.links.new(p.outputs[0],b.inputs['Normal'])
    return m
WALL=tiled('wall','plastered_wall_04',.55,(.17,.20,.19)); WOOD=tiled('panel','dark_wood',1.3,(.36,.22,.13),rmul=.75); FLOOR=tiled('floor','dark_wood',.8,(.30,.19,.12),rmul=.6); DESK=tiled('desk','wood_table_worn',.8,(.40,.22,.13),rmul=.62)
LEATHER=tiled('leather','brown_leather',3,(.5,.4,.32),rmul=.8) if os.path.exists(f'{A}/brown_leather/Diffuse.jpg') else mat('leather',(.09,.035,.018),.5,wear=.15,bump=.4,scale=200)
BRASS=mat('brass',(.55,.36,.14),.26,1,wear=.16,scale=18,bump=.05); STEEL=mat('steel',(.55,.55,.53),.25,1,wear=.12); BAK=mat('bakelite',(.010,.009,.009),.17,coat=.5,wear=.1,scale=24); IVORY=mat('ivory',(.60,.52,.38),.45,wear=.12)
ENAMEL=mat('enamel',(.010,.035,.026),.22,coat=.7,wear=.1,scale=20); WHITE=mat('white',(.8,.78,.72),.4); BEIGE=mat('abs',(.38,.325,.225),.5,wear=.12,scale=40,bump=.12); DARK=mat('dark',(.012,.013,.012),.38,wear=.1); KEY=mat('key',(.44,.40,.30),.45,wear=.1); KEY2=mat('key2',(.14,.13,.11),.45)
RED=mat('pinred',(.45,.012,.010),.18,coat=.8); THREAD=mat('thread',(.40,.012,.012),.85,scale=600,wear=.1,bump=.8); MAN=printed('manila',f'{TX}/kraft.jpg',.8,tint=(.62,.55,.46)); PAPER=printed('blank','public/paper/paper.jpg',.85)
# ------------------------------------------------ geometry helpers
def add(o,m=None,smooth=True):
    if m: o.data.materials.append(m)
    if smooth and o.type=='MESH':
        for f in o.data.polygons: f.use_smooth=True
    return o
def box(name,size,loc,m,bevel=.004,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.name=name; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel: k=o.modifiers.new('b','BEVEL'); k.width=bevel; k.segments=3; o.modifiers.new('w','WEIGHTED_NORMAL')
    return add(o,m)
def lathe(name,prof,loc,m,rot=(0,0,0),seg=96,mats=None):
    """Spin (r,z) points round z."""
    me=bpy.data.meshes.new(name); V=[]; F=[]
    for r,z in prof:
        for i in range(seg): a=2*math.pi*i/seg; V.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(seg): F.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    me.from_pydata(V,[],F); o=bpy.data.objects.new(name,me); C.objects.link(o); o.location=loc; o.rotation_euler=rot; add(o,m)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    k=o.modifiers.new('e','EDGE_SPLIT'); k.split_angle=R(38); return o
def tube(name,pts,r,m,bez=True,res=16):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=5; cu.resolution_u=res
    if bez:
        s=cu.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
        for p,q in zip(s.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    else:
        s=cu.splines.new('POLY'); s.points.add(len(pts)-1)
        for p,q in zip(s.points,pts): p.co=(*q,1)
    o=bpy.data.objects.new(name,cu); C.objects.link(o); cu.materials.append(m); return o
def sheet(name,w,h,m,loc,rz=0,curl=.004,seed=0,back=None,n=22):
    """A sheet lying in xy facing up; corners lift a little."""
    me=bpy.data.meshes.new(name); V=[]; F=[]; q=random.Random(seed or name); k=[q.uniform(.1,1.5)**2 for _ in range(4)]; ph=q.uniform(0,6)
    for j in range(n+1):
        for i in range(n+1):
            x,y=i/n-.5,j/n-.5; c=sum(k[a]*max(0,sx*x*2)**3*max(0,sy*y*2)**3 for a,(sx,sy) in enumerate(((1,1),(1,-1),(-1,1),(-1,-1)))); V.append((x*w,y*h,curl*(2.2*c+.10*math.sin(x*7+ph)+.12*math.sin(y*6+ph*2)+.25)))
    for j in range(n):
        for i in range(n): a=j*(n+1)+i; F.append((a,a+1,a+n+2,a+n+1))
    me.from_pydata(V,[],F); uv=me.uv_layers.new(name='uv')
    for l in me.loops: v=V[l.vertex_index]; uv.data[l.index].uv=(v[0]/w+.5,v[1]/h+.5)
    o=bpy.data.objects.new(name,me); C.objects.link(o); o.location=loc; o.rotation_euler=(0,0,R(rz)); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.0006; s.offset=-1; return add(o,m)
def ph(name,loc,rz=0,scale=1,keep=None,rot=None):
    old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.abspath(f'{A}/{name}/{name}.gltf')); new=[o for o in bpy.data.objects if o not in old]
    if keep:
        for o in [o for o in new if o.type=='MESH' and not any(k in o.name for k in keep)]: new.remove(o); bpy.data.objects.remove(o)
    bpy.context.view_layer.update(); P=[o.matrix_world@Vector(c) for o in new if o.type=='MESH' for c in o.bound_box]; lo=Vector([min(p[i] for p in P) for i in range(3)]); hi=Vector([max(p[i] for p in P) for i in range(3)])
    e=bpy.data.objects.new('G_'+name,None); C.objects.link(e)
    for o in new:
        if o.parent is None: o.location-=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z)); o.parent=e
    e.location=loc; e.rotation_euler=rot or (0,0,R(rz)); e.scale=(scale,)*3; return e
def tintmat(e,sat,val):
    for o in e.children_recursive:
        for sl in getattr(o,'material_slots',[]):
            t=sl.material.node_tree; b=bsdf(sl.material); L=b.inputs['Base Color'].links
            if L and not t.nodes.get('TINT'): h=t.nodes.new('ShaderNodeHueSaturation'); h.name='TINT'; h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; s=L[0].from_socket; t.links.new(s,h.inputs['Color']); t.links.new(h.outputs[0],b.inputs['Base Color'])
def group(name,objs,loc=(0,0,0)):
    e=bpy.data.objects.new(name,None); C.objects.link(e); e.location=loc; bpy.context.view_layer.update()
    for o in objs:
        if o.parent is None: o.parent=e; o.matrix_parent_inverse=e.matrix_world.inverted()
    return e
def since(k): return [o for o in list(C.objects)[k:]]
# ------------------------------------------------ room and window
WX0,WX1,WZ0,WZ1=-1.55,.95,.98,2.42
box('floor',(6,6.4,.1),(0,-2.8,-.05),FLOOR,0); box('ceiling',(6,6.4,.1),(0,-2.8,2.95),WALL,0)
box('wL',(.1,6.4,3),(-2.65,-2.8,1.45),WALL,0); box('wR',(.1,6.4,3),(2.65,-2.8,1.45),WALL,0); box('wBack',(6,.1,3),(0,-5.9,1.45),WALL,0)
box('w1',(WX0+2.7,.16,3),((WX0-2.7)/2,.08,1.45),WALL,0); box('w2',(2.7-WX1,.16,3),((WX1+2.7)/2,.08,1.45),WALL,0); box('w3',(WX1-WX0,.16,WZ0),((WX0+WX1)/2,.08,WZ0/2),WALL,0); box('w4',(WX1-WX0,.16,3-WZ1),((WX0+WX1)/2,.08,(WZ1+3)/2),WALL,0)
cx=(WX0+WX1)/2; cz=(WZ0+WZ1)/2
for x in (WX0,WX1): box('jamb',(.09,.12,WZ1-WZ0+.18),(x,-.03,cz),WOOD,.012)
for z in (WZ0,WZ1): box('sill',(WX1-WX0+.2,.16 if z==WZ0 else .12,.07),(cx,-.05,z),WOOD,.014)
for i in (1,2): box('mull',(.05,.06,WZ1-WZ0),(WX0+(WX1-WX0)*i/3,.0,cz),WOOD,.01)
box('trans',(WX1-WX0,.05,.045),(cx,.0,WZ0+(WZ1-WZ0)*.62),WOOD,.01)
for x,w in ((-2.6,.0),(2.6,.0)): box('skirtS',(.04,6,.16),(x,-2.8,.08),WOOD,.01)
box('skirt',(5.4,.04,.16),(0,-.02,.08),WOOD,.01); box('rail',(1.1,.04,.05),(-2.1,-.02,1.0),WOOD,.01); box('rail2',(1.6,.04,.05),(1.85,-.02,1.0),WOOD,.01)
class E:  # tiny shader maths
    def __init__(s,t,k): s.t,s.k=t,k
    def op(s,o,*a):
        n=s.t.nodes.new('ShaderNodeMath'); n.operation=o
        for i,v in enumerate((s,)+a):
            if isinstance(v,E): s.t.links.new(v.k,n.inputs[i])
            else: n.inputs[i].default_value=v
        return E(s.t,n.outputs[0])
    __add__=__radd__=lambda s,o:s.op('ADD',o); __mul__=__rmul__=lambda s,o:s.op('MULTIPLY',o); __sub__=lambda s,o:s.op('SUBTRACT',o); __truediv__=lambda s,o:s.op('DIVIDE',o)
    def __rsub__(s,o): return (s*-1)+o
    def fl(s): return s.op('FLOOR')
    def fr(s): return s.op('FRACT')
    def ab(s): return s.op('ABSOLUTE')
    def mx(s,o): return s.op('MAXIMUM',o)
    def sq(s): return s.op('SQRT')
    def rnd(s,k=0):
        n=s.t.nodes.new('ShaderNodeTexWhiteNoise'); n.noise_dimensions='1D'; s.t.links.new((s+k*17.31).k,n.inputs['W']); return E(s.t,n.outputs['Value'])
    def ramp(s,a,b): return ((s-a)/(b-a)).op('MAXIMUM',0).op('MINIMUM',1)
def rainglass():
    m=bpy.data.materials.new('rainglass'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); N=t.nodes.new; L=t.links.new
    sp=N('ShaderNodeSeparateXYZ'); L(N('ShaderNodeTexCoord').outputs['Object'],sp.inputs[0]); x,z=E(t,sp.outputs[0]),E(t,sp.outputs[2]); v=N('ShaderNodeValue'); v.name='TIME'; tm=E(t,v.outputs[0])
    f=v.outputs[0].driver_add('default_value').driver; f.expression='frame/24'
    H=None
    def beads(sc,k,dens,squash=1):
        n=N('ShaderNodeTexVoronoi'); n.inputs['Scale'].default_value=1; cb=N('ShaderNodeCombineXYZ'); L((x*sc+k*3.7).k,cb.inputs[0]); L((z*sc*squash).k,cb.inputs[1]); n.voronoi_dimensions='2D'; L(cb.outputs[0],n.inputs['Vector']); s=N('ShaderNodeSeparateColor'); L(n.outputs['Color'],s.inputs[0]); a=E(t,s.outputs[0]); on=E(t,s.outputs[1]).op('LESS_THAN',dens); rad=a*.26+.10; d=E(t,n.outputs['Distance'])
        return ((rad*rad-d*d).mx(0)).sq()*on*(1/sc)
    H=beads(150,1,.40)+beads(58,2,.26,.85)
    for k,(cols,spd) in enumerate(((26,.05),(17,.085),(9,.14))):   # running drops with trails
        wob=(z*31+k).op('SINE')*.0016+(z*13+k*2).op('SINE')*.0028; u=(x+wob)*cols+k*.37; c=u.fl(); fx=(u.fr()-.5+(c.rnd(k+3)-.5)*.5)/cols; q=z*(.62+.5*c.rnd(k+1))+tm*(spd*(.35+1.3*c.rnd(k+2)))+c.rnd(k)*9; fz=q.fr(); on=c.rnd(k+7).op('LESS_THAN',.30)
        w=.0048/(1+k*.0)*(1+k*.25); dz=(fz-.12)*1.2; head=((w*w-fx*fx-(dz*dz)*.45).mx(0)).sq(); tr=(1-fz).ramp(0,.88)*fz.ramp(.12,.14); tw=w*.30; trail=((tw*tw-fx*fx).mx(0)).sq()*tr*.30; H=H.mx((head*1.3+trail)*on)
    mask=H.ramp(.00006,.0005); bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=1; bp.inputs['Distance'].default_value=1; L(H.k,bp.inputs['Height'])
    ref=N('ShaderNodeBsdfRefraction'); ref.inputs['IOR'].default_value=1.25; ref.inputs['Roughness'].default_value=.02; L(bp.outputs[0],ref.inputs['Normal']); tr=N('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.80,.86,.88,1); gl=N('ShaderNodeBsdfAnisotropic'); gl.inputs['Roughness'].default_value=.06; L(bp.outputs[0],gl.inputs['Normal'])
    a=N('ShaderNodeMixShader'); L(mask.k,a.inputs[0]); L(tr.outputs[0],a.inputs[1]); L(ref.outputs[0],a.inputs[2]); fr=N('ShaderNodeFresnel'); fr.inputs[0].default_value=1.3; L(bp.outputs[0],fr.inputs['Normal']); b=N('ShaderNodeMixShader'); L(fr.outputs[0],b.inputs[0]); L(a.outputs[0],b.inputs[1]); L(gl.outputs[0],b.inputs[2])
    lp=N('ShaderNodeLightPath'); t2=N('ShaderNodeBsdfTransparent'); g=N('ShaderNodeMixShader'); L(E(t,lp.outputs['Is Camera Ray']).k,g.inputs[0]); L(t2.outputs[0],g.inputs[1]); L(b.outputs[0],g.inputs[2]); o=N('ShaderNodeOutputMaterial'); L(g.outputs[0],o.inputs[0]); return m
bpy.ops.mesh.primitive_plane_add(size=1); g=bpy.context.object; g.name='glass'
for v in g.data.vertices: v.co=(cx+v.co.x*(WX1-WX0),0,cz+v.co.y*(WZ1-WZ0))
g.location=(0,.02,0); add(g,rainglass(),False)
def emit(name,col=None,st=1,file=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); e=t.nodes.new('ShaderNodeEmission'); e.name='EMIT'; e.inputs[1].default_value=st; o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0],o.inputs[0])
    if col: e.inputs[0].default_value=(*col,1)
    if file: n=t.nodes.new('ShaderNodeTexImage'); n.name='IMG'; n.image=load(file); t.links.new(n.outputs[0],e.inputs[0])
    return m
bpy.ops.mesh.primitive_plane_add(size=1,location=(-1,15,1.55),rotation=(math.pi/2,0,0)); g=bpy.context.object; g.name='harbour'; g.scale=(26,10.8,1); add(g,emit('harbour',st=1.5,file=f'{TX}/harbour.jpg'),False)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.05,location=(-2.2,14,1.75)); add(bpy.context.object,emit('beacon',(1,.86,.6),60)).name='beacon'; box('beaconpost',(.05,.05,.5),(-2.2,14.05,1.47),DARK,0)
# ------------------------------------------------ evidence board on the right wall
k0=len(C.objects); BW,BH=2.3,1.28
def cork():
    m=mat('cork',rough=.95); t=m.node_tree; b=bsdf(m); N=t.nodes.new; L=t.links.new; co=N('ShaderNodeTexCoord').outputs['Object']
    v=N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=230; L(co,v.inputs['Vector']); n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=130; n.inputs['Detail'].default_value=8; L(co,n.inputs['Vector']); s=N('ShaderNodeSeparateColor'); L(v.outputs['Color'],s.inputs[0]); h=E(t,s.outputs[0])*.5+E(t,n.outputs[0])*.6
    r=N('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=(.05,.022,.009,1); e[1].color=(.36,.20,.085,1)
    for p,c in ((.3,(.12,.06,.025,1)),(.55,(.21,.11,.045,1)),(.8,(.29,.155,.065,1))): e.new(p).color=c
    L(h.k,r.inputs[0]); L(r.outputs[0],b.inputs['Base Color']); p=N('ShaderNodeBump'); p.inputs['Strength'].default_value=.7; p.inputs['Distance'].default_value=.002; L(h.k,p.inputs['Height']); L(p.outputs[0],b.inputs['Normal']); return m
box('cork',(BW,BH,.03),(0,0,-.016),cork(),0)
for s in (-1,1): box('fr',(BW+.13,.065,.055),(0,s*(BH+.065)/2,-.002),WOOD,.01); box('fr',(.065,BH,.055),(s*(BW+.065)/2,0,-.002),WOOD,.01)
PIN=[(0,0),(.0012,.0),(.0012,.010),(.0055,.0105),(.006,.0125),(.0035,.0145),(.003,.0215),(.0050,.0245),(.0052,.0265),(.0040,.0280),(0,.0284)]
pins={}
def pin(n,x,y,m=RED): pins[n]=lathe('pin_'+n,PIN,(x,y,-.001),m,(R(random.uniform(-9,9)),R(random.uniform(-9,9)),0),32); return pins[n]
def pinned(n,f,x,y,h,rz,z=.002,gloss=0,ar=None,m=None):
    i=load(f'{TX}/{f}.jpg'); a=ar or i.size[0]/i.size[1]; o=sheet('B_'+n,h*a,h,printed('B_'+n,f'{TX}/{f}.jpg',.5 if gloss else .82,gloss),(x,y,z),rz,.009 if not gloss else .007); q=Vector((0,h/2-.014,0)); q.rotate(Matrix.Rotation(R(rz),3,'Z')); pin(n,x+q.x,y+q.y,m or random.choice((RED,RED,BRASS,IVORY)))
pinned('gazette','gazette',-.86,.32,.36,-3); pinned('memo','memo',-.36,.33,.34,2,m=IVORY); pinned('map','map',.78,.24,.44,1.5,m=BRASS); pinned('watch','watch',-.80,-.24,.34,-4,gloss=.5,m=RED); pinned('chit','chit',-.22,-.22,.20,3,m=RED); pinned('team','team',.24,.36,.25,-2,gloss=.5,m=RED); pinned('ladder','ladder',.30,-.42,.26,3.5,gloss=.5,m=RED); pinned('card','card',.80,-.42,.17,-5,m=RED); pinned('stmt','sheet',-.53,-.04,.25,4,m=IVORY); pinned('note1','note1',-.45,-.44,.12,-6,m=IVORY); pinned('note2','note2',1.0,-.17,.12,5,m=IVORY)
for i,n in enumerate(('pell','wren','aubry','rennie','crewe')): pinned('p_'+n,'p_'+n,.02+i*.145-.12,.075 if i%2 else .06,.165,random.uniform(-6,6),.0045,gloss=.5)
def strand(name,a,b,sag=.012,m=THREAD):
    p,q=(pins[k].location+Vector((0,0,.0185)) for k in (a,b)); n=24; pts=[p.lerp(q,i/n)-Vector((0,sag*4*(i/n)*(1-i/n),-.0006*math.sin(i*2.1))) for i in range(n+1)]; tube(name,pts,.00095,m,False)
    for s in (a,b):
        c=pins[s].location; tube('loop',[c+Vector((.0037*math.cos(v*.7),.0037*math.sin(v*.7),.0165+v*.00022)) for v in range(28)],.00095,m,False)
for a,b in (('watch','chit'),('chit','team'),('gazette','watch'),('ladder','team'),('chit','ladder'),('map','p_crewe'),('card','map'),('memo','p_pell'),('p_pell','team'),('ladder','card')): strand(f'T_{a}_{b}',a,b,random.uniform(.004,.016))
board=group('BOARD',since(k0)); board.matrix_world=Matrix.Translation((2.585,-2.0,1.62))@Matrix.Rotation(-math.pi/2,4,'Z')@Matrix.Rotation(math.pi/2,4,'X')
# ------------------------------------------------ desk
box('desktop',(2.15,.95,.045),(-.05,-1.28,T-.0225),DESK,.008); box('apron',(2.0,.82,.09),(-.05,-1.28,T-.09),DESK,.004)
for s in (-1,1):
    box('ped',(.44,.8,.64),(-.05+s*.78,-1.28,.34),DESK,.006)
    for i in range(3): box('dr',(.38,.02,.18),(-.05+s*.78,-1.685,.15+i*.2),DESK,.008); lathe('knob',[(0,0),(.006,0),(.006,.012),(.014,.018),(.013,.026),(0,.029)],(-.05+s*.78,-1.694,.15+i*.2),BRASS,(math.pi/2,0,0),32)
FX,FY=-.03,-1.44
box('blotter',(.72,.46,.006),(FX,FY,T+.003),LEATHER,.002)
# lamp
k0=len(C.objects); LX,LY=.36,-1.03
lathe('lampbase',[(0,0),(.082,0),(.086,.004),(.084,.012),(.060,.020),(.022,.026),(.013,.036),(.011,.05),(0,.05)],(LX,LY,T),BRASS)
tube('neck',[(LX,LY,T+.04),(LX+.005,LY+.01,T+.20),(LX-.015,LY+.005,T+.36),(LX-.10,LY-.05,T+.455),(LX-.20,LY-.11,T+.44),(LX-.235,LY-.13,T+.405)],.0065,BRASS)
shade=lathe('shade',[(.0,.075),(.018,.075),(.024,.066),(.026,.048),(.040,.034),(.066,.012),(.088,-.022),(.100,-.058),(.103,-.066),(.1015,-.067),(.098,-.058),(.086,-.022),(.064,.010),(.038,.031),(0,.034)],(LX-.245,LY-.135,T+.36),ENAMEL,(R(12),R(8),0)); shade.data.materials.append(WHITE)
for f in shade.data.polygons:
    c=f.center; r=math.hypot(c.x,c.y); f.material_index=1 if f.normal.z<0 and c.z<.036 and r<.1008 else 0
bulb=lathe('bulb',[(0,-.036),(.012,-.034),(.022,-.024),(.026,-.010),(.022,.004),(.012,.018),(.011,.034)],(LX-.245,LY-.135,T+.355),emit('bulb',(1,.62,.30),30),(R(12),R(8),0)); bulb.visible_shadow=False
group('LAMP',since(k0))
# telephone
k0=len(C.objects); px,py=.60,-1.12
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,.058)); o=bpy.context.object; o.name='telbody'; o.scale=(.20,.20,.108); bpy.ops.object.transform_apply(location=False,scale=True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.subdivide(number_cuts=8); bpy.ops.object.mode_set(mode='OBJECT')
for v in o.data.vertices:
    h=max(0,v.co.z/.108+.5); v.co.x*=1-.42*h**1.6; v.co.y=v.co.y*(1-.46*h**1.4)+.036*h**1.2
k=o.modifiers.new('b','BEVEL'); k.width=.016; k.segments=5; k.limit_method='ANGLE'; k.angle_limit=R(40); add(o,BAK); box('telfoot',(.205,.205,.010),(0,0,.007),BAK,.004)
tl=R(40); dn=Vector((0,-math.sin(tl),math.cos(tl))); dc=Vector((0,-.066,.071)); u=Vector((1,0,0)); vv=Vector((0,math.cos(tl),math.sin(tl)))
lathe('dialring',[(0,0),(.060,0),(.062,.004),(.058,.010),(.052,.011),(0,.011)],dc,BAK,(tl,0,0)); lathe('dialplate',[(0,.0112),(.051,.0112),(.0512,.0125),(0,.013)],dc,IVORY,(tl,0,0)); lathe('dialcap',[(0,.013),(.020,.013),(.021,.0165),(.018,.019),(0,.0195)],dc,IVORY,(tl,0,0)); tube('stop',[dc+dn*.012+u*.046-vv*.036,dc+dn*.020+u*.040-vv*.030,dc+dn*.021+u*.030-vv*.020],.0014,STEEL)
for i in range(10): a=R(-40+i*30); c=dc+u*math.cos(a)*.0385+vv*math.sin(a)*.0385; lathe('hole',[(0,.0132),(.0076,.0132),(.0076,.0148),(.0088,.0152),(.0092,.0132)],c,BAK,(tl,0,0),28)
for s in (-1,1): box('cradle',(.016,.052,.044),(s*.046,.036,.124),BAK,.006)
k1=len(C.objects)
prof=[(0,-.034),(.024,-.034),(.030,-.031),(.031,-.024),(.026,-.012),(.018,.002),(.013,.012),(0,.014)]
for s in (-1,1): lathe('cup',prof,(s*.098,.036,.146),BAK,(0,R(-8*s),0)); lathe('mesh',[(0,-.0345),(.017,-.0345)],(s*.098,.036,.146),DARK,(0,R(-8*s),0))
tube('handle',[(-.100,.036,.150),(-.080,.036,.163),(-.04,.036,.170),(0,.036,.172),(.04,.036,.170),(.080,.036,.163),(.100,.036,.150)],.0125,BAK)
hs=group('HANDSET',since(k1),(0,.036,.15))
pts=[]
for i in range(900): t=i/899; a=t*2*math.pi*62; pts.append((-.112-.10*math.sin(t*math.pi)+.0062*math.cos(a)+.01*t,.02-.13*math.sin(t*math.pi*.9)+t*.10,.0085+.115*(1-t)**7+.0062*math.sin(a)))
tube('cord',pts,.0019,BAK,False)
tel=group('PHONE',[o for o in since(k0) if o.parent is None]); tel.scale=(1.12,)*3; tel.location=(px,py,T); tel.rotation_euler=(0,0,R(-14))
# computer
def computer(name,loc,rz,seq,n):
    k=len(C.objects); box('base',(.42,.37,.075),(0,.02,.0375),BEIGE,.008); box('slot',(.13,.006,.012),(.11,-.166,.045),DARK,.002); box('slot2',(.13,.006,.004),(.11,-.166,.022),DARK,.001)
    for i in range(9): box('vent',(.003,.004,.03),(-.17+i*.009,-.166,.036),DARK,0)
    lathe('led',[(0,0),(.003,0),(.0025,.002),(0,.0025)],(.02,-.166,.05),emit('led',(.2,1,.4),4),(math.pi/2,0,0),20); lathe('swivel',[(.10,0),(.11,.012),(.08,.024)],(0,.03,.075),BEIGE)
    me=box('crt',(.42,.32,.35),(0,.05,.275),BEIGE,.018)
    for v in me.data.vertices:
        if v.co.y>.1: v.co.x*=.72; v.co.z*=.74
    bpy.context.view_layer.objects.active=me; b=box('cut',(.336,.12,.262),(0,-.12,.285),DARK,.03); b.modifiers['b'].segments=8; bo=me.modifiers.new('c','BOOLEAN'); bo.object=b; bo.operation='DIFFERENCE'; me.modifiers.move(2,0); b.hide_render=True; b.hide_viewport=True; me.data.materials.append(DARK)
    # inner sloped bezel and curved tube face
    V=[];F=[];nn=40; W_,H_=.318,.2385
    s=bpy.data.meshes.new('screen')
    for j in range(nn+1):
        for i in range(nn+1): x,z=i/nn-.5,j/nn-.5; V.append((x*W_,-.0855-.016*(1-(2*x)**2*.55-(2*z)**2*.45),.285+z*H_))
    for j in range(nn):
        for i in range(nn): a=j*(nn+1)+i; F.append((a,a+1,a+nn+2,a+nn+1))
    s.from_pydata(V,[],F); uv=s.uv_layers.new(name='uv')
    for l in s.loops: v=V[l.vertex_index]; uv.data[l.index].uv=(v[0]/W_+.5,(v[2]-.285)/H_+.5)
    m=mat(name+'_scr',(.003,.004,.003),.10,coat=1); t=m.node_tree; pb=bsdf(m); im=t.nodes.new('ShaderNodeTexImage'); im.name='IMG'; im.extension='CLIP'; im.image=load(f'{TX}/{seq}/0001.jpg'); im.image.source='SEQUENCE'; im.image_user.frame_duration=n; im.image_user.use_auto_refresh=True; im.image_user.frame_start=1
    sx=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(t.nodes.new('ShaderNodeTexCoord').outputs['UV'],sx.inputs[0]); line=(E(t,sx.outputs[1])*(480*math.pi)).op('SINE')*.18+.86; st=t.nodes.new('ShaderNodeValue'); st.name='GLOW'; st.outputs[0].default_value=2.2; t.links.new(im.outputs[0],pb.inputs['Emission Color']); t.links.new((line*E(t,st.outputs[0])).k,pb.inputs['Emission Strength'])
    o=bpy.data.objects.new(name+'_screen',s); C.objects.link(o); add(o,m)
    for r in range(3): pass
    a=R(5); box('kb',(.44,.165,.022),(0,-.30,.018),BEIGE,.006,(a,0,0))
    for r in range(5):
        for c in range(15):
            if r==0 and 3<c<10: continue
            q=box('k',(.0225,.0225,.013),(-.19+c*.0272,-.355+r*.0272,.033+r*.0024),KEY2 if c in (0,13,14) else KEY,.0035,(a,0,0))
            for v in q.data.vertices:
                if v.co.z>0: v.co.x*=.76; v.co.y*=.80
    box('k',(.155,.0225,.012),(-.19+6.5*.0272,-.355,.033),KEY,.003,(a,0,0))
    e=group(name,since(k)); e.location=loc; e.rotation_euler=(0,0,R(rz)); return e
n=lambda d:len(os.listdir(f'{TX}/{d}'))
computer('PC',(-.74,-1.13,T),14,'scr_term',n('scr_term')); computer('PC2',(3.9,-1.13,T),0,'scr_right',n('scr_right'))
# case folder: contents, hinged cover made of shape keys
k0=len(C.objects); W_,H_=.36,.252; FZ=T+.0065
sheet('fback',W_,H_,MAN,(FX,FY,FZ),0,.001); box('ftab',(.09,.022,.0008),(FX+.10,FY+H_/2+.008,FZ+.001),MAN,0)
for i in range(4): sheet(f'fp{i}',.21,.232,PAPER,(FX+random.uniform(-.05,.05),FY+random.uniform(-.004,.004),FZ+.0012+i*.0009),random.uniform(-3,3),.0012)
sheet('fsheet',.172,.236,printed('sheet',f'{TX}/sheet.jpg'),(FX-.075,FY-.002,FZ+.0055),1.5,.0022); fp=sheet('fphoto',.128,.1775,printed('fphoto',f'{TX}/p_wren.jpg',.42,.6),(FX+.095,FY+.004,FZ+.007),-6,.0018); 
tube('clip',[(FX+.10+x*.8,FY+.092+y*.8,FZ+.0095) for x,y in ((-.005,-.022),(-.005,.016),(.005,.016),(.005,-.030),(-.0025,-.030),(-.0025,.008))],.00055,STEEL)
nx,ny=36,8; me=bpy.data.meshes.new('cover'); V=[(i/nx*W_,(j/ny-.5)*H_,0) for j in range(ny+1) for i in range(nx+1)]; F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]; me.from_pydata(V,[],F); uv=me.uv_layers.new(name='uv')
for l in me.loops: v=V[l.vertex_index]; uv.data[l.index].uv=(v[0]/W_,v[1]/H_+.5)
cov=bpy.data.objects.new('COVER',me); C.objects.link(cov); cov.location=(FX-W_/2,FY,FZ+.0135); add(cov,printed('cover',f'{TX}/cover.jpg',.8,tint=(.66,.60,.52))); cov.shape_key_add(name='Basis'); NK=16
for s in range(1,NK+1):
    t=s/NK; key=cov.shape_key_add(name=f'o{s}'); key.value=0; base=t*R(176); lag=R(46)*math.sin(t*math.pi)
    for j in range(ny+1):
        x=z=0.
        for i in range(nx+1):
            if i: f=i/nx; a=min(R(180),base-lag*(f-.35)*1.3+R(3)*math.sin(f*3)*t); a=max(0,a); x+=W_/nx*math.cos(a); z+=W_/nx*math.sin(a)
            w=j/ny-.5; key.data[j*(nx+1)+i].co=(x,w*H_,max(z+.006*w*math.sin(t*math.pi)*i/nx,-.0085*t+.0012*i/nx))
cov.data.materials.append(MAN); s=cov.modifiers.new('s','SOLIDIFY'); s.thickness=.0007; s.material_offset=1; s.offset=0; group('FOLDER',since(k0))
# loose sheets, things of a working life
sheet('gaz',.225,.193,printed('gaz',f'{TX}/gazette.jpg'),(-.30,-1.63,T+.0072),17,.0022); sheet('loose2',.17,.236,printed('loose2',f'{TX}/sheet.jpg'),(.36,-1.55,T+.0035),-19,.005); sheet('lmemo',.20,.176,printed('lmemo',f'{TX}/memo.jpg'),(.40,-1.36,T+.0045),9,.005)
rec=ph('cassette_player',(.70,-1.50,T+.047),rot=(R(-90),0,R(-16)),scale=1.15); tintmat(rec,.5,.55)
tp=sheet('TRANSCRIPT',.20,.22,printed('transcript',f'{TX}/scr_tape/0001.jpg',seq=n('scr_tape')),(.44,-1.52,T+.006),-4,.003); tl_=sheet('TILL',.236,.219,printed('till',f'{TX}/scr_strips/0001.jpg',seq=n('scr_strips')),(FX,FY,T+.0085),-2,.0022); tl_.hide_render=True; tp.hide_render=True
CER=mat('ceramic',(.34,.36,.33),.30,coat=.5,wear=.12); lathe('mug',[(0,.004),(.028,.003),(.030,0),(.036,.002),(.041,.012),(.043,.05),(.043,.092),(.0415,.094),(.040,.092),(.040,.014),(.034,.007),(0,.006)],(-.36,-1.38,T),CER); lathe('tea',[(0,.078),(.0402,.078)],(-.36,-1.38,T),mat('tea',(.035,.011,.004),.05)); tube('mughandle',[(-.319,-1.38,T+.078),(-.297,-1.382,T+.074),(-.290,-1.383,T+.050),(-.300,-1.382,T+.026),(-.320,-1.38,T+.022)],.0055,CER)
ph('stationery_supplies',(.13,-.92,T),20,1,['pencilcup']); ph('stationery_supplies',(.137,-.915,T+.09),1,1,['pencil_used'],(R(12),R(-76),.3)); ph('stationery_supplies',(.121,-.93,T+.095),1,1,['pencil_old'],(R(-8),R(-80),1.6)); ph('stationery_supplies',(.128,-.91,T+.09),1,1,['pen_fancy'],(R(5),R(-72),2.7)); ph('round_spectacles',(.20,-1.60,T+.001),160,.95); mg=ph('magnifying_glass_01',(.21,-1.32,T+.012),scale=.9,rot=(R(-90),0,R(-40))); st=ph('vintage_stapler',(.92,-1.36,T),62,.9); tintmat(st,.25,.25)
b=ph('book_encyclopedia_set_01',(.86,-.93,T),-6,.72); tintmat(b,.75,.45)
ch=ph('GreenChair_01',(-.10,-2.25,0),196,1.03); ch.name='CHAIR'; tintmat(ch,.6,.55)
sh=ph('wooden_bookshelf_worn',(-2.27,-1.5,0),90,1); tintmat(sh,.8,.35); c=ph('drawer_cabinet',(1.75,-.32,0),0,.85); tintmat(c,.7,.28)
for z in (.55,.93,1.29,1.64): e=ph('book_encyclopedia_set_01',(-2.25,-1.5+random.uniform(-.3,.3),z),90,.95); tintmat(e,.6,.4)
s=ph('vintage_suitcase',(-1.62,-.42,0),8,1,['02_']); tintmat(s,.8,.5); ph('metal_trash_can',(1.18,-1.75,0),0,.55,['metal_trash_can','xx']).name='BIN'
for o in bpy.data.objects['BIN'].children_recursive:
    if 'rust' in o.name or 'lid' in o.name: o.hide_render=True
# brass ship's clock on the wall right of the window
k0=len(C.objects); DIAL=printed('dial',f'{TX}/dial.jpg',.6,fibre=.1,tint=(.8,.77,.7)); lathe('case',[(0,-.05),(.115,-.05),(.118,-.03),(.118,.006),(.132,.008),(.134,.014),(.126,.022),(.112,.023),(.107,.016),(.106,.002)],(0,0,0),BRASS); 
bpy.ops.mesh.primitive_circle_add(vertices=96,radius=.1062,fill_type='NGON',location=(0,0,.002)); d=bpy.context.object; d.name='dial'; uv=d.data.uv_layers.active or d.data.uv_layers.new()
for l in d.data.loops: v=d.data.vertices[l.vertex_index].co; uv.data[l.index].uv=(v.x/.2150+.5,v.y/.2150+.5)
add(d,DIAL)
INK=mat('ink',(.006,.006,.008),.3,coat=.4)
def hand(n,L,w,z):
    me=bpy.data.meshes.new(n); P=[(-w*.45,-L*.2),(w*.45,-L*.2),(w*.7,0),(w,L*.62),(w*.0,L),(-w,L*.62),(-w*.7,0)]; me.from_pydata([(a,b,0) for a,b in P],[],[tuple(range(7))]); o=bpy.data.objects.new(n,me); C.objects.link(o); o.location=(0,0,z); k=o.modifiers.new('s','SOLIDIFY'); k.thickness=.0008; return add(o,INK,False)
hand('HOUR',.052,.0042,.006); hand('MINUTE',.080,.0030,.0085); h=hand('SECOND',.086,.0007,.011); lathe('boss',[(0,.0125),(.003,.012),(.004,.0095),(.004,.005)],(0,0,0),BRASS,seg=32)
gm=bpy.data.materials.new('clockglass'); gm.use_nodes=True; t=gm.node_tree; t.nodes.clear(); mx=t.nodes.new('ShaderNodeMixShader'); fr=t.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.35; tr=t.nodes.new('ShaderNodeBsdfTransparent'); gl=t.nodes.new('ShaderNodeBsdfAnisotropic'); gl.inputs['Roughness'].default_value=.04; o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(fr.outputs[0],mx.inputs[0]); t.links.new(tr.outputs[0],mx.inputs[1]); t.links.new(gl.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],o.inputs[0])
g=lathe('cglass',[(0,.022),(.05,.0205),(.09,.0165),(.107,.0135)],(0,0,0),gm); g.visible_shadow=False
ck=group('CLOCK',since(k0)); ck.location=(1.42,-.052,1.80); ck.rotation_euler=(R(90),0,0)
# frames on walls
for x,z,f,rz in ((-2.12,1.55,'map',0),(1.95,1.72,'team',0)):
    e=ph('hanging_picture_frame_01',(x,-.03,z-.25),0,.62); sheet('art_'+f,.27,.40,printed('art_'+f,f'{TX}/{f}.jpg'),(x,-.052,z+.01),0,.0005).rotation_euler=(R(90),0,0)
# rubber stamp, title only
k0=len(C.objects); box('sblock',(.232,.092,.026),(0,0,.016),WOOD,.004); box('srubber',(.226,.086,.004),(0,0,.002),mat('rubber',(.09,.008,.008),.6),.0005); lathe('sgrip',[(0,.029),(.022,.029),(.024,.034),(.013,.046),(.012,.062),(.021,.082),(.025,.10),(.020,.118),(0,.123)],(0,0,0),WOOD); sg=group('STAMP',since(k0)); sg.location=(0,0,-3)
# dust in the lamp light
dm=mat('dust',(.9,.85,.75),1); random.seed(3); me=bpy.data.meshes.new('mote'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1); bm.to_mesh(me); bm.free(); me.materials.append(dm); D=bpy.data.objects.new('DUST',None); C.objects.link(D)
for i in range(420):
    o=bpy.data.objects.new('mote',me); C.objects.link(o); o.parent=D; s=random.uniform(.00022,.0006); o.scale=(s*random.uniform(.6,2),s,s); a=[random.uniform(-.9,.9),random.uniform(-2.2,-.7),random.uniform(T+.03,1.5)]; v=[random.uniform(-.022,.022),random.uniform(-.016,.016),random.uniform(-.012,.006)]; o['v']=v
    for f in (1,241): o.location=[a[k]+v[k]*(f-1)/24 for k in range(3)]; o.keyframe_insert('location',frame=f)
def linear(o):
    ac=o.animation_data.action
    for l in ac.layers:
        for st in l.strips:
            for cb in st.channelbags:
                for fc in cb.fcurves:
                    for kp in fc.keyframe_points: kp.interpolation='LINEAR'
                    fc.extrapolation='LINEAR'
for o in D.children: linear(o)
# ------------------------------------------------ light
def light(n,kind,loc,en,col,size=.1,tgt=None,**k):
    d=bpy.data.lights.new(n,kind); d.energy=en; d.color=col
    if kind=='AREA': d.size=size
    else: d.shadow_soft_size=size
    for a,v in k.items(): setattr(d,a,v)
    o=bpy.data.objects.new(n,d); o.location=loc; C.objects.link(o)
    if tgt: o.rotation_euler=(Vector(tgt)-o.location).to_track_quat('-Z','Y').to_euler()
    return o
bl=Vector((LX-.245,LY-.135,T+.345)); light('L_LAMP','POINT',bl,14,(1,.60,.30),.022); light('L_POOL','SPOT',bl+Vector((0,0,.005)),20,(1,.62,.32),.03,bl+Vector((-.03,-.05,-1)),spot_size=R(125),spot_blend=.9)
light('L_MOON','SPOT',(-1.9,5.2,4.4),2600,(.40,.58,.92),.12,(.25,-1.5,.8),spot_size=R(40),spot_blend=.4); light('L_SKY','AREA',(cx,.25,cz),16,(.32,.50,.80),2.0,(cx,-3,.9)); light('L_FLASH','SPOT',(1.5,6,3.6),0,(.72,.84,1),.1,(0,-1.6,.9),spot_size=R(50),spot_blend=.3)
bpy.data.objects['L_SKY'].visible_transmission=bpy.data.objects['L_SKY'].visible_glossy=False
rc=bpy.data.collections.new('MOON_RX'); rc.objects.link(bpy.data.objects['glass'])
for n in ('L_MOON','L_FLASH'):
    bpy.data.objects[n].light_linking.receiver_collection=rc
rc.collection_objects[0].light_linking.link_state='EXCLUDE'
light('L_BOARD','SPOT',(1.35,-1.75,2.72),42,(1,.64,.36),.05,(2.58,-2.02,1.52),spot_size=R(78),spot_blend=.9); light('L_KICK','AREA',(-1.8,-4.6,2.4),3,(.45,.55,.75),1.6,(0,-1.3,.9))
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; g=next(n for n in W.node_tree.nodes if n.type=='BACKGROUND'); g.inputs[0].default_value=(.10,.15,.22,1); g.inputs[1].default_value=.02
# air
box('AIR',(5.2,5.8,2.85),(0,-2.95,1.44),None,0); air=bpy.data.objects['AIR']; m=bpy.data.materials.new('air'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); v=t.nodes.new('ShaderNodeVolumeScatter'); v.name='VOL'; v.inputs['Density'].default_value=.035; v.inputs['Anisotropy'].default_value=.45; o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(v.outputs[0],o.inputs['Volume']); air.data.materials.clear(); air.data.materials.append(m)
cam=bpy.data.objects.new('CAM',bpy.data.cameras.new('CAM')); C.objects.link(cam); S.camera=cam; cam.data.dof.use_dof=True; cam.data.sensor_width=36; cam.data.dof.aperture_blades=9; cam.data.clip_start=.005
# ------------------------------------------------ render
S.render.engine='CYCLES'; S.cycles.device='GPU'; S.cycles.samples=48; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03; S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'; S.cycles.denoising_use_gpu=True; S.cycles.max_bounces=6; S.cycles.diffuse_bounces=3; S.cycles.glossy_bounces=3; S.cycles.transmission_bounces=4; S.cycles.volume_bounces=0; S.cycles.transparent_max_bounces=8; S.cycles.sample_clamp_indirect=3; S.cycles.sample_clamp_direct=0; S.cycles.caustics_reflective=S.cycles.caustics_refractive=False
S.render.resolution_x,S.render.resolution_y=1600,670; S.render.fps=24; S.render.use_motion_blur=True; S.render.motion_blur_shutter=.5; S.render.use_persistent_data=True; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.4
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('film/office.blend'),relative_remap=True); print('SAVED',len(bpy.data.objects))
