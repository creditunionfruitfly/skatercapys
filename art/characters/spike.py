"""Spike, original faceted meshes authored in mm. Run with bpy 5.3 from repo root."""
from math import cos, sin, pi, radians
from pathlib import Path

import bpy
from mathutils import Vector as V, Quaternion as Q

ROOT = Path('test-results')
low = False
RIDE = Q((0, 1, 0), radians(-90))
LOOK = Q((0, 1, 0), radians(-21))
ID = Q()
FUR, GOLD, EARTH, MUZZLE = 'bf8658', 'd7a570', '936344', '503d34'
BLACK, LOCK, GLEAM = '17161b', '29272b', '555157'
DENIM, HEM, SEAM = '353435', '262527', '454346'
SHOE, LACE, RIM, SILVER = '292529', 'f2e8d7', 'd1c2ac', 'bdbbc0'
BASE, RED, TEE, STRIPE = 'b88e66', 'd0413a', '997861', '49362c'
HEAD = V((5, 885, 48))


def linear(value):
    return [((int(value[i:i+2], 16) / 255 + .055) / 1.055)**2.4 for i in (0, 2, 4)] + [1]


def game(v):
    x, y, z = v
    return V((x, -z, y)) / 1000


class Mesh:
    def __init__(self, name, frame=ID, offset=V()):
        self.name, self.frame, self.offset = name, frame, offset
        self.points, self.faces, self.paint, self.weights = [], [], [], []

    def v(self, pos, bone):
        self.points.append(self.offset + self.frame @ V(pos))
        self.weights.append({bone: 1} if type(bone) is str else bone)
        return len(self.points)-1

    def face(self, ids, paint):
        self.faces.append(ids)
        self.paint.append(paint)

    def hull(self, bone, paint, rows, n=8, phase=0, center=V(), rot=ID):
        """Join a stack of elliptical cross sections. Each row can override the bone."""
        if low and n != 4:
            n = max(3, round(n*.62))
        for j, (y, x, z, a, b, *weight) in enumerate(rows):
            ring = []
            for i in range(n):
                t = 2*pi*(i+phase)/n
                pt = V((x+a*cos(t), y, z+b*sin(t)))
                ring.append(self.v(center + rot @ pt, weight[0] if weight else bone))
            if j == 0:
                self.face(ring, paint)
            else:
                for i in range(n):
                    self.face([prev[i-1], ring[i-1], ring[i], prev[i]], paint)
            prev = ring
        self.face(ring[::-1], paint)

    def bead(self, bone, paint, c, r, n=7, rings=4, rot=ID):
        x, y, z = r
        if low:
            rings = 3
        angles = (pi*(i+.1)/(rings-.8) for i in range(rings))
        self.hull(bone, paint, [(-y*cos(t), 0, 0, x*sin(t), z*sin(t)) for t in angles],
                  n, center=V(c), rot=rot)

    def rod(self, bone, paint, p, q, radius, tip=None, n=6):
        delta = V(q)-V(p)
        last = tip if tip is not None else radius
        self.hull(bone, paint, [(0, 0, 0, radius, radius), (delta.length, 0, 0, last, last)],
                  n, center=V(p), rot=V((0, 1, 0)).rotation_difference(delta))

    def box(self, bone, paint, p, r):
        x, y, z = p
        a, h, b = r
        self.hull(bone, paint, [(y+k*h, x, z, a*2**.5, b*2**.5) for k in (-1, 1)], 4, .5)

    def finish(self):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata([game(v) for v in self.points], [], self.faces)
        mesh.update()
        colors = mesh.color_attributes.new(name='Ink', type='BYTE_COLOR', domain='CORNER')
        for poly, paint in zip(mesh.polygons, self.paint):
            for i in poly.loop_indices:
                colors.data[i].color = linear(paint)
        obj = bpy.data.objects.new(self.name, mesh)
        bpy.context.scene.collection.objects.link(obj)
        if 'Facets' not in bpy.data.materials:
            mat = bpy.data.materials.new('Facets')
            mat.use_nodes = True
            shader = mat.node_tree.nodes.get("Principled BSDF")
            shader.inputs['Base Color'].default_value = (1, 1, 1, 1)
            shader.inputs['Roughness'].default_value = .85
        mesh.materials.append(bpy.data.materials['Facets'])
        for bone in sorted(set().union(*self.weights)):
            group = obj.vertex_groups.new(name=bone)
            for i, weights in enumerate(self.weights):
                if bone in weights:
                    group.add([i], weights[bone], 'REPLACE')
        print(self.name, sum(len(f)-2 for f in self.faces), 'triangles')
        return obj


def face(m):
    m.offset, m.frame = HEAD, LOOK
    b = 'Head'
    m.hull(b, FUR, [(-125, 5, 0, 69, 87), (-88, 18, 0, 119, 127),
                    (-34, 13, 0, 138, 155), (38, -1, 0, 139, 147),
                    (104, -12, 0, 119, 123), (139, -18, 0, 73, 76)], 12)
    m.hull(b, GOLD, [(-94, 130, 0, 44, 65), (-60, 140, 0, 66, 94),
                     (-8, 137, 0, 65, 96), (47, 105, 0, 41, 71), (78, 90, 0, 25, 42)], 10)
    m.bead('Jaw', EARTH, (145, -78, 0), (56, 39, 81), 10)
    for s, side in [(-1, 'L'), (1, 'R')]:
        ear, lid = 'Ear_'+side, 'Lid_'+side
        m.bead(ear, EARTH, (-50, 109, 123*s), (31, 49, 39), 7)
        m.bead(ear, MUZZLE, (-31, 112, 126*s), (17, 35, 28), 6)
        if not low:
            m.bead(ear, 'a56754', (-22, 109, 130*s), (10, 24, 17), 5, 3)
        # Cheek, brow and chestnut eyes. White facets sit forward of the cornea.
        tilt = Q((0, 1, 0), -.83*s)
        m.bead(b, GOLD, (93, 25, 102*s), (26, 58, 46), 8, 4, tilt)
        if not low:
            m.bead(lid, MUZZLE, (102, 30, 117*s), (13, 27, 26), 8, 4, tilt)
        m.bead(lid, '231719', (108, 28, 122*s), (12, 21, 21), 8, 4, tilt)
        m.bead(lid, 'fff6ec', (112, 35, 131*s), (6, 6, 6), 5, 3)
        m.rod(b, EARTH, (122, 47, 99*s), (80, 71, 129*s), 8, 2)
        m.bead(b, 'ad7956', (170, -46, 34*s), (43, 48, 47), 8)
        m.rod('Jaw', MUZZLE, (194, -81, 0), (185, -82, 51*s), 4, 3)
        m.rod('Jaw', MUZZLE, (185, -82, 51*s), (165, -76, 76*s), 3, 2)
    m.hull(b, MUZZLE, [(-39, 201, 0, 9, 11), (-7, 204, 0, 21, 49),
                       (10, 194, 0, 16, 43)], 8)
    for s in (-1, 1):
        m.bead(b, '241a1a', (220, -6, s*26), (6, 7, 12), 5, 3)
    m.rod(b, MUZZLE, (207, -31, 0), (194, -82, 0), 3)
    m.offset, m.frame = V(), RIDE


def clothing(m, jacket):
    hips, chest = 'Hips', 'Chest'
    mid = {'Spine': .5, hips: .5}
    m.hull(hips, DENIM, [(380, -22, 0, 68, 112), (424, -20, 0, 116, 166), (494, -7, 0, 104, 161)], 10)
    m.hull(chest, TEE, [(454, 0, 0, 113, 145, mid), (548, 8, 0, 125, 156, 'Spine'),
                        (673, 18, 0, 126, 155), (726, 19, 0, 95, 143)], 12)
    for y, x, r in [(466, 3, 119), (541, 8, 128), (617, 16, 128), (688, 19, 124)]:
        bone = mid if y == 466 else 'Spine' if y < 617 else chest
        m.hull(bone, STRIPE, [(y, x, 0, r, 159), (y+31, x+2, 0, r+2, 157)], 12)
    m.hull('Neck', EARTH, [(673, 17, 0, 88, 90, chest), (755, 26, 0, 107, 111),
                          (837, 36, 0, 93, 93, {'Neck': .4, 'Head': .6})])
    # Two open panels leave the striped shirt visible.
    for s in (-1, 1):
        jacket.hull(chest, HEM, [(441, -2, s*108, 113, 73, mid), (483, 9, s*105, 125, 86, mid),
                                 (597, 14, s*105, 134, 74, 'Spine'), (717, 18, s*98, 119, 85),
                                 (744, 16, s*89, 86, 70)], 9)
        if not low:
            jacket.rod('Spine', SEAM, (122, 508, 94*s), (81, 543, 160*s), 6)
        jacket.rod(chest, SEAM, (136, 674, 86*s), (130, 737, 74*s), 10)
        jacket.rod(chest, RIM, (142, 697, s*85), (158, 609, s*91), 3, n=4)
        jacket.rod(chest, SILVER, (158, 609, s*91), (159, 590, s*91), 5, n=4)
    jacket.hull(chest, DENIM, [(509, -102, 0, 33, 110, 'Spine'),
                               (679, -111, 0, 70, 148), (764, -91, 0, 88, 164), (790, -70, 0, 61, 140)])


def limbs(m, s, side):
    arm, fore, paw = [k+'_'+side for k in ('Arm', 'Forearm', 'Paw')]
    elbow = {arm: .45, fore: .55}
    m.hull(arm, FUR, [(476, 65, 338*s, 32, 30, fore), (564, 31, 295*s, 46, 42, elbow),
                      (657, 11, 212*s, 61, 55), (695, 12, 149*s, 51, 49)])
    m.hull(arm, STRIPE, [(601, 19, 262*s, 59, 61), (674, 12, 204*s, 71, 71), (716, 12, 147*s, 53, 56)])
    m.bead(paw, EARTH, (68, 465, 348*s), (44, 45, 31), 6)
    for i in range(4):
        m.rod(paw, MUZZLE, (36+i*21, 449, 350*s), (38+i*23, 398+8*abs(i-1), 364*s), 14, 6, 5)
    thigh, shin, foot = [k+'_'+side for k in ('Thigh', 'Shin', 'Foot')]
    knee = {thigh: .82, shin: .18}
    m.hull(thigh, DENIM, [(257, 30, 176*s, 88, 87, knee), (316, 38, 168*s, 106, 97),
                           (429, -16, 101*s, 114, 100), (464, -13, 91*s, 98, 86, {'Hips': .5, thigh: .5})])
    m.hull(knee, HEM, [(252, 30, 176*s, 91, 90), (275, 35, 174*s, 97, 94)])
    m.box(thigh, HEM, (18, 360, 245*s), (57, 51, 12))
    m.box(thigh, SEAM, (18, 390, 257*s), (61, 18, 8))
    # Anchor the shoe cuff even when the pushing leg is fully extended.
    m.hull(shin, EARTH, [(174, -20, 190*s, 31, 31, foot),
                         (239, 9, 179*s, 41, 40, {foot: .36, shin: .64}),
                         (304, 38, 168*s, 42, 41, thigh)], 7)
    for paint, rows in [(LACE, [(105, 102), (129, 106)]), (SHOE, [(128, 106), (152, 99), (196, 58)])]:
        m.hull(foot, paint, [(y, 6 if y < 196 else -24, 190*s, r, 51 if y < 196 else 46)
                             for y, r in rows], 10)
    for i in range(0 if low else 3):
        m.rod(foot, LACE, (19+i*16, 199-i*11, 190*s-32), (19+i*16, 199-i*11, 190*s+32), 5, n=4)
    m.rod(foot, RIM, (-55, 159, 231*s), (3, 150, 240*s), 7, n=4)


def board(m):
    b = 'Board'
    profile = [(-440, 141, 55), (-407, 125, 105), (-314, 105, 125),
               (306, 105, 125), (410, 134, 109), (440, 142, 51)]
    for offset, thick, paint in [(0, 4, HEM), (-4, 11, BASE)]:
        for i, (x, y, w) in enumerate(profile):
            ring = [m.v((x, y+offset+h, z), b) for z, h in [(-w, 0), (w, 0), (w, -thick), (-w, -thick)]]
            if i:
                for j in range(4):
                    m.face([prev[j-1], prev[j], ring[j], ring[j-1]], paint)
            else:
                m.face(ring[::-1], paint)
            prev = ring
        m.face(ring, paint)
    for sign, bone in [(1, 'Truck_F'), (-1, 'Truck_B')]:
        x = sign*270
        m.box(bone, SILVER, (x, 75, 0), (35, 15, 38))
        m.rod(bone, SEAM, (x, 43, 0), (x, 76, 0), 20, 31)
        m.rod(bone, SILVER, (x, 37, -102), (x, 37, 102), 12)
        for s in (-1, 1):
            m.rod(bone, RED, (x, 37, s*85), (x, 37, s*127), 37, n=12)
            m.rod(bone, HEM, (x, 37, s*127), (x, 37, s*130), 18, n=8)
            if low:
                continue
            m.rod(bone, SILVER, (x, 37, s*130), (x, 37, s*132), 10, n=6)
            for dx in (-20, 20):
                m.rod(b, SEAM, (x+dx, 105, s*28), (x+dx, 107, s*28), 5, n=4)


STRANDS = {
    'Bang': [(90, 140, 55), (138, 110, -22), (158, 55, -99), (141, -20, -143)],
    'Lock': [(64, 136, 92), (71, 102, 138), (64, 52, 158), (46, 3, 164)],
    'Back': [(-50, 141, 2), (-120, 109, 4), (-157, 58, 6), (-188, 6, 5)]
}


def hair(m):
    m.hull('Head', BLACK, [(69, -16, 0, 140, 150), (132, -13, 1, 137, 130),
                           (163, -4, 7, 72, 88), (174, 0, 20, 22, 28)], 12)

    def blade(chain, points, widths, normal, tone):
        for i, (pos, width) in enumerate(zip(points, widths)):
            bone = chain+'_'+str(i+1) if chain else 'Head'
            step = V(points[min(i+1, len(points)-1)]) - V(points[max(i-1, 0)])
            side = V(normal).cross(step).normalized()
            out = step.cross(side).normalized()
            rim = [m.v(V(pos)+side*width*a+out*width*b, bone)
                   for a,b in [(-1, 0), (0, .53), (1, 0), (0, -.64)]]
            if i:
                for j, shade in enumerate([BLACK, tone, LOCK, BLACK]):
                    m.face([prev[j-1], rim[j-1], rim[j], prev[j]], shade)
            else:
                m.face(rim, tone)
            prev = rim
        m.face(rim[::-1], tone)

    blade('Bang', STRANDS['Bang'], [42, 62, 51, 3], (1, 1, -.5), GLEAM)
    blade('Lock', STRANDS['Lock'], [36, 44, 28, 1], (.4, .3, 1), LOCK)
    blade('Back', STRANDS['Back'], [84, 122, 115, 18], (-1, .4, 0), LOCK)
    if low:
        return
    blade('Bang', [(74, 144, 50), (112, 140, -38), (112, 100, -127), (73, 32, -194)],
          [41, 54, 47, 1], (1, 1, -1), LOCK)
    blade('Bang', [(88, 138, 67), (148, 117, 49), (175, 85, 8), (188, 49, -36)],
          [20, 36, 29, 1], (1, 1, -.1), BLACK)
    blade('Lock', [(73, 121, 96), (105, 92, 112), (130, 69, 99), (139, 42, 70)],
          [16, 27, 18, 1], (1, .6, .6), BLACK)
    for s in (-1, 1):
        blade('Back', [(-68, 125, 72*s), (-99, 83, 123*s), (-123, 45, 145*s), (-163, -2, 153*s)],
              [39, 57, 42, 1], (-.6, .4, s), LOCK)
        blade(None, [(5, 141, 21*s), (-55, 171, 64*s), (-122, 195, 81*s)],
              [52, 27, 1], (0, 1, s), LOCK)


def build():
    body, jacket = Mesh('Body_SM', RIDE), Mesh('Hoodie_SM', RIDE)
    deck = Mesh('Board_SM')
    face(body)
    clothing(body, jacket)
    limbs(body, -1, 'L')
    limbs(body, 1, 'R')
    bang = Mesh('Hair_EmoSwoop_SM', LOOK, HEAD)
    hair(bang)
    board(deck)
    return [part.finish() for part in (body, jacket, deck, bang)]


if __name__ == '__main__':
    ROOT.mkdir(exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build()
    bpy.ops.export_scene.gltf(filepath=str((ROOT/'spike_lod0.glb').absolute()), export_format='GLB',
                              export_yup=True, export_animations=False, export_vertex_color='ACTIVE')
