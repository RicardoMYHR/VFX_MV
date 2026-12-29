'use strict';
const $ = id => document.getElementById(id);
const names = ['原场景','远景线网','接线与拖尾','节点或粒子','聚光','人物','歌词','前景'];
const clips = {
  '080': [127,'03:00.217','输出接线停在 (1009, 519)，给下一镜留下起点。'],
  '183': [128,'03:01.933','从同一点发射。观察手指附近的火星如何收短。']
};
const slots = [[23,26],[34,35],[66,66],[92,93],[96,99],[127,128],[169,173],[174,176]];
const plates = names.map((name,i) => {
  const img = new Image();
  img.alt = name;
  $('plates').append(img);
  const row = document.createElement('div');
  row.className = 'row';
  row.innerHTML = '<label><input type="checkbox" checked>'+ (i+1)+'　'+name+'</label><button>单看</button>';
  const box = row.querySelector('input'), solo = row.querySelector('button');
  solo.setAttribute('aria-label','单独显示'+name);
  box.onchange = () => { isolated = -1; update(true) };
  solo.onclick = () => { isolated = isolated===i ? -1 : i; update(true) };
  $('layers').prepend(row);
  return {img,box,solo};
});
let isolated = -1;
function update(edit=false){
  plates.forEach(({img,box,solo},i)=>{
    img.hidden = isolated<0 ? !box.checked : isolated!==i;
    solo.textContent = i===isolated ? '还原' : '单看';
    solo.setAttribute('aria-pressed',i===isolated);
  });
  if(edit && +$('mix').value>75) $('mix').value=0;
  compare();
}
function compare(){
  const x=100-$('mix').value;
  $('final').style.clipPath='inset(0 0 0 '+x+'%)';
  $('line').style.left=x+'%';
  $('line').hidden=x===0 || x===100;
  document.querySelector('.label').hidden=x<10;
  document.querySelector('.right').hidden=x>90;
}
$('mix').oninput=compare;
$('full').onclick=()=>{ $('mix').value=100;compare() };
$('raw').onclick=()=>{ $('mix').value=0;compare() };
$('reset').onclick=()=>{ isolated=-1;plates.forEach(p=>p.box.checked=true);$('mix').value=26;update() };
const ticks=shots.map(s=>{
  const tick=document.createElement('i');
  if(slots.some(([a,b])=>s.n>=a && s.n<=b))tick.className='fx';
  $('track').append(tick);
  return tick;
});
function browse(n){
  const s=shots[n-1];
  $('position').textContent=String(n).padStart(3,'0')+' / '+shots.length;
  $('detail').textContent=[s.start+' – '+s.end, s.scene+' '+s.title, s.cast].filter(Boolean).join('　');
  $('shot').value=n;
  $('prev').disabled=n===1;
  $('next').disabled=n===shots.length;
  ticks.forEach((t,i)=>t.classList.toggle('active',i===n-1));
}
function select(id){
  const [n,time,desc]=clips[id];
  const src='layers/'+id+'/';
  plates.forEach(({img},i)=>img.src=src+(i+1)+'.webp');
  $('final').src=src+'9.webp';
  $('stamp').textContent=time+' · F'+id;
  $('desc').textContent=desc;
  document.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id));
  browse(n);
  update();
}
function move(n){
  if(n===127 || n===128)select(n===127?'080':'183');
  else browse(n);
}
$('shot').oninput=e=>move(+e.target.value);
$('prev').onclick=()=>move(+$('shot').value-1);
$('next').onclick=()=>move(+$('shot').value+1);
document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>select(b.dataset.id));
select('183');
