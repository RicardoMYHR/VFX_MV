// Blender bakes evaluated object-space triangles, world transforms and camera projection at 60 Hz.
const plateSurface=canvas(), gpu=plateSurface.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
const pxProgram=gpu.createProgram();
function attachStage(kind,source){
 const shader=gpu.createShader(kind);gpu.shaderSource(shader,source);gpu.compileShader(shader);
 if(!gpu.getShaderParameter(shader,gpu.COMPILE_STATUS))throw Error(gpu.getShaderInfoLog(shader));
 gpu.attachShader(pxProgram,shader)
}
attachStage(gpu.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 xyz;
layout(location=1) in vec3 pigment;
uniform mat4 vp,model;
uniform int layer,shot;
out vec3 wc;
out vec3 paint;
void main(){
 vec4 p=model*vec4(xyz,1.);
 wc=p.xyz;paint=pigment;
 if(layer==1){
  p.xy+=vec2(.48,.23)*p.z;
  p.z=shot==4?-.15:0.;
 }
 gl_Position=vp*p;
}`);
attachStage(gpu.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp int;
in vec3 wc;
in vec3 paint;
uniform int layer,shot,part;
uniform float age;
out vec4 frag;
void main(){
 if(shot==1){
   float a=(age*2.017-.46*float(part))/.54;
   float along=clamp((wc.x+6.9)/13.7+.028*abs(wc.y-.217*wc.x-1.387+1.896*float(part)),0.,1.);
   float reveal=1.-pow(1.-clamp(a,0.,1.),3.);
   if(along>reveal+.065*reveal || a<=0.)discard;
 }
 vec3 n=normalize(cross(dFdx(wc),dFdy(wc)));
 float k=dot(n,normalize(vec3(-.54,-.27,.85)));
 vec3 p=paint;
 if(layer==1){if(wc.z<.001)discard;frag=vec4(.18,.24,.32,1.);return;}
 if(shot==3){
   float glow=smoothstep(.61,.93,p.r);
   float fade=smoothstep(1.,21.,wc.y);
   float reach=clamp(1.-abs(wc.x)*.20,0.,1.);
   float pools=pow(.5+.5*cos(wc.y*1.05),4.);
   p*=.82+.19*k;
   p+=vec3(.31,.165,.06)*glow*(.8+.15*sin(wc.y*4.+age*5.));
   p+=vec3(.12,.069,.026)*pools*(1.-reach);
   p+=vec3(.09,.075,.075)*step(wc.z,.03)*reach;
   p=mix(p,vec3(.84,.64,.47),.73*fade);
 }else if(shot==4||shot==6||shot==1){
   float edge=smoothstep(-.7,.91,k);
   float light=.70+.29*edge;
   p=p*light+vec3(.0,.047,.090)*(1.-edge);
   if(shot==4){
      p*=.89+.11*smoothstep(-.09,.33,wc.z);
      if(wc.z<-.24)p=mix(p,vec3(.94,.89,.82),smoothstep(-.24,-2.45,wc.z));
   }
   if(shot==1)p+=.041;
 }else if(shot==5){
   p*=.93+.065*k;
   p=mix(p,vec3(.98,.87,.73),.57*smoothstep(1.,19.,wc.y));
 }else{
   p*=.88+.16*k;
 }
 frag=vec4(p,1.);
}`.replace('smoothstep(-.24,-2.45,wc.z)','(1.-smoothstep(-2.45,-.24,wc.z))'));
gpu.linkProgram(pxProgram);
if(!gpu.getProgramParameter(pxProgram,gpu.LINK_STATUS))throw Error(gpu.getProgramInfoLog(pxProgram));
gpu.useProgram(pxProgram);gpu.enable(gpu.DEPTH_TEST);
const uni=Object.fromEntries(['vp','model','age','layer','shot','part'].map(s=>[s,gpu.getUniformLocation(pxProgram,s)]));
let scene3=null,clipFrame,clipTime;
async function loadPlate(job){
 const [info,bin]=await Promise.all([fetch(job.id+'.json').then(r=>r.json()),fetch(job.id+'.bin').then(r=>r.arrayBuffer())]);
 if(scene3)for(const p of scene3.items)for(const b of [p.v,p.c])gpu.deleteBuffer(b);
 const slice=([i,n])=>new Float32Array(bin,i*4,n);
 const bind=a=>{let v=gpu.createBuffer();gpu.bindBuffer(gpu.ARRAY_BUFFER,v);gpu.bufferData(gpu.ARRAY_BUFFER,slice(a),gpu.STATIC_DRAW);return v};
 for(const p of info.items){p.v=bind(p.base);p.c=bind(p.col)}
 scene3={...job,...info,slice};
 if(job.count!==info.camera.length)throw Error('wrong camera range');
}
function surface(pass){
 const {camera,items,id,slice}=scene3;
 gpu.clearColor(0,0,0,0);gpu.clear(gpu.COLOR_BUFFER_BIT|gpu.DEPTH_BUFFER_BIT);
 gpu.uniformMatrix4fv(uni.vp,false,camera[clipFrame]);
 gpu.uniform1i(uni.shot,id);gpu.uniform1i(uni.layer,pass);gpu.uniform1f(uni.age,clipTime);
 for(const [index,p] of items.entries()){
   gpu.uniform1i(uni.part,index);
   gpu.uniformMatrix4fv(uni.model,false,p.keys[clipFrame]);
   for(const [i,v] of [p.v,p.c].entries()){
     gpu.bindBuffer(gpu.ARRAY_BUFFER,v);gpu.enableVertexAttribArray(i);
     if(!i&&p.deform)gpu.bufferSubData(gpu.ARRAY_BUFFER,0,slice(p.deform[clipFrame]));
     gpu.vertexAttribPointer(i,3,gpu.FLOAT,false,0,0)
   }
   gpu.drawArrays(gpu.TRIANGLES,0,p.base[1]/3)
 }
 if(gpu.isContextLost())throw Error('plate context lost');
}
function overPlate(alpha=1,blur=0,mode='source-over',x=0,y=0){
 B.save();B.globalCompositeOperation=mode;B.globalAlpha=clamp(alpha);
 if(blur)B.filter='blur('+blur+'px)';B.drawImage(plateSurface,x,y);B.restore()
}
const oldScenic=scenic,oldFilm=filmFrame;
filmFrame=function(t){
 clipFrame=Math.round(t*60)-scene3.lo;clipTime=clipFrame/(scene3.count-1);
 if(clipFrame<0||clipFrame>=scene3.count)throw Error('outside approved shot');
 oldFilm(t)
};
function fieldColor(a,b){
 const g=B.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);
 B.fillStyle=g;B.fillRect(0,0,W,H)
}
scenic=function(id,...rest){
 const shot=scene3.id,u=clipTime;
 if(shot===3){
   fieldColor('#161a2c','#e5a771');haze(B,952,500,563,'#ffc478',.85);
   surface(0);overPlate();overPlate(.25,12,'screen');
   haze(B,967,508,342,'#ffc78a',.41);
   for(let j=0;j<64;j++){
     let v=rnd(j+5),x=960+(rnd(j+79)-.5)*(800+u*420),y=rnd(j+171)*1100-u*123;
     disc(B,x,y,.7+v*2,'#ffde9f92')
   }
 }else if(shot===4){
   fieldColor('#fff5df','#e7dfcc');
   for(let j=0;j<52;j++){
    const y=240+j*30;
    pathLine(B,[-30,y,1970,y+320],'#61758418',1.3);
    pathLine(B,[0,y+104,1960,y-787],'#61758416',1.1)
   }
   surface(1);overPlate(.19,17,'multiply',6,15);overPlate(.13,3,'multiply',5,6);
   surface(0);overPlate();
   // A soft paper wash keeps the left lyric readable after the model has folded.
   if(u>.45)haze(B,467,523,541,'#fff3df',.38*smooth((u-.45)/.035));
 }else extraPlate(shot,u,id,rest)
};

function extraPlate(shot,u,id,rest){
 if(shot===1){
   fieldColor('#fff5df','#f3e6d3');
   surface(1);overPlate(.18,11,'multiply',6,12);
   surface(0);overPlate(.87);
 }else if(shot===2){
   fieldColor('#0c1122','#162236');
   haze(B,829,470,525,'#3969a4',.17);
   for(let j=0;j<67;j++){
    const x=rnd(j+31)*1920-48*u,y=rnd(j+142)*1080;
    disc(B,x,y,.5+1.2*rnd(j+404),'#ffe4ba8a')
   }
   surface(0);overPlate(.55,11,'lighter');overPlate(.69,4,'lighter');overPlate();
   const vp=scene3.camera[clipFrame],m=scene3.items[1].keys[clipFrame];
   const v=i=>vp[i]*m[12]+vp[i+4]*m[13]+vp[i+8]*m[14]+vp[i+12];
   const x=(1+v(0)/v(3))*960,y=(1-v(1)/v(3))*540;
   haze(B,x,y,94,'#ff8e25',.72*smooth(u/.14)*smooth((1-u)/.23))
 }else if(shot===5){
   // Place the two background birds in the open strip over the hands.
   fieldColor('#ffdbb9','#ffdfb8');
   const m=art[id];
   B.drawImage(m,m.width*.30,m.height*.052,m.width*.54,m.height*.41,692,25,640,273);
   const g=B.createLinearGradient(0,645,0,1080);
   g.addColorStop(0,'#ffe0b800');g.addColorStop(.48,'#ffe1bc');g.addColorStop(.57,'#f8d6b3');g.addColorStop(.65,'#b4bcca');g.addColorStop(1,'#a2b0be');
   B.fillStyle=g;B.fillRect(0,640,W,440);
   surface(0);overPlate(.88);
   const line=913;
   B.fillStyle='#a4b9c9';B.fillRect(0,line,W,H-line);
   B.save();B.globalAlpha=.48;
   for(let y=line;y<H;y+=3){
     const dx=sin(y*.17+u*7)*7+sin(y*2.87-u*4)*8;
     B.drawImage(plateSurface,0,line-(y-line)*.78-2,W,3,dx,y,W,3)
   }
   B.restore();
   for(let j=0;j<206;j++){
     const x=rnd(j+587)*2048+24*sin(j+5*u)-80,y=line+rnd(j+89)*166;
     pathLine(B,[x,y,x+3+71*rnd(j+3),y],j%3?'#fff1cc81':'#778fa764',.8+rnd(j+103))
   }
   haze(B,952,860,353,'#ffe9c7',.38)
 }else if(shot===6){
   fieldColor('#fff3d3','#f8ecd7');
   const s=smooth((u-.445)/.30),a=1-smooth((u-.46)/.20);
   if(s>0)oldScenic('S01',1.14-.1*smooth((u-.5)*2),0,0,s);
   if(a>0){
     surface(1);overPlate(.18*a,14,'multiply',6,9);overPlate(.15*a,3,'multiply');
     surface(0);overPlate(a)
   }
   const line=smooth((u-.378)/.28)*(1-smooth((u-.73)/.25));
   if(line>0)penStroke(B,969-307*line,589+202*line,969+483*line,589-316*line,'#a83c329c',2.6,1)
 }
}
