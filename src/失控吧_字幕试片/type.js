// Exact squared Euclidean distance on columns, then rows. Preserves CJK stroke
// widths through the close-up, outline, bevel, animated gloss and halftone.
function distances(bits,n,target){
 const s=new Float32Array(n*n),v=new Int32Array(n),z=new Float64Array(n+1),f=new Float32Array(n);
 function line(i,step){
   for(let x=0;x<n;x++)f[x]=s[i+x*step];
   let k=0;v[0]=0;z[0]=-Infinity;z[1]=Infinity;
   for(let q=1;q<n;q++){
     let d;
     do{const p=v[k];d=((f[q]+q*q)-(f[p]+p*p))/(2*(q-p));if(d>z[k])break;k--}while(k>=0);
     v[++k]=q;z[k]=d;z[k+1]=Infinity
   }
   k=0;
   for(let q=0;q<n;q++){while(z[k+1]<q)k++;const p=v[k];s[i+q*step]=(q-p)**2+f[p]}
 }
 for(let i=0;i<s.length;i++)s[i]=(bits[i*4+3]>=128)===target?0:1e8;
 for(let i=0;i<n;i++)line(i,n);
 for(let i=0;i<n;i++)line(i*n,1);
 return s
}
function makeField(ch){
 const n=1536,ctx=canvas(n,n).getContext('2d',{willReadFrequently:true});
 if(ch==='！'){
    ctx.beginPath();ctx.moveTo(587,192);ctx.lineTo(949,192);ctx.lineTo(830,912);ctx.lineTo(706,912);ctx.fill();
    ctx.beginPath();ctx.arc(768,1165,166,0,TAU);ctx.fill()
 }else{
    ctx.font='900 1270px Min';ctx.fillStyle='white';
    const m=ctx.measureText(ch);
    ctx.fillText(ch,(n-m.actualBoundingBoxRight+m.actualBoundingBoxLeft)/2,(n+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
 }
 const pixels=ctx.getImageData(0,0,n,n).data;
 const ink=distances(pixels,n,true),clear=distances(pixels,n,false);
 for(let i=0;i<ink.length;i++)ink[i]=.5+((Math.sqrt(clear[i])-Math.sqrt(ink[i]))*.5+(pixels[i*4+3]/255-.5)*.25)/(n*.21);
 const tex=texture();
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,n,n,0,gl.RED,gl.FLOAT,ink);
 return tex
}
function rnd(i){let r=sin(i*87.3164+71.355)*64632.234;return r-Math.floor(r)}
function block(ctx,x,y,angle,scale,fn){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);fn(ctx);ctx.restore()
}
function pathLine(c,points,color,width=1){
 c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function ring(c,x,y,r,color,w=1,a=0,b=TAU){
 c.beginPath();c.arc(x,y,Math.max(.1,r),a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function disc(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()}
function poly(c,pts,col){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=col;c.fill()}
function haze(c,x,y,r,col,alpha=1){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function star(c,x,y,r,col,rot=0){
 block(c,x,y,rot,r,k=>{
   poly(k,[-1,0,-.1,-.062,0,-.68,.1,-.062,1,0,.1,.062,0,.68,-.1,.062],col)
 })
}
function strokeText(c,s,x,y,size,color,options={}){
 const {font='Min',w=900,spacing=0,skew=0,stretch=1,edge=0,stroke='#110f19',align='center',alpha=1}=options;
 if(!s)return;
 c.save();c.translate(x,y);c.transform(stretch,0,skew,1,0,0);
 c.globalAlpha*=clamp(alpha);c.font=w+' '+size+'px '+font;c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';
 const chars=Array.from(s),cw=size+spacing;
 const dy=.371*size;
 let p=align==='left'?size*.5:align==='right'?-cw*(s.length-1)-size*.5:-cw*(s.length-1)*.5;
 for(const ch of chars){
  if(edge){c.lineWidth=edge;c.strokeStyle=stroke;c.strokeText(ch,p,dy)}
  if(color){c.fillStyle=color;c.fillText(ch,p,dy)}
  p+=cw;
 }
 c.restore()
}
function role(id,x,y,width,angle=0,c=A){
 const img=art[id];
 block(c,x,y,angle,width/img.width,k=>{k.imageSmoothingQuality='high';k.drawImage(img,0,0)})
}
const ink='#10101f',cream='#ffefd2',gold='#ffab38',red='#ed371c',cyan='#4af9ff',indigo='#152455';
function paper(t,c=B){
 c.fillStyle='#ede0c3';c.fillRect(-500,-500,3000,2400);
 haze(c,950,500,930,'#fff6e6',.95);
 c.save();c.lineWidth=1;c.strokeStyle='#78624517';c.beginPath();
 for(let i=-8;i<44;i++){c.moveTo(i*61,-300);c.lineTo(i*61,1400);c.moveTo(-320,i*61);c.lineTo(2300,i*61)}
 c.stroke();c.restore()
}
function night(c,t,blue=0){
 c.fillStyle=blue?'#05071a':'#080816';c.fillRect(-650,-650,3300,2350);
 haze(c,1280,400,900,blue?'#22265a':'#22233a',.73);
 haze(c,390,870,850,blue?'#073556':'#4b1727',.68);
 for(let i=0;i<12;i++){
   const x=rnd(i+44)*2550-200;
   const y=rnd(i+96)*1340-80;
   c.beginPath();c.moveTo(-230,y+130);
   c.bezierCurveTo(x,y-700+88*sin(t*2+i),x+400,1180-y+160*cos(t*3+i),2290,y-280);
   c.strokeStyle=blue?'#3c7cdd32':i%3===0?'#3689ac53':'#9888c032';c.lineWidth=i%3===0?5.7:.88;c.stroke()
 }
}
function glints(c,t,blue,count=145,scale=1){
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<count;i++){
   const j=rnd(i*8+511),z=rnd(i+16),x=((rnd(i+6)*2260+t*(20+z*145))%2260)-170,y=((rnd(i+74)*1340+1e5-t*(34+z*141))%1340)-130;
   c.globalAlpha=(.12+.81*(.5+.5*cos(t*(3+z*10)+i*61))**3)*scale;
   const col=blue?(i%3?'#59caff':'#c6fffe'):(i%3?'#ff6531':'#ffe1a2');
   const r=.4+4*j**6;
   if(j>.79){haze(c,x,y,r*4.8,col,.34);if(j>.95)star(c,x,y,r*2.8,col,i+t)}
   disc(c,x,y,r,col)
 }
 c.restore()
}
function burst(c,x,y,age,seed,blue=false,count=86,v=1){
 if(age<0||age>.85)return;
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<count;i++){
   const q=i+seed*911,theta=rnd(q)*TAU;
   const z=rnd(q+121),life=.18+.64*rnd(q+91),u=clamp(age/life);
   if(u>=1)continue;
   const r=(1-(1-u)**2.4)*v*(110+870*z),length=(8+z*62)*v*((1-u)**1.6);
   const sx=x+cos(theta)*r,sy=y+sin(theta)*r+480*age**2;
   const col=blue?(i%2?'#439cff':'#97fff7'):(i%2?'#ff5721':'#ffc257');
   c.globalAlpha=(1-u)**.73;
   pathLine(c,[sx-cos(theta)*length,sy-sin(theta)*length,sx,sy],col,1+z*2);
   if(z>.68){disc(c,sx,sy,1.75,'#fff9e8');haze(c,sx,sy,10,col,.49)}
 }
 c.restore()
}
function rays(c,x,y,t,k,color,amount=135){
 c.save();c.globalAlpha=k;
 for(let i=0;i<amount;i++){
   let theta=rnd(i+900)*TAU,dist=190+((rnd(i+24)+t*(.7+rnd(i+99)*.88))%1)*1300,l=160+780*rnd(i+322);
   let w=.3+pow(rnd(i+76),6)*6;
   let b=x+cos(theta)*dist,d=y+sin(theta)*dist;
   poly(c,[b,d,b+cos(theta)*l+w*sin(theta),d+sin(theta)*l-w*cos(theta),b+cos(theta)*l-w*sin(theta),d+sin(theta)*l+w*cos(theta)],color)
 }
 c.restore()
}
function dial(c,x,y,r,t,cl,full=false){
 block(c,x,y,t,1,k=>{
   ring(k,0,0,r,cl,1.4);ring(k,0,0,r*.955,cl,1.4,.24,2.03);ring(k,0,0,r*.955,cl,1.4,PI+.24,PI+2.03);
   for(let j=0;j<96;j++){
     let a=j*TAU/96,w=j%8===0?17:j%4===0?10:4;
     pathLine(k,[(r-w)*cos(a),(r-w)*sin(a),r*cos(a),r*sin(a)],cl,j%8===0?3:1)
   }
   if(full){
     for(let j=0;j<8;j++){
       const a=j*PI/4;star(k,r*cos(a),r*sin(a),j%2?9:18,cl,a);
       const v=a+3*PI/4;
       pathLine(k,[r*cos(a),r*sin(a),r*cos(v),r*sin(v)],cl,1.15)
     }
   }
 })
}
