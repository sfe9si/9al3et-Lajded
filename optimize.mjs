import {MeshoptEncoder} from './meshopt_encoder.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
await MeshoptEncoder.ready;
const scan=JSON.parse(readFileSync('scan.json'));
const bytes=i=>Buffer.from(scan[i],'base64');
const indices=Uint32Array.from(new Uint16Array(Uint8Array.from(bytes(3)).buffer));
const original=indices.slice();
const [map,count]=MeshoptEncoder.reorderMesh(indices,true,false);
assert(count<=65536);
const output=scan.slice();
for(const [j,stride] of [12,12,8].entries()){
  const src=bytes(j),dst=Buffer.alloc(count*stride);
  map.forEach((to,from)=>{
    if(to<count)src.copy(dst,to*stride,from*stride,(from+1)*stride);
  });
  output[j]=dst.toString('base64');
}
output[3]=Buffer.from(Uint16Array.from(indices).buffer).toString('base64');
// Check every oriented triangle with all its vertex attributes.
function faces(data,idx){
  const streams=data.slice(0,3).map(s=>Buffer.from(s,'base64'));
  const verts=Array.from({length:streams[0].length/12},(_,i)=>streams.map((b,j)=>{
    const n=j===2?8:12;
    return b.subarray(i*n,i*n+n).toString('hex');
  }).join(''));
  const result=[];
  for(let i=0;i<idx.length;i+=3)result.push(verts[idx[i]]+verts[idx[i+1]]+verts[idx[i+2]]);
  return result.sort();
}
assert.deepEqual(faces(scan,original),faces(output,indices));
function misses(list){
  const cache=[];let m=0;
  for(const i of list){
    const j=cache.indexOf(i);
    if(j<0)m++;else cache.splice(j,1);
    cache.unshift(i);cache.length=Math.min(cache.length,16);
  }
  return m;
}
console.log({triangles:indices.length/3,before:misses(original),after:misses(indices)});
writeFileSync('stone.json',JSON.stringify(output.slice(0,4)));
