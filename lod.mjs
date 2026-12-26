import {MeshoptSimplifier as S} from './upstream/meshoptimizer/js/meshopt_simplifier.js';
import {MeshoptEncoder as E} from './meshopt_encoder.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
await Promise.all([S.ready,E.ready]);
const data=JSON.parse(readFileSync('stone.json'));
const raw=i=>Uint8Array.from(Buffer.from(data[i],'base64')).buffer;
const points=new Float32Array(raw(0)),idx=new Uint16Array(raw(3));
const result=[];
for(const target of [4200,900]){
  const [reduced,err]=S.simplifySloppy(idx,points,3,null,target*3,.15);
  assert(reduced.length>0 && reduced.length<=target*3 && reduced.every(i=>i<points.length/3));
  // Keep original vertex ids to share normals, positions and UV buffers.
  const copy=Uint32Array.from(reduced);
  const [remap]=E.reorderMesh(copy,true,false);
  const inverse=new Uint16Array(points.length/3);
  remap.forEach((to,i)=>{if(to<inverse.length)inverse[to]=i});
  console.log({triangles:copy.length/3,err});
  result.push(Buffer.from(Uint16Array.from(copy,i=>inverse[i]).buffer).toString('base64'));
}
writeFileSync('lod.json',JSON.stringify(result));
