// Sparse pencil guides for objects whose counts or contours matter to the song.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
fs.mkdirSync('构图',{recursive:true});
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,chromiumSandbox:true,args:['--disable-gpu']});
try{
 const page=await browser.newPage();
 for(const id of process.argv.slice(2)){
   if(!/^S\d\d$/.test(id))throw Error(id);
   const b64=await page.evaluate(id=>{
    const c=document.createElement('canvas');c.width=1280;c.height=720;
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1280,720);
    g.lineCap=g.lineJoin='round';g.strokeStyle='#212121';
    const draw=(d,w=2,fill=true)=>{const p=new Path2D(d);g.lineWidth=w;if(fill)g.fill(p);g.stroke(p)};
    const line=(d,w=1.6)=>draw(d,w,false);
    const rect=(x,y,a,b,w=2)=>draw('M'+x+' '+y+'h'+a+'v'+b+'h-'+a+'Z',w);
    const oval=(x,y,a,b,w=2)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill();g.lineWidth=w;g.stroke()};
    function at(x,y,r,s,f){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);f();g.restore()}
    const paper=()=>{draw('M-46 -52Q-26 -60 11 -52L45 -42Q28 5 50 58L-21 44Q-48 20 -46 -52Z',2.3);line('M-21 44L-16 28L-36 26')};
    const city=()=>{for(let i=0;i<25;i++){const h=30+((i*167)%97);rect(i*54-14,703-h,54,h+17,1.4);if(i%4===0)line('M'+(i*54+16)+' '+(703-h)+'v-45m-10 9h20',1.25)}};
    if(id==='S01'){
     at(613,414,-.41,1,()=>{
      draw('M-800 -59H-174L0 0L-174 59H-800Z',3);
      line('M-174 -59Q-195 -39 -174 -24Q-202 4 -174 25Q-190 42 -174 59M-174 -24H-800M-174 25H-800M-48 -16L-44 15',2.3);
      line('M-795 -18H-248M-179 30H-724',1.2);
     });
     line('M614 415Q768 398 812 421T1121 411L1300 407',2.5);
     rect(633,376,28,28,3);
    }else if(id==='S04'){
     for(let i=0;i<3;i++)at(610,190+i*155,-.12,1,()=>{
      draw('M-660 -27H295L378 20H-660Z',2.8);
      draw('M295 -27L343 -54H694V-6H347Z',2.6);
      line('M295 -27L379 20L418 -6M-660 12L-311 12',1.45);
     });
    }else if(id==='S05'){
     for(let i=0;i<23;i++){
      const a=i*2.399,r=.57+(i%6)*.111;
      at(640+640*r*Math.cos(a),360+365*r*Math.sin(a),a+.3,(.28+(i%6)*.26),paper);
     }
     for(let i=0;i<13;i++){const a=i*.483;line('M'+(640+460*Math.cos(a))+' '+(360+252*Math.sin(a))+'l'+(290*Math.cos(a-.21))+' '+(157*Math.sin(a-.21)),1.4)}
    }else if(id==='S16'){
     city();oval(872,295,228,228,2.4);
     at(921,284,.18,1,()=>{
      for(let k=-170;k<=170;k+=20)for(let i=0;i<4;i++){rect(k,-223,6,47,1.5);g.rotate(Math.PI/2)}
      rect(-186,-186,372,372,3.2);rect(-164,-164,328,328,2);rect(-92,-92,184,184,2);oval(-141,-142,9,9)
     });
    }else if(id==='S07'){
     draw('M525 628L798 451L1310 473L1120 672Z',2.5);
     draw('M851 532Q689 497 757 339Q776 372 815 396C761 306 902 254 859 124C1018 246 906 364 978 391Q1023 349 1019 298Q1131 521 935 550Z',3);
     draw('M861 541Q793 492 851 418L869 466Q927 419 903 347Q1035 474 927 544Z');
     draw('M984 242Q918 218 962 160Q998 204 984 242Z',1.6);
     line('M818 548L629 585M1138 540L1169 512L1301 521',1.4);
    }else if(id==='S18'){
     for(let i=0;i<2;i++)at(i?1280:0,0,0,1,()=>{
       if(i)g.scale(-1,1);
       draw('M-5 -5H490L451 122L427 116L391 207L365 200L317 282L324 308L267 348L219 407L125 452L124 478Q271 574 298 726H-5Z',3);
       line('M105 -5Q145 263 67 450M197 -5Q209 273 85 456M307 -10Q264 330 102 456M403 -12Q369 279 95 467M34 500L26 717M84 491Q101 598 89 729M113 489Q197 609 180 722',2.2);
       draw('M-5 421L118 456L123 481L-4 467Z');
     });
     draw('M480 -5L439 139L480 104L437 255L502 182L540 93L514 102L560 -6Z');
     draw('M849 147L799 237L799 182L775 158L795 154L779 72Z');
    }else if(id==='S21'){
     const fish=()=>{
       draw('M-47 0L-75 -29L-61 5L-72 26L-46 9L-7 29L58 0L-7 -23Z',2);
       line('M-47 0L-5 5L58 0M-5 5L-7 29M-7 -23L22 1M-47 9L-5 5L-7 -23',1.5)
     };
     for(let k=0;k<34;k++){
       let a=2.36-k*.087,dx=(k%3)*69;
       at(609+(450+dx)*Math.cos(a),401+(253+dx*.67)*Math.sin(a),a-1.51,1.42-k*.032,fish);
     }
     at(64,411,-.35,2.6,fish);at(334,567,-.7,2.1,fish);at(1084,124,-1.2,1.3,fish)
    }else if(id==='S30'){
     // A torn map seen from above, with streets abruptly ending at the edge.
     draw('M140 425L720 213L1061 343L965 359L989 385L854 422L892 455L775 473L825 518L640 538L565 585L155 461Z',3);
     draw('M140 425L720 213L1061 343L937 335L962 368L795 390L864 425L734 450L785 489L630 502L565 553Z',2.8);
     line('M563 554L565 585M629 504L640 538M735 450L775 473M867 428L892 455M965 371L989 385M215 394L609 523M404 332L790 467M605 252L899 360M265 458L830 259M449 515L993 317',1.6);
     for(let j=4;j>=0;j--)for(let i=0;i<6;i++){
       const x=289+64*i+49*j,y=406+19*i-20*j,h=35+(i*47+j*19)%109;
       if(x>855||x<376||(i===4&&j<2))continue;
       draw('M'+x+' '+y+'v-'+h+'l24 -9 31 9v'+h+'l-24 9Z',1.8);
       line('M'+x+' '+(y-h)+'l31 9 24 -9m-24 9v'+h,1.4);
     }
     for(const [x,y,s] of [[896,576,1],[1014,436,.54],[825,653,.5],[1088,564,.62],[742,554,.36],[925,471,.4]]){
      at(x,y,x*.03,s,()=>{draw('M-55 10L-15 -35L60 0L-3 44Z',2.8);line('M-55 10L-10 0L60 0M-10 0L-3 44',2.3)});
     }
     line('M962 232l14 -101M1015 234l60 -85M1080 271l78 -29',3.5);
    }else if(id==='S34'){
     draw('M-4 672C254 603 185 260 497 146C656 86 922 114 941 311C856 262 845 290 809 337Q801 269 689 303C562 360 684 721 1289 568V725H-4Z',3);
     draw('M-3 543Q182 553 219 326Q263 361 299 286C260 209 489 130 453 44Q535 72 503 151Q545 156 599 39Q658 75 623 129C788 -20 969 96 923 192C983 187 985 247 1020 323L940 269L936 309Q813 220 812 327Q823 262 704 279Q628 252 581 345Q589 285 523 292Q423 320 387 465L374 390Q255 558 -3 593Z',2.7);
     line('M-12 706Q331 654 431 451T619 315M91 737Q400 661 468 513T596 351M1278 662Q673 773 625 438',2);
     draw('M1089 -12L862 217L998 211L777 510L1129 161L1012 170L1216 -5Z',2.4);
    }else if(id==='S12'){
     line('M-20 666C146 474 453 378 663 300Q887 228 1062 174Q1202 122 1305 77',2);
     draw('M951 122L962 189L988 172L968 198L1027 207L968 213L984 241L961 219L951 287L943 221L915 244L932 213L868 207L936 199L917 176L943 190Z',2.3);
     for(let i=0;i<31;i++)oval((i*197)%1280,(i*179)%670,1+i%3,1+i%3,1.15);
    }else if(id==='S45'){
     for(let i=0;i<8;i++){
       if(i===3)continue;
       rect(67+154*i,278,68,68,3.25);
       rect(71+154*i,282,60,60,1.5);
     }
     at(566,455,.41,1,()=>{rect(-34,-34,68,68,2.75);line('M-34 -34L34 34L-34 29Z',1.25)});
    }else throw Error('Unknown guide '+id);
    return c.toDataURL().split(',')[1];
   },id);
   fs.writeFileSync('构图/'+id+'.png',Buffer.from(b64,'base64'));
 }
}finally{await browser.close()}
