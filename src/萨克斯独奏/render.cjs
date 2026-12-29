const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
process.chdir(__dirname);
const tmp='.cache',read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const v2=process.argv.includes('--v2');
const [mode,...args]=process.argv.slice(2).filter(s=>s!=='--v2'), ids=['M05','M26','M27','M28','F05','F14','F15','F26','F27','M15','M18','F18'];
const manifest=JSON.parse(read('../立绘扩充/manifest.json')).poses;
const src={mesh:'.cache/mesh.bin',rig:'.cache/rig.json',beats:'beats.json',S28:'../全曲场景/背景/S28.png'};
if(v2)Object.assign(src,{flightInfo:tmp+'/flight.json',flightMesh:tmp+'/flight.bin'});
for(const id of ids)src[id]='../立绘扩充/'+manifest.find(q=>q.id===id).file;
const config={width:1920,height:1080}, movie=v2?'.cache/solo_v2.h264':'.cache/solo.h264';
function ff(...args){cp.execFileSync('ffmpeg',['-nostdin','-hide_banner','-v','error','-y',...args],{stdio:'inherit',windowsHide:true})}
const name=v2?'双人指挥_萨克斯独奏_v2.mp4':'双人指挥_萨克斯独奏_v1.mp4';
if(mode==='share'){
 ff('-i',name,'-map','0:v:0','-map','0:a:0','-map_metadata','-1',
    '-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','16M','-bufsize','20M',
    '-threads','12','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709',
    '-color_trc','bt709','-c:a','copy','-movflags','+faststart',v2?'双人指挥_萨克斯独奏_v2_播放版.mp4':'双人指挥_萨克斯独奏_播放版.mp4');
 process.exit()
}
if(mode==='flight' && v2){
 // Let viewers hear the previous downbeat and see the transition into the held city.
 ff('-ss','4.75','-i',name,'-t','7','-map','0:v:0','-map','0:a:0','-map_metadata','-1',
    '-c:v','libx264','-preset','veryfast','-crf','18','-maxrate','24M','-bufsize','26M',
    '-threads','12','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709',
    '-color_trc','bt709','-af','afade=t=in:st=0:d=0.007,afade=t=out:st=6.965:d=0.035',
    '-c:a','aac','-b:a','256k','-movflags','+faststart','穿城光轨_v2_7秒.mp4');
 process.exit()
}
if(mode==='picks'){
 const picks=v2?[5.56,6.27,6.67,7.18,7.51,8.45,9.19,9.63,10.15]:[1.02,2.71,4.64,5.44,11.36,14.19,15.35,16.76,17.84];
 for(const [i,t] of picks.entries()){
  ff('-ss',String(t),'-i',name,'-frames:v','1','-vf','scale=544:306:flags=lanczos',tmp+'/pick'+i+'.png')
 }
 ff('-i',tmp+'/pick%d.png','-vf','tile=3x3:padding=4:color=0x090b1c','-q:v','1','-frames:v','1',v2?'穿城光轨_v2.jpg':'独奏选帧.jpg');
 process.exit()
}
if(mode==='mux'){
 ff('-fflags','+genpts','-r','60','-f','h264','-i',movie,'-ss','115.35','-i','../三年？三行！！.mp3',
 '-map','0:v:0','-map','1:a:0','-map_metadata','-1',
 '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','veryfast','-crf','15','-threads','12','-ar','48000','-c:a','aac','-b:a','320k','-af','afade=t=in:st=0:d=0.005,afade=t=out:st=19.270:d=0.013','-t','19.283333','-movflags','+faststart',name);process.exit()
}
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,chromiumSandbox:true,args:['--enable-gpu','--enable-webgl','--use-angle=d3d11','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--enable-accelerated-video-encode']})
 let file;
 try{
 const page=await browser.newPage({viewport:config});page.on('pageerror',e=>console.error(e));page.on('console',m=>{if(!/ReadPixels|readback/.test(m.text()))console.log(m.text())});
 const base='http://127.0.0.1:8157/';
 await page.route('**/*',async r=>{
   const req=r.request(),u=req.url();if(!u.startsWith(base))return r.abort();
   const name=u.slice(base.length);
   if(!name)return r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8">'});
   if(name==='write'&&req.method()==='POST'&&file!==undefined){
     fs.writeFileSync(file,req.postDataBuffer());return r.fulfill({status:200,body:'ok'});
   }
   if(Object.hasOwn(src,name))return r.fulfill({path:path.resolve(src[name])});
   return r.abort()
 });
 await page.goto(base);
 await page.addScriptTag({content:['theater.js','stage.js',...(v2?['flight.js']:[])].map(read).join('\n')});
 await page.evaluate(async ids=>await openShow(ids),ids.concat('S28'));
 if(mode==='stills'||mode==='sheet'){
 const times=args.map(Number);
 if(mode==='sheet'&&!args.length)times.push(.25,.8,1.91,2.95,3.62,4.45,5.4,6.75,7.28,7.85,8.98,10.41,11.47,12.34,12.91,13.65,13.98,14.5,15.33,16.34,16.85,17.43,18.53,19.21);
 const step=mode==='sheet'?times.length:1;
 for(let i=0;i<times.length;i+=step){
 const content=await page.evaluate(({ts,mode})=>{
   let c=canvas(4*480,Math.ceil(ts.length/4)*270).getContext('2d');
   for(const [j,t] of ts.entries()){
    frame(Math.round(t*60));
    if(mode==='stills')return out.toDataURL('image/jpeg',.972);
    c.drawImage(out,(j%4)*480,Math.floor(j/4)*270,480,270)
   }return c.canvas.toDataURL('image/jpeg',.946)
 },{ts:times.slice(i,i+step),mode});
 fs.writeFileSync(tmp+'/'+(mode==='sheet'?'sheet':times[i])+'.jpg',Buffer.from(content.split(',')[1],'base64'))
 }
 }else if(mode==='film'){
 file=fs.openSync(movie+'.part','w');
 await page.evaluate(async()=>{
  const config={codec:'avc1.64002a',width:1920,height:1080,framerate:60,bitrate:66000000,latencyMode:'realtime',bitrateMode:'variable',hardwareAcceleration:'prefer-hardware',avc:{format:'annexb'}};
  if(!(await VideoEncoder.isConfigSupported(config)).supported)config.hardwareAcceleration='no-preference';
  let error,count=0,chunks=[];
  const encoder=new VideoEncoder({output:chunk=>{let b=new Uint8Array(chunk.byteLength);chunk.copyTo(b);chunks.push(b);count++},error:e=>{error=e}});
  encoder.configure(config);
  const send=async()=>{if(!chunks.length)return;let body=new Blob(chunks);chunks=[];if(!(await fetch('write',{method:'POST',body})).ok)throw Error('output')};
  let start=performance.now();
  for(let i=0;i<1157;i++){
    if(error)throw error;if(gl.isContextLost())throw Error('context lost');
    frame(i);
    const f=new VideoFrame(out,{timestamp:Math.round(i*1e6/60),duration:16667});
    encoder.encode(f,{keyFrame:i%120===0});f.close();
    if(encoder.encodeQueueSize>6)await new Promise(res=>encoder.addEventListener('dequeue',res,{once:true}));
    if(chunks.length>=24)await send();
    if(i%150===149)console.log(i+1,'frames at',Math.round((i+1)*1000/(performance.now()-start)),'fps')
  }
  await encoder.flush();if(error)throw error;encoder.close();await send();
  if(count!==1157)throw Error('encoded '+count);console.log('complete',count)
 });
 fs.closeSync(file);file=undefined;fs.renameSync(movie+'.part',movie)
 }else throw Error('Use sheet | stills times | film | mux | share | picks | flight --v2');
 } finally{if(file!==undefined)fs.closeSync(file);await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
