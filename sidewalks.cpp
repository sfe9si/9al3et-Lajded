// Offline Recast build. Coordinates are metres, Y points up.
#include "Recast.h"
#include <cstdio>
#include <cassert>
#include <algorithm>
#define RAYMATH_STATIC_INLINE
#include "raymath.h"
int main(){
  rcContext ctx;
  float lanes[][4]={{30.5,34.7,-37,36},{66.96,70.74,-42,46},{35.18,38.19,-37,36}};
  puts("[");
  int n=0;
  for(auto &l:lanes){
    float lo=l[0], hi=l[1], x=l[2], end=l[3];
    float a[]={x,-1,lo}, b[]={end,4,hi};
    int w,h;rcCalcGridSize(a,b,.1f,&w,&h);
    rcHeightfield hf;
    assert(rcCreateHeightfield(&ctx,hf,w,h,a,b,.1f,.1f));
    float v[]={x,0,lo,x,0,hi,end,0,hi,end,0,lo};
    int idx[]={0,1,2,0,2,3};
    unsigned char flags[]={RC_WALKABLE_AREA,RC_WALKABLE_AREA};
    assert(rcRasterizeTriangles(&ctx,v,4,idx,flags,2,hf));
    rcCompactHeightfield cf;
    assert(rcBuildCompactHeightfield(&ctx,18,2,hf,cf));
    if(n)puts(",");
    printf("{\"lane\":[%g,%g,%g,%g],\"benches\":[",lo,hi,x,end);
    for(int i=0;i<4;i++){
      Vector2 p=Vector2Lerp({x,lo},{end,hi},(i+.5f)/4);
      p.y=(i+n)%2?hi-.41f:lo+.41f;
      float mn[]={p.x-1,-.5f,p.y-.36f},mx[]={p.x+1,1,p.y+.36f};
      rcMarkBoxArea(&ctx,mn,mx,RC_NULL_AREA,cf);
      printf("%s[%g,%g]",i?",":"",p.x,p.y);
    }
    assert(rcErodeWalkableArea(&ctx,4,cf));
    assert(rcBuildDistanceField(&ctx,cf));
    assert(rcBuildRegions(&ctx,cf,0,3,12));
    rcContourSet contours;
    assert(rcBuildContours(&ctx,cf,.6f,60,contours));
    rcPolyMesh mesh;
    assert(rcBuildPolyMesh(&ctx,contours,6,mesh));
    assert(mesh.npolys>0);
    printf("],\"polys\":[");
    for(int i=0;i<mesh.npolys;i++){
      printf("%s[",i?",":"");
      for(int j=0;j<mesh.nvp;j++){
        int index=mesh.polys[i*2*mesh.nvp+j];
        if(index==RC_MESH_NULL_IDX)break;
        auto pt=mesh.verts+index*3;
        printf("%s[%g,%g]",j?",":"",mesh.bmin[0]+mesh.cs*pt[0],mesh.bmin[2]+mesh.cs*pt[2]);
      }
      printf("]");
    }
    puts("]}");n++;
  }
  puts("]");
}
