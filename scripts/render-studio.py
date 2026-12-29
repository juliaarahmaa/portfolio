"""Render the two views of Julia's studio in metres. Offline only, using bpy 5.2."""

import json
import math
import random
import sys
from math import cos, pi, sin
from pathlib import Path

import bpy as b
from mathutils import Euler, Vector

random.seed(17)
tall = "portrait" in sys.argv
final = "final" in sys.argv
b.ops.wm.read_factory_settings(use_empty=True)
scene = b.context.scene
scene.world = b.data.worlds.new("Sky")
scene.world.color = (0.21, 0.31, 0.54)
scene.render.engine = "CYCLES"
scene.cycles.samples = 12 if final else 3
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.cycles.diffuse_bounces = 2
scene.cycles.glossy_bounces = 2
scene.cycles.sample_clamp_indirect = 3
scene.render.threads_mode = "FIXED"
scene.render.threads = 7
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = -0.96
scene.render.resolution_percentage = 100
width = (1200 if tall else 2160) if final else (560 if tall else 1040)
aspect = 0.55 if tall else 16 / 9
scene.render.resolution_x = width
scene.render.resolution_y = round(width / aspect)
data = b.data.cameras.new("Camera")
data.sensor_fit = "HORIZONTAL"
eye = 1.68
back = 0.82
field = 2.70 if tall else 6.4
distance = 4.34
top = 3.20 if tall else 2.58
data.lens = 36 * distance / field
data.shift_y = (top - eye) / field - 0.5 / aspect
cam = b.data.objects.new("Camera", data)
scene.collection.objects.link(cam)
cam.location = (0, back - distance, eye)
cam.rotation_euler[0] = pi / 2
scene.camera = cam


def linear(color):
    return [
        ((int(color[i : i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (0, 2, 4)
    ]


def paint(name, color, rough=0.51, metal=0, grain=0, scale=90, glow=0):
    m = b.data.materials.new(name)
    nodes = m.node_tree.nodes
    link = m.node_tree.links.new
    shader = nodes.get("Principled BSDF")
    c = linear(color)
    shader.inputs["Base Color"].default_value = c + [1]
    shader.inputs["Roughness"].default_value = rough
    shader.inputs["Metallic"].default_value = metal
    if glow:
        shader.inputs["Emission Color"].default_value = c + [1]
        shader.inputs["Emission Strength"].default_value = glow
    if grain:
        noise = nodes.new("ShaderNodeTexNoise")
        coord = nodes.new("ShaderNodeTexCoord")
        xyz = coord.outputs["Object"]
        if name.startswith("Oak"):
            stretch = nodes.new("ShaderNodeVectorMath")
            stretch.operation = "MULTIPLY"
            stretch.inputs[1].default_value = (0.36, 6, 8)
            link(xyz, stretch.inputs[0])
            xyz = stretch.outputs[0]
            noise.inputs["Distortion"].default_value = 0.53
        link(xyz, noise.inputs[0])
        noise.inputs["Scale"].default_value = scale
        noise.inputs["Detail"].default_value = 3
        ramp = nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = [v * (1 - grain) for v in c] + [1]
        ramp.color_ramp.elements[1].color = [v * (1 + grain) for v in c] + [1]
        link(noise.outputs["Fac"], ramp.inputs[0])
        link(ramp.outputs[0], shader.inputs["Base Color"])
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.23
        bump.inputs["Distance"].default_value = 0.0012
        link(noise.outputs[0], bump.inputs["Height"])
        link(bump.outputs[0], shader.inputs["Normal"])
    return m


wall = paint("Plaster", "e4c7b9", 0.8, 0, 0.14, 70)
cream = paint("Ivory", "fff0da", 0.37)
china = paint("Enamel", "fff3de", 0.19)
white = paint("Matte", "fffaf3", 0.6)
oak = paint("Oak", "d79661", 0.44, 0, 0.72, 6)
pine = paint("Oak pale", "e5b585", 0.44, 0, 0.65, 7)
nut = paint("Oak dark", "874a32", 0.42, 0, 0.6, 8)
brass = paint("Bronze", "d79b51", 0.26, 0.8)
gold = paint("Gold", "ffa939", 0.22, 0.83)
pink = paint("Lacquer", "d16969", 0.25)
rose = paint("Rose velvet", "cc7774", 0.74, 0, 0.58, 155)
blush = paint("Boucle", "f1c0ae", 0.88, 0, 0.65, 177)
flax = paint("Flax", "f7e3c7", 0.85, 0, 0.5, 155)
sage = paint("Sage", "8d9a75", 0.8, 0, 0.57, 170)
rust = paint("Terracotta", "b64f3b")
red = paint("Bordeaux", "7f302d", 0.4, 0, 0.24)
plum = paint("Plum", "542339")
straw = paint("Butterscotch", "ecac4a")
card = paint("Card", "d09a62")
ink = paint("Graphite", "25222a", 0.4)
black = paint("Black", "0d1016", 0.24)
blue = paint("Ocean", "4a6c84")
green = paint("Forest", "274e42")
leafm = [paint("Leaf", c, 0.39) for c in ["53794c", "75923e", "325835", "99ae59"]]
flower = [paint("Tulip", c, 0.4) for c in ["e94e57", "fa9292", "ffa27e", "ffefe0"]]
glow = paint("Frosted bulb", "ffb956", 0.23, 0, 0, 90, 4)
coffee = paint("Coffee", "3d1f15", 0.2)


def obj(data, location, rot=(0, 0, 0), mat=None, parent=None):
    ob = b.data.objects.new(data.name, data)
    scene.collection.objects.link(ob)
    if parent:
        ob.parent = parent
    ob.location = location
    if hasattr(rot, "to_euler"):
        rot = rot.to_euler()
    ob.rotation_euler = rot
    if mat:
        ob.data.materials.append(mat)
    return ob


def mesh(v, f, m, p=(0, 0, 0), r=(0, 0, 0), parent=None, smooth=False):
    data = b.data.meshes.new(m.name)
    data.from_pydata(v, [], f)
    data.update()
    if smooth:
        data.polygons.foreach_set("use_smooth", [True] * len(f))
    return obj(data, p, r, m, parent)


def box(p, d, m, radius=0, rot=(0, 0, 0), par=None):
    x, y, z = [a * 0.5 for a in d]
    vs = [
        (i * x, j * y, k * z)
        for k in [-1, 1]
        for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ]
    fs = [(3, 2, 1, 0), (4, 5, 6, 7)] + [
        (i, (i + 1) % 4, (i + 1) % 4 + 4, i + 4) for i in range(4)
    ]
    ob = mesh(vs, fs, m, p, rot, par)
    if radius:
        mod = ob.modifiers.new("Rounded edges", "BEVEL")
        mod.width = radius
        mod.segments = 6 if radius > 0.02 else 3
        mod.harden_normals = True
        ob.modifiers.new("Normals", "WEIGHTED_NORMAL")
    return ob


def group(p, rot=(0, 0, 0), scale=1):
    ob = b.data.objects.new("Assembly", None)
    scene.collection.objects.link(ob)
    ob.location = p
    ob.rotation_euler = rot
    ob.scale = (scale,) * 3
    return ob


def surface(fn, u, v, m, p=(0, 0, 0), rot=(0, 0, 0), par=None, wrap=False):
    pts = [fn(i / u, j / v) for j in range(v + 1) for i in range(u + 1)]
    faces = [
        (i, i + 1, i + u + 2, i + u + 1)
        for j in range(v)
        for i in range(j * (u + 1), j * (u + 1) + u)
    ]
    return mesh(pts, faces, m, p, rot, par, True)


def lathe(p, profile, m, par=None, rot=(0, 0, 0), n=36):
    rings = [
        (rad * cos(i * 2 * pi / n), rad * sin(i * 2 * pi / n), z)
        for rad, z in profile
        for i in range(n)
    ]
    faces = [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    ob = mesh(
        rings,
        [
            tuple(j * n + k for k in face)
            for j in range(len(profile) - 1)
            for face in faces
        ],
        m,
        p,
        rot,
        par,
        True,
    )
    return ob


def tube(a, c, r, m, par=None, end=None):
    v = Vector(c) - Vector(a)
    l = v.length
    end = r if end is None else end
    return lathe(
        a,
        [(0, 0), (r * 0.95, 0), (r, 0.001), (end, l - 0.001), (end * 0.95, l), (0, l)],
        m,
        par,
        v.to_track_quat("Z", "Y"),
        24,
    )


def path(coords, r, m, par=None, loop=False):
    cv = b.data.curves.new("Cord", "CURVE")
    cv.dimensions = "3D"
    cv.bevel_depth = r
    cv.bevel_resolution = 3
    cv.resolution_u = 8
    spline = cv.splines.new("BEZIER")
    spline.bezier_points.add(len(coords) - 1)
    for bp, pt in zip(spline.bezier_points, coords):
        bp.co = pt
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    spline.use_cyclic_u = loop
    return obj(cv, (0, 0, 0), mat=m, parent=par)


def ball(p, d, m, par=None, rot=(0, 0, 0), power=1):
    def f(a, z):
        def sp(v):
            return math.copysign(abs(v) ** power, v)

        t = a * 2 * pi
        w = (z - 0.5) * pi
        return d[0] * sp(cos(t) * cos(w)), d[1] * sp(sin(t) * cos(w)), d[2] * sp(sin(w))

    return surface(f, 32, 20, m, p, rot, par)


def label(p, s, size, m, par=None, r=(pi / 2, 0, 0)):
    data = b.data.curves.new("Type", "FONT")
    data.body = s
    data.size = size
    data.extrude = 0.0009
    data.align_x = "CENTER"
    data.align_y = "CENTER"
    return obj(data, p, r, m, par)


def light(p, target, energy, color, length, kind="AREA", height=None):
    la = b.data.lights.new("Light", kind)
    la.color = color
    la.energy = energy
    if kind == "AREA":
        la.size = length
        if height:
            la.shape = "RECTANGLE"
            la.size_y = height
    elif kind == "SUN":
        la.angle = length
    else:
        la.shadow_soft_size = length
    return obj(la, p, (Vector(target) - Vector(p)).to_track_quat("-Z", "Y"))


# A west-facing window just off the left of the desk.
left = -2.45
box((0, 0.88, 1.57), (5, 0.12, 3.5), wall)
box((2.56, -1, 1.57), (0.13, 4, 3.5), wall)
box((left, -0.62, 0.25), (0.12, 3, 0.5), wall)
box((left, 0.65, 1.65), (0.12, 0.34, 2.44), wall)
box((left, -2.2, 1.65), (0.12, 1.3, 2.44), wall)
box((left, -0.5, 2.85), (0.12, 2.6, 0.47), wall)
for y in [0.45, -0.4, -1.56]:
    box((left, y, 1.56), (0.16, 0.047, 2.24), cream, 0.005)
for z in [0.49, 1.78, 2.6]:
    box((left, -0.55, z), (0.15, 2.1, 0.046), cream, 0.006)
sill_edge = -2.292
sill_depth = 0.213
box((sill_edge - sill_depth / 2, -0.57, 0.5), (sill_depth, 2.23, 0.054), pine, 0.01)
box((0, 0.78, 0.064), (5, 0.05, 0.128), cream, 0.008)
for x in [-2.37, 2.46]:
    box((x, -1, 0.06), (0.05, 3.6, 0.12), cream, 0.008)
for i in range(20):
    box(
        (0, 0.75 - i * 0.19, -0.036),
        (6, 0.189, 0.07),
        random.choice([oak, pine, pine]),
        0.002,
    )


# Keep the deepest fold in front of the sill, including the maximum gust.
rail = -2.108
fold = 0.05
gather = 0.016
bow = 0.052
gust_travel = 0.032
assert rail - fold - gather - bow - gust_travel > sill_edge


def curtain(t, v):
    a = t * 16 * pi
    z = 0.022 + 2.69 * v + 0.012 * cos(a * 1.5) * (1 - v)
    x = rail + fold * cos(a + 0.22 * v) + gather * sin(a / 2) - bow * sin(v * pi)
    return x, 0.617 - t * (0.61 - v * 0.19) + 0.086 * sin(v * pi) + 0.019 * sin(a), z


drape = surface(curtain, 158, 52, flax)
tube((rail, -1.75, 2.73), (rail, 0.72, 2.73), 0.022, brass)
light((-2.53, -0.74, 1.92), (0, 0.29, 1.16), 142, (1, 0.93, 0.81), 1.65, height=1.96)
light((-4, -2.55, 1.58), (0, 0, 0), 16, (1, 0.775, 0.53), 0.068, "SUN")
light((-1.2, -3.2, 2.8), (0, 0, 0.8), 66, (0.91, 0.935, 1), 3)
light((1.7, 0.1, 2.67), (0.6, 0.4, 0.6), 18, (1, 0.72, 0.52), 2)


# Scalloped woven rug
def rug(t, v):
    a = t * 2 * pi
    radius = 0.976 + 0.024 * cos(a * 32)
    return (1.95 * v * radius * cos(a) - 0.28, 1.11 * v * radius * sin(a) - 0.89, 0.012)


surface(rug, 384, 2, flax)
for rr in [0.91, 0.934]:
    path([rug(i / 192, rr) for i in range(192)], 0.005, rose, loop=True)

# Writing desk and fluted pedestal
W = 2.24 if tall else 2.65
desk = 0.78
box((0, -0.065, desk - 0.045), (W, 1.06, 0.09), pine, 0.028)
box((0, -0.015, 0.675), (W - 0.11, 0.92, 0.068), cream, 0.022)
ped = -W / 2 + 0.355
box((ped, -0.024, 0.346), (0.537, 0.855, 0.605), cream, 0.037)
box((ped, -0.024, 0.04), (0.473, 0.8, 0.08), nut, 0.012)
for z in [0.155, 0.346, 0.537]:
    box((ped, -0.46, z), (0.517, 0.068, 0.184), pine, 0.011)
    for i in range(20):
        tube(
            (ped - 0.235 + i * 0.0247, -0.491, z - 0.087),
            (ped - 0.235 + i * 0.0247, -0.491, z + 0.087),
            0.0115,
            pine,
        )
    tube((ped, -0.49, z), (ped, -0.542, z), 0.017, brass)
    ball((ped, -0.544, z), (0.034, 0.015, 0.034), brass)
for y in [-0.43, 0.36]:
    tube((W / 2 - 0.113, y, 0), (W / 2 - 0.177, y, 0.67), 0.033, nut, end=0.061)
    tube((W / 2 - 0.113, y, 0), (W / 2 - 0.12, y, 0.083), 0.035, brass, end=0.038)

# Dimensions in millimetres from the silver iMac reference. The display is
# upright so that HTML pixels and the camera projection share a flat plane.
unit = (1.57 if tall else 1.84) / 1000
my = 0.145
mac = group((0, my, desk), scale=unit)
aluminium = paint("Aluminium", "d9e4f1", 0.38, 0.61, 0.025, 0.78, 0.40)
trim = paint("Porcelain", "f5faff", 0.25, 0.08, glow=0.66)
chin = paint("Satin silver", "dde6f2", 0.38, 0.37, glow=0.37)
lens = paint("Camera", "0c172b", 0.13, 0.3)
keycap = paint("Keycap", "f4f6fa", 0.42, glow=0.24)
rubber = paint("Rubber", "8d939c", 0.68)
# The base bends into a stand behind the panel. Each strip follows the
# cross section of the folded sheet, keeping highlight edges continuous.
def bracket():
    profile = [(-68, 2.3), (54, 2.3)]
    for i in range(1, 17):
        a = i * 105 * pi / (16 * 180)
        profile.append((54 + 25 * sin(a), 27.3 - 25 * cos(a)))
    profile.append((16, 184))
    vertices = [(x,y,z) for y,z in profile for x in (-64.87,64.87)]
    faces = [(i, i+1, i+3, i+2) for i in range(0,len(vertices)-2,2)]
    support = mesh(vertices, faces, aluminium, parent=mac, smooth=True)
    sheet = support.modifiers.new("Sheet", "SOLIDIFY")
    sheet.thickness = 4.8
    sheet.offset = 1
    edge = support.modifiers.new("Soft edge", "BEVEL")
    edge.width = 1.2
    edge.segments = 4
    support.modifiers.new("Normals", "WEIGHTED_NORMAL")

bracket()
box((0, -4, 1.25), (126, 138, 2.5), rubber, 1.1, par=mac)
tube((-64.87, 15, 183), (64.87, 15, 183), 6, aluminium, mac)
box((0, 6.65, 273), (546.5, 10.8, 376), aluminium, 4.9, par=mac)
box((0, 0.84, 300.75), (546.1, 1.95, 320.3), trim, 0.95, par=mac)
box((0, 0.89, 112.85), (546.1, 1.95, 55.25), chin, 0.97, par=mac)
sw = 520.54
sh = sw * 9 / 16
center = 301.5
box((0, -0.19, center), (sw + 2.1, 0.55, sh + 2.1), ink, 0.2, par=mac)
box((0, -0.52, center), (sw, 0.26, sh), black, 0.11, par=mac)
for radius, y, mat in [(3.6, -0.26, ink), (2.4, -0.45, lens)]:
    tube((0, y, 454.3), (0, y+0.2, 454.3), radius, mat, mac)
ball((-0.76, -0.54, 455.3), (0.52, 0.05, 0.52), white, mac)
light((0, my - 0.05, 1.19), (0, -0.27, 0.78), 2, (0.8, 0.84, 1), 0.48)

# Report the HTML screen rectangle as percentages of the render, not of the viewport.
def screen_rectangle():
    factor = distance / (my - 0.65 * unit - cam.location.y)
    w = unit * sw * factor / field
    h = unit * sh * factor * aspect / field
    y = ((top-eye) + (eye-desk-center*unit) * factor) * aspect / field
    return [round(v * 100, 4) for v in ((1-w)/2, y-h/2, w, h)]

print("Screen left, top, width, height", screen_rectangle(), flush=True)

# Low aluminium keyboard, white keycaps, and a matching curved mouse.
kb = group((0, -0.286, desk), (0.033, 0, 0), 0.00184)
box((0, 0, 5.5), (278.3, 114.9, 7.2), aluminium, 3.5, par=kb)
box((0,0,9), (272,110,0.7), rubber, 0.25, par=kb)
legends = ["", " ZXCVBNM,./", " ASDFGHJKL;", " QWERTYUIOP", " 1234567890", ""]
for row in range(6):
    spans = [
        [1.4, 1, 1, 1.25, 5.2, 1.25, 1, 1, 1, 1],
        [2.2] + [1]*10 + [2.2],
        [1.75] + [1]*11 + [1.65],
        [1.5] + [1]*12 + [1],
        [1]*13 + [1.5],
        [1]*14,
    ][row]
    pitch = 269 / sum(spans)
    x = -134.5
    for key, span in enumerate(spans):
        key_width = pitch * span
        box((x+key_width/2, -45+row*18.3, 10.3), (key_width-1.8, 16.4, 3.2), keycap, 1.45, par=kb)
        if key < len(legends[row]) and legends[row][key] != " ":
            label((x+key_width/2, -45+row*18.3, 12), legends[row][key], 5.8, ink, kb, (0,0,0))
        x += key_width
mouse = group((0.357 if tall else 0.381, -0.248, desk), (0,0,0.22), 0.00166)
ball((0,0,6), (27.6,55.3,6), aluminium, mouse, power=0.69)
ball((0,0,11), (28.5,56.9,10.8), keycap, mouse, power=0.81)

# The visitor seat is turned away from the desk.
ch = group((-0.10, -0.99, 0), (0, 0, -0.58), 0.88 if tall else 1)
ball((0, 0, 0.505), (0.382, 0.322, 0.105), blush, ch, power=0.59)
tube((0, 0, 0.083), (0, 0, 0.441), 0.041, brass, ch)
for i in range(5):
    a = i * 2 * pi / 5
    p = (0.331 * sin(a), 0.331 * cos(a), 0.079)
    tube((0, 0, 0.129), p, 0.018, brass, ch)
    ball((p[0], p[1], 0.044), (0.041, 0.041, 0.041), ink, ch)


def seat(t, v):
    a = (t - 0.5) * pi * 1.11
    w = v * 2 * pi
    r = 0.345 + 0.066 * math.copysign(abs(cos(w)) ** 0.64, cos(w)) + 0.017 * sin(w)
    return (
        r * sin(a),
        -r * cos(a),
        0.716 + 0.177 * math.copysign(abs(sin(w)) ** 0.71, sin(w)) + 0.029 * cos(a * 2),
    )


surface(seat, 80, 44, blush, par=ch)
for t in [0, 1]:
    x, y, z = seat(t, 0.25)
    ball((x, y, 0.692), (0.066, 0.055, 0.178), blush, ch, power=0.66)
path([seat(i / 64, 0.247) for i in range(65)], 0.0055, rose, ch)

# A half dome reading lamp, glazed pencil pot, journal and fountain pen.
lx = -0.741 if tall else -1.054
lamp = group((lx, 0.115, desk), scale=0.76 if tall else 1)
lathe(
    (0, 0, 0),
    [
        (0, 0),
        (0.136, 0),
        (0.139, 0.014),
        (0.129, 0.03),
        (0.075, 0.049),
        (0.033, 0.055),
        (0.018, 0.079),
        (0.016, 0.534),
    ],
    brass,
    lamp,
)
lathe(
    (0, 0, 0.43),
    [
        (0.222, 0),
        (0.22, 0.04),
        (0.205, 0.087),
        (0.178, 0.126),
        (0.132, 0.16),
        (0.08, 0.179),
        (0.039, 0.182),
        (0, 0.183),
    ],
    pink,
    lamp,
    n=72,
)
lathe(
    (0, 0, 0.43),
    [
        (0, 0.003),
        (0.19, 0.003),
        (0.218, 0.009),
        (0.223, 0.004),
        (0.222, -0.006),
        (0.217, -0.009),
        (0.208, -0.007),
    ],
    brass,
    lamp,
)
ball((0, 0, 0.612), (0.028, 0.028, 0.016), brass, lamp)
ball((0, 0, 0.426), (0.13, 0.13, 0.041), glow, lamp)
tube((0.136, 0, 0.431), (0.136, 0, 0.254), 0.002, brass, lamp)
ball((0.136, 0, 0.251), (0.011, 0.011, 0.017), brass, lamp)
light(
    (lx - 0.038, 0.12, 1.02 if tall else 1.134),
    (0, 0, 0),
    6,
    (1, 0.484, 0.17),
    0.071,
    "POINT",
)
px = -0.531 if tall else -0.706
pen = group((px, -0.056, desk), scale=0.83 if tall else 1)
lathe(
    (0, 0, 0),
    [
        (0, 0),
        (0.082, 0),
        (0.091, 0.013),
        (0.098, 0.172),
        (0.095, 0.177),
        (0.087, 0.177),
        (0.085, 0.038),
        (0.0, 0.024),
    ],
    china,
    pen,
)
for i in range(19):
    a = i * 2 * pi / 19
    tube(
        (0.088 * cos(a), 0.088 * sin(a), 0.012),
        (0.095 * cos(a), 0.095 * sin(a), 0.164),
        0.007,
        china,
        pen,
    )
for i, m in enumerate([red, straw, pink, green, brass, ink, rose, nut, cream]):
    a = 2.39 * i
    x, y = 0.129 * cos(a), 0.125 * sin(a)
    z = 0.285 + random.random() * 0.077
    tube((0, 0, 0.015), (x, y, z), 0.012, m, pen)
    tube((x, y, z), (x * 1.081, y * 1.081, z + 0.031), 0.012, pine, pen, 0.002)
    tube(
        (x * 1.075, y * 1.075, z + 0.028),
        (x * 1.087, y * 1.087, z + 0.035),
        0.004,
        ink,
        pen,
        0.001,
    )

journal = group(
    (-0.517 if tall else -0.72, -0.374, 0.787), (0, 0, -0.139), 0.84 if tall else 1
)
box((0, 0, 0.037), (0.411, 0.348, 0.058), cream, 0.006, par=journal)
for h in [0.008, 0.072]:
    box((0, 0, h), (0.426, 0.356, 0.016), red, 0.007, par=journal)
tube((-0.204, -0.177, 0.042), (-0.204, 0.177, 0.042), 0.039, red, journal)
for y in [-0.136, 0.136]:
    box((0, y, 0.081), (0.344, 0.004, 0.002), brass, par=journal)
label((0, 0.04, 0.083), "Julia", 0.085, gold, journal, (0, 0, 0))
tube((-0.132, -0.107, 0.095), (0.137, -0.024, 0.095), 0.013, ink, journal)
tube((0.10, -0.036, 0.095), (0.114, -0.031, 0.095), 0.014, brass, journal)
tube((-0.132, -0.107, 0.095), (-0.156, -0.114, 0.095), 0.012, brass, journal, 0.001)
for x in [-0.136, -0.101]:
    path(
        [(x, -0.12, 0.029), (x, -0.19, 0.024), (x, -0.249, -0.059)], 0.009, red, journal
    )

# Desk telephone with rotary face and coiled cord.
tx = 0.671 if tall else 0.89
phone = group((tx, 0.238, 0.783), (0, 0, -0.113), 0.81 if tall else 1)
box((0, 0, 0.062), (0.426, 0.326, 0.119), red, 0.045, par=phone)
box((0, 0.049, 0.14), (0.406, 0.228, 0.149), pink, 0.048, par=phone)
box((0, -0.061, 0.138), (0.392, 0.206, 0.092), pink, 0.036, (0.49, 0, 0), phone)
for x in [-0.172, 0.172]:
    box((x, 0.058, 0.225), (0.046, 0.103, 0.095), red, 0.017, par=phone)
    ball((x, 0.028, 0.289), (0.084, 0.072, 0.072), red, phone)
    tube((x, 0.028, 0.249), (x, 0.028, 0.262), 0.084, brass, phone)
path(
    [
        (-0.195, 0.031, 0.276),
        (-0.116, 0.031, 0.339),
        (0, 0.034, 0.353),
        (0.116, 0.031, 0.315),
        (0.195, 0.031, 0.276),
    ],
    0.041,
    red,
    phone,
)
a = 0.565
axis = (0, -sin(a), cos(a))


def dial(x, y, z):
    return (x, -0.083 + cos(a) * y + axis[1] * z, 0.189 + sin(a) * y + axis[2] * z)


tube(dial(0, 0, 0), dial(0, 0, 0.015), 0.115, brass, phone)
tube(dial(0, 0, 0.015), dial(0, 0, 0.022), 0.052, cream, phone)
label(dial(0, 0, 0.023), "J", 0.082, red, phone, (a, 0, 0))
for i in range(10):
    x, y = 0.085 * cos(i * 0.61), 0.085 * sin(i * 0.61)
    tube(dial(x, y, 0.015), dial(x, y, 0.02), 0.015, red, phone)
path(
    [
        (-0.226, 0.025, 0.29),
        (-0.281, 0.05, 0.283),
        (-0.303, 0.02, 0.047),
        (-0.253, -0.12, 0.019),
    ],
    0.008,
    red,
    phone,
)
path(
    [
        (
            -0.253 + i * 0.00083,
            -0.129 + 0.017 * cos(i * 1.5),
            0.024 + 0.016 * sin(i * 1.5),
        )
        for i in range(120)
    ],
    0.005,
    red,
    phone,
)
folder = group(
    (0.605 if tall else 0.862, -0.411, 0.792), (0, 0, 0.097), 0.715 if tall else 1
)
box((0, 0, 0.009), (0.56, 0.37, 0.018), card, 0.006, par=folder)
box((-0.163, 0.197, 0.009), (0.211, 0.044, 0.015), card, 0.006, par=folder)
box((0, 0, 0.025), (0.54, 0.357, 0.014), white, 0.005, par=folder)
box((0, 0, 0.037), (0.56, 0.364, 0.011), card, 0.005, par=folder)
box((0, 0, 0.044), (0.214, 0.128, 0.005), cream, 0.002, par=folder)
label((0, 0, 0.048), "CV", 0.098, ink, folder, (0, 0, 0))

if not tall:
    cup = group((1.172, -0.024, 0.78), scale=0.705)
    lathe(
        (0, 0, 0),
        [
            (0, 0),
            (0.081, 0),
            (0.102, 0.017),
            (0.115, 0.156),
            (0.112, 0.167),
            (0.105, 0.167),
            (0.09, 0.034),
            (0, 0.03),
        ],
        sage,
        cup,
    )
    tube((0, 0, 0.133), (0, 0, 0.147), 0.106, coffee, cup)
    path(
        [(0.087, 0, 0.145), (0.163, 0, 0.141), (0.174, 0, 0.094), (0.091, 0, 0.038)],
        0.014,
        sage,
        cup,
    )


# Julia's actual artwork and portrait are printed on the pinboard.
def print_photo(parent, x, z, w, h, angle, file):
    photo = paint("Photo", "ffffff", 0.68)
    n = photo.node_tree.nodes
    tex = n.new("ShaderNodeTexImage")
    tex.image = b.data.images.load(str(Path("public", file + ".webp").resolve()))
    photo.node_tree.links.new(
        tex.outputs["Color"], n.get("Principled BSDF").inputs["Base Color"]
    )
    ob = box((x, -0.052, z), (w, 0.006, h), white, 0.002, (0, angle, 0), parent)
    paper = mesh(
        [
            (-0.45 * w, 0, -0.4 * h),
            (0.45 * w, 0, -0.4 * h),
            (0.45 * w, 0, 0.45 * h),
            (-0.45 * w, 0, 0.45 * h),
        ],
        [(0, 1, 2, 3)],
        photo,
        (0, -0.0034, 0.017),
        parent=ob,
    )
    uv = paper.data.uv_layers.new()
    for item, pos in zip(uv.data, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        item.uv = pos
    ball((x, -0.067, z + h * 0.48), (0.023, 0.018, 0.023), gold, parent)


board = group(
    (-0.571 if tall else -1.62, 0.77, 1.88 if tall else 1.66), scale=0.7 if tall else 1
)
box((0, 0, 0), (1.137, 0.062, 0.875), pine, 0.03, par=board)
box((0, -0.017, 0), (1.071, 0.04, 0.801), flax, 0.012, par=board)
print_photo(board, -0.285, 0.145, 0.314, 0.407, -0.109, "konten-edukasi-agribisnis")
print_photo(board, 0.038, 0.185, 0.23, 0.278, 0.07, "julia")
print_photo(board, 0.316, 0.068, 0.269, 0.369, 0.117, "konten-ramadan-1447h")
print_photo(board, -0.005, -0.175, 0.27, 0.342, -0.08, "dokumentasi-program-sosial")
for i, m in enumerate([green, sage, straw, rust, pink, blush]):
    box(
        (-0.41 + (i % 3) * 0.084, -0.051, -0.126 - (i // 3) * 0.096),
        (0.077, 0.009, 0.087),
        m,
        par=board,
    )
for i, m in enumerate([rose, cream]):
    box(
        (0.294, -0.051 - i * 0.006, -0.225 - i * 0.038),
        (0.211, 0.005, 0.123),
        m,
        0.002,
        (0, 0.088 * i, 0),
        board,
    )
box((0.29, -0.063, -0.199), (0.078, 0.005, 0.047), pine, 0.001, (0, 0.14, 0), board)

# Commencement cap, trophy and certificates shelf.
shelf = group(
    (0.66 if tall else 1.402, 0.584, 1.626 if tall else 1.353),
    scale=0.649 if tall else 1,
)
box((0, 0, 0), (1.629, 0.396, 0.054), pine, 0.015, par=shelf)
for x in [-0.603, 0.602]:
    box((x, 0.131, -0.111), (0.036, 0.037, 0.224), brass, 0.005, par=shelf)
    tube((x, 0.131, -0.201), (x, -0.127, -0.025), 0.012, brass, shelf)
x = -0.743
for i, m in enumerate([rust, cream, green, blue, straw]):
    w = 0.067 if i % 2 else 0.083
    h = [0.356, 0.412, 0.379, 0.305, 0.323][i]
    box((x + w * 0.5, 0.044, 0.028 + h * 0.5), (w, 0.215, h), m, 0.006, par=shelf)
    for dz in [0.064, 0.087, h - 0.026]:
        box(
            (x + w * 0.5, -0.065, dz),
            (w * 0.8, 0.005, 0.009),
            brass if i != 1 else red,
            par=shelf,
        )
    x += w + 0.005
# Satin mortarboard. The back of the crown supports the raised rear corner.
felt = paint("Midnight wool", "211e2c", 0.86, 0, 0.3, 112)
satin = paint("Midnight satin", "343043", 0.65, 0, 0.16, 94)
cord = paint("Tassel", "ffc352", 0.5, 0.19)
tilt = 0.401


def crown(u, v):
    a = 2 * pi * u
    r = 0.127 + 0.009 * v
    lower = 0.029 + 0.039 * abs(cos(a)) ** 1.3
    upper = 0.181 + sin(a) * r * math.tan(tilt)
    return (0.008 + r * cos(a), -0.012 + r * sin(a), lower * (1 - v) + upper * v)


surface(crown, 80, 8, felt, par=shelf)
path([crown(i / 56, 0) for i in range(56)], 0.005, satin, shelf, True)
plate = box(
    (0.008, -0.012, 0.186),
    (0.415, 0.415, 0.022),
    satin,
    0.004,
    Euler((tilt, 0, 0)).to_matrix() @ Euler((0, 0, pi / 4)).to_matrix(),
    shelf,
)
box((0, 0, -0.009), (0.416, 0.416, 0.013), felt, 0.003, par=plate)
ball((0.008, -0.012, 0.202), (0.023, 0.023, 0.01), gold, shelf)
path(
    [
        (0.008, -0.012, 0.205),
        (0.083, -0.113, 0.159),
        (0.162, -0.153, 0.144),
        (0.171, -0.218, 0.073),
        (0.168, -0.225, -0.017),
    ],
    0.006,
    cord,
    shelf,
)
tube((0.168, -0.225, -0.005), (0.168, -0.225, -0.038), 0.014, brass, shelf)
for i in range(17):
    a = i * pi * 2 / 17
    path(
        [
            (0.168 + 0.009 * cos(a), -0.225 + 0.009 * sin(a), -0.035),
            (0.166 + 0.016 * cos(a), -0.228 + 0.016 * sin(a), -0.092),
            (
                0.164 + 0.024 * cos(a),
                -0.23 + 0.018 * sin(a),
                -0.135 + 0.004 * sin(a * 7),
            ),
        ],
        0.004,
        cord,
        shelf,
    )
box((0.509, 0, 0.073), (0.218, 0.178, 0.093), ink, 0.012, par=shelf)
box((0.509, -0.09, 0.074), (0.166, 0.008, 0.054), brass, 0.003, par=shelf)
lathe(
    (0.509, 0, 0.118),
    [
        (0, 0),
        (0.076, 0),
        (0.071, 0.028),
        (0.031, 0.05),
        (0.02, 0.153),
        (0.057, 0.18),
        (0.095, 0.218),
        (0.113, 0.273),
        (0.119, 0.356),
        (0.127, 0.36),
        (0.127, 0.373),
        (0.108, 0.371),
        (0.098, 0.292),
        (0.008, 0.219),
    ],
    gold,
    shelf,
)
for d in [-1, 1]:
    path(
        [
            (0.509 + d * x, 0, z)
            for x, z in [
                (0.1, 0.456),
                (0.176, 0.459),
                (0.172, 0.393),
                (0.127, 0.338),
                (0.087, 0.313),
            ]
        ],
        0.012,
        gold,
        shelf,
    )


def stem(pt, par, size, angle, down=0.02):
    def shape(t, v):
        w = sin(v * pi) ** 0.79 * (t - 0.5) * size * 0.53
        a = angle
        length = v * size
        h = 0.21 * size * sin(v * pi) - v * down + 0.33 * abs(w)
        return (
            pt[0] + cos(a) * length - sin(a) * w,
            pt[1] + sin(a) * length + cos(a) * w,
            pt[2] + h,
        )

    surface(shape, 6, 13, random.choice(leafm), par=par)


def vase(pos, s=1):
    pot = group(pos, scale=s)
    lathe(
        (0, 0, 0),
        [
            (0, 0),
            (0.129, 0),
            (0.168, 0.032),
            (0.204, 0.183),
            (0.192, 0.234),
            (0.104, 0.337),
            (0.091, 0.386),
            (0.102, 0.401),
            (0.087, 0.408),
            (0.078, 0.327),
        ],
        china,
        pot,
    )
    for j in range(30):
        a = j * 2 * pi / 30
        path(
            [
                (r * cos(a), r * sin(a), z)
                for r, z in [
                    (0.143, 0.02),
                    (0.193, 0.119),
                    (0.203, 0.18),
                    (0.191, 0.232),
                    (0.112, 0.327),
                ]
            ],
            0.005,
            cream,
            pot,
        )
    for i in range(14):
        a = i * 2.4
        w = 0.342 * random.random() ** 0.54
        x, y = cos(a) * w, sin(a) * w
        z = 0.62 + 0.23 * random.random() - 0.23 * w
        path(
            [
                (x * 0.07, y * 0.07, 0.26),
                (x * 0.178, y * 0.178, 0.41),
                (x * 0.66, y * 0.66, z - 0.101),
                (x, y, z),
            ],
            0.005,
            green,
            pot,
        )
        stem((x * 0.43, y * 0.43, 0.514), pot, 0.249, a, 0.092)
        m = random.choice(flower)
        for l in range(5):

            def petal(u, v, l=l, x=x, y=y, z=z):
                k = (u - 0.5) * 1.9
                t = l * 2.51 + k
                r = (0.015 + 0.032 * sin(v * 2.37)) * (1 - 0.065 * l) + 0.004 * cos(k)
                h = (0.121 - l * 0.004) * v * (1 - 0.297 * k * k)
                return x + r * sin(t) + h * x, y + r * cos(t) + h * y, z + h

            surface(petal, 10, 10, m, par=pot)


if tall:
    vase((0.855, 0.382, 0.78), 0.706)
else:
    vase((-1.819, -0.08, 0.673))
    tube((-1.819, -0.08, 0), (-1.819, -0.08, 0.651), 0.199, pine)
    tube((-1.819, -0.08, 0.614), (-1.819, -0.08, 0.677), 0.341, nut)

# A low loveseat along the side wall, with turned wooden feet and piped cushions.
if not tall:
    couch = group((1.931, -0.185, 0), (0, 0, -1.24))
    for x in [-0.779, 0.779]:
        for y in [-0.346, 0.34]:
            tube((x, y, 0), (x, y, 0.195), 0.048, nut, couch, 0.058)
    ball((0, 0, 0.254), (0.958, 0.468, 0.137), rose, couch, power=0.275)
    ball((0, 0.376, 0.59), (0.949, 0.147, 0.434), rose, couch, power=0.34)
    for d in [-1, 1]:
        ball((d * 0.849, 0, 0.493), (0.129, 0.461, 0.275), rose, couch, power=0.367)
        ball(
            (d * 0.372, -0.079, 0.425), (0.371, 0.388, 0.138), blush, couch, power=0.34
        )
        ball(
            (d * 0.382, 0.205, 0.728),
            (0.388, 0.146, 0.349),
            blush,
            couch,
            (0.0, 0.0, 0),
            0.34,
        )
        path(
            [
                (
                    d * 0.372 + 0.37 * math.copysign(abs(cos(a)) ** 0.29, cos(a)),
                    -0.079 + 0.386 * math.copysign(abs(sin(a)) ** 0.29, sin(a)),
                    0.454,
                )
                for a in [i * pi / 24 for i in range(48)]
            ],
            0.005,
            cream,
            couch,
            True,
        )

    def cushion(p, rad, rot, material, rim):
        def pillow(t, v):
            a = t * 2 * pi
            q = pi * (v - 0.5)
            x = math.copysign(abs(cos(a)) ** 0.46, cos(a)) * cos(q)
            z = math.copysign(abs(sin(a)) ** 0.46, sin(a)) * cos(q)
            x *= 0.92 + 0.17 * z * z
            z *= 0.92 + 0.17 * x * x
            y = 0.52 * sin(q) * (1.07 - 0.57 * (x * x + z * z))
            y += 0.018 * sin(a * 18 + cos(6 * a)) * cos(q) ** 3
            return rad * x, rad * y, rad * z

        pillow_ob = surface(pillow, 96, 42, material, p, rot, couch)
        path([pillow(i / 96, 0.5) for i in range(96)], 0.005, rim, pillow_ob, True)

    cushion((-0.39, -0.052, 0.761), 0.254, (-0.29, 0.32, 0.36), flax, pink)
    cushion((0.43, -0.04, 0.808), 0.282, (-0.32, -0.37, -0.23), sage, cream)
    cushion((0.286, -0.203, 0.673), 0.207, (-0.39, 0.13, 0.19), flax, cream)

    # Lightweight throw over the armrest
    def blanket(t, v):
        w = (t - 0.5) * 0.382 - 0.036 * sin(v * pi * 2)
        u = v * 1.69
        angle = min(1, max(0, (u - 0.66) / 0.23)) * pi / 2
        x = 0.362 + min(u, 0.66) + 0.09 * sin(angle)
        z = (
            0.58
            + 0.204 * sin(min(u / 0.67, 1) * pi / 2)
            - 0.113 * (1 - cos(angle))
            - max(0, u - 0.89) * 0.812
        )
        wave = 0.028 * sin(t * 7 * pi + v * 3) + 0.011 * sin(t * 13 * pi + v)
        return x + wave * sin(angle), w - 0.213, z + wave * cos(angle)

    surface(blanket, 56, 54, flax, par=couch)
    for i in range(20):
        x, y, z = blanket(i / 20, 1)
        path(
            [(x, y, z), (x - 0.018, y, 0.031), (x - 0.04, y + 0.012, 0.016)],
            0.005,
            cream,
            couch,
        )
    # Curved floor lamp over the sofa
    path(
        [
            (2.22, 0.49, 0.03),
            (2.22, 0.49, 1.524),
            (2.192, 0.405, 1.88),
            (2.17, 0.185, 1.995),
            (2.10, -0.061, 1.963),
            (2.095, -0.089, 1.908),
        ],
        0.013,
        brass,
    )

    def shade(t, v):
        a = t * pi * 2
        r = 0.226 + 0.009 * cos(50 * a) - v * 0.105
        return 2.095 + r * cos(a), -0.089 + r * sin(a), 1.63 + 0.282 * v

    surface(shade, 200, 5, paint("Pleated silk", "ffcd87", 0.72, 0, 0.34, 87, 1.45))
    for v in [0, 1]:
        path([shade(i / 200, v) for i in range(200)], 0.005, cream, loop=True)
    ball((2.095, -0.089, 1.652), (0.091, 0.09, 0.062), glow)
    light((2.095, -0.089, 1.573), (0, 0, 0), 9, (1, 0.53, 0.21), 0.094, "POINT")

# Window garden, a few leaves casting shadows onto the plaster.
sky = paint("Sky", "cee5ed", 1, 0, 0, 10, 2.4)
outside = box((-3.94, 1.33, 1.62), (3.1, 0.02, 4.2), sky)
outside.visible_shadow = False
for branch in range(9):
    x = -2.66 - random.random() * 0.36
    y = random.uniform(-0.65, 0.37)
    scale = random.uniform(0.73, 1.46)
    tree = group((x, y, 0.38), scale=scale)
    path(
        [(0, 0, 0), (0.077, 0, 0.42), (0.087, 0.068, 1), (0.037, 0.103, 1.71)],
        0.012,
        nut,
        tree,
    )
    for i in range(15):
        stem(
            (0.079, 0.05, i * 0.095 + 0.3),
            tree,
            0.204 + random.random() * 0.16,
            random.random() * pi * 2,
            0.079,
        )


# A hanging plant softens the hard edges of the board.
def ivy(base, scale):
    planter = group(base, scale=scale)
    for a in [0, 2 * pi / 3, 4 * pi / 3]:
        tube((0.144 * cos(a), 0.144 * sin(a), 0), (0, 0, 1.15), 0.004, nut, planter)
    lathe(
        (0, 0, 0),
        [
            (0, 0),
            (0.091, 0),
            (0.128, 0.013),
            (0.155, 0.186),
            (0.16, 0.20),
            (0.127, 0.202),
            (0.124, 0.12),
        ],
        rust,
        planter,
    )
    for i in range(19):
        a = i * 2.37
        stem(
            (0, 0, 0.196),
            planter,
            0.149 + random.random() * 0.174,
            a,
            random.random() * 0.23 - 0.142,
        )
    for i in range(5):
        a = i * 2.61
        length = random.uniform(0.28, 0.697)

        def twig(v, a=a, length=length):
            return (
                0.176 * cos(a) + 0.032 * sin(10 * v),
                0.177 * sin(a) + 0.019 * cos(9 * v),
                0.205 - v * length,
            )

        path([(0, 0, 0.155)] + [twig(j / 12) for j in range(13)], 0.004, green, planter)
        for j in range(11):
            stem(twig(j / 11), planter, 0.134 - j * 0.004, a + (-1) ** j, 0.128)


if tall:
    ivy((-1.086, 0.38, 2.213), 0.787)
else:
    ivy((-1.937, -0.074, 2.29), 0.799)


out = Path("tools") / ("atelier-portrait" if tall else "atelier")


# Sample visible surfaces in camera space, with a separate wind weight.
# The full-resolution model never has to travel over the network.
def depth_mesh():
    sx, sy = (72, 116) if tall else (144, 81)
    deps = b.context.evaluated_depsgraph_get()
    rows = []
    for j in range(sy + 1):
        for i in range(sx + 1):
            vx = (i / sx - 0.5) * field
            vz = top - eye - j / sy * field / aspect
            hit, point, _normal, _face, ob, _matrix = scene.ray_cast(
                deps, cam.location, Vector((vx, distance, vz))
            )
            depth = point.y - cam.location.y if hit else distance
            grain = wind = 0
            if hit and ob.material_slots:
                mat = ob.material_slots[0].material.name.split(".")[0]
                if mat.startswith("Oak"):
                    grain = 1
                if mat in ("Flax", "Boucle", "Rose velvet", "Sage", "Tulip", "Leaf"):
                    grain = 2
                if mat in ("Bronze", "Gold", "Lacquer", "Aluminium", "Satin silver"):
                    grain = 3
                if mat in ("Leaf", "Tulip"):
                    wind = 1
                if ob == drape:
                    wind = -min(1.0, max(0.0, 1.0 - point.z / 2.71))
            rows.append([round(depth * 160), grain, round(wind * 64)])
    out.with_suffix(".json").write_text(
        json.dumps({"cols": sx, "rows": sy, "vertices": rows})
    )


if "depth" in sys.argv or final:
    depth_mesh()
if "depth" not in sys.argv:
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(out.resolve()) + ".png"
    b.ops.render.render(write_still=True)
