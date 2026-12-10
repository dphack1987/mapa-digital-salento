#!/usr/bin/env python3
"""Genera public/models/salento-palm.usdz — una palma de cera estilizada
para AR Quick Look (iPhone) y Scene Viewer (Android).

USDZ = ZIP con un único .usda (texto USDA). El modelo se construye como
sopa de triángulos no indexada con normales por cara (estilo low-poly).
"""
import math
import os
import struct
import zipfile

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'models', 'salento-palm.usdz')

# ── Geometría ──────────────────────────────────────────────────────
# Cada mesh = lista de triángulos; cada triángulo = 3 vértices (x,y,z).


def sub(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def add(a, b):
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def mul(a, s):
    return (a[0] * s, a[1] * s, a[2] * s)


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0])


def norm(a):
    l = math.sqrt(dot(a, a)) or 1.0
    return (a[0] / l, a[1] / l, a[2] / l)


def tri(a, b, c):
    return (a, b, c)


def cylinder(center, radius, height, sides=8, axis=(0, 1, 0)):
    """Cilindro con tapas, como sopa de triángulos."""
    tris = []
    # base ortonormal perpendicular al eje
    up = norm(axis)
    t = norm(cross(up, (1, 0, 0) if abs(up[0]) < 0.9 else (0, 0, 1)))
    b = cross(up, t)
    c0 = center
    c1 = add(center, mul(up, height))
    ring0 = [add(c0, add(mul(t, math.cos(2 * math.pi * i / sides) * radius),
                       mul(b, math.sin(2 * math.pi * i / sides) * radius)))
             for i in range(sides)]
    ring1 = [add(c1, add(mul(t, math.cos(2 * math.pi * i / sides) * radius),
                       mul(b, math.sin(2 * math.pi * i / sides) * radius)))
             for i in range(sides)]
    for i in range(sides):
        j = (i + 1) % sides
        tris.append(tri(ring0[i], ring1[i], ring1[j]))
        tris.append(tri(ring0[i], ring1[j], ring0[j]))
        # tapas (abanico al centro)
        tris.append(tri(c0, ring0[j], ring0[i]))
        tris.append(tri(c1, ring1[i], ring1[j]))
    return tris


def sphere(center, radius, lat=6, lon=8):
    tris = []
    def pt(la, lo):
        return (center[0] + radius * math.cos(la) * math.cos(lo),
                center[1] + radius * math.sin(la),
                center[2] + radius * math.cos(la) * math.sin(lo))
    for i in range(lat):
        la0 = -math.pi / 2 + math.pi * i / lat
        la1 = -math.pi / 2 + math.pi * (i + 1) / lat
        for j in range(lon):
            lo0 = 2 * math.pi * j / lon
            lo1 = 2 * math.pi * (j + 1) / lon
            a, b, c, d = pt(la0, lo0), pt(la0, lo1), pt(la1, lo1), pt(la1, lo0)
            tris.append(tri(a, c, b))
            tris.append(tri(a, d, c))
    return tris


def palm_trunk():
    """Tallo curvo de la palma de cera: segmentos de cilindro apilados
    con desplazamiento lateral creciente (forma de S suave)."""
    tris = []
    segs = 9
    height = 4.4
    base_r, top_r = 0.20, 0.10
    for i in range(segs):
        t0, t1 = i / segs, (i + 1) / segs
        # curva: se inclina hacia +x al subir, leve vaivén en z
        x0 = 0.65 * t0 * t0
        x1 = 0.65 * t1 * t1
        z0 = 0.10 * math.sin(t0 * math.pi)
        z1 = 0.10 * math.sin(t1 * math.pi)
        y0, y1 = t0 * height, t1 * height
        r0 = base_r + (top_r - base_r) * t0
        r1 = base_r + (top_r - base_r) * t1
        # segmento como cilindro inclinado entre dos puntos
        p0 = (x0, y0, z0)
        p1 = (x1, y1, z1)
        axis = norm(sub(p1, p0))
        seg_h = math.sqrt((x1 - x0) ** 2 + (y1 - y0) ** 2 + (z1 - z0) ** 2)
        # cilindro de radio promedio, centrado en el punto medio
        mid = mul(add(p0, p1), 0.5)
        rm = (r0 + r1) / 2
        tris.extend(cylinder((mid[0], mid[1] - seg_h / 2, mid[2]), rm, seg_h, 8, axis))
    return tris


def palm_fronds(top):
    """11 hojas (frondas) en cinta que caen en arco desde el tope."""
    tris = []
    n = 11
    steps = 6
    length = 2.6
    for i in range(n):
        az = 2 * math.pi * i / n + 0.35 * math.sin(i * 2.7)
        dx, dz = math.cos(az), math.sin(az)
        # centro de cada paso: sale horizontal y cae en parábola
        centers = []
        for k in range(steps + 1):
            t = k / steps
            reach = t * length * 0.92
            y = top[1] + 0.35 - (t ** 1.8) * 1.9
            x = top[0] + dx * reach
            z = top[2] + dz * reach
            centers.append((x, y, z))
        for k in range(steps):
            c0, c1 = centers[k], centers[k + 1]
            tan = norm(sub(c1, c0))
            side = norm(cross(tan, (0, 1, 0)))
            if dot(side, (dx, 0, dz)) < 0:
                side = mul(side, -1)
            t = k / steps
            w0 = 0.34 * (1 - t) + 0.03
            w1 = 0.34 * (1 - (k + 1) / steps) + 0.03
            a0 = add(c0, mul(side, w0 / 2)); b0 = add(c0, mul(side, -w0 / 2))
            a1 = add(c1, mul(side, w1 / 2)); b1 = add(c1, mul(side, -w1 / 2))
            tris.append(tri(a0, b0, b1))
            tris.append(tri(a0, b1, a1))
    return tris


def orient_outward(tris, center):
    """Invierte el winding de cada triángulo cuya normal apunte hacia
    dentro respecto al centro dado (para formas cerradas/convexas)."""
    out = []
    for a, b, c in tris:
        n = cross(sub(b, a), sub(c, a))
        cen = mul(add(add(a, b), c), 1 / 3)
        if dot(n, sub(cen, center)) < 0:
            out.append(tri(a, c, b))
        else:
            out.append(tri(a, b, c))
    return out


def orient_radial(tris, origin):
    """Para fronds: normal debe apuntar hacia fuera/arriba."""
    out = []
    for a, b, c in tris:
        n = cross(sub(b, a), sub(c, a))
        cen = mul(add(add(a, b), c), 1 / 3)
        ref = norm(sub(cen, (origin[0], origin[1] - 1.0, origin[2])))
        ref = (ref[0] * 0.4, ref[1] + 0.6, ref[2] * 0.4)
        if dot(n, ref) < 0:
            out.append(tri(a, c, b))
        else:
            out.append(tri(a, b, c))
    return out


# ── Construcción del modelo ────────────────────────────────────────
TRUNK = palm_trunk()
TRUNK_TOP = (0.65, 4.4, 0.0)
FRONDS = palm_fronds(TRUNK_TOP)
COCONUTS = [
    sphere((TRUNK_TOP[0] - 0.15, TRUNK_TOP[1] - 0.15, TRUNK_TOP[2] + 0.05), 0.14),
    sphere((TRUNK_TOP[0] + 0.10, TRUNK_TOP[1] - 0.20, TRUNK_TOP[2] - 0.12), 0.13),
    sphere((TRUNK_TOP[0] + 0.02, TRUNK_TOP[1] - 0.10, TRUNK_TOP[2] + 0.18), 0.12),
]

# orientar cada parte por separado (centro de cada segmento de tronco
# se aproxima con el centro global; la palma es casi convex alrededor del eje)
TRUNK_C = (0.3, 2.2, 0.0)
TRUNK_O = orient_outward(TRUNK, TRUNK_C)
FRONDS_O = orient_radial(FRONDS, TRUNK_TOP)
COCONUTS_O = []
for c in COCONUTS:
    # centro aproximado del grupo de cocos
    COCONUTS_O.extend(orient_outward(c, TRUNK_TOP))

PARTS = [
    ('Trunk', TRUNK_O, (0.42, 0.29, 0.18), 0.70, False),
    ('Fronds', FRONDS_O, (0.22, 0.48, 0.20), 0.65, True),
    ('Coconuts', COCONUTS_O, (0.38, 0.24, 0.14), 0.75, False),
]


def fmt(v):
    return f'({v[0]:.4f}, {v[1]:.4f}, {v[2]:.4f})'


def mesh_usda(name, tris, color, roughness, double_sided):
    pts = []
    nrms = []
    counts = []
    for a, b, c in tris:
        n = norm(cross(sub(b, a), sub(c, a)))
        pts.extend([a, b, c])
        nrms.extend([n, n, n])
        counts.append(3)
    n = len(pts)
    pts_s = ', '.join(fmt(p) for p in pts)
    nrms_s = ', '.join(fmt(v) for v in nrms)
    counts_s = ', '.join(str(c) for c in counts)
    idx_s = ', '.join(str(i) for i in range(n))
    ds = '    uniform bool doubleSided = true\n' if double_sided else ''
    return f'''    def Mesh "{name}" (
        prepend apiSchemas = ["MaterialBindingAPI"]
    )
    {{
{ds}        int[] faceVertexCounts = [{counts_s}]
        int[] faceVertexIndices = [{idx_s}]
        point3f[] points = [{pts_s}]
        normal3f[] primvars:normals = [{nrms_s}] (
            interpolation = "faceVarying"
        )
        rel material:binding = </WaxPalm/{name}Mat>
    }}
'''


def material_usda(name, color, roughness):
    r, g, b = color
    return f'''    def Material "{name}Mat"
    {{
        token outputs:surface.connect = </WaxPalm/{name}Mat/PreviewSurface.outputs:surface>
        def Shader "PreviewSurface" {{
            uniform token info:id = "UsdPreviewSurface"
            color3f inputs:diffuseColor = ({r:.3f}, {g:.3f}, {b:.3f})
            float inputs:roughness = {roughness:.2f}
            token outputs:surface
        }}
    }}
'''


body = ''.join(mesh_usda(n, t, c, r, ds) for n, t, c, r, ds in PARTS)
mats = ''.join(material_usda(n, c, r) for n, t, c, r, ds in PARTS)

usda = f'''#usda 1.0
(
    defaultPrim = "WaxPalm"
    metersPerUnit = 1
    upAxis = "Y"
)

def Xform "WaxPalm" {{
{body}{mats}}}
'''

os.makedirs(os.path.dirname(OUT), exist_ok=True)
# USDZ exige entradas sin comprimir (ZIP_STORED)
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_STORED) as z:
    z.writestr('salento_palm.usda', usda)

size = os.path.getsize(OUT)
print(f'OK {OUT} — {size/1024:.1f} KB, {sum(len(t) for _, t, *_ in PARTS)} triángulos')
