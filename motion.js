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
 // Match the GLSL basin texture and height blend at ground contact.
 function sample(data,u,v){
   const x=(u-Math.floor(u))*192-.5,z=(v-Math.floor(v))*192-.5;
   const i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j;
   const ix=(i+192)%192,iz=(j+192)%192*192,k=(ix+1)%192,l=(iz+192)%36864;
   return ((data[iz+ix]*(1-a)+data[iz+k]*a)*(1-b)+(data[l+ix]*(1-a)+data[l+k]*a)*b)/255;
 }
 function coverage(data,x,z,wet){
   const h=.73*sample(data,x/19.2,z/19.2)+.27*sample(data,(.8*x-.6*z)/7.4,(.6*x+.8*z)/7.4);
   const t=Math.min(1,Math.max(0,(h+.16*wet-.61)/.15));
   const f=t*t*(3-2*t),water=f*(1+f+h)**2,road=(1-f)*(3-f-h)**2;
   return water/(water+road);
 }
 // ozz BlendingJob-style normalized local channels. Rest pose has no swing.
 function gait(speed){
   const active=Math.min(1,Math.abs(speed)/1.7);
   const run=Math.max(0,Math.min(1,(speed-2.2)/2.8));
   const walk=active*(1-run),sprint=active*run;
   const scale=1/Math.max(.0001,walk+sprint);
   return {weight:active,bob:(walk*.024+sprint*.057)*scale,
     hip:(walk*.56+sprint*.87)*scale,knee:(walk*.78+sprint*1.23)*scale,
     arm:(walk*.5+sprint*.96)*scale};
 }
 function antiRoll(left,right,stiffness,dt){
   return Math.max(-1250,Math.min(1250,(right-left)*stiffness))*dt;
 }
 return {spring,entry,approach,cycle,coverage,gait,antiRoll};
})();
