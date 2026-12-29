"""Run with Blender in background. Bake time-sampled sculpture in the original camera's space.
The animated meshes live inside the new blend. Only evaluated geometry goes to the film renderer.
"""
import bpy
import math
from pathlib import Path
import sys
import json
import numpy as np

ROOT = Path(__file__).resolve().parent
TMP = ROOT / '.cache'
TMP.mkdir(exist_ok=True)
BLEND = ROOT / '城市萨克斯_穿城光轨_v2.blend'
FPS = 60
FIRST, END = 313, 645     # 5.217 to just before the held beat at 10.750
HITS = np.array(json.loads((ROOT / 'beats.json').read_text('utf-8'))['hits'])
HITS = HITS[(HITS[:, 0] > 4.52) & (HITS[:, 0] < 10.749)]
KEYS = np.array([.67, 1.43, 2.17, 3.03, 3.94, 4.84, 5.77, 6.68])
BASIS = np.array([[.5, 0., -math.sqrt(.75)], [-math.sqrt(.75), 0., -.5], [0., -1., 0.]])
ORIGIN = np.array([-2.38, 0., 3.23])
np.seterr(all='raise')
sin, cos, pi = np.sin, np.cos, np.pi
PALETTE = [
    ('Amber', (1., .30, .022)), ('Ice', (.015, .63, 1.)),
    ('Honey', (1., .73, .23)), ('Cyan', (.12, .91, 1.)),
    ('Ivory', (1., .94, .58)), ('Pearl', (.63, .97, 1.))
]


def sat(x):
    return np.clip(x, 0., 1.)


def ease(a, b, x):
    v = sat((x-a)/(b-a))
    return v*v*(3.-2.*v)


def unit(x):
    return x/np.maximum(np.linalg.norm(x, axis=-1, keepdims=True), 1e-9)


def street(s, x, h):
    return ORIGIN + np.stack(np.broadcast_arrays(s, x, h), axis=-1) @ BASIS


def camera(scene):
    m = np.array(scene.camera.matrix_world)
    return m[:3, 3], m[:3, 0], m[:3, 1], -m[:3, 2], scene.camera.data.lens/18.


def accents(t):
    ages = t-HITS[:, 0]
    v = HITS[:, 1]*np.exp(-np.maximum(ages, 0.)*9.)*ease(-.037, .005, ages)
    return max(v)


class Geometry:
    """Native triangulated strips and cut-glass starbursts with a fixed topology."""
    def __init__(self, cam, topology):
        self.eye, self.right, self.up, self.forward, self.lens = cam
        self.topology = topology
        self.vertices, self.weights, self.faces, self.palette = [], [], [], []
        self.count = 0

    def add(self, xyz, pattern, colors, power):
        batches, size = xyz.shape[:2]
        if self.topology:
            indices = np.array(pattern, np.int32)
            triangles = np.arange(batches)[:, None, None]*size+indices[None, :, :]+self.count
            self.faces.extend(triangles.reshape(-1, 3).tolist())
            self.palette.extend(np.repeat(colors, len(pattern)).tolist())
            self.weights.extend(np.broadcast_to(power, (batches, size)).reshape(-1).tolist())
        self.vertices.append(xyz.reshape(-1, 3))
        self.count += batches*size

    def strip(self, paths, width, colors, energy, profile=(.09, 1., .09)):
        # The tangent and the viewing ray define the cross-section at each point.
        n, m, _ = paths.shape
        vec = paths-self.eye
        tangents = np.gradient(paths, axis=1)
        side = unit(np.cross(vec, tangents))
        z = vec @ self.forward
        radius = width*ease(.16, .59, z)*(1.-ease(5., 9., z))
        radius = np.minimum(radius, np.maximum(z, 0.)*.014)
        offset = side*radius[..., None]
        xyz = np.stack([paths-offset, paths, paths+offset], axis=2)
        pattern = []
        for i in range(m-1):
            for j in range(2):
                k = i*3+j
                pattern.extend([(k, k+1, k+3), (k+1, k+4, k+3)])
        weights = (np.broadcast_to(energy, (n, m))[..., None]*profile).reshape(n, m*3)
        self.add(xyz.reshape(n, -1, 3), pattern, colors, weights)

    def stars(self, pos, radius, angles, stretch, colors, power, flares):
        z = (pos-self.eye) @ self.forward
        radius = np.minimum(radius, .034*np.maximum(z, 0.))*ease(.19, .58, z)*(1.-ease(5., 8., z))
        angle = angles[:, None] + np.arange(8)[None, :]*(pi/4.)
        rr = radius[:, None]*np.where(np.arange(8)%2, np.where(flares, .255, .67)[:, None], 1.)
        shape = (rr*cos(angle))[..., None]*self.right + (rr*sin(angle))[..., None]*self.up
        axis = cos(angles)[:, None]*self.right+sin(angles)[:, None]*self.up
        shape += (rr*np.cos(np.arange(8)*pi/4.)*(stretch-1.)[:, None])[..., None]*axis[:, None, :]
        xyz = np.concatenate([pos[:, None, :], pos[:, None, :]+shape], axis=1)
        pattern = [(0, i+1, 1+(i+1)%8) for i in range(8)]
        weights = np.where(flares[:, None], .12, .52)*np.ones((len(pos), 9))
        weights[:, 0] = 1.85
        self.add(xyz, pattern, colors, weights*power[:, None])

    def points(self):
        return np.ascontiguousarray(np.concatenate(self.vertices), dtype=np.float32)


def fountains(g, t, beat, envelope, direction):
    """Sync launch to audio onsets. Each droplet follows a ballistic arc off a specific pad."""
    # Three live attacks per emitter. Recycle slots only after the trailing tip is gone.
    rng = np.random.default_rng(4365)
    anchors = np.r_[[-2.35, -1.33, -.23], KEYS]
    count = 5
    j = np.arange(len(anchors)*count*3)
    pads, slot, member = j//(count*3), (j//count)%3, j%count
    s0 = anchors[pads]
    side = np.where((member+pads+slot)%2, 1., -1.)
    off = rng.uniform(-1., 1., (9, len(j)))
    at = np.full(len(j), -10.)
    amp = np.zeros(len(j))
    for i, (ts, strength) in enumerate(HITS):
        if ts > t: break
        if strength < .42 and i%2: continue
        active = (slot == (i//2)%3) & ((pads+i)%2 == 0)
        at[active] = ts
        amp[active] = strength
    # Fan the two leading sparks farther than the small fragments.
    age = t-at-.016*member-.012*off[0]
    life = .43+.20*amp+.105*off[1]+.10*(member == 0)
    visible = envelope*ease(-.001, .038, age)*(1.-ease(.57, .98, age/life))
    a = sat((age[:, None]-np.linspace(0., .135, 6)[None, :])/life[:, None])
    x0 = np.where(s0 > 0., .054*(-1.)**(pads-3), .54*side) + .083*off[2]
    h0 = .70 + .064*np.maximum(s0, 0.)
    height = (.65+amp*.64+.36*off[3]+.38*(member == 0))*(1.+.09*off[4])
    s = s0[:, None]+a*(.48*off[6]+direction*.52)[:, None]
    x = x0[:, None]+a*(side*(.92+.52*off[5]))[:, None]
    h = h0[:, None]+height[:, None]*4.*a*(1.-a)
    paths = street(s, x, h)
    r = (.015+.006*off[7]+.023*(member == 0)+.009*amp)*visible
    colors = (side > 0.).astype(int)+2*(member != 1)
    hot = 1.25+.47*(member == 0)
    # Collapse fully spent shapes to the pad to keep the keys compact in the blend.
    paths[visible == 0.] = street(s0, x0, h0)[visible == 0., None, :]
    g.strip(paths, r[:, None]*.38*np.linspace(1., .003, 6), colors,
            hot[:, None]*np.linspace(.98, .33, 6))
    g.stars(paths[:, 0], r*(1.+.27*beat), off[8]*pi+.7*t,
            np.where(member == 0, 1.67, 1.09), colors+2, hot*1.51, member < 3)


def glide(g, t, beat, envelope, direction):
    """Two bundles thread between keys and girders. Narrow satellites fray away from the core."""
    s_eye, x_eye, h_eye = (g.eye-ORIGIN) @ BASIS.T
    phase = t*3.64
    # Non-uniform spacing preserves the curve of the filaments close to the lens.
    u = np.linspace(0., 1., 58)[None, :]
    side = np.repeat([-1., 1.], 4)[:, None]
    thread = np.tile(np.arange(4), 2)[:, None]
    ds = (.16+5.0*u**1.35)
    s = s_eye + direction*ds
    wave = .86*s - phase + .47*side
    opening = ease(.3, 2.2, ds)
    close = 1.-opening
    main = thread == 0
    wobble = (thread-1.15)*(.029+.031*sin(wave*2.+.9*thread))+.021*sin(s*3.2+thread*.6+phase)
    x = side*(.67+.175*sin(wave)+.064*cos(wave*2.2+side)) + wobble
    h = 1.87+.57*cos(wave+side*.45)+.23*sin(1.9*s-1.5*phase)+.055*side*thread
    h += .095*(thread-1.)*sin(wave+.8)+.16*beat*side
    h += close*(h_eye-1.80)*.68
    x += close*x_eye*.50
    if 7.287 <= t < 8.903:
        # Across the avenue, sweep one ribbon under the lens and arc over the opposite wall.
        x = .74+.11*sin(wave*2.12)+.64*wobble-.15*side-.82*np.exp(-ds*1.47)
        h = 1.57+.46*side+.31*sin(s*1.92-phase+side)+.09*thread*sin(.73*s+phase)
        h += .11*beat*side-.08*close
        s = s_eye+direction*(ds-.24)
    spine = street(s, x, h)
    strength = (.53+.47*(.5+.5*cos(5.*s-direction*t*21.+side))**2)
    width = np.where(main, .0135, np.where(thread == 1, .0041, .002))
    width = width*(1.+.44*beat)*(.84+.43*strength)*envelope
    width *= (1.-ease(.63, 1., u))*ease(0., .08, u)
    energy = (np.where(main, 1.75, 1.05)*(.83+.17*sin(u*pi)))
    colors = (side[:, 0] > 0.).astype(int)+2*(thread[:, 0] == 1)
    g.strip(spine, width, colors, energy, profile=(.025, 1., .025))

    # Scatter little sparks on contracting and expanding orbits along both strands.
    # They keep their ordering through the shot even as the camera tilts.
    rng = np.random.default_rng(301)
    j = np.arange(62)
    rand = rng.uniform(0., 1., (7, len(j)))
    phase_j = (t-.133)*13.61+rand[0]*2.37+j*.38
    step_f = (rand[1]+t*(.35+rand[2]*.28))%1.
    path_i = 4*(j%2)+(j//4)%3
    step = 6.5+step_f*40.
    left = np.floor(step).astype(int)
    base = spine[path_i, left]+(spine[path_i, left+1]-spine[path_i, left])*(step-left)[:, None]
    bounce = .026+(.064+rand[3]*.19)*(.52+.48*sin(phase_j))
    az = rand[4]*2*pi+2.7*t
    pos = base + bounce[:, None]*(BASIS[1]*sin(az)[:, None]+BASIS[2]*cos(az)[:, None])
    radius = (.005+.018*rand[5]**2)*envelope*sin(step_f*pi)**.6*(.94+.59*beat+.29*sin(phase_j))
    radius *= np.where(j%7 == 0, 2., 1.)
    g.stars(pos, radius, .5*t+rand[6]*pi, 1.13+rand[0]*.68, 2*(j%2)+2+j%2,
            np.full(len(j), 1.82), j%3 != 1)

    # Bright packets overtake the lens along the moving strands at different rates.
    indices = np.arange(8)
    phase_t = (t*(1.25+indices*.023)+indices*.319)%1.
    step = 4.+(1.-phase_t)*38.
    left = np.floor(step).astype(int)
    tip = spine[indices, left]+(spine[indices, left+1]-spine[indices, left])*(step-left)[:, None]
    radius = (.048+beat*.024)*np.where(indices%4 == 0, 1., .41)*sin(phase_t*pi)*envelope
    g.stars(tip, radius, .15*t+indices, np.full(8, 1.69), colors+2, np.full(8, 2.35), indices%4 < 3)


def rush(g, t, beat, envelope, direction):
    """Nearby flecks streak past the camera in the street coordinate system."""
    rng = np.random.default_rng(316)
    n = 268
    j = np.arange(n)
    v = rng.uniform(0., 1., (11, n))
    side = np.where(j%2, 1., -1.)
    speed = 1.75 + 2.7*v[1]
    s = (17.*v[0]-direction*speed*t+6.)%17.-6.
    # Slightly offset, phase-locked hops avoid a rigid shower.
    phase = (t-.133)*13.613+.72*side+2.1*v[3]
    x = side*(.25+.78*v[4]+.07*sin(s+2.*t))
    h = 1.02+v[2]*1.94+.15*sin(phase)+.105*beat
    center = street(s, x, h)
    z = (center-g.eye) @ g.forward
    size = envelope*(.005+.015*v[5]**2)*(.83+.54*beat+.32*v[9])
    size *= .6+.4*ease(.26, .69, np.abs(x))
    streak = (j%5 != 0)
    length = (.045+.49*v[6]**2+.22*beat)*streak
    arc = np.linspace(0., 1., 4)[None, :]
    paths = street(s[:, None]+direction*length[:, None]*arc,
                   x[:, None]+(.035*sin(phase))[:, None]*arc,
                   h[:, None]-(.135*cos(phase))[:, None]*arc)
    colors = (side > 0.).astype(int)+2*(j%3 > 0)
    hot = 1.18+.55*v[8]
    g.strip(paths, (.42*streak*size)[:, None]*(1.-arc), colors,
            hot[:, None]*(1.-.62*arc))
    g.stars(center, size*(1.+.43*beat), v[7]*pi+.45*t,
            1.+.86*v[10], colors+2, hot*1.23, j%3 != 0)


def model(scene, i, topology):
    t = i/FPS
    g = Geometry(camera(scene), topology)
    energy = accents(t)
    # First two shots head down the tube. After the cut, stream up the other way.
    d = 1 if t < 8.903 else -1
    a = (.28+.72*ease(5.212, 5.355, t))*(1.-ease(10.614, 10.769, t))
    fountains(g, t, energy, a, d)
    glide(g, t, energy, a, d)
    rush(g, t, energy, a, d)
    return g


def material(label, color):
    mat = bpy.data.materials.new('Light / '+label)
    mat.diffuse_color = (*color, 1.)
    if mat.node_tree is None:
        mat.use_nodes = True
    tree = mat.node_tree
    tree.nodes.clear()
    emit = tree.nodes.new('ShaderNodeEmission')
    emit.inputs['Color'].default_value = (*color, 1.)
    attr = tree.nodes.new('ShaderNodeAttribute')
    attr.attribute_name = 'radiance'
    out = tree.nodes.new('ShaderNodeOutputMaterial')
    tree.links.new(attr.outputs['Fac'], emit.inputs['Strength'])
    tree.links.new(emit.outputs[0], out.inputs['Surface'])
    return mat


def show_between(obj, lo, hi):
    # Timeline is one-based in Blender.
    for frame, hidden in ((lo, True), (lo+1, False), (hi, False), (hi+1, True)):
        obj.hide_viewport = hidden
        obj.hide_render = hidden
        obj.keyframe_insert(data_path='hide_viewport', frame=frame)
        obj.keyframe_insert(data_path='hide_render', frame=frame)


def build():
    bpy.ops.wm.open_mainfile(filepath=str(ROOT / '城市萨克斯.blend'))
    scene = bpy.context.scene
    scene.frame_start, scene.frame_end = 1, 1157
    scene.use_preview_range = True
    scene.frame_preview_end = END
    scene.frame_preview_start = FIRST+1
    assert (scene.frame_preview_start, scene.frame_preview_end) == (FIRST+1, END)
    for ob in scene.objects:
        if ob.get('motion') == 2:
            ob.hide_set(False)
            show_between(ob, FIRST, END)
        elif ob.get('motion') == 4:
            show_between(ob, 833, 977)
    collection = bpy.data.collections.new('Flight | brass, ice and starlight')
    scene.collection.children.link(collection)
    materials = [material(*entry) for entry in PALETTE]
    for first, last, title in [(313, 438, '01 Down the keys'), (438, 535, '02 Crosswind'), (535, 645, '03 Reverse')]:
        scene.frame_set(first+1)
        data = model(scene, first, True)
        mesh = bpy.data.meshes.new(title)
        mesh.from_pydata(data.points().tolist(), [], data.faces)
        for mt in materials:
            mesh.materials.append(mt)
        mesh.polygons.foreach_set('material_index', np.array(data.palette, np.int32))
        mesh.attributes.new('radiance', 'FLOAT', 'POINT').data.foreach_set('value', np.array(data.weights, np.float32))
        mesh.update()
        ob = bpy.data.objects.new(title, mesh)
        collection.objects.link(ob)
        ob['begin'] = first
        ob['end'] = last
        show_between(ob, first, last)
        # Every sample is a native absolute shape key. No handlers or add-ons on reopen.
        for frame in range(first, last):
            scene.frame_set(frame+1)
            key = ob.shape_key_add(name='Flight %04d' % (frame+1), from_mix=False)
            if frame == first:
                mesh.shape_keys.use_relative = False
            else:
                key.data.foreach_set('co', model(scene, frame, False).points().ravel())
            key.interpolation = 'KEY_LINEAR'
            mesh.shape_keys.eval_time = key.frame
            mesh.shape_keys.keyframe_insert(data_path='eval_time', frame=frame+1)
        print(title, len(mesh.vertices), 'vertices', len(mesh.shape_keys.key_blocks), 'poses', flush=True)
    for t, name in [(5.212, 'First sparks'), (6.364, 'Blue answer'), (7.287, 'Crosswind'),
                    (8.903, 'Return'), (9.826, 'Red answer'), (10.749, 'Cut to ink')]:
        scene.timeline_markers.new(name, frame=1+math.ceil(t*FPS))
    scene.frame_set(386)
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 0
    scene.world.color = (.023, .032, .068)
    # A flat emission preview keeps the motion readable even without the film shaders.
    for mat in bpy.data.materials:
        if not mat.name[:2].isdigit():
            continue
        if mat.node_tree is None:
            mat.use_nodes = True
        tree = mat.node_tree
        tree.nodes.clear()
        out = tree.nodes.new('ShaderNodeOutputMaterial')
        emit = tree.nodes.new('ShaderNodeEmission')
        emit.inputs['Color'].default_value = mat.diffuse_color
        emit.inputs['Strength'].default_value = .22 if mat.name[:2] in ('09', '10', '11', '12') else .55
        tree.links.new(emit.outputs[0], out.inputs['Surface'])
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.region_3d.view_perspective = 'CAMERA'
            area.spaces.active.shading.color_type = 'MATERIAL'
    bpy.context.preferences.filepaths.file_preview_type = 'NONE'
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND), compress=True)


def export():
    """Reopen the actual blend and export evaluated meshes from its dependency graph."""
    bpy.ops.wm.open_mainfile(filepath=str(BLEND))
    scene = bpy.context.scene
    assert (scene.frame_preview_start, scene.frame_preview_end) == (FIRST+1, END)
    shots = sorted((ob for ob in scene.objects if 'begin' in ob), key=lambda ob: ob['begin'])
    assert len(shots) == 3
    info = dict(colors=[c for _, c in PALETTE], shots=[])
    with (TMP/'flight.bin').open('wb') as out:
        for ob in shots:
            v = len(ob.data.vertices)
            pos = np.empty((v, 3), np.float32)
            count = len(ob.data.polygons)
            faces = np.empty((count, 3), np.uint32)
            ob.data.polygons.foreach_get('vertices', faces.ravel())
            color = np.empty(count, np.int32)
            ob.data.polygons.foreach_get('material_index', color)
            ids = np.empty(v, np.float32)
            ids[faces.ravel()] = np.repeat(color, 3)
            weights = np.empty(v, np.float32)
            ob.data.attributes['radiance'].data.foreach_get('value', weights)
            info['shots'].append([ob['begin'], ob['end'], out.tell(), v, count*3])
            out.write(faces.tobytes())
            out.write(np.column_stack([ids, weights]).tobytes())
            prev = None
            for i in range(ob['begin'], ob['end']):
                scene.frame_set(i+1)
                geo = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
                geo.vertices.foreach_get('co', pos.ravel())
                if not np.isfinite(pos).all() or (prev is not None and np.array_equal(pos, prev)):
                    raise ValueError('Check shape key at frame %s'%i)
                prev = pos.copy()
                out.write(pos.tobytes())
            print('Baked', ob.name, ob['end']-ob['begin'], 'samples', flush=True)
    (TMP/'flight.json').write_text(json.dumps(info))


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    if 'export' not in args:
        build()
    export()
