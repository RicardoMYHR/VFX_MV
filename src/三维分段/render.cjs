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
const [mode,...args]=process.argv.slice(2),clock=()=>new Date().toTimeString().slice(0,8);
const ff=(...a)=>cp.execFileSync('ffmpeg',['-hide_banner','-nostdin','-loglevel','error','-y',...a],{stdio:'inherit',windowsHide:true});
const track=path.join(src,'三年？三行！！.mp3');

const clips=JSON.parse(read(tmp+'/clips.json'));
const selected=args.map(id=>clips[+id-1]);
if(!selected.length||!['film','review'].includes(mode)||selected.some(x=>!x))throw Error('Use node render.cjs review|film 3 4 [1 2 5 6]');
const writeClip=q=>{
 const sec=q.count/60, output=q.title+'_v1.mp4';
 ff('-r','60','-f','h264','-i',tmp+'/'+q.id+'.h264','-i',track,
 '-filter_complex','[1:a]aresample=48000,atrim=start_sample='+q.lo*800+':end_sample='+q.hi*800+',asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st='+(sec-.012)+':d=0.012[a]',
 '-map','0:v','-map','[a]','-map_metadata','-1','-c:v','copy','-bsf:v','h264_metadata=level=4.2','-c:a','aac','-b:a','320k','-movflags','faststart',path.join(__dirname,output))
};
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
   if(/^[1-6]\.(bin|json)$/.test(name))return r.fulfill({path:path.join(tmp,name),contentType:'application/octet-stream'});
   if(Object.hasOwn(assets,name))return r.fulfill({path:assets[name],contentType:'image/png'});
   return r.abort()
 });
 await page.goto(base);
 const core=['stage','type','cast','shots','answers','ink','kinetic'].map(x=>read(path.join(sample,x+'.js'))).join('\n');
 const scene=['book','verse','drop','interlude','finale'].map(x=>path.join(src,'全曲手书',x+'.js')).filter(f=>fs.existsSync(f)).map(read).join('\n');
 const clipScene=scene.replace('if(n===109){','if(false && n===109){')
   .replace('iris(958,559,41-27*u,3+u,lake)','iris(969,589,63-10*u,3+u,lake)');
 await page.addScriptTag({content:core+'\n'+clipScene+'\n'+read(path.join(__dirname,'plates.js'))});
 await page.evaluate(async({ids,timeline})=>{
   window.timeline=timeline;
   for(const [key,name] of [['Min','Serif'],['Goth','Sans']]){
    const font=new FontFace(key,'url('+name+')',{weight:'100 900'});document.fonts.add(await font.load())
   }
   const paths=Object.fromEntries(ids.map(id=>[id,id]));
   chars.length=1; // No large chorus glyphs in these shots. Keep a valid texture layer.
   if(typeof VideoEncoder==='undefined')throw Error('No WebCodecs');
   await init(paths)
 },{ids:[...new Set(selected.flatMap(q=>shots.slice(q.first-1,q.last).flatMap(s=>[s.bg,...s.cast])))],timeline:shots});
 const save=async(f,img)=>fs.writeFileSync(path.join(tmp,f+'.jpg'),Buffer.from(img.split(',')[1],'base64'));

 for(const job of selected){
   const {lo,hi,id}=job;
   await page.evaluate(async q=>loadPlate(q),job);
   if(mode==='review'){
    const pos={3:[.09,.43,.62,.91],4:[.24,.517,.6,.704,.8,.92],1:[.18,.46,.68,.91],2:[.12,.36,.61,.87],5:[.17,.43,.59,.83],6:[.04,.35,.56,.71,.81,.98]}[id];
    for(const bg of [false,true]){
     const sheet=await page.evaluate(({lo,hi,pos,bg})=>{
       const w=640,h=360,c=canvas(w*2,h*pos.length/2).getContext('2d');
       for(const [j,v] of pos.entries()){
        const f=lo+Math.floor((hi-lo)*v);filmFrame(f/60);
        c.drawImage(bg?B.canvas:out,(j%2)*w,Math.floor(j/2)*h,w,h)
       }
       return c.canvas.toDataURL('image/jpeg',.96)
     },{lo,hi,pos,bg});
     await save((bg?'bg':'test')+id,sheet)
    }
    continue
   }
   const output=tmp+'/'+id+'.h264',start=Date.now();
     file=fs.openSync(output+'.part','w');
     console.log(clock(),'clip',id,lo,hi);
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
     console.log(clock(),'OK',id,((hi-lo)*1000/(Date.now()-start)).toFixed(1)+' fps',fs.statSync(output).size);

   writeClip(job);
 }
 }finally{if(file!==undefined)fs.closeSync(file);await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
