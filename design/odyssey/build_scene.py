"""Build the editable Odyssey proof of concept with no external assets.

Run Blender in background mode with --python design/odyssey/build_scene.py.
The default output is out/odyssey/Odyssey.blend.
"""
import math
import os
from pathlib import Path
import random

import bpy
from mathutils import Vector

random.seed(71)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 7
scene.cycles.diffuse_bounces = 2
scene.cycles.glossy_bounces = 4
scene.render.resolution_x = 1440
scene.render.resolution_y = 810
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 73
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = .55

world = bpy.data.worlds.new('Blue hour')
scene.world = world
world.use_nodes = True
sky_nodes, sky_links = world.node_tree.nodes, world.node_tree.links
sky_dirs = sky_nodes.new('ShaderNodeTexCoord')
sky_height = sky_nodes.new('ShaderNodeSeparateXYZ')
sky_links.new(sky_dirs.outputs['Normal'], sky_height.inputs[0])
sky_altitude = sky_nodes.new('ShaderNodeMath')
sky_altitude.operation = 'MULTIPLY'
sky_altitude.inputs[1].default_value = -3.2
sky_links.new(sky_height.outputs['Z'], sky_altitude.inputs[0])
sky_gradient = sky_nodes.new('ShaderNodeValToRGB')
sky_gradient.color_ramp.elements[0].color = (.040,.073,.124,1)
sky_gradient.color_ramp.elements[1].color = (.006,.012,.032,1)
sky_links.new(sky_altitude.outputs[0], sky_gradient.inputs[0])
cloud = sky_nodes.new('ShaderNodeTexNoise')
cloud.inputs['Scale'].default_value = 5.8
cloud.inputs['Detail'].default_value = 4.0
sky_links.new(sky_dirs.outputs['Normal'], cloud.inputs[0])
cloud_ramp = sky_nodes.new('ShaderNodeValToRGB')
cloud_ramp.color_ramp.elements[0].position = .39
cloud_ramp.color_ramp.elements[0].color = (.48,.56,.64,1)
cloud_ramp.color_ramp.elements[1].position = .67
sky_links.new(cloud.outputs['Fac'], cloud_ramp.inputs[0])
multiply = sky_nodes.new('ShaderNodeMixRGB')
multiply.blend_type = 'MULTIPLY'
multiply.inputs[0].default_value = .62
sky_links.new(sky_gradient.outputs[0], multiply.inputs[1])
sky_links.new(cloud_ramp.outputs[0], multiply.inputs[2])
sky_links.new(multiply.outputs[0], sky_nodes['Background'].inputs['Color'])
sky_nodes['Background'].inputs['Strength'].default_value = .9


def material(name, color, rough=.5, metal=0, emission=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metal
    if emission:
        shader.inputs['Emission Color'].default_value = (*color, 1)
        shader.inputs['Emission Strength'].default_value = emission
    return mat


def textured(name, dark, light, scale, strength, rough=.75, metal=0):
    mat = material(name, dark, rough, metal)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes['Principled BSDF']
    coord = nodes.new('ShaderNodeTexCoord')
    noise = nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = scale
    noise.inputs['Detail'].default_value = 4.0
    links.new(coord.outputs['Object'], noise.inputs['Vector'])
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = .21
    ramp.color_ramp.elements[0].color = (*dark, 1)
    ramp.color_ramp.elements[1].position = .81
    ramp.color_ramp.elements[1].color = (*light, 1)
    links.new(noise.outputs['Fac'], ramp.inputs[0])
    links.new(ramp.outputs[0], shader.inputs['Base Color'])
    bump = nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = strength
    bump.inputs['Distance'].default_value = .085
    links.new(noise.outputs['Fac'], bump.inputs['Height'])
    links.new(bump.outputs[0], shader.inputs['Normal'])
    return mat


ivory = textured('Salt-worn ivory enamel', (.31,.37,.39), (.68,.72,.68), 18, .09, .27, .13)
navy = textured('Marine blue painted steel', (.013,.034,.066), (.035,.084,.13), 10, .18, .28, .28)
red = material('Oxide anti-fouling paint', (.21,.024,.02), .41)
steel = material('Brushed marine aluminium', (.39,.45,.47), .28, .72)
rubber = material('Black dock rubber', (.014,.017,.018), .89)
deck = textured('Non-skid blue deck', (.065,.10,.115), (.16,.22,.23), 15, .28)
glass = material('Tinted wheelhouse glass', (.028,.076,.10), .17, .22)
warm = material('Cabin light behind glass', (1,.47,.16), .34, emission=2.1)
soft_warm = material('Curtained amber windows', (.82,.32,.085), .35, emission=.65)
lamp = material('Warm deck fittings', (1,.63,.31), .3, emission=5)
green = material('Starboard navigation light', (.05,1,.48), .3, emission=4)
port = material('Port navigation light', (1,.035,.017), .3, emission=4)
concrete = textured('Weathered limestone quay', (.10,.102,.094), (.31,.29,.238), 2.6, .55)
stone = textured('Stratified harbour rock', (.081,.081,.085), (.239,.219,.184), 2.2, .65)
plasters = [textured('Limewashed masonry %d' % i, tuple(c*.6 for c in tone), tone, 7, .34)
            for i, tone in enumerate([(.48,.43,.32),(.43,.365,.28),(.61,.55,.42),(.36,.41,.38)])]
roof = textured('Old terracotta', (.13,.049,.035), (.31,.12,.064), 14, .3)
foam = material('White water', (.34,.54,.57), .61, emission=.02)
foam_shader = foam.node_tree.nodes['Principled BSDF']
foam_noise = foam.node_tree.nodes.new('ShaderNodeTexNoise')
foam_noise.inputs['Scale'].default_value = 23
foam_noise.inputs['Detail'].default_value = 3.5
foam_bump = foam.node_tree.nodes.new('ShaderNodeBump')
foam_bump.inputs['Strength'].default_value = .75
foam_bump.inputs['Distance'].default_value = .1
foam.node_tree.links.new(foam_noise.outputs['Fac'], foam_bump.inputs['Height'])
foam.node_tree.links.new(foam_bump.outputs[0], foam_shader.inputs['Normal'])


def mesh(name, verts, faces, mat, parent=None, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    ob = bpy.data.objects.new(name, data)
    scene.collection.objects.link(ob)
    ob.data.materials.append(mat)
    if parent:
        ob.parent = parent
    if smooth:
        for poly in data.polygons:
            poly.use_smooth = True
    return ob


def bevel(obj, radius, segments=2):
    if radius:
        modifier = obj.modifiers.new('Soft edges', 'BEVEL')
        modifier.width = radius
        modifier.segments = segments
        modifier = obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
        modifier.keep_sharp = True
    return obj


def box(name, loc, dimensions, mat, radius=0, parent=None):
    x, y, z = [v/2 for v in dimensions]
    ob = mesh(name, [(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),
                     (-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)],
              [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)], mat, parent)
    ob.location = loc
    return bevel(ob, radius)


def pipe(name, points, radius, mat, parent=None, closed=False):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.resolution_u = 1
    curve.bevel_depth = radius
    curve.bevel_resolution = 2
    curve.use_fill_caps = True
    spline = curve.splines.new('POLY')
    spline.points.add(len(points)-1)
    for point, position in zip(spline.points, points):
        point.co = (*position, 1)
    spline.use_cyclic_u = closed
    obj = bpy.data.objects.new(name, curve)
    scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    obj.parent = parent
    return obj


def light(name, kind, loc, color, power, size, target=None, parent=None):
    data = bpy.data.lights.new(name, kind)
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.parent = parent
    obj.location = loc
    data.color = color
    data.energy = power
    if kind == 'AREA':
        data.shape = 'DISK'
        data.size = size
    elif kind == 'SUN':
        data.angle = size
    else:
        data.shadow_soft_size = size
    if target:
        obj.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return obj


light('Cool moon through cloud', 'SUN', (-30,18,38), (.52,.65,1), .62, .20, (0,6,0))
light('Twilight reflection behind ferry', 'AREA', (-13,5,18), (.34,.56,1), 2650, 15, (0,30,0))

# A subtly modelled water surface carries the larger waves, two bump scales carry the chop.
water = material('Night sea', (.012,.049,.065), .24)
nodes, links = water.node_tree.nodes, water.node_tree.links
shader = nodes['Principled BSDF']
shader.inputs['IOR'].default_value = 1.333
shader.inputs['Coat Weight'].default_value = .35
shader.inputs['Coat Roughness'].default_value = .15
coord = nodes.new('ShaderNodeTexCoord')
noise = nodes.new('ShaderNodeTexNoise')
noise.inputs['Scale'].default_value = .9
noise.inputs['Detail'].default_value = 4.5
noise.inputs['Roughness'].default_value = .67
links.new(coord.outputs['Object'], noise.inputs[0])
bump = nodes.new('ShaderNodeBump')
bump.inputs['Strength'].default_value = .61
bump.inputs['Distance'].default_value = .32
links.new(noise.outputs['Fac'], bump.inputs['Height'])
fine = nodes.new('ShaderNodeTexNoise')
fine.inputs['Scale'].default_value = 5.1
fine.inputs['Detail'].default_value = 3
links.new(coord.outputs['Object'], fine.inputs[0])
fine_bump = nodes.new('ShaderNodeBump')
fine_bump.inputs['Strength'].default_value = .19
fine_bump.inputs['Distance'].default_value = .035
links.new(fine.outputs['Fac'], fine_bump.inputs['Height'])
links.new(bump.outputs[0], fine_bump.inputs['Normal'])
links.new(fine_bump.outputs[0], shader.inputs['Normal'])

def swell(x, y):
    return .063*math.sin(x*.48+y*.71)+.042*math.sin(x*1.4-y*.44)+.021*math.sin(x*2.1+y*1.65)

size = 156
verts = [(x-78, y-42, swell(x-78,y-42)) for y in range(size+1) for x in range(size+1)]
faces = [(y*(size+1)+x,y*(size+1)+x+1,(y+1)*(size+1)+x+1,(y+1)*(size+1)+x)
         for y in range(size) for x in range(size)]
mesh('Modelled harbour water', verts, faces, water, smooth=True)
box('Distant water plane', (0,0,-.155), (1000,1000,.06), water)

# Ferry assembly. The parent carries the full boat, lights and wake along the approach.
ferry = bpy.data.objects.new('Ferry • animated approach', None)
scene.collection.objects.link(ferry)
sections = [(-10,2.17),(-9.5,2.93),(-7.5,3.30),(-3,3.5),(2.9,3.53),(6,3.18),
            (8.3,2.54),(10.1,1.56),(11.3,.65),(11.75,.09)]
bands = [(-1.45,.55),(-.8,.82),(-.05,1),(.57,1.03),(1.55,1.0)]
for band in range(len(bands)-1):
    z0, f0 = bands[band]
    z1, f1 = bands[band+1]
    vs = []
    for z, f in ((z0,f0),(z1,f1)):
        vs += [(-w*f,y,z) for y,w in sections] + [(w*f,y,z) for y,w in reversed(sections)]
    n = len(sections)*2
    faces = [(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)]
    ob = mesh('Hull / ' + ('anti-fouling','waterline','blue steel','blue topside')[band],
              vs, faces, (red,navy,navy,navy)[band], ferry, True)
    bevel(ob,.045)
outline = [(-w,y,1.55) for y,w in sections] + [(w,y,1.55) for y,w in reversed(sections)]
mesh('Main deck', outline, [tuple(reversed(range(len(outline))))], deck, ferry)
pipe('White hull stripe', [(x*1.008,y,1.10) for x,y,_ in outline], .09, ivory, ferry, True)
pipe('Rub rail', [(x,y,1.55) for x,y,_ in outline], .067, rubber, ferry, True)

box('Passenger cabin', (0,-.05,2.75), (5.66,12.4,2.38), ivory, .3, ferry)
box('Cabin roof trim', (0,-.36,4.0), (5.97,12.68,.19), navy, .11, ferry)
box('Upper deck', (0,-.5,4.10), (5.69,12.22,.19), deck, .09, ferry)
box('Wheelhouse', (0,3.46,5.0), (4.68,3.22,1.72), ivory, .24, ferry)
box('Bridge roof', (0,3.51,5.89), (4.91,3.44,.19), ivory, .09, ferry)
box('Bridge fascia', (0,5.05,5.18), (4.57,.14,.64), navy, .05, ferry)
for x in [-1.74,-.87,0,.87,1.74]:
    box('Bridge forward glazing', (x,5.139,5.22), (.77,.045,.48), glass, .035, ferry)
for sign in (-1,1):
    for index in range(11):
        y = -5.34 + index*1.01
        box('Glazing gasket', (sign*2.835,y,3.06), (.075,.87,.65), rubber, .07, ferry)
        box('Passenger window', (sign*2.88,y,3.06), (.030,.76,.535),
            [warm,soft_warm,glass,warm,soft_warm][index%5], .056, ferry)
        if index in (1,6,10):
            light('Cabin reflection', 'POINT', (sign*2.92,y,3.04), (1,.47,.17), 28, .2, parent=ferry)
    box('Side wheelhouse glass', (sign*2.344,3.71,5.24), (.075,1.80,.61), glass, .063, ferry)
    box('Wheelhouse navigation light', (sign*2.45,2.75,5.62), (.22,.28,.26), port if sign<0 else green, .047, ferry)
    for z in (1.99,2.35,2.62):
        pipe('Safety railing', [(sign*(w-.15), y, z) for y,w in sections[:-1]], .031, steel, ferry)
    for index in range(19):
        y = -9.5 + index * 1.09
        w = next((w for y0,w in reversed(sections) if y0 <= y), 2.45)
        pipe('Rail stanchion', [(sign*(w-.15),y,1.57),(sign*(w-.15),y,2.63)], .037, steel, ferry)
    for y in (-4.1,-2.1):
        capsule = box('Canister liferaft', (sign*2.36,y,4.44), (.54,1.44,.49), ivory, .20, ferry)
        for offset in (-.36,.36):
            box('Liferaft tie down', (sign*2.36,y+offset,4.45), (.58,.085,.53), rubber, .065, ferry)
    for z in (4.62,4.94):
        pipe('Upper-deck guard', [(sign*2.70,-6.26,z),(sign*2.70,1.63,z)], .032, steel, ferry)
    for y in (-6.25,-4.68,-3.1,-1.52,.05,1.63):
        pipe('Upper-deck stanchion', [(sign*2.70,y,4.2),(sign*2.70,y,4.94)], .027, steel, ferry)

for x in (-1.72,1.72):
    box('Stern door', (x,-6.26,2.67), (1.09,.11,1.76), navy, .055, ferry)
    box('Stern door glass', (x,-6.33,2.99), (.72,.045,.69), warm, .051, ferry)
    box('Stern lamp housing', (x,-6.38,3.68), (.27,.18,.12), steel, .035, ferry)
    box('Stern lamp diffuser', (x,-6.44,3.62), (.19,.095,.04), lamp, .025, ferry)
    light('Warm stern flood', 'AREA', (x,-6.52,3.63), (1,.58,.31), 165, .48, (x,-9.1,1.45), ferry)
    pipe('Ladder side', [(x,-6.36,1.65),(x,-6.07,4.19)], .036, steel, ferry)
for i in range(10):
    z=1.68+i*.265
    pipe('Ladder rung', [(1.72,-6.36+i*.027,z),(2.16,-6.36+i*.027,z)], .024, steel, ferry)
    box('Ladder tread', (1.94,-6.41+i*.027,z), (.42,.17,.038), steel, .009, ferry)
pipe('Radar mast', [(0,3.6,5.91),(0,3.6,7.95)], .095, steel, ferry)
pipe('Antenna crossmember', [(-.85,3.6,7.34),(.85,3.6,7.34)], .05, steel, ferry)
box('Radar scanner', (0,3.6,7.54), (1.74,.23,.18), ivory, .083, ferry)
box('Mast light', (0,3.6,7.98), (.18,.18,.23), lamp, .06, ferry)
for x in (-.74,.74):
    pipe('Aerial', [(x,3.6,7.34),(x*.94,3.63,8.47)], .018, steel, ferry)
box('Exhaust housing', (0,-2.65,4.62), (.94,.76,.94), navy, .15, ferry)
for x in (-.19,.18):
    pipe('Exhaust pipe', [(x,-2.65,4.99),(x,-2.65,5.26),(x,-2.88,5.33)], .099, steel, ferry)

label = bpy.data.curves.new('ODYSSEY lettering', 'FONT')
label.body = 'O D Y S S E Y'
label.align_x = 'CENTER'
label.size = .52
label.extrude = .0015
lettering = bpy.data.objects.new('Stern nameplate', label)
scene.collection.objects.link(lettering)
lettering.parent = ferry
lettering.location = (0,-6.255,3.18)
lettering.rotation_euler.x = math.pi/2
lettering.data.materials.append(navy)

for sign in (-1,1):
    # Bubble streaks thin and break up further astern.
    for i in range(92):
        y = -9.4-random.random()*25
        distance = -9.4-y
        x = sign*(1.15+.139*distance)+random.gauss(0,.19+distance*.039)
        radius = random.uniform(.014,.07) * (1-distance*.019)
        pts = [(x,y,.075),(x+sign*.12,y-.31,.073),(x+sign*.20,y-.63-random.random()*.3,.068)]
        pipe('Broken propeller foam', pts, radius, foam, ferry)
    for i in range(24):
        y = -8.4-random.random()*9
        x = sign*(2.84+random.random()*.62)
        pipe('Hull wash', [(x,y,.078),(x+sign*.19,y-.42,.08),(x+sign*.23,y-.65,.075)],
             random.uniform(.012,.052), foam, ferry)

# The ferry approaches a believable quay with regular working lights and a town on the rise.
box('Long stone quay', (14,52,-.4), (11,58,2.25), concrete, .29)
box('Quay coping', (8.67,52,.77), (.59,57.8,.27), concrete, .065)
box('Harbour road', (14,52,.79), (10,57.8,.13), concrete, .024)
for i in range(21):
    y = 24.5 + i*2.73
    box('Fender against quay', (8.36,y,.05), (.44,.40,1.32), rubber, .095)
    if i%2 == 0:
        box('Mooring bollard base', (9.2,y,1), (.42,.37,.34), navy, .09)
        box('Mooring bollard shoulder', (9.2,y,1.21), (.58,.42,.15), steel, .063)
        pipe('Painted rail post', [(10.4,y,.85),(10.4,y,2.15)], .066, steel)
for z in (1.41,2.13):
    pipe('Quay handrail', [(10.4,24.5,z),(10.4,79,z)], .043, steel)

for i in range(8):
    y = 28+i*6.7
    pipe('Harbour lamp pole', [(12.1,y,.86),(12.1,y,5.07),(11.4,y,5.54),(10.51,y,5.54)], .073, navy)
    box('Quay inset paving seam', (13,y,.860), (7.4,.045,.015), stone)
    if i%2 == 1:
        box('Quayside bench seat', (14.2,y,1.32), (.53,1.7,.1), plasters[1], .037)
        for dy in (-.55,.55):
            pipe('Bench frame', [(14.18,y+dy,.86),(14.18,y+dy,1.4),(14.46,y+dy,1.70)], .048, navy)
    box('Harbour lamp glass', (10.47,y,5.48), (.36,.29,.13), lamp, .055)
    light('Harbour lamp spill', 'AREA', (10.43,y,5.35), (1,.53,.23), 375, .79, (9.1,y-1,.1))

def rock(name, loc, scale):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    for v in obj.data.vertices:
        x,y,z = v.co
        v.co *= 1 + .09*math.sin(x*7+y*11+z*5) + .06*math.cos(x*15-y*8+z*7)
    obj.scale = scale
    obj.rotation_euler.z = random.uniform(0,math.tau)
    obj.data.materials.append(stone)
    for face in obj.data.polygons:
        face.use_smooth = True


for i in range(47):
    y = 23+i*1.23
    x = random.uniform(19.0,23.7)
    rock('Riprap on harbour bank', (x,y,random.uniform(.05,.65)), (random.uniform(.8,2),random.uniform(.8,2.7),random.uniform(.55,1.95)))

# Waterfront buildings share dimensions and materials, with individual shutters, sills and chimneys.
for row in range(3):
    for j in range(11-row*2):
        x = 22 + row*6.35 + random.uniform(-.85,.85)
        y = 29 + j*5.05+row*2.01+random.uniform(-.75,.75)
        foundation = 1.0+row*2.65 + .5*math.sin(y*.11)
        width, depth = random.uniform(3.8,5.6),random.uniform(3.55,4.63)
        stories = random.choice((2,2,3))
        height = stories*1.47
        wall_mat = random.choice(plasters)
        box('Masonry terrace', (x,y,foundation*.5), (6.5,5.35,foundation), stone, .19)
        box('Limewashed harbour house', (x,y,foundation+height/2), (width,depth,height), wall_mat, .08)
        z = foundation+height
        box('Stone cornice', (x,y,z), (width+.17,depth+.19,.16), concrete, .035)
        slope = .59
        rverts = [(x-width*.54,y-depth*.55,z),(x+width*.54,y-depth*.55,z),
                  (x-width*.54,y+depth*.55,z),(x+width*.54,y+depth*.55,z),
                  (x,y-depth*.55,z+slope),(x,y+depth*.55,z+slope)]
        mesh('Pitched tile roof', rverts, [(0,4,1),(2,3,5),(0,2,5,4),(1,4,5,3)], roof)
        if j%3 == 0:
            box('Brick chimney', (x+.79,y+.74,z+.49), (.33,.41,1.02), roof, .027)
        for floor in range(stories):
            for side in (-1,1):
                wy=y+side*depth*.25
                wz=foundation+.93+floor*1.45
                box('Window surround', (x-width/2-.026,wy,wz), (.105,.66,.88), concrete, .039)
                lit = random.random() > .38
                box('Window glass', (x-width/2-.088,wy,wz), (.036,.49,.68), (warm if random.random()>.45 else soft_warm) if lit else glass, .02)
                box('Window crossbar', (x-width/2-.115,wy,wz), (.028,.51,.046), wall_mat)
                box('Window sill', (x-width/2-.12,wy,wz-.46), (.23,.76,.102), concrete, .02)
                if floor and (j+floor)%4 == 0:
                    box('Painted shutter', (x-width/2-.098,wy+.44,wz), (.067,.26,.74), navy, .011)
            box('Street-facing window', (x,y-depth/2-.042,foundation+.93+floor*1.45), (.65,.088,.76), soft_warm if j%2 else glass, .038)

# Breakwater and headland silhouettes across the channel.
box('Channel breakwater', (-24,88,.12), (53,5.2,1.20), stone, .22)
for i in range(24):
    rock('Breakwater blocks', (-48+i*2.15,86+random.uniform(-.4,.35),.32),
         (random.uniform(.9,2.15),random.uniform(.82,1.68),random.uniform(.60,1.30)))
box('Harbour entrance beacon base', (1.6,87.4,.66), (2.65,2.75,1.68), concrete, .1)
box('Harbour entrance beacon tower', (1.6,87.4,2.78), (1.62,1.62,3.02), ivory, .13)
box('Harbour entrance beacon light', (1.6,87.4,4.55), (1.13,1.13,.72), green, .12)
box('Harbour entrance beacon cap', (1.6,87.4,5.00), (1.58,1.58,.25), navy, .09)
for i in range(14):
    x = -73+i*7.7
    rock('Distant headland', (x,121+random.uniform(-3.5,6),.65),
         (19,random.uniform(12,18),random.uniform(2.5,7.2)))

camera_data = bpy.data.cameras.new('Odyssey camera')
camera = bpy.data.objects.new('Camera • aft quarter to harbour', camera_data)
scene.collection.objects.link(camera)
scene.camera = camera
camera_data.lens = 31
camera_data.clip_end = 490

# Slightly as the ferry straightens, so the shot feels like a moving camera, not a zoom.
poses = [
    (1, (-2.5,5.0,.01), -.12, (-21,-25,14.8), (1,20,1.25), 31),
    (25, (-1.3,14.0,.035), -.09, (-19,-16.2,14.4), (2,27.5,1.25), 32),
    (49, (.05,23.8,.02), -.065, (-15.4,-6.3,13.1), (3.8,37,1.30), 32),
    (73, (1.0,31.5,.005), -.025, (-12.0,4.3,12.1), (4.7,44,1.30), 32),
]
for frame, boat_pos, course, eye, target, lens in poses:
    ferry.location = boat_pos
    ferry.rotation_euler = (.008*math.sin(frame*.09), .007*math.cos(frame*.12), course)
    for path in ('location', 'rotation_euler'):
        ferry.keyframe_insert(data_path=path, frame=frame)
    camera.location = eye
    camera.rotation_euler = (Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    camera_data.lens = lens
    for path in ('location','rotation_euler'):
        camera.keyframe_insert(data_path=path, frame=frame)
    camera_data.keyframe_insert(data_path='lens', frame=frame)

for frame, name in [(1,'01 Depart'),(25,'02 Harbour lights'),(49,'03 Approach'),(73,'04 Arrive')]:
    scene.timeline_markers.new(name, frame=frame)

scene.frame_set(1)
for obj in bpy.context.selected_objects:
    obj.select_set(False)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.region_3d.view_perspective = 'CAMERA'
            area.spaces.active.clip_end = 500
bpy.context.preferences.filepaths.save_version = 0
directory = Path(os.environ.get('ODYSSEY_OUTPUT', 'out/odyssey')).absolute()
directory.mkdir(parents=True, exist_ok=True)
scene.render.filepath = str(directory / 'odyssey_')
bpy.ops.wm.save_as_mainfile(filepath=str(directory / 'Odyssey.blend'))
