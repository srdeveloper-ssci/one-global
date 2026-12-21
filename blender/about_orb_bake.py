"""
Bake the About orb's cloud colours (about_orb.py) into a texture for the web.

The Blender orb is a volume behind rough glass, which glTF cannot carry. This
bakes what a ray sees looking into the clouds from each point of the sphere:
the cloud colour averaged over a few depths along that direction, weighted toward
the dense core. It writes:

  public/models/about-orb.glb          UV sphere (geometry + UVs only)
  blender/about_orb_clouds.png         1024 x 512 baked colour (UVs of that sphere)

Run:  blender -b -P blender/about_orb_bake.py -- <repo_root>
Then convert the PNG to public/textures/about-orb-clouds.webp.
"""
import os
import sys

import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ROOT = os.path.abspath(argv[0] if argv else os.path.join(os.path.dirname(__file__), ".."))

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 16
scene.cycles.device = "CPU"


def hex_rgb(h, a=1.0):
    h = h.lstrip("#")
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, a)


# Same sphere as the glass shell; three.js scales it to the anchor
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=1.0)
ob = bpy.context.active_object
ob.name = "AboutOrb"
bpy.ops.object.shade_smooth()

img = bpy.data.images.new("about_orb_clouds", 1024, 512, alpha=False)
img.colorspace_settings.name = "sRGB"

m = bpy.data.materials.new("M_Bake")
m.use_nodes = True
nt = m.node_tree
N, L = nt.nodes, nt.links
N.clear()
out = N.new("ShaderNodeOutputMaterial")
coord = N.new("ShaderNodeTexCoord")
sep = N.new("ShaderNodeSeparateXYZ")
L.new(coord.outputs["Object"], sep.inputs["Vector"])

# Depths along the ray into the core (radius of the cloud sphere = 0.96) and their weights
SAMPLES = [(0.25, 0.4), (0.5, 0.33), (0.78, 0.27)]
total = None
for r, w in SAMPLES:
    scale = N.new("ShaderNodeVectorMath"); scale.operation = "SCALE"
    scale.inputs["Scale"].default_value = r * 0.96
    L.new(coord.outputs["Object"], scale.inputs[0])

    noise = N.new("ShaderNodeTexNoise")  # identical to about_orb.py
    noise.noise_dimensions = "3D"
    noise.inputs["Scale"].default_value = 1.1
    noise.inputs["Detail"].default_value = 2.0
    noise.inputs["Roughness"].default_value = 0.45
    noise.inputs["Distortion"].default_value = 0.6
    L.new(scale.outputs["Vector"], noise.inputs["Vector"])

    # bias = -0.22 * z, with z of the sample point (direction z * depth)
    bz = N.new("ShaderNodeMath"); bz.operation = "MULTIPLY"
    bz.inputs[1].default_value = -0.22 * r * 0.96
    L.new(sep.outputs["Z"], bz.inputs[0])
    fac = N.new("ShaderNodeMath"); fac.operation = "ADD"
    L.new(noise.outputs["Fac"], fac.inputs[0])
    L.new(bz.outputs[0], fac.inputs[1])
    wf = N.new("ShaderNodeMath"); wf.operation = "MULTIPLY"
    wf.inputs[1].default_value = w
    L.new(fac.outputs[0], wf.inputs[0])
    if total is None:
        total = wf
    else:
        s = N.new("ShaderNodeMath"); s.operation = "ADD"
        L.new(total.outputs[0], s.inputs[0])
        L.new(wf.outputs[0], s.inputs[1])
        total = s

ramp = N.new("ShaderNodeValToRGB")  # identical to about_orb.py
cr = ramp.color_ramp
cr.interpolation = "EASE"
cr.elements[0].position = 0.36; cr.elements[0].color = hex_rgb("#e4f1fb")
cr.elements[1].position = 0.82; cr.elements[1].color = hex_rgb("#3b5f9c")
e = cr.elements.new(0.48); e.color = hex_rgb("#8ad2ec")
e = cr.elements.new(0.64); e.color = hex_rgb("#6a8fc6")
# Averaging the depths pulls every value toward the middle (flat mid-blue); spread them
# back out around 0.55 so the pale / cyan / navy regions read as in the render.
CONTRAST = 1.8
spread = N.new("ShaderNodeMath"); spread.operation = "MULTIPLY_ADD"
spread.inputs[1].default_value = CONTRAST
spread.inputs[2].default_value = 0.55 * (1 - CONTRAST)
L.new(total.outputs[0], spread.inputs[0])
L.new(spread.outputs[0], ramp.inputs["Fac"])

emit = N.new("ShaderNodeEmission")
L.new(ramp.outputs["Color"], emit.inputs["Color"])
L.new(emit.outputs["Emission"], out.inputs["Surface"])

tex = N.new("ShaderNodeTexImage")
tex.image = img
N.active = tex
ob.data.materials.append(m)

bpy.ops.object.select_all(action="DESELECT")
ob.select_set(True)
bpy.context.view_layer.objects.active = ob
scene.render.bake.margin = 16
bpy.ops.object.bake(type="EMIT")

png = os.path.join(ROOT, "blender", "about_orb_clouds.png")
img.filepath_raw = png
img.file_format = "PNG"
img.save()

# Geometry only: the material is a custom shader on the web side
ob.data.materials.clear()
glb = os.path.join(ROOT, "public", "models", "about-orb.glb")
bpy.ops.export_scene.gltf(
    filepath=glb,
    export_format="GLB",
    use_selection=True,
    export_materials="NONE",
    export_normals=True,
    export_yup=True,
)
print("DONE", png, glb)
