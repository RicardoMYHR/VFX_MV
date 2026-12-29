// V2. Glyphs are signed-distance textures, independent of lens and cast.
// A per-letter pass draws premultiplied HDR ink over the characters but below sparks.
const typeVS=`#version 300 es
precision highp float;
uniform vec4 place;
uniform vec4 axes;
out vec2 local;
void main(){
    vec2 q=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;
    local=q*(.985+.24*abs(axes.w));
    vec2 b=local;
    b.x=(b.x+axes.x*b.y)*axes.y;
    b.y*=axes.z;
    float w=1.+local.x*axes.w*.32;
    b*=place.z;
    b=mat2(cos(place.w),sin(place.w),-sin(place.w),cos(place.w))*b;
    gl_Position=vec4((place.xy/vec2(960.,540.)-1.)*w+b/vec2(960.,540.),0.,w);
}`;
const typeFS=`#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray atlas;
uniform vec4 place,paint,fx;
uniform float time;
in vec2 local;
out vec4 pixel;
float sat(float x){return clamp(x,0.,1.);}
float grain(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);}
float sdf(vec2 q){
 return texture(atlas,vec3(q*.695+.5,paint.x)).r;
}
float line(float x,float k){return exp(-abs(x)*k);}
vec2 hash22(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.xx+a.yz)*a.zy);
}
// Voronoi cell IDs keep the shards coherent as the cracks open up.
vec4 crack(vec2 p){
 vec2 n=floor(p),f=fract(p),id=vec2(0.);
 float d=8.,e=8.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   vec2 a=vec2(x,y);
   vec2 b=a+.1+.8*hash22(n+a)-f;
   float u=dot(b,b);
   if(u<d){e=d;d=u;id=n+a;}else if(u<e)e=u;
 }
 return vec4(hash22(id+4.9),sqrt(e)-sqrt(d),d);
}
void main(){
 vec2 q=local;
 if(max(abs(q.x),abs(q.y))>.966)discard;
 float shade=paint.y,alpha=paint.z,shine=paint.w;
 float ice=fx.x;
 float melt=fx.y;
 float pulse=fx.z;
 float mode=fx.w;
 float gap=1.,spark=0.,cut=0.;
 float shear=0.;
 if(mode==1.&&melt>.00001){
    vec4 sh=crack(q*vec2(4.6,5.5)+1.7);
    gap=sh.z;
    q-=melt*vec2((sh.x-.5)*.22+q.x*.061,sh.y*sh.y*.36);
    cut=smoothstep(.0,.11,melt)*(1.-smoothstep(.009*melt,.055*melt,gap));
    spark=smoothstep(.0,.21,melt)*line(gap-.042*melt,33.);
 }else if(mode==2.&&melt>.00001){
    float stripe=floor((q.y+.5)*13.);
    float g=grain(vec2(stripe,42.))-.5;
    float h=grain(vec2(floor((q.y+.5)*47.),floor(time*24.)))-.5;
    shear=.4*melt*(g+step(.24,h)*h);
    q.x+=shear;
    spark=melt*.44*line(fract((q.y+.5)*13.)-.04,48.);
 }else if(mode==3.&&melt>.00001){
    float band=floor((q.y+.62)*6.);
    q.x+=melt*(grain(vec2(band,13.))-.5)*.74;
    q.y+=melt*.07*sin(band+2.);
 }else if(mode==4.&&melt>.00001){
    float r=length(q);
    float a=melt*(.76+1.85*r);
    q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
    q+=vec2(.025,.041)*sin(q.yx*37.+time*31.)*melt;
 }else if(mode==5.){
    q.y+=sign(q.x*.35+q.y)*.112*melt;
    q.x-=sign(q.x*.35+q.y)*.42*melt;
 }
 float d=sdf(q);
 float s=place.z;
 float w=clamp(.6/s,.00062,.009);
 float dr=sdf(q-vec2(.013,.023));
 float halo=max(line(d,18.),line(dr,19.));
 float core=smoothstep(-w,w,d);
 float extrusion=smoothstep(-.019-w,-.019+w,max(dr,d));
 vec3 jet=vec3(.012,.007,.034);
 vec3 warm=mix(vec3(1.,.133,.018),vec3(.014,.44,1.),ice);
 vec3 edge=mix(vec3(1.,.586,.094),vec3(.025,.977,1.),ice);
 vec3 pear=mix(vec3(1.,.935,.77),vec3(.79,.977,1.),ice);
 vec3 low=mix(vec3(.36,.018,.013),vec3(.026,.018,.28),ice);
 float t=q.y+.29*q.x+.038*sin(12.*q.x+time*9.);
 float band=q.x-.37*q.y-shine;
 float sweeper=.75*line(band,21.)+.36*line(band+.113,81.)+.24*line(band+.15,236.);
 float gleam=mix(.58,1.1,.5+.5*sin(q.y*29.+q.x*8.+time*8.));
 float spec=pow(.5+.5*cos(t*13.+.58*sin(time*6.)),4.);
 vec2 grid=mat2(.866,.5,-.5,.866)*q;
 float dots=(1.-smoothstep(.095,.29,length(fract(grid*min(s/6.7,108.))-.5)));
 float noise=grain(floor(q*620.));
 vec3 face=mix(low,warm,.24+.59*sat(.58+t*.7+.28*sin(t*13.-time*4.)));
 face+=edge*.55*spec;
 face+=edge*.37*line(t-.142,106.);
 face*=1.-.29*dots;
 vec3 side=mix(jet,low,.42+.4*sin(q.x*28.+time*6.));
 vec3 rim=warm*.71+edge*.48;
 if(shade==1.){
   face=mix(pear,edge,.26*spec+.31*smoothstep(-.24,.43,t));
   face=mix(face,low,.43*line(t-.145,11.));
   face+=.22*line(t-.19,110.)*pear;
   rim=warm*.96+edge*.36;
 }else if(shade==2.){
   face=mix(jet,low,.085+.35*spec+.20*smoothstep(-.34,.41,t));
   face+=warm*.28*line(t-.146,42.);
   rim=mix(warm,jet,.77);
 }else if(shade==3.){
   face=mix(pear,vec3(.48,.46,.574),.33*spec+.47*smoothstep(.061,.36,t))+pear*.2;
   rim=vec3(.87,.98,1.);
 }
 if(mode==2.)face*=1.-.24*melt*step(.57,fract(q.y*83.));
 float bevel=line(d-.007,190.);
 float hot=line(d,349.)*1.29+.46*bevel;
 face+=edge*(.17+.28*pulse)*line(d,68.);
 face+=pear*sweeper*(shade==2.?.46:.97);
 face+=spark*edge*2.7;
 face*=.96+.065*noise;
 vec3 color=mix(side,jet,smoothstep(-.016,-.008,d));
 color+=edge*(shade==2.?.44:1.)*line(max(d,dr)+.016,498.)*(.88+.55*gleam);
 color+=warm*.75*line(dr+.011,257.);
 color=mix(color,face,core);
 color+=rim*hot*(.56+.40*gleam+.56*pulse+.57*sweeper);
 color+=pear*(shade==2.?.18:1.)*line(d-.0028,539.)*(.5+1.19*sweeper);
 float opacity=extrusion*(1.-cut);
 vec3 light=(warm*.24+edge*.07)*halo*(1.+pulse)*(.73+.39*gleam);
 vec3 rgb=color*opacity+light+pear*line(d-.004,68.)*sweeper*.72;
 if(mode==2.&&melt>.001){
   float r=sdf(q-vec2(.024*melt+shear*.45,0.));
   float b=sdf(q+vec2(.026*melt+shear*.33,0.));
   rgb+=(vec3(1.,.08,.29)*step(.0,r)+vec3(.08,.92,1.)*step(.0,b))*(1.-core)*melt;
 }
 if(shade==4.){
    opacity=line(d,238.);
    rgb=edge*opacity*.98+warm*.092*halo;
 }
 pixel=vec4(rgb,opacity)*alpha;
}`;
let typePass,typeMap,typeBuffer,typeTarget,letters=[];
const chars=Array.from(new Set('今晚统都抛开！来吧321实机引爆管你节点多复杂咒语浮夸死磕老路早晚垮进不了引擎全是假'));
function setupInk(){
 const n=704,src=canvas(n,n).getContext('2d',{willReadFrequently:true});
 const id=gl.TEXTURE_2D_ARRAY;
 typeMap=gl.createTexture();gl.bindTexture(id,typeMap);
 gl.texStorage3D(id,1,gl.R16F,n,n,chars.length);
 gl.texParameteri(id,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(id,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(id,wrap,gl.CLAMP_TO_EDGE);
 for(const [i,ch] of chars.entries()){
    src.clearRect(0,0,n,n);
    src.font='900 '+(n*.695)+'px '+('今晚统都来管你多复杂浮夸死磕老路进不了引擎'.includes(ch)?'Goth':'Min');
    let m=src.measureText(ch),dim=Math.max(m.actualBoundingBoxRight+m.actualBoundingBoxLeft,m.actualBoundingBoxDescent+m.actualBoundingBoxAscent);
    src.save();src.translate(n*.5,n*.5);
    const fit=(n*.657)/dim;src.scale(fit,fit);
    src.fillText(ch,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*.5,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5);src.restore();
    let data=src.getImageData(0,0,n,n).data;
    const d=distances(data,n,true),z=distances(data,n,false);
    for(let j=0;j<d.length;j++)d[j]=(Math.sqrt(z[j])-Math.sqrt(d[j])+(data[j*4+3]/255-.5)*.39-Math.sign(z[j]-d[j])*.5)/(n*.695);
    gl.texSubImage3D(id,0,0,0,i,n,n,1,gl.RED,gl.FLOAT,d)
 }
 typePass=program(typeFS,typeVS);
 typeTarget=texture();
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,W,H,0,gl.RGBA,gl.HALF_FLOAT,null);
 typeBuffer=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,typeBuffer);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,typeTarget,0);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Glyph surface unavailable');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
}
function stamp(ch,x,y,s,o={}){
 const id=chars.indexOf(ch);
 if(id<0)throw Error('未收录 '+ch);
 if(o.alpha<=0||s<1)return;
 letters.push({place:[x,y,s,o.rot||0],axes:[o.skew??-.092,o.sx??1,o.sy??1,o.tilt||0],
     paint:[id,o.kind||0,clamp(o.alpha??1),o.sweep??-1.4],fx:[+!!o.ice,o.melt||0,o.pulse||0,o.mode||0]})
}
function showInk(t){
 gl.bindFramebuffer(gl.FRAMEBUFFER,typeBuffer);
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 if(!letters.length)return;
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.useProgram(typePass);gl.activeTexture(gl.TEXTURE0+6);gl.bindTexture(gl.TEXTURE_2D_ARRAY,typeMap);
 gl.uniform1i(gl.getUniformLocation(typePass,'atlas'),6);
 gl.uniform1f(gl.getUniformLocation(typePass,'time'),t);
 for(const spec of letters)uniforms(typePass,spec,{});
 gl.disable(gl.BLEND);
 letters.length=0
}
