"""Playback, edit-boundary, source, and whole-song audio checks for the local cut."""
from join import ROOT,CLIP,PREVIOUS,FULL,PLAY,chosen,N,TMP,CATALOG,V1,V2,require,check_length
from check import digest,packet_ids,quality,lowres,audio
import numpy as np
import json,subprocess as sp

def sample_alignment(points):
    ref=audio(ROOT/'三年？三行！！.mp3')
    actual=audio(FULL)
    result=[]
    for f in sorted(points):
        start=f*800
        x,y=ref[start:start+24000],actual[start:start+24000]
        corr=np.fft.irfft(np.fft.rfft(x)*np.conj(np.fft.rfft(y)))
        lag=int(np.argmax(corr))
        if lag>12000:lag-=24000
        r=float(np.corrcoef(x,y)[0,1])
        require(lag==0 and r>.98,(f,lag,r))
        result.append(dict(first=f,offset=lag,r=round(r,6)))
    return result

def check_01():
    check_length(CLIP,222)
    ids=packet_ids(CLIP)
    require(ids[:111]==packet_ids(V2)[:111],'Fire/smoke changed')
    require(ids[120:]==packet_ids(V1)[120:],'Original cyan lightning changed')
    require(digest(CLIP)==digest(V1)==digest(V2),'Segment audio changed')
    ref=lowres(V1,222);cut=lowres(CLIP,222)
    quality('Cyan start',cut[111:120],ref[111:120],3)
    quality('Cyan endpoints',cut[120:],ref[120:],.1)
    rgb=sp.check_output(['ffmpeg','-v','error','-xerror','-i',CLIP,'-vf','trim=start_frame=111,setpts=PTS-STARTPTS,scale=480:270','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'])
    r,g,b=np.frombuffer(rgb,dtype='u1').reshape(111,270,480,3).astype(np.int16).transpose(3,0,1,2)
    red=((r>160)&(r>g+65)&(r>b+45)).sum((1,2))
    require(max(red)<14,('check red',int(max(red))))
    print('All 111 electric frames checked, peak red pixels',int(max(red)),flush=True)
    return int(max(red))

def validate():
    incl=chosen()
    data=json.loads((TMP/'timeline.json').read_text(encoding='utf8'))
    require(incl==data['included'],'Cut selection changed')
    for f in FULL,PLAY:check_length(f,N)
    require(digest(FULL)==digest(PREVIOUS)==digest(PLAY),'Audio is different')
    print('Both continuous soundtracks identical to the previous master',flush=True)
    red=check_01()
    edges={2360,2415,2471,2480,2526,2582,10733,10845,10953}
    kept=np.ones(N,dtype=bool)
    current=packet_ids(FULL)
    old=packet_ids(PREVIOUS)
    require(len(old)==len(current)==N,'Total count')
    for i in incl:
        _,_,lo,hi,title,path,_=CATALOG[i]
        kept[lo:hi]=False
        edges.update([lo,hi])
        require(current[lo:hi]==packet_ids(path),title)
        print(title,hi-lo,'packets match the standalone movie',flush=True)
    for lo,hi in data['returns']:
        kept[lo:hi]=False
        edges.update([lo,hi])
    require(all(old[i]==current[i] for i in np.flatnonzero(kept)),'Unexpected old frame change')
    print('Original packets retained',int(kept.sum()),flush=True)
    alignment=sample_alignment(edges|{0,1137,6921,8078,9768,15730,16016})
    print('Song sync',len(alignment),'windows',min(s['r'] for s in alignment),flush=True)
    master=lowres(FULL,N)
    for lo,hi in data['returns']:
        ref=sp.check_output(['ffmpeg','-v','error','-xerror','-ss',f'{lo/60:.9f}','-i',PREVIOUS,'-an','-frames:v',str(hi-lo),
                             '-vf','scale=128:72:out_range=full:flags=area,format=gray','-f','rawvideo','-'])
        quality('Original picture return '+str(lo),master[lo:hi],np.frombuffer(ref,np.uint8).reshape(-1,72,128),4)
    for i in incl:
        _,_,lo,hi,title,path,_=CATALOG[i]
        quality(title,master[lo:hi],lowres(path,hi-lo),.1)
    for frame in edges:
        require(master[frame-1:frame+1].mean((1,2)).min()>2,frame)
    quality('Full playback export',lowres(PLAY,N),master,8)
    result=dict(segments=incl,frames=N,rate=60,seconds=N/60,old_packets_match=int(kept.sum()),cyan_red_peak=red,
                audio_identical=True,sync=alignment,bridges=data['returns'],cuts=sorted(edges))
    (TMP/'verified.json').write_text(json.dumps(result,indent=2),encoding='utf8')
    print('PASS',N,'frames',flush=True)
if __name__=='__main__':validate()
