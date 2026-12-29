// Runs between the two large silhouette shots. Wires and paper shards
// follow the same curves as the nib and the singer's hand.
function wirework(c,u,ice){
 const accent=ice?'#72fcff':'#ff6936';
 c.save();
 c.globalCompositeOperation='lighter';
 for(let i=0;i<18;i++){
   let lineX=ice?1050:781, lineY=ice?566:405;
   const a1=i*.587+u*.14, s=sin(a1),h=cos(a1);
   let sx=lineX+1360*h,sy=lineY+850*s;
   const cx=lineX+456*cos(a1+1.55),cy=lineY+332*sin(a1+1.55);
   const dx=lineX+570*h,dy=lineY+220*s;
   c.beginPath();c.moveTo(lineX,lineY);c.bezierCurveTo(cx,cy,dx,dy,sx,sy);
   c.strokeStyle=i%4===0?accent+'99':(ice?'#363cea77':'#d446265e');
   c.lineWidth=i%3===0?4:1.5;c.stroke();
   const v=(rnd(i+51)+u*(.5+.35*rnd(783+i)))%1,iv=1-v;
   const at=(a,b,d,e)=>iv**3*a+3*v*iv*iv*b+3*v*v*iv*d+v**3*e;
   const px=at(lineX,cx,dx,sx),py=at(lineY,cy,dy,sy);
   if(ice){star(c,px,py,15+8*h,accent,u*2+a1)}
   else{
     block(c,px,py,.785,1,k=>{k.strokeStyle=accent;k.lineWidth=2;k.strokeRect(-9,-9,18,18)});
     disc(c,px,py,3,cream)
   }
   haze(c,px,py,43,accent,.32)
 }
 c.restore()
}
function ribbon(t,p,ice){
 const start=verseIn[+ice],a=t-start,end=(ice?89.49:86.01)-start,u=a/end;
 const impact=exp(-a*22),k=ice?1:0;

 p.blue=k;p.depth=ice?1.07:.84;p.pose=ice?[.585,.27,.73,0]:[.65,.24,.6,0];p.sun=ice?[1052,551]:[860,615];p.slam=impact;
 p.spill=[.53+impact*.85,.2,.8];p.glare=.68;p.zoomFX=.93*impact;p.flash=impact*.28;
 night(B,t,k);
 if(!ice){
   B.save();B.globalCompositeOperation='screen';B.globalAlpha=.245;
   B.drawImage(art.S19,-412+u*106,-11-55*u,2432,1368);B.restore();
   // Converging vertex ribbons with their own foreground parallax.
   rays(B,1274,338,u,.41,'#ff6333',71);
   dial(B,492+68*u,478,473,.36*t,'#ff70358c');
   dial(B,492+68*u,478,416,-.46*t,'#e67a5173');
 }else{
   dial(B,1410,460,517,.13*t,'#199aff8a',true);
   dial(B,1410,460,430,-.16*t,'#696bfb95',true);
   disc(B,1510,350,321,'#2358b288');
   ring(B,1510,350,335,'#8ab9ffb5',3.5);
   rays(B,1052,550,u,.38,'#34b4ff',48)
 }
 wirework(B,u,ice);
 const rush=1-ease(a/.199);
 if(ice){
   // The solar arc rises from the flame in the palm.
   block(A,1500+95*rush-31*u,442,.024-.06*u,1+.096*u,c=>role('F23',-631,-554,1214,0,c));
   block(B,1066,505,-u*.6,1,c=>{
     dial(c,0,0,144+28*sin(4.4*u),-1.52*t,'#58dcffb4',true);ring(c,0,0,102,'#61ffff',2)
   });
   const y=554-103*ease(a/.79);
   haze(F,1057,y,101,'#18aaff',.65);haze(F,1057,y,54,'#35eeff',.95);
   star(F,1057,y,54+12*sin(a*11),'#feffff',-u*1.58);
   burst(F,1057,y,a,45,true,63,.67)
 }else{
   const z=1.02+.126*u;
   block(A,635+136*u-175*rush,321-28*u,-.06+.028*u,z,c=>role('M13',-1043,-314,1381,0,c));
   burst(F,668+218*u,559,a,36,false,120,.87)
 }
 glints(F,t,k,132,.74);
 activateWords(a,u,ice,p);
 if(!ice){
   for(let i=0;i<22;i++){
     const x=((i*713+u*3000)%2840)-770,y=853+rnd(i+17)*417;
     pathLine(F,[x,y,x+387,y-106],i%2?'#ff853278':'#ffcd8588',rnd(i)*6+.5)
   }
 }
 if(u>.934)wipe(F,(u-.934)/.066,cream,ice)
}
function splitGlass(c,t,impact,col){
 const y0=507,x0=938;
 for(let i=0;i<32;i++){
   const a=rnd(i+63)*TAU,r=124+((rnd(i+16)+t*(.09+rnd(i+80)*.36)+impact*(.42+rnd(i+915)*.31))%1)*1310;
   let x=x0+r*cos(a),y=y0+r*sin(a);
   const s=14+96*rnd(i+52)**2;
   block(c,x,y,a+t*1.34,s,k=>{
     poly(k,[-.8,-.17,.85,0,-.5,.22],i%5===0?col:i%2?'#272336':'#62555d');
     poly(k,[-.8,-.17,.85,0,-.04,.023],i%4?ink:col)
   })
 }
}
function shatter(t,p,ice){
 const a=t-(ice?89.49:86.01),u=a/(ice?1.51:1.23),move=ice?.686:.548;
 const word=a-move,impact=exp(-a*22),boom=word>=0?exp(-word*22):0,fall=ease(word/.58);
 const k=ice?1:0,color=ice?'#1278e0':red,deep=ice?'#062c70':'#971413';
 p.blue=k;p.depth=.37+.47*boom;p.slam=boom;p.paper=1;p.pose=[.87,.158,.23,.05];p.spill=[.05,0,.13];p.sun=[991,501];p.glare=.56;p.zoomFX=.58*impact+.65*boom;p.shake=boom;
 paper(t);
 let sx=ice?554:1351;
 const endHit=ice?.53:.36,det=ease((word-endHit)/.27);
 block(B,sx,487,.043*pow(-1,k),1-.046*u+boom*.129,c=>{
    disc(c,0,0,455,color);dial(c,0,0,498,t*.49,deep);
    ring(c,0,0,517,deep,2,-t,-t+1.73);
    rays(c,0,0,u,.57,'#000011',151)
 });
 splitGlass(B,u,fall,color);if(det>0)splitGlass(B,u+.72,det,color);
 if(ice){
    block(A,492,441,.03+.068*u,1+.075*u+boom*.08,c=>role('F19',-467,-493,1033,-.052,c))
 }else{
    block(A,1372,342,-.095+.088*u,1+.08*u+boom*.085,c=>role('M18',-760,-521,1264,0,c))
 }
 counterpoint(a,u,word,ice,p)
}
