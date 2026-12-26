// Original idle/walk/run cycles for a single side. The opposite side is
// offset by half a stride. Bake 4 joint rotations in one SIMD transform.
#include "ozz/animation/runtime/blending_job.h"
#include "ozz/base/maths/soa_transform.h"
#include <cmath>
#include <cstdio>
#include <cassert>
#include <algorithm>
using namespace ozz::math;
using Job=ozz::animation::BlendingJob;
SoaTransform pose(float hip,float knee,float arm,float elbow) {
 auto t=SoaTransform::identity();
 float a[]={hip,knee,arm,elbow},s[4],c[4];
 for(int i=0;i<4;i++){s[i]=std::sin(.5f*a[i]);c[i]=std::cos(.5f*a[i]);}
 t.rotation.x=simd_float4::LoadPtrU(s);t.rotation.w=simd_float4::LoadPtrU(c);
 return t;
}
int main(){
 puts("[");
 for(int v=0;v<=12;v++){
  float speed=v*.5f, active=std::min(1.f,speed/1.7f), fast=std::clamp((speed-2.2f)/2.8f,0.f,1.f);
  for(int frame=0;frame<32;frame++){
   float a=frame*6.28318530718f/32,s=std::sin(a),k=std::max(.08f,std::cos(a));
   SoaTransform clips[]={pose(0,0,-.083,.27),
       pose(.56*s+.12,-.78*k,-.50*s-.083,.49-.09*s),
       pose(.87*s+.18,-1.23*k,-.96*s-.083,1.04-.22*s)};
   Job::Layer layers[3];
   for(int j=0;j<3;j++)layers[j].transform={clips+j,1};
   layers[0].weight=1-active;layers[1].weight=active*(1-fast);layers[2].weight=active*fast;
   Job job;SoaTransform out;job.rest_pose={clips,1};job.layers={layers,3};job.output={&out,1};
   assert(job.Run());
   float x[4],w[4];StorePtrU(out.rotation.x,x);StorePtrU(out.rotation.w,w);
   for(int j=0;j<4;j++)printf("%s%d",v||frame||j?",":"",int(std::round(20000*std::atan2(x[j],w[j]))));
  }
 }
 puts("]");
}
