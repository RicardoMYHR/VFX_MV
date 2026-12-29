// Each cel is outlined from an actual NS_Fire or NS_Lightning preview.
// The preview tabs, scale marks and cursor never enter the working rectangles.
const MV=(()=>{
 const pale='#fff2d8',aqua='#8aede8';
 const [orig,back,red,front,core]=Array.from({length:5},()=>canvas().getContext('2d'));
 const N=i=>rnd(12.119+i*9.71),mod=x=>x-Math.floor(x);
 let flames=[],arcs=[],arc=[];
 function pix(id,x,y,w,h){
   const im=art['UE_'+id];if(im.width!==1920||im.height!==1040)throw Error(id);
   const c=canvas(w,h).getContext('2d',{willReadFrequently:true});c.drawImage(im,-x,-y);
   return c.getImageData(0,0,w,h).data
 }
 // Subpixel isolines. Each crossing has a unique horizontal/vertical edge id.
 // Keep disconnected flame tongues and tiny bolt forks, including negative spaces.
 function paths(values,w,h,level,fire){
   const pts=new Map(),pairs=new Map(),seen=new Set();
   function vertex(i,axis){
     const id=2*i+axis;
     if(!pts.has(id)){
       const f=(level-values[i])/(values[i+(axis?w:1)]-values[i]);
       pts.set(id,[i%w+(axis?0:f),Math.floor(i/w)+(axis?f:0)]);
     }
     return id
   }
   const link=(a,b)=>{if(!pairs.has(a))pairs.set(a,[]);pairs.get(a).push(b)};
   for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){
     const i=y*w+x;
     const a=values[i]>=level,b=values[i+1]>=level,c=values[i+w+1]>=level,d=values[i+w]>=level;
     if(a===b&&b===c&&d===a)continue;
     const p=[];
     if(a!==b)p.push(vertex(i,0));
     if(b!==c)p.push(vertex(i+1,1));
     if(c!==d)p.push(vertex(i+w,0));
     if(d!==a)p.push(vertex(i,1));
     if(p.length===4&&a)p.push(p.shift());
     for(let j=0;j<p.length;j+=2){link(p[j],p[j+1]);link(p[j+1],p[j])}
   }
   const path=new Path2D();let count=0;
   for(const [seed] of pairs){
     if(seen.has(seed))continue;
     let id=seed;const line=[];
     while(id!==undefined&&!seen.has(id)){
       seen.add(id);line.push(pts.get(id));id=pairs.get(id).find(q=>!seen.has(q))
     }
     if(line.length<(fire?12:6))continue;
     const stride=fire?3:1,q=line.filter((_,j)=>j%stride===0);
     if(q.length<3)continue;
     const [x0,y0]=q[0],[xl,yl]=q.at(-1);
     path.moveTo((x0+xl)/2,(y0+yl)/2);
     for(const [j,[x,y]] of q.entries()){
       const [u,v]=q[(j+1)%q.length];path.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
     }
     path.closePath();count++
   }
   return {path,count}
 }
 const flamesInk=[
   [72,'#d94620','#9b2819',1.7],[142,'#ef5114','#e5441b',.94],
   [211,'#ff8521','#ffac3b',1.3],[295,'#ffc354','#ffdf76',1.3],
   [375,'#ffe89e','#fff0a1',1.2],[436,'#fffde6',null,0]
 ];
 const arcsInk=[
   [42,'#9f0e2a','#fa152b',1.32],[83,'#fc0e28','#ff3623',.72],
   [151,'#ff4621','#ff5222',.7],[228,'#ffe4a1','#ffbc50',.7],[265,'#ffffed','#fff6cb',.64]
 ];
 function cel(id,fire){
   const [x0,y0,w,h]=fire?[94,158,224,398]:[7,286,371,382];
   const channels=pix(id,x0,y0,w,h),raw=new Float32Array(w*h),values=new Float32Array(w*h);
   let max=0,area=0,foot=0;
   for(let i=0;i<w*h;i++){
     const k=i*4,r=channels[k],g=channels[k+1],b=channels[k+2];
     raw[i]=fire?r*.92+g*.72+b*.35:Math.max(0,r-.45*b+.39*g)
   }
   for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
     const i=x+y*w,mean=(raw[i-1]+raw[i+1]+raw[i-w]+raw[i+w])*.25;
     const v=values[i]=fire?.51*raw[i]+.49*mean:raw[i]*.86+mean*.14;
     max=Math.max(max,v);
     if(v>(fire?75:45)){area++;foot=Math.max(foot,y)}
   }
   if(area<(fire?2100:260))throw Error('Check capture '+id+' area '+area);
   const bands=(fire?flamesInk:arcsInk).map(([level,fill,stroke,width])=>({
     ...paths(values,w,h,level,fire),fill,stroke,width
   }));
   const anchor=fire?[207-x0,foot]:[198-x0,487-y0];
   return {id,anchor,bands,stats:{id,area,peak:Math.round(max),anchor,contours:bands.map(s=>s.count)}}
 }
 function ink(c,cel,index){
   const {path,fill,stroke,width}=cel.bands[index];
   c.fillStyle=fill;c.fill(path,'evenodd');
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(path)}
 }
 function pickFire(i){return Math.min(11,Math.floor((i+2)/5))}
 // Electrical contacts land over two vocal beats. The very last strike bridges the cut.
 const flashes=[
 // local frame, red preview, tilt, reach
 [0,0,.28,.86],[5,5,-.10,1.04],[10,1,-.23,.95],[15,4,.22,.82],
 [20,3,-.39,1.05],[25,6,-.04,1.08],[29,2,1.02,.9],[34,5,-.1,1.15],
 [39,0,.32,.94],[44,4,.15,.94],[49,1,-.20,1],[52,5,-.04,1.1],
 [55,5,3.11,.79],[60,2,-.32,.92],[65,6,2.9,.84],[70,3,-.14,.63],
 [76,0,-1.3,.48],[83,2,-.18,.34]
 ];
 function strike(i){return flashes.findLast(([f])=>f<=i)}
 function setup(){
   flames=Array.from({length:12},(_,i)=>cel('take'+String(i+5).padStart(2,'0'),true));
   arcs=Array.from('ABCDEFG').map(k=>cel('red'+k,false));
   const px=pix('arc',55,417,281,56);
   for(let x=0;x<281;x++){
     let w=0,s=0;
     for(let y=0;y<56;y++){
       const i=4*(y*281+x),weight=Math.max(0,Math.min(px[i+1],px[i+2])-69);
       w+=weight;s+=weight*(y-27)
     }
     arc.push(w?s/w:(arc.at(-1)??0))
   }
   const frames=Array.from({length:222},(_,i)=>i<55?flames[pickFire(i)].id:i>=111&&i<199?arcs[strike(i-111)[1]].id:null);
   return {fire:flames.map(o=>o.stats),lightning:arcs.map(o=>o.stats),arc:arc.length,frames}
 }
 function fire(i,a,u){
   const cel=flames[pickFire(i)],k=ease((a+.03)/.17);
   // Use the same pose transform as verseScene. Register the new root to M02's palm.
   const j=exp(-14*a),h=1272*(1+.05*u+.014*j),ratio=h/1024;
   const rot=-.02+.022*sin(3.2*u+23);
   const cx=400+43*u-36*j,cy=44-33*u+h*.4;
   const px=(603-384)*ratio,py=(481-409.6)*ratio;
   const x=cx+px*cos(rot)-py*sin(rot),y=cy+px*sin(rot)+py*cos(rot);
   // Occlude only the small baked-in pilot on the isolated portrait layer.
   block(A,cx,cy,rot,ratio,c=>{
     c.translate(-384,-409.6);
     c.globalCompositeOperation='destination-out';
     c.beginPath();c.moveTo(576,469);c.lineTo(576,421);c.lineTo(615,421);
     c.lineTo(623,463);c.lineTo(611,480.3);c.lineTo(598,482.6);c.lineTo(588,484.2);c.lineTo(578,480);
     c.closePath();c.fill();
   });
   const size=.98*(.41+.59*k);
   haze(back,x,y-100,244,'#ff9c37',.25*k);
   haze(front,x,y-37,124,'#ff912d',.48*k);
   // The outer islands, inner channels and detached tips are all from the same frame.
   for(const c of [front,core]){
     c.save();c.translate(x+9,y-1);c.rotate(.102);c.scale(size,size);c.translate(-cel.anchor[0],-cel.anchor[1]);
     const lo=c===front?0:3;
     for(let j=lo;j<lo+3;j++)ink(c,cel,j);
     c.restore()
   }
 }
 function spark(c,x,y,r,dx,dy,col){
   const a=Math.atan2(dy,dx),X=r*sin(a),Y=-r*cos(a);
   poly(c,[x-X,y-Y,x-Y*1.62,y+X*1.62,x+X,y+Y,x-dx,y-dy],col)
 }


 function smoke(a,u){
     const x=730+61*u;
     for(let j=0;j<5;j++){
       const l=[],r=[];
       for(let i=0;i<=53;i++){
         const f=i/53,xx=x+112*f+36*sin(f*10-5*a+j*.65)+45*j-40,yy=501-555*f-23*j,wd=(3+9*f)*sin(PI*f);
         l.push(xx-wd,yy);r.unshift(xx+wd,yy)
       }
       poly(back,[...l,...r],j%2?'#713b3930':'#463b5438');pathLine(back,l,'#78443273',1.6)
     }
     for(let i=0;i<24;i++){
       const f=mod(N(i)+u*.7);spark(back,737+229*N(80+i)+27*sin(i+8*f),501-510*f,3*(1-f),2,-15+6*f,i%3?'#73514f':'#d94d26')
     }

 }

 // Fine cyan wire from V1. Red discharge and after-image are the user's UE branches.
 function wire(c,x,y,X,Y,amplitude,weight,fr,stop=1){
   const len=Math.hypot(Y-y,X-x),nx=(y-Y)/len,ny=(X-x)/len;
   const m=Math.max(9,Math.round(len/25)),points=[x,y];
   for(let j=1;j<=m;j++){
     const f=j/m*stop,idx=(j*7+fr*13)%arc.length;
     const offset=(arc[idx]*3.71+31*(N(j+fr*119)-.5))*sin(f*PI)*amplitude;
     points.push(x+f*(X-x)+nx*offset,y+f*(Y-y)+ny*offset)
   }
   for(const [col,w] of [['#20cfff36',32],['#45dbea96',15],['#5df8ff',7],['#e2ffff',3.1]])pathLine(c,points,col,w*weight);
   return points
 }
 function discharge(c,shape,x,y,rot,size,alpha){
   c.save();c.translate(x,y);c.rotate(rot);c.scale(size,size);
   c.translate(-shape.anchor[0],-shape.anchor[1]);c.globalAlpha*=clamp(alpha);
   // A fine split rim keeps the red separable from the dark ink at a distance.
   c.strokeStyle='#ff58383c';c.lineWidth=5.5;c.stroke(shape.bands[0].path);
   shape.bands.forEach((b,i)=>ink(c,shape,i));
   c.restore()
 }
 function lightning(n,a,u,i){
   const bill=n===26,phase=i-111;
   const x=bill?882+65*u-36*exp(-14*a):534+44*u-36*exp(-14*a);
   const y=bill?909+13*u+16*exp(-14*a):81-10*u;
   const fade=bill?1-smooth((u-.15)/.46):1;
   if(!fade)return;
   const [at,id,tilt,mag]=strike(phase),age=phase-at,pulse=exp(-age*.48);
   const ignite=ease((a+.03)/.132),progress=bill?1:ease((a-.018)/.30);
   const beam=fade*(bill?.81:1)*(.92+.08*cos(a*29));
   const radius=mag*(bill?1.84:2.58)*(.95+.12*pulse)*(bill?1:ignite);
   const fr=Math.floor(phase/4);
   back.save();back.globalAlpha=beam;
   let echo=null;
   if(bill){
     wire(back,x,y,953+36*u,586,.47,.79,fr);
     wire(back,953+36*u,586,1030,341,.65,.63,fr+1);
     echo=[953+36*u,586]
   }else if(progress>0){
     const R=wire(back,x,y,1861,214,.85,.95,fr,progress);
     const L=wire(back,x,y,13,255,.64,.76,fr+1,progress);
     const j=clamp((a-.07)/.23),X=R.at(-2),Y=R.at(-1);
     if(j>0){
       echo=[X,Y];
       wire(back,X,Y,X-139,Y+161,.49,.46,fr+4,j);
       const split=2*Math.round((L.length/2-1)*.55);
       wire(back,L[split],L[split+1],198,304,.41,.45,fr+5,j);
     }
   }
   back.restore();
   // On the wide shot invert the Y-up strikes into the frame. Keep the fingers clear.
   red.save();red.globalAlpha=fade;
   haze(red,x+(bill?17:19),y+(bill?-61:29),bill?141:199,'#f92c23',.49+.12*pulse);
   discharge(red,arcs[id],x,y,tilt,radius,1);
   if(echo){
     const sid=(id+3)%arcs.length,alpha=bill?.7:clamp((a-.07)*5)*.84;
     discharge(red,arcs[sid],echo[0],echo[1],bill?-1.44:.41,bill?.72:1.04,alpha)
   }
   red.restore();
   front.save();front.globalAlpha=fade;
   haze(front,x,y,89+46*pulse,'#fb5927',.6);
   star(front,x,y,21+13*pulse,'#ffe99b',.16);disc(front,x,y,7,'#fffaed');
   for(let j=0;j<18;j++){
     const d=j*2.4,r=32+mod(N(j)+1.68*a)*(bill?109:161);
     const X=x+cos(d)*r,Y=y+sin(d)*r;
     if(!bill&&X<x-12&&Y>145)continue;
     spark(front,X,Y,1.32,cos(d)*17,sin(d)*17,j%3===1?'#ff9055':j%3?aqua:pale)
   }
   front.restore()
 }
 function draw(q,t){
   const i=Math.round(t*60)-2360,a=t-q.start,u=a/(q.end-q.start);
   if(MV.isolate)orig.drawImage(B.canvas,0,0);
   for(const c of [back,red,front,core]){
     c.resetTransform();c.clearRect(0,0,W,H);c.lineCap='round';c.lineJoin='round'
   }
   if(q.n===23)fire(i,a,u);
   else if(q.n===24)smoke(a,u);
   else lightning(q.n,a,u,i);
   B.drawImage(back.canvas,0,0);B.drawImage(red.canvas,0,0);
   if(MV.isolate)MV.lettering=F.canvas.toDataURL();
   F.drawImage(front.canvas,0,0);F.drawImage(core.canvas,0,0)
 }
 function exportLayers(){
   return {'1_原场景':orig.canvas.toDataURL(),'2_青电与环境':back.canvas.toDataURL(),
    '3_NS_Lightning红雷':red.canvas.toDataURL(),'4_人物':A.canvas.toDataURL(),
    '5_歌词':MV.lettering,'6_NS_Fire外焰或指尖辉光':front.canvas.toDataURL(),
    '7_NS_Fire亮芯':core.canvas.toDataURL(),'8_成片参考':out.toDataURL()}
 }
 return {setup,draw,exportLayers,isolate:false}
})();
