"""Assemble the approved shots at the original 60 Hz edit points, without transcoding the master."""
from pathlib import Path
from dataclasses import dataclass
from functools import lru_cache
from decimal import Decimal, ROUND_CEILING
import json
import subprocess as sp
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
TMP = HERE / '.cache'
BASE = ROOT / '全曲手书'
RAP = ROOT / '女声说唱'
SAX = ROOT / '萨克斯独奏'
VFX = ROOT / '三维分段'
OLD = BASE / '三年？三行！！_全曲手书_HD.mp4'
FULL = HERE / '三年？三行！！_全曲合成_HD.mp4'
PLAY = HERE / '三年？三行！！_全曲合成_播放版.mp4'
SELECTED = RAP / '女声说唱_仅亮色卡_v4.mp4'
F = 60
N = 16296
SPLITS = [0, 1364, 2359, 3676, 4388, 4849, 5460, 6345, 6921, 8078, 8975,
          9890, 10295, 11225, 11441, 12254, 13102, 13464, 14304, 15176, N]
RETURNS = [(1259,1320), (3122,3199), (4794,4849), (15951,16016)]
# 0-based inclusive IN, exclusive OUT. The V2 solo is the original WebCodecs
# full-range render before the two MP4 review versions were converted to TV range.
EDITS = [
    (13, 13, 1137, 1259, '三道折痕', '1'),
    (31, 32, 2906, 3122, '掌心火星', '2'),
    (47, 50, 4530, 4794, '机房街口', '3'),
    (84, 91, 6921, 8078, '双人指挥 · 穿城光轨', 'solo_v2'),
    (108, 110, 9194, 9437, '半座纸城', '4'),
    (111, 116, 9437, 9768, '女声说唱 · 原版静止立绘', 'rap_v2'),
    (117, 117, 9768, 9890, '女声说唱 · 亮色卡', 'rap_v3'),
    (121, 122, 10088, 10295, '远岸楼影', '5'),
    (182, 183, 15730, 15951, '折纸归线', '6')
]

def run(*args):
    sp.run(['ffmpeg', '-nostdin','-hide_banner','-v','error','-xerror','-y', *args], check=True)

def require(test, msg):
    if not test:
        raise ValueError(msg)

@lru_cache(None)
def packets(path):
    meta = json.loads(sp.check_output([
        'ffprobe','-v','error','-show_data_hash','sha256','-select_streams','v:0',
        '-show_entries','packet=pos,size,flags:stream=codec_name,width,height,pix_fmt,has_b_frames,color_range,color_space,extradata_hash',
        '-of','json',path]))
    stream, = meta['streams']
    rows = meta['packets']
    require((stream['codec_name'],stream['width'],stream['height'],stream['has_b_frames'],
             stream['color_range'],stream['color_space']) == ('h264',1920,1080,0,'pc','bt709'), f'Stream mismatch: {path}')
    require('K' in rows[0]['flags'], f'Missing first IDR: {path}')
    pos = 0
    for row in rows:
        require(pos == int(row['pos']),f'Packet gap: {path}')
        pos += int(row['size'])
    require(path.stat().st_size == pos, f'Incomplete stream: {path}')
    return stream['extradata_hash'], rows

@dataclass(frozen=True)
class Piece:
    lo: int
    hi: int
    path: Path
    source_count: int
    start: int = 0

def plan():
    shots = json.loads((ROOT/'全曲场景'/'时轴.json').read_text(encoding='utf-8-sig'), parse_float=Decimal)
    frame = lambda t: int((Decimal(t)*F).to_integral_value(rounding=ROUND_CEILING))
    changes=[]
    for first,last,lo,hi,label,key in EDITS:
        require(frame(shots[first-1]['start'])==lo and frame(shots[last-1]['end'])==hi, f'Cut changed: {label}')
        if key=='rap_v3':
            # Isolate the original card move. No V3 pointing, laughing or punch in this cut.
            changes.extend([Piece(lo,lo+29,TMP/'card_331_360.h264',29),
                            Piece(lo+29,hi,RAP/'.cache'/'rap_v3.h264',453,360)])
        elif key=='rap_v2':
            changes.append(Piece(lo,hi,RAP/'.cache'/'rap_v2.h264',453))
        else:
            src = SAX if key=='solo_v2' else VFX
            changes.append(Piece(lo,hi,src/'.cache'/(key+'.h264'),hi-lo))
    changes.extend(Piece(a,b,TMP/f'return_{a}_{b}.h264',b-a) for a,b in RETURNS)
    changes.sort(key=lambda item:item.lo)
    def original(lo,hi):
        for i,(a,b) in enumerate(zip(SPLITS,SPLITS[1:])):
            x,y=max(lo,a),min(hi,b)
            if x<y:
                yield Piece(x,y,BASE/'.cache'/f's{i:02}.h264',b-a,x-a)
    cursor=0
    for item in changes:
        require(cursor<=item.lo<item.hi,f'Overlap: {item}')
        yield from original(cursor,item.lo)
        yield item
        cursor=item.hi
    yield from original(cursor,N)

def write_stream(items,target,lo,hi):
    cursor=lo
    profile=None
    with target.open('wb') as out:
        for part in items:
            config,rows=packets(part.path)
            if profile is None: profile=config
            n=part.hi-part.lo
            i,j=part.start,part.start+n
            require(profile==config,f'SPS/PPS mismatch: {part.path}')
            require(cursor==part.lo and len(rows)==part.source_count and j<=len(rows), f'Unexpected range: {part}')
            require('K' in rows[i]['flags'],f'Not an independent entry: {part}')
            offset=int(rows[i]['pos'])
            length=int(rows[j-1]['pos'])+int(rows[j-1]['size'])-offset
            with part.path.open('rb') as src:
                src.seek(offset)
                while length:
                    payload=src.read(min(length,8<<20))
                    require(payload,f'Short read: {part.path}')
                    out.write(payload)
                    length-=len(payload)
            print(f'[{part.lo:5d},{part.hi:5d})  {part.path.name}   [{i},{j})',flush=True)
            cursor=part.hi
    require(cursor==hi,'End mismatch')

def mux(raw,audio,out,total):
    tmp=TMP/(out.stem+'.part.mp4')
    run('-fflags','+genpts','-r','60','-f','h264','-i',raw,'-i',audio,'-map','0:v:0','-map','1:a:0',
        '-map_metadata','-1','-c','copy','-bsf:v','h264_metadata=level=4.2','-movflags','+faststart',tmp)
    check_length(tmp,total)
    tmp.replace(out)
    print('Saved',out,out.stat().st_size,'bytes',flush=True)

def check_length(path,total):
    info = json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',path]))
    video,audio=info['streams']
    require((video['codec_name'],video['width'],video['height'],video['avg_frame_rate'],int(video['nb_frames']))==
            ('h264',1920,1080,'60/1',total),video)
    require(audio['codec_name']=='aac' and audio['sample_rate']=='48000' and audio['channels']==2,audio)
    for track in (video,audio):
        require(abs(float(track['duration'])-total/F)<.001 and abs(float(track['start_time']))<.001,track)

def master():
    items=list(plan())
    # The excerpt is for checking the selected shots only. No excerpt sound
    # (which has short fades at the edges) goes into the song.
    rap=TMP/'selected.h264'
    write_stream([p for p in items if 9437<=p.lo<9890],rap,9437,9890)
    mux(rap,RAP/'女声说唱_五彩斑斓的黑_v2.mp4',SELECTED,453)
    raw=TMP/'master.h264'
    write_stream(items,raw,0,N)
    mux(raw,OLD,FULL,N)

def share():
    tmp=TMP/'play.part.mp4'
    run('-i',FULL,'-map','0:v:0','-map','0:a:0','-map_metadata','-1',
        '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p',
        '-color_primaries','bt709','-color_trc','iec61966-2-1','-colorspace','bt709','-color_range','tv',
        '-c:v','h264_nvenc','-profile:v','high','-level:v','4.2','-preset','p6','-tune','hq',
        '-rc','vbr','-cq','18','-b:v','14M','-maxrate','20M','-bufsize','32M','-g','120','-bf','3',
        '-rc-lookahead','20','-spatial-aq','1','-aq-strength','6','-c:a','copy','-movflags','+faststart',tmp)
    check_length(tmp,N)
    tmp.replace(PLAY)
    print('Saved',PLAY,PLAY.stat().st_size,'bytes',flush=True)

if __name__=='__main__':
    TMP.mkdir(exist_ok=True)
    if sys.argv[1:]==['master']: master()
    elif sys.argv[1:]==['share']: share()
    else: raise SystemExit('python -X utf8 assemble.py master | share')
