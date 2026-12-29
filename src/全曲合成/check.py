"""Compare the finished 16,296-frame edit to the approved sources, including every return."""
import json
import subprocess as sp
import sys
import numpy as np
from assemble import ROOT, HERE, OLD, FULL, PLAY, SELECTED, VFX, RAP, SAX, TMP, N, EDITS, RETURNS, check_length, require

def ff(*args):
    return sp.check_output(['ffmpeg','-v','error','-nostdin','-xerror',*args])

def digest(path):
    return ff('-i',path,'-map','0:a:0','-c:a','copy','-f','hash','-hash','sha256','-').decode().strip()

def packet_ids(path):
    records=json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries',
                        'packet=pts,data_hash','-show_data_hash','md5','-of','json',path]))['packets']
    records.sort(key=lambda r:int(r['pts']))
    require(all(int(r['pts'])==i*256 for i,r in enumerate(records)),f'Nonuniform video timestamps: {path}')
    return [r['data_hash'] for r in records]

def lowres(path,count):
    # Normalize both full- and limited-range movies to the same luma space.
    raw=ff('-i',path,'-map','0:v:0','-an','-vf','scale=128:72:out_range=full:flags=area,format=gray',
           '-fps_mode','passthrough','-f','rawvideo','-')
    return np.frombuffer(raw,np.uint8).reshape(count,72,128)

def quality(name,a,b,limit):
    require(a.shape==b.shape, f'Frame count mismatch: {name}')
    scores=[]
    for j in range(0,len(a),300):
        scores.extend(np.abs(a[j:j+300].astype(np.int16)-b[j:j+300]).mean((1,2)))
    worst=max(scores)
    print(f'{name}: {len(a)} frames, mean abs. luma delta {np.mean(scores):.3f}, worst {worst:.3f} at offset {np.argmax(scores)}',flush=True)
    require(worst<limit,name)

def audio(path):
    return np.frombuffer(ff('-i',path,'-map','0:a:0','-ar','48000','-ac','1','-f','f32le','-'),dtype='<f4')

def sync():
    source=audio(ROOT/'三年？三行！！.mp3')
    actual=audio(FULL)
    offsets=[];scores=[]
    boundaries=sorted({n for edit in EDITS for n in edit[2:4]}|{0,9797,9807,16016})
    for frame in boundaries:
        t=frame*800
        x=source[t:t+24000];y=actual[t:t+24000]
        corr=np.fft.irfft(np.fft.rfft(x)*np.conj(np.fft.rfft(y)))
        lag=int(corr.argmax())
        offsets.append(lag if lag<=12000 else lag-24000)
        scores.append(float(np.corrcoef(x,y)[0,1]))
    print('audio, sample offsets',offsets,'minimum correlation',round(min(scores),6),flush=True)
    require(max(map(abs,offsets))==0 and min(scores)>.98,'Audio sync')

def master():
    check_length(FULL,N)
    check_length(SELECTED,453)
    require(digest(OLD)==digest(FULL),'Full track changed')
    require(digest(SELECTED)==digest(RAP/'女声说唱_五彩斑斓的黑_v2.mp4'),'Excerpt sound changed')
    print('Full master audio identical to old master, selected take audio identical to V2',flush=True)
    sync()
    full_ids=packet_ids(FULL)
    kept=np.ones(N,dtype=bool)
    for _,_,lo,hi,label,key in EDITS:
        kept[lo:hi]=False
        if key.isdigit():
            ref=packet_ids(next(VFX.glob('0'+key+'_*_v1.mp4')))
            require(full_ids[lo:hi]==ref,label)
            print(label,'exact compressed match',hi-lo,flush=True)
    for lo,hi in RETURNS: kept[lo:hi]=False
    old_ids=packet_ids(OLD)
    require(len(old_ids)==len(full_ids)==N,'Wrong packet count')
    require(all(full_ids[n]==old_ids[n] for n in np.flatnonzero(kept)),'Unexpected original shot change')
    print('Unchanged original frames (compressed)',int(kept.sum()),flush=True)
    rap2=RAP/'女声说唱_五彩斑斓的黑_v2.mp4'
    rap3=RAP/'女声说唱_五彩斑斓的黑_v3.mp4'
    require(full_ids[9437:9768]==packet_ids(rap2)[:331], 'Original rap art mismatch')
    require(full_ids[9797:9890]==packet_ids(rap3)[360:], 'V3 card tail mismatch')
    require(full_ids[9437:9890]==packet_ids(SELECTED), 'Selected rap mismatch')
    print('Rap V2 first 331, V3 last 93, complete stand-alone segment: exact compressed matches',flush=True)
    full=lowres(FULL,N)
    np.save(TMP/'luma.npy',full)
    quality('F06 reveal including new IDR',full[9768:9890],lowres(rap3,453)[331:],3.5)
    quality('Sax V2',full[6921:8078],lowres(SAX/'双人指挥_萨克斯独奏_v2.mp4',1157),4)
    for lo,hi in RETURNS:
        old=ff('-ss',f'{lo/60:.8f}','-i',OLD,'-frames:v',str(hi-lo),'-an',
               '-vf','scale=128:72:out_range=full:flags=area,format=gray','-f','rawvideo','-')
        quality('Return '+str(lo),full[lo:hi],np.frombuffer(old,np.uint8).reshape(hi-lo,72,128),4)
    for edge in {n for row in EDITS for n in row[2:4]}|{b for a,b in RETURNS}|{9797}:
        require(full[edge-1:edge+1].mean((1,2)).min()>2,f'Blank splice at {edge}')
    print('PASS master',flush=True)

def share():
    check_length(PLAY,N)
    require(digest(PLAY)==digest(FULL),'Playback audio mismatch')
    full=np.load(TMP/'luma.npy',mmap_mode='r')
    quality('Playback',lowres(PLAY,N),full,8)
    print('PASS playback',flush=True)

if __name__=='__main__':
    if sys.argv[1:]==['master']: master()
    elif sys.argv[1:]==['share']: share()
    else: master();share()
