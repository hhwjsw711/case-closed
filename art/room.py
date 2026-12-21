"""Path-traced office plates. blender -b -P art/room.py -- <polyhaven_dir> <out.png> <on|off> <width> <samples>"""
import bpy, sys, math, random
from mathutils import Vector
PH, OUT, MODE, W, SPP, *REST = sys.argv[sys.argv.index('--')+1:]
VIEW = REST[0] if REST else 'room'
W, SPP = int(W), int(SPP); ON = MODE == 'on'
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = bpy.context.collection
S.render.engine = 'CYCLES'
p = bpy.context.preferences.addons['cycles'].preferences
p.compute_device_type = 'METAL'; p.get_devices()
for d in p.devices: d.use = d.type == 'METAL'
S.cycles.device = 'GPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True
S.cycles.max_bounces = 6; S.cycles.sample_clamp_indirect = 4
S.render.resolution_x = W; S.render.resolution_y = W*9//16
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
S.view_settings.exposure = 0.55

def mat(name, col=(.5,.5,.5), rough=.6, metal=0, emit=None, strength=0, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = strength
    return m
def bsdf(m): return next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
def tex(name, folder, scale=(1,1,1), tint=None, rot=0):
    m = mat(name); t = m.node_tree; b = bsdf(m)
    co = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = scale; mp.inputs['Rotation'].default_value[2] = rot
    t.links.new(co.outputs['Object'], mp.inputs['Vector'])
    def img(f, nc=False):
        n = t.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(f'{PH}/{folder}/{f}.jpg'); n.projection = 'BOX'; n.projection_blend = .2
        if nc: n.image.colorspace_settings.name = 'Non-Color'
        t.links.new(mp.outputs['Vector'], n.inputs['Vector']); return n
    d = img('Diffuse').outputs['Color']
    if tint:
        mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
        t.links.new(d, mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1); d = mx.outputs[2]
    t.links.new(d, b.inputs['Base Color']); t.links.new(img('Rough', True).outputs['Color'], b.inputs['Roughness'])
    nm = t.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = .8
    t.links.new(img('nor_gl', True).outputs['Color'], nm.inputs['Color']); t.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m
def cork():
    m = mat('cork', rough=.95); t = m.node_tree; b = bsdf(m); N = t.nodes.new; L = t.links.new
    co = N('ShaderNodeTexCoord').outputs['Object']
    v = N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 95; v.inputs['Randomness'].default_value = 1; L(co, v.inputs['Vector'])
    n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 60; n.inputs['Detail'].default_value = 8; L(co, n.inputs['Vector'])
    big = N('ShaderNodeTexNoise'); big.inputs['Scale'].default_value = 2.2; big.inputs['Detail'].default_value = 5; L(co, big.inputs['Vector'])
    sep = N('ShaderNodeSeparateColor'); L(v.outputs['Color'], sep.inputs[0])
    r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position = 0; e[0].color = (.05,.022,.009,1); e[1].position = 1; e[1].color = (.37,.20,.085,1)
    for pos, c in ((.14,(.13,.062,.026,1)),(.4,(.21,.108,.044,1)),(.75,(.29,.152,.063,1))):
        k = e.new(pos); k.color = c
    a = N('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .55
    s = N('ShaderNodeMath'); s.operation = 'MULTIPLY'; s.inputs[1].default_value = .62
    L(n.outputs[0], s.inputs[0]); L(sep.outputs[0], a.inputs[0]); L(s.outputs[0], a.inputs[2]); L(a.outputs[0], r.inputs[0])
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .7
    L(r.outputs[0], mx.inputs[6]); L(big.outputs[0], mx.inputs[7]); L(mx.outputs[2], b.inputs['Base Color'])
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = .6; bp.inputs['Distance'].default_value = .004
    L(a.outputs[0], bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal']); return m
def box(name, size, loc, m, bevel=.006, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel: k = o.modifiers.new('b','BEVEL'); k.width = bevel; k.segments = 4
    o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth = True
    return o
def cyl(r, h, loc, m, rot=(0,0,0), r2=None, bevel=.003, v=64):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot); o = bpy.context.object
    k = o.modifiers.new('b','BEVEL'); k.width = bevel; k.segments = 3; k.limit_method = 'ANGLE'; o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth = len(f.vertices) < 5
    return o
def ph(name, loc, rz=0, scale=1, keep=None):
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/{name}/{name}.gltf')
    new = [o for o in bpy.data.objects if o not in old]
    if keep:
        for o in [o for o in new if o.type == 'MESH' and not any(k in o.name for k in keep)]: new.remove(o); bpy.data.objects.remove(o)
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in new if o.type == 'MESH' for c in o.bound_box]
    lo = Vector([min(q[i] for q in pts) for i in range(3)]); hi = Vector([max(q[i] for q in pts) for i in range(3)])
    e = bpy.data.objects.new(name, None); C.objects.link(e)
    for o in new:
        if o.parent is None: o.location -= Vector(((lo.x+hi.x)/2, (lo.y+hi.y)/2, lo.z)); o.parent = e
    e.location = loc; e.rotation_euler[2] = math.radians(rz); e.scale = (scale,)*3; return e

WALL = tex('wall','plastered_wall_04',(.55,.55,.55),(.21,.25,.25)); WOOD = tex('wood','dark_wood',(1.3,1.3,1.3),(.42,.27,.17)); DESK = tex('desk','wood_table_worn',(.8,.8,.8),(.38,.22,.13))
T = .76
box('wall',(9,.1,5),(0,.05,2),WALL,0); box('floor',(9,6,.1),(0,-3,-.05),WOOD,0)
BX, BZ, BW, BH = 0, 1.76, 3.06, 1.38
box('cork',(BW,.03,BH),(BX,-.012,BZ),cork(),0)
F = .075
for s in (-1,1):
    box('fr',(BW+F*2,.07,F),(BX,-.035,BZ+s*(BH+F)/2),WOOD,.012); box('fr',(F,.07,BH),(BX+s*(BW+F)/2,-.035,BZ),WOOD,.012)
box('desk',(4.6,1.7,.06),(0,-.87,T-.03),DESK,.012)

# pendant lamp over the board
for c in ph('hanging_industrial_lamp',(0,-.62,2.47),0,.9).children_recursive: c.visible_shadow = False
def light(kind, loc, energy, col, size=.1, rot=(0,0,0), **k):
    d = bpy.data.lights.new('l', kind); d.energy = energy; d.color = col
    if kind == 'AREA': d.size = size
    else: d.shadow_soft_size = size
    for a, v in k.items(): setattr(d, a, v)
    o = bpy.data.objects.new('l', d); o.location = loc; o.rotation_euler = rot; C.objects.link(o); return o
def aim(o, t): o.rotation_euler = (Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
if ON:
    key = light('SPOT',(0,-1.15,2.72),215,(1,.66,.35),.12,spot_size=math.radians(172),spot_blend=1); aim(key,(0,-.1,1.1))
    pool = light('SPOT',(.1,-1.0,2.6),95,(1,.66,.36),.14,spot_size=math.radians(100),spot_blend=1); aim(pool,(.15,-.62,.76))
    light('POINT',(0,-.62,2.44),4,(1,.72,.42),.05)
# moonlight through blinds from the left, always present
moon = light('SPOT',(-3.6,-4.6,3.3),190 if ON else 420,(.36,.52,.8),.03,spot_size=math.radians(42),spot_blend=.3); aim(moon,(.1,0,1.45))
bl = mat('blind',(.02,.02,.02)); d0 = (Vector((.1,0,1.45))-moon.location).normalized(); q = d0.to_track_quat('-Z','Y')
for i in range(-9,10):
    b = box('slat',(1.6,.05,.004),moon.location+d0*1.1+q@Vector((0,i*.085,0)),bl,0); b.rotation_euler = q.to_euler(); b.visible_camera = False
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.10,.15,.22,1); bg.inputs[1].default_value = .05 if ON else .045

# ---- terminal
beige = mat('abs',(.36,.31,.215),.5); dark = mat('dk',(.012,.013,.012),.35); keym = mat('key',(.42,.38,.29),.45); key2 = mat('key2',(.13,.12,.10),.45)
tx, ty = -1.22, -.42
def tb(n, s, l, m, b): o = box(n, s, (tx+l[0], ty+l[1], T+l[2]), m, b); return o
tb('base',(.42,.36,.07),(0,.02,.035),beige,.012); tb('crt',(.44,.30,.34),(0,.04,.255),beige,.022); tb('bezel',(.37,.02,.27),(0,-.112,.265),dark,.012)
bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=1,location=(tx,ty-.105,T+.265)); g = bpy.context.object; g.scale = (.172,.022,.122)
import bmesh
g.data.materials.append(mat('glass',(.004,.014,.008),.12,0,(.10,1,.42),.07 if ON else .12,coat=1))
k = g.modifiers.new('c','CAST'); k.cast_type = 'CUBOID'; k.factor = .62
for f in g.data.polygons: f.use_smooth = True
light('AREA',(tx,ty-.16,T+.26),1.3,(.25,1,.5),.25,(math.radians(-80),0,0))
box('kb',(.44,.16,.025),(tx,ty-.30,T+.02),beige,.008,(math.radians(5),0,0))
for r in range(5):
    for c in range(15):
        if r == 0 and 3 < c < 10: continue
        box('k',(.0235,.0235,.012),(tx-.19+c*.0272,ty-.355+r*.0272,T+.034+r*.0024),key2 if c in (0,13,14) else keym,.003)
box('k',(.155,.0235,.012),(tx-.19+6.5*.0272,ty-.355,T+.034),keym,.003)

# ---- telephone
bpy.context.view_layer.update(); tel0 = len(C.objects)
bak = mat('bakelite',(.012,.011,.011),.16,coat=.6); px, py = -.60, -.50; chrome = mat('chr',(.75,.72,.66),.2,1); ivory = mat('iv',(.62,.55,.41),.5)
bpy.ops.mesh.primitive_cube_add(size=1,location=(px,py,T+.055)); o = bpy.context.object; o.scale = (.215,.20,.11); bpy.ops.object.transform_apply(location=False,scale=True)
for v in o.data.vertices:
    if v.co.z > 0: v.co.x *= .62; v.co.y = v.co.y*.5+.035
k = o.modifiers.new('b','BEVEL'); k.width = .022; k.segments = 6; o.data.materials.append(bak)
for f in o.data.polygons: f.use_smooth = True
tilt = math.radians(42); dn = Vector((0,-math.sin(tilt),math.cos(tilt))); dc = Vector((px,py-.052,T+.075))
cyl(.066,.014,dc,bak,(tilt,0,0)); cyl(.058,.005,dc+dn*.009,ivory,(tilt,0,0)); cyl(.022,.008,dc+dn*.014,ivory,(tilt,0,0))
u = Vector((1,0,0)); vv = Vector((0,math.cos(tilt),math.sin(tilt)))
for i in range(10):
    a = math.radians(-30+i*30); cyl(.0085,.003,dc+dn*.0125+u*math.cos(a)*.043+vv*math.sin(a)*.043,bak,(tilt,0,0),bevel=.0005,v=24)
for s in (-1,1): box('cr',(.018,.07,.04),(px+s*.05,py+.035,T+.125),bak,.007)
cyl(.017,.17,(px,py+.035,T+.163),bak,(0,math.pi/2,0),bevel=.006)
for s in (-1,1): cyl(.034,.046,(px+s*.098,py+.03,T+.147),bak,(math.radians(8),0,0),.026,.008)
cu = bpy.data.curves.new('cord','CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .003; sp = cu.splines.new('POLY'); n = 520; sp.points.add(n-1)
for i in range(n):
    t = i/(n-1); a = t*math.pi*2*44
    sp.points[i].co = (px-.115-.10*math.sin(t*math.pi)+.009*math.cos(a), py+.02-.17*math.sin(t*math.pi*.9)+t*.05, T+.02+.10*(1-t)**6+.009*math.sin(a), 1)
o = bpy.data.objects.new('cord',cu); C.objects.link(o); cu.materials.append(bak)

for o in list(C.objects)[tel0:]:
    M = o.matrix_world.copy(); from mathutils import Matrix
    P = Matrix.Translation((px,py,T)) @ Matrix.Scale(1.4,4) @ Matrix.Translation((-px,-py,-T)); o.matrix_world = P @ M
# ---- case folder and papers
man = mat('manila',(.50,.33,.15),.8); pap = mat('paper',(.62,.55,.42),.85); r8 = math.radians
def sheet(sz, loc, rz, m, bend=.004):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=24,y_subdivisions=24,size=1,location=loc,rotation=(0,0,r8(rz))); o = bpy.context.object
    for v in o.data.vertices:
        x, y = v.co.x, v.co.y; v.co = (x*sz[0], y*sz[1], bend*(abs(x*2)**4+abs(y*2)**4)*(1+.7*math.sin(x*9+rz))+.0006*math.sin(y*30+rz))
    k = o.modifiers.new('s','SOLIDIFY'); k.thickness = .0008; o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth = True
for i,(dx,dy,rz) in enumerate(((.03,.02,7),(-.01,.0,-3),(.015,-.005,4),(0,0,1))): sheet((.56,.40),(.06+dx,-.60+dy,T+.004+i*.0045),rz,man if i in (0,3) else pap,.006)
box('tab',(.12,.03,.002),(.18,-.395,T+.021),man,.001,(0,0,r8(1)))
sheet((.21,.29),(.47,-.92,T+.003),-24,pap); sheet((.21,.29),(-.42,-.95,T+.003),15,pap); sheet((.15,.1),(1.05,-.86,T+.003),-9,pap)

# ---- recorder, tea, small things
r = ph('cassette_player',(.80,-.66,T+.05),0,1.9)
r.rotation_euler = (r8(-68),0,r8(-6))
cer = mat('ceramic',(.33,.34,.31),.35,coat=.4); tea = mat('tea',(.05,.018,.006),.08)
mx, my = 1.42,-.62; cyl(.046,.10,(mx,my,T+.052),cer,r2=.05,bevel=.005); cyl(.044,.002,(mx,my,T+.1035),tea,bevel=.0004)
bpy.ops.mesh.primitive_torus_add(major_radius=.03,minor_radius=.0065,location=(mx+.058,my-.01,T+.055),rotation=(math.pi/2,0,r8(-10))); bpy.context.object.data.materials.append(cer)
ph('stationery_supplies',(1.17,-.33,T),20,1.0,['pencilcup','pencil_used','pen_red','pen_fancy'])
ph('mantel_clock_01',(1.47,-.25,T),-14,.85); mg = ph('magnifying_glass_01',(.62,-.86,T+.016),0,.95); mg.rotation_euler = (r8(-90),0,r8(-52)); ph('vintage_lighter',(1.20,-.68,T),30,1.0,['body'])

cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam',cam); C.objects.link(co); S.camera = co
co.location = (0,-4.6,2.05); co.rotation_euler = (math.pi/2,0,0); cam.lens = 36*4.6/4.0; cam.shift_y = -(2.05-1.43)/4.0
if VIEW != 'room':
    def look(l, t, lens, f, focus):
        co.location = l; co.rotation_euler = (Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler(); cam.lens = lens; cam.shift_y = 0
        cam.dof.use_dof = True; cam.dof.aperture_fstop = f; cam.dof.focus_distance = (Vector(focus)-Vector(l)).length
    if VIEW == 'terminal': look((tx,ty-1.05,T+.262),(tx,ty,T+.262),36*.93/.60,2.8,(tx,ty-.12,T+.26))
    if VIEW == 'recorder': look((1.02,-1.62,1.30),(1.10,-.62,T+.10),44,2.0,(.80,-.62,T+.1))
    if VIEW == 'phone': look((px+.36,-1.78,1.22),(px+.36,-.5,T+.13),40,2.0,(px,py-.05,T+.12))
S.render.filepath = OUT; S.render.image_settings.file_format = 'PNG'
from bpy_extras.object_utils import world_to_camera_view as wv
bpy.context.view_layer.update()
def px_(n, *P):
    q = [wv(S,co,Vector(a)) for a in P]; print('ANCHOR', n, [round(v,4) for v in (min(a.x for a in q),1-max(a.y for a in q),max(a.x for a in q),1-min(a.y for a in q))])
px_('cork',(-BW/2,-.027,BZ-BH/2),(BW/2,-.027,BZ+BH/2)); px_('screen',(tx-.172,ty-.125,T+.143),(tx+.172,ty-.125,T+.387)); px_('terminal',(tx-.24,ty-.4,T),(tx+.24,ty,T+.43)); px_('phone',(px-.24,py-.17,T),(px+.2,py,T+.27)); px_('folder',(-.24,-.8,T),(.36,-.39,T)); px_('recorder',(.65,-.75,T),(.95,-.4,T+.24)); px_('lamp',(-.26,-.62,2.4),(.26,-.62,2.55))
bpy.ops.render.render(write_still=True)
