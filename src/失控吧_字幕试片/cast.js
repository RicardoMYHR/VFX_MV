// V3 | Multi-plane camera for the burst. Use distinct registration plates.
// Coordinate systems are in 1920x1080 screen pixels and original PNG pixels.
const verseIn = [84.48,88.17];
const heroIn = [83.56,87.24];
const castParts = new Map();
function cutArm(id){
  if(castParts.has(id))return castParts.get(id);
  const src=art[id],w=src.width,h=src.height,girl=id==='girl';
  // Follow the rolled cuff and then the transparent gap up to the top.
  const seam=girl?[[0,361],[51,406],[66,443],[96,449],[151,422],[179,393],[198,349],[199,0],[0,0]]:
       [[348,0],[349,364],[425,395],[447,459],[469,497],[509,518],[548,488],[556,433],[556,0]];
  const pivot=girl?[109,417]:[473,472];
  const plates=[0,1].map(which=>{
    const c=canvas(w,h).getContext('2d');
    c.drawImage(src,0,0);
    c.save();c.globalCompositeOperation=which?'destination-in':'destination-out';
    const shape=new Path2D();for(const [x,y] of seam)shape.lineTo(x,y);shape.closePath();
    // A short overlap lies under the cuff; no exposed slit at the elbow hinge.
    c.translate(0,which?4:-3);c.fill(shape);c.restore();
    return c.canvas
  });
  const parts={plates,pivot,tip:girl?[86,148]:[503,143],eye:girl?[432,181]:[222,163]};
  castParts.set(id,parts);
  return parts
}
function cameraPortrait(c,ice,age,kick,i,zoom,eyeX,eyeY){
  const id=ice?'girl':'boy',s=(ice?1166:1124)/art[id].width;
  const {plates,pivot,tip,eye}=cutArm(id);
  const [x0,y0]=ice?[-672,-318]:[-442,-324];
  const counter=ice?-1:1;
  const drift=sin(age*4.86-.72);
  const rot=(ice?-.027:.021)+counter*(drift*.014-.008*kick);
  const hinge=counter*((ice?.053:.04)*sin(4.44*age-1.86)+.032*kick-.012*i);
  c.save();
  c.translate(eyeX,eyeY);c.rotate(rot);c.scale(zoom,zoom);
  c.translate(x0,y0);c.scale(s,s);
  c.imageSmoothingQuality='high';
  const eyePt=c.getTransform().transformPoint({x:eye[0],y:eye[1]});
  c.drawImage(plates[0],0,0);
  c.translate(...pivot);c.rotate(hinge);
  const magnify=1+.052*age+.015*kick;
  c.scale(magnify,magnify);c.translate(-pivot[0],-pivot[1]);
  c.drawImage(plates[1],0,0);
  const tipPt=c.getTransform().transformPoint({x:tip[0],y:tip[1]});
  c.restore();
  return {tipPt,eyePt}
}
// Each scene gets its own trailing side, lens travel, outline and split pulse.
// The later, smaller silhouette lags the camera rather than copying the push.
function castMotion(t,p){
 const ice=!!p.blue;
 p.plate=[0,0,1,0];p.accents=[0,0,0,0];p.pivot=[960,540];
 if(!p.depth)return;
 let a,beat,anchor,dir,echo=1,outline=1,slideX,slideY,zoom;
 const k=ice?1:0;
 if(t<81.78){
   a=t-81;dir=-1;anchor=[462,348];
   beat=decay(a,12)+decay(a-.256,13)+.66*decay(a-.372,13);
   slideX=-39+17*cos(a*6.42);slideY=24;zoom=1.006;echo=.97;
 }else if(t<verseIn[k]){
   a=t-heroIn[k];dir=ice?1:-1;anchor=ice?[1422,345]:[1262,294];
   const v=a<.246?a:a<.488?a-.246:a-.488;
   beat=decay(v,12.4);echo=.69;outline=.87;
   slideX=dir*(18+10*sin(a*4.3+.2));slideY=10-35*sin(a*4.5);
   zoom=1.023+.038*a;
 }else if(t<(ice?89.49:86.01)){
   a=t-verseIn[k];dir=ice?1:-1;anchor=ice?[1499,488]:[559,404];
   const impactTime=ice?.55:.66;
   beat=decay(a,10)+.66*decay(a-.303,12)+.8*decay(a-impactTime,13)+.58*decay(a-impactTime-.225,11);
   slideX=dir*((ice?61:88)+(ice?28:58)*sin(a*4.45-.38));
   slideY=ice?-13-32*cos(a*4.2):19+26*sin(a*5.42);
   zoom=ice?1.08-.082*a:.976-.075*a;
   echo=ice?.88:1;outline=1.03
 }else{
   const land=t-(ice?90.56:86.877);
   if(land>=0){
      a=land;dir=ice?-1:1;anchor=ice?[386,354]:[1432,422];
      beat=decay(a,14)+.82*decay(a-.183,13);
      slideX=dir*(39+21*cos(a*7.4));slideY=24+37*a;
      zoom=1.047-.132*a;echo=.83
   }else{
      a=t-(ice?89.49:86.01);dir=ice?1:-1;anchor=ice?[470,421]:[1417,440];
      beat=decay(a,11)+.88*decay(a-(ice?.686:.548),11);
      slideX=dir*(53+27*sin(a*5.2));slideY=20+32*sin(a*4.8);
      zoom=1.066-.071*a;outline=1.16
   }
 }
 const pulse=clamp(beat+.14*p.slam);
 const dx=slideX+dir*(t<verseIn[k]&&t>=heroIn[k]?74:102)*pulse,dy=slideY-40*pulse;
 p.pivot=anchor;
 p.plate=[dx,dy,zoom+.057*pulse,echo];
 p.accents=[outline,1.5+9.4*pulse,pulse,dir];
}
