"""Six independent native Blender shots. Bake evaluated meshes and camera for the original cel compositor."""
from pathlib import Path
from math import sin, cos, pi, radians, ceil, sqrt
import random, json, sys, bpy, numpy as np
from mathutils import Vector as V
ROOT=Path(__file__).resolve().parent
TMP=ROOT/'.cache'
TMP.mkdir(exist_ok=True)
shots=json.loads((ROOT.parent/'全曲场景/时轴.json').read_text(encoding='utf-8-sig'))
cuts=[(13,13,'三道折痕'),(31,32,'掌心火星'),(47,50,'机房街口'),(108,110,'半座纸城'),(121,122,'远岸楼影'),(182,183,'折纸归线')]
def cut(i):
    first,last,title=cuts[i-1]
    start,end=shots[first-1]['start'],shots[last-1]['end']
    lo,hi=[ceil(t*60-1e-5) for t in [start,end]]
    return dict(id=i,title='%02d_'%i+title,first=first,last=last,start=start,end=end,lo=lo,hi=hi,count=hi-lo)
(TMP/'clips.json').write_text(json.dumps([cut(i) for i in range(1,7)],ensure_ascii=False,indent=2),encoding='utf-8')
def smooth(v):
    x=max(0,min(1,v))
    return x*x*(3-2*x)
def setup(i):
    global S,C,N,mats,rand,cam
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S=bpy.context.scene
    C=cut(i);N=C['count'];S.name=C['title'];S.frame_start=1;S.frame_end=N
    S.render.resolution_x=1920;S.render.resolution_y=1080;S.render.resolution_percentage=100
    S.render.fps=60;S.render.film_transparent=True;S.view_settings.view_transform='Standard'
    S['source_frames_60fps']=[C['lo'],C['hi']];S['source_start']=C['lo']/60
    S.world=bpy.data.worlds.new('Paper light');S.world.color=(.35,.36,.42)
    mats={};rand=random.Random(207+i)
    cam=bpy.data.objects.new('Shot camera',bpy.data.cameras.new('35mm'))
    S.collection.objects.link(cam);S.camera=cam
    cam.data.clip_start=.035;cam.data.clip_end=260
    light=bpy.data.lights.new('Window','SUN');light.energy=2;light.angle=.21
    sun=bpy.data.objects.new('Window',light);S.collection.objects.link(sun);sun.rotation_euler=(.46,-.61,-.21)
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active;space.region_3d.view_perspective='CAMERA'
            space.overlay.show_overlays=False;sh=space.shading;sh.color_type='MATERIAL';sh.light='FLAT'
            sh.show_cavity=True;sh.cavity_type='WORLD'
    S.timeline_markers.new('IN',frame=1)
def lens(eye,target,frame,ortho=0,mm=33):
    cam.data.type='ORTHO' if ortho else 'PERSP'
    cam.data.lens=mm
    if ortho:
        cam.data.ortho_scale=ortho;cam.data.keyframe_insert(data_path='ortho_scale',frame=frame)
    cam.location=eye;cam.rotation_euler=(V(target)-V(eye)).to_track_quat('-Z','Y').to_euler()
    for p in ('location','rotation_euler'):cam.keyframe_insert(data_path=p,frame=frame)
def key(o,f,loc=None,rot=None,scale=None):
    for prop,v in [('location',loc),('rotation_euler',rot),('scale',scale)]:
        if v is not None:
            setattr(o,prop,v);o.keyframe_insert(data_path=prop,frame=f)
def material(col):
    if col not in mats:
        rgb=[int(col[j:j+2],16)/255 for j in (0,2,4)]
        m=bpy.data.materials.new(col)
        m.diffuse_color=tuple(x**2.2 for x in rgb)+(1,)
        m.use_nodes=True
        p=m.node_tree.nodes.get('Principled BSDF')
        p.inputs['Base Color'].default_value=m.diffuse_color
        if col.endswith('*'):
            p.inputs['Emission Color'].default_value=m.diffuse_color
            p.inputs['Emission Strength'].default_value=1.7
        mats[col]=m
    return mats[col]
class Part:
    def __init__(self):
        self.v=[];self.f=[];self.col=[]
    def face(self,v,c):
        n=len(self.v);self.v.extend(v);self.f.append(tuple(range(n,n+len(v))));self.col.append(c)
    def box(self,x,y,z,w,d,h,c):
        a,b,k=w*.5,d*.5,h*.5
        p=[(x+i*a,y+j*b,z+l*k) for l in [-1,1] for j in [-1,1] for i in [-1,1]]
        for ids in ((0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)):
            self.face([p[j] for j in ids],c)
    def rod(self,a,b,r,c,n=5):
        a=V(a);b=V(b);w=(b-a).normalized()
        u=w.orthogonal().normalized();v=w.cross(u)
        o=[r*(u*cos(2*pi*j/n)+v*sin(2*pi*j/n)) for j in range(n)]
        for i in range(n):self.face([a+o[i-1],a+o[i],b+o[i],b+o[i-1]],c)
    def jewel(self,x,y,z,r,c):
        pts=[(x+r*cos(j*pi/2),y+r*sin(j*pi/2),z) for j in range(4)]
        for j in range(4):
            for k in [-1,1]:self.face([pts[j],pts[(j-k)%4],(x,y,z+k*r*1.5)],c)
    def make(self,name):
        mesh=bpy.data.meshes.new(name);mesh.from_pydata(self.v,[],self.f);mesh.update()
        ob=bpy.data.objects.new(name,mesh);S.collection.objects.link(ob)
        ids={c:j for j,c in enumerate(dict.fromkeys(self.col))}
        for c in ids:mesh.materials.append(material(c))
        mesh.polygons.foreach_set('material_index',np.array([ids[c] for c in self.col],dtype='i'))
        return ob
def bake():
    path=TMP/str(C['id'])
    objs=[o for o in S.objects if o.type=='MESH' and not o.hide_render]
    S.frame_set(1)
    dg=bpy.context.evaluated_depsgraph_get()
    data=[];binary=path.with_suffix('.bin').open('wb')
    def write(v):
        j=binary.tell()//4;arr=np.asarray(v,dtype='<f4');binary.write(arr.tobytes());return [j,arr.size]
    def xyz(m):
        a=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',a);return a.reshape(-1,3)
    orders=[]
    for o in objs:
        m=o.evaluated_get(dg).data;m.calc_loop_triangles()
        idx=np.array([list(t.vertices) for t in m.loop_triangles]).reshape(-1)
        ms=np.array([t.material_index for t in m.loop_triangles])
        pal=np.array([list(a.diffuse_color[:3]) for a in m.materials])**(1/2.2)
        data.append(dict(name=o.name,col=write(np.repeat(pal[ms],3,axis=0)),base=write(xyz(m)[idx]),keys=[]))
        orders.append(idx)
    frames=[]
    for f in range(1,N+1):
        S.frame_set(f);ev=cam.evaluated_get(dg)
        vp=ev.calc_matrix_camera(dg,x=1920,y=1080)@ev.matrix_world.inverted()
        frames.append(np.array(vp).T.flatten().tolist())
        for j,o in enumerate(objs):
            obj=o.evaluated_get(dg)
            data[j]['keys'].append(np.array(obj.matrix_world).T.flatten().tolist())
            if o.data.shape_keys:
                data[j].setdefault('deform',[]).append(write(xyz(obj.data)[orders[j]]))
    binary.close()
    path.with_suffix('.json').write_text(json.dumps(dict(camera=frames,items=data),separators=(',',':')),encoding='utf-8')
    print('BAKED',C['title'],N,'frames',sum(len(t) for t in orders)//3,'triangles',flush=True)

def span(b,s,L,y,z,d,steel,edge,light):
    # Suspended span with a stepped half-arch, shared silhouette on both scales.
    b.box(s*L/2,y,z,L,d,.075*L,steel)
    for side in [-1,1]:
        yy=y+side*d*.51
        for h,r,cc in [(-.043,.014,light),(.035,.015,edge),(.090,.008,edge),(.15,.011,edge)]:
            b.box(s*L/2,yy,z+h*L,L,.018*L,r*L,cc)
        for i in range(17):
            x=s*L*i/16
            b.box(x,yy,z+.094*L,.011*L,.01*L,.122*L,edge)
            if i<16 and i%2==0:b.rod((x,yy,z),(x+s*L/16,yy,z+.077*L),.006*L,edge)
        prev=None
        for i in range(14):
            t=i/13;x=s*L*(.28+.72*t);pt=(x,yy,z-L*(.04+.32*t**3))
            if prev:b.rod(prev,pt,.014*L,edge)
            if i%2:b.box(x,yy,z-L*(.04+.16*t**3),.009*L,.009*L,.32*L*t**3,edge)
            prev=pt
def corridor():
    b=Part();ink='121827';edge='4b5061';gold='f4ae58*';r=rand.random
    b.box(0,9,-.14,13,59,.26,'3b4455')
    for j in range(45):
        b.box(0,j-10,0,6,.014,.012,'75757b')
    for s in [-1,1]:
        for u in [.54,1.87,2.21,2.53]:
            b.box(s*u,9,0,.026,53,.02,edge if u<2 else 'a07f61')
        for j in range(24):
            y=-9+j*1.6
            if y<5:
                b.box(s*3.93,y,3,2.1,1.555,6,ink)
                for sy in [-.755,.755]:
                    b.box(s*2.829,y+sy,3,.096,.039,6,edge)
                    b.box(s*2.782,y+sy,3,.021,.014,6,'8e795d')
                for h in range(16):
                    z=.36+h*.353
                    b.box(s*2.85,y,z,.12,1.4,.317,rand.choice(['232935','262d40','33394b']))
                    b.box(s*2.78,y,z,.04,1.29,.222,'0f1524')
                    b.box(s*2.755,y-.135,z,.018,.63,.044,edge)
                    for k in range(3):
                        if r()<.59:b.box(s*2.75,y+.34+.084*k,z,.022,.05,.043,rand.choice([gold,'ffce7b*','aa6637','945333']))
                    if h%4==0:b.box(s*2.74,y-.6,z,.043,.037,.24,'959092')
                b.box(s*2.735,y,.108,.054,1.47,.037,gold)
            else:
                x=3.25+r()*.85;h=3.1+5.6*r()
                b.box(s*x,y,h/2,1.64,1.55,h,rand.choice(['243144','343d53','182539']))
                b.box(s*x,y,h,1.72,1.62,.106,'99816a')
                b.rod((s*x,y,h),(s*x,y,h+r()*2),.02,edge)
                for k in range(int(h/.4)):
                    for m in range(4):
                        if r()<.56:b.box(s*(x-.828),y-.6+.36*m,.3+k*.394,.027,.21,.132,rand.choice([gold,'c98448','ffdc9b*']))
                        if r()<.39:b.box(s*x-.6+.36*m,y-.779,.3+k*.394,.19,.017,.153,'fec270*')
        for y in [-3.8,4.7,11.6,19.1,25.2]:
            span(b,s,2.86,y,3.53,.61,'182032','ae875f',gold)
            for m in [.9,1.84,2.28]:
                if y<6:b.rod((s*m,y,3.93),(s*m,y,7),.016,edge)
        for i in range(4):
            x=s*(2.34+.092*i)
            for k in range(35):
                def point(a):return (x,a,4.64+.21*i+.41*cos((a-4.7)*.78))
                b.rod(point(k-9),point(k-8),.031,edge if i!=2 else '99633c')
    b.make('01 | Midnight racks · arcade and cable trays')
    for j in range(5):
        t=j/4;v=smooth(t)
        lens((-.23+.41*v,-8.24+7.27*v,1.21+.24*v),(.15-.27*v,10,2.12+.65*v),1+(N-1)*t,mm=27)
    S.timeline_markers.new('Cross the cast',frame=round(77.98*60)-C['lo']+1)
def diorama():
    r=rand.random
    for s in [-1,1]:
        b=Part();ink='54677b';red='bd5b44'
        b.box(s*2.37,0,-.072,4.74,4.95,.144,'f5e7cb')
        for h in [-.05,-.106,-.13]:b.box(s*2.37,-2.48,h,4.74,.015,.009,'947059')
        b.box(.015*s,0,.009,.013,4.942,.01,red)
        for i in range(18):
            b.box(s*(.182+.246*i),0,.006,.006,4.8,.003,'cabda7')
            b.box(s*2.31,-2.25+i*.262,.007,4.56,.006,.003,'cabda7')
        for a in [.19,.31,.73,.77,4.49]:
            b.box(s*a,0,.012,.019,4.78,.01,red if a==.19 else '8b99a2')
        for j in range(24):
            b.box(s*.45,j*.19-2.24,.019,.14,.052,.013,'8594a1')
        for yy in [-1.22,1.18]:
            b.box(s*2.53,yy,.012,4.31,.042,.015,'839098')
        for xx in range(5):
            for j in range(5):
                x=s*(1.32+xx*.66+r()*.13);y=-1.83+.877*j+r()*.105
                if j==2 and xx==0:x=1.40*s;y=0
                w=.36+r()*.258;d=.39+r()*.33
                h=(.52+.71*j)*(.38+.82*r())
                if j==2 and xx==0:h=2.94
                if j==3 and xx==2:h=3.73
                if j==4:h*=.72
                wall=rand.choice(['c2cdd0','d7dce1','f6ead6','dae0de','aabecd','dfdfd6'])
                b.box(x,y,h*.5+.02,w,d,h,wall)
                b.box(x,y,h+.032,w+.022,d+.026,.028,ink)
                b.box(x,y,h+.063,w+.024,d+.025,.031,'fff3d6')
                for sign in [-1,1]:
                    b.box(x+sign*w*.5,y-d/2,h*.5+.022,.009,.014,h,'718394')
                if h>2:
                    b.box(x,y,h+.13,w*.48,d*.5,.11,'a8b7c1')
                    b.rod((x,y,h+.13),(x,y,h+.47),.011,ink)
                    b.jewel(x,y,h+.47,.034,red)
                for k in range(int((h-.07)/.196)):
                    z=k*.196+.132
                    for m in [-1,0,1]:
                        if r()>.36:b.box(x+m*w*.276,y-d*.502,z,w*.121,.012,.085,rand.choice(['818e99','fff0d0','697e90','a0aeb3']))
                    if k%2==0:b.box(x-s*w*.502,y,z,.012,d*.78,.035,'7b8d9c')
        span(b,s,1.39,0,1.54,.36,'647688','37546b','ad654a')
        b.box(s*1.22,0,.78,.085,.342,1.52,ink)
        ob=b.make('02 | Hinge · '+('falling side' if s==1 else 'standing side'))
        if s==1:
            for t,angle,dz,dx in [(0,0,0,0),(1.82,0,0,0),(2.12,-4,.028,0),(2.16,-4,.026,0),(2.29,14,0,.02),(2.51,57,-.21,.115),(2.68,89,-1.68,.22),(2.83,101,-4.7,.35),(3,106,-6.6,.55)]:
                key(ob,1+t*60,(dx,0,dz),(0,radians(angle),0))
            S.timeline_markers.new('Drop on accent',frame=round((155.39-C['lo']/60)*60)+1)
    for t,x,w in [(0,-.74,15.1),(1.82,-.8,14.15),(2.12,-1.52,13.86),(2.84,-1.65,13.5),(4.03,-1.65,13.5)]:
        lens((x+3.95,-15.7,8.6),(x,0,1.32),1+t*60,w)

def deform(obj,label,verts,times):
    if not obj.data.shape_keys:obj.shape_key_add(name='Basis')
    keyblock=obj.shape_key_add(name=label)
    for v,p in zip(keyblock.data,verts):v.co=p
    for f,value in times:
        keyblock.value=value;keyblock.keyframe_insert(data_path='value',frame=f)
    return keyblock
def ridges():
    lens((0,-6,8),(0,0,0),1,16)
    for row in range(3):
        b=Part();step=24
        def point(f,v,height):
            x=132+f*1638;y=548+182*row-284*f
            rise=(.16+.57*sin(pi*f)**.76)*height
            return ((x-960)/120,(540-y)/96+v-rise*.75,rise)
        def strip(v1,v2,a,d,c):
            for j in range(step):
                f=j/step;g=(j+1)/step
                w=lambda t:.125+sin(pi*t)**.55
                b.face([point(f,v1*w(f),a),point(g,v1*w(g),a),point(g,v2*w(g),d),point(f,v2*w(f),d)],c)
        strip(-1.23,-.097,0,1,'b3c3cd' if row else 'e0c8af')
        strip(-.097,.54,1,0,'fff9e7')
        strip(.54,.556,0,0,'b59a83')
        strip(-1.248,-1.23,0,0,'9d7766' if row==0 else '6587a7')
        for j in range(35):
            f=j/35;u=.16+.035*cos(f*pi*6)
            b.rod(point(f,u,.02),point(f+.013,u,.02),.006,'c5b599',3)
        folded=list(b.v);b.v=[(x,y+.75*z,0) for x,y,z in b.v]
        o=b.make('01 | Raised paper stroke %d'%(row+1))
        start=1+row*27.6
        deform(o,'Crease',folded,[(start,0),(start+31,.98),(start+47,.84),(N,.86)])
        S.timeline_markers.new('Stroke %d'%(row+1),frame=round(start))
def orbit():
    def track(t,k=0):
        f=3.87*t-.63
        return V((-.80+2.12*sin(f),1.75-1.75*cos(t*5.05)+.13*k,
                  1.34-1.03*cos(f)+.62*t-.53*(1-t)**6+.056*k))
    b=Part()
    for k in range(4):
        for j in range(176):
            f=j/176
            if k==3 and j%5>=2:continue
            a=track(f,k);d=track(f+1/176,k)
            b.rod(a,d,(.004+.015*sin(f*pi)**2) if k==0 else .0048,['ffcf79*','f19c56*','b5cfea','f8c27a*'][k])
    for j in range(84):
        a=track(rand.random(),0)+V(tuple(rand.uniform(-.21,.21) for i in range(3)))
        b.jewel(*a,rand.uniform(.004,.024),'eeb678*')
    b.make('01 | Foil ribbon and dotted guide')
    for j in range(11):
        b=Part();r=.088 if j==0 else .032/(1+.075*j)
        b.jewel(0,0,0,r,'fff4cc*')
        if not j:
            for axis in [(0,0,.29),(.21,0,0),(.11,0,.105),(.11,0,-.105)]:
                b.rod(-V(axis),V(axis),.0075,'fff0b3*',5)
        o=b.make('02 | Spark %02d'%j)
        for i in range(36):
            t=i/35;u=.95*(1-(1-t)**1.68)-j*.009
            k=smooth(t*7)*smooth((1-t)*5)
            key(o,1+t*(N-1),track(max(0,u)),(0,t*2.65,0),(k,)*3)
    lens((0,-10,.08),(0,0,.08),1,mm=31)
    lens((.68,-9.4,.18),(-.24,.6,.22),N,mm=31)
def harbor():
    for j,(depth,tint,step) in enumerate([(22,'9daebb',.70),(7.8,'9bafc2',.45),(0,'8a9dae',.32)]):
        b=Part()
        for k in range(-51,52):
            x=k*step;w=step*rand.uniform(.54,1.02);d=rand.uniform(.45,.97);y=depth+rand.random()*.62
            h=rand.uniform(.29,1.32)*(1 if j==2 else (1.7 if j==1 else 2.84))
            if k in (-17,7,21):h*=1.64
            b.box(x,y,h/2,w,d,h,tint)
            if rand.random()<.46:b.box(x,y,h+.085,w*.47,d*.63,.175,'899fae')
            if h>1.27:
                b.rod((x,y,h),(x,y,h+.44),.012,'787c88')
                b.jewel(x,y,h+.44,.037,'dc7862')
            for a in range(int(h/.22)):
                if rand.random()>.34:b.box(x,y-d*.505,.16+a*.21,w*.60,.017,.035,'f9dfb5' if k%5==0 else 'bfccd2')
        b.box(0,depth,0,34,1.6,.134,'6c869e')
        b.make('03 | Waterfront · depth %d'%j)
    lens((-1.64,-15,1.81),(-1.64,0,3.14),1,mm=33)
    lens((1.5,-15,1.81),(1.5,0,3.14),N,mm=33)
def unfold():
    # A triangulated paper bird opens out at its ridges, from wing tips down to the spine.
    b=Part()
    pairs=[]
    def facet(points,color):
        pairs.extend(points);b.face([p[0] for p in points],color)
    def pt(p,xy):return (p,(*xy,0))
    a=pt((-.89,0,.22),(-1.67,0));b1=pt((.93,0,.28),(1.65,0))
    base=pt((0,0,.02),(0,0));top=pt((.016,0,.67),(0,.12))
    gray='91a1ab';tea='d4a475';white='fff1d7'
    for sign in [-1,1]:
        tip=pt((.45,sign*1.32,2.21),(.42,sign*2.49))
        elbow=pt((-.45,sign*.74,1.04),(-.91,sign*1.27))
        tail=pt((1.96,sign*.04,1.24),(2.93,sign*.16))
        chin=pt((-1.61,0,1.69),(-2.56,0))
        end=pt((-2.18,0,1.47),(-3.12,0))
        neck=pt((-1.32,sign*.055,1.47),(-2.33,sign*.16))
        belly=pt((-.15,sign*.44,.19),(-.26,sign*.46))
        facet([top,b1,tip],'ebbd84' if sign<0 else 'd9a975')
        facet([top,tip,elbow],'f2d4a6' if sign<0 else 'f7e3b8')
        facet([top,elbow,belly],'c09470')
        facet([a,belly,elbow],white)
        facet([a,base,belly],'d7b691')
        facet([b1,top,belly],'ecc098')
        facet([b1,base,belly],white)
        facet([b1,top,tail],'ffefc2')
        facet([belly,b1,tail],tea)
        facet([a,chin,neck],'eead77')
        facet([a,neck,belly],white)
        facet([chin,end,neck],'c66a46')
    # Narrow printed seams along the major folds, deformed with the paper.
    for j in range(0,len(pairs),3):
        v=pairs[j:j+3]
        for k in range(3):
            p,q,r=v[k],v[(k+1)%3],v[(k+2)%3]
            def offset(point,s):
                return tuple(V(point[l]).lerp(V(r[l]),s)+V((0,-.002,.002)) for l in range(2))
            facet([offset(p,0),offset(q,0),offset(q,.008),offset(p,.008)],gray)
    o=b.make('01 | Crane · scored ivory stock')
    spread=[]
    for p,q in pairs:
        x,y,z=p;spread.append((x*1.22,y*1.76,z*.65))
    deform(o,'Lower wings',spread,[(1,0),(38,.13),(77,1),(123,0)])
    deform(o,'Return to paper',[q for p,q in pairs],[(77,0),(123,1),(N,1)])
    key(o,1,(1.04,0,0),(0,0,-.36));key(o,85,(.23,0,0),(0,0,-.12));key(o,133,(0,0,0),(0,0,.17))
    lens((.91,-13,5.6),(0,0,.81),1,10.9)
    lens((.59,-10.7,8.21),(0,0,.31),94,12.8)
    lens((.14,-7.1,11.67),(0,0,.08),174,16.08)
    S.timeline_markers.new('Pencil joins the crease',frame=113)
