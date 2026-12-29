// The nib and the hollow cursor trade places across the page.
function iris(x,y,diam,age,color,c=F){
 block(c,x,y,.785+age*.14,diam,k=>{
   k.lineWidth=.09;k.strokeStyle=color;k.strokeRect(-.5,-.5,1,1)
 })
}
function cover(t,p,end=false){
 let a=t-(end?265.85:22.74),u=clamp(a/(end?3.84:5.56)),hit=decay(a,10)+decay(a-1.86,9);
 paper(t);p.paper=1;p.depth=0;
 scenic(end?'S01':'S05',1.1+.075*u,0,0,end?.65:.30);
 let settle=smooth((a-.87)/.7);
 let z=end?.83:.98+.12*hit+.042*u,angle=end?-.028:-.088+.04*settle;
 const redX=547-145*(1-settle),blueX=1396+145*(1-settle);
 for(let i=0;i<3;i++){
   let y=373+i*180;
   penStroke(B,-70,y+240,2180,y-295,i===1?'#35304381':'#9c463166',i===1?3:1.4,ease((a-.1*i)/.72))
 }
 if(!end){
  disc(B,redX,563,405+52*hit,'#ec371e');
  dial(B,redX,563,443,a*.16,'#b32424');dial(B,blueX,495,446,-a*.18,'#1458b4');
  block(B,blueX,495,-.18+.16*settle,1,k=>{k.fillStyle='#155dc4';k.fillRect(-349,-349,698,698)});
  rays(B,960,520,a*.24,.25,'#43141d',87);
  dotField(B,190,250,1510,602,'#060b2629',18,2.7)
 }
 block(F,956,535,angle,z,c=>{
   const words='三年？三行！！',xs=[-712,-401,-158,126,437,674,790];
   for(let [i,ch] of Array.from(words).entries()){
    let d=a-(i<3?i*.069:.41+(i-3)*.062),v=ease(d/.194),y=(i===2?-45:i>4?-37:0);
    const px=i===2?226:i>4?220:316,col=i<3?ruby:lake;
    let x=xs[i]+(i<3?-1:1)*217*(1-v);
    if(v<=0)continue;
    print(c,ch,x+12,y+16,px,col,{angle:i===2?.13:0,edge:18,line:linen,alpha:v});
    print(c,ch,x,y,px,coal,{angle:i===2?.13:0,edge:6,line:linen,alpha:v,skew:-.045})
   }
   const k=ease((a-.78)/.55);
   if(k>.01)penStroke(c,-821,205,824,182,ruby,11,k)
 });
 if(!end){
  flurry(F,969,524,a,0,4,58);flurry(F,1128,514,a-.42,1,18,54);
  glints(F,a,1,65,.6);
  if(a>3.72){
   let m=ease((a-3.72)/.36);for(let i=0;i<3;i++)iris(785+i*159,878,23*m,t,i===0?ruby:lake)
  }
  if(a>5.32)wipe(F,(a-5.32)/.24,coal,false)
 }
 if(end&&t>269.05)tint(F,'#080918',smooth((t-269.05)/.64));
 p.flash=end?0:.38*hit;p.zoomFX=end?0:.55*hit
}
function prologue(q,t,p){
 let {n}=q,a=t-q.start,u=a/(q.end-q.start),j=decay(a,10);
 if(n===15||n===16)return cover(t,p);
 p.paper=.75;p.blue=1;
 if(n===1){
   const scale=1.34-.29*ease(u),shift=90*(1-u);
   scenic(q.bg,scale,shift,0);
   const dx=960+shift-5*scale,dy=540+9*scale;
   penStroke(F,960+shift-259*scale,540+218*scale,dx,dy,ruby,3,ease(a/1.92));
   iris(dx,dy,13+35*u,a,lake);
   ring(F,dx,dy,14+160*ease((a-1.78)/.76),'#c92b2044',2);
   tint(F,coal,1-smooth(a/.55));return
 }
 if(n===13){
   scenic(q.bg,1.11+u*.06,0,0,.96);
   for(let i=0;i<3;i++){
     let e=a-i*.46,k=ease(e/.42);
     if(k>0)penStroke(F,132,548+182*i,1770,264+182*i,i===0?ruby:lake,10,k);
     if(e>0)iris(130+1630*k,548+182*i-284*k,37,e,coal)
   }
   return
 }
 if(n===11||n===5){
   scenic(n===5?'ear':'S03',1.06+.13*u,-32*u,0);if(n===11)portrait('F20',1120+55*u,-89,1580+115*u,.02-.035*u);
   for(let i=0;i<3;i++)ring(F,n===11?626:588,467,100+65*i+92*u,n===11?'#9be5ff96':'#3f5f8788',2,2.54,3.85);return
 }
 if(n===4||n===7||n===19){
   scenic('S03',1.1+u*.07,-62*u,0);
   portrait('duel',953,48-88*u,1183+140*u);
   const x=945+45*u;
   pathLine(B,[x-259,1080,x+235,0],ruby,7);
   p.depth=.16;p.pose=[.86,.11,.4,0];p.sun=[971,457];
   if(n===7){
    block(F,940,799,-.056,1,c=>{
     penStroke(c,-553,19,545,-15,coal,193,ease(a/.23));
     scrollLine(c,'你是个特效师？',0,0,125,linen,a,{lag:.032,gap:8})
    })
   }else if(n===19){
    let k=decay(a-.442,13);burst(F,945,554,a-.442,6,0,73,.86);
    trail(p,929,562,1,a,.49,a);p.flash=.35*k;p.zoomFX=k*.37
   }return
 }
 if(n>=17){
   if(n===20){
     scenic('S04',1.12+.05*u);
     for(let i=0;i<3;i++){
      let z=ease((a-.192*i)/.57);
      penStroke(F,-27,550+i*153,1960,194+i*153,ruby,17,z);
      penStroke(F,1981,799-i*153,-104,380-i*153,lake,15,z);
      if(z>.38)burst(F,975,552,a-.192*i-.21,i,!!(i%2),37,.56)
     }return
   }
   const ids={17:'M08',18:'F27',21:'M25',22:'M25'};
   scenic(q.bg,n===18?1.05+.56*u:1.1+.13*u);
   p.depth=.52;p.pose=n<19?[.45,.2,.9,0]:[.8,.14,.46,0];p.sun=[970,558];p.blue=n===18?1:0;
   if(n===17)portrait(ids[n],575-u*81,75,1230+u*42,-.02);
   if(n===18){portrait(ids[n],1057,159-146*u,818+u*228,-.18+.23*u);glints(F,t,1,182,.91);p.spill=[.39,.28,.52]}
   if(n>=21){
    disc(B,454,584,358,ruby);dial(B,454,584,414,t*.42,ruby);
    portrait('M25',n===21?493:735+u*330,n===21?4:-83-124*u,n===21?1062:1340+230*u,-.024-.05*u);
    if(n===21)portrait('F25',1475-75*u,27,1067,.06-.055*u);
    trail(p,741,545,-1,a,.54,a);rays(F,1083,636,u,.27,coal,65);
    if(n===22&&u>.82)wipe(F,(u-.82)/.18,linen,false)
   }return
 }
 const id=q.cast[0],left=[2,3,8,9,10].includes(n),blue=!left;
 const x=left?494:1370,tx=left?1380:502;
 const dark=[2,3,6,8,9,12].includes(n);
 scenic(q.bg,1.08+.06*u,0,0);
 p.blue=+blue;p.depth=dark?.23:.09;p.sun=[tx,430];
 if(n===6||n===12)tint(B,'#111836',.19);
 let h=({2:1102,3:1440,6:1236,8:1180,9:1471,10:1424,12:1220,14:1360})[n];
 portrait(id,x+(left?1:-1)*(55*u-21*j),n===9||n===3?-121:17-u*38,h*(1+u*.052),.016*sin(t*2));
 if(n===2||n===3||n===8||n===9){p.pose=[.52,.23,.93,0];p.blue=1;glints(F,t,1,39,.38)}
 if(!q.lyric)return;
 if(n===14||n===10){
   const main=n===14?'三行':'三年？';
   const col=n===14?lake:ruby;
   if(n===14)scrollLine(F,'我只写了',tx,281,103,coal,a,{lag:.049,gap:14,edge:10,line:linen});
   let age=n===14?a-.365:a;
   block(F,tx,n===14?579:509,-.09+.045*u,1+.06*decay(age,12),c=>{
    scrollLine(c,main,0,0,n===14?346:249,col,age,{lag:.093,edge:11,line:linen});
    if(age>0)penStroke(c,-379,186,369,162,col,7,ease(age/.52))
   });return
 }
 if(n===9){
   block(F,1387,418,-.027,1,c=>{
    penStroke(c,-427,28,437,-25,coal,211,ease(a/.26));
    scrollLine(c,q.lyric,0,0,109,linen,a,{lag:.059,gap:6,edge:6,line:coal})
   });return
 }
 let col=dark?linen:coal;
 if(n===6)scrollLine(F,'听说……',tx-12,499,139,col,a,{lag:.126,gap:16,w:600});
 else scrollLine(F,q.lyric,tx,536,n===9?115:110,col,a,{gap:8,lag:.057,w:700,edge:3,line:'#192038'});
 penStroke(F,tx-277,666,tx+261,642,n===9?'#fa7347':'#89e4fa',5,ease(a/.76))
}
function afterglow(q,t,p){
 const n=q.n,a=t-q.start,u=a/(q.end-q.start);
 p.blue=1;p.paper=.78;p.glare=.13;p.spill=[0,0,.12];
 if(n===184||n===185)return cover(t,p,true);
 if(n===186){tint(B,'#080918');return}
 if(n===164){
   const da=t-220.91;
   lastStrike(da,da/3.49,true,p);
   const fade=smooth((u-.41)/.55);
   scenic('S42',1.28-.255*fade,0,0,fade,F);
   flurry(F,950,500,a-.63,1,69,101);
   p.flash=.55*decay(a-.91,8);
   tint(F,coal,smooth((u-.77)/.23));return
 }
 if(n===180||n===181){
   scenic(n===180?'sunset':'S26',1.025+.094*u,0,0);
   if(n===180&&u<.27){tint(F,linen,(1-ease(u/.27))*.72)}
   if(n===181)scenic('sunset',1.119+.04*u,0,0,1-smooth(u/.48));
   glints(F,t,0,42,.41);return
 }
 if(n===178||n===179){
  scenic('S42',1.12+.04*u);
  const left=n===178;
  portrait(left?'M18':'F21',left?588+65*u:1351-65*u,6,1245+68*u);
  p.blue=+!left;p.depth=.19;p.sun=[958,481];
  let dx=left?1041+324*u:811-309*u;
  penStroke(F,left?907:980,575,dx,555-116*u,left?ruby:lake,6,ease(a/.34));return
 }
 if(n===183||n===182){
  scenic(q.bg,1.14-.10*u);if(n===183)iris(958,559,41-27*u,3+u,lake);
  return
 }
 const blank=n===176||n===174||n===175;
 let bg=q.bg;
 if(n===167)bg='ear';
 if(n===170||n===171)scenic(bg,1.05+.095*(t-234.42)/4,0,0);
 else scenic(bg,1.06+.058*u,0,0);
 if(n===165)tint(F,coal,1-ease(a/.65));
 if(n===168||n===169||n===172||n===173||n===174||n===176){
   let x={168:1438,169:534,172:1399,173:502,174:1405,176:1311}[n];
   let top={168:16,169:154,172:104,173:35,174:83,176:-24}[n];
   let h={168:1327,169:1037,172:1121,173:1240,174:1170,176:1444}[n];
   if(n===169){scenic('S44',1.86,769-44*u,0);tint(B,'#233351',.51)}
   if(n===174||n===176)scenic('S45',1.15,0,0,.26);
   portrait(q.cast[0],x-(x-950)*.052*u,top-24*u,h*(1+.064*u),.008*sin(2*u));
   p.depth=blank?.045:.29;p.pose=blank?[.95,.032,.24,0]:[.54,.15,.94,0];p.sun=n===172?[1029,548]:[963,522]
 }
 const dark=!(blank||n===167),col=dark?linen:coal;
 let x=[169,173].includes(n)?1395:484;
 if(n===170||n===171)x=630;
 if(n===170||n===171){
   let d=t-234.42;
   print(F,'叫作',x,362,74,linen,{w:500,space:23,alpha:ease(d/.4)});
   print(F,'Lifetime',x,559,184,linen,{w:600,space:3,alpha:ease((d-.36)/.57)});
   let k=ease((d-.5)/1.08);
   penStroke(F,215,696,1022,696,'#bbebf7',2,k);disc(F,215+k*807,696,6,'#fff6d8')
 }else if(q.lyric){
    let words={167:['对了……'],169:['Niagara 里','有一个参数'],172:['它决定了','一颗粒子'],173:['能够活多久'],174:['我翻遍了','整个面板……'],176:['也没找到我的。']}[n];
    words.forEach((s,i)=>{
     let age=a-i*.48,sy=words.length===1?513:451+i*146;
     if(s.includes('Niagara'))print(F,s,x,sy,108,col,{space:5,alpha:ease(age/.45),w:600});
     else scrollLine(F,s,x,sy,n===176?86:100,col,age,{lag:n===176?.115:.073,speed:.43,gap:7,w:500,edge:dark?3:0,line:'#111f3e'})
    })
 }
 if(n===172||n===173||n===177||n===165||n===166){
   const tail=n===177,dt=t-238.4;
   const xx=tail?907+130*u:n<=166?1084+137*sin(t):998+89*sin(dt*1.08),yy=tail?556-88*u:n<=166?393:568-52*dt;
   let r=tail?1-smooth((u-.35)/.49):.73+.13*cos(t*2);
   if(r>.001){haze(F,xx,yy,91*r,'#f87f45',.38);star(F,xx,yy,21*r,linen,t*.55);disc(F,xx,yy,6*r,'#fff9da')}
   if(n===172||n===173)glints(F,t,0,27,.39)
 }
 if(n===175)iris(886+109*u,683,35+13*u,t,lake)
}
