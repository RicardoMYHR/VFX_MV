// F18 / F22. Frame numbers are local to the 453-frame cut. The source poses
// remain intact. These masks, joint positions and curves form the editable rig.
function drawGesture(c, im, f, mesh) {
  const pointing = f <= 56 || (f >= 110 && f <= 166);
  const first = f <= 109;
  const t = f - (pointing ? first ? 1 : 110 : first ? 57 : 167);
  const rad = Math.PI / 180;
  const S = (a,b,x) => {
    const u = Math.max(0, Math.min(1, (x-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const bell = (x, a, w) => Math.exp(-((x-a)*(x-a))/(w*w));
  const sample = (keys, frame) => {
    let i = 1;
    while (i < keys.length && frame > keys[i][0]) ++i;
    if (i === keys.length) return keys[i-1][1];
    const [a,v] = keys[i-1], [b,w] = keys[i];
    return v + (w-v)*S(a,b,frame);
  };
  function bone(ox,oy,deg,dx=0,dy=0) {
    const sn=Math.sin(deg*rad), cs=Math.cos(deg*rad);
    return (x,y,w=1) => [
      x+w*((cs-1)*(x-ox)-sn*(y-oy)+dx),
      y+w*((cs-1)*(y-oy)+sn*(x-ox)+dy)
    ];
  }
  // Separable source layers. F18 arm divides in the middle of the forearm,
  // where both sections share an identical transform for a 48px overlap.
  const layers = drawGesture.layers || (drawGesture.layers = new WeakMap());
  if (!layers.has(im)) {
    const create = () => {
      const el = document.createElement('canvas');
      el.width=im.width; el.height=im.height;
      return el.getContext('2d');
    };
    const main=create();
    main.drawImage(im,0,0);
    let arm;
    if (pointing) {
      const fore=create();
      const mask = new Path2D('M0 348 H171 L177 521 L186 671 H0 Z');
      fore.clip(mask); fore.drawImage(im,0,0);
      arm=fore.canvas;
      main.save(); main.clip(mask); main.clearRect(0,0,192,667); main.restore();
    }
    // Fill only the ink behind the moving pendant. Preserve the pierced stud.
    main.fillStyle=pointing?'#f5dac8':'#ede0d4';
    main.fill(new Path2D(pointing ?
      'M425 420 H434 V424 H449 V459 H413 V424 H425 Z' :
      'M482 333 L490 332 L491 339 L508 338 L516 379 L474 384 L470 342 L484 339 Z'));
    layers.set(im,{body:main.canvas,arm});
  }
  const {body,arm}=layers.get(im);
  // A fine hanging frame sits on top of hair/skin, pivoting independently.
  function pendant(x,y,deg) {
    c.save(); c.translate(x,y); c.rotate(deg*rad);
    c.lineJoin='round'; c.lineCap='round';
    c.beginPath(); c.moveTo(0,0); c.lineTo(0,11);
    c.moveTo(-15,9); c.lineTo(15,9); c.lineTo(15,39);
    c.lineTo(-15,39); c.closePath();
    c.lineWidth=4.4; c.strokeStyle='#242b36'; c.stroke();
    c.lineWidth=2.8; c.strokeStyle='#727e8a'; c.stroke();
    c.beginPath(); c.moveTo(-14.3,35); c.lineTo(-14.3,11); c.lineTo(-4,11);
    c.lineWidth=.85; c.strokeStyle='#c5cbd0'; c.stroke();
    c.restore();
  }
  if (pointing) {
    // First line: a long jab with a second, smaller accent.
    // Third line: slower preparation and a short, dismissive flick.
    const cue=first ?
      [[0,.16],[6,-.14],[15,1],[22,.21],[29,.77],[39,.04],[47,.24],[55,.1]] :
      [[0,.09],[10,-.13],[20,.81],[29,.19],[37,.37],[50,.02],[56,.09]];
    const beat=delay=>sample(cue,t-delay);
    const push=beat(0), hand=beat(2), point=beat(4), nod=beat(3);
    const lift=first ? sample([[0,17],[12,-27],[24,-11],[32,-23],[54,2]],t)
                     : sample([[0,5],[13,-24],[24,-11],[42,6],[56,12]],t);
    const lean=bone(390,878,-1.9*push,0,-7*push);
    const chin=bone(392,518,first ? 3.3-5.7*nod : -2.8+5.6*nod,0,3*nod);
    const elbow=bone(204,865,1.1-8.9*push,-4*push,lift);
    const wrist=bone(113,610,1.9-11.8*hand);
    const knuckle=bone(128,485,-1-23*point);
    const tip=bone(137,436,-6.2*beat(5));
    const stream=beat(7)-nod, curl=beat(9)-beat(5);
    const blink=first ? bell(t,41,2.45) : bell(t,11,2.8);
    function armChain(x,y) {
      const a=tip(x,y,S(457,420,y));
      const b=knuckle(a[0],a[1],S(495,464,y)*S(96,119,x));
      const d=wrist(b[0],b[1],S(645,575,y));
      return elbow(d[0],d[1]);
    }
    function skin(x,y) {
      const torso=lean(x,y,S(1020,759,y));
      if (x<330 && y>589) {
        const width= S(191,281,x);
        const w=(1-width)*S(951,735,y);
        if (w>0) {
          const [xx,yy]=armChain(x,y);
          return [torso[0]+w*(xx-torso[0]),torso[1]+w*(yy-torso[1])];
        }
      }
      if (y>=610) return torso;
      const strands=S(460,685,x)*S(216,425,y)*S(562,508,y);
      const eye=S(292,311,x)*S(364,339,x)*S(304,318,y)*S(350,333,y);
      const dx=(12*stream+7*curl)*strands;
      const dy=(20*stream+9*curl)*strands+(328-y)*.74*eye*blink;
      return chin(torso[0]+dx,torso[1]+dy,S(586,455,y));
    }
    mesh(body,skin,5);
    markRapLayer('头部、衣袖与身体');
    mesh(arm,armChain,5);
    markRapLayer('前臂、手腕与食指');
    const hook=skin(429,418);
    pendant(hook[0],hook[1],3+13*(beat(8)-beat(2)));
    markRapLayer('耳环');
    return;
  }

  // Palm, fingers and brow use the same head transform. The sleeve and elbow
  // follow through at different phases. Bones use local offsets, not time deltas.
  const laugh=first ?
    [[0,-.34],[9,.9],[16,.16],[24,1.03],[31,.23],[39,.82],[48,.09],[52,.18]] :
    [[0,.08],[7,.67],[14,-.03],[23,1.14],[31,.24],[39,.89],[47,.23],[54,.44]];
  const beat=d=>sample(laugh,t-d);
  const shoulder=beat(0), breath=beat(2), follow=beat(4), sleeve=beat(6);
  const toss=first ? sample([[0,0],[11,.74],[27,1],[45,.59],[52,.51]],t)
                   : sample([[0,.26],[14,.58],[25,1],[45,.7],[54,.3]],t);
  const torso=bone(381,882,1.55*shoulder+1.8*toss-1.5,1,-14*shoulder);
  const head=bone(424,491,3.8*breath+3.5*toss-3.2,0,-6*breath);
  const elbow=bone(220,368,4.3*follow+1.7*toss-2.2,-6*sleeve,5*(follow-breath));
  const wind=beat(8)-breath, swish=beat(10)-beat(6);
  function skin(x,y) {
    const topWeight=S(1003,649,y);
    const [tx,ty]=torso(x,y,topWeight);
    const jaw=S(569,407,y);
    const [hx,hy]=head(tx,ty,jaw);
    // Interpolate down the upper arm into the planted shoulder.
    const armWeight=S(319,199,x)*S(952,751,y);
    const bend=S(365,493,y)*armWeight;
    const [ax,ay]=elbow(hx,hy,bend);
    const hair=S(524,705,x)*S(106,339,y)*S(487,390,y);
    const mouth=bell(x,348,31)*bell(y,359,20);
    const lip=(y-359)*.53+(x-347)*.31;
    const shoulderLift=bell(x,537,120)*bell(y,571,142);
    return [ax+hair*(13*wind+3*swish),
      ay-9*armWeight*follow*S(360,551,y)+hair*(18*wind+7*swish)
        +lip*mouth*follow-10*shoulderLift*shoulder];
  }
  mesh(body,skin,5);
  // The hand is planted on the forehead. Keep the contact on the same skin
  // in the movie, and expose its silhouette separately in the editable export.
  if(window.rapStack){
    const hand=canvas(),hc=hand.getContext('2d');
    hc.setTransform(c.getTransform()); hc.beginPath();
    const contour=[[0,0],[0,726],[96,660],[133,678],[179,707],[215,723],
      [234,645],[255,588],[237,552],[242,528],[217,501],[237,423],[265,373],
      [268,346],[262,301],[273,273],[294,274],[302,292],[296,255],[276,253],
      [309,239],[334,241],[342,235],[343,225],[314,224],[330,218],[335,210],
      [309,204],[318,196],[315,190],[268,192],[236,197],[187,244],[90,190]];
    for(const [x,y] of contour)hc.lineTo(...skin(x,y));
    hc.closePath();hc.clip();hc.resetTransform();hc.drawImage(c.canvas,0,0);
    c.save();c.resetTransform();c.globalCompositeOperation='destination-out';c.drawImage(hand,0,0);c.restore();
    markRapLayer('头部和上身');
    window.rapStack.push({label:'扶额的手与袖口',layer:hand});
  }
  const hook=skin(486,331);
  pendant(hook[0],hook[1],-6+12*wind+3*swish);
  markRapLayer('耳环');
}
