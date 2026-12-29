'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const shots = JSON.parse(read('demo/shots.js').replace(/^const shots = /,'').trim().replace(/;$/,''));
const cs = time => {
  const [min, sec] = time.split(':').map(Number);
  return 6000*min + Math.round(sec*100);
};
assert.equal(shots.length,186);
for (const [i,s] of shots.entries()) {
  assert.equal(s.n,i+1);
  assert.equal(cs(s.start), i ? cs(shots[i-1].end) : 0);
  assert.ok(cs(s.end)>cs(s.start));
}
assert.equal(cs(shots.at(-1).end)*60/100,16296);
const seven = JSON.parse(read('src/Niagara_Seven/out/clips.js').trim().replace(/^window.clips=/,'').replace(/;$/,''));
const cuts = [...seven,{id:'06',lo:127,hi:128,first:10733,end:10953}].sort((a,b)=>a.first-b.first);
const ceilFrame = time => Math.ceil(cs(time)*3/5);
for (const [i,s] of cuts.entries()){
  assert.equal(+s.id,i+1);
  assert.equal(s.first,ceilFrame(shots[s.lo-1].start));
  assert.equal(s.end,ceilFrame(shots[s.hi-1].end));
  if(i) assert.ok(cuts[i-1].end<=s.first);
}
assert.equal(cuts.reduce((n,s)=>n+s.end-s.first,0),2360);
for (const shot of ['080','183']) for(let i=1;i<=9;i++) {
  const plate=fs.readFileSync(path.join(root,'demo/layers',shot,i+'.webp'));
  assert.equal(plate.toString('ascii',8,12),'WEBP');
}
console.log('OK · 186 shots · 16,296 frames · 8 inserts · 2,360 frames · 18 plates');
const {points} = require('../src/Niagara_V2/out/采样.json');
assert.equal(points.length,156);
const area = require('../src/Niagara_V2/motion-test.cjs');
assert.equal(Math.min(...area.map(a=>a.oldApex)),172);
assert.equal(Math.min(...area.filter(a=>a.newApex!==null).map(a=>a.newApex)),194);
assert.equal(area.filter(a=>a.newApex===null).length,2);
console.log('OK · 156 seeds · 9 tracked sparks');
