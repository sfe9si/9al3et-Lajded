// Selected ports for the standalone game. See THIRD_PARTY.txt.
const sfMotion = (() => {
 // Jolt SpringPart, unit effective mass and one implicit impulse per tick.
 function spring(v, error, stiffness, damping, dt) {
   const softness = 1 / (dt * (damping + dt * stiffness));
   const bias = dt * stiffness * softness * error;
   return v - (v + bias) / (1 + softness);
 }
 // DetourCrowd sweepCircleCircle on the XZ plane. Relative velocity of A-B.
 function entry(x,z,vx,vz,r) {
   const a=vx*vx+vz*vz, b=vx*x+vz*z, c=x*x+z*z-r*r;
   if(a<.0001 || b<=0) return Infinity;
   const d=b*b-a*c;
   return d<0 ? Infinity : Math.max(0,(b-Math.sqrt(d))/a);
 }
 // raymath Vector2MoveTowards adapted to mutate an XZ velocity.
 function approach(p,x,z,step) {
   const dx=x-p.x, dz=z-p.z, sq=dx*dx+dz*dz;
   if(sq<=step*step){p.x=x;p.z=z;return}
   const k=step/Math.sqrt(sq);
   p.x+=k*dx;p.z+=k*dz;
 }
 // ozz sample PlaybackController, cyclic playback measured in radians.
 function cycle(phase,dt,speed) {
   const tau=2*Math.PI, ratio=phase/tau+dt*speed/(tau/3.55);
   return (ratio-Math.floor(ratio))*tau;
 }
 return {spring,entry,approach,cycle};
})();
