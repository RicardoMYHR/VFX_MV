// Render the short tails needed to re-enter a long GOP on an independent frame.
// The original shot clock and V1 lightning are evaluated from their source files.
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

const clock=()=>new Date().toTimeString().slice(0,8);
const film=path.join(src,'全曲手书');
const vfx=path.join(src,'Niagara_Seven');
for(const id of ['material','panner'])assets['UE_'+id]=path.join(src,'Niagara_V1','raw',id+'.jpg');
for(const id of ['flame','flame2','flame3','flame4','arc','rain','spray','panel','curve','lifetime','cloud100','cloud200','cloud10100'])assets['UE_'+id]=path.join(vfx,'raw',id+'.jpg');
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
   if(Object.hasOwn(assets,name))return r.fulfill({path:assets[name],contentType:name.startsWith('UE_')?'image/jpeg':'image/png'});
   return r.abort()
 });
 await page.goto(base);
 const core=['stage','type','cast','shots','answers','ink','kinetic'].map(x=>read(path.join(sample,x+'.js'))).join('\n');
 const scene=['book','verse','drop','interlude','finale'].map(x=>path.join(film,x+'.js')).filter(f=>fs.existsSync(f)).map(read).join('\n');
 const hook=' for(const c of [B,A,F])c.restore();';
 if(scene.split(hook).length!==2)throw Error('Check book.js render hook');
 const patched=scene.replace(hook,' if(q.n===25)MV.draw(q,t,p);\n'+hook);
 await page.addScriptTag({content:core+'\n'+patched+'\n'+read(path.join(vfx,'paint.js'))});
 await page.evaluate(async({ids,timeline})=>{
   window.timeline=timeline;
   for(const [key,name] of [['Min','Serif'],['Goth','Sans']]){
    const font=new FontFace(key,'url('+name+')',{weight:'100 900'});document.fonts.add(await font.load())
   }
   const paths=Object.fromEntries(ids.map(id=>[id,id]));
   if(typeof addInk==='function')addInk();
   if(typeof VideoEncoder==='undefined')throw Error('No WebCodecs');
   await init(paths);MV.setup()
 },{ids:Object.keys(assets),timeline:shots});

 const jobs=[[2471,2480],[2582,2599],[3341,3439],[5681,5700],[8323,8438],[8766,8798],[10953,11015]];
 const startFrames=process.argv.slice(2).map(Number);
 for(const [lo,hi] of jobs){
   if(startFrames.length&&!startFrames.includes(lo))continue;
   const output=path.join(tmp,'return_'+lo+'_'+hi+'.h264'),start=Date.now();
   file=fs.openSync(output+'.part','w');
   console.log(clock(),'segment',lo,hi);
     await page.evaluate(async({lo,hi})=>{
       const config={codec:'avc1.64002a',width:1920,height:1080,framerate:60,bitrate:lo===2471?48000000:43000000,latencyMode:'realtime',bitrateMode:'variable',hardwareAcceleration:'prefer-hardware',avc:{format:'annexb'}};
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
     console.log(clock(),'OK',lo,((hi-lo)*1000/(Date.now()-start)).toFixed(1)+' fps',fs.statSync(output).size);

 }
 }finally{if(file!==undefined)fs.closeSync(file);await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
