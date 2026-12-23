"""
Glass ribbon globe — the "Transparent glass ribbon globe" of the Contact sections, as a 3D model.

The design render is not one true spiral (its back strips end behind the front bands), so a helix
formula can't reproduce it. Instead both edges of every strip were traced from the render and are
lifted onto the sphere here (front half toward the viewer, back half away), joined and given glass
thickness. From the front the model lines up with the design; it is made to sway, not to be spun
all the way round. The right-hand globe is the same model mirrored.

Writes:
  blender/glass_globe.blend            model + glass material + studio (open this to edit)
  blender/glass_globe_preview.png      Cycles render from the design's angle
  blender/glass_globe_front.png        design glass baked for the front bands  \\ convert both to
  blender/glass_globe_back.png         the same with the hidden back filled in / public/textures/*.webp
  public/models/glass-globe.glb        geometry; uv = position in the design picture,
                                       uv1 = (0..1 along its strip, 1 on the back half)

Run:  blender -b -P blender/glass_globe.py -- <repo_root> <design.png> [--no-render]
"""
import math
import os
import sys

import bpy
import numpy as np

argv = sys.argv[sys.argv.index("--") + 1:]
ROOT, DESIGN = os.path.abspath(argv[0]), argv[1]
OUT = os.path.join(ROOT, "blender")

# --- Tracing: pixels of the design scaled to 1200 wide ----------------------------------------
CX, CY, R = 573.0, 629.0, 385.0
X0, Y0, SIZE = 173.0, 229.0, 800.0   # square of the design that the textures cover
THICK = 0.042                         # glass depth, fraction of the radius
GROW = 1.6                            # px added outside each traced edge

# Each strip: edge A and edge B as (front points, back points). The last front point is where that
# edge turns round the bottom of the globe. Strips with no front half live on the back only.
STRIPS = {
    "band0": (
        ([(505, 257), (455, 267), (400, 288), (350, 320), (300, 362), (240, 430), (205, 500), (188, 570), (183, 640), (188, 700), (201, 760), (225, 825), (255, 875), (290, 912)],
         [(287, 885), (272, 850), (265, 812), (250, 775), (235, 752), (211, 737)]),
        ([(505, 262), (455, 280), (400, 301), (345, 332), (300, 369), (250, 445), (225, 490), (211, 545), (204, 600), (203, 650), (208, 705), (216, 750), (240, 815), (270, 870), (320, 925)],
         [(318, 890), (308, 850), (290, 805), (268, 779), (250, 762), (232, 747), (212, 736)]),
    ),
    "band1": (
        ([(778, 306), (740, 281), (700, 265), (640, 251), (580, 247), (520, 253), (470, 274), (440, 291), (400, 324), (350, 379), (318, 424), (290, 474), (272, 540), (264, 610), (265, 680), (274, 750), (290, 812), (312, 870), (345, 915), (395, 957), (440, 985)],
         [(462, 950), (450, 900), (408, 820), (355, 765), (320, 735), (290, 710), (265, 694), (240, 689), (222, 692), (208, 706)]),
        ([(778, 307), (740, 284), (700, 268), (640, 257), (580, 257), (520, 275), (470, 303), (430, 345), (395, 400), (370, 455), (357, 520), (352, 590), (352, 650), (358, 710), (371, 775), (391, 840), (416, 910), (456, 970), (503, 1003)],
         [(518, 985), (516, 950), (501, 895), (470, 835), (440, 790), (400, 740), (360, 706), (320, 683), (290, 671), (265, 667), (235, 675), (215, 690), (207, 702)]),
    ),
    "band2": (
        ([(962, 600), (947, 540), (921, 460), (891, 402), (850, 357), (800, 327), (750, 307), (700, 298), (650, 302), (600, 325), (560, 357), (530, 400), (505, 455), (488, 520), (478, 590), (473, 650), (476, 720), (485, 790), (502, 860), (529, 925), (560, 983), (600, 1008)],
         [(636, 960), (632, 870), (600, 780), (550, 705), (500, 657), (470, 637), (440, 605), (400, 575), (355, 557), (330, 558), (306, 564)]),
        ([(953, 590), (934, 515), (904, 465), (869, 412), (828, 366), (800, 350), (760, 343), (720, 353), (690, 379), (661, 418), (641, 460), (628, 520), (620, 580), (618, 640), (623, 700), (635, 760), (653, 830), (681, 900), (713, 947), (747, 964)],
         [(765, 945), (769, 905), (758, 860), (736, 805), (706, 740), (671, 680), (620, 620), (585, 595), (530, 575), (480, 559), (430, 546), (390, 540), (355, 541), (330, 543), (304, 552)]),
    ),
    "band3": (
        ([(950, 570), (932, 508), (902, 466), (870, 440), (835, 427), (800, 433), (775, 454), (755, 480), (740, 520), (732, 570), (729, 620), (730, 680), (737, 740), (749, 800), (769, 855), (789, 890), (815, 910)],
         [(848, 875), (858, 820), (845, 740), (815, 650), (780, 590), (737, 535), (700, 488), (652, 438), (600, 412), (546, 385), (500, 375), (450, 370), (414, 371), (400, 364)]),
        ([(944, 565), (915, 495), (893, 470), (865, 456), (848, 461), (833, 480), (823, 515), (818, 560), (818, 610), (823, 650), (835, 705), (851, 755), (873, 795), (896, 816)],
         [(910, 795), (912, 765), (906, 720), (891, 670), (861, 605), (818, 547), (790, 510), (756, 477), (710, 444), (664, 410), (620, 380), (565, 355), (520, 342), (470, 336), (435, 336), (415, 341), (400, 354)]),
    ),
    "band4": (
        ([(922, 508), (908, 505), (893, 519), (886, 545), (884, 580), (887, 620), (897, 660), (911, 695), (924, 712), (938, 718)],
         [(948, 690), (944, 650), (941, 610), (930, 565), (916, 523)]),
        ([(922, 513), (912, 513), (908, 530), (908, 560), (916, 590), (929, 630), (941, 650), (953, 662)],
         [(961, 645), (963, 610), (955, 565), (941, 530), (924, 508)]),
    ),
    # seen through the gaps, on the back only
    "strut": (
        ([], [(728, 333), (747, 345), (800, 385), (840, 425), (875, 468), (905, 511)]),
        ([], [(738, 326), (763, 344), (808, 379), (850, 415), (890, 459), (916, 500)]),
    ),
    "curl": (
        ([], [(745, 303), (725, 300), (704, 299), (688, 299), (680, 294)]),
        ([], [(757, 291), (728, 281), (703, 276), (686, 281), (679, 290)]),
    ),
}


def spline(pts, n):
    """n points evenly spaced along a Catmull-Rom curve through pts."""
    p = np.array(pts, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    t = np.linspace(0, 1, 24, endpoint=False)[:, None]
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1:i + 3]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    out = np.vstack(out + [p[-1:]])
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))])
    u = np.linspace(0, s[-1], n)
    return np.stack([np.interp(u, s, out[:, k]) for k in range(2)], 1)


def smooth(a, passes):
    for _ in range(passes):
        a = a.copy()
        a[1:-1] = 0.25 * a[:-2] + 0.5 * a[1:-1] + 0.25 * a[2:]
    return a


def edge(front, back, nf, nb):
    """One traced edge as unit-sphere points (x right, y up, z to the viewer)."""
    if front:
        turn = nf - 1
        whole = spline(front + back, 4000)
        k = int(np.argmin(np.linalg.norm(whole - np.array(front[-1]), axis=1)))
        px = np.vstack([spline(whole[:k + 1:20].tolist() + [front[-1]], nf),
                        spline([front[-1]] + whole[k + 20::20].tolist() + [back[-1]], nb + 1)[1:]])
    else:
        turn = -1
        px = spline(back, nb)
    x, y = (px[:, 0] - CX) / R, -(px[:, 1] - CY) / R
    d2 = x * x + y * y
    z = np.sqrt(np.clip(1 - d2, 0, None))
    sign = np.where(np.arange(len(px)) <= turn, 1.0, -1.0)
    z = z * sign
    if front:
        z[turn] = 0
        # ease the depth round the turn instead of stepping from front to back
        lo, hi = max(turn - 10, 0), min(turn + 11, len(z))
        z[lo:hi] = smooth(z[lo:hi], 14)
    return np.stack([x, y, z], 1)


# Samples across a strip: dense near the edges, where the glass is rounded off
S = 0.5 - 0.5 * np.cos(np.linspace(0, math.pi, 11))
COLS = len(S)
verts, faces, uvs, along, across, strip_id, back_flag = [], [], [], [], [], [], []


def add_strip(sid, name, a, b):
    nf = 84 if a[0] else 0
    nb = 60 if a[0] else 36
    A, B = edge(*a, nf, nb), edge(*b, nf, nb)
    n = len(A)
    # widen by a hair so tracing error never trims the painted edge
    w = B - A
    w /= np.maximum(np.linalg.norm(w, axis=1, keepdims=True), 1e-6)
    A, B = A - w * GROW / R, B + w * GROW / R
    base = len(verts)
    for i in range(n):
        width = max(np.linalg.norm(B[i] - A[i]), 1e-6)
        rim = min(THICK * 0.75, width / 2)
        for s in S:
            p = A[i] * (1 - s) + B[i] * s
            # bulge the chord out to the sphere (radius of the two traced edges)
            r = np.linalg.norm(A[i]) * (1 - s) + np.linalg.norm(B[i]) * s
            p = p / max(np.linalg.norm(p), 1e-6) * r
            # the traced picture shows the outer face in front and the inner face at the back
            facing = np.clip(0.5 + p[2] * 3, 0, 1)
            hi, lo = THICK * (1 - facing), -THICK * facing
            d = min(s, 1 - s) * width  # distance to the nearest edge
            full = math.sqrt(max(1 - (1 - min(d / rim, 1)) ** 2, 0))  # rounded rim
            mid = (hi + lo) / 2
            for off in (mid + (hi - mid) * full, mid + (lo - mid) * full):
                q = p * (1 + off)
                verts.append(q)
                uvs.append(((CX + q[0] * R - X0) / SIZE, 1 - (CY - q[1] * R - Y0) / SIZE))
                along.append(i / (n - 1))
                across.append(s)
                strip_id.append(sid)
                # round the turns both halves share the outline, so those keep the front picture
                back_flag.append(1.0 if (p[2] < -0.3 and name != "curl") else 0.0)
    V = lambda i, j, k: base + (i * COLS + j) * 2 + k
    for i in range(n - 1):
        for j in range(COLS - 1):
            faces.append((V(i, j, 0), V(i, j + 1, 0), V(i + 1, j + 1, 0), V(i + 1, j, 0)))
            faces.append((V(i, j, 1), V(i + 1, j, 1), V(i + 1, j + 1, 1), V(i, j + 1, 1)))
    for i, flip in ((0, True), (n - 1, False)):  # caps
        for j in range(COLS - 1):
            f = (V(i, j, 0), V(i, j + 1, 0), V(i, j + 1, 1), V(i, j, 1))
            faces.append(f[::-1] if flip else f)


for sid, (name, (a, b)) in enumerate(STRIPS.items()):
    add_strip(sid, name, a, b)

# --- Scene -------------------------------------------------------------------------------------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
me = bpy.data.meshes.new("GlassGlobe")
# Blender is z-up, viewer at -y
me.from_pydata([(v[0], -v[2], v[1]) for v in verts], [], faces)
ob = bpy.data.objects.new("GlassGlobe", me)
scene.collection.objects.link(ob)
import bmesh
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
me.shade_smooth()
me.set_sharp_from_angle(angle=math.radians(80))
u0, u1 = me.uv_layers.new(name="Design"), me.uv_layers.new(name="Strip")
for loop in me.loops:
    k = loop.vertex_index
    u0.data[loop.index].uv = uvs[k]
    # glTF flips v on export; store 1 - flag so the web reads the flag itself
    u1.data[loop.index].uv = (along[k], 1 - back_flag[k])

# --- Textures ----------------------------------------------------------------------------------
img = bpy.data.images.load(DESIGN)
W, H = img.size
px = np.array(img.pixels[:], dtype=np.float32).reshape(H, W, 4)[::-1]  # top row first, sRGB values
N = 1024
k = W / 1200
gy, gx = np.meshgrid((Y0 + (np.arange(N) + 0.5) / N * SIZE) * k, (X0 + (np.arange(N) + 0.5) / N * SIZE) * k, indexing="ij")
pre = px.copy(); pre[..., :3] *= pre[..., 3:]


def sample(a, y, x):
    y, x = np.clip(y - 0.5, 0, H - 1.001), np.clip(x - 0.5, 0, W - 1.001)
    i, j = y.astype(int), x.astype(int)
    fy, fx = (y - i)[..., None], (x - j)[..., None]
    return (a[i, j] * (1 - fx) + a[i, j + 1] * fx) * (1 - fy) + (a[i + 1, j] * (1 - fx) + a[i + 1, j + 1] * fx) * fy


o = SIZE / N * k / 4  # 2x2 supersample
front = sum(sample(pre, gy + a, gx + b) for a in (-o, o) for b in (-o, o)) / 4


def raster(tris):
    m = np.zeros((N, N), bool)
    for t in tris:
        x, y = t[:, 0] * N - 0.5, (1 - t[:, 1]) * N - 0.5
        i0, i1 = max(int(y.min()), 0), min(int(y.max()) + 2, N)
        j0, j1 = max(int(x.min()), 0), min(int(x.max()) + 2, N)
        if i1 <= i0 or j1 <= j0:
            continue
        Y, X = np.mgrid[i0:i1, j0:j1]
        e = [(x[(q + 1) % 3] - x[q]) * (Y - y[q]) - (y[(q + 1) % 3] - y[q]) * (X - x[q]) for q in range(3)]
        m[i0:i1, j0:j1] |= ((e[0] >= 0) & (e[1] >= 0) & (e[2] >= 0)) | ((e[0] <= 0) & (e[1] <= 0) & (e[2] <= 0))
    return m


UV = np.array(uvs)
is_back = np.array(back_flag) > 0.5
tf, tb = [], []
for f in faces:
    for t in ((f[0], f[1], f[2]), (f[0], f[2], f[3])):
        (tb if is_back[list(t)].all() else tf).append(UV[list(t)])
mf, mb = raster(tf), raster(tb)


def fill(src, known):
    """Fill unknown pixels from known ones, nearest scale first."""
    col, w = src * known[..., None], known.astype(np.float32)
    levels = [(col, w)]
    while levels[-1][1].shape[0] > 4:
        c, m = levels[-1]
        n = c.shape[0] // 2
        levels.append((c.reshape(n, 2, n, 2, 4).mean((1, 3)), m.reshape(n, 2, n, 2).mean((1, 3))))
    cur = levels[-1][0] / np.maximum(levels[-1][1][..., None], 1e-6)
    for c, m in reversed(levels[:-1]):
        up = np.repeat(np.repeat(cur, 2, 0), 2, 1)
        for ax in (0, 1):
            up = 0.25 * np.roll(up, 1, ax) + 0.5 * up + 0.25 * np.roll(up, -1, ax)
        a = np.clip(m[..., None] * 4, 0, 1)
        cur = c / np.maximum(m[..., None], 1e-6) * a + up * (1 - a)
    return cur


def erode(m, n):
    for _ in range(n):
        m = m & np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)
    return m


# The design picture is cut off at its lower left: fill that corner from the glass around it
yy, xx = np.mgrid[0:N, 0:N] / N * SIZE
dx, dy = xx + X0, yy + Y0
cut = (dy - (795 + (dx - 210) * 0.92) > -6) & (dx < 430)  # below the diagonal crop line
front = np.where((cut & mf)[..., None], fill(front, mf & ~cut), front)
# Back halves: keep what shows in the gaps, fill what the front bands hide
# by continuing each strip's own glass (rims, streaks) along its length
DEPTH = np.array([v[2] for v in verts])
hiding = raster([UV[list(t)] for f in faces if (DEPTH[list(f)] > 0.03).all() for t in ((f[0], f[1], f[2]), (f[0], f[2], f[3]))])
near_front = ~erode(~hiding, 3)
seen = mb & ~near_front & ~cut
A_BINS, C_BINS = 200, 24
STR = np.stack([np.array(strip_id), np.array(along), np.array(across)], 1)
strip_map = np.full((N, N), -1); along_map = np.zeros((N, N)); across_map = np.zeros((N, N))
# inner faces last: they are the ones the viewer sees on the back half
for f in sorted((f for f in faces if is_back[list(f)].all()), key=lambda f: sum(q % 2 for q in f)):
    for t in ((f[0], f[1], f[2]), (f[0], f[2], f[3])):
        q = UV[list(t)]; at = STR[list(t)]
        x, y = q[:, 0] * N - 0.5, (1 - q[:, 1]) * N - 0.5
        i0, i1, j0, j1 = max(int(y.min()), 0), min(int(y.max()) + 2, N), max(int(x.min()), 0), min(int(x.max()) + 2, N)
        det = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
        if abs(det) < 1e-9 or i1 <= i0 or j1 <= j0:
            continue
        Y, X = np.mgrid[i0:i1, j0:j1]
        a = ((y[1] - y[2]) * (X - x[2]) + (x[2] - x[1]) * (Y - y[2])) / det
        b = ((y[2] - y[0]) * (X - x[2]) + (x[0] - x[2]) * (Y - y[2])) / det
        c = 1 - a - b
        ok = (a >= -1e-3) & (b >= -1e-3) & (c >= -1e-3)
        strip_map[i0:i1, j0:j1][ok] = int(at[0, 0])
        along_map[i0:i1, j0:j1][ok] = (a * at[0, 1] + b * at[1, 1] + c * at[2, 1])[ok]
        across_map[i0:i1, j0:j1][ok] = (a * at[0, 2] + b * at[1, 2] + c * at[2, 2])[ok]


def continue_runs(col, ok):
    """Fill gaps along one lengthwise line by mirroring the visible stretches on either side."""
    idx = np.where(ok)[0]
    # small holes are only sampling gaps: bridge them, so just the real hidden stretches remain
    runs = np.split(idx, np.where(np.diff(idx) > 6)[0] + 1)
    longest = max(r[-1] - r[0] for r in runs)
    runs = [r for r in runs if r[-1] - r[0] >= min(12, longest)]
    col, ok = col.copy(), np.zeros(len(ok), bool)
    for run in runs:
        span = np.arange(run[0], run[-1] + 1)
        col[span] = np.stack([np.interp(span, run, col[run, q]) for q in range(4)], 1)
        ok[span] = True
    out = col.copy()
    for i in np.where(~ok)[0]:
        acc, tot = 0, 0
        for run in runs:
            lo, hi = run[0], run[-1]
            d = lo - i if i < lo else i - hi
            m = d % (2 * (hi - lo) + 2)
            m = m if m <= hi - lo else 2 * (hi - lo) + 1 - m
            w = len(run) / d ** 2
            acc, tot = acc + w * col[lo + m if i < lo else hi - m], tot + w
        out[i] = acc / tot
    return out


back = front.copy()
for sid in np.unique(strip_map[strip_map >= 0]):
    on = strip_map == sid
    vis = on & seen
    ai = lambda m: np.clip((along_map[m] * A_BINS).astype(int), 0, A_BINS - 1)
    ci = lambda m: np.clip((across_map[m] * C_BINS).astype(int), 0, C_BINS - 1)
    table, cnt = np.zeros((A_BINS, C_BINS, 4)), np.zeros((A_BINS, C_BINS))
    np.add.at(table, (ai(vis), ci(vis)), front[vis]); np.add.at(cnt, (ai(vis), ci(vis)), 1)
    known = cnt > 0
    table /= np.maximum(cnt, 1)[..., None]
    good = [c for c in range(C_BINS) if known[:, c].sum() > 4]
    if not good:
        continue
    for c in good:
        table[:, c] = continue_runs(table[:, c], known[:, c])
    for c in range(C_BINS):
        if c not in good:
            table[:, c] = table[:, min(good, key=lambda g: abs(g - c))]
    soft = table.copy()
    for step in range(3):  # take the sampling grain out of the continued parts
        if step == 0:
            soft[:, 1:-1] = 0.25 * soft[:, :-2] + 0.5 * soft[:, 1:-1] + 0.25 * soft[:, 2:]
        soft[1:-1] = 0.25 * soft[:-2] + 0.5 * soft[1:-1] + 0.25 * soft[2:]
    soft[:, [0, -1]] = table[:, [0, -1]]
    table = soft
    hide = on & ~seen
    u, v = along_map[hide] * A_BINS - 0.5, across_map[hide] * C_BINS - 0.5
    u, v = np.clip(u, 0, A_BINS - 1.001), np.clip(v, 0, C_BINS - 1.001)
    i, j = u.astype(int), v.astype(int); fu, fv = (u - i)[:, None], (v - j)[:, None]
    back[hide] = (table[i, j] * (1 - fv) + table[i, j + 1] * fv) * (1 - fu) + (table[i + 1, j] * (1 - fv) + table[i + 1, j + 1] * fv) * fu

for name, a in (("front", front), ("back", back)):
    a = a.copy(); a[..., :3] /= np.maximum(a[..., 3:], 1e-4)
    # carry colour into clear pixels so mipmaps don't pull in dark fringes
    clear = a[..., 3] < 0.02
    a[..., :3] = np.where(clear[..., None], fill(a, ~clear)[..., :3], a[..., :3])
    im = bpy.data.images.new("glass_globe_" + name, N, N, alpha=True)
    im.pixels[:] = np.clip(a, 0, 1)[::-1].ravel()
    im.filepath_raw = os.path.join(OUT, f"glass_globe_{name}.png"); im.file_format = "PNG"; im.save()
    bpy.data.images.remove(im)
bpy.data.images.remove(img)

# --- Web model ---------------------------------------------------------------------------------
ob.select_set(True)
bpy.context.view_layer.objects.active = ob
bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT, "public", "models", "glass-globe.glb"), export_format="GLB",
                          use_selection=True, export_materials="NONE", export_normals=True, export_yup=True,
                          export_meshopt_compression_enable=True)

# --- Glass, studio, camera ---------------------------------------------------------------------
m = bpy.data.materials.new("M_Glass"); m.use_nodes = True
nt = m.node_tree; nt.nodes.clear()
g = nt.nodes.new("ShaderNodeBsdfGlass"); g.inputs["IOR"].default_value = 1.45
g.inputs["Roughness"].default_value = 0.0; g.inputs["Color"].default_value = (0.93, 0.975, 1, 1)
vol = nt.nodes.new("ShaderNodeVolumeAbsorption"); vol.inputs["Color"].default_value = (0.2, 0.62, 0.88, 1); vol.inputs["Density"].default_value = 0.5
mo = nt.nodes.new("ShaderNodeOutputMaterial")
nt.links.new(g.outputs[0], mo.inputs["Surface"]); nt.links.new(vol.outputs[0], mo.inputs["Volume"])
me.materials.append(m)

world = bpy.data.worlds.new("Studio"); scene.world = world; world.use_nodes = True
wn = world.node_tree; wn.nodes.clear()
tc = wn.nodes.new("ShaderNodeTexCoord"); no = wn.nodes.new("ShaderNodeTexNoise")
no.inputs["Scale"].default_value = 5.0; no.inputs["Detail"].default_value = 2; no.inputs["Distortion"].default_value = 1.2
ra = wn.nodes.new("ShaderNodeValToRGB"); e = ra.color_ramp.elements
e[0].position, e[0].color = 0.36, (0.002, 0.012, 0.03, 1)
e[1].position, e[1].color = 0.60, (1.5, 1.5, 1.5, 1)
x = e.new(0.44); x.color = (0.03, 0.22, 0.42, 1)
x = e.new(0.50); x.color = (0.45, 0.72, 0.88, 1)
# straight behind the globe the studio is plain and bright, so the flat of the glass stays clear
bg = wn.nodes.new("ShaderNodeBackground"); white = wn.nodes.new("ShaderNodeBackground"); white.inputs[0].default_value = (1, 1, 1, 1)
lp = wn.nodes.new("ShaderNodeLightPath"); mix = wn.nodes.new("ShaderNodeMixShader"); wo = wn.nodes.new("ShaderNodeOutputWorld")
sep = wn.nodes.new("ShaderNodeSeparateXYZ"); clear = wn.nodes.new("ShaderNodeMapRange")
clear.inputs["From Min"].default_value, clear.inputs["From Max"].default_value = 0.6, 0.95
clear.inputs["To Min"].default_value, clear.inputs["To Max"].default_value = 0.0, 0.11
add = wn.nodes.new("ShaderNodeMath"); add.operation = "ADD"
wn.links.new(tc.outputs["Generated"], no.inputs["Vector"]); wn.links.new(tc.outputs["Generated"], sep.inputs[0])
wn.links.new(sep.outputs["Y"], clear.inputs[0]); wn.links.new(no.outputs[0], add.inputs[0]); wn.links.new(clear.outputs[0], add.inputs[1]); wn.links.new(add.outputs[0], ra.inputs[0]); wn.links.new(ra.outputs[0], bg.inputs[0])
wn.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0]); wn.links.new(bg.outputs[0], mix.inputs[1]); wn.links.new(white.outputs[0], mix.inputs[2]); wn.links.new(mix.outputs[0], wo.inputs[0])

cam = bpy.data.objects.new("DesignCamera", bpy.data.cameras.new("DesignCamera"))
scene.collection.objects.link(cam); scene.camera = cam
cam.data.type = "ORTHO"; cam.data.ortho_scale = SIZE / R
cam.location = (0, -5, 0); cam.rotation_euler = (math.pi / 2, 0, 0)
scene.render.engine = "CYCLES"; scene.cycles.samples = 32; scene.cycles.use_denoising = True
scene.cycles.max_bounces = 16; scene.cycles.transmission_bounces = 16
scene.render.resolution_x = scene.render.resolution_y = 800
scene.view_settings.view_transform = "Standard"
scene.render.filepath = os.path.join(OUT, "glass_globe_preview.png")
try:  # GPU if there is one
    pr = bpy.context.preferences.addons["cycles"].preferences
    pr.compute_device_type = "OPTIX"; pr.get_devices()
    for d in pr.devices: d.use = d.type == "OPTIX"
    scene.cycles.device = "GPU"
except Exception as ex:
    print("CPU render:", ex)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "glass_globe.blend"))
if "--no-render" not in argv:
    bpy.ops.render.render(write_still=True)
print("DONE", len(verts), "verts", len(faces), "faces")
