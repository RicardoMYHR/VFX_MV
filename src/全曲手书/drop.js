// Four returns in each chorus. The final drop stretches its first vowel across
// three beats. Derive the three cuts from the actual voice instead of looping.
function chorus(q,t,p){
 const a=t-q.start,d=q.end-q.start,u=a/d,final=q.n>=138;
 const k=Number(q.key[1]),part=q.key[2];
 const ice=(k%2===1)!==(k>=4);
 if(part==='a'){
  if(final&&k===0&&a<1.78){
   // Hold 失 / 控 over the long note, then recommit to the three-beat close-up.
   const i=a<.882?0:1,h=a-i*.882,j=decay(h,13);
   p.letter='失控'[i];p.glyph=[965,526,1080+240*h+490*j,(-1+i*2)*(.04+j*.18)];p.slam=j;p.blue=i;
   p.depth=1.04;p.sun=[963,540];p.spill=[.74+j*.3,.4,.92];p.zoomFX=.88*j;p.glare=.8;p.pose=[.34,.23,.7,.4];p.flash=.61*j;
   night(B,t,i);scenic('S37',1.23+.12*a,0,0,.22);
   dial(B,965,546,559,t*.6,'#fdf2c46b');rays(B,969,531,a,.49,i?cyan:gold,183);
   portrait('M14',327-45*h,19-h*26,1023+h*152,-.082*h);
   portrait('F14',1599+39*h,56-61*h,960+h*173,.10*h);
   trail(p,960,480,1,h,.76,h);
   glints(F,t,1,144,.94);burst(F,953,456,h,120,!!i,152,1.55);return
  }
  let age=final&&k===0?a-1.78:a;
  let length=final&&k===0?d-1.78:d;
  // The chant has no fourth punctuation plate. Compressed responses shorten all three syllables.
  const norm=final&&k===0?.488+.49*age/length:age*.905/length;
  const beat=norm<.246?norm:norm<.488?norm-.246:norm-.488;
  let energy=decay(beat,16);
  if(k===0||k===1||k===4||k===5){
   const base=heroIn[+ice];hero(base+norm,p,base,ice);
   castMotion(base+Math.min(.90,norm),p);
   if(final){
    arcPetals(B,915,486,age,ice,.89);glints(F,t,!ice,96,.89);
    flare(F,165+norm*1930,799-norm*237,.54*decay(beat,6),ice?gold:cyan,-.13)
   }
   return
  }
  let side=k===3||k===6,dir=side?1:-1;
  let x=side?1298:613,x1=side?498:1429;
  let i=norm<.246?0:norm<.488?1:2;
  p.letter='失控吧'[i];p.blue=+ice;p.slam=energy;p.depth=1.18+.21*energy;p.pose=[.36,.16,.83,.29];
  p.glyph=[x+49*dir*energy,536+15*sin(norm*7),[1460,1530,1700][i]*(1+.23*energy+.09*norm),[-.055,.092,-.084][i]*dir];
  p.sun=[x-105*dir,530+37*sin(5*norm)];p.spill=[.64+.8*energy,.46,.82];p.glare=.9;
  p.flash=.64*decay(age,29)+.12*energy;p.zoomFX=.84*energy;p.shake=.89*energy;
  night(B,t,ice);scenic(q.bg,1.25+.17*u,0,0,.17);
  dial(B,x,540,601,t*.56,ice?'#51c4ff90':'#f9462383');
  rays(B,x,540,a,.42,ice?cyan:gold,140);glints(F,t,ice,192,.84);
  const who=final?['','','M27','F05','','','F27','duel'][k]:['','','M18','F05','','','F15','M05'][k];
  if(who==='duel'){
   p.glyph[0]=955;p.sun=[960,539];
   // A wide space between the faces keeps the callout visible.
   portrait(who,944,-192-28*i,1560+73*i,.025);p.depth=1.03
  }else{
   let full=['F15','M27','F27'].includes(who);
   let ht=(full?1050:1315)+i*96+102*energy,dx=dir*(65*energy+38*sin(norm*6));
   const offset=({M18:-183,M05:-86,M27:-54,F05:97,F15:53,F27:95})[who];
   portrait(who,x1+dx+offset,full?47-22*i:5-37*i,ht,dir*(.042+.046*sin(5*age)));
  }
  trail(p,x1,396,-dir,beat,.92,age);
  // Keep the stylus and raised fingers attached to the leading figure.
  if(who==='M18'||who==='duel'||who==='M05'){
   p.plate=[-12-6*energy,9+4*energy,1.012,.39];
   p.accents[1]*=.48
  }
  burst(F,...p.sun,beat,261+k,ice,138,1.2);
  if(final)arcPetals(B,x,540,norm,!ice,1.2);
  return
 }
 const j=decay(a,15);
 if(k===7&&part==='d')return lastStrike(a,u,final,p);
 if(k===3&&part==='d'){
   night(B,t,ice);p.blue=+ice;p.slam=j;p.glare=.96;p.spill=[.35,.4,1];p.zoomFX=j;
   rays(B,960,518,a,.36,cyan,128);stamp('再',954,540,778*(1+.48*j+.24*u),{kind:1,ice,rot:-.13+.115*u,sweep:4*a-1,pulse:j});
   flurry(F,960,516,a,0,2,68);return
 }
 // Stage call-and-response. Keep the type on the opposite side of the mouth or hand.
 let side=part==='b'?!ice:ice;
 let dir=side?1:-1,x=side?1401:519,cx=side?489:1450;
 const who=(final?{
  '0b':'M13','0c':'M18','1b':'F23','1c':'F15','2b':'M28','2c':'F26','3b':'F14','3c':'M13',
  '4b':'F25','4c':'M26','5b':'M07','5c':'F27','6b':'F15','6c':'M14','7b':'M05','7c':'M06'
 }:{
  '2b':'M27','2c':'F15','3b':'F26','3c':'M13','4b':'F27','4c':'M13','5b':'M24','5c':'M15','6b':'F13','6c':'F26','7b':'M13','7c':'M06'
 })[k+part];
 const light=part==='c',col=ice?cyan:'#ff6b26',brush=ice?'#1660d5':ruby;
 const full=['M13','M26','F15','F26','F27','M27','M28','F14','F25','M14','F13','M15'].includes(who);
 const pay=part==='c'&&k!==7;
 const lastAge=a-d*.665,smash=pay?decay(lastAge,16):0;
 p.blue=+ice;p.slam=j+.78*smash;p.glare=light?.42:.78;p.paper=light?1:0;
 p.spill=light?[.035,0,.23]:[.56,.19,.84];p.sun=[cx+dir*380,536];p.pose=light?[.86,.084,.29,.04]:[.51,.21,.79,.24];p.depth=light?.39:.98;
 p.zoomFX=.63*j+.69*smash;p.flash=.15*j;p.shake=smash;
 if(light){
  paper(t);scenic(q.bg,1.18+.088*u,0,0,.13);disc(B,cx,526,444-36*u+54*j,brush);
  dial(B,cx,526,486,.44*t,brush);rays(B,cx,526,a,.41,coal,143);
  if(final)splitGlass(B,u,.46,ice?ruby:lake)
 }else{
  night(B,t,ice);scenic(q.bg,1.2+.15*u,-31*dir*u,0,.21);
  dial(B,cx,496,438+71*exp(-a*4),-a*.52,col+'a8',ice);
  rays(B,cx,498,a,.42,col,102);glints(F,t,ice,147,.81);
  if(k%4<2)wirework(B,u,ice);
  if(final)arcPetals(B,cx,523,a,!ice,.87)
 }
 let mag=1+.051*j+.089*u+.048*smash;
 let ht=(full?951:1196)*mag;
 if(who==='M13'||who==='M28'||who==='M27'||who==='F15'||who==='F27')ht*=.78;
 const y=full?534-ht*.51:18-(ht-1140)*.43;
 const stride=dir*(104*u-107*(1-ease(a/.207)));
 portrait(who,cx+stride-18*dir,y,ht,.038*sin(4*u)-dir*.052);
 trail(p,cx,489,-dir,a,final?.98:.84,a);
 if(k%4===2)swarm(a,u,ice,cx,dir,light);
 if(k%4===3&&part==='b')torrent(a,u,ice,cx,dir);
 if(part==='b'){
   const groups=[['管你','节点','多复杂'],['管你','咒语','多浮夸'],['管它','过绘','红到麻'],['流体','光影','烧显卡']][k%4];
   const [pref,big,payoff]=k===7?['实机','特效','把屏炸']:groups;
   const theta=dir*-.087;
   bevel(pref,x-dir*113,171,a>=0?145:0,a+.04,ice,{kind:1,angle:theta,lag:.074});
   bevel(big,x,496,377,a,ice,{delay:d*.12,lag:.118,angle:theta});
   bevel(payoff,x+dir*18,844,213,a,ice,{delay:d*.405,lag:.082,kind:1,angle:theta,mode:2,melt:.32*decay(a-d*.405)});
   const e=a-.185*d;
   if(e>=0){burst(F,x-87*dir,525,e,476+k,ice,109,.86);flare(F,x-dir*285+dir*565*ease(e/.65),647-52*dir*u,decay(e,2.8),col,theta)}
   if(u>.948)wipe(F,(u-.948)/.052,linen,!!ice)
 }else if(k===7){
   bevel('明晚',x,302,232,a+.052,ice,{angle:.084*dir,kind:2});
   bevel('改稿',x,675,348,a,ice,{angle:-.117*dir,delay:.246,mode:5,melt:decay(a-.246,12)});
   flurry(F,x,675,a-.32,1,63,70);p.flash=.28*decay(a-.28)
 }else{
   const [topic,tail]=[['死磕老路','早晚垮'],['进不了引擎','全是假'],['百万粒子','照样杀'],['帧率狂飙','别停呐']][k%4];
   let trackY=466-247*ease((u-.135)/.274);
   block(B,x,trackY,-dir*.099,1,c=>penStroke(c,-574,14,571,-15,coal,280,ease(a/.19)));
   bevel(topic,x,trackY,topic.length===4?195:159,a+.067,ice,{angle:-dir*.099,lag:.059,kind:1});
   const instant=d*.294;
   if(lastAge<0){
    bevel(tail.slice(0,2),x,641,315,a,ice,{delay:instant,angle:-dir*.087,lag:.117,kind:2});
   }else{
    const end=clamp(lastAge/(d*.335)),drift=.14+end*.47;
    p.spill=[.45,.07,.76];p.glare=.74;p.pose=[.53,.17,.8,.26];p.depth=1.12;p.paper=.05;
    p.sun=[x-dir*348,534];
    night(B,t,ice);scenic(q.bg,1.22+.1*u,0,0,.13);
    rays(B,x,549,lastAge,.44,col,159);
    dial(B,x,564,442,-.62*t,col+'a8');
    letters.length=0;
    const fit=x-dir*47;
    for(let z=3;z>=1;z--)stamp(tail[2],fit-z*dir*19,545+z*17,691+z*34,{kind:4,ice,alpha:.18,rot:-dir*.092});
    stamp(tail[2],fit,533+smash*18,733+156*smash+64*end,{rot:-dir*.095,ice,pulse:smash,sweep:2.2*end-1,mode:[1,2,5,3][k%4],melt:drift*smooth((end-.48)/.45)});
    for(let i=0;i<2;i++)stamp(tail[i],x+dir*374,169+167*i,143,{kind:1,ice,rot:-.04*dir,sweep:end*3-1});
    burst(F,fit,572,lastAge,135,ice,126,1.13);flurry(F,fit,579,lastAge-.145,ice,41,93);
    if(final)arcPetals(B,x,588,a,!ice,.77)
   }
 }
}

// A moving stream of folded facets, switching between the leading colour and its complement.
function arcPetals(c,x,y,t,ice,opacity){
 c.save();c.globalAlpha=opacity;
 for(let i=0;i<67;i++){
   const j=i+160,w=rnd(j),k=(w+t*(.32+.38*rnd(j+123)))%1;
   const r=175+1012*k*k,a=i*2.4-.62*t+1.33*k;
   block(c,x+r*cos(a),y+.87*r*sin(a),a+.39+sin(t*3+j),(.2+1.53*k)*(5+32*rnd(j+39)),ctx=>{
     const v=sin(j+7.8*t);
     poly(ctx,[-1.5,.02,.42,v*.64,1.75,.02,-.23,.13],i%5===0?cream:ice?'#2895fa':'#fd4917');
     poly(ctx,[-1.5,.02,.23,-v*.44,1.75,.02,-.18,-.11],ice?'#85fcff':'#ffbe44')
   })
 }
 c.restore()
}
function swarm(a,u,ice,cx,dir,paper){
 const col=paper?(ice?lake:ruby):ice?cyan:gold;
 for(let i=0;i<143;i++){
   const v=(rnd(i+121)+u*(.6+.6*rnd(i+114)))%1;
   const x=955+dir*(v*2400-1190),y=604+271*sin(6.34*v+2.8*u)+412*(rnd(i+237)-.54);
   const r=1.3+7*rnd(i+322)**3;
   pathLine(B,[x,y,x-dir*6*r,y+r*1.9],i%5?col:cream,r*.56);
   if(i%11===0)iris(x,y,r*2.4,a,col,B)
 }
}
function torrent(a,u,ice,x,dir){
 for(let i=0;i<36;i++){
  B.beginPath();B.moveTo(-120,1003-i*16);
  B.bezierCurveTo(552,120+74*i+200*sin(a*6),928+320*cos(a*4+i*.01),-50-i*11,2018,570-i*18+209*cos(a*6));
  B.strokeStyle=i%3===0?cream+'a1':ice?'#23b4ff8e':'#ff6f2297';B.lineWidth=i%6===0?5:1.3;B.stroke()
 }
}
function lastStrike(a,u,final,p){
 const phase=a<.694?0:a<1.088?1:2,e=a-[0,.694,1.088][phase],hit=decay(e,16);
 const bright=phase===2;
 p.depth=.87+.43*hit;p.blue=phase===1?1:0;p.sun=[950,562];p.pose=[.45,.19,.95,.28];p.spill=[bright?.68:.32,.36,.79];p.glare=bright?.84:.68;
 p.zoomFX=.76*hit;p.shake=hit;p.slam=hit;p.flash=.73*hit;
 night(B,a,0);scenic(final?'S41':'S23',1.21+.1*u,0,0,.17);
 haze(B,1548,520,954,'#075edd',.64);
 for(let k=0;k<2;k++){
   let x=947+(k?1:-1)*(.5+u)*163;
   dial(B,x,521,489+61*k,(k?1:-1)*a*.57,k?'#64dcff8d':'#ff815d9e',!!k);
   rays(B,x,544,a,.26,k?cyan:gold,79);
   burst(F,x,532,e,21+35*k,k,111,1.26)
 }
 if(bright){
   const tail=final?clamp(e/3.82):clamp(e/2.27);
   // A type-size pullback reveals both protagonists on the sustained vowel.
   const span=1-ease(e/.483);
  const h=1053+192*span-149*tail;
   portrait(final?'M14':'M15',338-383*span+24*sin(e*3),104+69*tail,h*.86,-.06+.09*tail);
   portrait(final?'F26':'F14',1610+371*span-26*cos(e*2),9+103*tail,h,.063-.086*tail);
   trail(p,960,508,-1,e,.87,a);
   let size=686+464*span-122*tail;
   for(let i=2;i>0;i--)stamp('发',960-i*18,574-i*20,size*1.05,{kind:4,ice:1,alpha:.57,rot:-.08});
   stamp('发',960,550,size,{kind:0,pulse:hit,rot:-.083+.048*tail,sweep:((e*.76)%1)*3-1.25,mode:5,melt:(final?.41:.72)*smooth((tail-.75)/.25)});
   bevel('再来一',964,119,133,e+.11,1,{kind:1,angle:-.033,lag:.038});
   arcPetals(B,960,549,e,true,.86);arcPetals(B,960,549,e+.432,false,.89);
   for(let k=0;k<8;k++){
    let tick=e-.228*k;burst(B,960+739*cos(k*4.3),542+429*sin(k*4.3),tick,19+k,k%2,72,1.12)
   }
   if(tail>.945)flurry(F,968,521,(tail-.945)*5,1,91,57)
 }else{
   bevel(phase?'一':'再来',956,542,phase?818:630,e+.036,phase,{angle:phase?.044:-.092,lag:.2,kind:phase?0:1});
   arcPetals(B,960,567,e,true,.96)
 }
 glints(F,a,0,126,.88);glints(F,a+1.7,1,108,.81)
}

function ascent(q,t,p){
 let n=q.n,a=t-q.start,d=q.end-q.start,u=a/d,hit=decay(a,16);
 if(n<123){
   const ice=n===119||n===122,c=ice?lake:ruby;
   p.paper=1;p.depth=.36;p.glare=.37;p.spill=[.035,0,.24];p.blue=+ice;
   if(n===118||n===119){
    paper(t);scenic(q.bg,1.12,0,0,.17);
    const x=ice?1440:518,tx=1920-x;
    disc(B,x,517,462+74*hit,c);dial(B,x,517,513,t*.34,c);
    portrait(q.cast[0],x,-24-66*u,1314+178*u,(ice?-1:1)*(.05-.08*u));
    trail(p,x,503,ice?1:-1,a,.69,a);
    bevel(ice?'三行':'三年',tx,522,405,a+.034,ice,{lag:.145,angle:ice?.101:-.101,kind:2});
    flurry(F,958,479,a,ice,62,59);p.zoomFX=hit*.59
   }else if(n===120){
    night(B,t);scenic(q.bg,1.19,0,0,.25);
    portrait('M24',355-40*u,53,1205+91*u,-.023);
    portrait('F24',1601+40*u,62,1184+119*u,.044);
    p.sun=[960,445];p.depth=.76;p.pose=[.52,.19,.72,.16];p.glare=.58;p.spill=[.33,.06,.74];
    bevel('又有',967,326,229,a+.048,0,{kind:1,angle:-.012});bevel('何妨',962,684,329,a,1,{delay:.24,lag:.137,angle:.012});
    burst(F,966,511,a-.36,52,1,152,.94)
   }else{
    scenic('S26',1.04+.068*u);tint(B,linen,.21);
    let x=ice?1435:461,tx=1920-x;
    p.depth=.16;p.pose=[.91,.07,.22,0];p.blue=+!ice;
    portrait(q.cast[0],x,29-29*u,1233+88*u,.027*sin(u*2));
    let head=n===121?'我学会了你的':'你懂我的';
    scrollLine(F,head,tx,375,103,coal,a,{edge:8,line:linen,gap:9});
    scrollLine(F,ice?'疯狂':'咒语',tx,630,244,ice?ruby:lake,a-.332,{edge:9,line:linen,gap:17,lag:.122});
    penStroke(F,tx-301,822,tx+290,787,ice?ruby:lake,8,ease((a-.45)/.58));
    glints(F,t,!ice,59,.74)
   }
   return
 }
 if(n>=131)return drum(q,t,p);
 const i=n-123,ice=[1,3,4,7].includes(i),dir=i%2?-1:1;
 const light=i===0||i===4,artX=dir>0?468:1450,tx=1920-artX;
 let endAge=a-.53,impact=decay(endAge,14),strength=.43+.063*i;
 const col=ice?cyan:gold,mark=ice?lake:ruby;
 if(light)paper(t);else night(B,t,ice);
 scenic(q.bg,1.13+.095*u+.057*hit,-dir*54*u,-5,.85);
 if(!light)tint(B,coal,.28);
 haze(B,tx,557,794,light?linen:coal,.62);
 const last=n===130,endIntro=n===129;
 p.blue=+ice;p.depth=light?.42:strength;p.spill=light?[.14,0,.25]:[strength*.45,.21,.66];p.glare=.39+.04*i;p.paper=+light;
 p.pose=light?[.81,.15,.36,0]:[.51,.17,.79,.12];p.slam=hit+.76*impact;p.sun=[artX+dir*254,510];p.zoomFX=.62*hit+.53*impact;p.flash=(impact*.29+hit*.14)*strength;
 const who=q.cast[0],h=who==='F03'?1195:who==='M27'||who==='M13'||who==='M28'?795:1014;
 const bx=artX+dir*(55*u-132*(1-ease(a/.223)));
 const z=1+.087*u+.052*impact;
 const head=last?133:(1080-h)*.45;
 if(i===1){disc(B,artX,398,361+31*u,coal);ring(B,artX,398,366+32*u,cyan,4);dial(B,artX,398,389+27*u,a*.24,'#4bacffad')}
 if(i===2){
   for(let j=0;j<4;j++){
    let path=[360+116*j,-50,227+145*j,385,435+126*j,267,263+118*j,782];
    pathLine(B,path,j%2?cream:gold,6+impact*11)
   }
 }
 if(i===4){
   for(let j=0;j<16;j++){
    let x=rnd(j+102)*1900,y=rnd(j*3)*1080;pathLine(B,[x,y,bx,593],'#1653938b',1.35);iris(x,y,16+9*sin(j+4*a),t,lake,B)
   }
 }
 if(i===5)swarm(a,u,ice,bx,dir,false);
 if(endIntro)splitGlass(B,u,ease(endAge/.37),mark);
 if(last||i===3){dial(B,bx,499,446-a*36,-a*.23,'#43baffcc',true);glints(B,t,ice,193,.83)}
 if(!last)rays(B,bx,511,a,.13+.036*i,light?coal:col,94);
 portrait(who,bx,head-h*(z-1)*.4,h*z,dir*.035*sin(u*4));
 trail(p,bx,500,-dir,a,Math.min(.91,strength),a);
 const first=q.lyric.slice(0,3),pay=q.lyric.slice(3,5);
 const tilt=dir*-.071;
 if(light||i===2||i===3){
  block(B,tx,281,tilt,1,c=>penStroke(c,-396,8,404,0,coal,226,ease(a/.19)))
 }
 bevel(first,tx,281,183,a+.045,ice,{kind:1,lag:.088,angle:tilt});
 bevel(pay,tx,672,381,a,ice,{kind:light?2:0,lag:.145,delay:.36,angle:tilt,mode:endIntro?1:i===5?4:0,melt:endIntro?smooth((u-.76)/.24):i===5?.82*impact:0});
 burst(F,tx-dir*303,617,endAge,147+i,ice,96,.89);
 if(i>=3)glints(F,t,ice,65+i*13,.87);
 if(last){
   // Drain colour and motion before the second countdown.
   let fade=smooth((u-.73)/.247);
   tint(F,'#050614',fade);p.spill=p.spill.map(v=>v*(1-fade));p.glare*=1-fade
 }
}
function drum(q,t,p){
 const a=t-q.start,u=a/(q.end-q.start),i=q.n-131,j=decay(a,19),ice=!!(i%2);
 let text='三二一全场绽放'[i],col=ice?cyan:gold;
 p.blue=+ice;p.sun=[960,540];p.glare=.49;p.spill=[0,0,.61];
 if(i<3){
  tint(B,'#050614');
  let r=270-i*61+88*j;
  ring(B,960,540,r,'#ffd49780',2,-1.57,-1.57+(1-u)*TAU);
  star(F,960+cos(-1.57-TAU*u)*r,540+sin(-1.57-TAU*u)*r,12,linen,t);
  print(F,text,960,540,268-i*32,linen,{w:700,alpha:ease((a+.028)/.072)});
  if(i===2&&u>.76)tint(F,'#050614',smooth((u-.76)/.18));
  return
 }
 const pos=i-3;
 p.zoomFX=j*.75;p.slam=j;p.flash=.47*j;p.shake=j;p.spill=[.35+.31*j,.33,.91];p.glare=.83;
 night(B,t,ice);scenic('S37',1.095+.23*u,0,0,.21);
 let x=960+(i===3?-159:i===4?159:0);
 dial(B,x,540,526,t*(ice?1:-1),col+'a2',true);
 rays(B,x,538,a,.57,col,174);
 if(i===4){
   const stutter=decay(a-.183,17)+decay(a-.359,17);
   x+=81*stutter*sin(79*a);p.shake+=stutter;p.zoomFX+=.31*stutter;
   for(let z=0;z<5;z++)pathLine(F,[0,173+159*z,1920,173+159*z],col+'82',stutter*17+.2)
 }
 const size=712+56*pos+j*390-55*u;
 for(let n=0;n<3;n++)stamp(text,x+27*(n+1),552-27*n,size+39*n,{kind:4,ice,alpha:.5-.11*n,rot:-.066});
 stamp(text,x,535,size,{ice,mode:i===4?3:i===5?1:0,melt:i===4?.75*decay(a-.35,7):i===5?.77*smooth((u-.6)/.4):0,sweep:3*u-1.47,pulse:j,rot:-.066+.04*u});
 burst(F,x,550,a,i*192,ice,183,1.17);glints(F,t,ice,146,.88);
 if(i>=5){arcPetals(B,x,550,a,!ice,.96);arcPetals(B,x,550,a+.442,ice,.83)}
 if(i===6&&u>.76)p.flash+=smooth((u-.76)/.24)*.85
}
