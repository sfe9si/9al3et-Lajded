// node bake_fleet.cjs: prepare local game meshes for embed_fleet.py
const fs=require('fs'),assert=require('assert'),zlib=require('zlib');
const html=fs.readFileSync('docs/index.html','utf8')
const src=zlib.gunzipSync(Buffer.concat(html.match(/medina-\w+.bin/g).map(name=>fs.readFileSync('docs/'+name)))).toString()
const start=src.indexOf('const library=',src.indexOf('const scultaWorks'))+14
const lib=JSON.parse(src.slice(start,src.indexOf(', cache=new Map()',start)))
const apply=Function(fs.readFileSync('coachwork.js','utf8')+fs.readFileSync('curves.js','utf8')+fs.readFileSync('bike-wheels.js','utf8')+';return (c,i,b)=>{if(!b)insetLights(c,i);roundFleet(c,i,b);if(b)bikeWheels(c,i)}')()
const packed={}
for(let family=0;family<2;family++)for(let i=0;i<(family?12:25);i++)if(i!==20){
 const key=family+'-'+i,c=lib[key],model={};apply(c,i,family)
 for(const [name,[v,t,a]] of Object.entries(c)){
  assert(v.length===a.length&&v.every(x=>Number.isFinite(x)&&Math.abs(x)<32767)&&a.every(Number.isFinite)&&t.every(x=>x>=0&&x*3<v.length&&x<65536))
  if(name.startsWith('wheel'))for(let j=0;j<t.length;j+=3)for(let ax of (family?[2]:[0,2]))assert(t.slice(j,j+3).every(x=>v[3*x+ax]*v[3*t[j]+ax]>0))
  // Group high and low bytes so neighbouring triangles compress together.
  const b=Buffer.alloc(v.length*3+t.length*2);
  for(let j=0;j<v.length;j++){let q=Math.round(v[j]);b[j]=q;b[v.length+j]=q>>8;b[2*v.length+j]=a[j]}
  for(let j=0;j<t.length;j++){b[3*v.length+j]=t[j];b[3*v.length+t.length+j]=t[j]>>8}
  model[name]=[v.length,b.toString('base64')]
 }
 packed[key]=model
}
fs.writeFileSync('fleet-data.json',JSON.stringify(packed))
