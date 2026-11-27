# build_engine.py — procedural high-bypass turbofan (LEAP / GEnx class, ~2 m fan) for the portfolio Studio.
# Run: Blender -b --factory-startup --python-exit-code 1 -P build_engine.py -- OUT_DIR
#
# Engine axis = Blender +X (front at x = 0, exhaust towards +X), radial in the YZ plane, metres.
# Every part is its own object with custom props (exported as glTF extras) that the web viewer reads:
#   part   group key, shared by the objects that move together in the exploded view
#   label  name shown on the label
#   ex, ey exploded offset in three.js axes (x = along the engine, y = up)
#   spin   rotor speed multiplier (0 = static); rotors spin about the engine axis
import bpy, bmesh, math, sys, os, json
import numpy as np

OUT = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "/tmp"
TAU = math.tau

# ---------------------------------------------------------------- scene
for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)
col = bpy.data.collections.new("Engine")
bpy.context.scene.collection.children.link(col)

# ---------------------------------------------------------------- materials (metal values from blender-pbr-materials/pbr-values)
def mat(name, rgb, metallic, rough, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_backface_culling = False  # exported double-sided: open shells read from both sides
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    p.inputs["Base Color"].default_value = (*rgb, 1)
    p.inputs["Metallic"].default_value = metallic
    p.inputs["Roughness"].default_value = rough
    if coat:
        p.inputs["Coat Weight"].default_value = coat
    return m

def flat(m, level):  # cut the specular reflection (dark absorbent surfaces)
    next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Specular IOR Level"].default_value = level
    return m

M = {
    "titanium": mat("Titanium", (0.62, 0.63, 0.66), 1.0, 0.24),
    "spinner": mat("SpinnerBlack", (0.025, 0.025, 0.03), 0.5, 0.22, coat=1.0),
    "paint": mat("NacellePaint", (0.82, 0.83, 0.84), 0.0, 0.32, coat=0.6),
    "liner": flat(mat("AcousticLiner", (0.05, 0.055, 0.06), 0.0, 0.8), 0.15),
    "lip": mat("IntakeLip", (0.80, 0.81, 0.83), 1.0, 0.18),
    "seam": mat("PanelSeam", (0.08, 0.08, 0.09), 0.0, 0.6),
    "cowl": mat("CoreCowl", (0.55, 0.57, 0.6), 0.6, 0.38),
    "steel": mat("CompressorSteel", (0.58, 0.59, 0.6), 1.0, 0.28),
    "stator": mat("StatorSteel", (0.40, 0.41, 0.43), 1.0, 0.45),
    "drum": mat("Drum", (0.47, 0.48, 0.5), 1.0, 0.4),
    "ogv": mat("OGV", (0.30, 0.31, 0.33), 0.7, 0.42),
    "combustor": mat("CombustorNickel", (0.62, 0.52, 0.40), 1.0, 0.42),
    "tbc": mat("ThermalBarrier", (0.78, 0.74, 0.66), 0.0, 0.55),
    "turbine": mat("TurbineAlloy", (0.44, 0.37, 0.30), 1.0, 0.36),
    "shaft": mat("Shaft", (0.80, 0.80, 0.82), 1.0, 0.12),
    "exhaust": mat("ExhaustHeat", (0.33, 0.28, 0.25), 1.0, 0.48),
}

# ---------------------------------------------------------------- mesh helpers
def make_object(name, verts, faces, material, part, label, ex, ey, spin=0.0, sharp_deg=40):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    me.validate(clean_customdata=False)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)  # closed parts face outward
    for f in bm.faces:
        f.smooth = True
    lim = math.radians(sharp_deg)
    for e in bm.edges:  # keep creases crisp, blend the curved surfaces
        if e.is_manifold and e.calc_face_angle(0) > lim:
            e.smooth = False
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    col.objects.link(ob)
    me.materials.append(M[material])
    ob["part"], ob["label"], ob["ex"], ob["ey"], ob["spin"] = part, label, float(ex), float(ey), float(spin)
    return ob

class Builder:
    """Accumulates verts/faces from several generators into one mesh."""
    def __init__(self):
        self.v, self.f = [], []
    def add(self, verts, faces):
        o = len(self.v)
        self.v.extend(verts)
        self.f.extend([tuple(i + o for i in face) for face in faces])
        return self

def revolve(profile, seg=96, a0=0.0, a1=TAU, closed=False):
    """Lathe a (x, r) profile around the X axis. Full turn wraps; a partial turn keeps both ends."""
    full = abs((a1 - a0) - TAU) < 1e-9
    na = seg if full else seg + 1
    verts, faces = [], []
    for i in range(na):
        a = a0 + (a1 - a0) * i / seg
        c, s = math.cos(a), math.sin(a)
        for x, r in profile:
            verts.append((x, r * c, r * s))
    n = len(profile)
    rings = na if full else na - 1
    for i in range(rings):
        i2 = (i + 1) % na
        for j in range(n if closed else n - 1):
            j2 = (j + 1) % n
            faces.append((i * n + j, i * n + j2, i2 * n + j2, i2 * n + j))
    return verts, faces

def airfoil(n_u):
    """NACA-like section on a unit chord: returns closed loop of (s, n) and the u parameter per point."""
    u = 0.5 * (1 - np.cos(np.linspace(0, math.pi, n_u)))  # cosine spacing, dense at LE/TE
    yt = 5 * (0.2969 * np.sqrt(u) - 0.126 * u - 0.3516 * u**2 + 0.2843 * u**3 - 0.1036 * u**4)
    yt[-1] = 0.0
    return u, yt

def blade_row(n_blades, stations, n_u=7, phase=0.0, tip_cap=True):
    """A row of twisted airfoil blades.
    stations: list of dicts with r, x_le, chord, stagger (deg, + = toward +tangential), camber, thick
    """
    u, yt = airfoil(n_u)
    loop_idx = list(range(n_u - 1, -1, -1)) + list(range(1, n_u - 1))  # upper TE→LE, lower LE→(TE-1)
    m = len(loop_idx)
    one_v, one_f = [], []
    for st in stations:
        c, beta = st["chord"], math.radians(st["stagger"])
        d = np.array([math.cos(beta), math.sin(beta)])      # chord direction in (axial, tangential)
        nrm = np.array([-math.sin(beta), math.cos(beta)])
        camber = st["camber"] * 4 * u * (1 - u)
        upper = [(u[k] * c, (camber[k] + st["thick"] * yt[k]) * c) for k in range(n_u)]
        lower = [(u[k] * c, (camber[k] - st["thick"] * yt[k]) * c) for k in range(n_u)]
        pts = [upper[k] for k in range(n_u - 1, -1, -1)] + [lower[k] for k in range(1, n_u - 1)]
        for s_, n_ in pts:
            p = s_ * d + n_ * nrm
            ax, tan = st["x_le"] + p[0], p[1]
            phi = tan / st["r"]
            one_v.append((ax, st["r"] * math.cos(phi), st["r"] * math.sin(phi)))
    ns = len(stations)
    for j in range(ns - 1):
        for k in range(m):
            k2 = (k + 1) % m
            one_f.append((j * m + k, j * m + k2, (j + 1) * m + k2, (j + 1) * m + k))
    if tip_cap:  # fan cap around a centre point
        cx = np.mean(one_v[(ns - 1) * m:], axis=0)
        ci = len(one_v)
        one_v.append(tuple(cx))
        for k in range(m):
            one_f.append(((ns - 1) * m + k, (ns - 1) * m + (k + 1) % m, ci))
    b = Builder()
    for i in range(n_blades):
        a = phase + TAU * i / n_blades
        ca, sa = math.cos(a), math.sin(a)
        rv = [(x, y * ca - z * sa, y * sa + z * ca) for x, y, z in one_v]
        b.add(rv, one_f)
    return b.v, b.f

def lerp(a, b, t):
    return a + (b - a) * t

def span(n, f):
    return [f(j / (n - 1)) for j in range(n)]

def ring_band(x0, x1, r, t=0.006, seg=96):
    """A thin closed band (platform / shroud) at radius r."""
    return revolve([(x0, r - t), (x1, r - t), (x1, r + t), (x0, r + t)], seg, closed=True)

# ---------------------------------------------------------------- 1. spinner
sp = [(0.0, 0.0)] + [(0.42 * t, 0.305 * math.sin(math.pi / 2 * t) ** 0.85) for t in np.linspace(0.02, 1, 18)]
v, f = revolve(sp + [(0.42, 0.0)], 64)
make_object("Spinner", v, f, "spinner", "spinner", "Spinner", -1.3, 0, spin=1)

# ---------------------------------------------------------------- 2. fan: 18 wide-chord swept titanium blades + hub
def fan_station(t):
    r = lerp(0.31, 0.955, t)
    sweep = -0.06 * math.sin(math.pi * t) + 0.05 * t**3      # forward mid-span, swept back tip
    return dict(r=r, x_le=0.44 + sweep - 0.04 * t, chord=lerp(0.27, 0.42, t ** 0.8),
                stagger=lerp(28, 62, t ** 0.9), camber=lerp(0.14, 0.03, t), thick=lerp(0.10, 0.028, t))
fb = Builder().add(*blade_row(18, span(16, fan_station), n_u=13))
fb.add(*revolve([(0.40, 0.07), (0.40, 0.305), (0.78, 0.335), (0.80, 0.24), (0.80, 0.07)], 96, closed=True))
make_object("FanRotor", fb.v, fb.f, "titanium", "fan", "Fan · 18 swept titanium blades", -0.93, 0, spin=1, sharp_deg=55)

# ---------------------------------------------------------------- 3. nacelle (two halves) — outer skin + intake lip + fan case liner
def nacelle_profile():
    pts = []
    # inner liner from the exit forward (bypass duct outer wall)
    for t in np.linspace(0, 1, 26):
        x = lerp(2.05, -0.40, t)
        r = 0.975 - 0.10 * max(0.0, (x - 1.0) / 1.05) ** 1.3 - 0.045 * max(0.0, (0.15 - x) / 0.55) ** 1.5
        pts.append((x, r))
    # intake lip: rounded highlight
    cx, cr, rr = -0.40, 0.985, 0.055
    for a in np.linspace(math.pi * 1.5, math.pi * 0.5, 12)[1:-1]:
        pts.append((cx + rr * math.cos(a) * 1.4, cr + rr * math.sin(a)))
    # outer skin back to the exit
    for t in np.linspace(0, 1, 26):
        x = lerp(-0.40, 2.05, t)
        r = 1.04 + 0.075 * math.sin(min(1, (x + 0.40) / 1.0) * math.pi / 2) - 0.12 * max(0.0, (x - 0.9) / 1.15) ** 1.6
        pts.append((x, r))
    return pts
prof = nacelle_profile()
inner, arc, outer = prof[:26], prof[26:36], prof[36:]
# painted barrel: outer skin + inner wall, open at the front where the metal lip takes over
paint_prof = [p for p in outer if p[0] >= -0.27] + [p for p in inner if p[0] >= -0.27]
lip_prof = [p for p in inner if p[0] <= -0.25] + arc + [p for p in outer if p[0] <= -0.25]
for half, (a0, a1, ey) in {"Upper": (0, math.pi, 1.35), "Lower": (math.pi, TAU, -1.35)}.items():
    v, f = revolve(paint_prof, 64, a0, a1, closed=True)
    make_object(f"Nacelle{half}", v, f, "paint", "nacelle", "Nacelle & fan case", 0.0, ey)
# polished intake lip, and panel seams (fan cowl / thrust reverser splits) just proud of the skin
for half, (a0, a1, ey) in {"Upper": (0, math.pi, 1.35), "Lower": (math.pi, TAU, -1.35)}.items():
    b = Builder().add(*revolve(lip_prof, 64, a0, a1))
    make_object(f"IntakeLip{half}", b.v, b.f, "lip", "nacelle", "Nacelle & fan case", 0.0, ey)
    seams = Builder()
    for xs in (0.55, 1.42):
        rr = float(np.interp(xs, [p[0] for p in outer], [p[1] for p in outer]))
        seams.add(*revolve([(xs, rr + 0.0012), (xs + 0.012, rr + 0.0012)], 64, a0, a1))
    make_object(f"PanelSeams{half}", seams.v, seams.f, "seam", "nacelle", "Nacelle & fan case", 0.0, ey)
# acoustic liner (inside face, slightly inset, darker) — one piece per half so it travels with the nacelle
for half, (a0, a1, ey) in {"Upper": (0, math.pi, 1.35), "Lower": (math.pi, TAU, -1.35)}.items():
    liner = [(x, r - 0.004) for x, r in prof[:26] if -0.3 < x < 2.0]
    v, f = revolve(liner, 64, a0, a1)
    make_object(f"FanCaseLiner{half}", v, f, "liner", "nacelle", "Nacelle & fan case", 0.0, ey)

# ---------------------------------------------------------------- 4. outlet guide vanes (bypass stators)
ogv = blade_row(44, span(6, lambda t: dict(r=lerp(0.60, 0.955, t), x_le=1.08 + 0.08 * t, chord=0.17,
                                            stagger=lerp(-12, -6, t), camber=-0.06, thick=0.07)), n_u=9, tip_cap=False)
ob = Builder().add(*ogv).add(*ring_band(1.05, 1.30, 0.955, 0.008))
make_object("OutletGuideVanes", ob.v, ob.f, "ogv", "ogv", "Outlet guide vanes · 44", -0.83, 0)

# ---------------------------------------------------------------- core flowpath (hub / tip radius along x)
def core_hub(x):
    pts = [(1.02, 0.37), (1.45, 0.39), (1.62, 0.30), (2.25, 0.355), (2.55, 0.35), (2.72, 0.345), (3.25, 0.36)]
    return float(np.interp(x, [p[0] for p in pts], [p[1] for p in pts]))
def core_tip(x):
    pts = [(1.02, 0.54), (1.45, 0.49), (1.62, 0.43), (2.25, 0.39), (2.55, 0.41), (2.72, 0.42), (3.25, 0.555)]
    return float(np.interp(x, [p[0] for p in pts], [p[1] for p in pts]))

def compressor_module(name, part, label, x0, n_stages, stage_len, n_rot, n_stat, mat_rot, mat_stat, ex, spin, bore, turbine=False):
    rot, stat = Builder(), Builder()
    for s in range(n_stages):
        xs = x0 + s * stage_len
        rc, sc = stage_len * 0.48, stage_len * 0.38
        xr, xst = (xs + stage_len * 0.52, xs) if turbine else (xs, xs + stage_len * 0.56)  # turbines: vane first
        def rst(t, xl=xr, ch=rc):
            h, tp = core_hub(xl + ch / 2), core_tip(xl + ch / 2)
            return dict(r=lerp(h, tp - 0.004, t), x_le=xl, chord=ch * lerp(1.0, 0.85, t),
                        stagger=(lerp(32, 48, t) if not turbine else lerp(-25, -38, t)),
                        camber=(0.07 if not turbine else -0.14), thick=(0.07 if not turbine else 0.11))
        def sst(t, xl=xst, ch=sc):
            h, tp = core_hub(xl + ch / 2), core_tip(xl + ch / 2)
            return dict(r=lerp(h + 0.006, tp, t), x_le=xl, chord=ch,
                        stagger=(lerp(-22, -28, t) if not turbine else lerp(48, 40, t)),
                        camber=(-0.06 if not turbine else 0.16), thick=(0.06 if not turbine else 0.12))
        rot.add(*blade_row(n_rot, span(5, rst), n_u=7, phase=0.07 * s))
        stat.add(*blade_row(n_stat, span(5, sst), n_u=7, phase=0.03 * s, tip_cap=False))
        stat.add(*ring_band(xst, xst + sc, core_tip(xst + sc / 2) + 0.004, 0.005, 72))  # outer vane shroud
    x1 = x0 + n_stages * stage_len
    drum = [(x0, bore)] + [(x, core_hub(x) - 0.002) for x in np.linspace(x0, x1, 12)] + [(x1, bore)]
    rot.add(*revolve(drum, 72, closed=True))  # hollow drum: the shaft runs through its bore
    make_object(f"{name}Rotor", rot.v, rot.f, mat_rot, part, label, ex, 0, spin=spin, sharp_deg=50)
    make_object(f"{name}Stator", stat.v, stat.f, mat_stat, part, label, ex, 0, sharp_deg=50)

# ---------------------------------------------------------------- 5. LP compressor (booster) 3 stages
compressor_module("Booster", "booster", "Low-pressure compressor · 3 stages", 1.06, 3, 0.125, 56, 64, "steel", "stator", -0.24, 1, 0.07)
# ---------------------------------------------------------------- 6. HP compressor 10 stages
compressor_module("HPC", "hpc", "High-pressure compressor · 10 stages", 1.62, 10, 0.063, 38, 42, "steel", "stator", -0.07, 1.7, 0.19)

# ---------------------------------------------------------------- 7. annular combustor + 18 fuel nozzles
cb = Builder()
liner_prof = [(2.27, 0.36), (2.33, 0.335), (2.50, 0.335), (2.56, 0.355), (2.56, 0.415), (2.50, 0.445), (2.33, 0.45), (2.27, 0.43)]
cb.add(*revolve(liner_prof, 96, closed=True))
for i in range(18):  # fuel nozzle stems + swirler cups
    a = TAU * i / 18
    stem = revolve([(0, 0), (0, 0.012), (0.10, 0.012), (0.10, 0)], 10)
    sv = []
    for x, y, z in stem[0]:  # stem runs radially outward from the dome: x → radial, (y, z) → axial / tangential
        rr = 0.39 + x
        sv.append((2.255 + y, rr * math.cos(a) - z * math.sin(a), rr * math.sin(a) + z * math.cos(a)))
    cb.add(sv, stem[1])
    cup = revolve([(2.235, 0.0), (2.235, 0.02), (2.275, 0.026), (2.275, 0.0)], 14)
    cv = []
    for x, y, z in cup[0]:  # cup centred on the nozzle tip, axis along x
        cv.append((x, 0.39 * math.cos(a) + y, 0.39 * math.sin(a) + z))
    cb.add(cv, cup[1])
make_object("Combustor", cb.v, cb.f, "combustor", "combustor", "Annular combustor · 18 fuel nozzles", 0.29, 0)

# ---------------------------------------------------------------- 8. HP turbine 2 stages (thermal-barrier coated)
compressor_module("HPT", "hpt", "High-pressure turbine · 2 stages", 2.58, 2, 0.075, 40, 36, "tbc", "turbine", 0.62, 1.7, 0.19, turbine=True)
# ---------------------------------------------------------------- 9. LP turbine 7 stages (as on the LEAP-1A)
compressor_module("LPT", "lpt", "Low-pressure turbine · 7 stages", 2.74, 7, 0.075, 52, 56, "turbine", "turbine", 0.96, 1, 0.07, turbine=True)

# ---------------------------------------------------------------- 9b. turbine rear frame: outer ring, hub, 14 struts
trf = Builder()
trf.add(*revolve([(3.27, 0.545), (3.36, 0.545), (3.36, 0.565), (3.27, 0.565)], 72, closed=True))
trf.add(*revolve([(3.27, 0.07), (3.27, 0.355), (3.36, 0.355), (3.36, 0.07)], 72, closed=True))
trf.add(*blade_row(14, span(4, lambda t: dict(r=lerp(0.35, 0.55, t), x_le=3.275, chord=0.08, stagger=0, camber=0, thick=0.14)), n_u=7, tip_cap=False))
make_object("TurbineRearFrame", trf.v, trf.f, "stator", "trf", "Turbine rear frame · 14 struts", 1.22, 0, sharp_deg=50)

# ---------------------------------------------------------------- 10. shafts
# LP shaft: runs from the fan hub (front flange) through the core to the LP turbine (rear flange)
lp = Builder()
lp.add(*revolve([(0.55, 0.0), (0.55, 0.045), (3.32, 0.045), (3.32, 0.0)], 32))
lp.add(*revolve([(0.70, 0.045), (0.70, 0.125), (0.73, 0.125), (0.76, 0.06), (0.76, 0.045)], 48, closed=True))    # fan coupling flange
lp.add(*revolve([(1.10, 0.045), (1.10, 0.062), (1.32, 0.062), (1.32, 0.045)], 32, closed=True))                  # booster spline sleeve
lp.add(*revolve([(3.02, 0.045), (3.06, 0.065), (3.06, 0.125), (3.09, 0.125), (3.09, 0.045)], 48, closed=True))  # LPT coupling flange
make_object("LPShaft", lp.v, lp.f, "shaft", "lpshaft", "Low-pressure shaft · fan to LP turbine", 0.4, 0, spin=1)
# HP spool: hollow drum with cones that bolt to the last HPC disc and the HPT disc; the LP shaft runs inside it
hp = [(1.80, 0.235), (1.96, 0.16), (2.60, 0.16), (2.70, 0.235), (2.70, 0.21), (2.60, 0.135), (1.96, 0.135), (1.80, 0.21)]
v, f = revolve(hp, 64, closed=True)
make_object("HPSpool", v, f, "shaft", "hpspool", "High-pressure spool · HPC to HP turbine", 0.25, 0, spin=1.7)

# ---------------------------------------------------------------- 11. core cowl (two halves) + exhaust
cowl = [(1.02, 0.555), (1.10, 0.575), (1.5, 0.63), (1.95, 0.66), (2.5, 0.64), (3.0, 0.60), (3.26, 0.575),
        (3.26, 0.555), (2.5, 0.50), (1.6, 0.47), (1.10, 0.545)]
for half, (a0, a1, ey) in {"Upper": (0, math.pi, 0.85), "Lower": (math.pi, TAU, -0.85)}.items():
    v, f = revolve(cowl, 64, a0, a1, closed=True)
    make_object(f"CoreCowl{half}", v, f, "cowl", "corecowl", "Core cowl", 0.9, ey, sharp_deg=60)
ex = Builder()
ex.add(*revolve([(3.25, 0.575), (3.58, 0.49), (3.58, 0.475), (3.25, 0.555)], 72, closed=True))       # core nozzle
plug = [(3.25, 0.0), (3.25, 0.365)] + [(lerp(3.25, 3.95, t), 0.365 * (1 - t) ** 0.85 + 0.01) for t in np.linspace(0.05, 1, 14)] + [(3.96, 0.0)]
ex.add(*revolve(plug, 64))
make_object("Exhaust", ex.v, ex.f, "exhaust", "exhaust", "Exhaust nozzle & plug", 1.5, 0)

# ---------------------------------------------------------------- 12. accessory gearbox (fan-case mounted, at the bottom)
M["gearbox"] = mat("GearboxCasting", (0.50, 0.51, 0.52), 0.8, 0.55)
gb = Builder()
gb.add(*revolve([(0.30, 0.992), (0.95, 0.992), (0.95, 1.06), (0.30, 1.06)], 16, math.radians(252), math.radians(288), closed=True))
for ang, rad, x0, ln in ((258, 0.032, 0.95, 0.12), (266, 0.045, 0.95, 0.16), (276, 0.038, 0.95, 0.10), (284, 0.028, 0.95, 0.09),
                         (262, 0.03, 0.30, -0.08), (280, 0.036, 0.30, -0.1)):  # starter, generators, pumps on both faces
    a = math.radians(ang)
    cy, cz = 1.026 * math.cos(a), 1.026 * math.sin(a)
    cv, cf = revolve([(x0, 0.0), (x0, rad), (x0 + ln, rad), (x0 + ln, 0.0)], 20)
    gb.add([(x, cy + y, cz + z) for x, y, z in cv], cf)
make_object("AccessoryGearbox", gb.v, gb.f, "gearbox", "agb", "Accessory gearbox", 0.35, -1.7, sharp_deg=35)

# ---------------------------------------------------------------- export + stats
for ob in col.objects:
    ob.select_set(True)
stats = {ob.name: len(ob.data.polygons) for ob in col.objects}
tris = 0
for ob in col.objects:
    tris += sum(len(p.vertices) - 2 for p in ob.data.polygons)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "engine.blend"))
glb = os.path.join(OUT, "engine.glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", use_selection=True, export_extras=True,
                          export_apply=True, export_yup=True, export_normals=True, export_texcoords=False,
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
                          export_draco_position_quantization=14, export_draco_normal_quantization=10)
print("@@JSON@@" + json.dumps({"objects": len(col.objects), "tris": tris, "glb_kb": round(os.path.getsize(glb) / 1024),
                                "faces_by_object": stats}))
