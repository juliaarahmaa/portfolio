"""Offline studio renders. Run with bpy 5.2 and then node scripts/desk-assets.mjs."""
import math
import sys
from math import pi, sin, cos
from pathlib import Path
import random
import bpy
from mathutils import Vector

random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 24
scene.cycles.max_bounces = 6
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.threads_mode = "FIXED"
scene.render.threads = 6
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world = bpy.data.worlds.new("Softbox")
scene.world.color = (0.53, 0.52, 0.52)
scene.view_settings.exposure = -0.43

def material(name, color, rough=0.36, metal=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    rgb = [((int(color[i:i+2],16)/255+0.055)/1.055)**2.4 for i in (0,2,4)]
    shader = m.node_tree.nodes.get("Principled BSDF")
    shader.inputs['Base Color'].default_value = rgb+[1]
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metal
    return m

def mesh(points, faces, mat, smooth=True):
    data = bpy.data.meshes.new(mat.name)
    data.from_pydata(points,[],faces)
    data.update()
    o = bpy.data.objects.new(mat.name,data)
    scene.collection.objects.link(o)
    data.materials.append(mat)
    if smooth:
        data.polygons.foreach_set("use_smooth",[True]*len(faces))
    return o

def surface(fn,mat,u=56,v=30):
    pts=[fn(i/u,j/v) for j in range(v+1) for i in range(u+1)]
    faces=[(k,k+1,k+u+2,k+u+1) for j in range(v) for i in range(u) for k in (j*(u+1)+i,)]
    return mesh(pts,faces,mat)

def egg(p,d,m,rot=(0,0,0),power=1,patch=None):
    def pos(a,b):
        def t(k): return math.copysign(abs(k)**power,k)
        a*=pi*2
        b=(b-.5)*pi
        return (t(cos(a)*cos(b))*d[0],t(sin(a)*cos(b))*d[1],t(sin(b))*d[2])
    ob=surface(pos,m,520 if patch else 40,280 if patch else 22)
    ob.location=p
    ob.rotation_euler=rot
    if patch:
        ob.data.materials.append(black)
        for face in ob.data.polygons:
            if patch(*face.center): face.material_index=1
    return ob

def curve(coords,r,mat):
    data=bpy.data.curves.new("Curve","CURVE")
    data.dimensions='3D'
    data.bevel_depth=r
    data.bevel_resolution=5
    s=data.splines.new("BEZIER")
    s.bezier_points.add(len(coords)-1)
    for k,p in zip(s.bezier_points,coords):
        k.co=p
        k.handle_left_type=k.handle_right_type="AUTO"
    o=bpy.data.objects.new("Stroke",data)
    scene.collection.objects.link(o)
    data.materials.append(mat)
    for point in (coords[0],coords[-1]): egg(point,(r,r,r),mat)
    return o

def aim(ob,point):
    ob.rotation_euler=(Vector(point)-ob.location).to_track_quat("-Z","Y").to_euler()

def light(pos,power,size,tone=(1,1,1),y=None):
    d=bpy.data.lights.new('Area','AREA')
    d.energy=power
    d.size=size
    d.color=tone
    if y:
        d.shape='RECTANGLE'
        d.size_y=y
    lamp=bpy.data.objects.new('Lamp',d)
    scene.collection.objects.link(lamp)
    lamp.location=pos
    aim(lamp,(0,0,1))

def render(name,width,height,span,center,position):
    d=bpy.data.cameras.new("Lens")
    d.type='ORTHO'
    d.ortho_scale=span
    camera=bpy.data.objects.new("Camera",d)
    scene.collection.objects.link(camera)
    camera.location=position
    aim(camera,(0,0,center))
    scene.camera=camera
    scene.render.resolution_x=width
    scene.render.resolution_y=height
    scene.render.filepath=str(Path('tools',name+'.png').resolve())
    bpy.ops.render.render(write_still=True)

light((-3.8,-4.5,5.1),630,3.8,(1,.93,.86))
light((3,-1.5,4.8),270,3.2,(.84,.91,1))
light((1.2,2.3,4.6),475,2.6,(1,.95,.89))
white=material('Milk','fffaf0',.41)
black=material('Patches','292529',.39)
shoe=material('Hooves','282429',.29)
eyes=material('Onyx','130e12',.16)
pink=material('Ear','ecb097',.51)
muzzle=material('Muzzle','ffdec7',.47)
horn=material('Horn','dbc09b',.44)

def cow(happy):
    # A seated, arms-crossed calf. The legs and arms move apart when excited.
    def body_patch(x,y,z):
        return (x+.7)**2+(y-.04)**2+(z-.1)**2 < .105 or (x-.65)**2+(y-.21)**2+(z+.12)**2<.085 or (x+.47)**2+(y+.34)**2+(z+.32)**2<.019
    egg((0,.055,.654),(.661,.541,.671),white,power=.91,patch=body_patch)
    curve([(-.54,.11,.32),(-.81,.08,.31),(-.88,.04,.54)],.04,white)
    egg((-.887,.041,.588),(.071,.076,.128),black,(0,.33,0))
    for s in (-1,1):
        egg((s*.23,-.476,.365),(.198,.237,.35),white,(-.36,s*.05,0),.85)
        egg((s*.235,-.593,.137),(.158,.193,.145),shoe,(.19,0,0),.76)
        if happy:
            egg((s*.624,-.214,.882),(.167,.16,.39),white,(.2,s*.69,0))
            egg((s*.856,-.303,1.127),(.141,.146,.136),shoe,power=.84)
        else:
            egg((s*.402,-.396,.73),(.172,.184,.365),white,(-.9,s*.87,0))
            egg((s*.239,-.611,.696),(.258,.179,.164),white,(0,s*.23,0))
            egg((s*.082,-.694,.663),(.112,.135,.126),shoe,power=.83)
    def face_patch(x,y,z):
        return (x<-.21+.038*sin(16*y) and z>.185+.14*cos(9*x)+.042*cos(21*y)) or (x>.43 and z>.23+.11*cos(6*y))
    egg((0,-.061,1.438),(.726,.622,.682),white,power=.9,patch=face_patch)
    for s in (-1,1):
        egg((.746*s,-.028,1.735),(.236,.112,.142),black,(0,-s*.42,.04),.94)
        egg((.771*s,-.12,1.729),(.158,.041,.085),muzzle,(0,-s*.42,.04))
        egg((.428*s,-.006,1.999),(.093,.112,.188),horn,(0,s*.476,0))
        if happy:
            curve([(.122*s,-.683,1.549),(.229*s,-.675,1.621),(.336*s,-.635,1.568)],.025,black)
            egg((.436*s,-.574,1.409),(.103,.029,.055),pink,(0,0,s*.47))
        else:
            egg((.229*s,-.662,1.539),(.066,.045,.087),eyes)
            egg((.229*s-.014,-.704,1.568),(.012,.008,.012),white)
            curve([(.103*s,-.707,1.59),(.225*s,-.684,1.637),(.356*s,-.607,1.666)],.043,black)
    egg((0,-.542,1.183),(.566,.318,.308),muzzle,power=.88)
    for s in (-1,1):
        egg((.164*s,-.853,1.262),(.039,.013,.026),black,(0,.48*s,0))
    d=.066 if happy else -.032
    curve([(-.127,-.839,1.067+d),(0,-.842,1.067),(.127,-.839,1.067+d)],.0145,black)
    render("calf-smile" if happy else "calf",520,566,2.49,1.01,(-4.1,-10,3.58))

def tea():
    glass=material("Clear cup","fff9f3",.106)
    bsdf=glass.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs["Transmission Weight"].default_value=1
    bsdf.inputs["IOR"].default_value=1.47
    milk=material('Milk tea','e4b37e',.32)
    foam=material("Milk film","f6e1be",.56)
    straw=material("Straw","4b3432",.28)
    wrapper=material('Label','392327',.48)
    light((-2.25,-1.5,2.25),107,.36,y=3.5)
    light((2,-1.5,2.5),71,.25,y=3.5)
    # Transparent rolled rim and base, smooth milk tea, fine beads of moisture.
    def lathe(profile,mat,center=(0,0,0),slope=0):
        def pt(a,i):
            r,z=profile[round(i*(len(profile)-1))]
            return r*cos(a*2*pi),r*sin(a*2*pi),z
        ob=surface(pt,mat,112,len(profile)-1)
        ob.location=center
        ob.rotation_euler.y=slope
    lathe([(0,.016),(.407,.016),(.423,.023),(.428,.047),(.43,.108),(.592,1.89),(.599,1.931),(.62,1.943),(.624,1.948),(.624,1.955),(.62,1.966),(.59,1.966),(.582,1.94),(.415,.09),(.408,.06),(0,.06)],glass)
    lathe([(0,.065),(.401,.065),(.413,.078),(.568,1.84),(.569,1.87),(.565,1.877),(.535,1.87),(0,1.87)],milk)
    lathe([(.57,1.872),(.571,1.888),(.53,1.887),(0,1.884)],foam)
    lathe([(.615,1.965),(.636,1.962),(.64,1.971),(.631,1.977),(0,1.975)],glass)
    lathe([(.05,0),(.05,.61),(.049,.615),(.041,.615),(.041,.003)],straw,(.128,.09,1.81),.244)
    for i in range(380):
        theta=random.uniform(-pi+.16,-.15)
        z=random.uniform(.128,1.89)
        r=.422+.09*z
        radius=random.uniform(.001,.009)
        if not (1.01<z<1.33 and abs(theta+pi/2)<.62):
            egg((r*cos(theta),r*sin(theta),z),(radius,radius,radius*1.17),glass)
    def tag(a,b):
        t=(a-.5)*1.205
        z=1.02+.263*b
        r=.433+.09*z
        return r*sin(t),-r*cos(t),z
    surface(tag,wrapper,52,4)
    font=bpy.data.curves.new("Brand","FONT")
    font.body="Teazzi"
    font.align_x="CENTER"
    font.align_y="CENTER"
    font.shear=.17
    font.size=.211
    font.extrude=.001
    font.materials.append(white)
    brand=bpy.data.objects.new("Teazzi",font)
    scene.collection.objects.link(brand)
    brand.rotation_euler.x=pi/2+.09
    brand.location=(0,-.546,1.154)
    render("milk-tea",372,660,2.59,1.22,(0,-10,4.36))

def keepsake():
    # Rounded acrylic with a tinted core and long specular edge lights.
    glass=material("Acrylic","fff7ee",.087)
    shader=glass.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Transmission Weight"].default_value=.79
    shader.inputs["IOR"].default_value=1.455
    light((-2.5,-3,2),161,.32,y=4)
    light((2,1.3,3.2),169,.44,y=4.5)
    scene.world.color=(.85,.84,.83)
    for d,r,m in [(1,.29,glass),(.84,.25,material("Inside","ffe9ec",.26,.15))]:
        bpy.ops.mesh.primitive_cube_add(size=2*d, location=(0,0,1))
        cube=bpy.context.object
        cube.data.materials.append(m)
        edge=cube.modifiers.new("Radius","BEVEL")
        edge.width=r
        edge.segments=16
        cube.modifiers.new("Normals","WEIGHTED_NORMAL")
    render("acrylic",470,470,2.91,1,(4.55,-10,4.75))

if "acrylic" in sys.argv:
    keepsake()
elif "tea" in sys.argv:
    tea()
else:
    cow("smile" in sys.argv)
