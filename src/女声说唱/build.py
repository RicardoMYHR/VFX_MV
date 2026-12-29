"""Run from Blender in background. With extra numbers, render selected test frames."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from studio import *
def glass():
    o=group(0)
    onyx=mat('黑曜石 · 厚片','0E1727',.47,.155,coat=.55)
    edge=mat('黑曜石 · 抛面','294A68',.77,.113,coat=.38)
    vein=mat('透光石芯','83E4FF',.12,.115,glow=3.4)
    # Both halves have their own polished, flat fracture surface.
    profile=[(.002,.37),(2.9,.36),(4.03,.28),(4.23,.22),(4.56,-.05),(4.66,-.29),(4.57,-.52),(4.19,-.7),(.002,-.72)]
    for side in (0,1):
        half=lathe('黑曜石 · '+('上' if side==0 else '下'),profile,[onyx,edge,black],[0,0,0,1,0,1,2,0,0],112,side*pi,pi,False)
        bevel(half,.023)
        half.rotation_euler.z=.55
        for f,gap,tilt in [(1,.008,0),(12,.018,.015),(28,.112,.073),(42,.062,.054),(56,.042,.036)]:
            d=gap*(1-2*side)
            key(half,'location',f,(-.523*d,.853*d,.2*d))
            key(half,'rotation_euler',f,(tilt*(1-2*side),-.04,.55))
    ring('切口 · 蓝芯',4.56,.007,.11,.12,vein,.01)
    wire('晶片外缘',4.71,-.23,.023,edge)
    trim(4.87)
    seq(o,'rotation_euler',[(1,(-.13,.05,-.12)),(25,(.034,-.11,.005)),(56,(.11,-.21,.14))])
def porcelain():
    # Keep the outer silhouette in frame, like the onyx and jewel. Only
    # the bore opens up in perspective, so no lyric matte is required.
    cx,cy=4.27,.46
    group(1,xyz=(cx,cy,0))
    bisque=mat('骨瓷 · 釉面','F5F8FF',.06,.225,coat=.48,glow=.085)
    rim=mat('微青瓷釉','B5D7EE',.15,.145,coat=.52,glow=.12)
    edge=mat('瓷口银丝','DFF6FF',.62,.135,glow=.24)
    inner=mat('天光 · 远端','DAF5FF',.04,.3,glow=2.65)
    trim(4.76,light=True)
    for i in range(12):
        pr=[(3.82,-.93),(3.83,-.48),(3.85,-.28),(3.90,-.15),(3.98,-.058),(4.1,-.012),(4.23,0),(4.52,-.03),(4.65,-.1),(4.76,-.26),(4.80,-.45),(4.79,-1.24),(4.71,-1.31),(3.94,-1.29)]
        hoop=lathe('白瓷 · 第 %02d 层'%(i+1),pr,[bisque,rim,edge],[1,0,0,0,0,0,0,0,0,0,1,1,1,1])
        wire('银线 %02d'%i,4.48,-.014,.018,edge,parent=hoop)
        # Express the off-axis retreat as a fraction of the projected
        # radius lost to perspective. Keep the light clear of the fingers.
        for f,k in [(57,0),(64,0),(83,.5),(103,1),(109,1)]:
            stride=lerp(1.42,2.21,k)
            ratio=lerp(.918,.874,k)
            z=-stride*i
            factor=1-z/camera.location.z
            path=(1-ratio**i/factor)/(1-ratio**11/(1+11*stride/camera.location.z))
            px=cx-lerp(2.44,2.65,k)*path
            py=cy+lerp(.80,1.84,k)*path
            scale=.975*ratio**i
            key(hoop,'location',f,(px*factor-cx,py*factor-cy,z))
            key(hoop,'scale',f,(scale,scale,.94*.89**i))
            key(hoop,'rotation_euler',f,(-.052*k*path,.064*k*path,.01*i))
    ring('尽头的天光',4.59,.001,-1.5,.12,inner,parent=hoop)
    wire('透亮的瓷口',3.65,-1.43,.075,ice,parent=hoop)
glass();porcelain()
from lens import jewel,acrylic
jewel();acrylic()
from metal import mercury
from prism import prism
mercury();prism()
save()
if '--' in sys.argv:
    from render import render
    render(sys.argv[sys.argv.index('--')+1:])
