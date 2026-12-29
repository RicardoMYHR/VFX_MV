function launch(seed,j,N,ember=false){
  const dx=seed.x-186,dy=seed.y-501,distance=Math.hypot(dx,dy);
  const z=2*N(j+294)-1,scale=1+z*.18;
  const angle=.076*z,cosA=Math.cos(angle),sinA=Math.sin(angle);
  const speed=scale*(ember?1.9+N(1614+j)*5.25:20.55*(.96+.08*N(j+1111)));
  const vx=(dx*cosA-dy*sinA)*speed,vy=(dy*cosA+dx*sinA)*speed;
  const k=(ember?1.15:2.26+2.12*Math.min(1.25,distance/96))*(.91+.18*N(153-j));
  const g=(ember?126:268)*scale;
  // Closed-form solution for v' = (0, g) - k v/(1+k t). Use the same
  // differential for position, facing, and every trail sample, including apex.
  return function at(age){
    const t=Math.max(0,age),q=1+k*t,L=Math.log1p(k*t)/k;
    return {x:vx*L,y:vy*L+g*(.25*t*t+.5*(t-L)/k),
            vx:vx/q,vy:(vy+g*t*(1+.5*k*t))/q,scale};
  }
}

// At a vertical apex a shard can reverse direction. Let the point take over
// continuously while the velocity vector is too small to define a long streak.
function streakWeight(speed){
  const q=Math.max(0,Math.min(1,(speed-42)/350));
  return q*q*(3-2*q)
}
if(typeof module!=='undefined')module.exports={launch,streakWeight};
