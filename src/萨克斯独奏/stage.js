// Conductor silhouettes are cut from the project's original transparent artwork.
// Coordinates in cues are local to the solo, with no change to the song clock.
const scarlet='#ff3716',aqua='#18c4ff',linen='#ffebbc',coal='#090b1c';
const images={};
function polygon(c,points,col){
 c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fillStyle=col;c.fill()
}
function line(c,points,col,w=1){
 c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function circle(c,x,y,r,col,width=0,lo=0,hi=tau){
 if(r<.01)return;c.beginPath();c.arc(x,y,r,lo,hi);if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function fog(c,x,y,r,col,a=1,wide=1){
 c.save();c.translate(x,y);c.scale(wide,1);c.globalAlpha*=sat(a);
 let g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
function diamond(c,x,y,r,col=linen,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);polygon(c,[-1,0,-.14,-.057,0,-.9,.1,-.048,1,0,.12,.06,0,.9,-.1,.05],col);c.restore()
}
function flare(c,x,y,r,col){
 c.save();c.globalCompositeOperation='lighter';
 fog(c,x,y,r*5,col,.56);fog(c,x,y,r*1.28,col,.91);fog(c,x,y,r*.23,linen,.94,19);
 diamond(c,x,y,r,'#fff6d6',-.11);diamond(c,x,y,r*.54,'#fffef5',.68);
 c.restore()
}
function spurt(c,x,y,t,seed,n=48,cold=false,big=1){
 if(t<0||t>.84)return;c.save();
 const k=E(t/.92);c.globalAlpha*=(1-t/.84)**1.35;
 for(let j=0;j<n;j++){
  let a=tau*rnd(seed+j),v=big*(38+rnd(j+seed+12)**1.8*692),r=9+k*v,b=r+(.01+(.15*rnd(seed+3+j)))*v*(1-k);
  const X=x+r*cos(a),Y=y+r*sin(a)+t*t*82;
  line(c,[X,Y,x+b*cos(a),y+b*sin(a)+t*t*82],j%3===1?(cold?aqua:scarlet):linen,1+rnd(j+591)*2);
  if(j%13===0)diamond(c,X,Y,9*(1-k),linen,t*3)
 }
 c.restore()
}
function prepare(){
 for(let [id,im]of Object.entries(art)){
  if(id==='S28')continue;
  let w=im.width,h=im.height,c=canvas(w,h).getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0);
  let d=c.getImageData(0,0,w,h),a=d.data,ice=id[0]==='F',s=ice?-1:1;
  for(let i=0;i<a.length;i+=4){
    let light=a[i]*.299+a[i+1]*.587+a[i+2]*.114;
    a[i+3]=Math.round(255*S((a[i+3]-120)/115));
    let f=light>188?1:0;
    a[i]=ice?6+f*2:18+f*8;a[i+1]=ice?12+f*8:8+f*3;a[i+2]=ice?33+f*13:30+f*6
  }
  c.putImageData(d,0,0);
  let mask=canvas(w,h).getContext('2d');
  function plate(col){
   let tint=canvas(w,h).getContext('2d');tint.drawImage(c.canvas,0,0);tint.globalCompositeOperation='source-in';tint.fillStyle=col;tint.fillRect(0,0,w,h);return tint.canvas
  }
  let warm=plate(ice?'#95fdff':'#fff0bd'),shadow=plate(ice?'#0759ee':'#d21919'),accent=plate(ice?aqua:scarlet);
  mask.drawImage(accent,0,0);mask.globalCompositeOperation='destination-out';
  mask.drawImage(accent,-s*2,2);
  c.drawImage(mask.canvas,0,0);
  // Small identifying accents in the close-ups.
  if(id==='M18'){
   c.lineCap='round';line(c,[430,394,532,346],scarlet,9);line(c,[431,392,531,344],linen,2);polygon(c,[532,342,549,338,535,351],linen);
  }
  if(id==='F05'){
   c.lineCap='round';
   line(c,[374,138,443,152],aqua,7);line(c,[373,151,440,165],aqua,7);
   line(c,[423,322,428,341,408,345,411,376,447,371,444,338,428,341],aqua,2.7)
  }
  images[id]={face:c.canvas,w,h,shadow,warm,accent,ice}
 }
}
// Transform around the exact pen tip or finger, so the accents travel with the gesture.
function cut(id,x,y,k,tx,ty,rot=0,a=1,kick=0,ghost=1){
 let {face,w,h,shadow,warm,accent,ice}=images[id],side=ice?1:-1,c=F;
 c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.translate(-tx,-ty);c.globalAlpha=sat(a);
 if(ghost>0){
  c.save();c.globalAlpha*=.48*ghost;c.drawImage(shadow,side*(13+kick*45)/k,(-12-26*kick)/k);
  c.globalAlpha*=.52;c.drawImage(accent,side*(24+kick*72)/k,-20/k);c.restore()
 }
 c.drawImage(accent,-side*6/k,-2/k);c.drawImage(warm,-side*3/k,-1/k);
 c.drawImage(face,0,0);c.restore()
}
function dust(c,t,n=96,v=1){
 c.save();
 for(let j=0;j<n;j++){
  let speed=rnd(j+293),x=(rnd(j+840)*W+1460+t*speed*48*v)%W,y=((rnd(j+146)*1250+15625-t*(21+speed*95)*v)%1250)-93;
  let r=.7+3.2*speed,a=.37+.34*cos(j+3.1*t);
  c.globalAlpha=a;
  if(j%11===0)diamond(c,x,y,r*3,j%2?linen:aqua,.4*t+j);
  else{polygon(c,[x-1.4*r,y-.2*r,x+.17*r,y-r,x+2*r,y+r,x+.61*r,y+.2*r],j%7===0?scarlet:j%4===0?aqua:linen)}
 }c.restore()
}
function velvet(c,t,ice=false,duo=false){
 c.fillStyle='#07091c';c.fillRect(0,0,W,H);
 fog(c,416,555,855,ice&&!duo?'#17205e':'#791929',.63);
 fog(c,1560,560,1050,!ice&&!duo?'#60312e':'#093d83',.74);
 fog(c,960,80,710,'#462b5d',.4);
 // Stage wings and art deco inlays.
 for(let d of [-1,1]){
  const col=d<0?'#ff5934':'#4deaff';c.save();c.translate(d<0?0:W,0);c.scale(-d,1);
  for(let j=0;j<45;j++){
   let x=j*16;
   let height=(187+310*rnd(j+16)+67*sin(t*3+j))*(1-j/57);
   c.fillStyle=j%3?'#070a19b0':'#172139b0';
   c.fillRect(x,H-height,13,height);
   line(c,[x,H,x,H-height,x+7,H-height-15,x+14,H-height,x+14,H],col+'48',1)
  }
  for(let j=0;j<6;j++){let b=j*11;line(c,[25+b,30+b,226+b,30+b,292+b,97+b,292+b,164+b,382+b,254+b],col+'44',1)}
  c.restore()
 }
}
function proscenium(c,t,x,y,r,ice,amount=1){
 let color=ice?aqua:scarlet,c2=ice?'#0583dc':'#ed3518',low=ice?'#0d2b77':'#ad1321';
 c.save();c.globalAlpha*=sat(amount);
 fog(c,x,y,r*1.54,c2,.77);
 // Rotating spotlights are interrupted by alternating slats of stage-black.
 for(let i=0;i<18;i++){
  let a=i*.349+.068*t+.15*sin(t+i),u=.019+rnd(i+55)*.114;
  polygon(c,[x,y,x+1900*cos(a-u),y+1900*sin(a-u),x+1900*cos(a+u),y+1900*sin(a+u)],i%2?color+'26':'#04031a5c')
 }
 let g=c.createLinearGradient(x-r*.65,y-r,x+r*.27,y+r);
 g.addColorStop(0,linen);g.addColorStop(.29,ice?'#71eeff':'#ffb03a');g.addColorStop(.63,c2);g.addColorStop(1,low);
 circle(c,x,y,r,g);
 for(let j=0;j<17;j++){
  let a=.8*t+j*.787,sc=1.035+.011*j+.064*sin(j*57+t*.61);
  circle(c,x,y,sc*r,j%3===0?linen:color,j%5===0?3.5:1.2,a,a+.4+1.25*rnd(j+512))
 }
 for(let j=0;j<26;j++){
  let a=j*.239+.09*t,d=r*(.91-.11*cos(j*17)),l=(j%4?1.04:1.26)*r;
  line(c,[x+cos(a)*d,y+sin(a)*d,x+cos(a)*l,y+sin(a)*l],linen+'8e',1.3)
 }
 for(let j=0;j<8;j++){
   let a=t*.25+j*.7854;diamond(c,x+1.12*r*cos(a),y+1.12*r*sin(a),5+j%3*7,linen,a)
 }
 c.restore()
}
function overture(t,p){
 const c=F;let ice=t>=2.443;
 velvet(B,t,ice,t>=4.289);p.accent=+ice;p.dark=.92;p.fx=1.16;
 let pop=0;
 if(t<.592){
   const k=E((t-.04)/.48),x=751+k*368,y=631-243*k;
   p.dark=1;p.flash=.93*fall(t,21);
   c.fillStyle='#040414';c.fillRect(0,0,W,H);
   cut('M18',x,y,3.23-.63*k,772,508,-.18+.135*k,k,0,0);
   fog(c,x,y,156,scarlet,k);
   flare(c,x,y,k*(44+33*p.hit),scarlet);spurt(c,x,y,t-.133,16,53);
   for(let j=0;j<4;j++)line(c,[x-300*k,y+234*k+j*4,x,y+j*3],j?scarlet+'86':linen,2)
 }else if(t<1.515){
   const d=t-.592,b=fall(d),x=1278+d*53,y=608-d*48;
   pop=b;p.dark=.8;
   proscenium(c,t,734,510,528+61*d+118*b,false);
   cut('M18',x,y,1.78+.17*d+.13*b,773,509,-.055-.044*d,1,b);
   flare(c,x,y,39+54*b,scarlet);
   spurt(c,x,y,d,6,85);spurt(c,x,y,d-.464,88,36);
 }else if(t<2.443){
   const d=t-1.515,b=fall(d),k=E(d/.6),x=609+60*k,y=124-23*k;
   pop=b;p.dark=.74;
   proscenium(c,t,584,489,291+62*k+100*b,false);
   // towers rise on the upward stroke, then register as the first red city.
   towers(c,0,d,1);
   cut('M26',x,y,1.31+.045*d,369,10,-.1+.08*k,1,b);
   flare(c,x,y,52+21*p.hit,scarlet);spurt(c,x,y,d,14,113,false,1.38);
   line(c,[x,y,x+173,-10],linen,2);
 }else if(t<3.366){
   let d=t-2.443,b=fall(d),x=679-51*d,y=652-28*d;
   pop=b;p.dark=.85;
   proscenium(c,t,1235,486,523+61*d+81*b,true);
   cut('F05',x,y,1.40+.095*d+.045*b,127,477,.057-.084*d,1,b);
   for(let j=0;j<3;j++){let h=d-j*.135;if(h>=0)circle(c,x,y,E(h/.63)*(210+27*j),aqua+alpha(1-E(h/.91)),2)}
   flare(c,x,y,41+77*b,aqua);spurt(c,x,y,d,551,87,true);spurt(c,x,y,d-.459,25,62,true)
 }else if(t<4.289){
   let d=t-3.366,b=fall(d),k=E(d/.64);
   pop=b;p.dark=.81;
   proscenium(c,t,1335,470,327+62*k+77*b,true);
   towers(c,1,d,-1);
   cut('F14',1320-25*k,191-81*k,1.43+.15*d,326,42,.045-.09*k,1,b);
   spurt(c,933,310,d,80,59,true);
 }else{
   let d=t-4.289,b=fall(d),k=E(d/.4);
   pop=b;p.dark=.91-.51*fade(4.79,5.21,t);
   proscenium(c,t,345,508,314+55*k,false);proscenium(c,t,1575,508,314+55*k,true);
   const x=928-340*(1-k),x2=995+278*(1-k),y=382-8*k;
   cut('M27',x,y,1.4+.059*d,618,128,.07,1,b);
   cut('F27',x2,y,1.43+.037*d,88,99,-.139,1,b);
   flare(c,x,y,33,scarlet);flare(c,x2,y,33,aqua);spurt(c,960,y,d-.23,75,120,false,1.4);
   line(c,[x,y,960,y-29*cos(39*t),x2,y],linen,2.8);
   if(t>=4.748){
    let a=t-4.748;
    c.save();c.translate(960,y);c.rotate(a*3.1);
    for(let j=0;j<5;j++){
     let r=(a-j*.018)**2*6140;if(a<j*.018)continue;
     c.strokeStyle=[linen,aqua,'#091334',scarlet,linen][j];c.lineWidth=4+137*a;c.strokeRect(-r,-r,r*2,r*2)
    }
    c.restore();p.smear=.9*S(a/.45);p.split=a*1.7;
   }
 }
 dust(c,t,103);p.shudder=pop*.9;p.flash+=.29*pop
}
function towers(c,ice,t,dir){
 c.save();if(dir<0){c.translate(W,0);c.scale(-1,1)}
 const light=ice?aqua:scarlet;
 for(let i=0;i<27;i++){
   let k=E((t-i*.014)/.37),x=861+44*i,h=(120+612*rnd(i+5)+71*sin(17*t+i))*k;
   c.fillStyle=i%2?light:'#111126';c.fillRect(x,1032-h,37,h+67);
   line(c,[x,1080,x,1032-h,x+19,1003-h,x+37,1032-h,x+37,1080],linen,1.6);
   if(ice){circle(c,x+19,1003-h,12,linen);circle(c,x+19,1003-h,19,aqua,2)}
   for(let j=0;j<h/23;j++)line(c,[x+7,1051-h+j*23,x+25,1051-h+j*23],j%3===0?linen:light,3)
 }c.restore()
}
function alpha(k){return Math.round(sat(k)*255).toString(16).padStart(2,'0')}
function needle(c,x,y,r,a,col){
 c.save();c.translate(x,y);c.rotate(a);
 for(let j=0;j<9;j++){
  let k=rnd(j+83)*r*.47,v=j%2===0?1:-1;
  polygon(c,[-r,0,-r*.27,v*k*.038,-r*.38,v*k*.006,0,0,-r*.68,-v*k*.092],col+alpha(.28))
 }line(c,[-r,1,0,0],col,2);c.restore()
}
function rush(c,t,x,y,n=56,amt=1){
 if(amt<.01)return;c.save();c.globalAlpha=sat(amt);
 for(let i=0;i<n;i++){
  let a=rnd(i+6)*tau,d=365+((rnd(i+11)+t*.81)%1)*795,w=1+rnd(i+52)*3;
  let l=d+rnd(i+32)*(d*.66+133),p=cos(a),q=sin(a);
  polygon(c,[x+d*p,y+d*q,x+l*p-w*q,y+l*q+w*p,x+l*p+w*q,y+l*q-w*p],[linen+'a2',aqua+'7e',scarlet+'68','#160b317c'][i%4])
 }c.restore()
}
function stroke(c,pts,col,w){
 c.beginPath();c.moveTo(pts[0],pts[1]);c.bezierCurveTo(...pts.slice(2));c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function passage(t,p){
 const c=F,hold=p.freeze;
 const kick=max(...[5.212,6.364,6.823,7.287,7.98,8.903,9.826,10.749].map(s=>fall(t-s,11)));
 velvet(B,t,false,true);fog(B,942,392,735,'#ffd88c',.91);circle(B,946,515,132,linen);
 p.flash=.29*kick;p.shudder=.82*kick;p.smear=.055+.41*kick;p.split=.57*kick;p.fx=.88+.084*p.hit;
 const k=t<7.287?0:t<8.903?1:t<10.749?2:3;
 p.accent=k%2;
 if(k===3){
   p.fx=.91;p.smear*=1-hold;dust(c,10.81,64,1);
   let a=t-10.749;circle(c,960,540,1510*E(a/1.27),linen+alpha(.55*(1-S(a/.73))),5);
   p.flash+=.2*fall(a,9);
   if(t>12.36)shutter(c,(t-12.36)/.235,false)
 }else{
   rush(c,t,960,530,103,.32+.52*p.hit);
   dust(c,t,88,4);
   // Two quick gestures cut across the flying camera, alternating in time.
   for(const [at,ice]of [[6.364,true],[9.826,false]]){
    let a=t-at;if(a<0||a>.69)continue;
    let u=E(a/.21)-S((a-.43)/.26),b=fall(a,11);
    let x=ice?1950-703*u:758*u-48,y=358+a*271;
    c.save();c.globalAlpha=u;
    polygon(c,ice?[x-30,284,x+1081,-122,x+1034,425,x+159,689]:[x+133,514,x-944,866,x-1042,320,x-213,246],ice?'#0576ebcc':'#fb300ec2');
    if(ice)cut('F27',x,y,2.58+.28*a,87,98,-.03-.22*a,u,b);
    else cut('M27',x,y,2.29+.47*a,622,130,.096+a*.25,u,b);
    flare(c,x,y,48,ice?aqua:scarlet);spurt(c,x,y,a,16,46,ice);
    c.restore()
   }
   let a=t-7.287;if(a>=0&&a<.16){
    for(let i=0;i<5;i++)line(c,[0,540-1020*a+6*i,1920,238-840*a+6*i],linen+alpha(.52-3*a),i?2:13)
   }
 }
}
function shutter(c,k,ice){
 if(k<0||k>1)return;let x=-780+3850*S(k);
 for(let i=0;i<4;i++){
   let q=x-80*i;
   polygon(c,[q,-8,q+46+(i===1?348:0),-8,q+473+(i===1?348:0),1088,q+393,1088],[linen,coal,ice?aqua:scarlet,linen][i]);
   line(c,[q+77,-8,q+470,1088],coal,3)
 }
}
function duet(t,p){
 const c=F,d=t-12.595;
 velvet(B,t,false,true);p.dark=.954;
 let b=fall(d-.46,11)+fall(d,10);
 p.flash=b*.33;p.smear=b*.39;p.split=b*.6;p.shudder=.64*b;p.fx=1.15;
 let k=E(d/.39),z=.9+S(d/.92)*.15;
 c.save();c.beginPath();c.moveTo(-50,0);c.lineTo(1102,0);c.lineTo(826,1080);c.lineTo(-50,1080);c.clip();
 proscenium(c,t,468,434,489*z,false);cut('M18',889+52*k,569-33*k,1.824*z,772,508,-.04,1,b);
 c.restore();c.save();c.beginPath();c.moveTo(1102,0);c.lineTo(2000,0);c.lineTo(2000,1100);c.lineTo(826,1080);c.clip();
 proscenium(c,t,1430,425,488*z,true);cut('F05',1002+88*(1-k),558-15*k,1.45*z,127,477,-.035,1,b);
 c.restore();
 line(c,[1102,0,826,1080],coal,12);line(c,[1102,0,826,1080],linen,2);
 flare(c,957,540,23+64*fade(.4,.91,d),linen);
 spurt(c,956,510,d-.46,801,57,true,1.1);dust(c,t,82);
 if(d>.68){let v=fade(.68,.93,d);needle(c,959,501,v*1254,.02,linen);needle(c,959,501,v*1254,pi+.02,linen);p.flash+=v*v*.43}
}
function ornament(c,t,p){
 // Large curved brass staves, stepped half-tone rays and a distant concert skyline.
 let a=t-13.518,u=fade(.21,1.04,a);
 velvet(c,t,false,true);
 c.save();c.globalAlpha=u;
 fog(c,1021,533,701,'#fb4116',.29,1.52);fog(c,1376,421,539,'#1caaff',.38);
 c.save();c.translate(972,525);c.rotate(-.16);
 for(let i=0;i<91;i++){
  const w=rnd(i+199)*.066;
  c.rotate(tau/91);let r=314+255*rnd(i+302);
  polygon(c,[r,0,1330,-943*w,1330,95*w],i%2?'#8a411b29':'#0927732e');
  if(i%4===0)line(c,[r,0,1330,-943*w],linen+'40',1.1)
 }
 c.scale(1.85,.95);
 for(let j=0;j<10;j++){
   let r=398+j*8,theta=t*(.36+.031*j)+j*.91;
   circle(c,0,0,r,j%3===0?linen+'b4':j%3===1?scarlet+'de':aqua+'d0',j%3===2?2.6:1.1,theta,theta+2.75)
 }
 c.restore();
 for(let side of [0,1]){
  c.save();if(side){c.translate(W,H);c.rotate(pi)}
  for(let j=0;j<5;j++)stroke(c,[-46,896+14*j,435,1317+12*j,1278,187+j*18,2056,458+j*18],side?aqua+'82':linen+'71',j===2?3:1);
  for(let j=0;j<65;j++){
   const x=rnd(j+44)*W,r=rnd(18+j)**3;
   diamond(c,x,619+455*rnd(j+77),r*19+3,side?aqua:linen,-.2*sin(j+t))
  }c.restore()
 }
 c.restore()
}
function reveal(t,p){
 const c=F,a=t-13.518,b=fall(a,10),exit=fade(.54,1.34,a),fling=E(a/.4);
 ornament(B,t,p);p.fx=1+p.hit*.14;p.smear=b*.53+.17*fall(a-.692,10);p.split=b*.81;p.shudder=b;p.flash=.46*b;
 let fadeOut=1-exit;
 if(fadeOut>0){
  let x=688-248*fling-504*exit,y=739+112*fling+94*exit;
  fog(c,x,588,399,scarlet,fadeOut*.51);fog(c,W-x,588,399,aqua,fadeOut*.51);
  cut('M28',x,y,1.95-.28*fling,501,509,-.026,fadeOut,b);
  cut('F15',W-x,y-26,1.855-.21*fling,78,445,.031,fadeOut,b);
  spurt(c,x,y,a,18,49);spurt(c,W-x,y-26,a,38,50,true);
 }
 if(a<1)rush(c,t,938,510,145,(1-a)*.84);
 dust(c,t,154,1.5);
 let mark=t-14.441;
 if(mark>=0){
   p.flash+=.31*fall(mark,11);
   spurt(c,473,290,mark,44,76,false,1.44);
   spurt(c,1435,526,mark,388,62,true,1.18);
   for(let j=0;j<2;j++){
     let age=mark-.46*j;if(age<0)continue;
     let k=E(age/1.06),off=53*sin(t*4.2);
     c.save();c.globalAlpha*=1-fade(.33,1.14,age);c.translate(964,540);c.rotate(-.285-.16*k);c.scale(1.96,.74);
     let angle=-2.9+3.3*k+j*pi;
     for(let i=0;i<4;i++)circle(c,0,0,409+27*k+8*i,(i===0?linen:j?aqua:scarlet)+alpha(.73-i*.13),i===0?4:1.6,angle-1.45,angle)
     c.restore()
   }
 }
}
function cascade(t,p){
 let c=F;velvet(B,t,true,true);p.accent=1;
 if(t<17.21){
   let a=t-16.287,b=fall(a);
   p.shudder=.72*b;p.flash=.33*b;p.fx=1.02;p.smear=.53*b;
   let k=E(a/.462),x=1538-655*k+311*fade(.56,.95,a),y=227+328*k-80*fade(.64,.92,a);
   if(a>.315)for(let j=0;j<3;j++){
     let r=fade(.315+.04*j,.86,a);
     circle(c,880,566,89+345*r,aqua+alpha((1-r)*.81),3)
   }
   cut('F27',x,y,2.79,86,100,-.432,1,b);
   flare(c,x,y,29+46*fall(a-.46),aqua);
   spurt(c,x,y,a-.46,708,110,true,1.3);
   for(let j=0;j<3;j++){
    let age=a-.457-j*.045;if(age<0)continue;
    circle(c,x,y,E(age/.55)*667,(j%2?aqua:linen)+alpha(1-sat(age/.44)),3.1)
   }
 }else{
   let a=t-17.21,u=fade(0,.7,a),v=fade(.51,.98,a);
   p.flash=.45*fall(a);p.smear=.37*fall(a);p.fx=.9;
   const x=914-451*(1-E(a/.33)),y=971+228*S(a/.46);
   if(v<1){
     cut('M28',x,y,2.44-.49*u,499,507,-.012,1-v,fall(a));
     flare(c,x,y,(1-v)*51,linen);
     spurt(c,x,y,a,8,62,true)
   }
   let j=E(a/.82);
   for(let i=0;i<48;i++){
     let phase=i*2.4+t*.41,r=(1.2+.86*rnd(i+67))*295*j,xx=960+r*cos(phase),yy=540+r*sin(phase);
     line(c,[960+cos(phase)*.27*r,540+sin(phase)*.27*r,xx,yy],aqua+alpha(j*.55),1.5);
     diamond(c,xx,yy,3+12*rnd(i+85),linen,phase)
   }
   fog(c,960,540,853,aqua,v*.61);flare(c,960,540,26+116*v,aqua);
   for(let j=0;j<142;j++){
     let n=(a-.152-.46*rnd(j+918))/.59;if(n<=0||n>=1)continue;
     let phi=j*2.4,r=(54+1210*n*n)*(.48+.82*rnd(j+877));
     let lx=960+r*1.42*cos(phi),ly=540+r*sin(phi);
     c.save();c.translate(lx,ly);c.rotate(phi+n*4.9);
     c.globalAlpha*=sin(n*pi);
     let w=2+n*n*(14+rnd(j+76)*41);
     polygon(c,[-w,0,-w*.32,-w*.32,w,w*.015,.31*w,.45*w],[aqua,'#ed5734',linen,'#1467c4'][j%4]);
     line(c,[-w,0,w,0],linen,1.1);c.restore()
   }
   p.smear=.23*fade(.46,.81,a)*(1-fade(.86,1.03,a));
   if(a>.51)water(t,p)
 }
}
function water(t,p){
 let a=t-18.132,on=fade(-.185,.07,a),tail=fade(.615,1.15,a),c=F;
 c.save();c.globalAlpha=on;
 c.fillStyle='#091635';c.fillRect(0,0,W,H);
 fog(c,1346,410,929,'#187edc',.92);fog(c,670,652,732,'#432355',.6);
 let k=fade(.042,1.13,a);
 c.save();c.globalAlpha=k;c.drawImage(art.S28,-127+23*k,-63,2176,1224);c.fillStyle='#07142c5b';c.fillRect(0,0,W,H);c.restore();
 let hits=[0,.155,.31,.464,.619,.769,.928];
 c.save();c.globalAlpha*=1-tail;
 for(let i=0;i<155;i++){
  let j=i%7,b=a+.33-rnd(16+i)*.55,g=rnd(900+i),ch=hits[j],xc=1412+(rnd(i+789)-.5)*(1740-1210*k);
  let y=((b*(1225+3340*g)+4925+1220*rnd(i))%1650)-355;
  let x=xc-(1-k)*y*.42-124*k;
  let col=i%15===0?scarlet:i%3===0?linen:aqua;
  let pts=[x-205+657*(1-k),-20,x,y-88,x,y,x-63,y+145];
  if(g>.49)line(c,pts,col+alpha(.1+.38*g),g*2.1);
  if(i%5===1){
   c.fillStyle=col+'e5';c.fillRect(x-9*g,y-8*g,19*g,16*g)
  }else circle(c,x,y,2+8*g,col+'ef',i%2?1.7:0)
 }
 for(let j=0;j<7;j++){
  let age=a-hits[j];if(age<0)continue;
  let g=E(age/.42),x=1020+(-1)**j*(416-38*j),y=140+j*125;
  circle(c,x,y,112*g,linen+alpha(1-g),2.2);
  flare(c,x,y,38*(1-g),aqua);spurt(c,x,y,age,126+j,18,true,.31)
 }
 c.restore();
 // Let the descending notes become the node chain of the following verse.
 c.globalAlpha=on*fade(.26,.91,a);
 for(let i=0;i<20;i++){
   let x=90+i*97,y=780+125*sin(.8*i+.88*(a-1.15)),dy=780+125*sin(.8*(i+1)+.88*(a-1.15));
   line(c,[x,y,x+97,dy],'#a3edff92',2);
   diamond(c,x,y,10.5,'#94daee',.14*(1-k));
   diamond(c,x,y,6,'#163259',.14*(1-k))
 }
 c.restore();
 p.flash+=.56*fall(a,12);p.split+=.44*fall(a+.135,12);p.fx=.87-.62*tail;
}
function paint(t,p){
 if(t<5.212)overture(t,p);
 else if(t<12.595)passage(t,p);
 else if(t<13.518)duet(t,p);
 else if(t<16.287)reveal(t,p);
 else cascade(t,p)
}
