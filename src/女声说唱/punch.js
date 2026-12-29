// Move the original ice burst to the instant the knuckles make contact.
function rapHit(front,f) {
  const first=f<272, age=(f-(first?231:278))/60;
  if(age<0||age>.85)return;
  const x=first?903:921,y=first?467:565;
  const c=rapHit.ctx??=canvas().getContext('2d');
  c.clearRect(0,0,W,H);
  c.save();
  burst(c,x,y,age,first?62:91,1,53,first?.54:.66);
  // Feather only the particle layer near the end of the lyric.
  const fade=c.createLinearGradient(816,0,904,0);
  fade.addColorStop(0,'transparent');fade.addColorStop(1,'white');
  c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,0,W,H);
  if(age<.14){
    const strength=Math.exp(-age*25);
    c.globalCompositeOperation='lighter';
    haze(c,x,y,86,'#8efaff',.46*strength);
    c.globalAlpha=.96*strength;
    star(c,x,y,first?38:51,'#e1ffff',-.32);
  }
  c.restore();
  front.drawImage(c.canvas,0,0);
}
// F11. Projected shoulder, elbow, wrist, roll and perspective scale in 627px drawing space.
// All poses are absolute frame samples. No accumulated time, even across the 271/272 cut.
const drawPunch = (() => {
  const outline='#333542', line='#474959', blue='#747d8d', dark='#555d71', ivory='#ecdfd5';
  const mix=(a,b,t)=>a+(b-a)*t, gauss=(x,w)=>Math.exp(-((x/w)**2));
  // Monotone cubic interpolation keeps the wrist within the envelope of the drawn poses.
  function spline(t,keys){
    let i=0;
    while(i<keys.length-2 && t>keys[i+1][0])i++;
    const p=keys[i],q=keys[i+1],len=q[0]-p[0],u=clamp((t-p[0])/len);
    return p.slice(1).map((v,j)=>{
      const slope=k=>k<0||k+1===keys.length?0:(keys[k+1][j+1]-keys[k][j+1])/(keys[k+1][0]-keys[k][0]);
      const tangent=(a,b)=>a*b<=0?0:2*a*b/(a+b);
      const d=slope(i);
      return mix(v,q[j+1],u*u*(3-2*u))+len*u*(1-u)*((1-u)*tangent(slope(i-1),d)-u*tangent(d,slope(i+1)));
    });
  }
  const jab=[
    // frame, sx,sy, ex,ey, wx,wy, rotation from guard, size
    [222,254,399,115,505,141,345, .00,1],
    [225,249,390,128,481,153,333,-.17,1.02],
    [228,238,384,148,406,125,306,-1.02,1.09],
    [231,230,369,174,335,125,273,-1.96,1.17],
    [233,227,370,173,337,125,274,-1.97,1.17],
    [238,231,378,143,393,112,307,-1.36,1.09],
    [248,247,389,121,478,142,344,-.12,1.01],
    [254,256,399,110,501,145,359, .02,1],
    [266,252,399,121,490,152,350,-.04,1],
    [272,250,394,133,482,146,361,-.18,.98],
    [279,259,377,144,458,145,367,-.21,.94],
    [287,251,384,137,465,149,361,-.23,.96],
    [304,251,395,109,496,134,355,-.08,1],
    [319,259,398,115,507,139,348,.04,1],
    [331,260,400,116,512,143,359,.00,1]
  ];
  const cross=[
    [222,429,352,477,541,319,427, .00,1],
    [226,434,349,480,527,334,418, .06,1],
    [232,434,347,468,510,317,391, .10,1],
    [241,430,350,469,515,315,401, .07,1],
    [253,426,361,462,545,320,433, .00,1],
    [262,433,356,475,527,325,411, .10,1],
    [268,446,346,489,508,333,400, .04,1.02],
    [272,404,357,425,474,284,389,-.16,1.06],
    [276,360,361,310,402,201,336,-.43,1.18],
    [279,346,359,256,361,163,311,-.58,1.26],
    [281,346,359,255,360,163,311,-.59,1.26],
    [285,354,358,284,393,180,340,-.56,1.22],
    [296,405,350,420,483,274,389,-.18,1.04],
    [306,440,361,486,554,331,439, .07,1],
    [318,427,350,467,524,314,410, .05,1],
    [331,429,355,477,541,322,425, .0,1]
  ];
  let head;
  function paint(c,d,fill,stroke=outline,w=1.04){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  function trace(c,d,w=.82,col=line){paint(c,d,null,col,w)}
  function headLayer(im){
    // Restore the bangs, temple, and loose lock hidden by the leading knuckles.
    const sheet=canvas(627,627), c=sheet.getContext('2d');
    c.lineJoin='round';
    paint(c,'M163 230 Q162 262 178 283 Q177 271 180 266 Q186 302 207 323 Q201 313 203 304 Q213 326 229 334 L227 312 Q231 325 246 331 L259 300 L233 237 Z','#e9dbcf',line,.92);
    paint(c,'M173 250 Q181 289 207 322 Q196 310 194 282 Q207 311 230 329 L235 294 L217 252Z','#d7cfc9',null);
    trace(c,'M182 253 Q186 288 200 302 M195 260 Q193 295 221 317 M213 287 Q214 307 227 320',.56,'#77737b');
    paint(c,'M363 219 Q427 214 441 246 Q446 268 430 283 Q437 271 431 265 Q427 286 411 293 L414 284 Q399 304 375 313 L357 304 L346 244Z','#ebddd1',line,.8);
    c.save();
    c.clip(new Path2D('M0 0H627V251L462 251L442 258L432 266Q416 258 393 260L380 266L372 278L361 282L351 284L327 310L307 315L290 320Q276 328 270 321L252 316L246 301L237 298L226 289L222 284L219 264L211 257L174 257L166 255L148 263L134 280H0Z'));
    c.drawImage(im,0,0); c.restore();
    // Close the occluded cheek contour and the shadow at the jaw.
    paint(c,'M219 255 Q226 276 230 287 Q237 299 259 311 L248 316 Q230 304 220 291 L215 258Z','#eee1d6',null);
    trace(c,'M216 251 Q222 263 227 278 Q230 294 246 302 L269 318',1.12,outline);
    trace(c,'M393 249 Q397 276 376 292 M402 245 Q417 268 391 296 M422 244 Q428 264 415 280 M437 249 Q442 264 431 279',.65,'#877b78');
    paint(c,'M354 269 L372 269 L372 283 L353 286Z','#ebddd1',null);
    trace(c,'M351 259 L372 259 L372 282 L351 282Z',2.45,'#33394a');
    trace(c,'M351 260 L371 260 L371 281',.7,'#858a95');
    return sheet;
  }
  function torso(c,dx,dy,twist){
    c.save();c.translate(dx,dy);
    c.translate(325,355);c.transform(1,0,twist,1,0,0);c.translate(-325,-355);
    // Jacket back and rolled lapels, underneath both independently animated fists.
    paint(c,'M214 379 Q224 331 266 313 L323 304 L382 269 Q416 251 456 304 C506 360 546 441 540 501 L566 647 L216 647 Q235 558 225 473 L197 445Z',blue);
    paint(c,'M248 369 L269 337 L305 315 L316 296 L362 268 L381 286 L353 425 L337 482 L293 420Z','#e9dbd1',line);
    paint(c,'M272 317 L347 258 L326 315 L314 332 L305 325 L306 314 L275 351Z','#5b6378',null);
    paint(c,'M303 326 L330 349 L366 294 L350 441 L326 451Z','#e4d9d1',line,.7);
    trace(c,'M324 361 L344 381 L357 356 M337 397 L349 421',.7,'#a89e9b');
    paint(c,'M266 309 L248 386 L273 389 L251 406 Q276 451 300 544 L325 427 L328 351 L310 343 L308 330 L313 312 L291 314Z','#626b7f',line,.93);
    paint(c,'M324 434 L360 320 L380 268 Q402 256 423 280 L417 391 L396 381 Q375 479 311 544Z','#71798b',line);
    trace(c,'M387 289 Q354 327 375 390 M350 389 L318 462 L305 567 M241 438 Q265 467 262 545 L252 597 M303 503 L281 616 M421 436 L497 533',.94);
    paint(c,'M263 497 L271 455 L265 549 L257 573Z M355 432 L384 403 L321 492Z','#626b80',null);
    c.restore();
  }
  function upper(c,b,near){
    const [sx,sy,ex,ey]=b;
    const d=Math.hypot(ex-sx,ey-sy);
    c.save(); c.translate(sx,sy);c.rotate(Math.atan2(ey-sy,ex-sx));
    const r=near?74:62;
    // Cap, gusset, draw folds and a loose elbow. Local X runs from shoulder to elbow.
    c.beginPath(); c.moveTo(-24,-r+4);
    c.bezierCurveTo(-94,-r+10,-94,r-7,-43,r);
    c.quadraticCurveTo(d*.30,r+7,d*.71,62);
    c.lineTo(d-9,67);c.quadraticCurveTo(d+56,69,d+51,15);
    c.lineTo(d+60,-35);c.quadraticCurveTo(d+53,-58,d+18,-65);
    c.lineTo(d-6,-70);c.bezierCurveTo(d*.63,-65,d*.25,-r-1,-24,-r+4);
    c.fillStyle=near?blue:'#697388';c.fill();c.strokeStyle=outline;c.lineWidth=1.13;c.stroke();
    c.save();c.clip();
    c.scale(d/180,r/74);
    paint(c,'M1 68 Q109 33 152 14 L104 43 L176 37 L225 61 L206 95 L-11 84Z',near?'#697185':'#636c80',null);
    trace(c,'M-44 -52 Q-16 -18 4 49 M-65 -14 Q-29 55 -4 70 M129 -66 Q154 -19 177 5 L109 -17 L174 12 M63 61 L121 37 M-20 -66 Q41 -79 123 -54',.78);
    trace(c,'M-48 -53 Q-19 -28 -2 14 M3 -57 L76 -56 M101 51 L140 22',.57,'#575e70');
    c.restore(); c.restore();
  }

  function fist(c,b,near){
    const [,,ex,ey,wx,wy,roll,size]=b;
    const d=Math.hypot(ex-wx,ey-wy);
    const theta=Math.atan2(ey-wy,ex-wx);
    const offset=Math.min(d*.53, (near?40:44)+Math.abs(roll)*(near?45:8));
    const len=d-offset;
    c.save();c.translate(wx,wy);c.rotate(theta);c.translate(offset,0);
    // Front sleeve with two articulated cuff ellipses. Ends overlap the upper sleeve at E.
    c.beginPath();c.moveTo(-6,-53);
    c.quadraticCurveTo(len*.37,-69,len*.66,-65);c.lineTo(len+7,-72);
    c.quadraticCurveTo(len+22,-76,len+53,-42);c.lineTo(len+63,25);
    c.quadraticCurveTo(len+67,49,len+36,58);c.lineTo(len+10,66);
    c.quadraticCurveTo(len*.44,63,-7,53);c.quadraticCurveTo(-18,15,-6,-53);
    c.fillStyle=blue;c.fill();c.strokeStyle=outline;c.lineWidth=1.08;c.stroke();
    c.save();c.scale(len/115,1);
    trace(c,'M49 -62 Q96 -16 121 29 M56 -61 L97 -31 M52 60 L90 42 M117 58 L146 7',.9);
    paint(c,'M85 -63 Q109 -26 124 12 Q120 -23 85 -63 M56 59 L127 40 L94 62Z','#646d81',null);
    trace(c,'M24 40 Q50 22 69 -40 M113 37 L134 29',.56,'#525769');
    c.restore();
    paint(c,'M-8 -54 Q-30 -40 -21 -7 Q-17 35 -7 53 Q25 52 26 -8 Q25 -44 -8 -54Z',dark);
    paint(c,'M-15 -42 L-28 -40 Q-39 -5 -22 38 L-7 42 L11 21 L12 -24Z',ivory,line,.87);
    paint(c,'M-25 -40 Q-40 7 -21 38 Q-4 37 -8 -8 Q-9 -33 -25 -40Z','#535971',line,.78);
    c.restore();
    const ox=near?320:133,oy=near?427:350;
    c.save();c.translate(wx,wy);c.rotate(roll);c.scale(size,size);c.translate(-ox,-oy);
    const handAngle=theta-roll, cs=cos(handAngle), sn=sin(handAngle);
    const cp=(t,r)=>[ox+cs*t/size-sn*r/size,oy+sn*t/size+cs*r/size];
    const a=offset-10, thick=near?19:17;
    const start=cp(a,thick), end=cp(a,-thick);
    // The outline continues across the wrist. The bases of both hands have separate thumb topology.
    const skin=near?
      'C292 436 277 438 268 410 L266 407 Q260 411 256 408 L245 397 Q243 394 246 390 Q237 384 242 377 Q234 370 245 362 L245 353 Q244 347 250 345 L279 333 Q285 331 290 337 Q298 345 302 359 L318 399 Q325 407 334 413':
      'Q127 327 135 310 L146 289 Q152 279 158 274 Q163 264 172 264 Q174 258 180 260 L210 260 Q216 260 216 267 L218 284 L214 291 Q220 289 223 297 Q224 304 217 310 L187 334 Q174 342 157 346 Q152 348 151 356';
    const l=near?[303,441]:[114,344];
    const begin=cp(a*.43,thick-1),finish=cp(a*.48,-thick+1);
    const skinPath='M'+start+' Q'+begin+' '+l+' '+skin+' Q'+finish+' '+end+' Q'+cp(a+7,0)+' '+start+'Z';
    paint(c,skinPath,near?'#ecdfd4':'#efe2d7',outline,1.05/Math.sqrt(size));
    c.save();c.clip(new Path2D(skinPath));
    if(near){
      paint(c,'M242 387 L267 374 L249 393 L263 404 L268 401 Q276 422 299 436 L336 452 L273 455Z','#dbd0ca',null);
      trace(c,'M245 363 Q259 354 276 345 M242 377 Q257 367 270 356 M245 391 Q254 384 265 373 M255 398 L262 397 L264 390 M262 397 Q266 394 268 408 M291 349 Q298 361 302 378',.9);
      trace(c,'M285 341 L294 355 M273 402 Q280 415 291 420 M257 352 L269 347 M259 392 L260 396',.61,'#8d7976');
      paint(c,'M246 385 Q255 377 257 377 L245 388Z M246 371 L267 356 L244 373Z','#fff3e4',null);
    }else{
      paint(c,'M137 339 Q160 341 162 312 L180 324 L205 305 L223 294 L226 311 L162 357 L144 377Z','#dacdc4',null);
      trace(c,'M170 264 Q184 268 205 280 Q215 285 208 297 Q204 305 198 307 M171 278 L196 295 Q205 301 194 313 L185 320 M161 289 L186 309 Q191 312 184 321 L178 327 Q164 329 161 318 M159 309 L170 316 L166 317 L161 319 Q162 335 145 344 M214 291 L205 297 M205 302 Q206 311 215 303 M201 306 L185 320 L180 321',.95);
      trace(c,'M191 272 L201 276 M202 271 L200 276 M156 319 L164 316 L173 316 M139 350 Q151 343 159 341',.6,'#826e68');
      paint(c,'M150 289 L158 278 L171 271 L157 284Z M171 266 L176 263 L203 264Z','#fff1e2',null);
    }
    c.restore(); c.restore();
    c.save();
    c.translate(wx,wy);c.rotate(theta);c.translate(offset,0);
    paint(c,'M-21 -38 Q-1 -1 -20 37 L-7 42 Q15 20 12 -24 L-15 -42Z',ivory,null);
    trace(c,'M-21 -38 Q-1 -1 -20 37 M-7 42 Q15 20 12 -24',.95);
    c.restore();
  }
  return function drawPunch(c,im,f,mesh){
    if(!head) head=headLayer(im);
    const lead=spline(f,jab), rear=spline(f,cross);
    const [dx,dy,ang,twist]=spline(f,[
      [222,2,0,0,0],[225,14,6,.026,-.04],[231,-12,-8,-.061,.05],
      [234,-14,-6,-.044,.05],[246,1,1,.01,0],[256,3,8,.028,-.03],
      [266,20,3,.07,-.04],[272,0,-4,.004,.01],[279,-29,-6,-.093,.12],
      [283,-32,-4,-.079,.09],[295,-10,3,-.015,.04],[307,10,11,.064,-.04],
      [321,0,-1,-.005,0],[331,3,5,.01,0]]);
    c.lineJoin='round';c.lineCap='round';
    upper(c,lead,false);
    markRapLayer('前手上臂');
    torso(c,dx,dy,twist);
    markRapLayer('颈部与外套');
    c.save();c.translate(320+dx,327+dy);c.rotate(ang);c.translate(-320,-327);
    const flick=14*gauss(f-233,4)+20*gauss(f-281,5)-8*gauss(f-297,6)+2*sin(f*.24);
    mesh(head,(x,y)=>{
      const hair=smooth((x-382)/119)+smooth((164-y)/116)*.42;
      return [x+hair*flick, y-hair*(flick*.47+3*cos(x*.031+f*.26))];
    },5);
    c.restore();
    markRapLayer('头部与发梢');
    fist(c,lead,false);
    markRapLayer('前手拳头、前臂与袖口');
    upper(c,rear,true);
    markRapLayer('后手肩与上臂');
    fist(c,rear,true);
    markRapLayer('后手拳头、前臂与袖口');
  };
})();
