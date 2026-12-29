"""Brilliant, pressed acrylic, and the black dispersive prism."""
from studio import *
def cut(name,tiers,count,palette,face_fn,twist=.0):
    # Staggered rings of vertices. Each tier has radius, elevation, and angular offset.
    verts=[];faces=[];ids=[]
    for r,z,offset in tiers:
        for i in range(count):
            a=tau*(i+offset)/count+twist
            verts.append((r*cos(a),r*sin(a),z))
    for k in range(len(tiers)-1):
        for i in range(count):
            a=count*k+i;b=count*k+(i+1)%count;c=b+count;d=a+count
            if tiers[k][2]<tiers[k+1][2]:parts=[(a,d,b),(b,d,c)]
            elif tiers[k][2]>tiers[k+1][2]:parts=[(a,c,b),(a,d,c)]
            else:parts=[(a,d,c,b)]
            for j,part in enumerate(parts):
                faces.append(part);ids.append(face_fn(k,i,j))
    last=count*(len(tiers)-1)
    faces.extend([tuple(range(count)),tuple(reversed(range(last,last+count)))])
    ids.extend([0,0])
    return mesh(name,verts,faces,palette,ids)
def jewel():
    o=group(2)
    table=mat('深海蓝 · 台面','111B39',.61,.154,coat=.23)
    blue=mat('夜蓝尖晶石','223C65',.72,.11,.09,coat=.23)
    violet=mat('烟紫 · 腰棱','403762',.78,.14,coat=.37)
    midnight=mat('深蓝 · 星面','132743',.66,.14,.17,1.78,.3)
    cutout=mat('月光 · 主刻面','65C2FB',.84,.14,coat=.12)
    def index(k,i,j):
        if k==2 and i==5 and not j:return 4
        if k==3:return 3
        return [1,3,2,3,1,3,1,3,3,2,1][(k*4+i*2+j)%11]
    gem=cut('夜之冠 · 双层星面',[(2.33,1.1,0),(3.38,.88,.5),(4.1,.43,0),(4.74,-.12,.5),(4.74,-.30,.5),(3.32,-.98,0),(.14,-2.05,.5)],18,[table,blue,violet,midnight,cutout],index,.16)
    bevel(gem,.014,2)
    ring('腰线 · 白金',4.758,4.67,-.115,.065,steel,.008,72)
    trim(4.89)
    seq(o,'rotation_euler',[(110,(-.18,-.21,-.31)),(134,(-.06,-.06,-.012)),(166,(.057,.07,.17))])
    seq(o,'scale',[(110,(.987,)*3),(166,(1.,)*3)])
    # The one accent is attached to the facet; it never travels across the face.
    socket=cutout.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    seq(socket,'default_value',[(110,0.),(121,.04),(134,1.65),(148,.06),(165,.0)])
def acrylic():
    o=group(3)
    body=mat('注塑透明亚克力','D4EEFF',.025,.073,.92,1.49,.25)
    lip=mat('月白塑料 · 包边','ECF8FF',.08,.16,.45,1.48,.24,.1)
    edge=mat('模具分型线','D7F3FF',.49,.15,coat=.22)
    frost=mat('雾面内衬','D4E8F8',.155,.28,.17,1.46,.41,.7)
    shell=lathe('透明件 · 模压外壳',[(.01,.39),(2.78,.39),(3.63,.40),(3.75,.51),(3.81,.56),(4.13,.56),(4.22,.51),(4.47,.38),(4.58,.205),(4.61,.1),(4.61,-.16),(4.55,-.28),(4.40,-.31),(4.35,-.21),(4.33,.064),(4.08,.19),(3.88,.20),(3.72,.13),(.01,.12)],[body,lip],[0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0])
    ring('透光底座',4.42,.004,-.36,.34,frost,.12)
    wire('接缝 · 上',4.624,-.08,.035,edge)
    wire('接缝 · 下',4.57,-.178,.024,lip)
    wire('模具细槽',3.48,.4,.029,lip)
    wire('内缘 · 钻切面',3.21,.4,.051,body)
    cut('折射棱圈',[(3.60,.32,0),(3.9,.53,.5),(4.29,.42,0),(4.41,.18,.5),(4.42,-.34,.5)],36,[body,edge,lip],lambda k,i,j: [1,2,0,0,1,0,2,1,2,0,0][(k*3+i+j)%11],.018)
    # Regular, moulded grip and three ejector marks turn the cut jewel into an inexpensive lid.
    for i in range(3):
        a=tau*i/3+.4
        m=ring('脱模印 %d'%(i+1),.146,.103,.443,.043,lip,.012,40)
        m.location=(2.96*cos(a),2.96*sin(a),0)
    for i in range(24):
        angle=tau*i/24
        wire('压纹 %02d'%i,4.48,.378,.027,lip,angle,.14,10)
    for i in range(4):
        a=tau*i/4+.67
        tab=lathe('卡扣 %d'%i,[(4.49,.14),(4.81,.08),(4.78,-.28),(4.51,-.27)],[lip],n=14,start=a,sweep=.18,smooth=False)
        bevel(tab,.04,3)
    seq(o,'rotation_euler',[(167,(.055,.07,.17)),(197,(-.22,-.31,.34)),(221,(-.33,-.34,.39))])
    seq(o,'location',[(167,(4.76,.36,0)),(221,(4.32,.32,.14))])
