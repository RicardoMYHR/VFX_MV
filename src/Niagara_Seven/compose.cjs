// Isolated seven-shot group compositor. Reads the original film's rig, never its caches.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const root=path.dirname(__dirname), folder=(...p)=>path.join(__dirname,...p);
const read=(...p)=>fs.readFileSync(path.join(root,...p),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const cache=folder('.cache'), outDir=folder('out'), raw=path.join(root,'Niagara_V1','raw');
for (const d of [cache,outDir])fs.mkdirSync(d,{recursive:true});

const shots=JSON.parse(read('全曲场景','时轴.json'));
const csv=read('全曲场景','分镜表.csv').trim().split('\n');
const poses=JSON.parse(read('立绘扩充','manifest.json')).poses;
const files=new Map(),clips=require('./clips.json');
const frame=t=>Math.ceil(t*60-1e-7);
for(const c of clips){
 c.first=frame(shots[c.lo-1].start);c.end=frame(shots[c.hi-1].end);
 c.movie=c.id+'_'+c.title+'_V1.mp4';
 c.shots=shots.slice(c.lo-1,c.hi);
 for(const q of c.shots){
  const [n,,,key,words,bg,,file,role]=csv[q.n].slice(1,-1).split('","');
  if(+n!==q.n||key!==q.key||q.lyric!==words||frame(shots[q.n].start)!==frame(q.end))throw Error('Shot clock '+n);
  q.cast=role?[role]:[];q.bg=bg;
  if(role)files.set(role,path.join(root,'立绘扩充',poses.find(m=>m.id===role).file));
  files.set(bg,path.join(root,'全曲场景',file));
 }
 c.keys=c.keys.map(([n,u,src,label])=>{
  const q=shots[n-1],t=frame(q.start+(q.end-q.start)*u);
  return {n,i:t-c.first,src:src==='panner'||src==='material'?'../Niagara_V1/raw/'+src+'.jpg':'raw/'+src+'.jpg',label,key:String(t)}
 });
}
for(const id of ['material','panner'])files.set('UE_'+id,path.join(raw,id+'.jpg'));
for(const id of ['flame','flame2','flame3','flame4','arc','rain','spray','panel','curve','lifetime','cloud100','cloud200','cloud10100'])files.set('UE_'+id,folder('raw',id+'.jpg'));
fs.writeFileSync(folder('out','clips.js'),'window.clips='+JSON.stringify(clips,null,1)+';\n');
function script(){
 const lib=['stage','type','cast','shots','answers','ink','kinetic'].map(k=>read('失控吧_字幕试片',k+'.js'));
 function patch(s,a,b){
   if(s.split(a).length!==2)throw Error('Review original '+a);
   return s.replace(a,b);
 }
 function cut(s,a,b){
   const i=s.indexOf(a),j=s.indexOf(b,i);
   if(i<0||j<i)throw Error('Missing '+a);
   return s.slice(0,i)+s.slice(j)
 }
 const book=patch(read('全曲手书','book.js'),' for(const c of [B,A,F])c.restore();',' MV.draw(q,t,p);\n for(const c of [B,A,F])c.restore();');
 let verse=cut(read('全曲手书','verse.js'),' if(n===96||n===98){\n   let mult=',' if(n===29||n===30){');
 verse=cut(verse,' if(n===34||n===35||n===36){',' if(n>=47&&n<=50){');
 const drop=patch(read('全曲手书','drop.js'),' if(k%4===2)swarm(a,u,ice,cx,dir,light);','');
 let final=cut(read('全曲手书','finale.js'),'   let k=ease((d-.5)/1.08);',' }else if(q.lyric){');
 final=patch(final,"print(F,'Lifetime',x,559,184,linen,{w:600,space:3","print(F,'Lifetime',518,550,154,linen,{w:800,space:1,max:667");
 final=patch(final,"print(F,'叫作',x,362","print(F,'叫作',300,314");
 return [...lib,book,verse,drop,final,read('Niagara_Seven','paint.js')].join('\n');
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
    enc.encode(f,{keyFrame:i%120===0});f.close();
    if(enc.encodeQueueSize>6)await enc.flush();
    if(chunks.length>=20)await send();
    if(i%240===239)console.log(i+1,'frames');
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
    addInk();
    await init(Object.fromEntries(ids.map(x=>[x,x])));
    return MV.setup()
  },{ids:[...files.keys()],shots});

  console.log('Source traces',JSON.stringify(info));
  fs.writeFileSync(folder('out','采样.json'),JSON.stringify(info,null,2));
  const ids=process.argv.slice(3);
  for(const c of clips){
   if(ids.length&&!ids.includes(c.id))continue;
   const {first,end,id,movie}=c;
   console.log(mode,id,first,end,end-first);
   if(mode==='film'){
    const stream=folder('.cache',id+'.h264');fd=fs.openSync(stream,'w');
    await page.evaluate(encode,{first,end});fs.closeSync(fd);fd=undefined;
    const temp=folder('.cache',id+'.mp4');
    ff('-r','60','-f','h264','-i',stream,'-i',path.join(root,'三年？三行！！.mp3'),
      '-filter_complex','[1:a]aresample=48000,atrim=start_sample='+first*800+':end_sample='+end*800+',asetpts=PTS-STARTPTS,afade=t=in:ns=144,afade=t=out:ss='+((end-first)*800-288)+':ns=288[a]',
      '-map','0:v','-map','[a]','-c:v','copy','-bsf:v','h264_metadata=level=4.2','-c:a','aac','-b:a','320k','-ar','48000','-map_metadata','-1','-movflags','+faststart',temp);
    fs.renameSync(temp,folder(movie));
   }else if(['review','layers'].includes(mode)){
    const todo=mode==='review'?c.shots.map(q=>({key:'s'+q.n,i:frame(q.start+(q.end-q.start)*.615)-first})).concat(c.keys):c.keys;
    for(const {key,i} of todo){
     const elements=await page.evaluate(({t,layers})=>{
       MV.isolate=layers;filmFrame(t);
       if(!layers)return {preview:out.toDataURL('image/jpeg',.97)};
       return MV.exportLayers();
     },{t:(first+i)/60,layers:mode==='layers'});
     const dir=mode==='layers'?folder('out','图层',key):cache;fs.mkdirSync(dir,{recursive:true});
     for(const [k,uri] of Object.entries(elements))fs.writeFileSync(path.join(dir,mode==='layers'?k+'.png':key+'.jpg'),Buffer.from(uri.split(',')[1],'base64'));
    }
   }else throw Error('Use film, review, or layers');
  }
 }finally{if(fd!==undefined)fs.closeSync(fd);await br.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
