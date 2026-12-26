// Ozz quaternions baked into signed X angles at 32 phases and 13 speeds.
// Interpolate the four joint channels without allocating new poses per frame.
const sfStride=(()=>{
 const table=new Int16Array(GAIT_DATA);
 return function(angle,speed,side,out){
   const f=angle*16/Math.PI+(side<0?16:0),i=Math.floor(f),t=f-i;
   const s=Math.min(12,Math.abs(speed)*2),v=Math.min(11,Math.floor(s)),w=s-v;
   const j=v*128+(i&31)*4,k=v*128+((i+1)&31)*4;
   for(let c=0;c<4;c++){
     const a=table[j+c]*(1-t)+table[k+c]*t;
     const b=table[j+128+c]*(1-t)+table[k+128+c]*t;
     out[c]=(a*(1-w)+b*w)*.0001;
   }
 };
})();
