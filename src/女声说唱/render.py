"""Render transparent plates or inspect an existing, edited file."""
from pathlib import Path
import bpy,sys,time
root=Path(__file__).resolve().parent
def render(args):
    sc=bpy.context.scene
    assert sc.frame_end==453 and sc.render.fps==60
    opt=bpy.context.preferences.addons['cycles'].preferences
    opt.compute_device_type='OPTIX';opt.refresh_devices()
    for dev in opt.devices:dev.use=dev.type=='OPTIX'
    print('Cycles',[(d.name,d.type) for d in opt.devices if d.use],flush=True)
    sc.render.filepath=str(root/'.cache'/'plates_v2')+'/'
    sc.render.resolution_percentage=int(args[0]);sc.cycles.samples=int(args[1])
    start=time.time()
    for item in args[2:]:
        bounds=[int(x) for x in item.split('-')]
        a,b=bounds[0],bounds[-1]
        assert 1<=a<=b<=453
        sc.frame_start=a;sc.frame_end=b;sc.frame_set(a)
        bpy.ops.render.render(animation=True)
        print('FINISHED',a,b,round(time.time()-start,3),flush=True)
if __name__=='__main__':render(sys.argv[sys.argv.index('--')+1:])
