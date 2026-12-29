"""Build an editable saxophone and a kinetic city in Blender.
Coordinates on the long tube use s (distance from neck), x (street width), h (height).
The mesh exported for WebGL comes from the triangulated Blender data blocks.
"""
import bpy, math, random, struct, json
from mathutils import Vector as V
from pathlib import Path
from math import sin,cos,pi,sqrt
from collections import defaultdict
base=Path(__file__).resolve().parent
cache=base/'.cache'
cache.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.resolution_x=1920
scene.render.resolution_y=1080
scene.render.fps=60
bpy.context.preferences.filepaths.file_preview_type='NONE'
scene.frame_end=1157
scene.view_settings.view_transform='Standard'
scene.world=bpy.data.worlds.new("Velvet")
scene.world.color=(.008,.01,.04)
rng=random.Random(408)
tau=2*pi
P=V((-2.38,0,3.23))
U=V((0,-1,0));D=V((.5,0,-sqrt(.75)));N=V((-sqrt(.75),0,-.5))
X=V((1,0,0));Z=V((0,0,1))
def street(s,x=0,h=0):return P+D*s+N*x+U*h
def cross(n):
    n=V(n).normalized()
    a=(Z if abs(n.z)<.93 else X).cross(n).normalized()
    return a,n.cross(a)
def material(i,hex):
    m=bpy.data.materials.new('%02d · '%i+names[i])
    c=tuple((int(hex[j:j+2],16)/255)**2.2 for j in (0,2,4))
    m.diffuse_color=(*c,1)
    return m
names=['Champagne','Copper','Graphite','Gold leaf','Porcelain','Neon vermilion','Ice filament','Blue enamel','Night facade','Warm windows','Cool windows','Paprika','Blue roof','Ink droplet','Ivory','Deep brass']
mats=[material(i,h) for i,h in enumerate('ffba53 d44719 101429 ffe5a6 91eaff ff551a 38eaff 174a70 242344 ffbe6e 8cedff ae2521 1c69be e32534 fff0c9 722626'.split())]
groups=defaultdict(lambda:[[],[],[],[]])
def group(name,kind=0,idx=0):
    global vs,fs,ms,ss
    vs,fs,ms,ss=groups[(name,kind,idx)]
def ring(p,u,v,r,n):return [p+r*(cos(tau*i/n)*u+sin(tau*i/n)*v) for i in range(n)]
def patch(rows,m,smooth=True,closed=True,cap=False):
    o=len(vs);n=len(rows[0])
    for row in rows: vs.extend(row)
    for j in range(len(rows)-1):
        for i in range(n-int(not closed)):
            a=o+n*j+i;b=o+n*j+(i+1)%n
            fs.append((a,b,b+n,a+n));ms.append(m if type(m)==int else m[j]);ss.append(smooth)
    if cap:
        fs.extend([tuple(reversed(range(o,o+n))),tuple(range(len(vs)-n,len(vs)))])
        ms.extend([m,m]);ss.extend([False,False])
def cyl(a,b,r,m,n=16,r2=None):
    a,b=V(a),V(b);u,v=cross(b-a)
    patch([ring(a,u,v,r,n),ring(b,u,v,r if r2==None else r2,n)],m,True,True,True)
def bead(p,r,m,n=12):
    patch([ring(p+U*r*sin(a*pi/8),X,Z,r*cos(a*pi/8),n) for a in range(-4,5)],m)
def hoop(p,axis,r,w,m,n=40,detail=7):
    a,b=cross(axis);axis=axis.normalized()
    patch([ring(p+axis*(w*sin(tau*j/detail)),a,b,r+w*cos(tau*j/detail),n) for j in range(detail+1)],m)
def tube(path,m,n=28,cap=False):
    rows=[];last=U
    for i,(p,r) in enumerate(path):
        d=(path[min(i+1,len(path)-1)][0]-path[max(0,i-1)][0]).normalized()
        y=d.cross(last).normalized();last=y.cross(d).normalized()
        rows.append(ring(p,last,y,r,n))
    patch(rows,m,True,True,cap)
def bez(a,b,c,d,n):
    return [a*(1-t)**3+b*3*t*(1-t)**2+c*3*t*t*(1-t)+d*t**3 for t in [i/n for i in range(n+1)]]
def box(p,dx,dy,dz,m):
    o=len(vs)
    vs.extend(p+(dx*(1 if i&1 else -1)+dy*(1 if i&2 else -1)+dz*(1 if i&4 else -1))*.5 for i in range(8))
    for f in [(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]:
        fs.append(tuple(o+i for i in f));ms.append(m);ss.append(False)
group('01 • Tenor / tapered bore')
end=street(7.84)
tube([(street(s),.243+.060*s) for s in [0,1,3,4,6,7.84]],0,64)
for i in [0,.1,.135,.26,.32,2.49,2.54,4.96,5.01,7.45,7.6,7.78]:
    hoop(street(i),D,.247+.06*i,.035 if i in [.1,.26,7.6] else .015,3 if i!=.26 else 2)
group('02 • Crook & ebony mouthpiece')
a=V((-5.67,0,4.47));d=V((.96,0,.29)).normalized()
curve=bez(a,a+d*1.77,P-D*1.71,P,42)
tube([(p,.128+.11*(i/42)**1.34) for i,p in enumerate(curve)],0,36)
for j in [2,3,7,36,37,40]:hoop(curve[j],curve[j+1]-curve[j],.13+.11*(j/42)**1.34,.016,3)
tube([(a+d*k,r) for k,r in [(-1.48,.067),(-1.28,.102),(-.77,.18),(-.37,.177),(-.34,.21),(-.06,.21),(.04,.177)]],2,28,True)
for i in [-.69,-.55,-.48,-.36,-.14]:hoop(a+d*i,d,.187,.018,3,24)
cyl(a-d*1.45-Z*.059,a-d*.42-Z*.18,.022,3)
tube([(p+Z*.24+U*.14,.024)for p in curve[7:34]],3,10)
for i in [9,32]:cyl(curve[i],curve[i]+Z*.25+U*.15,.035,3)
group('03 • Low bow')
r=1.67
def bend(t):return end+r*(D*sin(t)-N*(1-cos(t)))
arc=2.34
tube([(bend(arc*i/48),.713+.103*i/48)for i in range(49)],1,56)
for delta,m in [(0,3),(.17,0),(-.17,0)]:
    tube([(bend(arc*i/48)+U*.777+N*delta,.023) for i in range(49)],m,10)
for i in [0,.08,1.78,2.08,2.16,2.31]:
    hoop(bend(i),D*cos(i)-N*sin(i),.72+.103*i/arc,.042,3)
group('04 • Flared bell / rolled lip')
foot=bend(arc)
bellAxis=V((.279,-.466,.84)).normalized()
def bell(s):return foot+bellAxis*s
def rad(s):return .817+.066*s+1.38*(s/4.68)**4.4
sweep=[(bell(s),rad(s)) for s in [i*4.68/50 for i in range(51)]]
tube(sweep,0,88)
tube([(p,r-.089) for p,r in sweep[::-1]],15,88)
cyl(bell(2.64),bell(2.68),rad(2.68)-.079,2,78)
for h,w,m in [(0,.047,3),(.1,.024,2),(.19,.035,3),(.97,.038,3),(2.9,.021,1),(3.04,.02,3),(4.38,.024,3),(4.55,.032,1),(4.68,.09,3)]:
    hoop(bell(h),bellAxis,rad(h),w,m,88,10)
for h in [2.9,3.72,4.12,4.52]:
    hoop(bell(h),bellAxis,rad(h)-.086,.016,1,64)
ax,ay=cross(bellAxis)
for j in range(28):
    angle=j*tau/28
    def engrave(s,phi):return bell(s)+(ax*cos(phi)+ay*sin(phi))*(rad(s)+.007)
    pts=[(engrave(3.2,angle),.008),(engrave(3.52,angle-.065),.012),(engrave(3.94,angle),.019),(engrave(4.06,angle+.047),.01),(engrave(4.34,angle),.007)]
    tube(pts,3,6)
group('05 • Guards, rods and pivots')
for x,h,lo,hi,r0 in [(-.46,.52,.42,6.98,.044),(.53,.43,1.24,7.38,.048),(-.61,.47,2.21,7.35,.032),(.68,.39,3.5,7.74,.026)]:
    f=lambda s:street(s,x,h+s*.044)
    cyl(f(lo),f(hi),r0,3)
    for s in [lo,hi,(lo+hi)*.5]:
        cyl(street(s),f(s),.049,0);bead(f(s),.093,3)
    for j in range(9):hoop(f(lo+(hi-lo)*j/9),D,r0,.016,1,12,6)
for i,s in enumerate([.67,1.43,2.17,3.03,3.94,4.84,5.77,6.68]):
    x=.054*(-1)**i
    r0=.249+.018*i
    h=.492+s*.064
    group('06 • Key beds')
    cyl(street(s,x,.18),street(s,x,h),r0*.96,1,28)
    hoop(street(s,x,h),U,r0*.98,.026,3,28)
    group('Keys / %02d'%(i+1),1,i)
    p=street(s,x,h+.094)
    cyl(p,p+U*.081,r0,2,36)
    cyl(p+U*.082,p+U*.125,r0*.95,0,32)
    hoop(p+U*.116,U,r0*.922,.032,3,36)
    cyl(p+U*.118,p+U*.137,r0*.775,7,32)
    cyl(p+U*.131,p+U*.155,r0*.652,4,40)
    hoop(p+U*.15,U,r0*.626,.014,6,36)
    side=1 if i%2 else -1
    cyl(p,street(s,.54*side,h+.088),.047,3)
    little=street(s+.233,.56*side,h+.17)
    cyl(street(s,.54*side,h+.088),little,.045,0)
    cyl(little,little+U*.055,.105,3,24);bead(little+U*.04,.071,4)
group('07 • Bell brace and low keys')
for i in range(3):
    p=bell(.4+.65*i)+U*(1.17+.12*i)
    cyl(p-U*.14,p,.24,1,32);hoop(p,U,.24,.038,3);cyl(p,p+U*.015,.179,7,28)
    q=p-X*.61+U*.018;cyl(p,q,.052,3);bead(q,.086,3)
    if i:cyl(prev,q,.058,3)
    prev=q
cyl(street(5.58,-.32),bell(2.18),.101,0)
cyl(street(5.81,-.32),bell(2.04),.056,3)
for i in range(2):
    tube([(bend(j*.04)+(1.05+i*.13)*U,.033) for j in range(49)],3,8)
for j in [0,.6,1.24,1.86]:
    cyl(bend(j),bend(j)+U*1.19,.041,3)
    bead(bend(j)+U*1.19,.07,3)

# The uprights, streets and bridge girders are built in the instrument's local frame.
def block(s,x,h,w,l,z,m):box(street(s,x,h),N*w,D*l,U*z,m)
for side in [-1,1]:
    neon=5 if side<0 else 6
    facade=9 if side<0 else 10
    roof=11 if side<0 else 12
    group('Boulevard '+str(side),2,side)
    block(3,side*1.57,.076,2.36,19,.16,2)
    for j in range(5):
        x=side*(.7+.052*j)
        block(3.1,x,.42+j*.030,.024,18.8,.022,[0,3,2,neon,2][j])
    for j in range(96):
        block(-6+j*.19,side*.88,.61,.135,.028,.026,neon if j%3==0 else 3)
    for row in range(3):
        s=-6.3+rng.random()*.7
        while s<13:
            w=rng.uniform(.28,.76)*(1+row*.33);l=rng.uniform(.29,.92)*(1+row*.36)
            x=side*(1.01+row*1.18+w*.5+rng.random()*.26)
            z=rng.uniform(1.1,3.9)+row*1.42
            if rng.random()<.12:z*=1.52
            m=facade if rng.random()<.86 else 8
            block(s,x,z*.5,w,l,z,m)
            block(s,x,z-.095,w+.04,l+.035,.081,roof)
            block(s,x,z+.01,w+.025,l+.02,.018,neon)
            if rng.random()>.18:
                h=z
                for k in range(rng.randint(1,4)):
                    k1=.8-.146*k;dz=rng.uniform(.075,.25)
                    block(s,x,h+dz*.5,k1*w,k1*l,dz,8 if k%2==0 else roof)
                    block(s,x,h+dz,k1*w,k1*l,.01,3)
                    h+=dz
                height=rng.uniform(.09,.65)
                cyl(street(s,x,h),street(s,x,h+height),.009,3,5,.003)
                if rng.random()<.5:bead(street(s,x,h+height),.022,neon,6)
            for k in [-1,1]:
                block(s+k*l*.457,x-side*w*.51,z*.5,.021,.026,z,2)
            if rng.random()<.44:
                block(s,x-side*w*.51,z*.73,.028,.077,z*.32,neon)
            s+=l+.053+rng.random()*.12
    for s in [-1.4,1.02,3.56,5.48,8.37]:
        for xoff in [0,.055]:
            x=(.958+xoff)*side
            block(s,x,2.24,.047,.06,3.8,3 if xoff else 2)
            block(s,x,2.03,.109,.092,.083,neon)
group('Railway • suspended spans',2,0)
for s,z in [(-1.5,3.4),(1.88,3.42),(4.53,3.68),(7.58,4.32),(9.04,3.2)]:
    block(s,0,z,4,.32,.155,8)
    for ds in [-.16,.16]:
        for v in [0,.114,.284]:block(s+ds,0,z+v,4,.022,.027,3 if v else 5)
    for j in range(26):block(s,-2+j*.158,z+.146,.017,.31,.31,2)
    block(s,0,z-.084,4,.068,.012,6)
    for i in [-1,1]:
        tube([(street(s-.041,i*(1.64-.18*j),z-.095-.028*(j-6)**2),.015)for j in range(7)],0,8)
group('Freeze • suspended ink',3,0)
for j in range(215):
    s=rng.uniform(.27,8.4);x=rng.uniform(-1.07,1.07);h=rng.uniform(1.1,3.38)
    r=rng.uniform(.009,.045) if j%8 else .075
    if abs(x)<.57 and 1.42<h<2.63:x+=.66 if x>0 else -.66
    bead(street(s,x,h),r,[3,13,4,6,7,5][j%6],8)
# A brass filigree skyline folds onto the side of the bore at the reveal.
group('08 • Skyline relief on lacquer',4,0)
for sign in (-1,1):
    neon=6 if sign>0 else 5
    s=.65
    while s<7.28:
        w=rng.uniform(.102,.277)
        x0=.195+.06*s
        h=(.124+.32*rng.random()+.36*(1+sin(5*s))*.5)*(.62 if sign>0 else 1.3)
        if 3.75<s<4.02 or 2.34<s<2.54:h*=1.46
        off=rng.uniform(.12,.24)
        def detail(distance,z,width,height,depth,mat):
            block(s,sign*(x0+distance),z,height,width,depth,mat)
        detail(h*.5,-off,w,h,.181,8)
        detail(h*.5,-off+.092,w*.81,h-.01,.01,2)
        for k in range(1,int(h/.059)):
            if rng.random()>.29: detail(k*.059,-off+.112,w*rng.uniform(.23,.68),.018,.012,neon if rng.random()<.67 else 3)
        detail(h,-off,w+.011,.032,.207,3)
        if rng.random()>.31:
            detail(h+.067,-off,w*.65,.128,.154,7 if sign>0 else 11)
            detail(h+.132,-off,w*.56,.017,.16,3)
            cyl(street(s,sign*(x0+h),-off),street(s,sign*(x0+h+.27),-off),.014,3,7,.003)
        s+=w+.017
# Emit a small, renderer-independent triangle stream with split normals and part IDs.
import numpy as np
objects=[]
with open(cache/'mesh.bin','wb')as out:
    for (name,kind,idx),(v,f,m,shade) in groups.items():
        me=bpy.data.meshes.new(name)
        me.from_pydata(v,[],f)
        ob=bpy.data.objects.new(name,me)
        scene.collection.objects.link(ob)
        for mt in mats:me.materials.append(mt)
        me.polygons.foreach_set('material_index',np.array(m,dtype=np.int32))
        me.polygons.foreach_set('use_smooth',np.array(shade,dtype=np.bool_))
        me.update()
        if kind in [2,3]:ob.hide_set(True);ob.hide_render=True
        ob['motion']=kind;ob['order']=idx
        me.calc_loop_triangles()
        n=len(me.loop_triangles);vi=np.empty((n,3),np.int32);pii=np.empty(n,np.int32)
        me.loop_triangles.foreach_get('vertices',vi.ravel())
        me.loop_triangles.foreach_get('polygon_index',pii)
        normal=np.empty((len(me.vertices),3),np.float32);me.vertices.foreach_get('normal',normal.ravel())
        flat=np.empty((len(me.polygons),3),np.float32);me.polygons.foreach_get('normal',flat.ravel())
        a=np.empty((n,3,9),np.float32)
        a[:,:,:3]=np.asarray(v,dtype=np.float32)[vi]
        a[:,:,3:6]=np.where(np.array(shade)[pii,None,None],normal[vi],flat[pii,None,:])
        a[:,:,6]=np.array(m)[pii,None];a[:,:,7]=kind;a[:,:,8]=idx
        objects.append([name,out.tell()//36,n*3])
        out.write(a.tobytes())
print('Triangles',sum(x[2] for x in objects)//3)
# Blender camera transforms are sampled at 60 fps. The keyframe path in the .blend
# doubles as a shot viewer for the mesh. City growth and lighting are live in WebGL.
def sat(t):return min(1,max(t,0))
def smooth(t):t=sat(t);return t*t*(3-2*t)
def mix(x,y,k):return x+(y-x)*k
def orbit(c,k):
    d=V((sin(k)*.72,-cos(k),.18*sin(k*1.6))).normalized()
    return c+d
def shot(t):
    if t<5.212:
        a=t*.65
        return street(-2.3+a, .58*sin(a),1.62+a*.12),street(3.82+a,.05,2.24),U,-.18+.09*sin(a*3),77
    if t<7.287:
        v=(t-5.212)/2.075;s=-3.67+7.82*v
        return street(s,.43*sin(v*6.8-1),1.6+.91*(1-v)**3+.21*sin(v*5.8)),street(s+2.36,.33*sin(v*6.8+1),1.73+.25*sin(4*v)),U,.39*sin(6.54*v-.85),83-11*v
    if t<8.903:
        v=(t-7.287)/1.616;s=1.25+4.82*v
        return street(s,-.68+.19*sin(v*4),1.31+.64*v),street(s+.88,.42,1.064+.55*v),U,-.24-.45*v,77
    if t<10.749:
        v=(t-8.903)/1.846;s=8.63-5.6*v
        return street(s,.47*cos(v*7.35),2.59-1.08*sin(pi*v)),street(s-1.69,-.35*cos(6*v),1.28+.72*v*v),U,.36*cos(8*v)+1.08*v,86
    if t<12.595:
        v=(t-10.749)/1.846;s=.23+4.11*v
        return street(s,.38*sin(6.1*v-.5),1.78+.62*sin(3.34*v)),street(s+1.77,-.08,1.68+.58*v),U,1.42*(1-smooth(v))-.25,72-16*v
    if t<13.518:
        v=t-12.595
        return street(3.3+v,-.47,2.21),street(6.1,.3,1.9),U,-.16,73
    if t<16.287:
        v=sat((t-13.518)/1.38)
        j=smooth(v);rot=(1-j)*.14+sin(t*3.56)*.088
        dest=V((.38,0,-.06))
        target=street(4.05).lerp(dest,j)
        dist=2.56+21.64*(1-(1-v)**2.17)+.67*sin((t-14.9)*3.2)
        cam=target+V((sin(rot),-cos(rot),.076*(1-j)+.034))*dist
        return cam,target,Z,1.08*(1-j)+.10*sin((t-14.6)*2.7),50.5-3*j
    if t<17.21:
        v=(t-16.287)/.923
        return street(5.44+v*.41,-.56,2.93-.66*v),street(5.76,0,.93),-D,-.11+.28*v,55
    v=sat((t-17.21)/1.01)
    p=bell(4.45)
    return p+bellAxis*(10-8.22*smooth(v))+X*(1-v)*1.9,p,Z,-.25+.58*v,58
cam=bpy.data.cameras.new('The last downbeat');obj=bpy.data.objects.new('Camera • 60 fps',cam)
scene.collection.objects.link(obj);scene.camera=obj;obj.rotation_mode='QUATERNION'
cam.sensor_width=36;cam.clip_start=.025;cam.clip_end=180
frames=[];prev=None
from mathutils import Quaternion,Matrix
for i in range(1157):
    eye,at,up,roll,ang=shot(i/60)
    f=(at-eye).normalized()
    right=Quaternion(f,roll)@f.cross(up).normalized();up=right.cross(f).normalized()
    q=Matrix((right,up,-f)).transposed().to_quaternion()
    if prev and q.dot(prev)<0:q.negate()
    prev=q.copy()
    obj.rotation_quaternion=q;obj.location=eye
    cam.lens=18/math.tan(math.radians(ang*.5))
    for channel in ['location','rotation_quaternion']:obj.keyframe_insert(data_path=channel,frame=i+1)
    cam.keyframe_insert(data_path='lens',frame=i+1)
    frames.append([*eye,*right,*up,*f,cam.lens/18])
(cache/'rig.json').write_text(json.dumps(dict(frames=frames,objects=objects),separators=(',',':')))
for name,t in [('Curtain',0),('Fly',5.212),('Keys',7.287),('Invert',8.903),('Freeze',10.749),('Duo',12.595),('Pull out',13.518),('Reveal',14.89),('Button',16.287),('Bell',17.21)]:
    scene.timeline_markers.new(name,frame=1+round(t*60))
scene.frame_set(922)
bpy.ops.wm.save_as_mainfile(filepath=str(base/'城市萨克斯.blend'),compress=True)
