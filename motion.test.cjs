const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync('motion.js','utf8');
const m=Function(source+';return sfMotion')();
assert.equal(m.entry(4,0,2,0,1),1.5);
assert.equal(m.entry(4,0,-2,0,1),Infinity);
assert.equal(m.entry(4,2,2,0,1),Infinity);
assert.equal(m.entry(1,1,0,0,1),Infinity);
let v={x:0,z:0};
m.approach(v,3,4,1);
assert(Math.abs(Math.hypot(v.x,v.z)-1)<1e-6);
m.approach(v,3,4,10);
assert.deepEqual(v,{x:3,z:4});
for(let fps of [30,60,120]){
 let x=.1,rate=0,phase=0;
 for(let i=0;i<3*fps;i++){
   rate=m.spring(rate,x,104,14,1/fps);
   x+=rate/fps;
   phase=m.cycle(phase,1/fps,3);
   assert(phase>=0 && phase<2*Math.PI);
 }
 assert(Math.abs(x)<1e-6 && Math.abs(rate)<1e-5);
 assert(Math.abs(Math.sin(phase)-Math.sin(9*3.55))<1e-8);
}
console.log('Motion checks passed');
