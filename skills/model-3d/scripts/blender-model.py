"""blender-model.py: builds a photoreal product model in Blender, bakes its PBR maps, exports a web GLB
and renders a poster. Lane 1 of the model-3d skill (Blender, procedural and reproducible).

Run it with Blender in the background, or with the `bpy` Python module:

    blender -b -P blender-model.py -- --out build/vase --tex 4096 --samples 128
    python3 blender-model.py --out build/vase --tex 1024 --samples 16      # with `pip install bpy`

What it does, in the order the Blender manual and the model-3d references teach it:
  1. model     a lathe (Screw modifier on a closed profile), Subdivision Surface, smooth shading;
               scale applied before unwrapping (Freeman, ch. 11)
  2. unwrap    Smart UV Project with a 0.007 island margin (Freeman, ch. 11)
  3. shade     one procedural Principled BSDF: glaze and bare clay, speckle, roughness variation, bump
  4. bake      Base Color, Roughness, Normal to images at --tex pixels; procedural nodes do not export to
               glTF, baked images do (Freeman, ch. 11; Straccia, ch. 4 "Texture baking")
  5. rebuild   a glTF-clean material: image -> Principled, data maps as Non-Color (Freeman, ch. 6)
  6. export    GLB with Y up, modifiers applied, WebP textures (Blender glTF 2.0 exporter)
  7. render    a Cycles poster from the hero camera: the fallback image and the LCP image of the page

The script changes nothing outside --out. Every number it uses is an argument or a named constant.
"""
import argparse
import json
import math
import os
import sys

import bpy
import bmesh

# ---------------------------------------------------------------------------------------- arguments

def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser(description="Photoreal procedural vase: model, bake, GLB, poster.")
    p.add_argument("--out", required=True, help="output folder")
    p.add_argument("--tex", type=int, default=4096, help="baked texture size in pixels (source: 4096)")
    p.add_argument("--samples", type=int, default=128, help="Cycles samples for the poster")
    p.add_argument("--bake-samples", type=int, default=16, help="Cycles samples for baking")
    p.add_argument("--steps", type=int, default=96, help="lathe steps around the axis")
    p.add_argument("--subdiv", type=int, default=2, help="Subdivision Surface levels (applied)")
    p.add_argument("--poster", default="1600x1200", help="poster size WxH")
    p.add_argument("--glaze", default="0.60,0.53,0.43", help="glaze colour, linear RGB 0-1")
    p.add_argument("--clay", default="0.30,0.19,0.12", help="bare clay colour, linear RGB 0-1")
    p.add_argument("--seed", type=int, default=7, help="noise seed: same seed, same object")
    return p.parse_args(argv)


ARGS = parse_args()
OUT = os.path.abspath(ARGS.out)
os.makedirs(OUT, exist_ok=True)
rgb = lambda s: tuple(float(v) for v in s.split(",")) + (1.0,)

# Real-world scale (metres): a 24 cm vase. Lights, depth of field and physics read units as metres,
# so a model at the wrong scale looks wrong (dimensional analysis: Chen and Moser, ch. 5.2).
HEIGHT = 0.24
# Closed profile (radius, height) from the foot, up the outer wall, over the lip, down the inner wall.
PROFILE = [
    (0.000, 0.000), (0.040, 0.000), (0.043, 0.004), (0.046, 0.010), (0.062, 0.030), (0.078, 0.060),
    (0.084, 0.090), (0.080, 0.120), (0.066, 0.155), (0.050, 0.185), (0.043, 0.205), (0.044, 0.222),
    (0.049, 0.234), (0.052, 0.240), (0.048, 0.241), (0.044, 0.236), (0.040, 0.222), (0.039, 0.205),
    (0.045, 0.185), (0.060, 0.155), (0.074, 0.120), (0.078, 0.090), (0.072, 0.060), (0.056, 0.032),
    (0.040, 0.022), (0.000, 0.020),
]
FOOT_HEIGHT = 0.012   # below this the clay is bare (unglazed foot ring)

# ---------------------------------------------------------------------------------------- scene

def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.unit_settings.system = "METRIC"
    return scene


def build_vase():
    mesh = bpy.data.meshes.new("vase")
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0.0, z)) for r, z in PROFILE]
    for a, b in zip(verts, verts[1:]):
        bm.edges.new((a, b))
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("vase", mesh)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)

    screw = obj.modifiers.new("lathe", "SCREW")
    screw.axis = "Z"
    screw.steps = ARGS.steps
    screw.render_steps = ARGS.steps
    screw.use_merge_vertices = True          # weld the seam and the points on the axis
    screw.merge_threshold = 1e-5
    screw.use_normal_calculate = True
    sub = obj.modifiers.new("smooth", "SUBSURF")
    sub.levels = ARGS.subdiv
    sub.render_levels = ARGS.subdiv
    for m in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)

    for poly in obj.data.polygons:
        poly.use_smooth = True
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return obj


def unwrap(obj):
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.007, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode="OBJECT")

# ---------------------------------------------------------------------------------------- material

def node(nodes, kind, x, y, **props):
    n = nodes.new(kind)
    n.location = (x, y)
    for k, v in props.items():
        setattr(n, k, v)
    return n


def procedural_material():
    """Glazed ceramic over bare clay. Realism comes from variation, not from detail (Freeman, ch. 6:
    'real materials are never perfectly uniform'): speckle in the glaze, roughness that wanders,
    a pooled darker glaze near the foot, a faint bump."""
    mat = bpy.data.materials.new("ceramic_procedural")
    mat.use_nodes = True
    nt = mat.node_tree
    nodes, links = nt.nodes, nt.links
    nodes.clear()
    out = node(nodes, "ShaderNodeOutputMaterial", 1200, 0)
    bsdf = node(nodes, "ShaderNodeBsdfPrincipled", 900, 0)
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    coord = node(nodes, "ShaderNodeTexCoord", -1400, 0)
    seed = node(nodes, "ShaderNodeMapping", -1200, 0)
    seed.inputs["Location"].default_value = (ARGS.seed * 1.37, ARGS.seed * 2.11, 0.0)
    links.new(coord.outputs["Object"], seed.inputs["Vector"])

    # Mask: 0 on the bare foot, 1 on the glaze, with a soft drip line.
    xyz = node(nodes, "ShaderNodeSeparateXYZ", -1000, 300)
    links.new(coord.outputs["Object"], xyz.inputs["Vector"])
    drip = node(nodes, "ShaderNodeTexNoise", -1000, 500)
    drip.inputs["Scale"].default_value = 18.0
    drip.inputs["Detail"].default_value = 4.0
    links.new(seed.outputs["Vector"], drip.inputs["Vector"])
    dz = node(nodes, "ShaderNodeMath", -800, 400, operation="MULTIPLY_ADD")
    links.new(drip.outputs["Fac"], dz.inputs[0])
    dz.inputs[1].default_value = 0.008
    links.new(xyz.outputs["Z"], dz.inputs[2])
    mask = node(nodes, "ShaderNodeMapRange", -600, 400)
    mask.inputs["From Min"].default_value = FOOT_HEIGHT + 0.004
    mask.inputs["From Max"].default_value = FOOT_HEIGHT + 0.007
    links.new(dz.outputs["Value"], mask.inputs["Value"])

    # Glaze colour: base + darker pooling low on the body + fine iron speckle.
    pool = node(nodes, "ShaderNodeMapRange", -600, 150)
    pool.inputs["From Min"].default_value = 0.02
    pool.inputs["From Max"].default_value = 0.09
    links.new(xyz.outputs["Z"], pool.inputs["Value"])
    glaze_low = node(nodes, "ShaderNodeMix", -400, 150, data_type="RGBA")
    glaze_low.inputs["A"].default_value = tuple(c * 0.78 for c in rgb(ARGS.glaze)[:3]) + (1.0,)
    glaze_low.inputs["B"].default_value = rgb(ARGS.glaze)
    links.new(pool.outputs["Result"], glaze_low.inputs["Factor"])

    speck = node(nodes, "ShaderNodeTexVoronoi", -1000, -100)
    speck.inputs["Scale"].default_value = 420.0
    links.new(seed.outputs["Vector"], speck.inputs["Vector"])
    speck_mask = node(nodes, "ShaderNodeMapRange", -800, -100)
    speck_mask.inputs["From Min"].default_value = 0.0
    speck_mask.inputs["From Max"].default_value = 0.06
    speck_mask.inputs["To Min"].default_value = 1.0
    speck_mask.inputs["To Max"].default_value = 0.0
    speck_mask.clamp = True
    links.new(speck.outputs["Distance"], speck_mask.inputs["Value"])
    speck_col = node(nodes, "ShaderNodeMix", -200, 150, data_type="RGBA")
    speck_col.inputs["B"].default_value = (0.09, 0.06, 0.045, 1.0)
    links.new(glaze_low.outputs["Result"], speck_col.inputs["A"])
    links.new(speck_mask.outputs["Result"], speck_col.inputs["Factor"])

    # Bare clay: grainy, darker in the pores.
    grain = node(nodes, "ShaderNodeTexNoise", -1000, -400)
    grain.inputs["Scale"].default_value = 900.0
    grain.inputs["Detail"].default_value = 2.0
    links.new(seed.outputs["Vector"], grain.inputs["Vector"])
    clay_col = node(nodes, "ShaderNodeMix", -400, -250, data_type="RGBA")
    clay_col.inputs["A"].default_value = tuple(c * 0.7 for c in rgb(ARGS.clay)[:3]) + (1.0,)
    clay_col.inputs["B"].default_value = rgb(ARGS.clay)
    links.new(grain.outputs["Fac"], clay_col.inputs["Factor"])

    color = node(nodes, "ShaderNodeMix", 200, 200, data_type="RGBA")
    links.new(mask.outputs["Result"], color.inputs["Factor"])
    links.new(clay_col.outputs["Result"], color.inputs["A"])
    links.new(speck_col.outputs["Result"], color.inputs["B"])
    links.new(color.outputs["Result"], bsdf.inputs["Base Color"])

    # Roughness: glaze 0.12-0.30 wandering, clay 0.85.
    wander = node(nodes, "ShaderNodeTexNoise", -1000, -700)
    wander.inputs["Scale"].default_value = 6.0
    wander.inputs["Detail"].default_value = 6.0
    links.new(seed.outputs["Vector"], wander.inputs["Vector"])
    glaze_rough = node(nodes, "ShaderNodeMapRange", -600, -700)
    glaze_rough.inputs["To Min"].default_value = 0.12
    glaze_rough.inputs["To Max"].default_value = 0.30
    links.new(wander.outputs["Fac"], glaze_rough.inputs["Value"])
    rough = node(nodes, "ShaderNodeMix", 200, -300, data_type="FLOAT")
    rough.inputs["A"].default_value = 0.85
    links.new(mask.outputs["Result"], rough.inputs["Factor"])
    links.new(glaze_rough.outputs["Result"], rough.inputs["B"])
    links.new(rough.outputs["Result"], bsdf.inputs["Roughness"])

    # Surface relief: a faint ripple from throwing on the wheel + clay grain on the foot.
    ripple = node(nodes, "ShaderNodeTexWave", -1000, -1000, wave_type="BANDS", bands_direction="Z")
    ripple.inputs["Scale"].default_value = 45.0
    ripple.inputs["Distortion"].default_value = 2.0
    links.new(seed.outputs["Vector"], ripple.inputs["Vector"])
    height = node(nodes, "ShaderNodeMix", 200, -700, data_type="FLOAT")
    links.new(mask.outputs["Result"], height.inputs["Factor"])
    links.new(grain.outputs["Fac"], height.inputs["A"])
    links.new(ripple.outputs["Fac"], height.inputs["B"])
    bump = node(nodes, "ShaderNodeBump", 600, -500)
    bump.inputs["Strength"].default_value = 0.08
    bump.inputs["Distance"].default_value = 0.0004
    links.new(height.outputs["Result"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    bsdf.inputs["Metallic"].default_value = 0.0      # ceramic is a dielectric
    bsdf.inputs["IOR"].default_value = 1.5           # glass-like glaze
    return mat

# ---------------------------------------------------------------------------------------- bake

def bake_maps(obj, mat):
    size = ARGS.tex
    scene = bpy.context.scene
    scene.cycles.samples = ARGS.bake_samples
    scene.render.bake.margin = max(4, size // 256)    # padding stops seams bleeding at lower mips
    nodes = mat.node_tree.nodes
    images = {}
    plan = [  # (map, bake type, colour space, pass filter)
        ("basecolor", "DIFFUSE", "sRGB", {"COLOR"}),
        ("roughness", "ROUGHNESS", "Non-Color", set()),
        ("normal", "NORMAL", "Non-Color", set()),
    ]
    for name, kind, space, passes in plan:
        img = bpy.data.images.new(f"vase_{name}", width=size, height=size, alpha=False, float_buffer=False)
        img.colorspace_settings.name = space
        target = nodes.new("ShaderNodeTexImage")
        target.image = img
        for n in nodes:
            n.select = False
        target.select = True
        nodes.active = target
        kwargs = {"type": kind}
        if passes:
            kwargs["pass_filter"] = passes
        bpy.ops.object.bake(**kwargs)
        path = os.path.join(OUT, f"vase_{name}.png")
        img.filepath_raw = path
        img.file_format = "PNG"
        img.save()
        nodes.remove(target)
        images[name] = img
        print(f"[bake] {name} {size}px -> {path}", flush=True)
    return images


def clean_material(images):
    """The material that goes to the web: only what glTF can carry (metallic-roughness PBR)."""
    mat = bpy.data.materials.new("ceramic")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    col = nodes.new("ShaderNodeTexImage"); col.image = images["basecolor"]; col.location = (-600, 300)
    rou = nodes.new("ShaderNodeTexImage"); rou.image = images["roughness"]; rou.location = (-600, 0)
    nor = nodes.new("ShaderNodeTexImage"); nor.image = images["normal"]; nor.location = (-600, -300)
    nmap = nodes.new("ShaderNodeNormalMap"); nmap.location = (-300, -300)
    links.new(col.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(rou.outputs["Color"], bsdf.inputs["Roughness"])
    links.new(nor.outputs["Color"], nmap.inputs["Color"])
    links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Metallic"].default_value = 0.0
    return mat

# ---------------------------------------------------------------------------------------- export

def export_glb(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    path = os.path.join(OUT, "vase-source.glb")
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,          # three.js derives tangents for normal maps
        export_materials="EXPORT",
        export_image_format="WEBP",
        export_image_quality=92,        # source quality; glTF-Transform re-encodes per device
        export_animations=False,
    )
    print(f"[export] {path} ({os.path.getsize(path) / 1e6:.2f} MB)", flush=True)
    return path

# ---------------------------------------------------------------------------------------- poster

def area_light(name, location, size, power, color=(1, 1, 1)):
    data = bpy.data.lights.new(name, "AREA")
    data.shape = "RECTANGLE"
    data.size, data.size_y = size
    data.energy = power
    data.color = color
    light = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(light)
    light.location = location
    direction = -light.location.normalized() if light.location.length else None
    if direction is not None:
        light.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return light


def render_poster(obj):
    scene = bpy.context.scene
    w, h = (int(v) for v in ARGS.poster.lower().split("x"))
    scene.render.resolution_x, scene.render.resolution_y = w, h
    scene.cycles.samples = ARGS.samples
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Base Contrast" if "AgX - Base Contrast" in [
        i.identifier for i in scene.view_settings.bl_rna.properties["look"].enum_items] else "None"

    world = bpy.data.worlds.new("studio")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.05, 0.045, 0.04, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.4
    scene.world = world

    # Cyclorama: a floor that bends into a wall, so there is no horizon line.
    bpy.ops.mesh.primitive_plane_add(size=4, location=(0, 0, 0))
    cyc = bpy.context.active_object
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.subdivide(number_cuts=24)
    bpy.ops.object.mode_set(mode="OBJECT")
    for v in cyc.data.vertices:
        if v.co.y > 0.4:
            t = v.co.y - 0.4
            v.co.z = t * t * 1.2
    for p in cyc.data.polygons:
        p.use_smooth = True
    backdrop = bpy.data.materials.new("backdrop")
    backdrop.use_nodes = True
    b = backdrop.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.22, 0.20, 0.18, 1)
    b.inputs["Roughness"].default_value = 0.9
    cyc.data.materials.append(backdrop)

    # Three-point studio: big soft key, fill, narrow rim strip from behind (Freeman, ch. 7: light).
    area_light("key", (-0.55, -0.45, 0.55), (0.6, 0.6), 16.0, (1.0, 0.96, 0.9))
    area_light("fill", (0.7, -0.35, 0.25), (0.8, 0.8), 3.0, (0.9, 0.95, 1.0))
    area_light("rim", (0.25, 0.6, 0.45), (0.08, 0.7), 12.0)

    cam_data = bpy.data.cameras.new("hero")
    cam_data.lens = 85                     # long lens for a product: no wide-angle distortion
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = 5.6
    cam = bpy.data.objects.new("hero", cam_data)
    scene.collection.objects.link(cam)
    cam.location = (0.0, -1.05, 0.30)
    target = (0.0, 0.0, HEIGHT * 0.48)
    from mathutils import Vector
    direction = Vector(target) - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    cam_data.dof.focus_distance = direction.length
    scene.camera = cam

    path = os.path.join(OUT, "vase-poster.png")
    scene.render.filepath = path
    scene.render.image_settings.file_format = "PNG"
    bpy.ops.render.render(write_still=True)
    print(f"[render] {path}", flush=True)
    return path

# ---------------------------------------------------------------------------------------- main

def main():
    reset_scene()
    obj = build_vase()
    unwrap(obj)
    mat = procedural_material()
    obj.data.materials.append(mat)
    images = bake_maps(obj, mat)
    obj.data.materials.clear()
    obj.data.materials.append(clean_material(images))
    glb = export_glb(obj)
    tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
    poster = render_poster(obj)
    report = {"glb": glb, "poster": poster, "triangles": tris, "textureSize": ARGS.tex,
              "maps": ["basecolor", "roughness", "normal"], "heightMetres": HEIGHT,
              "blender": bpy.app.version_string}
    with open(os.path.join(OUT, "model-report.json"), "w") as f:
        json.dump(report, f, indent=2)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
