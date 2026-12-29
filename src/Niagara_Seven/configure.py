from take import *
def field(key,module,field,value):
    stack=read(key+'-topo')
    script=next(o['scriptName'] for o in stack.values() if isinstance(o,dict) and any(m['moduleName']==module for m in o.get('modules',[])))
    arg=emitter(key,stack['emitterName'],scriptName=script,moduleName=module,inputNameStack=[field])
    old=n('GetStackInputData',stackInputRef=arg)
    old['value']=value if isinstance(value,dict) else dict(value=value)
    new=n('SetStackInputData',stackInputRef=arg,inputData=old)
    print(key,field,str(new)[:160],flush=True)
    dump(key+'-'+field,new)
def count(value):
    field('Cloud','SpawnBurst_Instantaneous','Spawn Count',int(value))
    save('Cloud')
def flame():
    k='Flame'
    for module,f,val in [('SpawnRate','SpawnRate',180),('InitializeParticle','Lifetime Min',.19),('InitializeParticle','Lifetime Max',.51),('InitializeParticle','Uniform Sprite Size Max',109),('InitializeParticle','Uniform Sprite Size Min',62),('AddVelocity','Cone Angle',9),('GravityForce','Gravity',dict(x=112,y=0,z=-515))]:
        field(k,module,f,val)
    r=emitter(k,'Fountain',rendererIndex=0)
    n('SetRendererData',rendererRef=r,rendererData=dict(propertyValues=json.dumps({'Material':ref('/Game/VFX_MV/M_InkFlow_V1')})))
    data=json.loads(n('GetRendererData',rendererRef=r)['propertyValues'])
    print('Flame renderer',data['Material'])
    dump('Flame-mat',data['Material'])
    save(k)
def arc():
    ar=emitter('Arc','DynamicBeam',scriptName='ParticleUpdateScript')
    out=n('AddModule',moduleLocationRef=ar,moduleAsset=ref('/Niagara/Modules/Update/Position/JitterPosition'))
    dump('Arc-jitter',out)
    r=n('GetEmitterInputValues',emitterRef=emitter('Arc','DynamicBeam'))
    dump('Arc-updated',r)
    print([str(v)[:600] for v in r if 'Jitter' in v['moduleName']])
    save('Arc')
if __name__=='__main__':
    c.connect()
    if sys.argv[1]=='arc':arc()
    elif sys.argv[1]=='flame':flame()
    elif sys.argv[1]=='count':count(int(sys.argv[2]))
