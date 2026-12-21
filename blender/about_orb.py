"""
About-section orb (Figma "Blur_bottom"): a frosted glass sphere holding soft
navy / cyan / white clouds, with a hairline cyan rim.

Run:  blender -b -P blender/about_orb.py -- <out_dir>
Writes <out_dir>/about_orb.blend and <out_dir>/about_orb_preview.png
"""
import math
import os
import sys

import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else os.path.dirname(__file__))
os.makedirs(OUT, exist_ok=True)

# ---------------------------------------------------------------- reset scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def hex_rgb(h, a=1.0):
    h = h.lstrip("#")
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, a)


def new_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (900, 0)
    return m, nt, out


def sphere(name, radius, segs=128, rings=64):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=radius)
    ob = bpy.context.active_object
    ob.name = name
    bpy.ops.object.shade_smooth()
    return ob


# ---------------------------------------------------------------- interior clouds
# Volume inside the glass: 4D noise + a directional bias so the colours sit where
# the Figma orb has them (navy centre/bottom, cyan top, pale left and right).
core = sphere("Orb_Clouds", 0.96, 96, 48)
m, nt, out = new_mat("M_Clouds")
N = nt.nodes
L = nt.links

coord = N.new("ShaderNodeTexCoord"); coord.location = (-1400, 0)

noise = N.new("ShaderNodeTexNoise"); noise.location = (-1150, 150)
noise.noise_dimensions = "3D"
noise.inputs["Scale"].default_value = 1.1
noise.inputs["Detail"].default_value = 2.0
noise.inputs["Roughness"].default_value = 0.45
noise.inputs["Distortion"].default_value = 0.6
L.new(coord.outputs["Object"], noise.inputs["Vector"])

# Directional bias: -y (down) and a little toward +x pushes toward navy
sep = N.new("ShaderNodeSeparateXYZ"); sep.location = (-1150, -200)
L.new(coord.outputs["Object"], sep.inputs["Vector"])
bias = N.new("ShaderNodeMath"); bias.location = (-950, -200)
bias.operation = "MULTIPLY_ADD"
bias.inputs[1].default_value = -0.22  # z (up) lightens
bias.inputs[2].default_value = 0.0
L.new(sep.outputs["Z"], bias.inputs[0])

mix = N.new("ShaderNodeMath"); mix.location = (-750, 50)
mix.operation = "ADD"
L.new(noise.outputs["Fac"], mix.inputs[0])
L.new(bias.outputs[0], mix.inputs[1])

ramp = N.new("ShaderNodeValToRGB"); ramp.location = (-550, 50)
cr = ramp.color_ramp
cr.interpolation = "EASE"
cr.elements[0].position = 0.36; cr.elements[0].color = hex_rgb("#e4f1fb")  # pale / white
cr.elements[1].position = 0.82; cr.elements[1].color = hex_rgb("#3b5f9c")  # navy
e = cr.elements.new(0.48); e.color = hex_rgb("#8ad2ec")                    # cyan
e = cr.elements.new(0.64); e.color = hex_rgb("#6a8fc6")                    # mid blue
L.new(mix.outputs[0], ramp.inputs["Fac"])

# Density: fade out toward the shell so the clouds feel suspended, not painted on
grad = N.new("ShaderNodeTexGradient"); grad.location = (-950, -450)
grad.gradient_type = "SPHERICAL"
L.new(coord.outputs["Object"], grad.inputs["Vector"])
dens = N.new("ShaderNodeMath"); dens.location = (-750, -450)
dens.operation = "MULTIPLY"
dens.inputs[1].default_value = 10.0
L.new(grad.outputs["Fac"], dens.inputs[0])

vol = N.new("ShaderNodeVolumePrincipled"); vol.location = (-250, 0)
vol.inputs["Anisotropy"].default_value = 0.3
L.new(ramp.outputs["Color"], vol.inputs["Color"])
L.new(ramp.outputs["Color"], vol.inputs["Emission Color"])
vol.inputs["Emission Strength"].default_value = 0.62
L.new(dens.outputs[0], vol.inputs["Density"])
L.new(vol.outputs["Volume"], out.inputs["Volume"])
core.data.materials.append(m)

# ---------------------------------------------------------------- frosted glass shell
shell = sphere("Orb_Glass", 1.0)
m, nt, out = new_mat("M_FrostedGlass")
N = nt.nodes
L = nt.links

bsdf = N.new("ShaderNodeBsdfPrincipled"); bsdf.location = (300, 0)
bsdf.inputs["Base Color"].default_value = hex_rgb("#f4fbff")
bsdf.inputs["Transmission Weight"].default_value = 1.0
bsdf.inputs["Roughness"].default_value = 0.42   # the blur
bsdf.inputs["IOR"].default_value = 1.33
bsdf.inputs["Specular IOR Level"].default_value = 0.25

# Pebbled frost: fine voronoi bump
vor = N.new("ShaderNodeTexVoronoi"); vor.location = (-300, -300)
vor.inputs["Scale"].default_value = 140.0
bump = N.new("ShaderNodeBump"); bump.location = (0, -300)
bump.inputs["Strength"].default_value = 0.08
bump.inputs["Distance"].default_value = 0.002
L.new(vor.outputs["Distance"], bump.inputs["Height"])
L.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

# Hairline cyan rim: fresnel-masked emission added on top
lw = N.new("ShaderNodeLayerWeight"); lw.location = (0, 300)
lw.inputs["Blend"].default_value = 0.04
rim = N.new("ShaderNodeEmission"); rim.location = (300, 300)
rim.inputs["Color"].default_value = hex_rgb("#7fd8f3")
rimpow = N.new("ShaderNodeMath"); rimpow.location = (150, 450)
rimpow.operation = "POWER"
rimpow.inputs[1].default_value = 12.0
L.new(lw.outputs["Facing"], rimpow.inputs[0])
rimamt = N.new("ShaderNodeMath"); rimamt.location = (300, 450)
rimamt.operation = "MULTIPLY"
rimamt.inputs[1].default_value = 3.0
L.new(rimpow.outputs[0], rimamt.inputs[0])
L.new(rimamt.outputs[0], rim.inputs["Strength"])

# Milky veil: frosted glass scatters more toward the silhouette, so the edges go pale
milky = N.new("ShaderNodeEmission"); milky.location = (300, -150)
milky.inputs["Color"].default_value = hex_rgb("#f2f9fe")
veil = N.new("ShaderNodeMath"); veil.location = (300, 600)
veil.operation = "POWER"
veil.inputs[1].default_value = 2.2
L.new(lw.outputs["Facing"], veil.inputs[0])
veilamt = N.new("ShaderNodeMath"); veilamt.location = (450, 600)
veilamt.operation = "MULTIPLY"
veilamt.inputs[1].default_value = 0.6
L.new(veil.outputs[0], veilamt.inputs[0])
mixs = N.new("ShaderNodeMixShader"); mixs.location = (500, 0)
L.new(veilamt.outputs[0], mixs.inputs["Fac"])
L.new(bsdf.outputs["BSDF"], mixs.inputs[1])
L.new(milky.outputs["Emission"], mixs.inputs[2])

add = N.new("ShaderNodeAddShader"); add.location = (650, 0)
L.new(mixs.outputs["Shader"], add.inputs[0])
L.new(rim.outputs["Emission"], add.inputs[1])
L.new(add.outputs["Shader"], out.inputs["Surface"])
shell.data.materials.append(m)

# Group both under one empty so the web export / animation moves them together
bpy.ops.object.empty_add(type="SPHERE", radius=1.05)
root = bpy.context.active_object
root.name = "AboutOrb"
for ob in (core, shell):
    ob.parent = root
root.rotation_euler = (math.radians(8), 0, math.radians(-20))

# ---------------------------------------------------------------- world, lights, camera
world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = hex_rgb("#f7fbfe")
bg.inputs["Strength"].default_value = 1.0

bpy.ops.object.light_add(type="AREA", location=(-3, -3, 4))
key = bpy.context.active_object
key.data.energy = 400; key.data.size = 4
key.rotation_euler = (math.radians(45), 0, math.radians(-40))

bpy.ops.object.camera_add(location=(0, -6.2, 0), rotation=(math.radians(90), 0, 0))
cam = bpy.context.active_object
cam.data.lens = 85
scene.camera = cam

# ---------------------------------------------------------------- render
scene.render.engine = "CYCLES"
scene.cycles.samples = 160
scene.cycles.use_denoising = True
scene.cycles.volume_step_rate = 0.5
scene.cycles.transmission_bounces = 12
scene.cycles.volume_bounces = 2
scene.render.resolution_x = 800
scene.render.resolution_y = 800
scene.render.film_transparent = True
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "None"

prefs = bpy.context.preferences.addons.get("cycles")
if prefs:
    cp = prefs.preferences
    for backend in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
        try:
            cp.compute_device_type = backend
            cp.get_devices()
            if any(d.type != "CPU" for d in cp.devices):
                for d in cp.devices:
                    d.use = True
                scene.cycles.device = "GPU"
                break
        except TypeError:
            continue

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "about_orb.blend"))
scene.render.filepath = os.path.join(OUT, "about_orb_preview.png")
bpy.ops.render.render(write_still=True)
print("DONE", OUT)
