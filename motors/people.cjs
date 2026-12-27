const fs=require('node:fs'),assert=require('node:assert/strict'),hash=require('node:crypto').createHash;
const src=fs.readFileSync(process.argv[2],'utf8')
const start=src.indexOf('function morph(rest, starts'),end=src.indexOf('const T=VFX,material=',start)
assert(start>0&&end>start)
const person=Function(src.slice(start,end)+';return person')(),seen=new Set()
for(let i=1;i<=12000;i++){
 const p=person(i);
 assert(p.bones.length===16&&p.positions.every(Number.isFinite)&&p.normal.every(Number.isFinite)&&p.ix.every(j=>j<p.positions.length/3))
 seen.add(hash('sha256').update(p.positions).digest('hex'))
}
assert.equal(seen.size,12000);console.log('PASS',seen.size,'distinct rigs/mesh combinations')
