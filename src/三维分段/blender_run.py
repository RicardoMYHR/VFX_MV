"""Build the requested clips only, or export an edited Blender scene."""
from pathlib import Path
import sys,bpy
sys.path.insert(0,str(Path(__file__).resolve().parent))
import scenes as m
args=sys.argv[sys.argv.index('--')+1:]
if args==['export']:
    m.S=bpy.context.scene;m.cam=m.S.camera;m.C=m.cut(m.S['clip']);m.N=m.C['count'];m.bake()
else:
    for arg in args:
        i=int(arg);m.setup(i)
        getattr(m,['ridges','orbit','corridor','diorama','harbor','unfold'][i-1])()
        m.S['clip']=i;m.S.frame_set(1)
        bpy.ops.wm.save_as_mainfile(filepath=str(m.ROOT/(m.C['title']+'_v1.blend')),compress=True)
        m.bake()
