// Rap as brush lettering. Each line breaks on the part of speech that carries the joke.
// The primary ink never waits for a previous line to finish.
const lineBreaks={
 23:'第一年|学火',24:'熬得两眼|冒烟',25:'第二年|学电',26:'欠了不少|电钱',27:'第三年终于让|巨龙绕着剑尖',28:'第四年老板|给我看了条短片',
 29:'我给风|写了噪声',30:'给雨|做了碰撞',31:'给每一颗火星|都安排了去向',32:'为了那零点几秒|恰到好处的光',33:'我看过凌晨|四点、六点的太阳',
 34:'左手|拉曲线',35:'右手|调材质',36:'一张溶解贴图|改了七十次',37:'师父说别着急|要沉淀、要坚持',38:'现在师父转行|去卖提示词',
 39:'|嘘……',40:'你看这算力|多耀眼',41:'进不了|实机',42:'只配活在|视频里面',43:'手搓的|尊严',44:'在弹窗面前|多可怜',45:'既然|都在演',46:'那就撕碎|性能的底线！',
 47:'嫌我|着色编译慢？',48:'嫌我参数|太卷太怪？',49:'那就关掉|优化限制',50:'GPU|直接干超载！',51:'什么 Draw Call|和预算',
 92:'Niagara 里|藏着我的青春',93:'几百个节点|换来一句不够逼真',94:'他说这团火焰|缺少一点灵魂',95:'我说我的灵魂|已经拿去升温',
 96:'粒子|太多',97:'砍掉|一半',98:'层次|不够',99:'再加|一万',100:'性能|超标',101:'今晚|再干',102:'明早|九点',103:'记得|交版',
 104:'显卡在|咆哮',105:'处理器在|祈祷',106:'显存亮起|红灯',107:'我还要对着|屏幕笑',108:'策划说这个技能|感觉有一点小',109:'我把半个地图|炸了',110:'他说|刚刚好',
 111:'要黑得|透亮',112:'要白得|深邃',113:'要华丽|低调',114:'要廉价|高贵',115:'要有|打击感',116:'又不能|太碎',117:'要五彩斑斓的|黑！'
};
function verseScene(q,t,p){
 const n=q.n,a=t-q.start,dur=q.end-q.start,u=a/dur,j=decay(a,14),second=n>90;
 const [head,pay]=lineBreaks[n].split('|');
 if((head+pay).replaceAll(' ','')!==q.lyric.replaceAll(' ',''))throw Error('lyric '+n);
 const build=n>=46&&n<=51,mono=n>=111&&n<=114,quick=n>=96&&n<=103;
 const light=[23,24,27,34,35,36,37,38,43,44,51,94,95,96,97,98,99,108,109,110,111,113].includes(n);
 const id=q.cast[0],ice=(id||'')[0]==='F'||[25,26,30,35,92,93,101,102,104].includes(n);
 const dark=!light;
 const left=!(ice&&![25,26,30,35,40,92,93,101,102,104].includes(n))&&![27,33,37,38,43,47,48,51,97,99,107,110].includes(n);
 const tx=left?1392:509,cx=left?465:1444,sg=left?1:-1;
 let line=light?coal:linen,base=light?linen:coal,accent=light?(ice?'#125897':'#ca291b'):(ice?'#85efff':'#ff9c52');
 if(n===106)accent='#ff4336';
 if(mono){line=light?'#171620':'#fffaee';accent=line}
 if(n===117)return blackPrism(q,t,p);
 p.paper=light?.94:.29;p.blue=+ice;p.depth=build?.55:light?.05:.16;p.pose=light?[.925,.06,.23,0]:[.74,.095,.61,.09];p.sun=[954,420];p.spill=[build?.23:0,0,build?.47:.125];p.glare=build?.49:.145;
 const beatOffset=(t-(second?134.63:39.32))/.46154,beat=exp(-8*(beatOffset-Math.floor(beatOffset)));
 let zoom=1.085+.055*u+(build?.08*j:.014*j);
 if([31,32,34,35,47,48,92,93,101,102,103].includes(n)){
  const ref=timeline[({32:31,35:34,48:47,93:92,102:101,103:101})[n]-1]||q;zoom=1.135+.058*(t-ref.start)
 }
 if(n===44){scenic('window',1.03+.09*u);p.blue=1;p.depth=0;line=linen;accent='#8adffe';base=coal}
 else if(mono){
   if(light)paper(t);else tint(B,coal);
   disc(B,cx,491,484+25*j,light?coal:linen);
   ring(B,cx,491,509,light?coal:linen,1.3);
   for(let i=0;i<4;i++)ring(B,cx,491,422+8*i,light?'#ffffff84':'#41415b44',1.8,t+i,t+i+.74)
 }else{
  scenic(q.bg,zoom,sg*(36*u-18),8*sin(2*u));
  if(dark)tint(B,'#07142c',n===33?.17:([25,26,29,30,92,93,100,101,102,103].includes(n)?.36:.17));
  if([23,24,94,95].includes(n))tint(B,'#fff5dc',.69);
  if(n===27||n===108||n===109)tint(B,linen,.16)
 }
 if(n===27||n===108||n===109){
  // Keep the paper dragon and model town inside the frame.
  if(n===27){scenic('S09',1.075,-50*u,0);ring(B,1415,648,411,'#c331307f',2,-2.78+u,-1.3+u)}
  if(n===109){
   let e=a-.291,v=ease(e/.6);
   if(e>=0){ring(B,1256,501,490*v,'#c62b1985',5*(1-v));flurry(F,1256,528,e,0,17,75);p.flash=.15*decay(e)}
  }
 }
 if(n===104){
  const r=352+44*beat;
  disc(B,515,520,r,'#080c1af1');dial(B,515,520,r,t*.69,'#ff734fbd');
  for(let i=0;i<9;i++)block(B,515,520,i*TAU/9+a*4.2,1,c=>{
    c.beginPath();c.moveTo(61,21);c.bezierCurveTo(99,-7,214,-103,286,-89);
    c.quadraticCurveTo(316,-47,304,35);c.quadraticCurveTo(193,-28,80,46);
    c.fillStyle='#415174';c.fill();pathLine(c,[90,41,211,16,301,34],'#fa6546',4)
  });
  disc(B,515,520,73,ink);ring(B,515,520,73,'#df472c',4);
 }
 if(n===96||n===98){
   let mult=n===96?1:.54;
   for(let i=0;i<123*mult;i++){
    let x=110+rnd(i+81)*785,y=133+rnd(i+21)*829;
    disc(B,x,y+19*sin(i+u*4),1.75+9*rnd(i+189)**4,i%3?coal:ruby)
   }
 }
 if(n===29||n===30){
  B.save();
  for(let i=0;i<82;i++){
   let x=rnd(i+18)*2300-160,y=(i*448+t*(n===29?116:-730)+9e4)%1460-175;
   pathLine(B,n===29?[x-350,y+40,x+36,y-38]:[x-20,y+121,x+16,y-34],'#c1f3ff6a',1+(i%5===0?2:0))
  }B.restore()
 }
 if(n===34||n===35||n===36){
   const end=clamp((t-54.02)*1.93);
   for(let k=0;k<4;k++){
    B.beginPath();
    for(let i=0;i<150*end;i++){let x=13*i,y=674+98*k+158*sin(i*.064+u*2+k*.22);B.lineTo(x,y)}
    B.strokeStyle=k?'#46322e4d':accent;B.lineWidth=k?1.3:4;B.stroke()
   }
 }
 if(n===93||n===92){
   let v=t-134.63;
   for(let i=0;i<20;i++){
    let x=90+i*97,y=780+125*sin(.8*i+.88*v);
    pathLine(B,[x,y,x+97,780+125*sin(.8*(i+1)+.88*v)],'#a3edff92',2);
    iris(x,y,11+6*sin(i+v),t,'#8feffe',B)
   }
 }
 if(n>=47&&n<=50){
   dial(B,cx,471,512,t*.32,'#ff622d8a');rays(B,cx,516,t,.185+u*.075,'#fe8544',92);trail(p,cx,480,-sg,a,.38+(n-47)*.094,a);
   if(n===50){p.spill=[.47,.28,.66];p.slam=j;flurry(F,962,558,a-.36,0,6,73)}
 }
 if(n===46){
   let v=ease((a-.55)/.58);
   for(let i=0;i<14;i++){
    let y=i*99;
    poly(B,[960,y,960+v*(375+133*rnd(i)),y-78,960+v*685,y+86,960-v*712,y+126,960-v*385,y-4],i%4===0?'#b52121':'#131221')
   }
   flurry(B,959,549,a-.64,0,67,112);trail(p,1399,476,1,a,.49,a)
 }
 if(id&&n!==44){
  let ht=({23:1272,24:1412,25:1042,26:1442,28:1340,29:886,30:818,31:1168,32:1544,33:1233,34:1191,35:1428,36:1182,39:1494,40:1184,45:1108,46:1194,49:1425,50:1690,92:1218,93:1518,95:1280,97:1258,99:1365,102:1383,103:1578,115:1232,116:1535})[n]||1188;
  const full=[25,29,30,45].includes(n);
  let x=cx+sg*(43*u-j*(build?108:36)),top=full?Math.max(23,(H-ht)*.53):44-33*u-Math.max(ht-1285,0)*.39;
  if(n===108){x=389;ht=1084}
  if(n===29||n===30){x=528;top=93}
  if(n===32||n===31||n===23||n===94)x-=65;
  if(n===37||n===38)x=1432;
  if(n===100)x=453;
  if(n===101||n===102)x=508;
  if(n===115||n===116)x=1437-87*u;
  let angle=(build?-.068:-.02)*sg+.022*sin(3.2*u+n);
  portrait(id,x,top,ht*(1+.05*u+(build?.069:.014)*j),angle);
  if([23,31,32,94].includes(n)){
    const xx=x+ht*.234*(1+.05*u),yy=top+ht*.451*(1+.05*u)-11*sin(3*u);
    let height=n===32?91:52;
    haze(F,xx,yy,height*1.56,'#ff7e18',.41);star(F,xx,yy,13+7*sin(a*7),cream,t);
    if(n===31||n===32)glints(B,t,0,73,.64)
  }
 }
 if(n===33||n===28||n===45||n===40||n===41||n===42||n===92||n===93||n>=100&&n<=103){
   haze(B,tx,522,739,'#061329',n===33?.57:.68)
 }
 if(n===95){
  for(let i=0;i<4;i++)ring(B,499+12*i,315-a*76,194+i*18,'#dc33268c',2,3.4,6.15)
 }
 if(n===106)haze(B,1368,541,645,'#ef2028',.48);
 if(n===115||n===116){trail(p,1480,570,1,a,.39,a);burst(F,1065,556,a,62,1,53,.65)}
 const x=n===108?1336:n===27?655:n===109?491:tx;
 const baseY=n===27?273:n===108?315:n===109?437:513;
 if(n===23||n===25){
  const hot=n===23?ruby:'#7cfeff';
  ring(B,1398,548,417,hot,2,-1.57,-1.57+ease(u)*TAU);
  ring(B,1398,548,398,hot,1,.71,.71+ease(u)*1.5);
  scrollLine(F,head,1389,309,127,line,a+.03,{lag:.037,w:800,edge:6,line:base});
  scrollLine(F,pay,1389,629,339,accent,a-.079,{lag:.088,edge:9,line:base});
  for(let i=0;i<(n===23?1:2);i++)iris(1380+(n===25?i*62-20:0),889,26,a,accent);
  return
 }
 if(n===31||n===32){
   const xx=n===31?1602:1646;
   scrollLine(F,head,xx,517,101,linen,a,{vertical:true,lag:.05,gap:17,w:600,edge:7,line:coal});
   scrollLine(F,pay,xx-203,534,124,'#ffbf74',a-.23,{vertical:true,gap:12,lag:.065,edge:7,line:coal});
   let v=ease(a/.85);
   pathLine(F,[xx-93,122,xx-93,122+813*v],'#ffb450',2);star(F,xx-93,122+813*v,15,linen,t);
   return
 }
 if(n===33){
   p.blue=0;p.pose=[.825,.12,.45,0];
   block(F,644,769,-.046,1,c=>{
     penStroke(c,-731,29,644,0,coal,252,ease(a/.31));
     scrollLine(c,head,-254,-207,120,linen,a,{lag:.045,edge:7,line:coal});
     scrollLine(c,pay,0,7,139,'#ffd6a5',a-.236,{lag:.048,edge:6,line:coal});
   });return
 }
 if(n===36||n===38){
  const pos=n===36?1401:501;
  scrollLine(F,head,pos,316,113,coal,a,{gap:6,edge:6,line:linen});
  block(F,pos,603,-.079,1,c=>{
   penStroke(c,-430,18,442,-8,n===36?ruby:coal,253,ease((a-.17)/.32));
   scrollLine(c,pay,0,2,150,linen,a-.185,{lag:.059,edge:4,line:coal})
  });
  for(let i=0;i<8;i++)pathLine(F,[pos-423,815+i*5,pos-420+ease((a-.32-.09*i)/.4)*830,813+i*5],i===0?ruby:'#11152842',1.7);
  return
 }
 if(n===40||n===45){
  scrollLine(F,head,tx+196,525,125,linen,a,{vertical:true,lag:.061,gap:22,edge:6,line:coal});
  scrollLine(F,pay,tx-63,542,195,'#88ebff',a-.238,{vertical:true,lag:.075,gap:24,edge:5,line:coal});
  pathLine(F,[tx+75,157,tx+75,157+740*ease(a/.81)],cyan,1.5);return
 }
 if(n===44){
   block(F,518,760,-.094,1,c=>{
    penStroke(c,-569,5,492,-10,coal,335,ease(a/.22));
    scrollLine(c,head,0,-71,90,linen,a,{lag:.033,edge:4,line:coal});
    scrollLine(c,pay,2,91,177,cyan,a-.195,{lag:.057,edge:6,line:coal})
   });return
 }
 const maxWidth=n===27?1040:858;
 let size=Math.min(quick?290:mono?278:build?218:240,maxWidth/pay.length-2);
 let sub=Math.min(quick?147:120,maxWidth/Math.max(1,head.length)-2);
 const initial=Math.min(.23,dur*.155),ang=build?-.102:(n===29||n===30?-.088:quick?(n%2?.059:-.063):0);
 const lines=quick||mono||build||n===46||n===115||n===116;
 const subY=-(size*.51+25),mainY=head?sub*.49+39:0;
 if(n===39){
  scrollLine(F,pay,tx,522,199,linen,a,{gap:11,speed:.34,lag:.119,w:500});return
 }
 if(n===96||n===98){tint(B,linen,.22)}
 block(F,x,baseY,ang,1,c=>{
   if(lines){
    const w=(head.length*sub+124)*.5;
    penStroke(c,-w,subY+13,w,subY-6,line,n===51?249:sub*1.82,ease((a+.036)/.2));
   }
   const edge=light?linen:'#0f192f';
   if(/[A-Za-z]/.test(head)){
    print(c,head,0,subY+27*(1-ease(a/.16)),n===51?97:141,lines?base:line,{face:'Goth',alpha:ease((a+.03)/.14),max:790,w:800,edge:lines?2:5,line:lines?line:edge})
   }else scrollLine(c,head,0,subY,sub,lines?base:line,a+.032,{gap:6,lag:Math.min(.044,.12/head.length),speed:.139,edge:lines?3:6,line:lines?line:edge,w:lines?900:700,face:lines?'Goth':'Min'});
   const delay=n===27?.27:initial;
   if(build||n===115||n===116||n===109){
    scrollLine(c,pay,-5,mainY+12,size,line,a-delay,{lag:.042,speed:.12,edge:11,line:edge,alpha:.76,skew:-.08,gap:1})
   }
   scrollLine(c,pay,0,mainY,size,accent,a-delay,{lag:Math.min(.055,(dur*.21)/pay.length),speed:Math.min(.22,dur*.155),edge:light?8:9,line:edge,face:quick?'Goth':'Min',gap:1,skew:lines?-.07:0});
   if(!mono&&a>delay){
     let e=ease((a-delay)/Math.min(.6,dur*.46)),width=Math.min(435,pay.length*size*.47);
     const y=mainY+.64*size;
     penStroke(c,-width,y,width,y-(lines?31:8),accent,lines?10:4,e)
   }
 });
 if(n===46&&u>.855)wipe(F,(u-.855)/.145,'#130e21',false);
 if(n===51&&u>.85)wipe(F,(u-.85)/.15,linen,true)
}
function blackPrism(q,t,p){
 const a=t-q.start,u=a/(q.end-q.start),v=ease((a-.65)/.29);
 night(B,t,1);scenic(q.bg,1.14,0,0,.37);
 const hues=['#ea315a','#ff692b','#fff081','#68edcb','#6eb9ff','#725ce8'];
 for(let i=0;i<6;i++){
  let x=535,y=567;
  ring(B,x,y,330+27*i+56*u,hues[i],3+i*1.2,t*(i%2?.74:-.68)+i,t*(i%2?.74:-.68)+i+3.71);
  if(v>0)print(B,'黑',x+96*(1-.12*i)*sin(3*a+i),y-16*i+40,630*v,hues[i],{angle:-.091,edge:10,line:hues[i]})
 }
 portrait('F06',1431+63*(1-u),11,1216+93*u,.008);
 scrollLine(F,'要五彩斑斓的',543,163,118,linen,a,{gap:8,edge:8,line:coal});
 if(v>0)print(F,'黑',532,586,635*v,'#0c0a1b',{angle:-.091,edge:9,line:linen});
 p.blue=1;p.sun=[986,556];p.pose=[.62,.13,.75,0];p.depth=.55;p.spill=[.2,0,.45];p.glare=.49;
 trail(p,1442,410,1,a,.56,a);burst(F,604,596,a-.65,13,1,93,.89);
 if(u>.87)wipe(F,(u-.87)/.13,linen,true)
}
