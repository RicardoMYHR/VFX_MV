"""A continuous mercury meniscus, displaced by radial waves from the leading fist."""
from studio import *
def mercury():
    o=group(4,last=5,xyz=(4.25,.17,0))
    chrome=mat('液态金属 · 冰蓝铬','8AB7DB',.965,.135,coat=.21)
    nickel=mat('水银 · 薄膜','C5E3FF',.98,.09,coat=.1)
    # Polar surface with a continuous rolled edge; high tessellation along the profile.
    na=224;nr=112
    theta=np.arange(na,dtype=float)*tau/na
    v=np.linspace(.001,1,nr+1)[:,None]
    r=4.39*np.sin(v*pi*.475)
    X=r*np.cos(theta);Y=r*np.sin(theta)
    x0,y0=-3.06,.09
    dx,dy=X-x0,Y-y0
    radius=np.sqrt(dx*dx+dy*dy+.015)
    phase=np.arctan2(dy,dx)
    def points(f):
        t=f-222.
        amp=ease((t+2)/9)*exp(-max(0,t-10)*.022)
        recoil=ease((t-49)/7)*exp(-max(0,t-56)*.06)
        relax=1.-ease((t-61)/46)
        # Gaussian dimple and its outgoing capillary rim. On the second beat
        # the stretched rim is drawn back towards the impact point.
        wave=radius-.106*t
        dent=-.91*exp(-((t-9)/7)**2)*np.exp(-radius**2/.95)
        front=(.64*np.exp(-wave*wave/.79)-.33*np.exp(-(wave+.98)**2/.65))
        tail=.067*np.sin(5.2*wave+np.sin(phase*3)*.22)*np.exp(-((wave+1.6)/1.8)**2)
        returning=radius-3.6+.122*(t-50)
        inertia=recoil*(.54*np.exp(-returning**2/.40)-.32*np.exp(-(returning+.6)**2/.5))
        droop=np.exp(-((radius-2.5)/2.8)**2)
        ripple=relax*(dent+amp*(front+tail)+inertia)
        z=.56*np.sqrt(1.01-(r/4.39)**2)-.28+.042*X-.067*Y
        z=z+.072*np.sin(3*r-.035*t)+ripple+.065*np.cos(theta*4+.038*t)*v*relax
        z+=.055*np.sin(.67*X+.053*t)*np.cos(1.45*Y-.042*t)
        edge=np.maximum(r/4.39,0)**6
        flow=np.exp(-(radius-2.4)**2/8)
        bulge=relax*edge*(.046*np.cos(5*theta+.037*t)+.16*amp*flow*np.cos(9*theta-.018*t)+.14*recoil*droop*np.sin(14*theta+.06*t))
        x=X*(1+bulge)+.054*ripple*dx;y=Y*(1+bulge)+.04*ripple*dy
        surface=np.stack([x,y,z],axis=-1).reshape((-1,3))
        return np.asarray(surface,dtype=np.float32)
    faces=[];indices=[]
    for i in range(nr):
        for j in range(na):
            a=i*na+j;b=i*na+(j+1)%na
            faces.append((a,a+na,b+na,b));indices.append(int(i>=nr-6))
    faces.append(tuple(range(na)));indices.append(0)
    m=mesh('液面 · 形态键波前',points(222),faces,[chrome,nickel],indices,True)
    m.shape_key_add(name='静态基面')
    # Short overlapping spline keys allow the impulse to be retimed in Blender.
    marks=list(range(222,254,3))+[256,260,264,268,271,274,277,280,284,288,292,296,301,307,315,323,331]
    for j,f in enumerate(marks[1:],start=1):
        k=m.shape_key_add(name=('冲击 ' if f<272 else '回弹 ')+str(f))
        k.data.foreach_set('co',points(f).ravel())
        key(k,'value',marks[j-1],0.);key(k,'value',f,1.)
        if j+1<len(marks):key(k,'value',marks[j+1],0.)
    mod=m.modifiers.new('弯月面厚度','SOLIDIFY');mod.thickness=.135;mod.offset=-1
    bevel(m,.046,3)
    # Follow the uncovered upper edge of the leading fist through the close cut.
    seq(o,'location',[(222,(3.95,.29,0)),(231,(3.48,.47,0)),(245,(3.93,.56,0)),(271,(3.94,.53,0)),(278,(3.88,.61,0)),(308,(3.36,.82,0)),(331,(3.35,.82,0))])
    seq(o,'scale',[(222,(.93,.96,1)),(231,(.88,.94,1)),(245,(1.045,1.03,1)),(271,(.97,.95,1)),(278,(1.03,1.02,1)),(292,(.977,.965,1)),(314,(.988,.987,1)),(331,(.989,.99,1))])
    seq(o,'rotation_euler',[(222,(.05,-.19,.02)),(233,(-.053,-.114,.01)),(270,(.12,.07,-.08)),(282,(.016,.012,-.065)),(315,(-.11,-.11,.03)),(331,(-.117,-.12,.095))])
    # A continuous filament is stretched by the passing pressure front, never broken up.
    strand=wire('表面张力 · 外唇',4.49,-.35,.051,nickel,n=288)
    seq(strand,'scale',[(222,(1.,1.,1.)),(230,(.96,.97,1.)),(249,(1.05,1.025,1.)),(271,(1.,1.,1.)),(277,(1.08,1.,1.)),(292,(1.015,1.025,1.)),(331,(.984,.984,1.))])
