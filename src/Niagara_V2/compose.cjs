// Isolated 127–128 compositor. Reads the original film's rig, never its caches.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const root=path.dirname(__dirname), folder=(...p)=>path.join(__dirname,...p);
const read=(...p)=>fs.readFileSync(path.join(root,...p),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const cache=folder('.cache'), outDir=folder('out'), raw=path.join(root,'Niagara_V1','raw');
for (const d of [cache,outDir])fs.mkdirSync(d,{recursive:true});
const shots=JSON.parse(read('全曲场景','时轴.json')).slice(126,128);
const csv=read('全曲场景','分镜表.csv').trim().split('\n');
const poses=JSON.parse(read('立绘扩充','manifest.json')).poses;
const first=10733,cut=10845,end=10953,rate=60;
const files=new Map();
for(const [k,q] of shots.entries()){
  const [n,,,key,words,bg,,file,role]=csv[q.n].slice(1,-1).split('","');
  if(+n!==127+k||key!==q.key||q.lyric!==words||Math.ceil(q.start*60)!==[first,cut][k]||Math.ceil(q.end*60)!==[cut,end][k])throw Error('Shot clock changed');
  q.cast=[role]; q.bg=bg;
  files.set(role,path.join(root,'立绘扩充',poses.find(m=>m.id===role).file));
  files.set(bg,path.join(root,'全曲场景',file));
}
for(const id of ['material','flow','panner','seed'])files.set('UE_'+id,path.join(raw,id+'.jpg'));
function script(){
  const lib=['stage','type','cast','shots','answers','ink','kinetic'].map(k=>read('失控吧_字幕试片',k+'.js'));
  let drop=read('全曲手书','drop.js');
  const start=drop.indexOf(' if(i===4){\n   for(let j=0;j<16;j++)'),stop=drop.indexOf(' if(endIntro)splitGlass',start);
  if(start<0||stop<start)throw Error('Check original ascent()');
  drop=drop.slice(0,start)+' if(i===4||i===5) inkBloom(n,t,p);\n'+drop.slice(stop);
  return [...lib,read('全曲手书','book.js'),drop,read('Niagara_V2','flight.js'),read('Niagara_V2','ink-bloom.js')].join('\n');
}
const ff=(...args)=>execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-y',...args],{windowsHide:true,stdio:'inherit'});
async function encode({first,end}){
  let chunks=[],error;
  const enc=new VideoEncoder({output:c=>{const b=new Uint8Array(c.byteLength);c.copyTo(b);chunks.push(b)},error:e=>{error=e}});
  const cfg={codec:'avc1.64002a',width:1920,height:1080,framerate:60,bitrate:48000000,latencyMode:'realtime',hardwareAcceleration:'prefer-hardware',avc:{format:'annexb'}};
  if(!(await VideoEncoder.isConfigSupported(cfg)).supported)cfg.hardwareAcceleration='no-preference';
  enc.configure(cfg);
  const stamp=i=>Math.round(i*1e6/60);
  let count=0;
  const send=async()=>{count+=chunks.length;const body=new Blob(chunks);chunks=[];if(!(await fetch('write',{method:'POST',body})).ok)throw Error('output')};
  for(let i=0;i<end-first;i++){
    filmFrame((first+i)/60);
    if(gl.isContextLost()||error)throw error||Error('lost GL');
    const f=new VideoFrame(out,{timestamp:stamp(i),duration:stamp(i+1)-stamp(i)});
    enc.encode(f,{keyFrame:i===0||i===112});f.close();
    if(enc.encodeQueueSize>6)await enc.flush();
    if(chunks.length>=20)await send();
    if(i%55===54)console.log(i+1,'frames');
  }
  await enc.flush();enc.close();await send();
  if(count!==end-first)throw Error(count);
}
async function main(){
 const mode=process.argv[2]||'review';
 const br=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,chromiumSandbox:true,args:['--enable-gpu','--enable-webgl','--use-angle=d3d11','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--enable-accelerated-video-encode']});
 let fd;
 try{
  const page=await br.newPage({viewport:{width:1920,height:1080}});
  page.on('pageerror',e=>console.error(e));page.on('console',m=>{if(!/ReadPixels|readback/.test(m.text()))console.log(m.text())});
  const base='http://127.0.0.1:8157/';
  await page.route('**/*',async r=>{
    const req=r.request(); if(!req.url().startsWith(base))return r.abort();
    const name=req.url().slice(base.length);
    if(!name)return r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8">'});
    if(name==='write'&&fd!==undefined){fs.writeFileSync(fd,req.postDataBuffer());return r.fulfill({body:'ok'})}
    if(['Serif','Sans'].includes(name))return r.fulfill({path:'C:/Windows/Fonts/Noto'+name+'SC-VF.ttf',contentType:'font/ttf'});
    if(files.has(name))return r.fulfill({path:files.get(name),contentType:name.startsWith('UE_')?'image/jpeg':'image/png'});
    return r.abort()
  });
  await page.goto(base);await page.addScriptTag({content:script()});
  const info=await page.evaluate(async({ids,shots})=>{
    window.timeline=shots;
    for(const [fam,label] of [['Min','Serif'],['Goth','Sans']]){
      const font=new FontFace(fam,'url('+label+')',{weight:'100 900'});document.fonts.add(await font.load())
    }
    chars.splice(0,chars.length,...new Set(shots.map(s=>s.lyric).join('')));
    await init(Object.fromEntries(ids.map(x=>[x,x])));
    return prepareBloom()
  },{ids:[...files.keys()],shots});
  console.log('NIAGARA',info.points.length,'particle traces');
  fs.writeFileSync(folder('out','采样.json'),JSON.stringify(info,null,2));
  if(mode==='film'){
    const stream=folder('.cache','V2.h264');fd=fs.openSync(stream,'w');
    await page.evaluate(encode,{first,end});fs.closeSync(fd);fd=undefined;
    const temp=folder('.cache','mix.mp4');
    ff('-r','60','-f','h264','-i',stream,'-i',path.join(root,'三年？三行！！.mp3'),
      '-filter_complex','[1:a]aresample=48000,atrim=start_sample='+first*800+':end_sample='+end*800+',asetpts=PTS-STARTPTS,afade=t=in:ns=144,afade=t=out:ss=175712:ns=288[a]',
      '-map','0:v','-map','[a]','-c:v','copy','-bsf:v','h264_metadata=level=4.2','-c:a','aac','-b:a','320k','-ar','48000','-map_metadata','-1','-movflags','+faststart',temp);
    fs.renameSync(temp,folder('节点织网_粒子肆狂_V2.mp4'));
  }else if(mode==='review'||mode==='layers'){
    const frames=process.argv.slice(3).map(Number);
    for(const i of frames.length?frames:[12,43,86,111,112,137,148,158,180,216]){
      if(!Number.isInteger(i)||i<0||i>=220)throw Error(i);
      const label=String(i).padStart(3,'0');
      const elements=await page.evaluate(({i,first,layers})=>{
        filmFrame((first+i)/60);
        if(!layers)return {preview:out.toDataURL('image/jpeg',.98)};
        return exportBloomLayers();
      },{i,first,layers:mode==='layers'});
      const dir=mode==='layers'?folder('out','图层',label):cache;fs.mkdirSync(dir,{recursive:true});
      for(const [key,uri] of Object.entries(elements))fs.writeFileSync(path.join(dir,mode==='layers'?key+'.png':label+'.jpg'),Buffer.from(uri.split(',')[1],'base64'));
    }
  }else throw Error('Use film, review, or layers');
 }finally{if(fd!==undefined)fs.closeSync(fd);await br.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
