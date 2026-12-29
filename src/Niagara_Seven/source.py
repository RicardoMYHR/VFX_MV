import os
from pathlib import Path
import sys,json,re,time
here=Path(__file__).resolve().parent
sys.path.insert(0,os.environ['UE_BRIDGE_DIR'])
from probe import Client
c=Client()
def rpc(op,**kwargs):
    for delay in (1,2,3,4,5,8):
        r=c.rpc('tools/call',dict(name=op,arguments=kwargs))
        if not r.get('isError') or 'running a slow task' not in r['content'][0]['text']:break
        time.sleep(delay)
    data=r['content'][0]['text']
    if r.get('isError'):raise RuntimeError(str(data)[:900])
    return data
def call(op,**kwargs):
    group,name=op.rsplit('.',1)
    data=rpc('call_tool',toolset_name=group,tool_name=name,arguments=kwargs)
    obj=json.loads(data)
    return obj.get('returnValue',obj) if isinstance(obj,dict) else obj
if __name__=='__main__':
    c.connect()
    names=re.findall(r'^- (NiagaraToolsets\.[\w]+):',rpc('list_toolsets'),re.M)
    data=json.loads(rpc('describe_toolsets',toolset_names=names,include_schemas=True))
    (here/'.cache/schemas.json').write_text(json.dumps(data,indent=1),encoding='utf8')
    for k,group in data['toolsets'].items():print(k,','.join(t['name'].split('.')[-1] for t in group['tools']))
