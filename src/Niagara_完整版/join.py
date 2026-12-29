"""Assemble only the cuts listed in selection.json. Inputs and old caches are read-only."""
from pathlib import Path
from decimal import Decimal, ROUND_CEILING
import sys,json,subprocess as sp
HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
TMP=HERE/'.cache'
TMP.mkdir(exist_ok=True)
sys.path.insert(0,str(ROOT/'全曲合成'))
import assemble as base
from assemble import N,Piece,packets,require,check_length,run
PREVIOUS=base.FULL
MASTER=base.TMP/'master.h264'
SEVEN=ROOT/'Niagara_Seven'
FIRE=SEVEN/'FireThunder_V2'
NETWORK=ROOT/'Niagara_V2'
CLIP=HERE/'01_学火学电_掌心火与青电.mp4'
FULL=HERE/'三年？三行！！_Niagara完整版_HD.mp4'
PLAY=HERE/'三年？三行！！_Niagara完整版_播放版.mp4'
V1=SEVEN/'01_学火学电_V1.mp4'
V2=FIRE/'01_学火学电_V2.mp4'
V6=NETWORK/'节点织网_粒子肆狂_V2.mp4'
# Data files from the delivered standalone exports. Never take preview audio for the full song.
SEGMENTS=json.loads((SEVEN/'out/clips.js').read_text(encoding='utf8').strip().removeprefix('window.clips=').rstrip(';'))
CATALOG={int(s['id']):(s['lo'],s['hi'],s['first'],s['end'],s['title'],SEVEN/s['movie'],SEVEN/'.cache'/(s['id']+'.h264')) for s in SEGMENTS}
CATALOG[6]=(127,128,10733,10953,'节点织网与粒子肆狂',V6,NETWORK/'.cache/V2.h264')
CATALOG[1]=(23,26,2360,2582,'学火学电',CLIP,TMP/'01.h264')
def chosen():
    nums=json.loads((HERE/'selection.json').read_text(encoding='utf8'))
    require(nums==sorted(set(nums)) and {1,6}<=set(nums)<=set(CATALOG),nums)
    return nums
def bridge(lo,hi):
    return Piece(lo,hi,TMP/f'return_{lo}_{hi}.h264',hi-lo)
def mux_subset(parts,first,end,sound,target):
    # Reuse the tested mux, redirecting intermediate files to this isolated directory.
    raw=TMP/'01.h264'
    base.write_stream(parts,raw,first,end)
    base.TMP=TMP
    base.mux(raw,sound,target,end-first)
def clip():
    # Only the first nine V1 electric frames need a fresh keyframe at their head.
    # Everything from the next original V1 keyframe is copied exactly.
    pieces=[Piece(2360,2471,FIRE/'.cache/01.h264',222),bridge(2471,2480),
            Piece(2480,2582,SEVEN/'.cache/01.h264',222,120)]
    mux_subset(pieces,2360,2582,V1,CLIP)
def plan():
    shots=json.loads((ROOT/'全曲场景/时轴.json').read_text(encoding='utf-8-sig'),parse_float=Decimal)
    frame=lambda x:int((Decimal(x)*60).to_integral_value(rounding=ROUND_CEILING))
    _,original=packets(MASTER)
    require(len(original)==N,'Check original master')
    replacements=[]
    for i in chosen():
        a,b,lo,hi,label,movie,raw=CATALOG[i]
        require(frame(shots[a-1]['start'])==lo and frame(shots[b-1]['end'])==hi,label)
        check_length(movie,hi-lo)
        require(not any(lo<end and hi>start for _,_,start,end,*_ in base.EDITS),'Overlaps earlier approved edit')
        replacements.append(Piece(lo,hi,raw,hi-lo))
    returns=[]
    parts=[]
    cursor=0
    for i,p in enumerate(replacements):
        require(cursor<=p.lo,'Overlapping segments')
        if cursor<p.lo:parts.append(Piece(cursor,p.lo,MASTER,N,cursor))
        parts.append(p)
        cursor=p.hi
        nextcut=replacements[i+1].lo if i+1<len(replacements) else N
        if cursor<nextcut and 'K' not in original[cursor]['flags']:
            key=next(n for n in range(cursor+1,N) if 'K' in original[n]['flags'])
            require(key<=nextcut,key)
            parts.append(bridge(cursor,key));returns.append((cursor,key))
            cursor=key
    if cursor<N:parts.append(Piece(cursor,N,MASTER,N,cursor))
    return parts,returns
def master():
    # Pipe the selected byte ranges to the muxer. No second full-size raw copy is needed.
    parts,returns=plan()
    spans=[];pos=0
    config=packets(MASTER)[0]
    for p in parts:
        fmt,rows=packets(p.path)
        j=p.start+p.hi-p.lo
        require(config==fmt and pos==p.lo and len(rows)==p.source_count and j<=len(rows),p)
        require('K' in rows[p.start]['flags'],p)
        offset=int(rows[p.start]['pos'])
        size=int(rows[j-1]['pos'])+int(rows[j-1]['size'])-offset
        spans.append((p.path,offset,size))
        pos=p.hi
    require(pos==N,pos)
    temp=TMP/'join.part.mp4'
    command=['ffmpeg','-nostdin','-y','-v','error','-xerror','-fflags','+genpts','-r','60','-f','h264','-i','pipe:0',
             '-i',str(PREVIOUS),'-map','0:v:0','-map','1:a:0','-map_metadata','-1','-c','copy',
             '-bsf:v','h264_metadata=level=4.2','-movflags','+faststart',str(temp)]
    with sp.Popen(command,stdin=sp.PIPE) as proc:
        for path,start,length in spans:
            with path.open('rb') as src:
                src.seek(start)
                while length:
                    chunk=src.read(min(4<<20,length))
                    require(chunk,path)
                    proc.stdin.write(chunk)
                    length-=len(chunk)
        proc.stdin.close()
        require(proc.wait()==0,'FFmpeg mux failed')
    check_length(temp,N)
    temp.replace(FULL)
    info=dict(included=chosen(),returns=returns,parts=[dict(start=p.lo,end=p.hi,source=str(p.path.relative_to(ROOT)),offset=p.start) for p in parts])
    (TMP/'timeline.json').write_text(json.dumps(info,indent=2,ensure_ascii=False),encoding='utf8')
    print('HD ready',FULL.stat().st_size,'bytes',chosen(),returns,flush=True)
def share():
    base.TMP,base.FULL,base.PLAY=TMP,FULL,PLAY
    base.share()
if __name__=='__main__':
    for step in sys.argv[1:]:
        {'clip':clip,'master':master,'share':share}[step]()
