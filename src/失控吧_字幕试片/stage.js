// Canvas artwork feeds a linear, high-range two-attachment WebGL compositor.
const W=1920,H=1080,PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos,exp=Math.exp,pow=Math.pow;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3, smooth=x=>clamp(x)**2*(3-2*clamp(x));
function canvas(w=W,h=H){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const B=canvas().getContext('2d',{alpha:false}),A=canvas().getContext('2d'),F=canvas().getContext('2d');
const art={},out=canvas(),gl=out.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
const vert=`#version 300 es
out vec2 uv;
void main(){uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(2.*uv-1.,0.,1.);}`;
const pre=`#version 300 es
precision highp float;
in vec2 uv;
uniform float T,blue,slam,depth,flash;
uniform vec2 sun;
const vec2 res=vec2(1920.,1080.),px=1./res;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);}
float lum(vec3 c){return dot(c,vec3(.27,.57,.16));}
vec3 accent(){return mix(vec3(1.,.23,.052),vec3(.058,.61,1.),blue);}
vec3 fire(){return mix(vec3(1.,.76,.34),vec3(.48,.98,1.),blue);}
`;
const composite=pre+`
uniform sampler2D backdrop,portrait,fore,field,inkMap;
uniform vec4 glyph,pose;
uniform vec3 spill;
layout(location=0) out vec4 scene;
layout(location=1) out vec4 lights;
float alphaAt(vec2 q,float lod){return smoothstep(.06,.96,textureLod(portrait,q,lod).a);}
// Occlusion is evaluated against the cast alpha. Keep trails strictly behind
// the leading plate, and keep registration colour out of facial midtones.
uniform vec4 plate,accents;
uniform vec2 pivot;
uniform float paper;
float matte(vec2 coords,float level){
 if(any(lessThan(coords,vec2(0.)))||any(greaterThan(coords,vec2(1.))))return 0.;
 return smoothstep(.20,.76,textureLod(portrait,coords,level).a);
}
vec2 shifted(vec2 pos,float z,vec2 offset){
 return ((pos-pivot-offset)/z+pivot)*px;
}
vec3 printShadow(vec3 bg,vec2 pos,vec3 warm,vec3 lite){
 vec2 q=pos*px;
 float pulse=accents.z,dir=accents.w;
 vec2 offset=plate.xy;
 vec2 outer=shifted(pos,plate.z,offset);
 vec2 inner=shifted(pos,mix(1.,plate.z,.54),offset*.49);
 vec2 farEdge=shifted(pos,mix(1.,plate.z,1.43),offset*1.46);
 float a=matte(outer,1.22),b=matte(inner,.95),farA=matte(farEdge,1.45);
 float side=matte(outer+px*vec2(dir*-3.,-2.),.72);
 float contour=abs(a-side);
 float stripe=step(.71,fract((pos.x*.47-pos.y*.88)*.108+T*2.5));
 float dots=1.-smoothstep(.13,.27,length(fract(mat2(.8,.6,-.6,.8)*pos*.123)-.5));
 vec3 opposite=mix(vec3(.065,.89,1.),vec3(1.,.117,.48),blue);
 vec3 paint=mix(vec3(1.,.078,.016),vec3(.045,.265,1.),blue);
 vec3 dark=vec3(.019,.011,.062)+warm*.036;
 vec3 silhouette=mix(dark,paint,.62+.19*cos(pos.y*.009-T*5.));
 silhouette*=1.-dots*.46;
 vec3 s=bg;
 // Fade offsets precisely where a shadow could read as extra fingers.
 float hand=mix(smoothstep(1325.,1515.,pos.x),1.-smoothstep(1080.,1245.,pos.x),blue);
 float strength=plate.w;
 if(glyph.z>1.)strength*=1.-hand*(1.-smoothstep(550.,860.,pos.y))*.97;
 if(glyph.z<1.&&blue>.5&&pivot.x>1350.)strength*=.09+.91*smoothstep(1190.,1460.,pos.x);
 s=mix(s,opposite,farA*strength*(.32+.58*stripe)*(.19+.68*pulse));
 s=mix(s,silhouette,a*strength*(.78+.18*pulse));
 s+=lite*contour*strength*(.59+pulse*.51);
 s=mix(s,dark+paint*.045*stripe,b*strength*(.91+.08*pulse));
 // Independent red and cyan edge plates register again in the first few frames.
 float split=accents.y;
 if(glyph.z>1.)split*=1.-hand*.64;
 vec2 v=px*vec2(dir*split,split*-.39);
 float c1=matte(q-v,1.14),c2=matte(q+v,1.14);
 float border=matte(q,2.22);
 float line=smoothstep(.018,.24,border);
 vec3 keyline=mix(mix(warm,lite,.72),vec3(1.,.98,.90),paper);
 s=mix(s,keyline,line*.87*accents.x);
 s+=keyline*line*(.14+.25*pulse);
 s=mix(s,opposite,c2*(.31+.62*pulse));
 s=mix(s,paint,c1*(.27+.71*pulse));
 return s;
}
vec3 letter(vec2 pos,vec3 base){
    vec2 q=pos-glyph.xy;
    q=mat2(cos(glyph.w),-sin(glyph.w),sin(glyph.w),cos(glyph.w))*q;
    q.x+=q.y*.058+sin(.024*q.y+14.*T)*3.1+sin(.013*q.y+7.5*T)*4.5;
    q.y+=sin(.018*q.x+10.*T)*2.2;
    vec2 u=q/glyph.z+.5;
    float dist=(texture(field,u).r-.5)*glyph.z*.42;
    float back=(texture(field,u-vec2(15.,22.)/glyph.z).r-.5)*glyph.z*.42;
    float sz=glyph.z/1440.;
    float r=dist/sz,b=back/sz;
    vec3 tint=accent();
    float wave=.46+.28*sin(.009*q.x-.014*q.y+T*6.)+.22*cos(.015*q.x+.004*q.y-T*4.);
    float slit=exp(-abs(q.y+.143*q.x-460.*sin(T*4.15))*.017);
    vec3 deep=mix(vec3(.24,.018,.013),vec3(.023,.022,.225),blue);
    vec3 body=mix(deep,mix(vec3(1.,.175,.018),vec3(.025,.54,1.),blue),sat(.32+.4*wave+.32*sin(q.y*.005+T*2.5)+slit*.4));
    vec2 screen=mat2(.866,.5,-.5,.866)*q;
    float dots=length(fract(screen/(10.5*sz))-.5);
    body*=.725*(1.-.64*(1.-smoothstep(.125,.222,dots)));
    body*=.91+hash(floor(q*1.4))*.15;
    body+=tint*exp(-max(0.,r)*.061)*(.57+wave*.6)+fire()*(.12*slit+.015);
    vec3 rim=mix(tint,fire(),.5+wave*.4);
    vec3 ink=vec3(.015,.012,.042)+tint*.027;
    vec3 col=base;
    col+=tint*(.1+.14*wave)*exp(-.009*abs(b+16.));
    col=mix(col,ink+mix(vec3(.29,.04,.01),vec3(.045,.08,.29),blue)*smoothstep(-23.,-9.,b),smoothstep(-25.,-23.5,b));
    col+=tint*(.35+wave*.48)*exp(-.62*abs(b+23.));
    col=mix(col,ink,smoothstep(-18.5,-16.8,r));
    col+=rim*.68*exp(-.87*abs(r+17.));
    col=mix(col,body,smoothstep(-4.,-2.,r));
    float edgeMix=smoothstep(-5.,0.,r);
    col+=rim*(.25+wave*.64+slit*.48)*exp(-abs(r+2.)*.113)*edgeMix;
    col+=fire()*vec3(1.,1.05,1.3)*(.61+wave*1.14+slam*.64)*exp(-abs(r+1.1)*.388);
    col+=rim*.18*exp(-abs(r-9.)*.9);
    col+=tint*.09*exp(-abs(r+3.)*.011);
    col*=1.-.76*smoothstep(4.5,8.,-r)*(1.-smoothstep(15.,19.,-r));
    return col;
}
void main(){
    vec2 p=uv*res;
    vec3 col=texture(backdrop,uv).rgb;
    if(glyph.z>1.)col=letter(p,col);
    vec2 l=p-sun;
    float d=length(l);
    vec3 tone=accent();
    vec3 hot=fire();
    float flare=(.66*exp(-.004*d)+1.6*exp(-.017*d)+.87*exp(-abs(l.y+.05*l.x)*.145-abs(l.x)*.0028))*spill.x;
    col+=(mix(tone,hot,.38)*flare+hot*1.13*exp(-d*.021)*spill.x);
    if(glyph.z>1.)col+=hot*(.68*exp(-abs(l.y-.03*l.x)*.037-abs(l.x)*.00265)+.36*exp(-abs(l.y-.03*l.x)*.011-abs(l.x)*.004));
    vec4 a=texture(portrait,uv);
    float alpha=smoothstep(.016,.984,a.a);
    if(depth>.0001){
       if(alpha<.997&&plate.w>.001)col=printShadow(col,p,tone,hot);
       vec2 dir=normalize(vec2(1.,.01)+(sun-p)*.035);
       vec2 edge=dir*px;
       // Directional occlusion, narrow hot core, wide reflected fill.
       float grad=1.-alphaAt(uv+edge*4.2,1.7);
       float wide=1.-alphaAt(uv+edge*11.,3.1);
       float bounce=1.-alphaAt(uv+edge*23.,4.3);
       float narrow=1.-alphaAt(uv+edge*1.85,.8);
       float ambient=1.-alphaAt(uv,3.85);
       float power=depth*(.39+1.21*exp(-d*.00165))*(.91+.15*sin(p.y*.041+T*7.)+.075*sin(p.x*.106-T*6.));
       float shade=pose.x+pose.y*(1.-uv.y)+pow(max(0.,1.-d/1200.),1.5)*.08;
       vec3 dark=mix(vec3(.033,.025,.079),vec3(.022,.028,.092),blue);
       vec3 person=mix(a.rgb,vec3(lum(a.rgb)),.245);
       person=person*shade*mix(vec3(1.,.89,.91),vec3(.77,.9,1.),blue)+dark*pose.z;
       person*=1.-pose.w*.115*sin(3.14*sat((p.y-255.)/370.));
       person+=power*(hot*(narrow*.92+grad*.84)+tone*(wide*.76+bounce*.39)+tone*(ambient*.43));
       person+=tone*(.09*depth+.042*slam)*exp(-d*.002);
       col+=tone*depth*(.75-alphaAt(uv+edge*3.,2.))*.56*alphaAt(uv-edge*5.,3.1);
       // Keep the fine lines on the face. Separate the ink only at hard cuts.
       float peak=accents.z*accents.z;
       if(peak>.016){
           vec2 axis=px*vec2(accents.w*4.4,-1.3)*peak;
           vec4 preInk=textureLod(portrait,uv-axis,0.);
           vec4 postInk=textureLod(portrait,uv+axis,0.);
           person+=vec3((preInk.r-a.r)*preInk.a,0.,(postInk.b-a.b)*postInk.a)*.67;
       }
       col=mix(col,person,alpha);
    }else col=mix(col,a.rgb,alpha);
    vec4 layer=texture(inkMap,uv);
    col=col*(1.-layer.a)+layer.rgb;
    vec4 fg=texture(fore,uv);
    col=mix(col,fg.rgb,fg.a);
    float v=length((p-sun)*vec2(.00092,.0011));
    col+=flash*(.27+1.7*exp(-v*2.8))*mix(hot,vec3(1.),.48);
    col+=hot*spill.y*exp(-d*.05);
    float value=mix(max(col.r,max(col.g,col.b)),lum(col),.51);
    vec3 luminous=col*smoothstep(.535,1.12,value)*spill.z;
    lights=vec4(luminous,1.);
    scene=vec4(col,1.);
}`;
const finish=pre+`
uniform sampler2D source,blurTex;
uniform float paper,zoomFX,glare,shake;
out vec4 o;
vec3 soft(vec2 u,float l){
  vec2 s=exp2(l)*px*.48;
  return (textureLod(blurTex,u+vec2(s.x,s.y),l).rgb+textureLod(blurTex,u+vec2(-s.x,s.y),l).rgb+textureLod(blurTex,u-vec2(s.x,s.y),l).rgb+textureLod(blurTex,u+vec2(s.x,-s.y),l).rgb)*.25;
}
void main(){
    vec2 q=vec2(uv.x,1.-uv.y);
    vec2 center=vec2(.49,.46),delta=q-center;
    float v=dot(delta,delta);
    q+=delta*(v*.012+.002);
    q.x+=shake*.0012*sin(q.y*24.+T*59.);
    vec2 rb=px*(.42+3.4*v+slam*2.1)*delta;
    vec3 col=vec3(texture(source,q+rb).r,texture(source,q).g,texture(source,q-rb).b);
    if(zoomFX>.002){
      vec3 sum=vec3(0.);
      for(int i=1;i<9;i++){sum+=texture(source,q-delta*float(i)*.008*zoomFX).rgb;}
      col=mix(col,sum/8.,.68*sqrt(zoomFX));
    }
    vec3 halo=(soft(q,2.)*.12+soft(q,3.5)*.17+soft(q,4.6)*.2+soft(q,5.7)*.23+soft(q,6.9)*.22)*glare;
    col+=halo*mix(vec3(1.,.68,.54),vec3(.55,.83,1.),blue);
    vec3 excess=max(vec3(0.),col-.79);
    col=min(col,vec3(.79))+.21*(1.-exp(-excess*4.76));
    col*=1.-v*mix(.63,.26,paper);
    float grain=hash(gl_FragCoord.xy+floor(36.*T)*13.73)-.5;
    float paperFibers=hash(floor(gl_FragCoord.xy*.53))-.5;
    col+=grain*(.034+.018*paper)+paperFibers*(.017+.046*paper);
    o=vec4(col,1.);
}`;
function program(frag,vs=vert){
 const p=gl.createProgram();
 for(const [source,type] of [[vs,gl.VERTEX_SHADER],[frag,gl.FRAGMENT_SHADER]]){
   const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 return p
}
function texture(mips=false){
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 const param=(k,v)=>gl.texParameteri(gl.TEXTURE_2D,k,v);
 param(gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);param(gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 param(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);param(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 return t
}
function uniforms(p,values,textures){
 gl.useProgram(p);
 for(const [name,value] of Object.entries(values)){
   const loc=gl.getUniformLocation(p,name);
   if(loc===null)continue;
   if(typeof value=='number')gl.uniform1f(loc,value);else gl['uniform'+value.length+'fv'](loc,value)
 }
 Object.entries(textures).forEach(([key,tex],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(gl.getUniformLocation(p,key),i)});
 gl.drawArrays(gl.TRIANGLES,0,3)
}
let first,post,fb,base,mask,over,result,bloom,fields={};
async function init(files){
 if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('WebGL2 HDR framebuffer unavailable');
 gl.getExtension('OES_texture_float_linear');
 console.log(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL));
 await Promise.all(Object.entries(files).map(async([id,src])=>{let img=new Image();img.src=src;await img.decode();art[id]=img}));
 first=program(composite);post=program(finish);
 fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 [result,bloom]=[0,1].map(i=>{
   let tex=texture(i===1);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,W,H,0,gl.RGBA,gl.HALF_FLOAT,null);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,tex,0);
   return tex
 });
 gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer incomplete');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 base=texture();mask=texture(true);over=texture();
 for(const c of '失控吧')fields[c]=makeField(c);
 setupInk();
}
function render(opt){
 const upload=(tex,c,mip=false)=>{
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c.canvas);
    if(mip)gl.generateMipmap(gl.TEXTURE_2D)
 };
 showInk(opt.T);
 upload(base,B);upload(mask,A,true);upload(over,F);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 uniforms(first,opt,{backdrop:base,portrait:mask,fore:over,inkMap:typeTarget,field:fields[opt.letter]||fields['失']});
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,bloom);gl.generateMipmap(gl.TEXTURE_2D);
 uniforms(post,opt,{source:result,blurTex:bloom})
}
