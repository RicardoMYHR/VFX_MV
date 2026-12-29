"""Use the workspace's verified loopback Unreal MCP client. Check the active UE project before use."""
import os
from pathlib import Path
import sys
sys.path.insert(0,os.environ['UE_BRIDGE_DIR'])
from probe import Client
c=Client()
if __name__=='__main__':
    c.connect()
    ns='/Game/VFX_MV/NS_InkBloom_V1.NS_InkBloom_V1'
    args=dict(toolset_name='NiagaraToolsets.NiagaraToolset_System',tool_name='GetSystemCompileState',
              arguments=dict(system=dict(refPath=ns)))
    print(c.rpc('tools/call',dict(name='call_tool',arguments=args))['content'][0]['text'])
