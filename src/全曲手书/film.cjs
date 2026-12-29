// Both the full film and the V3 sequence use the same portrait compositor.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const src=path.join(__dirname,'..'),sample=path.join(src,'失控吧_字幕试片'),tmp=path.join(__dirname,'.cache');
fs.mkdirSync(tmp,{recursive:true});
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const json=f=>JSON.parse(read(path.join(src,f)));
const poses=json('立绘扩充/manifest.json').poses,shots=json('全曲场景/时轴.json');
const csv=read(path.join(src,'全曲场景/分镜表.csv')).trim().split(/\r?\n/).slice(1);
const assets={boy:sample+'/原画/boy_unleash.png',girl:sample+'/原画/girl_shout.png',
 duel:src+'/试修预览/双人对峙_无辉光透明底_v3.png',sunset:src+'/试修预览/夕阳对画_手臂修正_v1.png',
 ear:src+'/试修预览/轻触耳坠_左手修正_v1.png',window:src+'/试修预览/弹窗指向_右手修正_v1.png'};
for(const m of poses)assets[m.id]=path.join(src,'立绘扩充',m.file);
for(const [i,q] of shots.entries()){
 let [n,st,en,key,lyric,bg,desc,file,cast]=csv[i].slice(1,-1).split('","');
 if(q.n!=n||q.key!==key||lyric!==q.lyric)throw Error('shot mismatch '+q.n);
 assets[bg]=path.join(src,'全曲场景',file);q.bg=bg;
 q.cast=cast?cast.split(' + '):[];
 if(q.lyric==='失控吧！')q.lyric='失控吧';
}
const splits=[0,22.74,39.32,61.26,73.14,80.81,91,105.75,115.35,134.63,149.58,164.83,171.58,187.08,190.68,204.24,218.37,224.4,238.4,252.93,271.6];
const frame=n=>Math.round(n*60);
const segment=i=>path.join(tmp,'s'+String(i).padStart(2,'0')+'.h264');
const [mode,...args]=process.argv.slice(2),clock=()=>new Date().toTimeString().slice(0,8);
const ff=(...a)=>cp.execFileSync('ffmpeg',['-hide_banner','-nostdin','-loglevel','error','-y',...a],{stdio:'inherit',windowsHide:true});
const track=path.join(src,'三年？三行！！.mp3');
const master=path.join(__dirname,'三年？三行！！_全曲手书_HD.mp4');
if(mode==='preview'){
 ff('-ss','81','-i',master,'-t','10','-map','0:v','-map','0:a',
    '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:v','libx264','-preset','veryfast','-crf','18','-c:a','aac','-ar','48000','-b:a','256k',
    '-movflags','faststart',path.join(__dirname,'失控吧_无人物扫描线_10秒.mp4'));
 process.exit(0)
}
if(mode==='stills'){
 const select=[10.16,44.28,52.88,84.3,85.71,94.51,123.56,163.87,180.05,191.30,218.81,259.55];
 for(const [i,t] of select.entries()){
  ff('-ss',String(t),'-i',master,'-frames:v','1','-vf','scale=480:270:flags=lanczos',path.join(tmp,'pick'+i+'.png'))
 }
 ff('-i',path.join(tmp,'pick%d.png'),'-vf','tile=3x4:padding=3:color=0x0a0a18','-q:v','1','-frames:v','1',path.join(__dirname,'全曲选帧.jpg'));
 ff('-ss','218.81','-i',master,'-vf','scale=1280:720','-frames:v','1','-q:v','1',path.join(__dirname,'封面.jpg'));
 process.exit(0)
}
if(mode==='mux'){
 const list=splits.slice(1).map((_,i)=>segment(i));
 for(const [i,f] of list.entries())if(!fs.existsSync(f))throw Error('missing '+i);
 ff('-fflags','+genpts','-r','60','-f','h264','-i','concat:'+list.map(f=>f.replaceAll('\\','/')).join('|'),'-i',track,'-map','0:v','-map','1:a','-map_metadata','-1','-c:v','copy','-bsf:v','h264_metadata=level=4.2','-c:a','aac','-b:a','320k','-ar','48000','-movflags','faststart','-t','271.6',master);
 process.exit(0)
}
if(mode==='share'){
 ff('-i',master,'-map','0:v','-map','0:a','-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','veryfast','-crf','19','-maxrate','16M','-bufsize','28M','-pix_fmt','yuv420p','-movflags','faststart','-c:a','copy',path.join(__dirname,'三年？三行！！_全曲手书.mp4'));process.exit(0)
}
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,chromiumSandbox:true,args:['--enable-gpu','--enable-webgl','--use-angle=d3d11','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--enable-accelerated-video-encode']});
 let file;
 try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}});
 page.on('pageerror',e=>console.error(e));page.on('console',m=>{if(!/ReadPixels|readback/.test(m.text()))console.log(clock(),m.text())});
 // Intercept every URL in the browser. No listening port or network needed.
 const base='http://127.0.0.1:8157/';
 await page.route('**/*',async r=>{
   const req=r.request(),u=req.url();if(!u.startsWith(base))return r.abort();
   const name=u.slice(base.length);
   if(!name)return r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8">'});
   if(name==='write'&&req.method()==='POST'&&file!==undefined){
     const b=req.postDataBuffer();fs.writeFileSync(file,b);return r.fulfill({status:200,body:'ok'});
   }
   if(['Serif','Sans'].includes(name))return r.fulfill({path:'C:/Windows/Fonts/Noto'+name+'SC-VF.ttf',contentType:'font/ttf'});
   if(Object.hasOwn(assets,name))return r.fulfill({path:assets[name],contentType:'image/png'});
   return r.abort()
 });
 await page.goto(base);
 const core=['stage','type','cast','shots','answers','ink','kinetic'].map(x=>read(path.join(sample,x+'.js'))).join('\n');
 const scene=['book','verse','drop','interlude','finale'].map(x=>path.join(__dirname,x+'.js')).filter(f=>fs.existsSync(f)).map(read).join('\n');
 await page.addScriptTag({content:core+'\n'+scene});
 await page.evaluate(async({ids,timeline})=>{
   window.timeline=timeline;
   for(const [key,name] of [['Min','Serif'],['Goth','Sans']]){
    const font=new FontFace(key,'url('+name+')',{weight:'100 900'});document.fonts.add(await font.load())
   }
   const paths=Object.fromEntries(ids.map(id=>[id,id]));
   if(typeof addInk==='function')addInk();
   if(typeof VideoEncoder==='undefined')throw Error('No WebCodecs');
   await init(paths)
 },{ids:Object.keys(assets),timeline:shots});
 const save=async(f,img)=>fs.writeFileSync(path.join(tmp,f+'.jpg'),Buffer.from(img.split(',')[1],'base64'));
 if(mode==='atlas'){
  for(const [index,ids] of [poses.map(p=>p.id),Object.keys(assets).filter(x=>/^S\d\d$/.test(x)),['duel','sunset','ear','window']].entries())
  await save('art'+index,await page.evaluate(({ids,index})=>{
   let w=[152,234,484][index],h=[164,145,284][index],n=[9,6,2][index];
   const c=canvas(n*w,Math.ceil(ids.length/n)*h).getContext('2d');c.fillStyle='#404554';c.fillRect(0,0,c.canvas.width,c.canvas.height);
   ids.forEach((id,i)=>{let im=art[id],s=Math.min((w-2)/im.width,(h-16)/im.height),x=(i%n)*w,y=Math.floor(i/n)*h;
    c.drawImage(im,x+(w-im.width*s)/2,y,im.width*s,im.height*s);
    c.fillStyle='#fff';c.font='12px sans-serif';c.fillText(id,x+5,y+h-2)});
   return c.canvas.toDataURL('image/jpeg',.88)
  },{ids,index}));return
 }
 if(mode==='film'||mode==='test'||mode==='join-returns'){
   // The old master resumes between IDRs at four edits. Render only those
   // short tails from the unchanged shot clock, in the new cut's workspace.
   const returns=[[1259,1320],[3122,3199],[4794,4849],[15951,16016]];
   const joinDir=path.join(src,'全曲合成','.cache');
   const resume=mode==='join-returns';
   if(resume)fs.mkdirSync(joinDir,{recursive:true});
   const jobs=resume?returns.map((_,i)=>i):mode==='film'?(args.length?args.map(Number):splits.slice(1).map((_,i)=>i)):[-1];
   for(let job of jobs){
     let lo=job<0?frame(+args[0]||81):frame(splits[job]),hi=job<0?lo+(+args[1]||90):frame(splits[job+1]);
     if(resume)[lo,hi]=returns[job];
     const output=resume?path.join(joinDir,'return_'+lo+'_'+hi+'.h264'):job<0?tmp+'/test.h264':segment(job),start=Date.now();
     file=fs.openSync(output+'.part','w');
     console.log(clock(),'segment',job,lo,hi);
     await page.evaluate(async({lo,hi})=>{
       const config={codec:'avc1.64002a',width:1920,height:1080,framerate:60,bitrate:43000000,latencyMode:'realtime',bitrateMode:'variable',hardwareAcceleration:'prefer-hardware',avc:{format:'annexb'}};
       if(!(await VideoEncoder.isConfigSupported(config)).supported)config.hardwareAcceleration='no-preference';
       let error,count=0,chunks=[];
       const encoder=new VideoEncoder({output:chunk=>{let b=new Uint8Array(chunk.byteLength);chunk.copyTo(b);chunks.push(b);count++},error:e=>{error=e}});
       encoder.configure(config);
       const send=async()=>{let body=new Blob(chunks);chunks=[];if(!(await fetch('write',{method:'POST',body})).ok)throw Error('output')};
       for(let i=lo;i<hi;i++){
         if(error)throw error;
         if(gl.isContextLost())throw Error('context lost');
         const t=i/60;
         if(typeof filmFrame==='function')filmFrame(t);else draw(t);
         const f=new VideoFrame(out,{timestamp:Math.round((i-lo)*1e6/60),duration:16667});
         encoder.encode(f,{keyFrame:(i-lo)%120===0});f.close();
         if(encoder.encodeQueueSize>6)await new Promise(res=>encoder.addEventListener('dequeue',res,{once:true}));
         if(chunks.length>=28)await send();
         if((i-lo)%240===239)console.log('frame '+(i+1)+' / '+hi)
       }
       await encoder.flush();if(error)throw error;encoder.close();await send();
       if(count!==hi-lo)throw Error('encoded '+count+' / '+(hi-lo))
     },{lo,hi});
     fs.closeSync(file);file=undefined;
     fs.renameSync(output+'.part',output);
     console.log(clock(),'OK',job,((hi-lo)*1000/(Date.now()-start)).toFixed(1)+' fps',fs.statSync(output).size);
   }return
 }
 if(mode==='sheet'||mode==='cuts'){
  let list=args.map(Number);if(!list.length)list=shots.map(s=>s.n);
  for(let i=0;i<list.length;i+=20){
   const group=list.slice(i,i+20);
   const data=await page.evaluate(({group,mode})=>{
    const c=canvas(1600,Math.ceil(group.length/4)*246).getContext('2d');
    for(let [i,n] of group.entries()){
     let q=mode==='cuts'?timeline.find(s=>s.end>n):timeline[n-1],t=mode==='cuts'?n:q.start+(q.end-q.start)*.64;
     filmFrame(t);
     let x=i%4*400,y=Math.floor(i/4)*246;
     c.drawImage(out,x,y,400,225);c.fillStyle='#161626';c.fillRect(x,y+225,400,21);c.font='14px Goth';c.fillStyle='#fff';c.fillText(n+' '+q.key+' '+q.lyric,x+6,y+241)
    }return c.canvas.toDataURL('image/jpeg',.92)
   },{group,mode});await save(mode+group[0],data)
  }return
 }
 if(mode==='still'){
  for(const t of args.map(Number))await save(t,await page.evaluate(t=>{filmFrame(t);return out.toDataURL('image/jpeg',.96)},t));
  return
 }
 throw Error('film.cjs atlas | sheet [shots] | cuts seconds | still seconds | test start count | film [sections] | mux | share | preview | stills');
 }finally{if(file!==undefined)fs.closeSync(file);await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
