uniform sampler2D reflectionTex,glow;
uniform mat4 mirrorVP;
uniform float planarOn,speedFx,grade,beam;
uniform sampler2D frame,depthTex,wave,basins;
uniform mat4 invVP,vp,prev;
uniform vec3 eye,autoPos;
uniform vec4 movers[33];
uniform vec3 motion[33];
uniform vec2 pixel,carAxis;
uniform float clockFx,sprayFx,rainFx,lightFx,shutter,showCar;
varying vec2 coord;
float h12(vec2 p){return fract(sin(dot(p,vec2(37.17,73.53)))*18473.191);}
float noise2(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(h12(a),h12(a+vec2(1,0)),b.x),mix(h12(a+vec2(0,1)),h12(a+1.),b.x),b.y);}
vec3 point(vec2 uv){
 vec4 p=invVP*vec4(uv*2.-1.,texture2D(depthTex,uv).r*2.-1.,1.);return p.xyz/p.w;
}
vec2 projectPt(mat4 m,vec3 p){vec4 q=m*vec4(p,1);return .5+.5*q.xy/max(.001,q.w);}
float edge(vec2 q){vec2 t=min(q,1.-q);return smoothstep(0.,.074,min(t.x,t.y));}
bool car(vec3 p){
 vec3 d=p-autoPos;return showCar>.5&&abs(dot(d.xz,carAxis))<2.4&&abs(dot(d.xz,vec2(carAxis.y,-carAxis.x)))<1.08&&abs(d.y-.25)<.93;
}
vec4 trace(vec3 pos,vec3 dir,float rough){
 float t=.16;
 for(int i=0;i<30;i++){
  vec3 q=pos+dir*t;vec4 projected=vp*vec4(q,1.);
  if(projected.w<=0.)break;
  vec2 uv=.5+.5*projected.xy/projected.w;if(edge(uv)<.01)break;
  vec3 hit=point(uv);float gap=length(q-eye)-length(hit-eye);
  if(gap>=0.&&gap<.29+t*.17&&hit.y>.10){
   vec2 dx=pixel*(.18+rough*min(11.,t*1.1));
   vec3 c=texture2D(frame,uv).rgb*.4;
   c+=.15*(texture2D(frame,uv+dx).rgb+texture2D(frame,uv-dx).rgb+texture2D(frame,uv+vec2(dx.x,-dx.y)).rgb+texture2D(frame,uv+vec2(-dx.x,dx.y)).rgb);
   return vec4(c,edge(uv)*(1.-smoothstep(21.,46.,t)));
  }
  t=t*1.143+.097;
 }
 return vec4(0.);
}
// Effekseer cubic curves for plume growth and dissipation.
float plumeEase(float t){
 float x=2.*min(t,1.-t);
 return t<=.5 ? .5*x*x*x : 1.-.5*x*x*x;
}
// Terrain3D material accumulation, reduced to two layers.
float layerWeight(float coverage,float h){
 return exp2(2.*log2(max(1e-5,1.+coverage+h)))*coverage;
}
float smoke(vec3 dir,float farClip,vec3 origin,float radius){
 vec3 off=eye-origin;float mid=-dot(off,dir);
 if(mid<0.||mid>farClip+radius||length(off+dir*mid)>radius)return 0.;
 float density=0.;
 for(int i=0;i<14;i++){
  float dist=mid+radius*(float(i)/7.-1.);if(dist>farClip||dist<0.)continue;
  vec3 q=(off+dir*dist)/radius;
  float y=q.y+.9;
  q.x-=.18*y+.065*sin(y*6.+clockFx*2.);
  float remaining=1.-clamp(y/1.85,0.,1.);
  float spread=1.-remaining*remaining*remaining;
  float profile=1.-smoothstep(.03,.16+.34*spread,length(q.xz));
  vec2 uv=q.xz*3.7+vec2(q.y*1.6,q.y*3.-clockFx*.86);
  float turb=.68*noise2(uv)+.32*noise2(2.6*uv+.3*clockFx);
  density+=profile*smoothstep(0.,.33,y)*(1.-plumeEase(clamp((y-.44)/1.4,0.,1.)))*smoothstep(.2,.78,turb);
 }
 return 1.-exp(-density*.235);
}
uniform vec3 solarDir;
uniform float solarHeight,weatherFx,skyQuality;
uniform sampler2D cloudNoise;
float volumeNoise(vec3 pos){
 vec3 cell=floor(pos), f=fract(pos);
 f=f*f*(3.-2.*f);
 vec2 xy=cell.xz+f.xz+vec2(37.,17.)*cell.y+.5;
 return mix(texture2D(cloudNoise,xy/256.).r,texture2D(cloudNoise,(xy+vec2(37.,17.))/256.).r,f.y);
}
vec3 atmosphere(vec3 base,vec3 rd,float dist,bool skyPixel){
 float mu=clamp(dot(rd,solarDir),-1.,1.);
 float horizon=exp(-max(rd.y,0.)*4.);
 float dusk=exp(-abs(solarHeight)*6.);
 float lit=smoothstep(-.19,.13,solarHeight);
 float rain=weatherFx;
 vec3 sunTint=mix(vec3(1.,.89,.74),vec3(1.,.36,.105),dusk);
 vec3 rayleigh=vec3(.135,.348,.78)*(.75+.75*mu*mu);
 float mie=.36/pow(max(.04,1.64-1.6*mu),1.5);
 vec3 haze=mix(vec3(.022,.032,.077),mix(vec3(.71,.81,.92),sunTint,dusk*.78),lit);
 vec3 air=mix(rayleigh*lightFx+vec3(.006,.012,.038),haze,horizon*.9);
 air+=sunTint*lit*(.052*mie+.12*dusk)*(1.-.85*rain);
 air=mix(air,haze*.57,rain*.61);
 if(!skyPixel){
   float path=max(dist-9.,0.)*exp(-max(0.,rd.y)*.9);
   return mix(base,air,1.-exp(-path*mix(.00135,.0035,rain)));
 }
 vec3 sky=mix(base,air,.42+.40*lit);
 if(rd.y<.012)return sky;
 // March through a horizontal deck. World-space wind stays stable through camera turns.
 float steps=skyQuality<.5?6.:(skyQuality<1.5?10.:16.);
 float dy=1./steps;
 float slope=max(.065,rd.y);
 float trans=1.;
 vec3 radiance=vec3(0.);
 vec2 wind=vec2(.018,.006)*clockFx;
 vec3 shade=mix(vec3(.018,.025,.055),vec3(.51,.58,.70),lit)*(1.-rain*.57);
 for(int i=0;i<16;i++){
   if(float(i)>=steps||trans<.015)break;
   float h=(float(i)+.5)*dy;
   vec3 pos=(eye+rd*((640.+310.*h-eye.y)/slope))*.0032;
   pos.xz+=wind;
   float n=.72*volumeNoise(pos)+.28*volumeNoise(pos*2.63+12.3);
   if(skyQuality>1.5)n+=.105*(volumeNoise(pos*6.4)-.5);
   float density=smoothstep(.48-.19*rain,.72-.14*rain,n)*smoothstep(0.,.26,h)*(1.-smoothstep(.59,1.,h));
   float fade=exp(-density*dy*3.45/max(.24,slope));
   vec3 scatter=shade+sunTint*lit*(.22+.86*h+.09*mie)*(1.-.66*rain)*(1.-.55*density);
   radiance+=trans*(1.-fade)*scatter;
   trans*=fade;
 }
 return mix(sky,sky*trans+radiance,smoothstep(.012,.125,rd.y));
}
vec2 contactEdge(vec3 hit,vec3 p){
 vec3 v=hit-p;
 return v.xz/max(.001,length(v.xz))*smoothstep(.012,.054,v.y)*(1.-smoothstep(.085,.24,length(v)));
}
void main(){
 vec3 p=point(coord);vec3 eyeVec=p-eye;float range=length(eyeVec);vec3 ray=normalize(eyeVec);
 vec3 norm=normalize(cross(dFdx(p),dFdy(p)));
 bool own=car(p);
 vec2 uv=coord;
 if(!own&&lightFx>.63&&rainFx<.1&&ray.y<.09&&range>12.){
  float heat=(noise2(vec2(uv.x*122.,uv.y*85.-clockFx*4.))-.5)*smoothstep(12.,55.,range)*(1.-smoothstep(.012,.083,abs(ray.y+.016)));
  uv+=heat*vec2(.002,.005);
 }
 vec3 color=texture2D(frame,uv).rgb;
 bool skyPixel=texture2D(depthTex,coord).r>=1.;
 if(!own&&!skyPixel&&shutter>.01){
  vec3 old=p;
  if(p.y<2.6&&p.y>.045&&range<88.){
   for(int j=0;j<33;j++){
    vec3 delta=p-movers[j].xyz;
    if(dot(delta,delta)<movers[j].w){old-=motion[j];break;}
   }
  }
  vec2 dv=(projectPt(prev,old)-coord)*shutter;
  dv*=1.+speedFx*.85*smoothstep(.18,.55,length(coord-.5));
  float lengthUV=length(dv);dv*=min(1.,.046/max(.00001,lengthUV));
  if(lengthUV>.00075&&lengthUV<.25){
   float den=1.;
   for(int k=1;k<=6;k++){
    vec2 loc=uv+dv*((float(k)-3.5)/6.);
    if(edge(loc)<=0.)continue;
    vec3 nearPt=point(loc);
    if(!car(nearPt)&&abs(length(nearPt-eye)-range)<max(1.3,range*.25)){color+=texture2D(frame,loc).rgb;den+=1.;}
   }
   color/=den;
  }
 }
 if(rainFx>.01&&abs(p.y-.022)<.052&&range<66.&&norm.y>.55){
  // Rotate the second sample to break up repetition on long streets.
  float basin=.73*texture2D(basins,p.xz/19.2).r+.27*texture2D(basins,mat2(.8,.6,-.6,.8)*p.xz/7.4).r;
  float pool=smoothstep(.61,.76,basin+.16*rainFx);
  float water=layerWeight(pool,basin);
  float asphalt=layerWeight(1.-pool,1.-basin);
  pool=water/max(1e-8,water+asphalt);
  // Shallow height field in metres. Offset the ray intersection along
  // the view direction, keeping grazing-angle parallax bounded.
  float nearWater=1.-smoothstep(10.,31.,range);
  float fill=pool*rainFx;
  float depth=fill*(.004+.031*smoothstep(.48,.86,basin));
  vec2 dd=vec2(1./96.,0.);
  vec2 travel=-ray.xz/max(.18,-ray.y);
  vec2 q=(p.xz+travel*depth)*.143;
  float crest=texture2D(wave,q).r-.502;
  vec2 grad=vec2(texture2D(wave,q+dd).r-texture2D(wave,q-dd).r,
                 texture2D(wave,q+dd.yx).r-texture2D(wave,q-dd.yx).r);
  // Screen depth locates the visible contact edge of curbs and tyres.
  vec2 wall=vec2(0.);
  if(skyQuality>.5&&nearWater>0.&&fill>.015){
   vec2 off=vec2(clamp(.044/range,1.25*pixel.x,6.*pixel.x),0.);
   vec3 r=point(uv+off),l=point(uv-off),u=point(uv+off.yx),d=point(uv-off.yx);
   wall=contactEdge(r,p)+contactEdge(l,p)+contactEdge(u,p)+contactEdge(d,p);
   wall*=nearWater/max(1.,length(wall));
  }
  float lip=length(wall);
  float height=max(0.,depth+fill*(crest*.014*nearWater+.005*lip));
  vec3 surface=p+vec3(travel.x,1.,travel.y)*height;
  vec2 x=surface.xz;
  vec2 micro=sin(x*vec2(68.,53.)+x.yx*19.+vec2(2.,-3.)*clockFx);
  vec2 slope=-grad*.105*nearWater-wall*.18+micro*.009*nearWater*fill;
  vec3 wetN=normalize(vec3(slope.x,1.,slope.y));
  float rough=mix(.87,.06,pool);
  vec4 res=trace(surface+vec3(0,.048,0),reflect(ray,wetN),rough);
  vec3 sky=mix(vec3(.08,.104,.182),vec3(.46,.54,.58),lightFx);
  if(planarOn>.5){
    vec4 projected=mirrorVP*vec4(surface,1.);
    vec2 st=.5+.5*projected.xy/max(projected.w,.001)+slope*.044;
    if(projected.w>.0&&all(greaterThan(st,vec2(0.)))&&all(lessThan(st,vec2(1.)))){
      vec2 dx=pixel*(.65+rough*5.);
      vec3 reflected=texture2D(reflectionTex,st).rgb*.4+
        .15*(texture2D(reflectionTex,st+dx).rgb+texture2D(reflectionTex,st-dx).rgb+
             texture2D(reflectionTex,st+vec2(dx.x,-dx.y)).rgb+texture2D(reflectionTex,st+vec2(-dx.x,dx.y)).rgb);
      float fade=edge(st)*(.46+.54*pool);
      res.rgb=mix(res.rgb,reflected,fade);res.a=max(res.a,fade);
    }
  }
  float cosine=clamp(dot(-ray,wetN),0.,1.);
  float fresnel=.0204+.9796*pow(1.-cosine,5.);
  vec3 bent=refract(ray,wetN,1./1.333);
  float path=height/max(.25,-bent.y);
  vec3 bed=surface+bent*path;
  vec3 through=color;
  if(nearWater>0.&&fill>.015){
   vec2 sampleUV=projectPt(vp,bed);
   vec3 hit=point(sampleUV);
   float valid=(1.-smoothstep(.016,.055,abs(hit.y-p.y)))*edge(sampleUV);
   through=mix(color,texture2D(frame,sampleUV).rgb,valid*nearWater);
   if(skyQuality>.5){
    // Crossing wave fronts concentrate light on the bed.
    vec2 a=bed.xz*41.+grad*3.;
    vec2 b=sin(a+1.65*clockFx+sin(a.yx*.71-clockFx));
    float caustic=pow(max(0.,1.-abs(b.x+b.y)*.91),5.);
    through*=1.+.42*caustic*lightFx*nearWater*fill;
   }
   vec3 trans=exp(-path*vec3(6.5,3.1,1.95));
   through=through*trans+(1.-trans)*vec3(.025,.093,.101)*(.24+.76*lightFx);
  }
  vec3 reflectedLight=mix(sky,res.rgb,res.a);
  vec3 film=mix(through,reflectedLight,mix(.15+.52*pow(1.-cosine,3.),fresnel,pool));
  if(showCar>.5&&sprayFx>.001&&nearWater>0.){
   vec2 rel=x-autoPos.xz;
   float trail=dot(rel,carAxis)-1.46;
   float lateral=abs(dot(rel,vec2(carAxis.y,-carAxis.x)));
   float wake=smoothstep(0.,.22,trail)*(1.-smoothstep(.3,3.4,trail));
   wake*=1.-smoothstep(.06,.28,abs(lateral-.82-.085*trail));
   float bubbles=smoothstep(.46,.83,noise2(x*58.-carAxis*clockFx*6.));
   film=mix(film,vec3(.68,.77,.8)*(.25+.75*lightFx),wake*bubbles*sprayFx*nearWater*.86);
  }
  color=mix(color,film,rainFx*(.49+.51*pool)*edge(uv));
 }else if(own&&range<15.&&p.y>.47){
  vec4 r=trace(p+norm*.095,reflect(ray,norm),.1);
  color+=r.rgb*r.a*.155*edge(uv);
 }
 color=atmosphere(color,ray,range,skyPixel);
 // Twin spray plumes at the rear wheels. Quartic Effekseer fade.
 if(sprayFx>.001&&showCar>.5){
  vec3 origin=vec3(autoPos.x,.34,autoPos.z)+vec3(carAxis.x,0.,carAxis.y)*2.25;
  vec3 right=vec3(carAxis.y,0.,-carAxis.x);
  float mist=0.;
  for(int i=0;i<2;i++){
   vec3 to=origin+right*(i==0?.89:-.89)-eye;
   float hit=dot(ray,to);
   if(hit<=0.||hit>=range)continue;
   vec3 local=ray*hit-to;
   float r=length(local*vec3(1.,1.35,1.));
   if(r>.73)continue;
   float life=clamp(r/.73,0.,1.);
   float grain=noise2(local.xy*18.+vec2(local.z*6.,-clockFx*9.));
   float drops=smoothstep(.79,.97,noise2(local.xy*94.+vec2(13.*local.z,clockFx*27.)));
   mist+=(1.-life*life*life*life)*(.83*grain+1.6*drops);
  }
  color=mix(color,vec3(.56,.64,.68)*(.35+.65*lightFx),min(.46,mist*.48*sprayFx));
 }
 float fogSmoke=smoke(ray,range,vec3(-11.96,2.32,4.77),1.62)+smoke(ray,range,vec3(-26.,4.92,22.),2.5);
 color=mix(color,vec3(.73,.73,.705)*(.21+.79*lightFx),min(.8,fogSmoke));
 // Integrate twin headlight cones through haze up to the visible surface.
 if(beam>.001){
   vec3 forward=vec3(-carAxis.x,-.048,-carAxis.y);
   vec3 right=vec3(carAxis.y,0.,-carAxis.x);
   float dt=min(31.,range)/16.,sum=0.;
   for(int j=0;j<16;j++){
     vec3 rel=eye+ray*(float(j)+.5)*dt-autoPos-vec3(0.,.13,0.)-forward*2.;
     float z=dot(rel,forward);
     if(z<0.||z>20.)continue;
     float radius=.17+.21*z;
     float radial=length(vec2(abs(dot(rel,right))-.61,(rel.y+.048*z)*1.6));
     sum+=dt*(1.-smoothstep(radius*.3,radius,radial))*exp(-z*.16);
   }
   color+=vec3(1.,.86,.63)*sum*beam*(.017+.023*rainFx);
 }
 vec3 halo=texture2D(glow,coord).rgb;
 if(skyQuality>1.5){
   vec2 spread=pixel*vec2(8.,8.);
   vec3 wide=texture2D(glow,coord+spread).rgb+texture2D(glow,coord-spread).rgb+
             texture2D(glow,coord+vec2(spread.x,-spread.y)).rgb+texture2D(glow,coord+vec2(-spread.x,spread.y)).rgb;
   halo=mix(halo,wide*.25,.18);
 }
 color+=halo*mix(.68,.16,lightFx);
 vec3 clean=max(color,vec3(0.));
 float lum=dot(clean,vec3(.2126,.7152,.0722));
 float golden=exp(-abs(solarHeight)*5.);
 vec3 shadows=mix(vec3(.84,.94,1.13),vec3(.96,1.,1.055),lightFx);
 vec3 highs=mix(vec3(1.04,1.012,.965),vec3(1.14,.974,.87),golden);
 highs=mix(highs,vec3(.955,1.,1.046),weatherFx*.78);
 vec3 balance=mix(shadows,highs,smoothstep(.025,.62,lum));
 vec3 graded=mix(vec3(lum),clean,1.115-.15*weatherFx)*balance;
 graded=pow(max(graded,vec3(0.)),vec3(1.035))*1.066+vec3(.001,.002,.004);
 // Ease the brightest highlights into the tone mapper without changing midtones.
 float peakGrade=max(graded.r,max(graded.g,graded.b));
 float excess=max(0.,peakGrade-1.15);
 graded*=1.-.115*excess/(1.+excess);
 color=mix(clean,graded,grade);
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
