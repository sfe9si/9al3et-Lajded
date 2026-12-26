import {test,expect} from 'vitest'
import {create} from './tour.mjs'
import scene from './scene.json'
import sources from './sources.json'
import trees from './trees.json'
import PF from 'pathfinding'
import A from 'javascript-astar'
import {Vector3} from '@babylonjs/core/Maths/math.vector.js'
import {Vec3} from 'playcanvas'
import * as Y from 'yuka'
import {Rectangle} from '@pixi/math'
import {MeshLineGeometry} from 'meshline'
import * as T from 'three'
import {MeshBVH} from 'three-mesh-bvh'
import {Pathfinding} from 'three-pathfinding'
import {mergeVertices} from 'three-stdlib'
import earcut from 'earcut'
import RBush from 'rbush'
import Delaunator from 'delaunator'
import {createNoise2D} from 'simplex-noise'
import Martini from '@mapbox/martini'
import {Document,NodeIO} from '@gltf-transform/core'
import {dedup} from '@gltf-transform/functions'
import {MeshoptEncoder} from 'meshoptimizer'
import proj4 from 'proj4'
import length from '@turf/length'
import * as C from 'cannon-es'
import R from '@dimforge/rapier3d-compat'
const {grid,places,routes}=scene
test('source trees',()=>{
 expect(sources.map(r=>r[0])).toEqual(Array.from({length:100},(_,i)=>i+1).filter(i=>i!==5))
 expect(new Set(sources.map(r=>r[1])).size).toBe(99)
 sources.forEach(([n,,sha],i)=>{expect(sha).toMatch(/^[0-9a-f]{40}$/);expect(trees[i][0]).toBe(n);expect(trees[i].length).toBe(3)})
})
test('tour timeout, cancellation, no double reward',()=>{
 const t=create(places,{path:(x,z,a,b)=>[[x,z],[a,b]]})
 t.start(0,18);expect(t.step(0,18,91)).toBe('timeout')
 t.start(0,18);t.stop();expect(t.active()).toBe(false)
 t.start(0,18);expect(t.pulse).toBeCloseTo(1.24)
 for(let i=0;i<4;i++)expect(t.step(...places[t.next].slice(1),1)).toBe(i===3?'done':'next')
 expect(t.step(0,5,1)).toBeUndefined()
})
test('two independent A* solvers vs eight in-game paths',()=>{
 const graph=new A.Graph(grid.map(row=>row.map(x=>1-x)))
 const bounds=new Rectangle(-110,-110,222,222)
 for(const path of routes){
   const [x,z]=path.at(-1).map(n=>55+n/2)
   const steps=new PF.AStarFinder().findPath(55,64,x,z,new PF.Grid(grid)).length-1
   expect(A.astar.search(graph,graph.grid[64][55],graph.grid[z][x]).length).toBe(steps)
   let total=0
   for(let i=1;i<path.length;i++){
     const [a,b]=path[i-1],[c,d]=path[i]
     expect(bounds.contains(c,d)).toBe(true)
     const v=new Vec3(a,0,b).sub(new Vec3(c,0,d)).length()
     expect(Vector3.Distance(new Vector3(a,0,b),new Vector3(c,0,d))).toBe(v)
     expect(new Y.Vector3(a,0,b).distanceTo(new Y.Vector3(c,0,d))).toBe(v)
     total+=v
   }
   expect(total).toBe(steps*2)
   const line=new MeshLineGeometry();line.setPoints(path.flatMap(([a,b])=>[a,0,b]))
   expect(line.attributes.position.count).toBe(2*path.length)
   // Synthetic UTM origin for checking units only.
   const coords=path.map(([a,b])=>proj4('+proj=utm +zone=32 +datum=WGS84 +units=m','EPSG:4326',[650000+a,3850000-b]))
   expect(Math.abs(length({type:'LineString',coordinates:coords},{units:'meters'})-total)).toBeLessThan(total*.01)
 }
})
test('sidewalk mesh, navigation, ray hit and binary glTF export',async()=>{
 const {default:lanes}=await import('../sidewalks.json')
 const boxes=new RBush()
 for(const {lane:[a,b,c,d]} of lanes)boxes.insert({minX:c,maxX:d,minY:a,maxY:b})
 expect(boxes.search({minX:12,maxX:12,minY:32,maxY:32}).length).toBeGreaterThan(0)
 const [a,b,c,d]=lanes[0].lane
 const corners=[[c,a],[d,a],[d,b],[c,b]]
 expect(Delaunator.from(corners).triangles.length).toBe(6)
 const positions=new Float32Array(corners.flatMap(([x,z])=>[x,0,z]))
 const indices=earcut(corners.flat()).reverse()
 const g=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(positions,3)).setIndex(indices)
 const mesh=mergeVertices(g)
 expect(Pathfinding.createZone(mesh).groups.length).toBe(1)
 const hit=new MeshBVH(mesh).raycastFirst(new T.Ray(new T.Vector3(12,2,32),new T.Vector3(0,-1,0)),T.DoubleSide)
 expect(hit.distance).toBeCloseTo(2)
 const doc=new Document(),buf=doc.createBuffer()
 const attr=(array,type)=>doc.createAccessor().setType(type).setArray(array).setBuffer(buf)
 await MeshoptEncoder.ready
 // Remap positions when reordering indices.
 const original=new Uint32Array(indices),[map]=MeshoptEncoder.reorderMesh(original,true,false)
 const reordered=positions.slice()
 for(let i=0;i<4;i++)reordered.set(positions.subarray(3*i,3*i+3),3*map[i])
 const primitive=doc.createPrimitive().setAttribute('POSITION',attr(reordered,'VEC3')).setIndices(attr(original,'SCALAR'))
 doc.createScene().addChild(doc.createNode().setMesh(doc.createMesh().addPrimitive(primitive)))
 await doc.transform(dedup())
 const io=new NodeIO(),bytes=await io.writeBinary(doc)
 expect((await io.readBinary(bytes)).getRoot().listMeshes()).toHaveLength(1)
})
test('terrain simplification on a seeded pavement sample',()=>{
 const noise=createNoise2D(()=>.42)
 const tile=new Martini(65).createTile(Float32Array.from({length:65*65},(_,i)=>noise((i%65)/8,(i>>6)/8)*.025))
 expect(tile.getMesh(.01).triangles.length).toBeLessThan(tile.getMesh(0).triangles.length)
})
test('Cannon and Rapier gravity agree over half a second',async()=>{
 await R.init()
 const c=new C.World({gravity:new C.Vec3(0,-9.81,0)}),r=new R.World({x:0,y:-9.81,z:0})
 const ball=new C.Body({mass:1,shape:new C.Sphere(.2),linearDamping:0})
 c.addBody(ball)
 const other=r.createRigidBody(R.RigidBodyDesc.dynamic());r.createCollider(R.ColliderDesc.ball(.2),other)
 for(let i=0;i<30;i++){c.step(1/60);r.step()}
 expect(Math.abs(ball.position.y-other.translation().y)).toBeLessThan(.04)
 r.free()
})
test('walkable sidewalk through the Recast JS bridge',async()=>{
 const {init,NavMeshQuery}=await import('recast-navigation')
 const {generateSoloNavMesh}=await import('recast-navigation/generators')
 await init()
 const {default:lanes}=await import('../sidewalks.json')
 const [a,b,c,d]=lanes[0].lane
 const {success,navMesh}=generateSoloNavMesh([c,0,a,d,0,a,d,0,b,c,0,b],[0,2,1,0,3,2],{cs:.2,ch:.1,walkableRadius:2})
 expect(success).toBe(true)
 const query=new NavMeshQuery(navMesh)
 const {path}=query.computePath({x:-10,y:0,z:32},{x:12,y:0,z:32})
 expect(path.length).toBeGreaterThanOrEqual(2)
 expect(path.at(-1).x).toBeCloseTo(12)
 query.destroy();navMesh.destroy()
})
