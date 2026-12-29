function paperFlight(q,t,p){
 const C=(x)=>Math.max(0,Math.min(1,x)), S=x=>C(x)**2*(3-2*C(x)), E=x=>1-(1-C(x))**3;
 const R=i=>{let v=Math.sin(i*87.3164+71.355)*64632.234;return v-Math.floor(v)};
 const tau=Math.PI*2, a=t-q.start, k=q.key, u=C(a/(q.end-q.start)), beat=(t-115.35)/(.46153846);
 const pulse=Math.exp(-12*(beat-Math.floor(beat))), red='#d94c36', ice='#76c9dc', ink='#262338', ivory='#f8e9cb';
 function shape(c,pts,col,stroke=null,w=1){
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
  if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function line(c,pts,col,w=1){
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function bg(id,zoom=1,cx=960,cy=540,angle=0){
  const im=art[id];if(!im)return;
  const margin=Math.max(Math.abs(cx-960)/960,Math.abs(cy-540)/540); zoom=Math.max(zoom,1+margin+Math.abs(angle)*2.1); B.save();B.translate(960,540);B.rotate(angle);B.scale(zoom,zoom);
  B.imageSmoothingQuality='high';B.drawImage(im,-cx,-cy,1920,1080);B.restore()
 }
 // Three-dimensional folded paper, projected onto the picture plane.
 function crane(c,x,y,size,yaw,roll,flap,blue){
  const col=blue?['#79bdcf','#43839d','#a6dce0','#31536f']:['#e76a49','#b83f34','#f39c70','#79342d'];
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll);
  function pt(v){
   let [X,Y,Z]=v, xx=X*ca+Z*sa, zz=-X*sa+Z*ca;
   let yy=Y*.91-zz*.28, d=1/(1+zz*.09);
   return [x+(xx*cr-yy*sr)*size*d,y+(xx*sr+yy*cr)*size*d,zz]
  }
  const f=flap, h=.82*Math.sin(f), z=.82*Math.cos(f);
  const vertices={
   body:[0,.18,0],ridge:[0,-.18,0],tail:[-.99,-.15,0],neck:[.68,-.52,0],
   head:[.91,-.51,0],beak:[1.2,-.4,0],L:[-.31,-h,z],R:[-.31,-h,-z],
   lf:[-.62,-h*.64,z*.57],rf:[-.62,-h*.64,-z*.57]
  };
  let v={};for(const n in vertices)v[n]=pt(vertices[n]);
  let faces=[
   [['tail','ridge','body'],1],[['ridge','neck','body'],0],[['neck','head','beak'],2],
   [['neck','beak','body'],1],[['tail','lf','L','ridge'],2],[['ridge','L','body'],0],
   [['tail','ridge','R','rf'],0],[['ridge','body','R'],1]
  ];
  faces.sort((a,b)=>b[0].reduce((s,n)=>s+v[n][2],0)/b[0].length-a[0].reduce((s,n)=>s+v[n][2],0)/a[0].length);
  for(const [names,ci] of faces){
   const pts=names.map(n=>v[n].slice(0,2));shape(c,pts,col[ci],ink,Math.max(.8,size*.007));
   if(size>55){
    c.save();shape(c,pts,null);c.clip();c.globalAlpha*=.31;
    // Fine diagonal engraving, clipped to each folded plane.
    for(let j=-16;j<17;j++){
     const X=x+j*size*.074;
     line(c,[[X-size*.25,y-size*1.4],[X+size*.65,y+size*.75]],ink,Math.max(.55,size*.0028))
    }
    c.restore()
   }
  }
  line(c,[v.tail,v.ridge,v.neck,v.head].map(z=>z.slice(0,2)),ivory,Math.max(.7,size*.007))
 }
 function shard(c,x,y,s,ang,blue,i,fold=1){
  c.save();c.translate(x,y);c.rotate(ang);
  let f=.18+.82*Math.abs(Math.cos(i*1.7+t*(1.4+R(i+8)*3)));
  c.scale(1,f);
  const col=blue?ice:i%3===0?red:ivory;
  shape(c,[[-s*.9,0],[-s*.22,-s*.43],[s*.95,-s*.19],[s*.35,s*.39]],col,ink,Math.max(.65,s*.018));
  shape(c,[[-s*.9,0],[s*.16,-s*.05],[s*.35,s*.39]],blue?'#5095ad':'#c68969');
  if(fold>.2)line(c,[[-s*.22,-s*.43],[s*.16,-s*.05],[s*.95,-s*.19]],ink,.7);
  c.restore()
 }
 function debris(x,y,age,count,mode){
  for(let i=0;i<count;i++){
   const ang=R(i+70)*tau,z=R(i+180), d=age*(210+850*z);
   const X=x+Math.cos(ang)*d,Y=y+Math.sin(ang)*d+age*age*69;
   shard(F,X,Y,(4+36*z*z)*(1-.45*C(age/5)),ang+age*(R(i+38)-.5)*7,i%3===0,i,mode)
  }
 }
 function trail(x,y,dir,blue,amp){
  F.save();F.globalAlpha=.55;
  for(let j=0;j<7;j++){
   const d=25+j*15, yy=y+(R(j+4)-.5)*24;
   F.beginPath();F.moveTo(x-dir*d,yy);
   F.quadraticCurveTo(x-dir*(d+75*amp),yy-14*amp,x-dir*(d+150*amp),yy-25*amp+j*4);
   F.lineWidth=j===0?2: .8;F.strokeStyle=blue?ice:red;F.stroke()
  }F.restore()
 }
 p.paper=.83;p.glare=.24;p.spill=[0,0,.68];p.blue=0;
 if(k==='fallout'||k==='scraps'||k==='fold'){
  const start=k==='fallout',fold=k==='fold';
  bg('S24',1.015+.065*u,960+(start?35:fold?110:65)*u,540);
  if(start){
   let age=a+.055;
   // Expanding ink shock and radial fragments carry the previous blast onto paper.
   for(let j=0;j<18;j++){
    const an=R(j+330)*tau,r=45+age*(220+R(j+65)*420);
    line(F,[[830+Math.cos(an)*r,500+Math.sin(an)*r*.65],[830+Math.cos(an)*(r+35*(1-u)),500+Math.sin(an)*(r+35*(1-u))*.65]],j%3?red:ink,1+R(j)*2)
   }
   debris(830,500,age,76,1);
  }else if(!fold){
   for(let i=0;i<29;i++){
    let v=R(i+40),x=150+R(i+3)*1630+Math.sin(t*1.6+i)*45,y=100+R(i+55)*860-a*(35+v*45);
    shard(F,x,y,9+29*v, i+a*(v-.5)*3,i%3===0,i)
   }
   crane(A,650+u*310,440-100*u,66+u*35,.45,-.16,1.0+u*.3,false);
   crane(A,590+u*290,590-125*u,52+u*26,2.65,.12,1.1+u*.25,true)
  }else{
   const v=S(u);
   crane(A,960-610*v,510-155*v,100+55*v,.2+.4*v,-.2,1.1+.34*Math.sin(t*10),false);
   crane(A,880-610*v,590-110*v,78+39*v,.45,.12,1.1+.34*Math.sin(t*10+2),true);
   if(u>.55)debris(870,505,(u-.55)*.55,22,1)
  }
 }else if(k==='flight'){
  // A continuous dolly down the canyon. The bridge passes are accented on the beat.
  const v=u, surge=Math.sin(v*Math.PI), z=1.015+.48*v*v;
  bg('S25',z,960+24*Math.sin(v*5.1)*surge,540+42*surge,.014*Math.sin(v*8)*surge);
  const bridge=Math.max(0,1-Math.abs(v-.37)/.065,1-Math.abs(v-.72)/.065);
  const x=970+Math.sin(v*7.3)*265*(.58+.42*surge);
  const y=487+Math.cos(v*8.2)*120;
  const size=58+72*surge+62*v*v;
  // Long sparse perspective strokes emphasize the near walls.
  for(let i=0;i<34;i++){
   let side=i%2?1:-1, ph=(R(i+170)+v*(.64+R(i+8)*.3))%1;
   let d=100+ph**2*1050, xx=960+side*d, yy=540+(R(i+12)-.5)*d*1.6;
   line(F,[[xx,yy],[xx+side*(12+ph*75),yy+(yy-540)*.09]],i%4===0?red:'#44354c70',.7+ph*.7)
  }
  const roll=.31*Math.cos(v*7.3)-.18*bridge;
  trail(x,y,1,false,1+surge);
  crane(A,x,y,size,.12+Math.sin(v*7)*.62,roll,1.02+.36*Math.sin(t*10),false);
  const xx=x-135-65*surge, yy=y+76+Math.sin(v*9)*24;
  trail(xx,yy,1,true,1+surge);
  crane(A,xx,yy,size*.79,.28+Math.sin(v*7+.5)*.55,roll-.12,1.02+.36*Math.sin(t*10+1.8),true);
  // Brief overhead bridge lip wipes the lens at the two passes.
  if(bridge>0){
   const h=bridge**2*150;
   shape(F,[[0,0],[1920,0],[1920,h*.7],[0,h]],'#a8493c',ink,1.2);
   line(F,[[0,h+3],[1920,h*.7+3]],ivory,1.5)
  }
 }else if(k==='collide'){
  bg('S23',1.01+.13*Math.sin(u*Math.PI),960,540);
  const hit=.43, d=u-hit, cross=S(u);
  const x=960+130*Math.sin(u*5), y=525;
  crane(A,x-430*(1-cross)+70*cross,y-150*(1-cross)+75*cross,150+55*Math.sin(u*Math.PI),.1,-.3+u*.65,1.1+.4*Math.sin(t*10),false);
  crane(A,x+430*(1-cross)-70*cross,y+150*(1-cross)-75*cross,132+40*Math.sin(u*Math.PI),2.8,.3-u*.65,1.1+.4*Math.sin(t*10+2),true);
  if(d>=0){
   debris(x,y,d*1.8,54,1);
   for(let j=0;j<26;j++){
    let an=R(j+800)*tau, r=E(d/.38)*(30+R(j+61)*210);
    line(F,[[x+Math.cos(an)*r,y+Math.sin(an)*r],[x+Math.cos(an)*(r+14),y+Math.sin(an)*(r+14)]],j%2?ivory:ice,1.4)
   }
   p.flash=.48*Math.exp(-d*34);p.zoomFX=.38*Math.exp(-d*18)
  }
 }else if(k==='birds'){
  bg('S26',1.03+.08*(1-u),960-45*u,540+12*u);
  // Small passing sheets continue the collision across the wide shot.
  for(let i=0;i<16;i++){
   const x=1920-(R(i+320)*1900+a*(70+R(i+52)*130))%2050;
   shard(F,x,150+R(i+97)*730,3+R(i+34)*10,t+i,i%2===0,i)
  }
 }else if(k==='clock'||k==='hatch'){
  // Clock face is baked into the background. The moving hand covers its original
  // position with a small matching paper patch before sweeping backwards.
  const z=1.015+.07*u;
  bg('S27',z,960,540);
  B.save();B.translate(960,540);B.scale(z,z);B.translate(-960,-540);
  const x=1005,y=472,radius=316;
  B.beginPath();B.arc(x,y,radius,0,tau);B.fillStyle='#f8ecd5';B.fill();
  for(let i=0;i<60;i++){
   const an=i*tau/60-Math.PI/2, r=radius-12, d=i%5===0?23:7;
   line(B,[[x+Math.cos(an)*r,y+Math.sin(an)*r],[x+Math.cos(an)*(r-d),y+Math.sin(an)*(r-d)]],ink,i%5===0?2.4:1)
  }
  const rewind=k==='clock'?u*4.3:4.3+u*6.3;
  const angle=-Math.PI/2-rewind;
  const hand=(an,len,w)=>{
   const dx=Math.cos(an),dy=Math.sin(an);
   shape(B,[[x-dy*w,y+dx*w],[x+dx*len,y+dy*len],[x+dy*w,y-dx*w],[x-dx*18,y-dy*18]],ink)
  };
  hand(angle,radius*.91,4);hand(-Math.PI/2-rewind/12,radius*.64,6);
  B.beginPath();B.arc(x,y,8,0,tau);B.fillStyle=ink;B.fill();
  for(let i=0;i<12;i++){
   const an=angle+Math.PI/2+i*.024;
   B.beginPath();B.arc(x,y,radius+9+i*2,an,an+.19);
   B.strokeStyle=i%3?'#88c5d780':'#e56d5080';B.lineWidth=.8;B.stroke()
  }
  B.restore();  if(k==='hatch'){
   const z=E(u);p.zoomFX=.32*z;p.flash=.16*z**5;
   for(let i=0;i<18;i++){
    const x=R(i+31)*1920,y=R(i+54)*1080;
    line(F,[[x,y],[x+15*z,y-8*z]],i%2?ivory:ice,.8)
   }
  }
  p.blue=1
 }
}
