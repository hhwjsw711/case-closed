"""Evidence photographs. blender -b -P art/photos.py -- <outdir> <samples> <name,name|all>
Every person is an invented figure built from primitives and shot against the light."""
import bpy, sys, math, random
from mathutils import Vector
OUT, SPP, WHICH = sys.argv[sys.argv.index('--')+1:][:3]; R = math.radians
def reset(w=760, h=760, exposure=0):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = d.type == 'METAL'
    s.cycles.device = 'GPU'; s.cycles.samples = int(SPP); s.cycles.use_denoising = True; s.cycles.max_bounces = 4; s.cycles.volume_bounces = 0
    s.render.resolution_x = w; s.render.resolution_y = h; s.view_settings.view_transform = 'AgX'; s.view_settings.exposure = exposure; return s
def mat(c, r=.7, e=0, m=0, bump=0, scale=20):
    k = bpy.data.materials.new('m'); k.use_nodes = True; t = k.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*c,1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    if e: b.inputs['Emission Color'].default_value = (*c,1); b.inputs['Emission Strength'].default_value = e
    if bump:
        n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 9
        q = t.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .02
        t.links.new(n.outputs[0], q.inputs['Height']); t.links.new(q.outputs[0], b.inputs['Normal'])
    return k
def smooth(o):
    for f in o.data.polygons: f.use_smooth = True
def ell(l, s, rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, location=l, rotation=rot); o = bpy.context.object; o.scale = s; return o
def cone(l, r1, r2, d, rot=(0,0,0), v=40):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r1, radius2=r2, depth=d, location=l, rotation=rot); return bpy.context.object
def cube(l, s, rot=(0,0,0), m=None, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=l, rotation=rot); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel: k = o.modifiers.new('b','BEVEL'); k.width = bevel; k.segments = 3
    if m: o.data.materials.append(m)
    return o
def fuse(parts, voxel, m, it=6):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1: bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    o = bpy.context.object; r = o.modifiers.new('r','REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new('s','SMOOTH'); s.iterations = it; s.factor = .5; o.data.materials.clear(); o.data.materials.append(m); return o
def person(x=0, y=0, face=0, k='man', h=1.0):
    """Head centre at z=1.62*h. face: degrees, 0 looks along +X."""
    skin = mat((.045,.030,.024),.6); cloth = mat({'pell':(.018,.02,.026),'wren':(.03,.034,.028),'aubry':(.05,.022,.026),'rennie':(.03,.027,.022),'crewe':(.05,.045,.02),'marsh':(.03,.036,.045)}.get(k,(.04,.04,.04)),.9,bump=.35,scale=60)
    hairm = mat({'pell':(.03,.028,.026),'wren':(.06,.03,.012),'aubry':(.012,.010,.010),'rennie':(.16,.14,.12),'crewe':(.20,.19,.18),'marsh':(.09,.04,.015)}.get(k,(.02,.02,.02)),.65,bump=.9,scale=70)
    before = set(bpy.data.objects); fem = k in ('aubry','rennie','marsh'); z = 1.62; j = .9 if fem else 1
    head = [ell((0,0,z+.035),(.098,.076,.10)), ell((.03,0,z-.045),(.070*j,.056*j,.075)), ell((.070,0,z-.096),(.024,.026*j,.021)), ell((.083,0,z+.048),(.018,.044,.014)),
            cone((.097,0,z+.004),.017,.008,.062,(0,R(-20),0)), ell((.105,0,z-.020),(.0115,.012,.009)), ell((.083,0,z-.050),(.014,.022,.008)), ell((.081,0,z-.066),(.013,.020,.008)), ell((.060,0,z-.058),(.030,.036,.040)),
            ell((-.012,.076,z),(.018,.008,.030)), ell((-.012,-.076,z),(.018,.008,.030)), cone((-.015,0,z-.15),.052*j,.047*j,.15,(0,R(-8),0))]
    fuse(head,.0048,skin,9); w = .80 if fem else 1
    body = [ell((-.02,0,z-.38),(.125,.20*w,.20)), ell((-.02,.165*w,z-.275),(.075,.075,.07)), ell((-.02,-.165*w,z-.275),(.075,.075,.07)), cone((-.02,0,z-.225),.13*w,.052,.10), cone((-.02,0,z-.80),.20*w,.15*w,.8),
            cone((-.01,.225*w,z-.52),.042,.062,.50,(R(7),0,0)), cone((-.01,-.225*w,z-.52),.042,.062,.50,(R(-7),0,0)), cone((-.02,.08,z-1.35),.055,.075,.62), cone((-.02,-.08,z-1.35),.055,.075,.62)]
    fuse(body,.013,cloth,6)
    col = cone((-.022,0,z-.172),.088*j,.062*j+.010,.06,(0,R(-12),0)); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    col.data.materials.append(mat((.55,.54,.5),.8) if k == 'pell' else cloth); smooth(col)
    H = lambda *p, v=.006, it=3: fuse(list(p), v, hairm, it)
    if k == 'pell': H(ell((-.018,0,z+.064),(.097,.080,.086)), ell((-.06,0,z+.01),(.058,.070,.075)), v=.005)
    if k == 'wren':
        random.seed(3); H(*[ell((-.022+.092*math.cos(a)*math.cos(b),.084*math.sin(a)*math.cos(b),z+.055+.088*math.sin(b)),(.03,)*3) for a,b in [(random.uniform(0,6.28),random.uniform(-.1,1.5)) for _ in range(46)] if not (math.cos(a) > .55 and b < .75)], v=.007, it=1)
        g = mat((.02,.02,.02),.3)
        for s in (-1,1):
            bpy.ops.mesh.primitive_torus_add(major_radius=.022,minor_radius=.0024,location=(.100,s*.030,z+.014),rotation=(0,R(90),0)); bpy.context.object.data.materials.append(g); cube((.045,s*.066,z+.018),(.11,.003,.004),(0,0,R(-s*8)),g)
    if k == 'aubry': H(ell((-.02,0,z+.05),(.110,.094,.100)), ell((-.045,.064,z-.03),(.062,.030,.085)), ell((-.045,-.064,z-.03),(.062,.030,.085)), ell((-.075,0,z-.03),(.046,.070,.085)))
    if k == 'rennie': H(ell((-.015,0,z+.055),(.102,.086,.094)), ell((-.115,0,z+.035),(.046,.046,.044)))
    if k == 'marsh': H(ell((-.018,0,z+.055),(.106,.090,.097)), ell((-.075,0,z-.06),(.050,.078,.150)), ell((-.085,0,z-.18),(.040,.066,.120)))
    if k == 'crewe':
        H(ell((.050,0,z-.105),(.060,.058,.068)), ell((.052,0,z-.150),(.045,.045,.055)), ell((-.05,0,z+.01),(.058,.074,.06)), v=.006, it=1); c = mat((.02,.024,.034),.9)
        fuse([ell((-.012,0,z+.095),(.108,.098,.042)), cone((-.008,0,z+.072),.092,.095,.045)],.006,c,2); b = ell((.098,0,z+.066),(.050,.060,.007),(0,R(12),0)); b.data.materials.append(c); smooth(b)
    e = bpy.data.objects.new('p',None); bpy.context.collection.objects.link(e)
    for o in set(bpy.data.objects)-before:
        if o != e: o.parent = e
    e.location = (x,y,0); e.rotation_euler[2] = R(face); e.scale = (h,)*3; return e
def light(kind, l, t, e, c=(1,1,1), size=.5):
    d = bpy.data.lights.new('l',kind); d.energy = e; d.color = c
    if kind == 'AREA': d.size = size
    else: d.shadow_soft_size = size
    o = bpy.data.objects.new('l',d); o.location = l; o.rotation_euler = (Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); return o
def cam(l, t, lens=50, f=None, focus=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c',c); o.location = l; o.rotation_euler = (Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler(); c.lens = lens
    if f: c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = (Vector(focus or t)-Vector(l)).length
    bpy.context.collection.objects.link(o); bpy.context.scene.camera = o
def world(c, s):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = (*c,1); b.inputs[1].default_value = s
def sea(z=0, size=60, amp=.12):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=260,y_subdivisions=260,size=size,location=(0,size/2-6,z)); o = bpy.context.object; t = bpy.data.textures.new('n','CLOUDS'); t.noise_scale = .9; t.noise_depth = 4
    d = o.modifiers.new('d','DISPLACE'); d.texture = t; d.strength = amp*2; d.texture_coords = 'GLOBAL'; o.data.materials.append(mat((.012,.02,.024),.12,bump=.5,scale=3)); smooth(o)
def save(n): bpy.context.scene.render.filepath = f'{OUT}/{n}.png'; bpy.ops.render.render(write_still=True); print('DONE', n)

def portrait(k):
    reset(620,760,.35); z = 1.62; warm = k in ('pell','aubry')
    person(0,0,{'pell':-28,'wren':-58,'aubry':200,'rennie':-140,'crewe':-22}[k],k); world((.12,.16,.2),.10); frame = mat((.01,.01,.01))
    # a lit window behind, out of focus
    pane = cube((.12,2.6,1.72),(1.9,.02,1.5),m=mat((.95,.78,.52) if warm else (.62,.75,.85),.5,1.7)); 
    for x in (-.55,.12,.78): cube((x,2.5,1.72),(.06,.05,1.6),m=frame)
    for q in (1.35,2.0): cube((.12,2.5,q),(2,.05,.05),m=frame)
    light('AREA',(.95,1.0,2.0),(0,0,z),13,(1,.86,.66) if warm else (.75,.88,1),.35); light('AREA',(-.95,.75,1.9),(0,0,z),7,(.7,.85,1),.3); light('AREA',(.55,-1.5,1.75),(0,0,z),.35,(1,.85,.7),.8)
    cam((.02,-1.75,1.60),(.0,0,1.565),104,1.1,(0,-.05,1.62)); save(k)
def ladder():
    reset(900,700,.5); world((.55,.62,.68),.55); sea(-.95); wood = mat((.09,.07,.05),.85,bump=.9,scale=9); iron = mat((.05,.035,.028),.7,bump=.6,scale=40)
    for i in range(9): cube((-1.5+i*.36,.0,.02),(.33,1.7,.08),(0,0,R(random.uniform(-.6,.6))),wood,.012)
    for s in (-1,1): cone((s*.27+.1,.95,.05),.022,.022,2.4,v=20).data.materials.append(iron)
    for i in range(7): cone((.1,.95,-.95+i*.27),.016,.016,.54,(0,R(90),0),16).data.materials.append(iron)
    for x in (-1.3,1.5): cone((x,.8,-.5),.11,.12,2.3).data.materials.append(wood)
    cone((-.62,.86,.55),.02,.02,1.1).data.materials.append(iron); cone((-.62+.36,.86,1.05),.02,.02,1.5,(0,R(90),0)).data.materials.append(iron)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=70,y_subdivisions=90,size=1,location=(0,0,0)); o = bpy.context.object
    for v in o.data.vertices:
        u, w = v.co.x, v.co.y*1.35; fold = .035*math.sin(u*19+w*3)+.02*math.sin(u*41); a = max(-1,min(1,w/.10)); v.co = (-.18+u*(.46+.05*math.cos(w*4)), .86+(.055*math.sin(a*1.57))+fold*min(1,abs(w)*3)*(1 if w>0 else -1), 1.09-abs(w)*(.98 if w<0 else .8)+.02*math.cos(a*1.57)+.02*math.sin(u*9))
    o.modifiers.new('s','SOLIDIFY').thickness = .018; ss = o.modifiers.new('ss','SUBSURF'); ss.levels = ss.render_levels = 1; o.data.materials.append(mat((.20,.15,.10),.95,bump=.5,scale=70)); smooth(o)
    sh = mat((.015,.012,.012),.3); fuse([ell((.12,.86,.10),(.045,.125,.032)), ell((.12,.94,.125),(.038,.06,.05)), ell((.12,.77,.095),(.040,.06,.026))],.006,sh,4); cube((.12,.95,.072),(.055,.06,.03),m=sh)
    light('AREA',(4,9,3),(0,0,.5),900,(1,.85,.68),3); light('AREA',(-3,-3,4),(0,.5,.5),60,(.6,.75,1),3); cam((1.15,-1.9,1.55),(-.05,.95,.52),36,5.6,(-.1,.86,.7)); save('ladder')
def watch():
    reset(760,760,.35); world((.3,.36,.42),.25); wood = mat((.055,.042,.032),.35,bump=1,scale=7)
    for i in range(6): cube((-.13+i*.052,0,-.01),(.049,.5,.02),m=wood,bevel=.002)
    gold = mat((.62,.42,.18),.25,m=1); ink = mat((.01,.01,.01),.5)
    cone((0,0,.006),.0195,.0205,.007,v=96).data.materials.append(gold); cone((0,0,.0102),.0178,.0178,.0006,v=96).data.materials.append(mat((.72,.68,.56),.6))
    bpy.ops.mesh.primitive_torus_add(major_radius=.0188,minor_radius=.0014,major_segments=96,location=(0,0,.0104)); bpy.context.object.data.materials.append(gold)
    cone((.0225,0,.006),.0022,.0022,.004,(0,R(90),0)).data.materials.append(gold)
    for i in range(1,13):
        a = R(90-30*i); bpy.ops.object.text_add(location=(.0137*math.cos(a),.0137*math.sin(a),.0107)); o = bpy.context.object; o.data.body = str(i); o.data.size = .0052; o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'; o.data.extrude = .00005; o.data.materials.append(ink)
    for ang, L, w in ((90-(1+40/60)*30,.0085,.0012),(90-240,.0125,.0008)):
        a = R(ang); cube((math.cos(a)*L*.42,math.sin(a)*L*.42,.0113),(L,w,.0003),(0,0,a),ink)
    random.seed(5); crack = mat((.9,.92,.95),.1)
    for i in range(9):
        a = R(200+random.uniform(-60,60)); x, y = .005, .004
        for q in range(5): nx, ny = x+.0037*math.cos(a), y+.0037*math.sin(a); cube(((x+nx)/2,(y+ny)/2,.0121),(.0038,.00013,.0001),(0,0,a),crack) if nx*nx+ny*ny < .0175**2 else None; x, y = nx, ny; a += random.uniform(-.5,.5)
    lea = mat((.05,.022,.010),.6,bump=.6,scale=300)
    for s, L in ((1,.075),(-1,.03)):
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=8,y_subdivisions=40,size=1); o = bpy.context.object
        for v in o.data.vertices: q = v.co.y+.5; edge = .003*math.sin(v.co.x*40) if q > .98 and s < 0 else 0; v.co = (v.co.x*.015+.018*q*q*s, s*(.0195+q*L+edge), .004+.007*math.sin(q*3.4)*(1 if s > 0 else .5))
        o.modifiers.new('s','SOLIDIFY').thickness = .002; o.data.materials.append(lea); smooth(o)
    light('AREA',(-.25,.3,.3),(0,0,0),2.6,(.75,.88,1),.12); light('AREA',(.3,-.1,.2),(0,0,0),1.1,(1,.75,.5),.08); cam((.018,-.075,.155),(.002,.006,.004),58,7,(0,0,.01)); save('watch')
def team():
    reset(960,660,.45); world((.62,.68,.72),.95); sea(-.5,60,.06); st = mat((.16,.15,.14),.9,bump=.8,scale=12)
    cube((0,1.0,-.1),(9,3.4,.2),m=st)
    for x in (-2.3,2.5): cone((x,2.1,.28),.10,.13,.55).data.materials.append(mat((.02,.02,.02),.5))
    brass = mat((.12,.08,.04),.3,m=1); cube((-1.18,1.1,.55),(.8,.5,1.1),m=mat((.02,.012,.008),.5),bevel=.02)
    for i in range(5):
        bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.16-.015*i,depth=.04,location=(-1.42+i*.12,.83,.72+.10*(i%2)),rotation=(R(90),0,0)); bpy.context.object.data.materials.append(brass)
    person(-.42,.9,-78,'marsh',.97); person(.02,1.0,-104,'wren',1.03); person(1.12,1.0,-92,'pell',1.06)
    light('AREA',(5,8,5),(0,1,1),900,(1,.88,.7),3); light('AREA',(-4,-5,4),(0,1,1),12,(.8,.9,1),4); cam((.05,-3.7,1.45),(.05,1,1.28),62,5,(0,1,1.4)); save('team')
J = {'ladder':ladder,'watch':watch,'team':team,**{k:(lambda k=k: portrait(k)) for k in ('pell','wren','aubry','rennie','crewe')}}
for n in (J if WHICH == 'all' else WHICH.split(',')): J[n]()
