#!/usr/bin/env python3
"""Genera public/models/salento-palm.glb — la misma palma de cera del USDZ
pero en glTF 2.0 binario, para Scene Viewer (Android) y model-viewer.

Reutiliza la geometria de make-palm-usdz.py via importlib.
"""
import importlib.util
import json
import math
import os
import struct

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
OUT = os.path.join(ROOT, 'public', 'models', 'salento-palm.glb')

spec = importlib.util.spec_from_file_location('make_palm_usdz',
                                              os.path.join(HERE, 'make-palm-usdz.py'))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)  # regenera el .usdz (idempotente)
PARTS = mod.PARTS


def build_glb():
    buf = bytearray()
    buffer_views = []
    accessors = []
    meshes = []
    materials = []
    nodes = []

    def add_view(data: bytes, target=None):
        off = len(buf)
        buf.extend(data)
        while len(buf) % 4:
            buf.append(0)
        bv = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
        if target:
            bv['target'] = target
        buffer_views.append(bv)
        return len(buffer_views) - 1

    for name, tris, color, roughness, double_sided in PARTS:
        pos = []
        nrm = []
        mins = [1e9] * 3
        maxs = [-1e9] * 3
        for a, b, c in tris:
            n = mod.norm(mod.cross(mod.sub(b, a), mod.sub(c, a)))
            for p in (a, b, c):
                pos.extend(p)
                nrm.extend(n)
                for i in range(3):
                    mins[i] = min(mins[i], p[i])
                    maxs[i] = max(maxs[i], p[i])
        nverts = len(pos) // 3
        pos_bv = add_view(struct.pack(f'<{len(pos)}f', *pos), 34962)
        nrm_bv = add_view(struct.pack(f'<{len(nrm)}f', *nrm), 34962)
        accessors.append({'bufferView': pos_bv, 'componentType': 5126,
                          'count': nverts, 'type': 'VEC3',
                          'min': mins, 'max': maxs})
        accessors.append({'bufferView': nrm_bv, 'componentType': 5126,
                          'count': nverts, 'type': 'VEC3'})
        meshes.append({'primitives': [{
            'attributes': {'POSITION': len(accessors) - 2,
                           'NORMAL': len(accessors) - 1},
            'material': len(materials),
        }]})
        materials.append({'pbrMetallicRoughness': {
            'baseColorFactor': [color[0], color[1], color[2], 1.0],
            'metallicFactor': 0.0,
            'roughnessFactor': roughness,
        }, 'doubleSided': bool(double_sided)})
        nodes.append({'mesh': len(meshes) - 1, 'name': name})

    gltf = {
        'asset': {'version': '2.0', 'generator': 'salento-palm-generator'},
        'scene': 0,
        'scenes': [{'nodes': list(range(len(nodes)))}],
        'nodes': nodes,
        'meshes': meshes,
        'materials': materials,
        'accessors': accessors,
        'bufferViews': buffer_views,
        'buffers': [{'byteLength': len(buf)}],
    }
    js = json.dumps(gltf, separators=(',', ':')).encode()
    while len(js) % 4:
        js += b' '
    binb = bytes(buf)
    while len(binb) % 4:
        binb += b'\x00'
    total = 12 + 8 + len(js) + 8 + len(binb)
    return (struct.pack('<4sII', b'glTF', 2, total)
            + struct.pack('<II', len(js), 0x4E4F534A) + js
            + struct.pack('<II', len(binb), 0x004E4942) + binb)


os.makedirs(os.path.dirname(OUT), exist_ok=True)
data = build_glb()
with open(OUT, 'wb') as f:
    f.write(data)
ntris = sum(len(t) for _, t, *_ in PARTS)
print(f'OK {OUT} — {len(data)/1024:.1f} KB, {ntris} triángulos')
