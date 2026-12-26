import fs from 'node:fs'
import {createHash} from 'node:crypto'
const person=Function(fs.readFileSync('humanoit.js','utf8')+'\n'+fs.readFileSync('person.js','utf8')+'\nreturn person')()
function glb(m){
 const chunks=[],bufferViews=[],accessors=[]
 let offset=0
 function add(a,type,target,extra={}){
   const stride={VEC3:3,VEC4:4,MAT4:16,SCALAR:1}[type],componentType=a instanceof Float32Array?5126:a instanceof Uint16Array?5123:5121
   const bufferView=bufferViews.push({buffer:0,byteOffset:offset,byteLength:a.byteLength,target})-1
   const padding=(4-a.byteLength%4)%4
   chunks.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength),Buffer.alloc(padding));offset+=a.byteLength+padding
   return accessors.push({bufferView,componentType,count:a.length/stride,type,...extra})-1
 }
 const min=[Infinity,Infinity,Infinity],max=min.map(()=>-Infinity)
 m.positions.forEach((v,i)=>{const j=i%3;min[j]=Math.min(min[j],v);max[j]=Math.max(max[j],v)})
 const nodes=m.bones.map(({name,at,parent})=>({name,translation:at.map((v,i)=>v-(m.bones[parent]?.at[i]||0))}))
 m.bones.forEach(({parent},i)=>{if(parent>=0)(nodes[parent].children??=[]).push(i)})
 const inverseBindMatrices=add(Float32Array.from(m.bones.flatMap(({at:[x,y,z]})=>[1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1])),'MAT4')
 const skins=[{inverseBindMatrices,skeleton:0,joints:nodes.map((_,i)=>i)}]
 const root=nodes.push({name:'Sfax '+m.id,mesh:0,skin:0})-1
 const samplers=[],channels=[]
 const input=add(new Float32Array([0,.125,.25,.375,.5,.625,.75,.875,1]),'SCALAR',undefined,{min:[0],max:[1]})
 for(const [node,b] of m.bones.entries()){
   if(!/Leg|Arm/.test(b.name))continue
   const values=[]
   for(let i=0;i<=8;i++){
    const phase=(b.name.startsWith('L')?1:-1)*Math.sin(i*Math.PI/4)
    const a=b.name.endsWith('UpLeg')?-.42*phase:b.name.endsWith('Leg')?.63*Math.max(0,phase):b.name.endsWith('ForeArm')?-.21+.12*phase:.32*phase
    values.push(Math.sin(a/2),0,0,Math.cos(a/2))
   }
   const output=add(Float32Array.from(values),'VEC4')
   channels.push({sampler:samplers.push({input,output})-1,target:{node,path:'rotation'}})
 }
 const indices=add(m.ix,'SCALAR',34963)
 const attributes={JOINTS_0:add(m.joints,'VEC4',34962),WEIGHTS_0:add(m.weights,'VEC4',34962,{normalized:true}),COLOR_0:add(m.colors,'VEC4',34962,{normalized:true}),NORMAL:add(m.normal,'VEC3',34962),POSITION:add(m.positions,'VEC3',34962,{min,max})}
 const doc={asset:{version:'2.0',generator:'9al3et Lajded / Humanoit math'},scene:0,scenes:[{nodes:[0,root]}],nodes,meshes:[{primitives:[{indices,attributes,material:0}]}],skins,animations:[{name:'Walk',samplers,channels}],materials:[{pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.78}}],accessors,bufferViews,buffers:[{byteLength:offset}]}
 const json=Buffer.from(JSON.stringify(doc)),pad=Buffer.alloc((4-json.length%4)%4,32)
 const n=json.length+pad.length,ints=(...v)=>Buffer.from(Uint32Array.from(v).buffer)
 return Buffer.concat([ints(0x46546c67,2,28+n+offset,n,0x4e4f534a),json,pad,ints(offset,0x004e4942),...chunks])
}
const [folder='models',start='1',end='12000']=process.argv.slice(2)
const seen=new Set(),rows=['id,file,vertices,triangles,geometry_sha256']
for(let i=+start;i<=+end;i++){
 const m=person(i),bytes=glb(m),hash=createHash('sha256').update(m.positions).digest('hex')
 if(seen.has(hash)||!m.positions.every(Number.isFinite)||!m.normal.every(Number.isFinite)||m.ix.some(k=>k>=m.positions.length/3))throw Error(i)
 seen.add(hash)
 const name='Sfax-'+String(i).padStart(5,'0')+'.glb',dir='lot-'+String(Math.ceil(i/500)).padStart(2,'0')
 if(i===+start||i%500===1)fs.mkdirSync(folder+'/'+dir,{recursive:true})
 fs.writeFileSync(folder+'/'+dir+'/'+name,bytes)
 rows.push([i,dir+'/'+name,m.positions.length/3,m.ix.length/3,hash].join(','))
 if(i%1000===0)console.log(i)
}
fs.writeFileSync(folder+'/index.csv',rows.join('\n'))
fs.copyFileSync('NOTICE.txt',folder+'/NOTICE.txt')
console.log('Unique meshes',seen.size)
