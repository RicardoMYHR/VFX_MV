// One Blender camera sample per frame, a screen-printed shader and two artwork layers.
const W=1920,H=1080,pi=Math.PI,tau=2*pi,{sin,cos,exp,pow,sqrt,abs,min,max,floor}=Math;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,S=t=>sat(t)**2*(3-2*sat(t)),E=t=>1-(1-sat(t))**3,fade=(a,b,t)=>S((t-a)/(b-a));
const fall=(x,f=13)=>x<0?0:exp(-x*f);
const rnd=i=>{let x=sin(i*1.88639+8.741)*45891.481;return x-floor(x)};
function canvas(w=W,h=H){let e=document.createElement('canvas');e.width=w;e.height=h;return e}
const B=canvas().getContext('2d',{alpha:false}),F=canvas().getContext('2d'),out=canvas(),gl=out.getContext('webgl2',{powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:true,antialias:false});
const vHeader=`#version 300 es
precision highp float;
uniform float time,accent,hit,showCity,rollOut,freeze,chord,smear,lens,pulse;
uniform vec3 eye,camX,camY,look;
const vec3 root=vec3(-2.38,0.,3.23),along=vec3(.5,0.,-.8660254),across=vec3(-.8660254,0.,-.5);
const vec2 px=1./vec2(1920.,1080.);
const vec3 red=vec3(1.,.102,.032),ice=vec3(.01,.627,1.),champ=vec3(1.,.74,.325);
float sat(float x){return clamp(x,0.,1.);}
float noise(vec2 x){vec3 p=fract(x.xyx*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
`;
const worldVertex=vHeader+`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 obj;
out vec3 n,p,local;
flat out float mat;
out float distanceZ;
void main(){
   vec3 w=pos;
   mat=obj.x;
   vec3 delta=pos-root;
   float s=dot(delta,along),x=dot(delta,across),h=-delta.y;
   local=vec3(s,x,h);
   float t=min(10.98,time)+max(time-13.518,0.);
   if(obj.y==1.){
      float id=obj.z;
      float tick=fract((t-.135)*2.16667-id*.24);
      float tap=.5-.5*cos(tick*6.28318);
      float last=1.-smoothstep(.1,.65,abs(id-6.));
      w.y+=.095*tap+hit*.055;
      if(time>16.28)w.y+=last*(.21*smoothstep(16.51,16.78,time)-.21*smoothstep(16.87,17.15,time));
   }else if(obj.y==2.){
      float growth=smoothstep(0.,1.,showCity);
      float retract=1.-smoothstep(.05,.79,rollOut);
      float right=step(0.,x);
      float swing=sin(s*3.61-t*13.61+right*1.85);
      float high=.975+swing*.067+.046*hit;
      float curve=.177*sin(s*1.29+t*3.6);
      w+=across*curve*smoothstep(.73,3.4,h)*retract;
      float init=mix(smoothstep(.5,2.1,time-.046*s),smoothstep(2.25,3.6,time-.072*s),right);
      if(time<5.21)high*=.22+.78*init;
      if(rollOut>0.){
         float k=1.-retract;
         w+=along*(clamp(s,.14,7.8)-s)*k;
         w-=across*x*.94*k;
      }
      w.y*=high*growth*retract;
      if(rollOut>.789)w=vec3(0.,2500.,0.);
   }else if(obj.y==4.){
      w-=across*x*(1.-smoothstep(.15,.82,rollOut))*.895;
      w.y-=sin(s*6.8+t*8.)*.018;
   }else if(obj.y==3.){
      float ph=sin(1.3*s);
      w+=across*( .055*sin(s*2.+4.*t))+vec3(0.,.1*sin(x*3.+3.*t),0.);
      w+=along*ph*(1.-freeze)*.32;
   }
   // The rim bursts open in strips of six triangles; each strip keeps its shape.
   if(time>17.61){
     float id=floor(float(gl_VertexID)/18.);
     float phase=noise(vec2(id,18.2)),j=noise(vec2(id,7.8));
     float b=smoothstep(17.61+phase*.23,18.153+phase*.14,time);
     vec3 c=vec3(5.675,-2.18088,1.146);
     float a=(j-.5)*b*4.,co=cos(a),si=sin(a);
     vec3 r=w-c;
     vec2 xy=vec2(dot(r,camX),dot(r,camY));
     vec2 scatter=(mat2(co,si,-si,co)*xy-xy)+b*vec2(cos(j*84.),sin(j*84.))*(.49+2.06*phase);
     w+=camX*scatter.x+camY*scatter.y+b*(phase-.56)*look*2.1;
     if(b>.037+.56*j)mat=j<.18?3.:j<.52?7.:6.;
   }
   vec3 v=w-eye;
   float z=dot(v,look);
   gl_Position=vec4(dot(v,camX)*lens,dot(v,camY)*lens*1.77777778,z*1.000278-.050007,z);
   distanceZ=z;p=w;n=norm;
}`;
const worldFragment=vHeader+`
in vec3 n,p,local;
in float distanceZ;
flat in float mat;
out vec4 pixel;
void main(){
 vec3 v=normalize(eye-p),N=normalize(n);
 if(dot(N,v)<0.)N=-N;
 float s=local.x,x=local.y,h=local.z;
 float t=min(10.98,time)+max(0.,time-13.518);
 float h1=dot(N,normalize(vec3(-.49,-.41,.76)));
 float grazing=1.-abs(dot(N,v));
 vec3 R=reflect(-v,N);
 float env=R.z*.78-R.x*.27+R.y*.17;
 float flame=sin(s*1.9+.37*x+t*2.+h*.31)*.038;
 float f=env+flame;
 float bar=smoothstep(.57,.61,f)*(1.-smoothstep(.85,.9,f));
 float pale=smoothstep(.68,.71,f)*(1.-smoothstep(.74,.76,f));
 float nick=1.-smoothstep(.016,.048,abs(f+.43));
 float lit=step(-.28,f)*.28+step(.04,f)*.22+step(.33,f)*.38+bar*.45;
 float rim=smoothstep(.58,.92,grazing);
 float q=mat;
 vec3 a=vec3(.071,.033,.106);
 vec3 copper=mix(vec3(.21,.041,.102),vec3(1.,.39,.061),lit);
 copper=mix(copper,vec3(1.,.79,.36),bar*.89)+vec3(.39,.49,.42)*pale+champ*nick*.51;
 copper+=vec3(1.,.36,.04)*max(.0,-f-.41)*1.21;
 copper=mix(copper,vec3(.093,.052,.117),1.-smoothstep(.0,.081,abs(f+.19)));
 copper+=ice*pow(max(0.,dot(R,normalize(vec3(.6,.3,-.52)))),7.)*.93;
 vec3 c=copper;
 if(q==1.)c=copper*vec3(1.1,.52,.35)+red*.058;
 if(q==2.)c=a*.36+vec3(.031,.054,.12)*lit+bar*.09+nick*.19;
 if(q==3.)c=copper*vec3(1.15,1.46,1.64)+vec3(.114,.068,.012)+.28*pale;
 if(q==4.)c=mix(vec3(.094,.39,.58),vec3(.48,.855,.87),smoothstep(-.43,.45,h1))+.46*nick+.46*bar+ice*(.1+.61*hit);
 if(q==5.)c=red*1.44+champ*(.14+.5*hit);
 if(q==6.)c=ice*1.38+vec3(.19,.86,.89)*(.51+.58*hit);
 if(q==7.)c=vec3(.012,.085,.171)+ice*(.24*lit+.39*bar+.28*nick);
 if(q>=8.&&q<=12.){
   float side=step(0.,x);
   vec3 neon=mix(vec3(1.,.173,.034),vec3(.038,.57,1.),side);
   float plane=abs(dot(N,across));
   float u=mix(x,s,step(.57,plane));
   vec2 cell=vec2(u*13.,h*9.);
   vec2 g=fract(cell);
   float id=noise(floor(cell)+floor(x)*.358);
   vec3 tint=mix(vec3(.22,.025,.077),vec3(.014,.083,.216),side);
   c=mix(a*.52,tint,.36+(.15+.33*plane)*step(-.01,h1)+.21*step(0.,N.z));
   c+=neon*.12*step(.4,h1);
   if(q==8.)c*=.47;
   if(q>10.5)c=neon*(.23+.24*step(.0,h1))+.057;
   if(q==9.||q==10.){
      float flick=smoothstep(.41,.64,id+.22*sin(4.*t+floor(s*4.1)+h*.4));
      float pane=step(.18,g.x)*step(g.x,.83)*step(.14,g.y)*step(g.y,.62);
      float bump=pow(max(0.,cos((s-.33*h)*2.1-t*6.8)),9.);
      vec3 light=mix(neon,vec3(1.,.89,.66),step(.75,id)*.79);
      c+=pane*light*(.05+flick*(.14+.56*id+.54*bump))*(step(abs(N.y),.95));
      if(g.x>.97)c*=.6;
   }
   c+=neon*(.13+.31*hit)*rim;
 }else{
   if(q==13.)c=red*(.5+.76*lit)+champ*(bar+nick);
   if(q==15.)c=mix(vec3(.058,.022,.068),vec3(.87,.143,.013),.19+.38*lit)+bar*champ*.3;
   if(time>17.209&&q==15.)c=mix(c,vec3(.012,.047,.131),.39*smoothstep(17.28,17.94,time));
   if(q<5.||q>12.)c+=mix(champ,ice,.40+.42*sin(2.*s))*rim*.44;
 }
 if(time>=10.749&&time<12.595){
   c=mix(c,vec3(.06,.144,.285)+vec3(.66,.79,.93)*dot(c,vec3(.33,.52,.15)),.62*freeze);
 }
 float far=smoothstep(1.23,10.,distanceZ)*.72*(1.-smoothstep(.0,.58,rollOut));
 if(time>=16.287)far*=.12;
 c=mix(c,mix(vec3(.51,.142,.11),vec3(.14,.263,.532),smoothstep(-1.3,1.3,x))+.18*hit,far);
 pixel=vec4(c,distanceZ);
}`;
const quad=vHeader+`
out vec2 uv;
void main(){uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(uv*2.-1.,0.,1.);}`;
const combine=vHeader+`
uniform sampler2D world,back,front;
uniform float dark,flash,fx,hue;
in vec2 uv;
layout(location=0) out vec4 frag;
layout(location=1) out vec4 lit;
void main(){
  vec2 q=vec2(uv.x,1.-uv.y);
  vec3 b=texture(back,q).rgb;
  vec4 obj=texture(world,uv);
  vec3 c=b+obj.rgb;
  if(obj.a>0.0001){
    vec2 w=px*.94;
    float d1=texture(world,uv+vec2(w.x,0)).a,d2=texture(world,uv+vec2(0,w.y)).a;
    float d3=texture(world,uv-vec2(w.x,0)).a,d4=texture(world,uv-vec2(0,w.y)).a;
    float diff=max(max(d1,d2),max(d3,d4))-min(min(d1,d2),min(d3,d4));
    float edge=smoothstep(.015,.055,diff/(obj.a+.12));
    c=mix(obj.rgb,vec3(.017,.011,.071),edge*.72);
    c+=max(vec3(0.),obj.rgb-1.)*.6;
    c=mix(c,b,dark);
  }
  vec2 dots=mat2(.866,.5,-.5,.866)*gl_FragCoord.xy;
  float v=length(fract(dots/5.2)-.5);
  c*=1.-(.13+.11*dark)*(1.-smoothstep(.14,.27,v));
  vec4 f=texture(front,q);
  c=mix(c,f.rgb,f.a);
  float l=dot(c,vec3(.299,.57,.131));
  c=mix(c,vec3(.09,.061,.102)+(1.-l)*vec3(.94,.86,.72),hue);
  vec3 glow=mix(vec3(1.,.46,.16),vec3(.26,.7,1.),accent);
  c+=flash*(glow*.62+vec3(.57,.48,.45))*(1.34-.98*length(uv-.5));
  float val=max(.9*l,.54*l+.46*max(max(c.r,c.g),c.b));
  lit=vec4(c*smoothstep(.56,.96,val)*fx,1.);
  frag=vec4(c,1.);
}`;
const printPass=vHeader+`
uniform sampler2D image,blur;
uniform float split,shudder;
in vec2 uv;
out vec4 pixel;
vec3 spread(vec2 p,float k){
 vec2 d=px*.6*exp2(k);
 return (textureLod(blur,p+d,k).rgb+textureLod(blur,p-d,k).rgb+textureLod(blur,p+d*vec2(1,-1),k).rgb+textureLod(blur,p+d*vec2(-1,1),k).rgb)*.25;
}
void main(){
  vec2 d=uv-.5;float r=dot(d,d);
  vec2 q=.5+d*(.998-.015*r-.002*shudder);
  q+=px*shudder*vec2(sin(time*81.),cos(time*97.))*3.;
  vec2 offs=px*(.94+split*11.+r*2.)*d;
  vec3 c=vec3(texture(image,q+offs).r,texture(image,q).g,texture(image,q-offs).b);
  if(smear>.01){
    vec3 m=vec3(0.);for(int i=0;i<8;i++)m+=texture(image,q-d*float(i)*.0073*smear).rgb;
    c=mix(c,m*.125,sqrt(smear)*.72);
  }
  c+=spread(q,1.8)*.18+spread(q,3.1)*.17+spread(q,4.65)*.25+spread(q,5.65)*.30+spread(q,7.)*.36;
  c=min(c,vec3(.73))+.27*(1.-exp(-max(c-.73,vec3(0.))*3.7));
  c*=1.-.52*r;
  float grain=noise(gl_FragCoord.xy+floor(time*36.)*17.05)-.5;
  float paper=noise(floor(gl_FragCoord.xy*.52))-.5;
  c+=grain*.049+paper*.027;
  pixel=vec4(c,1.);
}`;
function shader(vs,fs){
 let p=gl.createProgram();
 for(let [type,source]of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  let sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)
 }gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
}
function tex(full=false,mip=false){
 let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(full)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,W,H,0,gl.RGBA,gl.HALF_FLOAT,null);
 return t
}
function target(...ts){
 let fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 ts.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));
 gl.drawBuffers(ts.map((_,i)=>gl.COLOR_ATTACHMENT0+i));
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('HDR framebuffer');
 return fb
}
function geometryFB(){
 let fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 for(let [k,fmt] of [[gl.COLOR_ATTACHMENT0,gl.RGBA16F],[gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24]]){
   let rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
   gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,fmt,W,H);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,k,gl.RENDERBUFFER,rb)
 }
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('MSAA framebuffer');
 return fb
}
function material(p,fx,images={}){
 gl.useProgram(p);
 for(let [key,v]of Object.entries(fx)){
   let u=gl.getUniformLocation(p,key);if(u===null)continue;
   if(typeof v==='number')gl.uniform1f(u,v);else gl.uniform3fv(u,v)
 }
 Object.entries(images).forEach(([key,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(gl.getUniformLocation(p,key),i)})
}
let art={},rig,beats,vao,makeStage,inkStage,finishStage,city,sky,actors,sceneTex,lighting,gBuffer,parts,post;
let drawFlight;
async function openShow(ids){
 if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('HDR unavailable');
 gl.getExtension('OES_texture_float_linear');
 console.log(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL));
 makeStage=shader(worldVertex,worldFragment);inkStage=shader(quad,combine);finishStage=shader(quad,printPass);
 const data=await (await fetch('mesh')).arrayBuffer();rig=await (await fetch('rig')).json();beats=await (await fetch('beats')).json();
 await Promise.all(ids.map(async k=>{const im=new Image();im.src=k;await im.decode();art[k]=im}));
 vao=gl.createVertexArray();gl.bindVertexArray(vao);
 let vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
 gl.bindVertexArray(null);
 city=tex(true);sky=tex();actors=tex();sceneTex=tex(true);lighting=tex(true,true);
 gBuffer=geometryFB();parts=target(city);post=target(sceneTex,lighting);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 if(typeof loadFlight==='function')drawFlight=await loadFlight();
 gl.viewport(0,0,W,H);prepare();
}
function frame(i){
 const t=i/60;let q=rig.frames[i],hit=0;
 for(const [s,amp]of beats.hits)hit=max(hit,amp*fall(t-s,13));
 const off=fade(10.749,11.019,t)*(1-fade(12.57,12.66,t));
 const fx={time:t,hit:hit*(1-off),eye:q.slice(0,3),camX:q.slice(3,6),camY:q.slice(6,9),look:q.slice(9,12),lens:q[12],
   showCity:1,rollOut:fade(13.62,14.75,t),freeze:off,dark:0,accent:.48,flash:0,hue:0,split:hit*.14,smear:0,shudder:hit*.25,fx:1.02};
 for(let c of [B,F]){c.resetTransform();c.clearRect(0,0,W,H);c.save()}
 paint(t,fx);
 for(let c of [B,F])c.restore();
 gl.activeTexture(gl.TEXTURE0);
 for(let [texture,ctx] of [[sky,B],[actors,F]]){
   gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ctx.canvas)
 }
 gl.bindFramebuffer(gl.FRAMEBUFFER,gBuffer);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(fx.dark<.999){
   gl.bindVertexArray(vao);material(makeStage,fx);
   for(let [name,start,count] of rig.objects){
      if(/Boulevard|Railway/.test(name)&&fx.rollOut>.789)continue;
      if(name.includes('Skyline')&&(t<13.88||t>=16.287))continue;
      if(name.includes('Freeze')&&!(t>=10.749&&t<12.595))continue;
      gl.drawArrays(gl.TRIANGLES,start,count)
   }
   gl.bindVertexArray(null);
   if(drawFlight)drawFlight(i,fx)
 }
 gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,gBuffer);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,parts);
 gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 gl.bindFramebuffer(gl.FRAMEBUFFER,post);material(inkStage,fx,{world:city,back:sky,front:actors});gl.drawArrays(gl.TRIANGLES,0,3);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,lighting);gl.generateMipmap(gl.TEXTURE_2D);
 material(finishStage,fx,{image:sceneTex,blur:lighting});gl.drawArrays(gl.TRIANGLES,0,3);
 if(i%120===0){let status=gl.getError();if(status)throw Error('GL status '+status)}
}
