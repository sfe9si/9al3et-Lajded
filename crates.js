// Jolt runs an isolated contact world. Rapier owns the vehicle, replicated here
// as a kinematic collider. Lightweight props never drive the chassis.
function crateWorld(J) {
 const cfg=new J.JoltSettings(),filter=new J.ObjectLayerPairFilterTable(2);
 filter.EnableCollision(0,1);filter.EnableCollision(1,1);
 const bp=new J.BroadPhaseLayerInterfaceTable(2,2);
 for(let i=0;i<2;i++){
   const layer=new J.BroadPhaseLayer(i);
   bp.MapObjectToBroadPhaseLayer(i,layer);J.destroy(layer);
 }
 cfg.mObjectLayerPairFilter=filter;
 cfg.mBroadPhaseLayerInterface=bp;
 cfg.mObjectVsBroadPhaseLayerFilter=new J.ObjectVsBroadPhaseLayerFilterTable(bp,2,filter,2);
 const world=new J.JoltInterface(cfg);J.destroy(cfg);
 const bodies=world.GetPhysicsSystem().GetBodyInterface();
 const pos=new J.RVec3(0,0,0),rot=new J.Quat(0,0,0,1),zero=new J.Vec3(0,0,0);
 function box(x,y,z,w,h,d,kind){
   const extent=new J.Vec3(w/2,h/2,d/2);
   const shape=new J.BoxShape(extent,.015);J.destroy(extent);
   pos.Set(x,y,z);
   const desc=new J.BodyCreationSettings(shape,pos,rot,kind,kind===J.EMotionType_Static?0:1);
   desc.mFriction=.64;desc.mRestitution=.11;
   if(kind===J.EMotionType_Dynamic)desc.mMotionQuality=J.EMotionQuality_LinearCast;
   const body=bodies.CreateBody(desc);
   J.destroy(desc);bodies.AddBody(body.GetID(),kind===J.EMotionType_Static?J.EActivation_DontActivate:J.EActivation_Activate);
   return body;
 }
 box(3,-.11,7,110,.24,110,J.EMotionType_Static);
 const car=box(3.3,.72,16,1.86,1.14,4.35,J.EMotionType_Kinematic);
 const crates=[];
 for(let row=0;row<4;row++)for(let i=0;i<4-row;i++){
   const x=3.3+(i-(3-row)/2)*.84,y=.415+row*.81,z=6.5;
   crates.push({body:box(x,y,z,.8,.8,.8,J.EMotionType_Dynamic),x,y,z});
 }
 function reset(){
   rot.Set(0,0,0,1);
   for(const c of crates){
    pos.Set(c.x,c.y,c.z);c.hit=false;
    bodies.SetPositionRotationAndVelocity(c.body.GetID(),pos,rot,zero,zero);
    bodies.ActivateBody(c.body.GetID());
   }
   pos.Set(3.3,.72,16);bodies.SetPositionRotationAndVelocity(car.GetID(),pos,rot,zero,zero);
 }
 function step(p,q,dt,update){
   pos.Set(p.x,p.y+.11,p.z);rot.Set(q.x,q.y,q.z,q.w);
   bodies.MoveKinematic(car.GetID(),pos,rot,dt);
   world.Step(dt,2);
   for(const [i,c] of crates.entries()){
     const b=c.body,t=b.GetPosition(),r=b.GetRotation();
     const x=t.GetX(),y=t.GetY(),z=t.GetZ();
     const hit=!c.hit&&Math.hypot(x-c.x,z-c.z)>.68;
     if(hit)c.hit=true;
     update(i,x,y,z,r.GetX(),r.GetY(),r.GetZ(),r.GetW(),hit);
   }
 }
 return {step,reset};
}
