"""Modela a turbina eólica e o painel solar do Enova e exporta em GLB.

    blender -b --factory-startup -P modelos/modelos.py
"""
import math
import os

import bmesh
import bpy
from mathutils import Matrix, Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'public', 'models')
sc = bpy.context.scene
for o in list(sc.objects):
    bpy.data.objects.remove(o)


def mat(name, color, rough=0.5, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    return m


branco = mat('Branco', (0.86, 0.89, 0.88), 0.35)
teal = mat('Teal', (0.0, 0.3, 0.26), 0.4)
cinza = mat('Cinza', (0.45, 0.48, 0.5), 0.5, 0.6)
celula = mat('Celula', (0.015, 0.05, 0.16), 0.15, 0.4)
moldura = mat('Moldura', (0.75, 0.77, 0.78), 0.3, 0.8)
grade = mat('Grade', (0.5, 0.56, 0.62), 0.3, 0.7)


def objeto(name, me, m, parent=None, smooth=False):
    o = bpy.data.objects.new(name, me)
    sc.collection.objects.link(o)
    o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    if parent:
        o.parent = parent
    return o


def lofted(name, sections, m, eixo_y=False, parent=None):
    """Malha ligando anéis com o mesmo número de pontos. sections: [(altura, [(x, y), ...])]."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    for z, pts in sections:
        rings.append([bm.verts.new((x, z, y) if eixo_y else (x, y, z)) for x, y in pts])
    n = len(rings[0])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    return objeto(name, me, m, parent, smooth=True)


def circ(r, n=24, sx=1.0, sy=1.0):
    return [(math.cos(2 * math.pi * i / n) * r * sx, math.sin(2 * math.pi * i / n) * r * sy) for i in range(n)]


def box(name, size, loc, m, parent=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bmesh.ops.translate(bm, vec=loc, verts=bm.verts)
    bm.to_mesh(me)
    bm.free()
    return objeto(name, me, m, parent)


def cyl(name, r, h, loc, m, rot=None, parent=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=r, radius2=r, depth=h)
    if rot:
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=rot, verts=bm.verts)
    bmesh.ops.translate(bm, vec=loc, verts=bm.verts)
    bm.to_mesh(me)
    bm.free()
    return objeto(name, me, m, parent, smooth=True)


def vazio(name, loc, parent=None):
    o = bpy.data.objects.new(name, None)
    sc.collection.objects.link(o)
    o.location = loc
    if parent:
        o.parent = parent
    return o


def perfil(corda, torcao):
    """Seção da pá: perfil aerodinâmico simples, com torção."""
    pts = []
    for i in range(12):
        t = 2 * math.pi * i / 12
        x = corda * 0.5 * math.cos(t)
        y = corda * 0.18 * math.sin(t) * (1.2 if math.cos(t) > 0 else 0.8)
        c, s = math.cos(torcao), math.sin(torcao)
        pts.append((x * c - y * s, (x * s + y * c) * 0.6))
    return pts


# ---------------- turbina ----------------
H = 4.0
turbina = vazio('Turbina', (0, 0, 0))
lofted('Torre', [(z, circ(0.14 - 0.08 * z / H)) for z in (0, H * 0.5, H)], branco, parent=turbina)
nacele = lofted('Nacele', [(y, circ(r, 20, 1, 0.9)) for y, r in ((-0.55, 0.05), (-0.45, 0.15), (0.0, 0.19), (0.3, 0.17))],
                branco, eixo_y=True, parent=turbina)
nacele.location = (0, 0, H + 0.12)
rotor = vazio('Rotor', (0, 0.36, H + 0.12), turbina)
lofted('Cubo', [(y, circ(r, 20)) for y, r in ((-0.05, 0.13), (0.08, 0.14), (0.2, 0.1), (0.3, 0.001))], teal, eixo_y=True, parent=rotor)
for k in range(3):
    secoes = [(z, perfil(c, t)) for z, c, t in ((0.05, 0.12, 0), (0.25, 0.3, 0.25), (0.6, 0.26, 0.18), (1.2, 0.18, 0.1), (1.9, 0.1, 0.04), (2.3, 0.03, 0))]
    pa = lofted(f'Pa{k}', secoes, branco, parent=rotor)
    pa.rotation_euler = (0, math.radians(120 * k), 0)

# ---------------- painel solar (rastreador de um eixo) ----------------
painel = vazio('Painel', (0, 0, 0))
cyl('Poste', 0.06, 1.0, (0, 0, 0.5), cinza, parent=painel)
box('Sapata', (0.3, 0.3, 0.06), (0, 0, 0.03), cinza, painel)
placa = vazio('Placa', (0, 0, 1.02), painel)
cyl('Tubo', 0.05, 2.5, (0, 0, 0), moldura, Matrix.Rotation(math.pi / 2, 4, 'Y'), placa)
W, D, f = 2.4, 1.3, 0.035
box('Vidro', (W, D, 0.04), (0, 0, 0.07), celula, placa)
for n, s, l in (('M1', (W + f, f, 0.06), (0, D / 2, 0.075)), ('M2', (W + f, f, 0.06), (0, -D / 2, 0.075)),
                ('M3', (f, D, 0.06), (W / 2, 0, 0.075)), ('M4', (f, D, 0.06), (-W / 2, 0, 0.075))):
    box(n, s, l, moldura, placa)
for i in range(1, 10):
    box(f'Gx{i}', (0.012, D, 0.004), (-W / 2 + W * i / 10, 0, 0.092), grade, placa)
for j in range(1, 5):
    box(f'Gy{j}', (W, 0.012, 0.004), (0, -D / 2 + D * j / 5, 0.092), grade, placa)


def exportar(nome, raiz):
    for o in sc.objects:
        o.select_set(False)
    pilha = [raiz]
    while pilha:
        o = pilha.pop()
        o.select_set(True)
        pilha.extend(o.children)
    caminho = os.path.join(OUT, f'{nome}.glb')
    bpy.ops.export_scene.gltf(filepath=caminho, use_selection=True, export_format='GLB', export_yup=True)
    print(nome, os.path.getsize(caminho))


os.makedirs(OUT, exist_ok=True)
exportar('turbina', turbina)
exportar('painel', painel)
