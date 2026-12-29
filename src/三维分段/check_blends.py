"""Reopen the native files and verify animation evaluated from disk without external meshes."""
import bpy, json
from pathlib import Path
import numpy as np
base=Path(__file__).resolve().parent
for q in json.loads((base/'.cache/clips.json').read_text(encoding='utf-8')):
    name=q['title']+'_v1.blend'
    bpy.ops.wm.open_mainfile(filepath=str(base/name),load_ui=False)
    s=bpy.context.scene
    assert s.frame_start==1 and s.frame_end==q['count'] and s.render.fps==60 and s.camera
    assert s['clip']==q['id']
    path=base/'.cache'/str(q['id'])
    data=json.loads(path.with_suffix('.json').read_text(encoding='utf-8'))
    vertices=np.fromfile(path.with_suffix('.bin'),dtype='<f4')
    samples=[]
    for f in (1,s.frame_end//2,s.frame_end):
        s.frame_set(f)
        dg=bpy.context.evaluated_depsgraph_get()
        cam=s.camera.evaluated_get(dg)
        vp=cam.calc_matrix_camera(dg,x=1920,y=1080)@cam.matrix_world.inverted()
        assert np.allclose(np.array(vp).T.flatten(),data['camera'][f-1],atol=2e-5)
        sig=[np.array(vp).flatten()]
        for obj in data['items']:
            o=s.objects[obj['name']].evaluated_get(dg)
            assert np.allclose(np.array(o.matrix_world).T.flatten(),obj['keys'][f-1],atol=2e-5)
            sig.append(np.array(o.matrix_world).flatten())
            if 'deform' in obj:
                m=o.data
                co=np.array([v.co[:] for v in m.vertices]);sig.append(co.flatten())
                assert np.isfinite(co).all()
                j,n=obj['deform'][f-1];a=vertices[j:j+n]
                assert np.allclose(co.min(0),a.reshape(-1,3).min(0),atol=1e-5)
                assert np.allclose(co.max(0),a.reshape(-1,3).max(0),atol=1e-5)
        samples.append(np.concatenate(sig))
    assert not np.allclose(samples[0],samples[-1])
    print('PASS',name,s.frame_end,'frames | camera, transforms and deformed positions',flush=True)
