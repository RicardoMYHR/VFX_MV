// Screen-space ink rig. Coordinates traced in the 1920×1040 UE captures.
// The same joint is painted at the last outgoing pin and the first incoming spark.
const IB=(()=>{
 const paper='#fff6dc',ink='#142f52',blue='#0867ad',teal='#007f94',rust='#dc4530',golden='#ffb338';
 const joint=[1009,519];
 const layers=['背景','远景','接线与拖尾','节点与粒子','光点'].map(()=>canvas().getContext('2d'));
 const point=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
 const N=(i)=>rnd(99+i*17.963);
 const line=(c,x,y,X,Y,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const polygon=(c,coords,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.closePath();c.fill()};
 function shape(c,x,y,r,rot,color,kind=0){
   c.save();c.translate(x,y);c.rotate(rot);
   if(kind===0)polygon(c,[-r,0,-.20*r,-.18*r,0,-1.7*r,.16*r,-.21*r,1.12*r,0,.2*r,.19*r,0,r*1.55,-.12*r,.25*r],color);
   else if(kind===1)polygon(c,[-r,-r*.65,r*.75,-r,r,r*.56,-r*.6,r],color);
   else polygon(c,[-r,0,-.22*r,-.54*r,1.7*r,0,-.1*r,.42*r],color);
   c.restore()
 }
 function halo(c,x,y,r,col,alpha=1){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,col+'ff');g.addColorStop(.24,col+'77');g.addColorStop(1,col+'00');
   c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function source(name,x,y,w,h){
   const ctx=canvas(w,h).getContext('2d',{willReadFrequently:true});
   ctx.drawImage(art['UE_'+name],x,y,w,h,0,0,w,h);
   return ctx.getImageData(0,0,w,h).data
 }
 // A coverage plate for the tiny secondary branches. Project the actual pin and
 // wire pixels. Neutral grid and body pixels drop out; saturated strokes carry ink.
 function proof(name,x,y,w,h){
   const data=source(name,x,y,w,h),ctx=canvas(w,h).getContext('2d'),dst=ctx.createImageData(w,h);
   for(let i=0;i<data.length;i+=4){
     let [r,g,b]=[data[i],data[i+1],data[i+2]];
     let diff=Math.max(r,g,b)-Math.min(r,g,b),solid=clamp((21-Math.max(r,g,b))/8);
     let alpha=Math.max(.44*solid,clamp((diff-6)/34),clamp((r+g+b-170)/150));
     dst.data[i]=r>b+40?156:10;dst.data[i+1]=r>b+40?70:77;dst.data[i+2]=r>b+40?56:139;
     dst.data[i+3]=Math.round(255*alpha)
   }
   ctx.putImageData(dst,0,0);return ctx.canvas
 }
 // Record the bright cores in the real 0.17 s simulation. Thin ribbon pixels
 // are differenced from core samples using their neighbourhood occupancy.
 function cores(name,ox,oy,w,h){
   const im=source(name,ox,oy,w,h),v=(x,y)=>im[4*(x+y*w)+1];
   const hits=[];
   for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
     if(v(x,y)<122)continue;
     let weight=0,sx=0,sy=0,area=0;
     for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
       const a=Math.max(0,(v(x+i,y+j)-92)/163);
       if(a>.32)area++;weight+=a;sx+=i*a;sy+=j*a
     }
     if(weight<3.25||!(Math.abs(sx/weight)<.9&&Math.abs(sy/weight)<.9))continue;
     hits.push({x:+(x+ox+sx/weight).toFixed(2),y:+(y+oy+sy/weight).toFixed(2),r:+Math.sqrt(area/Math.PI).toFixed(2),w:weight})
   }
   hits.sort((a,b)=>b.w-a.w);
   const keep=[];
   for(const h of hits){
     if(!keep.some(p=>Math.hypot(h.x-p.x,h.y-p.y)<Math.max(3.8,p.r*1.5)))keep.push({x:h.x,y:h.y,r:h.r})
   }
   return keep
 }
 let points=[],far,sub,main,noise;
 function prepare(){
   points=cores('seed',12,313,361,356);
   if(points.length<55||points.length>240)throw Error('Recheck the UE capture: '+points.length);
   far=proof('material',478,146,1354,765);
   sub=proof('flow',389,350,1168,384);
   main=proof('panner',463,266,1250,700);
   // Stipple the actual texture swatch using its three distinct tone bands.
   const tex=source('panner',1212,473,96,96);
   noise=canvas(96,96);
   const q=noise.getContext('2d');
   for(let y=0;y<96;y++)for(let x=0;x<96;x++){
     const i=x+96*y,v=tex[i*4+1]+(N(i)-.5)*31;
     q.fillStyle=v<36?'#102b46':v<77?'#174a6b':v<122?'#488caa':v<152?'#9bd1d0':v<195?'#ffcf79':'#fff3d2';
     q.fillRect(x,y,1,1)
   }
   return {system:'NS_InkBloom_V1',material:'M_InkFlow_V1',graph:['material','flow','panner'],frame:10,source:'../Niagara_V1/raw/seed.jpg',origin:[186,501],points,joint}
 }
 function paperRect(c,x,y,w,h,fill,outline=ink,lw=2.8){
   c.beginPath();c.moveTo(x+3,y);c.lineTo(x+w-3,y+.6);c.lineTo(x+w,y+3);c.lineTo(x+w-.9,y+h-1);
   c.lineTo(x+w*.35,y+h+.6);c.lineTo(x,y+h-1);c.lineTo(x-.8,y+6);c.closePath();
   c.fillStyle=fill;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=lw;c.stroke()}
 }
 function printText(c,text,x,y,size,col,weight=650,align='left'){
   c.fillStyle=col;c.font=weight+' '+size+'px "Trebuchet MS",Arial,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y)
 }
 function card(c,x,y,w,h,title,rows,out,progress){
   if(progress<=0)return;
   c.save();c.translate(x,y);
   const k=ease(progress);c.globalAlpha*=k;c.translate(-16*(1-k),6*(1-k));
   paperRect(c,6,7,w,h,'#27618c52',null);
   paperRect(c,0,0,w,h,'#fff9e7',ink,2.1);
   paperRect(c,0,0,w,23,'#19436b',ink,1.8);
   polygon(c,[6,9,14,9,10,14],paper);
   printText(c,title,20,12.4,15.3,paper,700);
   for(let i=0;i<7;i++)line(c,w-30+i*4,19,w-24+i*4,6,'#8edce2',.84);
   if(rows.length){
     for(let i=0;i<rows.length;i++){
       const [label,col,yy]=rows[i];
       if(i%2===1)paperRect(c,3,yy-8,w-6,16,'#d6ebea',null);
       if(col){point(c,13,yy,5.2,ink);point(c,13,yy,3.6,col)}
       printText(c,label,23,yy,11.6,ink,550)
     }
     for(const [label,col,yy] of out){
       printText(c,label,w-23,yy,10.7,ink,550,'right');point(c,w-13,yy,5.3,ink);point(c,w-13,yy,3.7,col)
     }
   }
   c.restore()
 }
 function op(c,x,y,label,amount){
   if(amount<=0)return;
   c.save();c.globalAlpha*=ease(amount);
   paperRect(c,x+4,y+4,123,82,'#1551855e',null);
   paperRect(c,x,y,123,82,paper,ink,2.5);paperRect(c,x,y,123,25,'#136571',ink,1.6);
   printText(c,label,x+11,y+13,15,paper);
   for(const [dx,dy,col] of [[13,41,teal],[13,66,golden],[110,41,rust]]){point(c,x+dx,y+dy,6,ink);point(c,x+dx,y+dy,4,col)}
   printText(c,'A',x+25,y+42,14,ink);printText(c,'B',x+25,y+66,14,ink);
   printText(c,label==='Multiply'?'×':label==='Subtract'?'−':'AB',x+70,y+54,label==='Append'?20:34,blue,700,'center');
   c.restore()
 }
 function texture(c,x,y,amount){
   if(amount<=0)return;
   c.save();c.translate(x,y);c.globalAlpha*=ease(amount);
   paperRect(c,5,7,218,227,'#1753836a',null);paperRect(c,0,0,218,227,paper,ink,3);
   paperRect(c,0,0,218,40,'#184c78',ink,2);
   printText(c,'Flow Noise',12,15,21,paper,750);printText(c,'Param2D',13,32,12,'#a0dbeb',500);
   polygon(c,[197,24,204,15,211,24],paper);point(c,183,19,5,paper);point(c,183,19,3,ink);
   for(let i=0;i<2;i++){
     point(c,14,56+27*i,6,ink);point(c,14,56+27*i,3,i?paper:golden);
     printText(c,i?'MipBias':'UVs',26,57+27*i,15,ink)
   }
   paperRect(c,10,99,112,112,ink,ink,2);
   c.imageSmoothingEnabled=false;c.drawImage(noise,12,101,108,108);
   for(let i=0;i<11;i++)line(c,134+i*3,206,147+i*3,175,blue,.65);
   for(const [i,label] of ['RGB','R','G','B','A','RGBA'].entries()){
     const col=[paper,rust,teal,blue,paper,ink][i],yy=56+i*28;
     point(c,203,yy,6.8,ink);point(c,203,yy,4.6,col);
     printText(c,label,188,yy+1,13.6,i===1?rust:ink,700,'right')
   }
   c.restore()
 }
 function wire(c,xy,col,w,phase,amount,pulse){
   if(amount<=0)return;
   const [x,y,a,b,u,v,X,Y]=xy;
   const at=t=>{let q=1-t;return [x*q*q*q+3*a*t*q*q+3*u*t*t*q+X*t*t*t,y*q*q*q+3*b*t*q*q+3*v*t*t*q+Y*t*t*t]};
   const seg=Math.max(4,Math.floor((Math.abs(X-x)+Math.abs(Y-y))/11));
   const paint=(color,thick,offset)=>{
     c.beginPath();c.moveTo(x,y);
     for(let i=1;i<=seg;i++){
       const t=i/seg*amount,[px,py]=at(t),noise=sin(t*PI)*(.65*sin(i*.78+phase)+.55*sin(i*.45+phase));
       c.lineTo(px,py+noise+offset)
     }
     c.lineWidth=thick;c.strokeStyle=color;c.stroke()
   };
   paint('#fff7dcda',w+2,0);paint(col,w,0);
   if(w>2.6)paint(col+'99',.68,3.5);
   if(pulse>0&&pulse<1){
     let [px,py]=at(pulse*amount);point(c,px,py,4.8,col);point(c,px,py,2.5,paper)
   }
 }
 function focus(c,x,y,t,energy,warm){
   const col=warm?'#ff6934':'#27c2ed',r=14+energy*11;
   halo(c,x,y,101+28*energy,col,.84);
   c.save();c.translate(x,y);c.rotate(-.19+t*.41);
   for(let i=0;i<3;i++){
     c.beginPath();c.arc(0,0,r+7+i*12,i*2+.3,i*2+3.5);
     c.strokeStyle=i===1?paper:col;c.lineWidth=i===1?2.1:1.8;c.stroke()
   }
   point(c,0,0,r*.71,ink);point(c,0,0,r*.60,golden);
   shape(c,0,0,r*1.43,-.17,paper);point(c,0,0,4,paper);
   c.restore()
 }
 // In panner.jpg the red pin is at (1393,453). Keep the UV, R, dissolved
 // mask and particle paths intact while opening a gutter for F27 and the type.
 function graph(a,u){
   const [,back,lines,c,fx]=layers, k=smooth((u-.73)/.27);
   back.save();back.translate(920,473);back.rotate(-.16+.065*u);
   for(let i=-2;i<=2;i++){
     const alt=(i%2===0);back.globalAlpha=(alt?.66:.5)*(1-.25*k);
     const ox=-1340+(alt?-1:1)*(250-410*u);
     back.drawImage(alt?far:sub,ox,i*540-(alt?580:350),2600,alt?1469:855)
   }
   back.restore();
   // The graph drifts under the portrait, while the output crosses the gutter.
   const s=.94+.23*ease(a/.68)+.08*u+.10*k,rot=-.106+.058*u+.034*k;
   const tip=[joint[0]+(1-k)*(-6+16*sin(4*u))-112*k,joint[1]+(1-k)*(54+24*sin(4*u))+70*k];
   const tick=Math.floor(a*12);
   // The long traces come from the overview. Split them into two depths,
   // continuing the cables beyond the paper edge and clear of the face.
   for(let j=0;j<2;j++){
     back.save();back.translate(965,j?938:55);back.rotate((j?.069:-.076)+.037*sin(a*1.4));
     back.globalAlpha=.79-.23*k;
     for(let i=0;i<6;i++){
       const y=(i-2.5)*19,o=47*sin(a*1.9+i*.4);
       wire(back,[-1220,y+o,-675,y-200+o,310,y+163-o,1220,y-98+o],i===2?rust:i%2?teal:blue,i===2?3.3:1.7,tick*.77+i,ease((a+.25-i*.03)/.91),(.95*a+.21*i)%1)
     }
     back.restore()
   }
   back.save();back.translate(925+30*u,64+17*u);back.rotate(-.093);
   wire(back,[-1120,189,-744,189,44,-56,331,102],teal,2.4,tick,ease(a/.31),.7);
   wire(back,[14,42,185,42,219,127,331,127],blue,3.5,tick,ease(a/.6),u);
   wire(back,[428,102,730,102,915,193,1160,171],blue,3.5,tick,ease(a/.6),u);
   card(back,-173,-6,200,76,'Intensity',[['7.0',null,48]],[['',golden,48]],a/.26);
   op(back,318,61,'Multiply',(a-.23)/.2);
   back.restore();
   for(let g of [lines,c]){
    g.save();g.translate(...tip);g.rotate(rot);g.scale(s,s);g.translate(-1409,-453);g.lineJoin='round';g.lineCap='round'
   }
   lines.save();lines.globalAlpha=.26*ease(a/.20);lines.drawImage(main,463,266);lines.restore();
   const px0=1409-(tip[0]-48)/s,ax=px0+36;
   const rows=[
     [blue,3.2, -77,335,170,335,310,305,px0-160,305],
     [teal,2.4, -10,453,316,453,395,330,px0-160,330],
     [blue,3.4, px0-63,305,px0+5,305,px0-99,472,px0+13,472],
     [blue,2.6, -80,644,254,644,444,706,ax+13,706],
     [rust,2.2, -80,688,338,688,480,731,ax+13,731],
     [teal,3.8,ax+110,706,ax+249,706,px0-117,540,px0+13,540],
     [blue,4.2,px0+177,472,px0+340,472,1110,425,1220,425],
     [teal,2.2,-112,289,385,289,355,764,1080,764],
     [teal,3.4,1080,764,2003,764,1923,560,2519,560],
     [blue,2.2,80,549,529,549,392,1033,1562,1020],
     [rust,4.3,1409,453,1520,453,1381,736,1483,736],
     [rust,2.9,1357,732,1410,732,1432,761,1483,761],
     [blue,2.8,1580,736,1844,736,1890,445,2220,445],
     [teal,3.7,1580,845,1908,845,1892,470,2220,470],
     [rust,2.8,2317,445,2540,445,2582,213,2730,210]
   ];
   for(const [i,[col,w,...path]] of rows.entries()){
    wire(lines,path,col,w,2.3*i+tick*.73,ease((a+.14-.023*i)/.62),((a*1.3+i*.13)%1))
   }
   op(c,px0-173,264,'Multiply',a/.2);
   op(c,ax,665,'Append',(a-.07)/.17);
   card(c,px0,430,190,128,'Panner',[['Coordinate',golden,42],['Time',teal,76],['Speed',blue,110]],[['',teal,42]],(a-.10)/.18);
   texture(c,1206,369,(a-.11)/.2);
   card(c,1195,685,175,77,'Dissolve',[['0.08',null,47]],[['',golden,47]],(a-.21)/.20);
   op(c,1470,695,'Subtract',(a-.22)/.23);
   op(c,2207,404,'Multiply',(a-.29)/.2);
   point(lines,1080,764,6,blue);point(lines,1080,764,3,paper);
   for(let g of [lines,c])g.restore();
   if(a>.38){
     fx.save();fx.globalAlpha=ease((a-.38)/.14);
     const px=tip[0]+(joint[0]-tip[0])*k,py=tip[1]+(joint[1]-tip[1])*k;
     if(k>.015)wire(fx,[tip[0],tip[1],tip[0]+60,tip[1],joint[0]-45,joint[1],joint[0],joint[1]],rust,5.2,tick,k,0);
     point(fx,px,py,21,ink);
     focus(fx,px,py,a-1.866,k+.18*sin(a*12),k>.42);
     if(k>.38){shape(fx,px,py,27+12*k,.25,rust);shape(fx,px,py,19+10*k,.25,paper)}
     fx.restore()
   }
 }
 return {prepare,graph,layers,joint,get points(){return points},shape,point,line,halo,focus,N,polygon}
})();
function prepareBloom(){return IB.prepare()}
function bloomFX(a,u,p){
  const {joint:[x,y],layers:[,back,tails,front,fx],points,N,line,point,shape,halo,focus,polygon}=IB;
  const t=a-.53, intensity=t<0?0:exp(-t*7.8);
  const white='#fff4cf',sun='#ffbd4b',orange='#ff6924',red='#e73818',cold='#9aede8';
  const pal=[white,white,sun,orange,sun,'#ffdc86',cold];
  const off=smooth((a-1.48)/.32);
  p.sun=[x,y];p.flash+=.115*intensity;p.spill=[.12+.58*intensity,.30,.66];
  const wash=back.createRadialGradient(x,y,36,x,y,1030);
  wash.addColorStop(0,'#471d4292');wash.addColorStop(.63,'#14223c8c');wash.addColorStop(1,'#08152bab');
  back.fillStyle=wash;back.fillRect(0,0,W,H);
  back.save();back.translate(x,y);back.rotate(.14+u*.45);
  for(let i=0;i<84;i++){
    let side=TAU*N(i+579),dist=215+848*N(i+132),l=11+70*N(i+200);
    back.save();back.rotate(side);
    let r=dist*(t<0?.39+Math.max(.03,-t*1.48):.35+ease(t/.58));
    line(back,r,0,r+l,0,i%6?'#ffe7b734':'#f863416d',i%4?1.3:2.3);back.restore()
  }
  back.restore();
  if(t<0){
    const k=clamp(a/.53);
    focus(fx,x,y,a,1.05-.84*sin(PI*k),true);
    for(let i=0;i<42;i++){
      let q=(k+.5*N(i))* .70,theta=TAU*N(i+9)+q*.9;
      const r=(1-q)*(160+460*N(i+526));
      const xx=x+r*cos(theta),yy=y+r*sin(theta);
      shape(front,xx,yy,1.3+N(i)*4,theta,pal[i%7],2)
    }
    for(let i=0;i<3;i++){
      let r=32+(1-k)*(154+55*i);
      front.beginPath();front.arc(x,y,r,2*i+k*2,2*i+2.9+k*3.2);front.strokeStyle=i===1?'#fda957a4':'#fdf1d7c4';front.lineWidth=i===1?3:1.3;front.stroke()
    }
    return
  }
  // All shards and embers begin with the same traced samples as in V1.
  // Only the large graphic ribbons keep the original beat-synced expansion.
  halo(back,x,y,410+150*intensity,'#ff661a',.36+.56*intensity);
  const scaleAt=t=>6.8*(1-exp(-Math.max(t,0)*2.84));
  for(let j=0;j<points.length;j++){
    const seed=points[j],yieldAt=.79+N(j+181)*.82;
    const life=clamp((yieldAt-t)*3.1)*(1-.7*off);
    if(!life)continue;
    const fly=launch(seed,j,N),head=fly(t);
    const speed=Math.hypot(head.vx,head.vy),w=streakWeight(speed);
    const xx=x+head.x,yy=y+head.y,th=Math.atan2(head.vy,head.vx);
    const d=1+(head.scale-1)*(1-exp(-t*5));
    const r=(seed.r*2.48+2.1)*d*(1+.39*intensity);
    const cl=pal[j%pal.length],hot=j%6!==2,stretch=1.6+3.1*N(j-605);
    // Sample the preceding arc. Near the apex both width and history shrink.
    const span=Math.min(t,(.060+.089*N(j+571)+.06*t)*(.46+.54*w));
    const h=r*(j%4?.35:.75)*(.2+.8*w);
    if(span>.002&&speed>5){
      const arc=[],port=[],starboard=[];
      for(let b=0;b<=8;b++){
        const f=b/8,z=fly(t-span*(1-f)),sx=x+z.x,sy=y+z.y;
        const k=h*f/Math.max(1,Math.hypot(z.vx,z.vy));
        port.push(sx+k*z.vy,sy-k*z.vx);
        starboard.unshift(sx-k*z.vy,sy+k*z.vx);
        arc.push([sx,sy])
      }
      tails.save();tails.globalAlpha=life*(.24+.76*w)*smooth((speed-5)/45);
      polygon(tails,port.concat(starboard),hot?'#ff4a1ba3':'#ffd08787');
      tails.beginPath();tails.moveTo(...arc[0]);for(let b=1;b<arc.length;b++)tails.lineTo(...arc[b]);
      tails.strokeStyle=cl;tails.lineWidth=Math.max(1,r*.16);tails.stroke();tails.restore()
    }
    front.save();front.globalAlpha=life;
    if(j%5===0)halo(front,xx,yy,r*4.6,hot?'#ff7624':'#9efcff',.66);
    if(j%7===1||j%11===8){
      const roll=Math.atan2(seed.y-501,seed.x-186)+1.2*t;
      shape(front,xx,yy,r*(1.35+.70*w),roll,orange);shape(front,xx,yy,r*(.89+.45*w),roll,white)
    }else{
      const facing=smooth((speed-18)/100);
      front.translate(xx,yy);
      if(facing<1){
        front.globalAlpha=life*(1-facing);
        halo(front,0,0,r*2.4,orange,.59);
        shape(front,0,0,r*.64,.27+t*.4,cl,1);
        point(front,0,0,r*.27,white)
      }
      front.globalAlpha=life*facing;
      front.rotate(th);front.scale(.66+(.24+.4*stretch)*w,.73+.27*w);
      shape(front,1.9,2.6,r*1.03,.035,red,j%3?2:1);
      shape(front,0,0,r,-.04,cl,j%3?2:1);
      point(front,.51*r,0,.30*r,white)
    }
    front.restore();
  }
  // Delayed smaller embers have lower launch speed and lighter settling.
  for(let i=0;i<points.length;i++){
     const s=points[i],delay=.025+.48*N(915+i),age=t-delay;
     if(age<=0)continue;
     const h=launch(s,i,N,true)(age),alpha=clamp(age*15)*clamp((1.22-age)*3.5);
     const xx=x+h.x,yy=y+h.y,r=s.r*(.51+1.03*N(i+99))*alpha;
     front.save();front.globalAlpha=alpha;
     if(i%6===0)halo(front,xx,yy,8*r,orange,.5);
     if(i%5===0)shape(front,xx,yy,r*2,.4+age,white);
     else{
       const facing=smooth(Math.hypot(h.vx,h.vy)/65);
       front.globalAlpha=alpha*(1-facing);point(front,xx,yy,r*.68,pal[i%6]);
       front.globalAlpha=alpha*facing;shape(front,xx,yy,r,Math.atan2(h.vy,h.vx),pal[i%6],2)
     }
     front.restore()
  }
  // Hand-traced ribbon paths from the same ten-frame Niagara preview.
  const ribs=[[162,392],[214,440],[323,501],[263,581],[159,603],[102,546],[105,530],[73,497]];
  for(let i=0;i<ribs.length;i++){
     const [ex,ey]=ribs[i],ang=Math.atan2(ey-501,ex-186);
     const distance=Math.hypot(ex-186,ey-501);
     const length=distance*scaleAt(t)*(1+.65*smooth((t-.17)/.68));
     tails.save();tails.translate(x,y);tails.rotate(ang);
     const side=i%2?-1:1;
     tails.globalAlpha=(1-smooth((t-.64)/.51))*.95;
     for(let b=0;b<3;b++){
       const rad=b===0?19:b===1?9:3,offset=b===2?-21:0;
       const head=length,base=head*(.07+.55*clamp(t)),bend=side*(1+sin(i*7)*.29)*Math.pow(Math.max(t-.15,0),1.28)*220;
       tails.beginPath();
       tails.moveTo(base,offset);
       tails.quadraticCurveTo(head*.72,.16*bend+offset-rad,head,bend+offset);
       tails.quadraticCurveTo(head*.72,.16*bend+offset+rad*.5,base,offset);
       tails.fillStyle=[i===2||i===5?'#0c98ae':'#f54a21',white,sun][b];tails.fill()
     }
     tails.restore()
  }
  fx.save();fx.translate(x,y);fx.rotate(-.17-.055*t);
  for(let j=0;j<4;j++){
    const r=26+(272+j*105)*ease(t/(.58+.13*j));
    fx.globalAlpha=.87*(1-smooth((t-.11)/.82));
    fx.beginPath();fx.arc(0,0,r,.93*j+t*2,j*.93+t*2+3.5);
    fx.strokeStyle=[red,white,orange,sun][j];fx.lineWidth=[12,3,1.6,4][j];fx.stroke()
  }
  fx.globalAlpha=clamp(1-t/.57);halo(fx,0,0,232,orange,.75);
  shape(fx,0,0,31+116*intensity,0,white);shape(fx,0,0,20+74*intensity,PI*.47,white);
  fx.restore()
}
function inkBloom(n,t,p){
 const a=t-timeline[n-127].start,u=a/(timeline[n-127].end-timeline[n-127].start);
 const L=IB.layers;for(const c of L){c.resetTransform();c.clearRect(0,0,W,H)}
 L[0].drawImage(B.canvas,0,0);
 if(n===127){IB.graph(a,u)}else bloomFX(a,u,p);
 for(const c of L.slice(1))B.drawImage(c.canvas,0,0);
}
function exportBloomLayers(){
 const res={};
 for(const [i,c] of IB.layers.entries())res[(i+1)+'_'+['原场景','远景线网','节点接线及拖尾','节点或粒子','聚光'][i]]=c.canvas.toDataURL();
 res['6_人物']=A.canvas.toDataURL();
 const lettersRGBA=new Float32Array(W*H*4);
 gl.bindFramebuffer(gl.FRAMEBUFFER,typeBuffer);
 gl.readPixels(0,0,W,H,gl.RGBA,gl.FLOAT,lettersRGBA);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 if(gl.getError()!==gl.NO_ERROR)throw Error('Type plate readback');
 const ctx=canvas().getContext('2d'),plate=ctx.createImageData(W,H);
 let painted=0;
 for(let i=0;i<lettersRGBA.length;i+=4){
   const a=clamp(lettersRGBA[i+3]);
   if(a<.007)continue;
   for(let k=0;k<3;k++)plate.data[i+k]=255*clamp(lettersRGBA[i+k]/a);
   plate.data[i+3]=255*a;painted++;
 }
 if(painted<5000)throw Error('missing glyphs');
 ctx.putImageData(plate,0,0);
 res['7_歌词']=ctx.canvas.toDataURL();res['8_前景']=F.canvas.toDataURL();
 res['9_成片参考']=out.toDataURL();return res
}
