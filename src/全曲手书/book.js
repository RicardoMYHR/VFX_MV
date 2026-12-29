// One global clock. All scene functions can also be sampled out of order.
function addInk(){
 chars.push('它','二','疯','？');
 for(const s of '过绘红到麻百万粒子照样杀流体光影烧显卡帧率狂飙别停呐再特效把屏炸明改稿一发三年行又有何妨全场绽放让山河震荡日月无雷火掀浪星海耀芒织网肆虚破墙世界仰望黑')if(!chars.includes(s))chars.push(s)
}
function filmFrame(t){
 if(t>=80.81&&t<91){draw(t);return}
 const q=timeline.find(x=>x.end>t)||timeline.at(-1);
 for(const c of [B,A,F]){c.resetTransform();c.clearRect(0,0,W,H);c.save()}
 const p={T:t,blue:0,slam:0,depth:0,flash:0,sun:[900,508],glyph:[0,0,0,0],pose:[.85,.11,.52,0],spill:[0,0,.23],paper:.5,zoomFX:0,glare:.24,shake:0,plate:[0,0,1,0],accents:[0,0,0,0],pivot:[960,540]};
 if(q.n<23)prologue(q,t,p);
 else if(q.n<=52||q.n>=92&&q.n<=117)verseScene(q,t,p);
 else if(q.n>=84&&q.n<=91)paperFlight(q,t,p);
 else if(q.n>=164)afterglow(q,t,p);
 else if(q.n>=118&&q.n<=137)ascent(q,t,p);
 else chorus(q,t,p);
 for(const c of [B,A,F])c.restore();
 render(p)
}
const ruby='#df291d',lake='#076ac3',linen='#fff1d7',coal='#111528';
function scenic(id,z=1,x=0,y=0,opacity=1,c=B,rot=0){
 const im=art[id];if(!im)throw Error(id);
 let s=Math.max(W/im.width,H/im.height)*z;
 block(c,960+x,540+y,rot,s,k=>{
  k.globalAlpha*=clamp(opacity);k.drawImage(im,-im.width/2,-im.height/2)
 })
}
function portrait(id,x,top,h,angle=0,c=A,flip=1){
 const im=art[id],s=h/im.height;
 block(c,x,top+h*.4,angle,s,k=>{k.scale(flip,1);k.drawImage(im,-im.width/2,-im.height*.4)})
}
function trail(p,x,y,dir,a,size=1,delta=0){
 const b=decay(a,12)+.7*decay(delta-.35,13);
 p.pivot=[x,y];p.plate=[dir*size*(48+49*b+18*sin(a*5)),size*(17-26*b+18*sin(a*5)),1+size*(.035+.046*b),clamp(size)];
 p.accents=[Math.min(1,size+.12),size*(1+9*b),clamp(size*b),dir]
}
function tint(c,color,alpha=1){
 c.save();c.globalAlpha*=clamp(alpha);c.fillStyle=color;c.fillRect(-5,-5,W+10,H+10);c.restore()
}
function print(c,s,x,y,px,color,opts={}){
 const {w=900,face='Min',edge=0,line=coal,angle=0,space=0,wide=1,alpha=1,skew=0,max=1910}=opts;
 if(!s||alpha<=0)return;
 c.save();c.translate(x,y);c.rotate(angle);c.transform(wide,0,skew,1,0,0);c.globalAlpha*=clamp(alpha);
 c.font=w+' '+px+'px '+face;c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';c.letterSpacing=space+'px';
 let m=c.measureText(s),sy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5;
 if(edge){c.strokeStyle=line;c.lineWidth=edge;c.strokeText(s,0,sy,max)}
 c.fillStyle=color;c.fillText(s,0,sy,max);c.restore()
}
function scrollLine(c,s,x,y,px,col,a,opts={}){
 let lag=opts.lag??.042,side=opts.vertical;
 for(const [i,ch] of Array.from(s).entries()){
  let d=a-i*lag,k=ease((d+.024)/(opts.speed||.21)),pos=(i-(s.length-1)*.5)*(px+(opts.gap??2));
  print(c,ch,x+(side?0:pos)+(1-k)*(side?22:-12),y+(side?pos:0)+(1-k)*36,px,col,{...opts,alpha:k*(opts.alpha??1)})
 }
}
function dotField(c,x,y,w,h,col,gap,r=1.65){
 c.save();c.beginPath();
 for(let i=0;i<w/gap;i++)for(let j=0;j<h/gap;j++){let xx=x+(i+.5*(j%2))*gap,yy=y+j*gap;c.moveTo(xx+r,yy);c.arc(xx,yy,r,0,TAU)}
 c.fillStyle=col;c.fill();c.restore()
}
function bevel(s,x,y,size,a,ice=false,opt={}){
 const {angle=-.06,step=size*.98,lag=.07,kind=0,mode=0,punch=.26,delay=0}=opt;
 const u=a-delay;
 for(let [i,ch] of Array.from(s).entries()){
   let d=u-lag*i,k=ease(d/.148),z=decay(d,17),v=step*(i-(s.length-1)*.5);
   if(d<0)continue;
   stamp(ch,x+v*cos(angle)+(1-k)*(ice?-78:78),y+v*sin(angle)-50*(1-k),size*(1+punch*z),{rot:angle-.14*(1-k),ice,alpha:k,pulse:z,sweep:d*3.5-1.24,mode,kind,melt:opt.melt||0,tilt:.24*(1-k),sx:opt.sx||1})
 }
}
function penStroke(c,x0,y0,x1,y1,col,width,k){
 const x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;
 poly(c,[x0-11,y0+width*.38,x0+5,y0-width*.55,x-19,y-width*.32,x+8,y+width*.12,x-35,y+width*.23],col);
 pathLine(c,[x0,y0+width*.71,x-16,y+width*.38],col,1.25)
}
