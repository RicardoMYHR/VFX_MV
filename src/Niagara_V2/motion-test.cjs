'use strict';
// Regression test in the same 1920x1080 drawing coordinates as the animation.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {launch,streakWeight}=require('./flight.js');
const {points,joint}=require('./out/采样.json');
const prior=require('../Niagara_V1/out/采样.json');
assert.deepEqual(points,prior.points);assert.deepEqual(joint,prior.joint);
const {sin,cos,exp,abs,hypot}=Math;
function N(i){const n=Math.sin((99+i*17.963)*87.3164+71.355)*64632.234;return n-Math.floor(n)}
function old(seed,j,t){
  const z=2*N(j+294)-1,dx=seed.x-186,dy=seed.y-501;
  const dt=Math.max(0,t-.17),s=6.8*(1-exp(-Math.max(0,t)*2.84)),angle=dt*(.31+z*.25);
  const depth=1/(1-.58*z*(1-exp(-dt*1.88))),drag=.38+.4*N(153-j);
  return {x:depth*((dx*cos(angle)-dy*sin(angle))*s+dt*121*z),
          y:depth*((dx*sin(angle)+dy*cos(angle))*s+dt*dt*(160+drag*92))}
}
const age=f=>(f-112)/60-.53,dt=.00001,area=[],track=[];
for(const [j,p] of points.entries()){
  for(const ember of [true,false]){
    const at=launch(p,j,N,ember);
    const init=at(0);
    assert.equal(hypot(init.x,init.y),0);
    let peak=0;
    for(let f=144;f<220;f++){
      const t=age(f),m=at(t),a=at(t-dt),b=at(t+dt);
      assert.ok(abs((b.x-a.x)/(2*dt)-m.vx)<.0001);
      assert.ok(abs((b.y-a.y)/(2*dt)-m.vy)<.0001);
      assert.ok(m.vx*init.vx>=0);
      const stretch=streakWeight(hypot(m.vx,m.vy));assert.ok(stretch>=0&&stretch<=1);
      if(a.vy<0&&at(t+1/60-dt).vy>=0)peak++;
    }
    assert.ok(peak<=1);
  }
  const before=t=>old(p,j,t),after=launch(p,j,N);
  const q=before(age(183)),x=q.x+joint[0],y=q.y+joint[1];
  if(x<1025||x>1300||y<236||y>490)continue;
  const top=f=>{
    for(let n=145;n<220;n++)if(f(age(n)).y>f(age(n-1)).y)return n-1;
    return null
  };
  const v1=top(before),v2=top(after);
  area.push({id:j,oldApex:v1,newApex:v2,delayFrames:v2===null?null:v2-v1});
  assert.ok(v1<183&&(v2===null||v2>183));
  for(let n=144;n<220;n++)track.push([j,n,...[before,after].flatMap(f=>[+(f(age(n)).x+joint[0]).toFixed(2),+(f(age(n)).y+joint[1]).toFixed(2)])]);
}
assert.equal(area.length,9);
module.exports=area;
if(require.main===module){
fs.writeFileSync(__dirname+'/out/手边轨迹.csv',['id,frame,V1x,V1y,V2x,V2y',...track.map(row=>row.join(','))].join('\n'));
fs.writeFileSync(__dirname+'/out/转向帧.json',JSON.stringify(area,null,2));
console.table(area);
}
