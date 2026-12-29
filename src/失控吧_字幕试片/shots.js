function draw(t){
 const T=t-81;
 for(let c of [B,A,F]){c.resetTransform();c.clearRect(0,0,W,H);c.save()}
 const p={T,blue:0,slam:0,depth:0,flash:0,sun:[760,470],glyph:[0,0,0,0],pose:[.42,.14,1,1],spill:[0,0,.76],paper:0,zoomFX:0,glare:.62,shake:0};
 if(t<81.78)opening(t,p);
 else if(t<heroIn[0])countdown(t,p);
 else if(t<verseIn[0])hero(t,p,heroIn[0],false);
 else if(t<86.01)ribbon(t,p,false);
 else if(t<heroIn[1])shatter(t,p,false);
 else if(t<verseIn[1])hero(t,p,heroIn[1],true);
 else if(t<89.49)ribbon(t,p,true);
 else shatter(t,p,true);
 for(let c of [B,A,F])c.restore();
 castMotion(t,p);
 render(p)
}
function hero(t,p,t0,ice){
 const a=t-t0,mark=[0,.246,.488],i=a<mark[1]?0:a<mark[2]?1:2;
 const time=a-mark[i],ringing=exp(-time*17),kick=exp(-time*22);
 const d=ice?1:0;
 p.blue=d;p.slam=kick;p.letter='失控吧'[i];p.depth=(ice?1.07:1.25)+.19*ringing;
 p.pose=ice?[.312,.27,1.12,.64]:[.303,.164,1.,.65];
 p.spill=[.58+.7*kick,.85*ringing,ice?.68:.94];p.glare=.94;
 p.flash=1.38*exp(-a*30)+.105*kick;
 p.zoomFX=kick*.91;p.shake=ringing;
 const shake=sin(95*time)*kick*26, shY=cos(137*time+1.1)*kick*19;
 const x=[648,668,609][i]+shake+46*ringing-32*time;
 const y=[544,544,524][i]+shY+10*sin(8*a);
 const scale=[1620,1570,1810][i]*(1+.235*kick+.061*time);
 p.glyph=[x,y,scale,[-.075,.032,-.047][i]-.048*ringing-.033*time];
 const lx=[721,663,680][i],ly=[537,555,462][i];
 p.sun=[lx+shake,ly+shY];
 night(B,t,d);
 dial(B,1150,538,720,.45*a,ice?'#3264dc73':'#418ca866');
 dial(B,960,592,497,-.21*a,ice?'#3747c15c':'#4734536a');
 rays(B,lx,ly,a,.28+ringing*.19,ice?'#3881b2':'#783b47',210);
 const zoom=1+.029*i+.029*a+kick*.028;
 const truck=sin(4.46*a-.75);
 const eyeX=(ice?1444:1253)+(ice?33:-31)*truck+shake*.64,eyeY=(ice?302:254)+shY*.81-15*a;
 const {tipPt,eyePt}=cameraPortrait(A,ice,a,kick,i,zoom,eyeX,eyeY);
 glints(F,a+.37,d,209,.86);
 rays(F,lx,ly,a,.098+.055*kick,ice?'#b0f2ff':'#ffe1b6',98);
 burst(F,lx,ly,time,i+9,d,96,.89);
 if(i>=1)burst(F,713,481,time+.24,i+8,d,59,.78);
 const ex=tipPt.x,ey=tipPt.y;
 haze(F,ex,ey,98,ice?'#00bfff':'#fe4214',.27);
 star(F,ex,ey,13+20*ringing,ice?'#edffff':'#ffe8a1',-.6+time);
 if(i===0||i===2)burst(F,ex,ey,time,i+10,d,34,.31);
 haze(F,eyePt.x,eyePt.y,17,ice?'#31bcff':'#ff8738',.38);
 disc(F,eyePt.x,eyePt.y,2.5,ice?'#bdf9ff':'#ffe2aa');
}

function wipe(c,u,col,reverse){
 let x=-650+3500*ease(u);c.save();
 if(reverse){c.translate(W,0);c.scale(-1,1)}
 poly(c,[-20,0,x+387,0,x-310,H,-20,H],col);
 for(let i=0;i<12;i++){
  const d=x+rnd(i)*260;
  pathLine(c,[d+400,0,d-300,1080],col,1+rnd(i+22)*15)
 }
 c.restore()
}
function slash(c,age,color,v=1){
 if(age<0||age>.59)return;
 const progress=ease(age/.29),tail=smooth((age-.085)/.46);
 block(c,940,677,-.336,1,k=>{
   for(let j=0;j<26;j++){
     let y=80+52*(rnd(j+717)-.5),x=-1270+(progress*2460-160*rnd(j)),start=-1270+2610*tail-360*rnd(j+14);
     if(start>x)continue;
     k.beginPath();k.moveTo(start,y);k.quadraticCurveTo((x+start)/2,y+96,x,y-71);
     k.lineWidth=(j===0?33:1+rnd(j+78)*5)*(1-tail)*v;k.strokeStyle=j===0?color:j%5?color+'9c':cream;k.stroke()
   }
 })
}
