"""Iridescent ground edge with a still, black viewing table."""
from studio import *
from lens import cut
def dichroic(name,offset,power):
    # Project the actual polished facets onto the spectral strip. A animated incidence
    # parameter brings the six hues out on the chamfer, never on the table.
    m=mat(name,'406582',.76,.135,coat=.21)
    n=m.node_tree.nodes;link=m.node_tree.links.new
    bsdf=n['Principled BSDF'];bsdf.location=(550,270);n['Material Output'].location=(840,270)
    def make(type,x,y,title):
        cur=n.new('ShaderNode'+type);cur.location=(x,y);cur.label=title;return cur
    geometry=make('NewGeometry',-930,150,'棱面法线')
    dot=make('VectorMath',-740,140,'入射角');dot.operation='DOT_PRODUCT'
    dot.inputs[1].default_value=(-.76,.49,.03)
    link(geometry.outputs['Normal'],dot.inputs[0])
    phase=make('Math',-515,152,'光程');phase.operation='MULTIPLY_ADD'
    link(dot.outputs['Value'],phase.inputs[0])
    phase.inputs[1].default_value=.74
    seq(phase.inputs[2],'default_value',[(332,.18+offset),(353,.51+offset),(371,.599+offset)])
    fract=make('Math',-300,155,'循环');fract.operation='FRACT'
    link(phase.outputs[0],fract.inputs[0])
    shader=make('ValToRGB',-102,178,'六色 · 镀膜')
    ramp=shader.color_ramp;ramp.interpolation='EASE'
    stops=['FC104B','FF6308','FFE156','13F6CF','167CFF','7824F9','FC104B']
    for i,c in enumerate(stops):
        if i==0:e=ramp.elements[0]
        elif i==6:e=ramp.elements[-1]
        else:e=ramp.elements.new(i/6)
        e.color=rgb(c)
    link(fract.outputs[0],shader.inputs[0])
    shade=make('MixRGB',240,190,'分色')
    shade.inputs[1].default_value=rgb('67859E')
    seq(shade.inputs[0],'default_value',[(332,0.),(338,.12),(361,1.),(371,1.)])
    link(shader.outputs[0],shade.inputs[2])
    link(shade.outputs[0],bsdf.inputs['Base Color']);link(shade.outputs[0],bsdf.inputs['Emission Color'])
    seq(bsdf.inputs['Emission Strength'],'default_value',[(332,.07),(346,.28*power),(358,1.3*power),(371,power)])
    return m
def prism():
    o=group(6,xyz=(-4.23,-.27,0))
    velvet=mat('无光炭黑 · 黑色主面','070A15',.16,.45,ior=1.20,coat=.03)
    ink=mat('黑曜镶口','101431',.8,.15,coat=.18)
    light=dichroic('分光 · 外倾面',.0,1.02)
    soft=dichroic('分光 · 折返',.098,.52)
    neon=dichroic('分光 · 第二次折返',-.123,1.55)
    profile=[(3.58,.42,0),(3.75,.403,.5),(4.07,.28,0),(4.32,.05,.5),(4.53,-.14,0),(4.52,-.27,0),(4.28,-.45,.5),(3.2,-.69,0)]
    def material(k,i,j):
        return ([1,1],[3,2],[2,3],[4,3],[1,1],[3,2],[1,1])[k][j]
    gem=cut('光谱 · 黑棱镜',profile,32,[velvet,ink,light,soft,neon],material,.03)
    bevel(gem,.011,2)
    wire('内嵌光纤',3.67,.42,.016,light)
    wire('磨边反光',4.55,-.21,.025,neon)
    # Slightly detached three pieces of silvered rim, concentric with the original type rings.
    for j,(a,b) in enumerate([(.12,1.04),(1.76,2.12),(4.15,1.82)]):
        arc=wire('外圈镀层 '+str(j+1),4.72,-.34,.026,soft,a,b,92)
        seq(arc,'rotation_euler',[(332,(0,0,.35)),(371,(0,0,-.08))])
    seq(o,'scale',[(332,(.86,)*3),(347,(.96,)*3),(361,(1.015,)*3),(371,(1.,)*3)])
    seq(o,'rotation_euler',[(332,(-.117,-.12,.095)),(347,(-.22,.24,.022)),(365,(-.025,.057,-.20)),(371,(0.,.008,-.219))])
