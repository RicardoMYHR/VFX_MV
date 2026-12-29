"""Cycles studio for the optical insert. XY faces the lens. One unit at z=0 is 100 px."""
from math import sin, cos, pi, tau, exp, radians, atan2, sqrt
from pathlib import Path
import bpy, numpy as np
from decimal import Decimal
import json, math
from mathutils import Vector
ROOT=Path(__file__).resolve().parent
OUT=ROOT/'女声说唱_五彩斑斓的黑_v2.blend'
timeline=json.loads((ROOT.parent/'全曲场景'/'时轴.json').read_text(encoding='utf-8-sig'),parse_float=Decimal)
cuts=[q for q in timeline if 111<=q['n']<=117]
FRAMES=[math.ceil(t*60)-9437+1 for t in [q['start'] for q in cuts]+[cuts[-1]['end']]]
assert FRAMES==[1,57,110,167,222,272,332,454],FRAMES
LYRICS=[q['lyric'] for q in cuts]
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.name='冷光  •  02.37.28 — 02.44.83'
S.frame_start=1;S.frame_end=453;S.render.fps=60
S.render.engine='CYCLES';S.cycles.device='GPU'
S.render.resolution_x=1920;S.render.resolution_y=1080;S.render.resolution_percentage=100
S.render.film_transparent=True;S.render.use_persistent_data=True
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
S.render.image_settings.compression=20;S.render.filepath='//.cache/plates_v2/'
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
S.cycles.samples=12;S.cycles.preview_samples=12
S.cycles.use_denoising=True;S.cycles.denoiser='OPTIX'
S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.075
S.cycles.max_bounces=6;S.cycles.transmission_bounces=5;S.cycles.glossy_bounces=4
S.cycles.diffuse_bounces=1;S.cycles.caustics_reflective=False;S.cycles.caustics_refractive=False
S.cycles.sample_clamp_indirect=5;S.cycles.blur_glossy=.25
S['原曲帧起点']=9437;S['说明']='透明三维底层 / 60p。人像、歌词和声音由 compose.cjs 按原曲时码叠加。'
for f,t in zip(FRAMES,LYRICS):S.timeline_markers.new(t,frame=f)
S.timeline_markers.new('回廊展开',frame=65);S.timeline_markers.new('棱镜锁定',frame=371)
def collect(name):
    g=bpy.data.collections.new(name);S.collection.children.link(g);return g
stage=collect('00  /  摄影棚')
cam=bpy.data.cameras.new('40 mm');camera=bpy.data.objects.new('正面 · 40 mm',cam)
stage.objects.link(camera);S.camera=camera;camera.location=(0,0,64/3)
cam.lens=40;cam.sensor_width=36;cam.clip_end=180
def rgb(h):
    v=bytes.fromhex(h)
    return tuple((x/255/12.92 if x<11 else ((x/255+.055)/1.055)**2.4) for x in v)+(1.,)
def mat(name,color,metal=.0,rough=.2,trans=0,ior=1.49,coat=0,glow=0):
    m=bpy.data.materials.new(name);m.diffuse_color=rgb(color)
    p=m.node_tree.nodes.get('Principled BSDF')
    for prop,val in [('Base Color',rgb(color)),('Metallic',metal),('Roughness',rough),('Transmission Weight',trans),('IOR',ior),('Coat Weight',coat),('Coat Roughness',.09),('Emission Color',rgb(color)),('Emission Strength',glow)]:
        p.inputs[prop].default_value=val
    return m
def world():
    # A packed, linear high-dynamic-range softbox rig. No linked assets.
    W,H=1536,768
    theta,phi=np.meshgrid((np.arange(W)+.5)/W*tau-pi,(np.arange(H)+.5)/H*pi-pi/2)
    u=np.stack((np.cos(theta)*np.cos(phi),np.sin(theta)*np.cos(phi),np.sin(phi)),axis=-1)
    c=np.zeros((H,W,4),dtype=np.float32);c[:,:,3]=1
    c[:,:,:3]=(.007,.012,.031)+np.maximum(0,u[:,:,1:2])**2*np.array([.055,.073,.13])
    def strip(axis,rw,rh,spin,power,col):
        z=Vector(axis).normalized()
        a=Vector((0,1,0)).cross(z).normalized();b=z.cross(a)
        x=a*cos(spin)+b*sin(spin);y=b*cos(spin)-a*sin(spin)
        h=u@np.array(z);den=np.maximum(h,.01)
        v=np.maximum(np.abs((u@np.array(x))/den)/rw,np.abs((u@np.array(y))/den)/rh)
        intensity=np.where(h>0,1/(1+np.minimum(v,10.)**14),0)*power
        c[:,:,:3]+=intensity[:,:,None]*np.array(col)
    strip((-.68,.72,1),.085,1.14,-.75,6,(.55,.83,1))
    strip((.78,.6,.1),.5,.17,.19,4,(.85,.94,1))
    strip((.53,-.59,.86),.085,.75,.86,5,(.45,.6,1))
    strip((-.92,-.03,-.43),.24,.95,.21,3.2,(.16,.58,1))
    strip((.69,-.9,-.44),.48,.075,-.9,6,(.93,.76,.6))
    strip((.06,.98,-.22),1.2,.68,-.6,1.5,(.64,.77,1))
    strip((-.11,-.48,-1),.1,.7,.66,5,(.75,.92,1))
    im=bpy.data.images.new('冰蓝柔光箱 · 内置 HDR',width=W,height=H,float_buffer=True)
    im.pixels.foreach_set(c.ravel());im.update();im.file_format='OPEN_EXR';im.pack()
    w=bpy.data.worlds.new('极夜摄影棚');S.world=w
    n=w.node_tree.nodes;links=w.node_tree.links
    env=n.new('ShaderNodeTexEnvironment');env.image=im;env.location=(-370,280)
    links.new(env.outputs[0],n.get('Background').inputs[0])
    n.get('Background').inputs[1].default_value=.9
world()
def lamp(label,position,target,energy,w,h,col):
    data=bpy.data.lights.new(label,'AREA');data.energy=energy
    data.shape='RECTANGLE';data.size=w;data.size_y=h;data.color=rgb(col)[:3]
    ob=bpy.data.objects.new(label,data);stage.objects.link(ob)
    ob.location=position;ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
    return ob
lamp('左 · 长条柔光',(-3.5,6,6),(4,0,0),760,1.3,8,'D0F6FF')
lamp('顶 · 瓷釉',(5,8,2.3),(4,0,-1),850,7,3,'FFF6E8')
lamp('右 · 勾边',(11,-2,-2),(3,0,0),1050,2,6,'80D8FF')
lamp('底 · 反光板',(0,-8,3),(3,0,-2),360,6,1,'AAA9FF')
ice=mat('极光 · 细边','91E8FF',.28,.12,glow=1.65)
steel=mat('冷银 · 拉丝','ADCBDD',.94,.185)
titan=mat('深钛 · 抛光','253652',.8,.19)
black=mat('陨墨','080E22',.42,.23)
def key(obj,prop,f,value):
    setattr(obj,prop,value);obj.keyframe_insert(data_path=prop,frame=f)
def seq(o,k,vals):
    for f,v in vals:key(o,k,f,v)
def lerp(a,b,x):return a+(b-a)*x
def ease(v):
    v=min(1,max(0,v));return v*v*(3-2*v)
def group(i,last=None,xyz=(4.76,.36,0)):
    global g,root,first,end
    first=FRAMES[i];end=FRAMES[(last if last is not None else i)+1]-1
    g=collect('%02d  /  '%(i+1)+LYRICS[i])
    root=bpy.data.objects.new('总控 · '+LYRICS[i],None);g.objects.link(root)
    root.location=xyz;root.empty_display_size=.55
    return root
def visible(o,lo=None,hi=None):
    lo=lo or first;hi=hi or end
    for attr in ('hide_render','hide_viewport'):
        vals=[(lo-1,True),(lo,False),(hi,False),(hi+1,True)]
        seq(o,attr,vals)
def mesh(name,points,faces,materials,ids=None,smooth=False,parent=None,show=True):
    data=bpy.data.meshes.new(name);data.from_pydata(points,[],faces);data.update()
    ob=bpy.data.objects.new(name,data);g.objects.link(ob);ob.parent=parent or root
    for m in materials:data.materials.append(m)
    if ids is not None:data.polygons.foreach_set('material_index',np.asarray(ids,dtype=np.int32))
    if smooth:data.polygons.foreach_set('use_smooth',np.ones(len(faces),dtype=bool))
    if show:visible(ob)
    return ob
def bevel(o,w=.025,n=3):
    mod=o.modifiers.new('柔化切边','BEVEL');mod.width=w;mod.segments=n
    mod.limit_method='ANGLE';mod.angle_limit=.43;mod.harden_normals=True
    return o
def lathe(name,profile,mats,indices=None,n=192,start=0,sweep=tau,smooth=True,parent=None):
    # Clockwise radius-height profile; the outer wall runs from top to bottom.
    cap=abs(sweep-tau)>1e-5
    verts=[];faces=[];ids=[];L=len(profile)
    for j in range(n+int(cap)):
        a=start+sweep*j/n
        for r,z in profile:verts.append((r*cos(a),r*sin(a),z))
    for j in range(n):
        p=j*L;q=((j+1)%(n+int(cap)))*L
        for i in range(L):
            t=(i+1)%L;faces.append((p+i,p+t,q+t,q+i));ids.append(0 if not indices else indices[i%len(indices)])
    if cap:
        faces.extend([tuple(reversed(range(L))),tuple(range(n*L,n*L+L))]);ids+=[0,0]
    return mesh(name,verts,faces,mats,ids,smooth,parent)
def wire(name,r,z,size,m,start=0,sweep=tau,n=200,parent=None):
    return lathe(name,[(r+size*sin(i*tau/8),z+size*cos(i*tau/8)) for i in range(8)],[m],n=n,start=start,sweep=sweep,parent=parent)
def ring(name,r,inner,top,height,m,w=.02,n=200,parent=None):
    return bevel(lathe(name,[(inner,top),(r,top),(r,top-height),(inner,top-height)],[m],n=n,smooth=False,parent=parent),w)
def trim(radius,light=False):
    metal=steel if light else titan
    wire('悬浮刻线',radius,-.12,.013,metal)
    for j,(ang,span) in enumerate(((.36,.88),(2.21,1.1),(3.69,.25),(4.68,.96))):
        ob=wire('弧光 %02d'%(j+1),radius+.075,-.11,.019,ice if light else titan,ang,span,54)
        seq(ob,'rotation_euler',[(first,(0,0,.12)),(end,(0,0,-.15))])
def save():
    S.frame_set(1)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                sp=area.spaces.active;sp.region_3d.view_perspective='CAMERA'
                sp.region_3d.view_camera_zoom=9;sp.overlay.show_overlays=False
                sp.shading.color_type='MATERIAL';sp.shading.light='STUDIO'
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT),compress=True)
    print('SAVED',OUT,len(S.objects),flush=True)
