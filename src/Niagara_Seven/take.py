"""Read or build scoped take assets. Verify the active UE project before use."""
import os
from source import *
import time
raw=here/'raw'
prefix='NiagaraToolsets.NiagaraToolset_System.'
def n(op,**args):return call(prefix+op,**args)
def ref(path):return {'refPath':path+'.'+path.split('/')[-1]}
def sysref(key):return ref('/Game/VFX_MV/NS_MV_'+key)
def save(key):return call('EditorToolset.AssetToolset.SaveAsset',assetPath=sysref(key)['refPath'])
def show(key):return call('EditorToolset.EditorAppToolset.OpenEditorForAsset',assetPath=sysref(key)['refPath'])
def dump(key,data):
    (raw/(key+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
    return data
def read(key):return json.loads((raw/(key+'.json')).read_text(encoding='utf8'))
def summary(key):return dump(key,n('GetSystemSummary',system=sysref(key)))
def create(key,template='RadialBurst'):
    assert key.isalpha() and not (Path(os.environ['UE_PROJECT_DIR'])/'Content/VFX_MV'/('NS_MV_'+key+'.uasset')).exists()
    r=n('CreateNiagaraSystem',assetName='NS_MV_'+key,assetPath='/Game/VFX_MV',templateSystem=ref('/Niagara/DefaultAssets/Templates/Systems/'+template))
    assert sysref(key)['refPath'] in str(r)
    return summary(key)
def check(key):
    d=dump(key+'-compile',n('GetSystemCompileState',system=sysref(key)))
    print(key,str(d)[:118])
    return d
def emitter(key,e,**args):return dict(system=sysref(key),emitterName=e,**args)
def single(key,template):
    d=create(key,'DirectionalBurst')
    for e in d['emitters']:
        n('RemoveEmitter',emitterRef=emitter(key,e['emitterName']))
    dump(key+'-topo',n('AddEmitter',system=sysref(key),templateEmitter=ref('/Niagara/DefaultAssets/Templates/Emitters/'+template),emitterName=template))
    dump(key+'-values',n('GetEmitterInputValues',emitterRef=emitter(key,template)))
    print(summary(key),flush=True)
    save(key)
if __name__=='__main__':
    c.connect()
    mode,*keys=sys.argv[1:]
    if mode=='first':
        print(create('Ember','SimpleExplosion'))
        save('Ember')
    if mode=='single':
        for k in keys:single(k,dict(Arc='DynamicBeam',Grain='SimpleSpriteBurst',Rain='Fountain',Cloud='OmnidirectionalBurst',Flame='Fountain')[k])
    if mode=='show':
        print(show(keys[0]))
    if mode=='check':
        for k in keys:check(k)
