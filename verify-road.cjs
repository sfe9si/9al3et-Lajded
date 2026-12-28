// Smoke-test the real embedded geometry, material bindings and texture decoding.
// Node with @napi-rs/canvas; WebGL is not required.
const fs=require('fs'),assert=require('assert'),{Image,createCanvas}=require('@napi-rs/canvas'),zlib=require('zlib')
const html=fs.readFileSync('docs/index.html','utf8')
const s=zlib.gunzipSync(Buffer.concat(html.match(/medina-\w+.bin/g).map(name=>fs.readFileSync('docs/'+name)))).toString()
const a=s.indexOf('const scultaWorks='),b=s.indexOf(' // Existing traffic colliders',a)
const document={createElement:()=>createCanvas(128,128)},GI='srgb',VFX={RepeatWrapping:1000}
class ki{constructor(x){this.image=x}}
class It{constructor(x){Object.assign(this,x);this.normalScale={setScalar(k){this.value=k}}}}
const aI=It,_I=new It({})
class qI{constructor(v,d){this.array=v;this.count=v.length/d;this.d=d;assert(v.every(Number.isFinite))}
getX(i){return this.array[i*this.d]}getY(i){return this.array[i*this.d+1]}getZ(i){return this.array[i*this.d+2]}}
class iI{constructor(){this.attributes={}}setAttribute(k,x){this.attributes[k]=x}
computeVertexNormals(){}normalizeNormals(){}computeBoundingBox(){this.boundingBox={min:{x:0,z:0},max:{x:0,z:0}}}translate(){}computeBoundingSphere(){}}
const api=eval(s.slice(a,b)+'return {parts,vehicleMaterial,mats,paint}})();scultaWorks')
const checks=[]
for(let type=0;type<3;type++)for(let id=0;id<(type===0?25:12);id++){
 const key=type+'-'+id;let materials=[]
 for(let [mesh,slot] of api.parts(key)){
  if(type<2){
   assert(mesh.attributes.normal.count===mesh.attributes.position.count);
   assert(api.parts(key)===api.parts(key));
  }
  const mat=api.vehicleMaterial(key,slot,type===2?id+10:_I,{})
  assert(mat&&mesh.attributes.uv.count===mesh.attributes.position.count)
  if(['white','paint','rim','ink','blue'].includes(slot))materials.push(mat)
 }
 if(type<2){
 const bins=new Set(api.parts(key).map(r=>r[2]).filter(n=>n>=0));
 assert.deepStrictEqual([...bins].sort(),type===1?[1,3]:[0,1,2,3]);
 }
 assert(materials.length>0);checks.push({key,materials})
}
let attempts=0
const timer=setInterval(()=>{
 const pending=checks.filter(c=>c.materials.some(m=>!m.map))
 if(pending.length&&attempts++<40)return
 clearInterval(timer);assert.deepStrictEqual(pending,[])
 const maps=new Set()
 for(const c of checks)for(const m of c.materials)for(const x of [m.map,m.roughnessMap,m.normalMap]){
  assert(x.name.includes('/Photo/')&&x.image.width===512&&x.image.height===512)
  maps.add(x)
 }
 assert(maps.size===6);assert(checks.length===49)
 console.log('49 models, 6 shared photo maps, all slots and UV counts checked')
},100)
