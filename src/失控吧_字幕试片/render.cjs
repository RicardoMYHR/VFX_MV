// Run from the VFX_MV project. Only reads the original song and PNG artwork.
const fs = require("node:fs"), path = require("node:path"), {spawn}=require("node:child_process");
const {once}=require("node:events");
const { chromium }=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const root=path.resolve(__dirname,".."),cache=path.join(__dirname,'.cache');
fs.mkdirSync(cache,{recursive:true});
const cast=process.env.MV_CAST || path.join(__dirname,'原画');
const data=(p,mime='image/png')=>'data:'+mime+';base64,'+fs.readFileSync(p).toString('base64');
const assets={boy:data(path.join(cast,'boy_unleash.png')),girl:data(path.join(cast,'girl_shout.png'))};
const roles=JSON.parse(fs.readFileSync(path.join(root,'立绘扩充/manifest.json'),'utf8').replace(/^\uFEFF/,'')).poses;
for(const id of ['M05','M13','M18','F19','F23']){
  assets[id]=data(path.join(root,'立绘扩充',roles.find(p=>p.id===id).file));
}
for(const id of ['S19'])assets[id]=data(path.join(root,'全曲场景/背景',id+'.png'));
const fonts=['Serif','Sans'].map(x=>data('C:/Windows/Fonts/Noto'+x+'SC-VF.ttf','font/ttf'));
const sources=['stage.js','type.js','cast.js','shots.js','answers.js','ink.js','kinetic.js'].map(x=>fs.readFileSync(path.join(__dirname,x),'utf8')).join('\n');
const args=process.argv.slice(2);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,chromiumSandbox:true,args:['--enable-gpu','--enable-webgl','--use-angle=d3d11','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 let enc;
 try{
  const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
  await page.route('**/*',r=>r.abort());page.on('pageerror',e=>console.error('page',e.message));
  page.on('console',m=>{if(!m.text().includes('ReadPixels'))console.log(m.text())});
  await page.addScriptTag({content:sources});
  if(args[0]=='probe')return console.log(await page.evaluate(()=>{let g=document.createElement('canvas').getContext('webgl2');return [g?.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),g?.getSupportedExtensions()]}));
  const t0=Date.now();
  for(const [i,font] of fonts.entries())await page.evaluate(async({i,font})=>{let face=new FontFace(['Min','Goth'][i],'url('+font+')',{weight:'100 900'});document.fonts.add(await face.load());}, {i,font});
  await page.evaluate(async a=>await init(a),assets);
  const movie=args[0]==='film',fps=+(args[1]||60);
  if(movie){
    const argsEnc=['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-ss','81','-t','10','-i',path.join(root,'三年？三行！！.mp3'),'-map','0:v:0','-map','1:a:0','-map_metadata','-1','-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf','15','-preset','fast','-threads','8','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','288k','-ar','48000','-af','afade=t=in:st=0:d=0.006,afade=t=out:st=9.982:d=0.018','-t','10','-movflags','+faststart',path.join(__dirname,args[2]||'失控吧_01m21-01m31_v3.mp4')];
    enc=spawn('ffmpeg',argsEnc,{windowsHide:true,stdio:['pipe','ignore','inherit']});
    enc.stdin.on('error',console.error);
  }
  const times=movie?Array.from({length:fps*10},(_,i)=>81+i/fps):args.map(Number);
  for(let i=0;i<times.length;i++){
    const t=times[i];
    const img=Buffer.from(await page.evaluate(([t,m])=>{draw(t);if(gl.isContextLost())throw Error('WebGL context lost');return out.toDataURL(m?'image/jpeg':'image/png',.985).split(',')[1]},[t,movie]),'base64');
    if(!img.length)throw Error('Empty frame');
    if(enc){if(!enc.stdin.write(img))await once(enc.stdin,'drain')}
    else fs.writeFileSync(path.join(cache,t+'.png'),img);
    if(i%30===0||i==times.length-1)console.log(i+1,'/',times.length,'time',t.toFixed(3),((Date.now()-t0)*.001).toFixed(1)+'s');
  }
  if(enc){enc.stdin.end();const [code]=await once(enc,'close');if(code!==0)throw Error('ffmpeg exit '+code)}
 }finally{if(enc&&!enc.stdin.writableEnded)enc.stdin.end();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
