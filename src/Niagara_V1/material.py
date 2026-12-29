"""Create a single new InkFlow material, then verify native UE graph pins. See README."""
import os
from pathlib import Path
import json,sys
from capture import c

folder='/Game/VFX_MV'
name='M_InkFlow_V1'
mat={'refPath':f'{folder}/{name}.{name}'}
raw=Path(__file__).resolve().parent/'raw'
raw.mkdir(exist_ok=True)
state=raw/'InkFlow.json'
def run(op,group='MaterialToolset',**args):
    res=c.rpc('tools/call',dict(name='call_tool',arguments=dict(toolset_name='EditorToolset.'+group,tool_name=op,arguments=args)))
    text=res['content'][0]['text']
    if res.get('isError'):raise RuntimeError(f'{op}: {text[:520]}')
    return json.loads(text).get('returnValue') if text!='null' else None

def setfields(obj,fields):
    if fields:
        ok=run('SetProperties','ObjectToolset',instance=obj,values=json.dumps(fields))
        if ok is False:raise ValueError(fields)

def scalar(key,v,g='01 Flow'):return dict(ParameterName=key,DefaultValue=v,Group=g)
flow='/Engine/MaterialTemplates/Textures/T_Noise01.T_Noise01'
nodes=[
 ('uv','TextureCoordinate',-2480,0,{}),
 ('scale','ScalarParameter',-2480,155,scalar('Tiling',1.25)),
 ('tile','Multiply',-2220,70,{}),
 ('speedX','ScalarParameter',-2480,375,scalar('Speed U',.21)),
 ('speedY','ScalarParameter',-2480,575,scalar('Speed V',-.38)),
 ('speed','AppendVector',-2220,430,{}),
 ('pan','Panner',-2020,87,{}),
 ('noise','TextureSampleParameter2D',-1770,75,dict(ParameterName='Flow Noise',Group='01 Flow',Texture=dict(refPath=flow))),
 ('cutoff','ScalarParameter',-1770,430,scalar('Dissolve',.08)),
 ('cut','Subtract',-1440,148,{}),
 ('gain','ScalarParameter',-1440,370,scalar('Contrast',2.6)),
 ('contrast','Multiply',-1150,160,{}),
 ('mask','Saturate',-930,160,{}),
 ('centre','Constant2Vector',-2210,805,dict(R=.5,G=.5)),
 ('dist','Distance',-1940,700,{}),
 ('radius','ScalarParameter',-1940,930,scalar('Radius',.50,'02 Edge')),
 ('falloff','Divide',-1650,720,{}),
 ('invert','OneMinus',-1440,720,{}),
 ('disk','Saturate',-1260,720,{}),
 ('edge','ScalarParameter',-1270,926,scalar('Softness',1.4,'02 Edge')),
 ('soft','Power',-980,730,{}),
 ('combined','Multiply',-720,305,{}),
 ('vertex','ParticleColor',-1240,-285,{}),
 ('tint','VectorParameter',-1600,-490,dict(ParameterName='Tint',DefaultValue=dict(R=1.0,G=.27,B=.035,A=1.),Group='03 Light')),
 ('rgb','Multiply',-900,-350,{}),
 ('brightness','ScalarParameter',-900,-125,scalar('Intensity',7.,'03 Light')),
 ('emit','Multiply',-535,-295,{}),
 ('alpha','Multiply',-320,95,{})]
links=[
 ('uv',0,'tile',0),('scale',0,'tile',1),('speedX',0,'speed',0),('speedY',0,'speed',1),
 ('tile',0,'pan',0),('speed',0,'pan',2),('pan',0,'noise',0),('noise',1,'cut',0),
 ('cutoff',0,'cut',1),('cut',0,'contrast',0),('gain',0,'contrast',1),('contrast',0,'mask',0),
 ('uv',0,'dist',0),('centre',0,'dist',1),('dist',0,'falloff',0),('radius',0,'falloff',1),
 ('falloff',0,'invert',0),('invert',0,'disk',0),('disk',0,'soft',0),('edge',0,'soft',1),
 ('mask',0,'combined',0),('soft',0,'combined',1),('tint',0,'rgb',0),('vertex',0,'rgb',1),
 ('rgb',0,'emit',0),('brightness',0,'emit',1),('vertex',4,'alpha',0),('combined',0,'alpha',1)]
outputs={'MP_EmissiveColor':'emit','MP_Opacity':'alpha'}
def record():
    state.write_text(json.dumps(graph,ensure_ascii=False,indent=2),encoding='utf8')

if __name__=='__main__':
    mode=sys.argv[1] if len(sys.argv)>1 else 'verify'
    if mode not in ('create','verify','stats','open'):
        raise SystemExit('Use verify or stats. Creation is for a new asset only.')
    c.connect()
    if mode=='create':
        if state.exists() or (Path(os.environ['UE_PROJECT_DIR'])/'Content/VFX_MV/M_InkFlow_V1.uasset').exists():
            raise FileExistsError(name)
        if run('CreateMaterial',folderPath=folder,assetName=name)!=mat:
            raise ValueError(name)
    graph=json.loads(state.read_text(encoding='utf8')) if state.exists() else {}
    if mode=='create':
        setfields(mat,dict(BlendMode='BLEND_Additive',ShadingModel='MSM_Unlit',TwoSided=True,bUsedWithNiagaraSprites=True))
        for key,kind,x,y,fields in nodes:
            if key not in graph:
                obj=run('AddExpression',materialOrFunction=mat,expressionClass=dict(refPath='/Script/Engine.MaterialExpression'+kind),x=x,y=y)
                assert obj['refPath'].startswith(mat['refPath']+':'),obj
                graph[key]=dict(obj=obj)
                record()
            item=graph[key]
            if 'outs' not in item:
                setfields(item['obj'],fields)
                item['ins']=run('GetExpressionInputNames',expression=item['obj'])
                item['outs']=run('GetExpressionOutputNames',expression=item['obj'])
                print(key,item['ins'],item['outs'],flush=True)
                record()
        for start,o,end,i in links:
            a,b=graph[start],graph[end]
            run('ConnectExpressions',fromExpression=a['obj'],fromOutputName=a['outs'][o],
                toExpression=b['obj'],toInputName=b['ins'][i])
        for p,k in outputs.items():
            run('ConnectToOutput',expression=graph[k]['obj'],outputName='',materialProperty=p)
        run('Recompile',materialOrFunction=mat)
        print('Compiled',len(nodes),'nodes',len(links)+len(outputs),'connections',flush=True)
    if mode in ('create','verify'):
        evidence={}
        for k in dict.fromkeys(target for _,_,target,_ in links):
            evidence[k]=run('GetExpressionInputs',materialOrFunction=mat,expression=graph[k]['obj'])
        for p,k in outputs.items():
            evidence[p]=run('GetPropertyInput',material=mat,materialProperty=p)
        evidence['settings']=json.loads(run('GetProperties','ObjectToolset',instance=mat,properties=['BlendMode','ShadingModel','TwoSided','bUsedWithNiagaraSprites']))
        (raw/'wiring.json').write_text(json.dumps(evidence,indent=2),encoding='utf8')
        print(evidence['settings'],evidence['tile'],evidence['MP_Opacity'])
        for start,o,end,i in links:
            pin=evidence[end][i]
            assert pin['expression']==graph[start]['obj'] and pin['outputName']==graph[start]['outs'][o],(start,end,pin)
        for p,k in outputs.items():
            assert evidence[p]['expression']==graph[k]['obj']
        print('Verified all links and outputs')
        if mode!='verify':
            run('SaveAsset','AssetToolset',assetPath=mat['refPath'])
            print('Saved',mat)
    if mode=='open':
        run('OpenEditorForAsset','EditorAppToolset',assetPath=mat['refPath'])
    if mode=='stats':
        print(run('GetStatistics',material=mat))
