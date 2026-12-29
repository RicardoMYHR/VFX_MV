// V2. All timings are seconds of the original track. A hold between attacks
// keeps each line legible before releasing it on the next consonant.
const decay=(a,b=19)=>a<0?0:exp(-b*a);
const mixNum=(a,b,u)=>a+(b-a)*u;
function flare(c,x,y,s,color,rot=0){
 if(s<=.001)return;
 block(c,x,y,rot,s,k=>{
  k.globalCompositeOperation='lighter';
  haze(k,0,0,115,color,.38);
  k.scale(1,.045);haze(k,0,0,319,color,.59);k.scale(1,1/.045);
  star(k,0,0,36,'#fffaed');disc(k,0,0,5,'#fffefd')
 })
}
function flurry(c,x,y,age,ice=0,seed=0,count=80){
 if(age<0)return;
 c.save();
 for(let i=1+seed;i<count+1+seed;i++){
   const u=clamp(age/(.19+.62*rnd(i+55)));
   if(u>=1)continue;
   const a=i*2.39996, r=(31+ease(u)*780)*(.14+.87*rnd(i+401)),z=rnd(i+168);
   const posX=x+r*cos(a),posY=y+r*sin(a)*.83+age*age*495;
   c.globalAlpha=1-u*u;
   block(c,posX,posY,a+u*(z-.46)*5,(3+35*z*z)*(1-u*.57),k=>{
     const light=ice?'#75f8ff':'#ffad32',shadow=ice?'#2879ff':'#f62111';
     poly(k,[-1,-.19,.36,-.45,1,-.23,-.8,.57],i%4===0?shadow:ink);
     poly(k,[-1,-.19,.36,-.45,1,-.23,-.42,-.085],i%4===0?cream:light);
     if(i%9===0)star(k,.87,-.24,.42,cream,age)
   })
 }
 c.restore()
}
function opening(t,p){
 const u=t-81,age=u-.255,thump=decay(age)+decay(age-.106);
 p.paper=.9;p.pose=[.705,.165,.54,.2];p.depth=.9;p.slam=thump;
 p.sun=[998,566];p.spill=[.47,.12,.54];p.glare=.45;p.zoomFX=.41*thump;
 paper(t);
 const x=445-65*u;
 disc(B,x,444,459,red);dial(B,x,444,498,.66*u,red);
 rays(B,430,430,u,.26,'#251324',108);
 // Ink fans out from the pencil in a wedge behind the lettering.
 block(B,935,647,-.147,1,c=>{
    poly(c,[-207,3,1414,-423,1445,347],ink);
    for(let i=0;i<69;i++){
      let y=926*(rnd(i+927)-.505),width=rnd(338+i)**3*23+1;
      let x0=-412+rnd(1000+i)*475;
      poly(c,[x0,0,1490,y-width,1490,y+width],i%7===0?'#f33423':i%4===0?'#fbb05b':ink)
    }
 });
 block(A,476,369,.042-u*.095,1+.071*u+thump*.039,c=>role('M05',-692,-421,1120,.0,c));
 const fling=smooth((u-.578)/.19);
 for(const [i,ch] of Array.from('今晚统统都').entries()){
    const a=u+.219-i*.065, q=ease(a/.132);
    const xx=962+174*i+94*(1-q)+fling*(460+i*42),yy=286-23*i-91*(1-q)-fling*200;
    stamp(ch,xx,yy,149,{rot:-.131,kind:2,skew:-.113,alpha:q,pulse:decay(a),sweep:(a-.17)*3})
 }
 for(let i=0;i<3;i++){
    let a=age-i*.098+.063;
    if(a<=0)continue;
    let v=ease(a/.154),z=decay(a,14),s=i===2?364:425;
    const x0=[1030,1455,1778][i]+360*(1-v)+fling*(460+i*92);
    let y=[659,575,482][i]+(1-v)*188-fling*(238+i*62);
    for(let j=3;j>0;j--)stamp('抛开！'[i],x0-(15+j*26)*(1+fling),y+j*14,s,{kind:4,alpha:.25*v,rot:-.104});
    stamp('抛开！'[i],x0,y,s*(1+.38*z),{alpha:v,kind:i===2?1:0,rot:-.137-.2*(1-v)+fling*.39,
      tilt:.26*(1-v),sweep:(a-.187)*4.7,pulse:z,mode:5,melt:fling*.72});
    if(i<2)burst(F,x0-68,y+97,a,i+325,false,39,.63)
 }
 block(F,0,257,.018,1,c=>slash(c,u-.24,'#f62117',1.4));
 flare(F,860+u*1430,933-u*426,1.02*ease(age/.09)*(1-fling),gold,-.258);
 if(u>.667)wipe(F,(u-.667)/.113,'#060919',false)
}
function countdown(t,p){
 const a=t-81.78,marks=[0,.44,.68,.90,1.14],j=a<.44?0:a<.68?1:a<.90?2:a<1.14?3:4;
 const f=a-marks[j],hit=decay(f,23);
 if(j===4)return detonate(f,p);
 const ice=j===1,accent=ice?cyan:'#ff592b',pale=ice?'#65dbff':'#ff9951';
 const u=f/(marks[j+1]-marks[j]),x=960,y=540;
 p.sun=[960,540];p.spill=[0,0,.79];p.glare=.71;p.slam=hit;p.blue=+ice;p.zoomFX=.81*hit;
 B.fillStyle='#030512';B.fillRect(0,0,W,H);
 haze(B,x,y,735,ice?'#0c3779':'#771327',j===0?.31:.55);
 glints(B,a,ice,132,.63);
 let r=335+j*27+hit*140-42*u;
 for(let i=0;i<3;i++){
    const sat=i===1?'#a5dae44a':accent+(i===0?'b3':'4d');
    dial(B,x,y,r+i*29,i===1?a*1.1:-a*.36,sat);
    ring(B,x,y,r+i*29-7,accent,5-i,-PI*.5+a*TAU/1.14,PI*1.5)
 }
 for(let s of [-1,1]){
    for(let i=0;i<3;i++){
     let xx=960+s*(r+96+i*61+hit*102);
     poly(B,[xx+14*s,516,xx-12*s,540,xx+14*s,564,xx+36*s,564,xx+10*s,540,xx+36*s,516],i<4-j?accent:'#382739')
    }
 }
 const theta=-PI*.5+a*TAU/1.14;
 flare(F,x+r*cos(theta),y+r*sin(theta),.84,accent,theta);
 if(!j){
   for(let i=0;i<2;i++){
     let dt=f+.048-i*.117,h=ease(dt/.16);
     stamp('来吧'[i],806+i*310,540+(1-h)*210,297,{kind:i?0:1,pulse:hit,rot:-.08,alpha:h,sweep:5*dt-1,mode:3,melt:1-h})
   }
   return;
 }
 const key=String(4-j),sz=477+49*j;
 rays(B,x,y,f,.48,pale,75);burst(B,x,y,f,48+j,ice,138,1.23);
 for(let s of [-1,1]){
   stamp(key,x+s*(660+360*ease(u)),y,1338,{kind:4,alpha:.31*(1-u*.75),rot:.24*s,ice,skew:0})
 }
 for(let s=1;s<=3;s++){
    stamp(key,x-4*s,540+9*s,sz*(1+s*.071+hit),{kind:4,ice,alpha:.36-.08*s,rot:-.04})
 }
 stamp(key,960,536,sz*(1+hit*.66-.049*u),{ice,kind:j===2?1:0,rot:-.24*hit-.024,skew:-.028,
    sweep:u*1.66-.84,tilt:(j-2)*.28*hit,pulse:hit,mode:3,melt:hit});
 flare(F,812+u*306,636-180*u,.44,pale,-.22)
}
function detonate(f,p){
 const u=f/.64,impact=decay(f-.31,24),explode=smooth((f-.49)/.18);
 const x=1442,y=488;
 p.sun=[x,y];p.spill=[.22+impact*2.1,0,1.1];p.slam=impact;p.shake=impact;p.glare=.83;
 p.zoomFX=.45*impact+explode*.89;
 B.fillStyle='#090513';B.fillRect(0,0,W,H);
 haze(B,x,y,1146,'#a11a07',.28+.36*u);
 rays(B,x,y,u*.8,.32+.49*impact,'#fe6930',238);
 glints(B,f,0,187,.82);
 for(let j=0;j<3;j++)ring(B,x,y,100+j*83+645*ease((f-.26)/.4),'#ff6a297d',1+j);
 block(B,963,539,-.106,1,c=>{
    for(let i=0;i<11;i++){
      const s=i%2?1:-1,h=s*(261+(i*41)%194);
      pathLine(c,[-1195,h,-734,h,-664,h+s*30,826,h+s*30,1076,h+s*30],i%3===0?'#ffa342bd':'#d6451aa1',i%4?1:6)
    }
 });
 for(let i=0;i<4;i++){
    const dt=f+.052-[0,.09,.202,.344][i],v=ease(dt/.137),hit=decay(dt,16);
    const sz=[311,318,403,537][i];
    let x0=[274,630,1008,1507][i],y0=597-48*i;
    x0+=(x0-1160)*explode*.49;
    for(let j=0;j<3;j++)stamp('实机引爆'[i],x0-(1+j)*13,y0+(1+j)*8,sz,{kind:4,alpha:.34*v,rot:-.073});
    stamp('实机引爆'[i],x0,y0-(1-v)*164,sz*(1+hit*.53+.13*explode),{rot:-.075-.097*(1-v),
      kind:i<2?1:0,pulse:hit+impact*.54,skew:-.135,tilt:.4*hit,alpha:v,mode:i===3?1:3,melt:i===3?explode:hit,sweep:dt*5.3-.83});
 }
 block(F,0,128,0,1,c=>slash(c,f-.089,red,.95));
 const along=ease(f/.413);
 flare(F,88+1460*along,824-270*along,.53+1.12*impact,'#ff6516',-.18);
 burst(F,x,y,f-.316,35,false,228,1.28);
 flurry(F,x,y,f-.315,false,58,101);
 if(explode>.42)p.flash=(explode-.42)*1.1
}

// A pulse advances by path length through the elbows of each wire.
function signal(c,pts,u,col,ice,width=2){
 let path=[],len=0;
 for(let i=2;i<pts.length;i+=2){
    let dx=pts[i]-pts[i-2],dy=pts[i+1]-pts[i-1],size=Math.hypot(dx,dy);
    path.push([pts[i-2],pts[i-1],dx,dy,len,size]);len+=size
 }
 c.save();c.globalCompositeOperation='lighter';
 pathLine(c,pts,col+'55',width);
 if(u>0 && u<1.33){
    for(let [x,y,dx,dy,start,size] of path){
       const h=(u*len-start)/size,g=clamp(h),b=clamp(h-.25*len/size);
       if(b>=g)continue;
       const beam=[x+b*dx,y+b*dy,x+g*dx,y+g*dy];
       pathLine(c,beam,col+'26',width*6);pathLine(c,beam,col,width*1.35);
       if(h<1.){
         let px=x+g*dx,py=y+g*dy;
         haze(c,px,py,39,col,.68);star(c,px,py,ice?18:10,'#fff9e3',ice?u*4:.02)
       }
    }
 }
 c.restore()
}
function chant(c,u){
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<7;i++){
    const phase=TAU*(.245*u+i/7),pts=[];
    const q=ease((u-.014*i)/.72);
    if(q<=0)continue;
    for(let j=0;j<=60;j++){
      const f=q*j/60,theta=phase+f*6.51;
      pts.push(mixNum(1057,493+529*cos(theta),f),mixNum(553-u*103,464+282*sin(theta)+62*cos(theta),f))
    }
    c.globalAlpha=.39+.24*sin(i*4);pathLine(c,pts,i%2?'#46d0ff':'#9f81ff',i%2?1.25:2.2);
    const x=pts.at(-2),y=pts.at(-1);
    star(c,x,y,22+i*2,cyan,phase);haze(c,x,y,57,cyan,.69)
 }
 c.restore()
}
function activateWords(a,u,ice,p){
 const x=ice?494:1410,sign=ice?-1:1;
 const color=ice?'#65ecff':'#ff7725';
 const title=ice?'咒语':'节点',suffix=ice?'多浮夸':'多复杂';
 const when=ice?.552:.661;
 const ray=decay(a-.356,14)+decay(a-when-.207,17);
 const swing=(1-ease(a/.225))*49;
 p.glare=ice?.55:.64;p.spill[2]=ice?.64:.72;p.zoomFX+=ray*.16;
 if(ice)chant(B,u);
 else{
    for(let j=-1;j<=1;j++){
       const y=627+j*44;
       signal(B,[721+134*u,y,925,y,1045,428+j*75,1665,428+j*75,1930,168+j*75],(u*1.87+j*.138+.454)%1.45,color,false,2.2);
       signal(B,[808,y+30,928,y+30,1112,849+j*72,1870,849+j*72,2007,970+j*72],(u*1.78-j*.14+.11)%1.43,'#ff3824',false,2)
    }
 }
 const l=ice?590:1195,baseY=ice?132:159;
 for(let i=0;i<2;i++){
   const b=a+.05-i*.055,h=ease((a+.025)/.18),xx=l+(i-.5)*149;
   stamp('管你'[i],mixNum(x+(i-.5)*294,xx,h),mixNum(436,baseY-12*i,h),133+148*(1-h),{rot:-.076,kind:3,ice,mode:3,melt:1-h,skew:-.104,sweep:b*4.6-.48,alpha:ease(b/.064)})
 }
 if(ice)signal(F,[139,218,173,177,420,151],u*1.75,color,true,2);
 else signal(F,[1384,140,1700,123,1769,173,1850,169],u*1.67,color,false,2);
 for(let j=0;j<2;j++){
   const dt=a-.192-j*.106,k=ease(dt/(ice?.219:.164)),hit=decay(dt,15);
   const tx=x+(j-.5)*(ice?408:411)+sign*swing,ty=(ice?454:444)+(j-.5)*(ice?38:-49)+sin(.82+u*5+j)*10;
   const X=ice?mixNum(1043,tx,k):tx+132*(1-k)*(j?1:-1);
   const Y=ice?mixNum(554,ty,k)-130*sin(k*PI):ty-89*(1-k);
   const sz=(ice?399:417)*(1+.19*hit+.04*u-.015*sin(7*u+j));
   const rot=(ice?.031:-.067)+(j?1:-1)*.2*(1-k);
   stamp(title[j],tx,ty,sz,{ice,kind:4,rot,alpha:.62*(1-k)*ease((a-.128)/.085)});
   if(k<=0)continue;
   stamp(title[j],X+14*sign,Y+16,sz*1.033,{ice,kind:4,rot,alpha:.63*k});
   stamp(title[j],X,Y,sz*(ice?.13+.87*k:1),{ice,kind:0,skew:ice?-.046:-.121,
     alpha:k,rot,tilt:.48*(1-k)*(j?1:-1),mode:ice?4:3,melt:1-k,pulse:hit+.45*ray,sweep:dt*2.46-.89});
   let h=clamp((dt-.18)/.64);
   if(h>0&&h<1)flare(F,X-151+310*h,Y+86-159*h,.57*sin(PI*h),color,rot-.07);
   burst(F,tx+sign*114,ty+88,dt-.11,129+j,ice,52,.44);
 }
 for(let i=0;i<3;i++){
   let age=a-when-i*.112;
   if(age<0)continue;
   let h=ease(age/.148),hit=decay(age,16),sz=ice?223:216;
   let xx=x+(i-1)*(sz+30)-sign*34,yy=ice?826:818;
   yy+=(i-1)*(ice?23:-29);
   if(ice){xx+=sign*(1-h)*184;yy+=127*(1-h)-sin(h*PI)*68}
   else yy+=175*(1-h);
   stamp(suffix[i],xx,yy,sz*(1+.25*hit),{kind:1,ice,alpha:h,rot:ice?.069:-.088,sx:.89+.11*h,tilt:(1-h)*.55,mode:ice?4:3,melt:1-h,pulse:hit,sweep:age*3.88-.78});
   if(i===2)flare(F,xx+79,yy+82,.98*decay(age-.12,8),color,-.13)
 }
 if(ice){
    block(F,x,445,.077,1,c=>{
      c.scale(1,.62);ring(c,0,0,525,'#60e7ffab',3,2.56+u*3,3.97+u*3);
      const theta=3.97+u*3;star(c,525*cos(theta),525*sin(theta),41,'#defeff',theta)
    });
 }else{
    for(let i=0;i<3;i++)block(F,1008+i*390,698-i*30,PI*.25,1,c=>{
       c.strokeStyle='#ff824f';c.lineWidth=2;c.strokeRect(-10,-10,20,20);c.fillStyle='#fff4bb';c.fillRect(-5,-5,10,10)
    });
    signal(F,[1008,698,1398,668,1788,638],1.96*u-.61,'#ffb246',false,1.6)
 }
}


function counterpoint(a,u,word,ice,p){
 const subject=ice?'进不了引擎':'死磕老路',tail=ice?'全是假':'早晚垮';
 const x=ice?1393:526,dir=ice?-1:1,sz=ice?154:197,accent=ice?'#135df4':'#ec2910';
 const impact=decay(word,15);
 const land=word-(ice?.384:.319);
 const shove=smooth((word+.12)/.25);
 p.spill[2]=.28;p.glare=.4;
 // Alternate between heavy ink slashes on paper and a lit close-up.
 const rise=1-ease(a/.245);
 const trackY=467-198*shove-66*u;
 block(B,x,trackY,-.164*dir,1,c=>{
   for(let j=0;j<32;j++){
      const v=rnd(j+16)-.5;
      pathLine(c,[-dir*931,v*356-18,-dir*523,v*272,dir*(532+v*122)-rise*dir*1100,v*185],j%4?ink:accent,1+18*rnd(j+428)**3)
   }
   poly(c,[-dir*678,-102,dir*(482-1051*rise),-140,dir*(435-1133*rise),128,-dir*640,139],ink);
   pathLine(c,[-dir*692,148,dir*(485-955*rise),135],accent,9)
 });
 for(let j=0;j<subject.length;j++){
    const h=a-j*(ice?.073:.085)+.042,v=ease(h/.129),k=decay(h,16);
    let xx=x+(j-(subject.length-1)/2)*(sz+9), yy=trackY-(xx-x)*.161*dir;
    if(h<=.0)continue;
    yy+=((j%2)?1:-1)*(1-v)*213;
    const o={rot:-.137*dir,alpha:v,ice,skew:-.089,tilt:(1-v)*.63,pulse:k,sweep:h*4.1-1.04};
    stamp(subject[j],xx-23*dir,yy+21,sz*(1+k*.68),{...o,kind:4});
    stamp(subject[j],xx,yy,sz*(1+k*.68),{...o,kind:j>=subject.length-2?1:3,mode:ice?2:3,melt:1-v});
    if(v>0)flare(F,xx+35,yy+75,.47*decay(h-.07,7),ice?cyan:gold,-.21)
 }
 // Lead with two syllables, then let the last character take the screen.
 for(let j=0;j<2;j++){
    const dt=word+.013-j*.112;
    const h=ease(dt/.122),k=decay(dt,20);
    const xx=x+(j-.5)*367,yy=625-(j-.5)*54*dir;
    if(h<=0)continue;
    stamp(tail[j],xx,yy+(1-h)*174,341*(1+k*.37),{ice,kind:2,rot:-.124*dir,skew:-.117,alpha:h,mode:ice?2:3,melt:1-h,sweep:dt*5.2-.72});
    flare(F,xx-64,yy+126,.85*decay(dt-.07,6),accent,-.07)
 }
 if(land<0)return;
 // A hard camera punch on the final consonant. Hold the outline before release.
 letters.length=0;
 A.clearRect(0,0,W,H);F.clearRect(0,0,W,H);
 const bang=decay(land,25);
 const rel=ice?smooth((land-.155)/.089)*(1-smooth((land-.28)/.116)):smooth((land-.163)/.169);
 const centerX=ice?1403:620,centerY=532;
 const hue=ice?cyan:'#ff5a1d';
 p.slam=bang;p.shake=bang+rel*.55;p.zoomFX=.71*bang+.25*rel;
 p.paper=0;p.depth=1.28;p.pose=ice?[.397,.16,1,.58]:[.413,.23,1,.83];
 p.glare=ice?.6:.77;p.spill=[.68+.39*bang,.18,.85];p.sun=[ice?940:1002,516+110*rel];
 night(B,a,ice);haze(B,centerX,centerY,827,ice?'#1946d9':'#a91608',.45);
 const scale=1.012+bang*.082+land*.124;
 if(ice){
   block(A,426,466,.045+.06*u,scale,c=>role('F19',-508,-516,1194,-.044,c));
 }else{
   block(A,1478,394,-.048-.057*u,scale,c=>role('M18',-1008,-749,1522,.01,c))
 }
 const kick=sin(land*102)*19*bang;
 const giant=771+(ice?0:51)+bang*345+land*89;
 const gy=549+kick+rel*rel*(ice?0:130);
 for(let i=3;i>=1;i--)stamp(tail[2],centerX+i*25*dir,gy-i*17,giant*(1+.016*i),{kind:4,ice,rot:-.092*dir,alpha:.57-i*.12});
 const broken=ice?rel*(.51+.24*sin(122*land))+.31*decay(land-.104,37):rel;
 stamp(tail[2],centerX+kick,gy,giant,{ice,rot:-.092*dir-.12*dir*rel,tilt:dir*.12,mode:ice?2:1,melt:broken,sweep:land*3.54-.75,pulse:bang+rel*.2});
 // Keep the first two glyphs as a reading anchor next to the large concluding glyph.
 for(let j=0;j<2;j++){
    let x0=ice?915:124;
    stamp(tail[j],x0+dir*(j*13),158+j*195,167,{kind:3,ice,rot:-.065*dir,skew:-.052,sweep:land*4-1.3+j*.6})
 }
 rays(B,centerX,500,land,.46,hue,141);
 glints(F,a,ice,213,.84);
 burst(F,centerX,502,land,349,ice,176,1.17);
 if(!ice){
    F.save();F.beginPath();F.rect(0,0,1132,1080);F.clip();
    groundBreak(F,centerX,land,rel);F.restore();
    flurry(F,centerX,738,land-.197,0,14,90);
    flare(F,centerX+274,396+rel*379,.63+rel,gold,-.14);
 }else{
    for(let i=0;i<32;i++){
      let offset=rnd(i+322),h=94+offset*914;
      const phase=sin(i*1.7+land*36);
      const clip=1-rel*.6;
      pathLine(F,[centerX+500*phase*clip,h,centerX+500*phase*clip-73-rnd(i+693)*(110+rel*135),h],i%5?'#56eaff70':'#ec4cffaf',(1+i%4)*(rel*3+.5))
    }
    const scanY=54+948*clamp(land/.45);
    flare(F,centerX+290*cos(land*9),scanY,1.11,cyan,.002);
    flurry(B,centerX,507,land-.08,1,62,95)
 }
}
function groundBreak(c,x,a,rel){
 if(a<.159)return;
 const k=ease((a-.159)/.183);
 for(let i=0;i<12;i++){
   const angle=i*TAU/12+.263*sin(i*2.53+a*2);
   const m=cos(angle),n=sin(angle);
   let pts=[];
   for(let j=0;j<=9;j++){
      const r=(190+j*61*k),f=42*(rnd(i*25+j)-.5);
      pts.push(x+m*r-n*f,564+n*r+m*f+rel*73)
   }
   pathLine(c,pts,'#27071ade',k*8);pathLine(c,pts,'#ff6a2a',k*3);
   star(c,pts.at(-2),pts.at(-1),16*k,cream,angle)
 }
}
