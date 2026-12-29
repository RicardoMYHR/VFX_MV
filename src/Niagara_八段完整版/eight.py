"""Assemble all eight approved slots without changing the earlier two-slot export."""
from pathlib import Path
import sys
HERE=Path(__file__).resolve().parent
PREV=HERE.parent/'Niagara_完整版'
sys.path.insert(0,str(PREV))
import join

# Use the previous first cut, cyan-lightning edit and original IDR bridges as inputs.
# Redirect the output targets and all scratch writes to the new directory.
BRIDGES=PREV/'.cache'
join.HERE=HERE
join.TMP=HERE/'.cache'
join.TMP.mkdir(exist_ok=True)
join.FULL=HERE/'三年？三行！！_Niagara八段完整版_HD.mp4'
join.PLAY=HERE/'三年？三行！！_Niagara八段完整版_播放版.mp4'
def bridge(lo,hi):
    return join.Piece(lo,hi,BRIDGES/f'return_{lo}_{hi}.h264',hi-lo)
join.bridge=bridge
join.require(join.chosen()==list(range(1,9)),'Eight slots required')
join.require(sum(join.CATALOG[i][3]-join.CATALOG[i][2] for i in join.chosen())==2360,'Unexpected frame total')

if __name__=='__main__':
    import verify
    for step in sys.argv[1:]:
        {'master':join.master,'share':join.share,'check':verify.validate}[step]()
