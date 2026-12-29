// All coordinates are in original UE client pixels or the 1920x1080 drawing space.
// Only extract shapes once. Motion is evaluated on the song clock, also when seeking.
const MV=(()=>{
 const pale='#fff2d8',deep='#112c49',red='#bc281d',amber='#ffae39',aqua='#8aede8',blue='#10649b';
 const [orig,back,mid,front]=Array.from({length:4},()=>canvas().getContext('2d'));
 const N=i=>rnd(12.119+i*9.71), mod=x=>x-Math.floor(x);
 const seg=(c,x,y,X,Y,col,w=2)=>pathLine(c,[x,y,X,Y],col,w);
 const inks={};
 let flames,arc,curve,grain,field,foam,noise,graph,thumb;
 function slab(c,x,y,w,h,col,edge=deep,n=2){
   const xy=[x+1,y+1,x+w,y-1,x+w-.5,y+h-1,x+.3,y+h+1,x+1,y+1];
   poly(c,xy,col);if(edge)pathLine(c,xy,edge,n)
 }
 function word(c,s,x,y,px,col,w=650,align='left'){
   c.fillStyle=col;c.font=w+' '+px+'px "Trebuchet MS",Arial,sans-serif';
   c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
 }
 function pix(id,x,y,w,h){
   const im=art['UE_'+id];if(im.width< x+w||im.height<y+h)throw Error(id);
   const c=canvas(w,h).getContext('2d',{willReadFrequently:true});c.drawImage(im,-x,-y);
   return c.getImageData(0,0,w,h).data
 }
 function map(id,x,y,w,h,fn){
   const data=pix(id,x,y,w,h),ctx=canvas(w,h).getContext('2d'),out=ctx.createImageData(w,h);
   for(let i=0;i<w*h;i++){const k=i*4;out.data.set(fn(data[k],data[k+1],data[k+2],i),k)}
   ctx.putImageData(out,0,0);return ctx.canvas
 }
 // Aggregate each bright island into one brush mark. Stratified sampling for the
 // overlapping 10100 burst retains the real gaps and avoids painting a white disk.
 function grains(id,dense=false){
   const w=370,h=523,img=pix(id,6,158,w,h),hits=[];
   const mask=Uint8Array.from({length:w*h},(_,i)=>+(img[i*4+1]>102));
   if(dense){
     for(let y=0;y<h-9;y+=8)for(let x=0;x<w-9;x+=8){
       const i=y*w+x,X=x+Math.floor(8*N(i)),Y=y+Math.floor(8*N(i+1));
       if(mask[Y*w+X])hits.push([X+6,Y+158,1.5+N(i+4)*3])
     }
   }else{
     for(let i=0;i<w*h;i++)if(mask[i]){
       const q=[i];mask[i]=0;let x=0,y=0;
       for(let j=0;j<q.length;j++){
         const u=q[j];x+=u%w;y+=Math.floor(u/w);
         for(const k of [u-w,u+w,u+1,u-1])if(mask[k]){mask[k]=0;q.push(k)}
       }
       if(q.length>=3&&q.length<1600)hits.push([x/q.length+6,y/q.length+158,Math.sqrt(q.length/PI)])
     }
   }
   if(hits.length<20)throw Error('Too few samples in '+id);return hits
 }
 function tongue(id){
   const w=160,h=335,d=pix(id,110,157,w,h);
   return [0,1,2].map(b=>{
     const edge=[];
     for(let y=0;y<h;y+=3){
       let lo=w,hi=-1;
       for(let x=0;x<w;x++){
         const k=(y*w+x)*4;
         if(d[k+b]>[114,151,130][b]){lo=Math.min(lo,x);hi=Math.max(hi,x)}
       }
       if(hi-lo>3)edge.push([lo-82,hi-82,y-314]);
     }
     if(edge.length<15)throw Error('Flame '+id);
     return edge
   })
 }
 function trace(id,x,y,w,h,fn){
   const d=pix(id,x,y,w,h),arr=[];
   for(let i=0;i<w;i++){
     let v=0,p=0;
     for(let j=0;j<h;j++){const k=(i+j*w)*4,z=fn(d[k],d[k+1],d[k+2]);v+=z;p+=z*j}
     arr.push(v?p/v:arr.at(-1)??0)
   }
   return arr
 }
 function setup(){
   flames=['flame','flame2','flame3','flame4'].map(tongue);
   arc=trace('arc',55,417,281,56,(r,g,b)=>Math.max(0,Math.min(g,b)-69)).map(y=>y-27);
   curve=trace('curve',1626,403,243,98,(r,g,b)=>Math.max(0,r-Math.max(g,b)-32));
   if(curve[1]>16||curve[239]<72)throw Error('Scale Alpha keyframes');
   field=grains('rain');foam=grains('spray');grain={};
   for(const k of [100,200,10100])grain[k]=grains('cloud'+k,k>200);
   noise=map('panner',1212,473,96,96,(r,g,b,i)=>{
     g+=N(i)*35-18;return g<50?[15,44,69,255]:g<102?[41,107,134,255]:g<163?[149,217,204,255]:g<199?[255,196,102,255]:[255,240,210,255]
   });
   graph=map('material',478,146,1354,765,(r,g,b,i)=>{
     const peak=Math.max(r,g,b),diff=peak-Math.min(r,g,b);
     if(diff>20)return r>g?[255,151,82,231]:[133,224,215,207];
     if(peak>55)return [217,248,223,255*clamp((peak-51)/75)];
     return [3,24,44,200*clamp((25-peak)/9)]
   });
   // Exclude the overlapping tooltip in the bottom corner of the source panels.
   for(const [id,y,h] of [['panel',212,274],['lifetime',212,274],['curve',212,320]]){
     inks[id]=map(id,1545,y,362,h,(r,g,b,i)=>{
       const peak=Math.max(r,g,b);
       if(peak-Math.min(r,g,b)>47)return r>g?[167,69,35,240]:[21,116,140,228];
       if(peak>69)return [17,41,68,240*clamp((peak-69)/84)];
       return [42,106,152,peak<24?54:peak<41?17:5]
     })
   }
   // Actual isolated Grain sprite on black, remapped into crosshatched gold.
   thumb=map('lifetime',121,393,142,157,(r,g,b,i)=>[255,212,128,Math.min(g*1.2,140)*(i%5===1?.4:1)]);
   return {flame:flames.map(f=>f.map(l=>l.length)),arcColumns:arc.length,scaleAlpha:[curve[0],curve.at(-1)],rain:field.length,spray:foam.length,
     cloud:Object.fromEntries(Object.entries(grain).map(([k,v])=>[k,v.length])),material:'M_InkFlow_V1',parameter:'Lifetime',value:2.0}
 }
 function spark(c,x,y,r,dx,dy,col){
   const a=Math.atan2(dy,dx),X=r*sin(a),Y=-r*cos(a);
   poly(c,[x-X,y-Y,x-Y*1.62,y+X*1.62,x+X,y+Y,x-dx,y-dy],col)
 }

 function ignition(n,a,u){
   if(n===23){
     const x=400+43*u-36*exp(-14*a)+1272*.234*(1+.05*u),y=44-33*u+1272*.451*(1+.05*u)-11*sin(3*u);
     const k=ease((a+.02)/.34),h=(.23+.85*k)*(1+.076*sin(a*14));
     haze(front,x,y-85,257,'#ff891e',.37*k);
     block(front,x,y,-.018,h,c=>{
       const tick=Math.floor(a*12),s=flames[[0,1,2,3,2,1][tick%6]];
       for(let b=0;b<3;b++){
         const l=[],r=[];
         for(const [L,R,Y] of s[b]){
           const f=-Y/315,drift=f*35*sin(a*12+Y*.027)+f*f*37,ww=(.99+.1*cos(Y*.046+tick)-.35*f)*(1-.14*b);
           l.unshift(L*ww+drift,Y*(1-b*.025));r.push(R*ww+drift,Y*(1-b*.025))
         }
         const line=[0,3,...l,...r,0,3];
         poly(c,line,['#ed3b11','#ff9520','#ffed96'][b]);
         if(b!==1)pathLine(c,line,b===0?'#a9301c':'#fff3a1',b===0?2.3:1.3)
       }
       for(let i=0;i<3;i++){
         const sg=i%2?-1:1;
         c.beginPath();c.moveTo(sg*9,-3);c.bezierCurveTo(sg*112,-73,sg*29,-85-i*8,sg*(72+9*sin(11*a+i)),-142-i*31);
         c.bezierCurveTo(sg*45,-86,sg*76,-102,sg*9,-3);c.fillStyle=i===2?'#ffb124':'#ed5018';c.fill()
       }
       for(let i=0;i<29;i++){
         const f=mod(N(i)+a*(.85+.44*N(i+1))),sg=i%2?1:-1;
         const X=sg*(26+f*96*N(i+3))+13*sin(i+8*a-f*4),Y=-27-383*f;
         spark(c,X,Y,(2+4*N(i+6))*(1-f*.82),sg*f*5,-(21-11*f),i%2?red:'#ff9529')
       }
       star(c,2,-51,24,pale,.08);star(c,77,-182,14,pale,.27)
     });
   }else if(n===24){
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
   }else{
     const bill=n===26,v=bill?1-smooth(u/.62):1,k=bill?1:ease(a/.21);
     if(!v)return;
     // Carry the arc down to the index finger across the close-up cut.
     const x=bill?882+65*u-36*exp(-14*a):534+44*u-36*exp(-14*a);
     const y=bill?909+13*u+16*exp(-14*a):81-10*u;
     const fr=Math.floor(a*15);
     function bolt(c,x,y,X,Y,strength,branch){
       const line=[x,y],lean=Math.atan2(Y-y,X-x),m=branch?13:39;
       for(let j=1;j<=m;j++){
         const f=j/m,st=(arc[(j*6+fr*13)%arc.length]*4.2+41*(N(j+fr*119)-.5))*sin(f*PI)*strength;
         line.push(x+f*(X-x)-st*sin(lean),y+f*(Y-y)+st*cos(lean))
       }
       for(const [col,w] of [['#22dbff34',30],['#44effe',11],['#fffde6',4.6]])pathLine(c,line,col,w*strength);
       if(!branch)for(const j of [7,18,26,32]){
         const sg=j%4===2?1:-1;
         bolt(c,line[j*2],line[j*2+1],line[j*2]+92,line[j*2+1]+sg*(87+120*N(j+fr)),.37,true)
       }
     }
     back.save();back.globalAlpha=v;
     if(bill){
       bolt(back,x,y,953+36*u,586,.44,true);
       bolt(back,953+36*u,586,1030,341,.51,false)
     }else{
       bolt(back,x,y,x+1263*k,y+139*k,.91,false);
       bolt(back,x,y,x-556*k,y+187*k,.61,false)
     }
     back.restore();
     front.save();front.globalAlpha=v;
     haze(front,x,y,154,'#1fecff',.75);star(front,x,y,37,'#fdffdc',.15);
     for(let i=0;i<28;i++){
       let d=i*2.4,r=42+mod(N(i)+1.71*a)*196;
       spark(front,x+cos(d)*r,y+sin(d)*r,2.1,cos(d)*27,sin(d)*27,i%3?aqua:pale)
     }
     front.restore()
   }
 }
 function handle(n,a,u){
   const shader=n===35,ink=shader?blue:red,k=shader?1:ease(a/.65);
   block(mid,981+23*ease(a/.2),774+.5*sin(8*a),-.024,1,c=>{
     const len=shader?474:763;
     slab(c,-8,-6,len+18,221,shader?'#fff8e9e3':'#fff6dfea',ink,2.5);
     for(let j=0;j<5;j++)seg(c,21,61+31*j,len-24,61+31*j,ink+'49',1);
     for(let j=0;j<9;j++)seg(c,25+j*(len-50)/8,58,25+j*(len-50)/8,194,ink+'46',1);
     word(c,'Scale Alpha',23,25,28,ink,750);word(c,'FloatCurve',len-20,25,24,ink,520,'right');
     const line=[];
     for(let j=0;j<=Math.round(242*k);j+=2)line.push(26+(len-51)*j/242,54+1.36*curve[j]);
     if(line.length>2){
       const x=line.at(-2),y=line.at(-1);
       pathLine(c,line,ink,6);pathLine(c,line.map((r,i)=>r+3*N(i)),ink+'9c',1.6);
       for(const [X,Y] of [[line[0],line[1]],[x,y]]){
         block(c,X,Y,.785,1,ctx=>slab(ctx,-8,-8,16,16,pale,ink,4))
       }
       if(!shader){ring(c,x,y,17+6*sin(a*8),ink,2);seg(c,x,y,x+55,y-65,ink);disc(c,x+55,y-65,4,ink)}
     }
     if(shader){
       const f=ease(a/.24);c.globalAlpha=f;
       const pos=604+53*(1-f);
       c.beginPath();c.moveTo(482,103);c.bezierCurveTo(547,102,504,165,pos,165);c.strokeStyle=ink;c.lineWidth=5;c.stroke();
       slab(c,pos,0,212,229,deep,blue,3);slab(c,pos,0,212,44,blue,blue);
       word(c,'Flow Noise',pos+17,22,27,pale);c.drawImage(noise,pos+17,58,152,152);
       disc(c,pos+193,82,7,amber);disc(c,pos+193,110,6,'#f76533');disc(c,pos+193,137,6,aqua);
       disc(c,pos,165,10,ink);disc(c,pos,165,5,pale);
       seg(c,pos+23,67+136*u,pos+162,67+136*u,pale,2);
     }
   });
 }

 function whirlwind(a,u){
   const impact=u>=.665,v=clamp((u-.665)/.335),pts=grain[10100];
   for(let i=0;i<pts.length;i+=2){
     const [X,Y,R]=pts[i],dx=X-192,dy=Y-306,theta=Math.atan2(dy,dx)+u*(1.15+N(i)*.37);
     const radius=(219+Math.hypot(dx,dy)*1.72)*(1+.079*sin(6*theta+u*3));
     const x=1450+radius*cos(theta),y=531+radius*sin(theta);
     if(!impact){
       const inside=radius<426;
       const tx=cos(theta),ty=sin(theta);
       spark(back,x,y,R*(i%22?.75:1.45),-ty*(12+N(i)*16),tx*18,inside?(i%6?pale:'#ffc054'):i%8?'#9b201d':deep)
     }else{
       // Launch outwards from the stressed syllable, each shard keeps its heading.
       const d=theta+v*.21,r=(165+radius*.32)+(656+N(i)*1160)*v;
       const xx=565+cos(d)*r,yy=527+sin(d)*r*.63,ext=(15+58*N(i))*(1-.64*v);
       spark(back,xx,yy,R*(1-.59*v),cos(d)*ext,sin(d)*ext*.63,i%4?'#ff6734':pale)
     }
   }
 }
 function cascade(n,t,a,u){
   const second=n===93,v=t-134.63,k=second?1-smooth(a/.82):ease(a/.55),f=second?ease(a/.68):0;
   const fall=(h,off)=>818+off+35*sin(h*3.6+v*.9)+h*63;
   // The second cascade follows the edge of the painted roll of paper in S28.
   const lip=1480+30*v,water=(h,off)=>lip+off*(.54+.36*h)-105*h-301*h**5;
   for(let j=0;j<21;j++){
     const path=[];
     for(let i=0;i<=42;i++){
       const h=i/42,X=water(h,9.7*(j-10)+8*sin(j+7*h-3*v));
       path.push(X,217-12*v+884*h)
     }
     pathLine(back,path,j%4?'#87fffe4b':'#eafff2bc',j%4?9:1.8)
   }
   for(let i=0;i<field.length*2;i++){
     const [x,y,r]=field[i%field.length],h=mod(y/523+v*.73+(i>=field.length?.5:0));
     const X=water(h*h,x-192),Y=219-12*v+884*h*h;
     spark(back,X,Y,Math.min(4,r*.5),-(3+36*h**8),4+19*h,i%4?aqua:pale)
   }
   if(k>.001){
     back.save();back.globalAlpha=k;
     for(let d=0;d<20;d++){
       const p=[],r=[],wd=6+N(d)*22;
       for(let j=0;j<37;j++){
         const h=j/36,y=-26+1155*h,X=fall(h,(d-10)*14)+14*sin(d+h*7-v*2.1);
         p.push(X,y);r.unshift(X+wd*(.78+.3*sin(h*12+d-v*5)),y)
       }
       poly(back,[...p,...r],['#70f1fb3b','#91ffd523','#034a64a4','#90edff7a'][d%4]);
       pathLine(back,p,d%3?'#b0fff985':'#d5fff4',d%3?1.3:2.3)
     }
     for(let j=0;j<3;j++)for(const [i,[x,y,r]] of field.entries()){
       const h=mod((y-158)/523+j/3+v*(.55+.21*N(i+22*j))),yy=1185*h*h-30,X=fall(h*h,(x-192)*(1.25+j*.17));
       const length=4+68*h*(1+.35*j);
       spark(back,X,yy,Math.min(5,r*.81),length*(.055+.25*cos(h*h*3.6+v*.9)),length,(i+j)%7===0?amber:(i+j)%3?pale:aqua)
     }
     back.restore();
     // Mark the water with the sampled stack, like narrow strips of typeset paper.
     for(let j=0;j<6;j++){
       const h=mod(v*.46+j/6),y=1421*h-310,x=fall(y/1000,j%2?-13:-119);
       block(mid,x,y,-.07*cos(4*h+v*.9),.42,c=>{
         c.globalAlpha=.49*k;slab(c,0,0,328,272,'#a2e6e3',aqua);
         c.drawImage(inks[j%2?'lifetime':'panel'],0,0,328,272)
       })
     }
   }
   if(second){
     back.save();back.globalAlpha=f*.72;
     back.drawImage(graph,397-114*u,61,1499,888);
     back.restore();
     for(let j=0;j<3;j++){
       const x=820+151*j,y=797+46*sin(j*2+u*2.1);
       block(mid,x,y,-.035+j*.018,.96,c=>{
         c.globalAlpha=f;
         c.beginPath();c.moveTo(-96,259);c.bezierCurveTo(-9,254,-96,51,0,51);c.strokeStyle=j===1?'#ffbc6a':aqua;c.lineWidth=3;c.stroke();
         slab(c,0,0,118,97,'#132e4be5',aqua);slab(c,0,0,118,28,'#215b71',aqua);
         word(c,['TexCoord','Panner','Flow Noise'][j],9,14,18,pale);
         if(j===2)c.drawImage(noise,14,35,55,55);
         else{for(let m=0;m<2;m++){seg(c,17,47+m*25,72-m*17,47+m*25,aqua,3);disc(c,103,47+m*25,5,amber)}}
         disc(c,0,51,7,pale);disc(c,118,49,6,amber)
       })
     }
   }
   for(const c of [back,mid]){
     c.save();c.globalCompositeOperation='destination-out';
     c.translate(1413,second?542:561);c.scale(1,second?.39:.49);
     const grad=c.createRadialGradient(0,0,130,0,0,677);
     grad.addColorStop(0,'#000e');grad.addColorStop(.74,'#000c');grad.addColorStop(1,'#0000');
     c.fillStyle=grad;c.fillRect(-682,-682,1364,1364);c.restore()
   }
   for(let j=0;j<2;j++)for(const [i,[x,y,r]] of foam.entries()){
      const f=mod(v*(1.1+N(i))+y/503+j*.5),vx=(x-192)*3.7,vy=246+242*N(i);
      const xx=(j?1168:866)+vx*f,yy=1093-vy*f*(1-f)*1.83,dy=vy*(2*f-1)*1.83;
      spark(mid,xx,yy,Math.min(5,r*.73),vx*.024,dy*.024,i%5?aqua:amber)
   }
 }
 function halve(n,a,u){
   const count=n===96?200:n===99&&u>.284?10100:100;
   const few=n===97||n===99,xc=few?876:410,base=few?756:470;
   const blast=n===99?ease((u-.284)/.48):0;
   const pts=grain[count];
   for(let i=0;i<pts.length;i++){
     const [x,y,r]=pts[i],dx=x-192,dy=y-301;
     const m=n===96?1.45+u*.45:n===97?.85+u*.37:n===98?1.55:.65+blast*(2.11+N(i)*.64);
     const XX=xc+dx*m+11*sin(i+2*u),YY=base+dy*m*(n===98?.26:few?.79:1.05)+14*cos(i+u*2);
     if(n===99&&XX<835&&YY>180&&YY<796)continue;
     const color=i%4===0?red:i%5===0?'#d89031':deep;
     if(n===99&&blast>.01)spark(back,XX,YY,r*.77,dx*.085,dy*.065,color);
     else {disc(back,XX,YY,Math.min(12,r*(n===96?1.46:1.1)),color);if(i%6===0)ring(back,XX,YY,r*2.4,color,1.38)}
   }
   if(n===97&&u<.65){
     const k=ease(u*3);
     block(mid,835,537,-.42,1,c=>{c.globalAlpha=1-smooth((u-.26)/.33);penStroke(c,2,-237,-12,312,red,12,k)})
   }
   block(mid,few?243:173,873,-.031,1,c=>{
     slab(c,0,0,508,90,'#fff5dfe8',deep,2.6);
     poly(c,[16,38,34,39,25,51],deep);
     word(c,'Spawn Count',51,47,36,deep);
     slab(c,301,10,187,69,deep,deep);seg(c,310,18,311,71,amber,4);
     word(c,String(count),471,47,43,pale,700,'right');
     if(n===97)penStroke(c,305,87,479,86,red,7,ease(u*3));
     if(n===99)star(c,491,7,33*blast,red,.2)
   })
 }

 function lifetime(n,t,a,u){
   if(n===169){
     const x=1019+729*smooth(u),y=728-31*sin(u*PI);
     haze(mid,x,y,52,'#ff995d',.41);star(mid,x,y,8+6*sin(PI*u),pale,t*.53);
     return
   }
   if(n>=172){
     const d=t-238.4,xx=998+89*sin(d*1.08),yy=568-52*d;
     mid.save();mid.globalAlpha=.77;
     mid.drawImage(thumb,xx-47,yy-52,94,104);
     for(let i=0;i<18;i++){
       let w=d-i*.021;
       disc(mid,998+89*sin(w*1.08),568-52*w,2.72-.14*i,i%3?pale:amber)
     }
     mid.restore();return
   }
   const d=t-234.42,q=ease((d-.21)/.54),value=ease((d-.79)/.49);
   const sx=960+532*(1.05+.095*d/4),sy=562,reach=smooth((d-.78)/1.47);
   back.save();back.globalAlpha=.39*q;
   for(const r of [425,467]){back.setLineDash(r===425?[]:[4,15]);ring(back,sx,sy,r,'#afe5ee',1.7,.91,5.18)}
   back.restore();
   mid.save();mid.globalAlpha=q;mid.translate(-34*(1-q),0);
   slab(mid,93,405,1119,266,'#16334fdc','#b2e9e4',2.5);
   seg(mid,98,407,98,670,'#8ccecb',10);
   poly(mid,[131,532,164,531,148,551],pale);
   slab(mid,884,461,267,143,'#0c253c','#aee3e2',2.5);
   seg(mid,893,594,901+202*value,594,'#fa9569',6);
   pathLine(mid,[1169,526,1184,542,1196,527],aqua,3);
   mid.save();mid.globalAlpha*=value;word(mid,'2.0',1014,537,72,pale,500,'center');mid.restore();
   // One continuous underline. The last point follows the painted hourglass zoom.
   const line=[];
   for(let i=0;i<=Math.floor(160*reach);i++){
     const h=i/160,x=187+h*(sx-187),y=641-84*h**6+2*sin(8*h);
     line.push(x,y)
   }
   if(line.length>2){
     pathLine(mid,line,'#ff995f',5);pathLine(mid,line.map((v,i)=>i%2?v+7:v),'#fce2a6',1);
     disc(mid,line.at(-2),line.at(-1),9,pale);
     if(reach>.99){
       for(let j=0;j<6;j++){
         const h=mod((d-2.22)*.72+j/6);
         disc(mid,sx+2*sin(j),sy+217*h*h,3.5,pale)
       }
       haze(mid,sx,sy,107,'#ff7a3e',.6);
       star(mid,sx,sy,36+7*sin(d*5),'#ff8b54',.04);disc(mid,sx,sy,8,pale)
     }
   }
   mid.restore()
 }
 function search(n,a,u){
   if(n!==174)return;
   const f=smooth((u-.022)/.17)*(1-smooth((u-.75)/.23)),c=mid;
   c.save();c.globalAlpha=f;
   c.beginPath();c.rect(0,0,1180,366);c.clip();
   const lift=smooth((u-.232)/.13)+smooth((u-.492)/.13);
   for(const [j,k] of ['panel','lifetime','curve'].entries()){
     const v=j-lift;
     if(Math.abs(v)>1.1)continue;
     block(c,362+112*v+32*sin(a*2),104+v*278,-.052+.078*v,1.36,g=>{
       g.globalAlpha*=clamp(1-Math.abs(v)*.85);
       slab(g,-11,-13,383,186,'#fff8ea',deep,1.5);
       const sy=j===2?74:0;
       g.drawImage(inks[k],0,sy,362,160,0,0,362,160);
       seg(g,-6,21,-6,135,blue,4);
       const y=j===2?29:j===1?126:105;
       pathLine(g,[8,y+10,110,y+11,231,y+9],red,1.5)
     })
   }
   c.restore()
 }
 function draw(q,t,p){
   const n=q.n,a=t-q.start,u=a/(q.end-q.start);
   MV.shot=n;
   if(MV.isolate)orig.drawImage(B.canvas,0,0);
   const used=n<=26?[back,front]:n===66?[back]:[back,mid];
   for(const c of MV.isolate?[back,mid,front]:used){
     c.resetTransform();c.clearRect(0,0,W,H);c.lineCap='round';c.lineJoin='round'
   }
   if(n<=26)ignition(n,a,u);
   else if(n<=35)handle(n,a,u);
   else if(n===66)whirlwind(a,u);
   else if(n<=93)cascade(n,t,a,u);
   else if(n<=99)halve(n,a,u);
   else if(n<=173)lifetime(n,t,a,u);
   else search(n,a,u);
   for(const c of used)if(c!==front)B.drawImage(c.canvas,0,0);
   if(used.includes(front)){
     if(MV.isolate)MV.baseF=F.canvas.toDataURL();
     F.drawImage(front.canvas,0,0)
   }
 }
 function exportLayers(){
   const res={'1_底画':orig.canvas.toDataURL(),'2_粒群与远景':back.canvas.toDataURL(),'3_参数与笔触':mid.canvas.toDataURL(),'4_人物':A.canvas.toDataURL()};
   if(MV.shot===66){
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

     res['5_立体歌词']=ctx.canvas.toDataURL();
   }
   res['6_歌词与前景']=MV.shot<=26?MV.baseF:F.canvas.toDataURL();
   if(MV.shot<=26)res['7_掌心光效']=front.canvas.toDataURL();
   res['9_成片参考']=out.toDataURL();return res
 }
 return {draw,setup,exportLayers,isolate:false};
})();
