const carProfiles19=[
 [.27,-.55,-.26,.34,.67,.91,.77,2],
 [.245,-.68,-.38,.54,.88,.994,.76,1],
 [.272,-.602,-.29,.49,.87,.904,.78,2],
 [.228,-.614,-.15,.22,.73,.695,.68,1],
 [.214,-.505,-.114,.167,.632,.684,.703,1],
 [.28,-.38,-.046,.35,.72,.799,.69,1],
 [.227,-.62,-.13,.14,.53,.626,.655,1],
 [.367,-.53,-.42,.84,.931,1.278,.84,2],
 [.381,-.626,-.29,.59,.873,1.17,.82,2],
 [.289,-.767,-.425,.74,.91,1.109,.8,3],
 [.266,-.543,-.259,.634,.895,.929,.79,3],
 [.399,-.536,-.334,.115,.184,1.043,.807,1],
 [.372,-.858,-.681,.851,.914,1.642,.841,3],
 [.34,-.912,-.73,.849,.925,1.52,.823,5],
 [.27,-.557,-.272,.316,.592,.97,.775,2],
 [.209,-.471,-.308,.337,.515,.883,.803,2],
 [.29,-.654,-.321,.434,.806,.904,.781,1],
 [.318,-.557,-.351,.503,.705,.985,.8,3],
 [.41,-.651,-.475,.045,.099,1.16,.85,1],
 [.24,-.728,-.258,.29,.88,.838,.718,2],
 [.284,-.587,-.199,.217,.826,.808,.726,2],
 [.33,-.77,-.514,.822,.919,1.338,.82,3],
 [.356,-.826,-.598,.812,.916,1.43,.826,3],
 [.247,-.426,-.015,.293,.647,.759,.69,1],
 [.344,-.625,-.292,.609,.87,1.057,.786,2]];
const paints19=['cb5032','9fc6b5','307cac','166466','efb522','7b364e','ff542d','567456','172d42','a4c3ce','224f5e','b74427','ece2c9','f8f2e3','ffbd12','86b1ae','186fc5','262534','f5a328','94d7d2','c22133','345990','edf4fa','6532a3','d88a3d','ff8642','17498c','95d4c2','f6b11b','d64223','417459','2b9991','386bd8','d4254b','863621','273852','ce8738','246486','ffd541','df4b3b','236578','467eb3','ffd13b','e9ebe3','dceeee','687990','d23342','fda521','497476','42627b'];
// Atelier 19 | Geometry in metres. The three families share only construction tools.
function forge19(kind,id,lists){
 const out={},P='paint',G='glass',D='ink',R='rim',F='lamp',B='red',W='white',A='warm',H='seat',S=[-1,1];
 const {sin,cos,PI,abs,max,min,sqrt}=Math,T=2*PI;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],unit=v=>v.map(t=>t/(Math.hypot(...v)||1)),sp=(v,f)=>Math.sign(v)*abs(v)**f;
 function batch(k){return out[k]??(out[k]=[[],[],[]])}
 function face(k,a,b,c,d,flip=false){
  const [v,t,n]=batch(k),j=v.length/3,normal=unit(cross(sub(b,a),sub(c,a))).map(x=>x*(flip?-127:127));
  for(let p of d?[a,b,c,d]:[a,b,c]){v.push(...p.map(x=>Math.round(x*1e4)));n.push(...normal)}
  if(flip){t.push(j,j+2,j+1);if(d)t.push(j,j+3,j+2)}else{t.push(j,j+1,j+2);if(d)t.push(j,j+2,j+3)}
 }
 function grid(k,n,m,point){
  const [v,t,nm]=batch(k),off=v.length/3,rows=[];
  for(let i=0;i<=m;i++){let r=[];for(let j=0;j<n;j++)r.push(point(i,T*j/n));rows.push(r)}
  for(let i=0;i<=m;i++)for(let j=0;j<n;j++){
   const jj=(j+1)%n,p=rows[i][j],a=off+i*n+j,b=off+i*n+jj;
   v.push(...p.map(x=>Math.round(x*10000)));
   nm.push(...unit(cross(sub(rows[i][jj],rows[i][(j+n-1)%n]),sub(rows[min(i+1,m)][j],rows[max(i-1,0)][j]))).map(x=>127*x));
   if(i<m)t.push(a,b,a+n,b,b+n,a+n)
  }
 }
 function pod(k,x,y,z,w,h,l,f=.55,tilt=0,steps=12){
  grid(k,steps,6,(i,a)=>{
   const b=(i/6-.5)*(PI-.00002),r=sp(cos(b),f),Y=h*r*sp(sin(a),f),Z=l*sp(sin(b),f);
   return [x+w*r*sp(cos(a),f),y+Y*cos(tilt)-Z*sin(tilt),z+Y*sin(tilt)+Z*cos(tilt)]
  })
 }
 function rod(k,a,b,r,n=7,r2=r){
  const z=unit(sub(b,a)),x=unit(cross(abs(z[1])<.9?[0,1,0]:[1,0,0],z)),y=cross(z,x);
  grid(k,n,3,(i,t)=>a.map((v,j)=>v+([0,.015,.985,1][i])*(b[j]-v)+[.0002,r,r2,.0002][i]*(x[j]*cos(t)+y[j]*sin(t))))
 }
 function box(k,x,y,z,w,h,d){
  const p=(i,j,l)=>[x+i*w/2,y+j*h/2,z+l*d/2];
  for(let s of S){
   face(k,p(s,-1,-1),p(s,1,-1),p(s,1,1),p(s,-1,1),s<0);
   face(k,p(-1,s,-1),p(-1,s,1),p(1,s,1),p(1,s,-1),s<0);
   face(k,p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s),s<0)
  }
 }
 function hull(k,rows,f=.53,n=16){grid(k,n,rows.length-1,(i,t)=>{let [z,y,w,h,x=0]=rows[i];return[x+sp(cos(t),f)*w,y+sp(sin(t),f)*h,z]})}
 function hoop(k,x,y,z,r,w,h,n=24){grid(k,n,10,(i,t)=>{const a=i*T/10;return [x+w*sin(a),y+(r+h*cos(a))*cos(t),z+(r+h*cos(a))*sin(t)]})}
 function wheel(x,y,z,r,b,count,bike=false,rolling=true){
  let k=rolling?'wheel_':'',rub=k+'ink',silver=k+'rim',rim=r*(bike?.72:.69);
  hoop(rub,x,y,z,(r+rim)/2,b,(r-rim)/2);
  rod(silver,[x-b*.72,y,z],[x+b*.72,y,z],rim,22);
  for(let s of (bike?S:[Math.sign(x)])){
   let X=x+b*(bike?.76:.87)*s;
   rod(rub,[X,y,z],[X+s*.01,y,z],rim*.89,20);
   hoop(silver,X,y,z,rim*.92,.012,.014);
   for(let j=0;j<count;j++){
    const a=j*T/count+id*.25;
    rod(silver,[X+.012*s,y,z],[X+.018*s,y+rim*.88*cos(a),z+rim*.88*sin(a)],bike?.014:.03,5,bike?.013:.022)
   }
   rod(silver,[X,y,z],[X+s*.038,y,z],rim*.25,10)
  }
 }
 if(kind===0){
  const [name,cat,m,p,v,w,l]=lists[0][id],L=2.06*l;
  // Belt height, screen foot, roof front, roof rear, deck, roof height, glass taper, pillars.
  let [b,start,front,back,end,roof,taper,posts]=carProfiles19[id];
  const track=.84*w,wd=.934*w,ax=1.32*l;
  const utility=[7,8,11,12,13,18,21,22,24].includes(id),sports=[3,4,5,6,16,19,20,23].includes(id);
  const nose=b-(id===6?.212:sports?.17:utility?.036:.085),tail=b-(sports?.058:.025);
  const width=z=>wd*(1-(sports?.165:.095)*Math.pow(abs(z/L),7)+.031*Math.exp(-((abs(z)-ax)**2)/.085));
  const top=z=>z<start*L?b+(nose-b)*((start*L-z)/(L+start*L))**2:z>end*L?b+(tail-b)*((z-end*L)/(L-end*L))**2:b;
  const stages=[-L,-L+.055,-L+.14,-ax-.39,0,ax+.39,L-.14,L-.055,L];
  for(let s of S)for(let j=0;j<=12;j++)stages.push(s*ax-.365*cos(j*PI/12));
  stages.sort((a,b)=>a-b);
  function slice(z){
   let u=width(z),h=top(z),d=abs(abs(z)-ax),a=-.275+sqrt(max(0,.364**2-d*d));
   if(d>.365)a=-.283;
   let y=max(a+.025,h-.125);
   return [[0,h+.016],[u*.83,h],[u*.97,h-.045],[u,y],[u*.988,a],[u*.78,a-.009],[0,a-.009]]
  }
  for(let s of S){
   const part=(z,j)=>{let [x,y]=slice(z)[j];return [x*s,y,z]};
   for(let i=1;i<stages.length;i++)for(let j=0;j<6;j++){
    let f=stages[i-1],r=stages[i];if(r-f<.0001)continue;
    face(j>3?D:P,part(f,j),part(r,j),part(r,j+1),part(f,j+1),s<0)
   }
   for(let side of S){
    let z=L*side;for(let j=0;j<6;j++)face(P,part(z,j),part(z,j+1),[0,(top(z)-.284)*.5,z],null,s*side>0)
   }
   for(let a of S){
    wheel(s*track,-.275,a*ax,.326,utility?.124:.115,[5,6,8,7,10][id%5]);
    const arc=t=>[s*(width(a*ax+.365*cos(t))+.002),-.267+.365*sin(t),a*ax+.365*cos(t)];
    for(let j=0;j<12;j++)rod(utility?D:P,arc(j*PI/12),arc((j+1)*PI/12),utility?.025:.014,5)
   }
   box(D,s*(wd-.045),-.27,0,.1,.085,2*ax-.73);
   if(utility)rod(R,[s*wd,-.3,-ax+.42],[s*wd,-.3,ax-.42],.031);
   let X=wd*.90,Y=roof-.045;
   let base=(u,y)=>[s*(X*(1-y)+wd*taper*y),b+.008+(Y-b)*y,L*((start+(end-start)*u)*(1-y)+(front+(back-front)*u)*y)];
   face(G,base(0,0),base(0,1),base(1,1),base(1,0),s<0);
   rod(R,base(0,0),base(1,0),.014);
   for(let j=0;j<=posts;j++){
    let u=j/posts;rod(j===0||j===posts?P:D,base(u,0),base(u,1),j===0||j===posts?.042:.031);
    if(j&&j<posts){let zz=base(u,0)[2];rod(D,[s*wd,b-.073,zz],[s*wd,-.194,zz+.025],.006)}
    if(j){let zz=base((j-.19)/posts,0)[2];box(R,s*width(zz),b-.093,zz,.04,.031,.154)}
   }
   let zz=base(.09,0)[2];rod(D,[s*X,b+.03,zz],[s*(wd+.095),b+.103,zz],.022);pod(P,s*(wd+.102),b+.115,zz,.115,.057,.079);
   if([7,8,9,10,12,21,24].includes(id))rod(D,[s*wd*taper*.8,roof+.03,front*L],[s*wd*taper*.8,roof+.03,back*L],.022);
   let lightX=s*wd*.628;
   if([1,4,7,15,16,23].includes(id)){
    for(let j=0;j<([4,15,23].includes(id)?2:1);j++){
     let x=lightX-j*s*.183,r=j?.072:.094;
     rod(R,[x,nose-.114,-L],[x,nose-.114,-L-.038],r+.014,14);
     rod(F,[x,nose-.114,-L-.037],[x,nose-.114,-L-.046],r,14)
    }
   }else{
    pod(D,lightX,nose-.078,-L,.206,.066,.038,.39);
    for(let i=0;i<1+id%3;i++)box(F,lightX,nose-.05-i*.029,-L-.04,.326,.015,.016)
   }
   if(utility&&id%2)pod(B,s*wd*.76,tail-.154,L,.06,.147,.036,.32);
   else{pod(D,lightX,tail-.105,L,.217,.078,.032,.31);for(let n=0;n<3;n++)box(B,lightX+(n-1)*.119,tail-.102,L+.032,.102,.069,.021)}
   if(id!==19)rod(R,[s*wd*.66,-.223,L-.045],[s*wd*.66,-.223,L+.07],sports?.065:.042,12);
   if([5,6,16,20,23].includes(id))pod(D,s*wd,b-.178,ax-.56,.033,.086,.173,.4,-.17);
  }
  for(const [z,t,sgn] of [[start,front,-1],[end,back,1]]){
   face(G,[-wd*.90,b+.008,z*L],[wd*.90,b+.008,z*L],[wd*taper,roof-.045,t*L],[-wd*taper,roof-.045,t*L],sgn<0)
  }
  let mid=(front+back)*L/2,rlen=(back-front)*L/2;
  pod([1,3,7,8,14,19,24].includes(id)?D:P,0,roof-.032,mid,wd*taper+.041,.055,rlen+.059,.24);
  if([3,5,9,17,19,20].includes(id))pod(G,0,roof+.015,mid,wd*taper*.79,.013,rlen*.76,.24);
  if([4,5,16,23].includes(id)){
   for(let side of S){
    let x=side*wd*.125;
    for(let i=0;i<8;i++){
     let z1=-L+(L+start*L)*i/8,z2=-L+(L+start*L)*(i+1)/8;
     let y1=top(z1)+.019,y2=top(z2)+.019;
     face(id===4?D:W,[x-.066,y1,z1],[x-.066,y2,z2],[x+.066,y2,z2],[x+.066,y1,z1]);
    }
    rod(D,[side*wd,-.219,-ax+.41],[side*wd,-.219,ax-.41],.027)
   }
  }
  if([3,4,6,19,20,23].includes(id)){
   pod(D,0,-.249,-L+.046,wd*.91,.039,.159,.29);
   pod(D,0,-.259,L-.026,wd*.92,.038,.105,.35);
   for(let j=-2;j<=2;j++)box(D,j*.21,-.26,L,.03,.11,.21);
   for(let side of S){
    pod(D,side*wd*.621,-.153,-L-.059,.149,.046,.026,.29);
    for(let j=0;j<3;j++)pod(D,side*wd*.734,top(-ax)+.015,-ax+.035+j*.069,.079,.011,.016,.28)
   }
  }
  if(id===7||id===24){
   for(let s of S){rod(D,[s*.686,-.228,-L-.108],[s*.686,.134,-L-.115],.033);box(D,s*.773,roof+.119,mid,.036,.131,rlen*1.72)}
   rod(R,[-.686,.134,-L-.11],[.686,.134,-L-.11],.03);
   for(let i=-1;i<=1;i++)rod(F,[i*.316,roof+.152,front*L],[i*.316,roof+.152,front*L-.081],.077,12);
   box(D,0,roof+.099,mid,1.58,.08,rlen*1.74)
  }
  if(id===21||id===22)for(let j of [-1,1])box(R,0,roof+.048,mid+j*.56,1.68,.076,.07)
  if(id===15){for(let s of S){box(R,s*wd,b-.143,0,.026,.031,ax*1.52);box(R,0,-.194,s*(L+.067),wd*1.91,.068,.084)}}
  if(id===14)box(A,0,roof+.108,.158,.55,.158,.196);
  for(let f of S){
   pod(utility?D:P,0,-.17,f*L,.86*w,.089,.073,.27);
   box(D,0,-.105,f*(L+.067),.394,.108,.022);
   box(W,0,-.105,f*(L+.081),.315,.026,.008)
  }
  let grille=wd*(id===19?.16:utility?.466:.38);
  pod(D,0,nose-.127,-L-.008,grille,.101,.038,.41);
  if(id%2)for(let j=-4;j<=4;j++)box(R,j*grille*.193,nose-.127,-L-.05,.011,.158,.013);
  else for(let j=-1;j<2;j++)box(R,0,nose-.127+j*.049,-L-.05,grille*1.7,.009,.012);
  if([6,19,20].includes(id))box(B,0,tail-.10,L+.023,1.31*w,.023,.02);
  if([2,4,6,16,23].includes(id)){
   let ht=tail+(id===4?.31:.18);for(let s of S)box(D,s*.46,ht-.114,L*.846,.037,.24,.085);
   pod(id===4?D:P,0,ht,L*.85,.914*w,.029,.128,.31)
  }
  if([4,5,16,23].includes(id))for(let s of S)pod(D,s*.28,b-.005,-L*.67,.121,.043,.206,.42,-.124);
  if([7,24].includes(id)){rod(D,[0,b+.085,L],[0,b+.085,L+.27],.335,24);rod(R,[0,b+.085,L+.26],[0,b+.085,L+.28],.212,16)}
  if([11,18].includes(id)){
   box(D,0,b+.031,L*.596,1.58*w,.05,L*.73);
   for(let s of S)box(P,s*.81*w,b+.12,L*.59,.104,.24,L*.78);
   box(P,0,b+.12,.96*L,1.65*w,.24,.071);
   if(id===18){box(D,0,b+.194,.62*L,.46,.32,1.52);rod(A,[0,b+.11,L*.28],[0,b+.83,L*.82],.104);rod(R,[0,b+.83,L*.82],[0,b+.4,L*1.08],.036)}
   else for(let s of S)rod(R,[s*.675,b+.46,end*L],[s*.675,b+.14,.51*L],.044)
  }
  if([12,21,22].includes(id))for(let s of S){
   box(P,s*wd*.862,(b+roof)/2,.411*L,.113,roof-b,L*.91);
   box(id===22?A:id===21?W:D,s*wd*.929,b+.15,.411*L,.016,.083,L*.9)
  }
  if([13,22,18].includes(id)){box(id===13?B:A,0,roof+.086,front*L+.18,1.04,.101,.15);if(id!==18)for(let s of S)box(id===13?B:A,s*wd,b-.14,0,.023,.089,2*ax-.7)}
  if(id===16)for(let i=-1;i<2;i++)rod(F,[i*.207,.02,-L-.045],[i*.207,.02,-L-.115],.089,12)
 }
 if(kind===1){
  const [fork,height,seat,tail,depth,handle,screen,wide]=[
   [-.54,.41,.32,.72,.137,.53,.06,.182],[-.48,.53,.369,.81,.165,.586,.32,.229],[-.613,.38,.294,.668,.148,.49,.04,.203],
   [-.541,.526,.449,.91,.086,.639,.044,.118],[-.511,.55,.44,.867,.091,.65,.14,.15],[-.497,.55,.406,.78,.164,.632,.27,.198],
   [-.482,.462,.344,.684,.159,.515,.067,.181],[-.414,.422,.351,.697,.19,.477,.18,.194],[-.422,.39,.357,.716,.212,.442,.165,.215],
   [-.354,.44,.221,.61,.135,.623,.035,.198],[-.469,.55,.282,.899,.194,.603,.348,.25],[-.497,.47,.345,.739,.156,.559,.065,.188],[-.399,.439,.346,.787,.219,.46,.206,.238]
  ][id];
  const scooter=id<3,trail=id>=3&&id<=5,race=[7,8,12].includes(id),tour=[5,10].includes(id),trim=id===12?'neon':R;
  for(let f of S){
   const z=.79*f;wheel(0,-.275,z,.327,(race&&f>0?.134:trail?.071:.097),[5,7,9,13,12,10,6,5,7,9,6,12,8][id],true);
   for(let s of S){
    rod(f===1?D:trim,[s*.116,-.275,z],[s*.121,f===1?-.083:height,f===1?.06:fork],f===1?.035:.024);
    if(f<0)rod(trail?A:D,[s*.117,.021,z+(fork-z)*.396],[s*.122,height,fork],.033)
   }
  }
  for(let s of S){
   rod(D,[s*.151,-.128,.074],[s*.115,height-.034,fork],.028);
   rod(P,[s*.148,-.08,.085],[s*.103,seat+.043,tail-.045],.027);
   rod(R,[s*.15,-.106,.037],[s*.274,-.106,.037],.016);
   rod(R,[0,height-.059,fork],[0,handle-.046,fork],.027);rod(D,[0,handle-.06,fork],[s*.349,handle,fork+.115],.018);
   rod(D,[s*.259,handle,fork+.086],[s*.374,handle,fork+.12],.027);
   if(!trail){rod(D,[s*.241,handle,fork],[s*.32,handle+.139,fork-.059],.011);pod(D,s*.32,handle+.15,fork-.063,.066,.048,.03)}
   if(s===1||id===9||id===8){let y=trail?.212:id===11?.071:-.137;
    rod(R,[s*.164,-.114,-.143],[s*.199,y,.427],.036);
    rod(trail?D:R,[s*.191,y,.345],[s*.206,y+.115,.848],.065,10,.077);
    rod(D,[s*.206,y+.114,.848],[s*.206,y+.12,.866],.055,10)
   }
   if(tour)pod(P,s*.245,.13,.59,.117,.19,.28,.26);
   if(id===9||id===11)rod(R,[s*.162,.031,-.216],[s*.162,-.193,-.06],.025)
  }
  pod(D,0,-.028,.002,.166,.183,.246,.43);
  rod(R,[-.186,-.014,.016],[.186,-.014,.016],.111,14);
  pod(P,0,trail?.192:.099,-.778,.106,.035,trail?.321:.24,.62,-.09);
  if(scooter){
   pod(P,0,.094,.441,wide+.028,.211,.395,.57);
   pod(D,0,-.129,-.237,.172,.037,.309,.3);
   pod(P,0,.14,fork-.02,wide,.338,.073,.53,-.201);
   pod(P,0,handle,fork-.035,.242,.085,.11,.73)
  }else{
   hull(P,[[fork-.045,height-.11,.072,.077],[fork+.084,height-.107,wide*.93,depth],[ -.16,seat-.014,wide,depth],[.005,seat-.045,.132,.064]],.66);
   if(race||tour){
    hull(P,[[fork-.522,height-.143,.02,.018],[fork-.328,height-.119,wide,.134],[fork-.142,height-.141,wide+.041,.188],[fork+.042,height-.149,wide*.84,.093]],.58);
    for(let s of S){pod(P,s*.177,.041,-.183,.065,.263,.236,.51,.251);for(let n=0;n<3;n++)pod(D,s*.244,.14-.054*n,-.216,.011,.014,.124,.46,.28)}
   }
   if(id===6||id===11)for(let s of S)for(let n=0;n<5;n++)box(R,s*.169,.073-n*.023,-.113,.036,.012,.182);
   if(id===8||id===12)for(let s of S)pod(id===12?'neon':W,s*.214,.084,-.254,.131,.021,.113,.46,-.197);
   if(id===12)for(let s of S)rod('neon',[.199*s,-.183,-.3],[.193*s,-.132,.281],.018);
  }
  const ty=seat+(race?.124:trail?.066:0);
  pod(P,0,ty-.082,(tail+.12)/2,wide*.84,.087,(tail-.10)/2,.47,race?-.19:-.07);
  pod(H,0,seat+.013,.246,.143,.061,trail?.379:.281,.49,-.08);
  pod(B,0,ty-.057,tail,.092,.032,.029);
  if(tour)pod(D,0,seat+.167,tail-.045,.258,.133,.182,.32);
  if(screen>.1)pod(G,0,height+screen*.436,fork-(race||tour?.275:.124),wide*.821,screen*.786,.053,.54,-.58);
  if(race||tour){for(let s of S)pod(F,s*.097,height-.122,fork-.418,.082,.031,.064,.47)}
  else{let z=fork-(scooter?.161:.137),y=scooter?handle:height-.117;rod(D,[0,y,fork],[0,y,z],.103,14);rod(F,[0,y,z],[0,y,z-.018],.082,14)}
 }
 if(kind===2){
  let [,,speed,span,motors]=lists[2][id],u=span/10,r=span*.071,L=span*(motors<0?.74:motors===0?.98:.7);
  const xz=(x,y,z)=>[x*u,y*u,z*u];
  function strut(k,x,y,z,X,Y,Z,a){rod(k,xz(x,y,z),xz(X,Y,Z),a*u)}
  function oval(k,x,y,z,w,h,d,f=.64,tilt=0){pod(k,x*u,y*u,z*u,w*u,h*u,d*u,f,tilt,16)}
  function skin(k,rows,f=.77){hull(k,rows.map(q=>q.map(v=>v*u)),f,20)}
  function fin(x,y,z,l,h,sweep,slant=0){
   const a=xz(x,y,z),b=xz(x+slant,y+h,z+sweep),c=xz(x+slant,y+h,z+sweep+l*.31),d=xz(x,y,z+l);
   face(P,a,b,c,d);face(P,d,c,b,a);
   rod(W,b,c,.039*u);rod(D,a,b,.023*u)
  }
  function wing(x,y,z,w,l,sweep,tip,dihedral,k=P){
   for(let s of S){
    function section(t,h){return [xz(s*(x+w*t),y+dihedral*t+h,z+sweep*t),xz(s*(x+w*t),y+dihedral*t+h,z+sweep*t+l*(1-t+tip*t))]}
    const [a,d]=section(0,.067),[b,c]=section(1,.024),[A1,D1]=section(0,-.067),[B1,C1]=section(1,-.024);
    face(k,a,d,c,b,s<0);face(k,A1,B1,C1,D1,s<0);face(k,a,b,B1,A1,s<0);face(k,d,D1,C1,c,s<0);
    rod(W,a,b,.025*u);rod(D,d,c,.019*u);rod(s>0?F:B,b,c,.034*u);
    if(w>=3){const [aa,dd]=section(.81,.071),[bb,cc]=section(.895,.074);face(W,aa,dd,cc,bb,s<0)}
   }
  }
  if(motors>=0){
   const length=L/u,half=length*.5;
   let [rad,level,sweep,chord,tip,dihedral,finH]=[
    [.49,.39,.22,1.51,.71,.22,1.26],[.418,-.08,.533,1.74,.458,.19,1.066],
    [.532,-.226,.72,1.824,.57,.324,1.31],[.625,.473,.321,1.673,.808,.127,1.492],
    [.515,.44,.16,1.612,.76,.184,1.186],[.508,-.196,1.976,2.104,.256,.43,1.602],
    [.557,-.286,1.854,2.223,.341,.51,1.727],[.491,-.024,4.417,5.246,.112,.187,1.456],[.423,-.334,.071,1.236,.836,.045,1.06]
   ][id];
   const jet=motors===0,delta=id===7;
   skin(P,[[-half,.024,.016,.02],[-half*.895,.021,rad*.66,rad*.715],[-half*.65,.042,rad,rad],[-half*.27,.022,rad,rad],[half*.269,.032,rad*.949,rad*.976],[half*.73,.183,rad*.485,rad*.499],[half,.26,.061,.092]],delta?.61:.82);
   oval(G,0,rad*.79,-half*(delta?.465:jet?.68:.357),rad*.824,rad*(delta?.9:.554),delta?1.086:jet?.586:.884,.676,-.11);
   const start=delta?-2.45:jet?-1.31:-.93;
   wing(0,level,start,5,chord,sweep,tip,dihedral);
   if(id===8)wing(0,.915,-1.23,4.71,1.216,.16,.814,.11,W);
   if(!delta)wing(0,id===5?1.46:.32,half-1.11,1.92,.963,.615,.39,.087);
   if(!delta)fin(0,.2,half-1.62,1.59,finH,.766);
   for(let s of S){
    if(delta){fin(s*.61,.24,2.66,1.579,1.439,1.126,s*.48);oval(D,s*.626,-.048,3.187,.359,.39,1.287);oval(A,s*.626,-.048,4.403,.242,.23,.069)}
    if(id===8)for(let z of [-.56,.183])strut(D,s*3.11,-.32,z,s*3.11,.98,z-.2,.036);
    if([0,4].includes(id))strut(R,s*.38,-.3,.28,s*3.286,level+.106,-.303,.032);
    if(id===6)fin(4.97*s,level+dihedral,start+sweep,.698,.486,.24,.079*s);
    let count=[2,0,3,6,2,5,12,0,0][id];
    for(let j=0;j<count;j++)oval(G,s*rad*.944,.127,-half*.415+half*.779*j/count,.055,.092,min(.21,half*.29/count),.39);
    if(motors===2||id===5||id===6){
     let x=s*(id===5?.735:2.1),y=id===5?.166:id===6?-.588:-.348,z=id===5?2.151:id===6?-.693:-.52/u-length*.123;
     oval(id===3||jet?W:P,x,y,z+.59,.313,.317,.891,.52);
     if(jet)oval(D,x,y,z-.28,.259,.256,.07);
     strut(R,x,y,z+.31,x*.85,id===5?.123:level+.09,z+.59,.064)
    }
    if(id===4){oval(W,s*.924,-.803,0,.228,.201,2.395,.475);for(let z of [-.85,.85])strut(D,s*.31,-.243,z,s*.924,-.799,z,.054)}
    else{let x=s*(id===3?1.16:.882);strut(R,s*.35,-.223,.474,x,-.89,.494,.057);strut(D,x-.097,-.89,.494,x+.097,-.89,.494,.143)}
   }
   if(id!==4){strut(R,0,-.26,-half*.578,0,-.911,-half*.578,.045);strut(D,-.078,-.911,-half*.578,.078,-.911,-half*.578,.117)}
  }else{
   const heavy=id===11,tactical=id===10,w=heavy?.695:tactical?.488:.581;
   skin(P,heavy?[[-3.195,0,.082,.073],[-2.811,0,.54,.544],[-2.353,0,w,.759],[1.842,0,w,.747],[2.566,.132,.486,.658],[3,.22,.295,.324]]:
   [[-2.37,0,.061,.054],[-2.11,-.025,w*.83,.445],[-1.402,.01,w,.715],[.353,.016,w,.663],[1.084,.14,.308,.342],[3.96,.68,.107,.116]],heavy?.454:.738);
   oval(G,0,.209,heavy?-2.706:-1.816,w*.949,.519,.644,.661,-.207);
   for(let s of S){
    for(let j=0;j<(heavy?7:2);j++)oval(G,s*w,.139,(heavy?-1.81:-1.03)+j*.512,.026,.228,.206,.32);
    oval(D,s*w*.62,.548,.123,.234,.228,.79,.51);
    if(tactical)oval(P,s*.889,-.147,.018,.443,.113,.586,.38);
    for(let z of heavy?[-2.025,1.903]:[-1.37,.342]){
     strut(R,s*.316,-.366,z,s*.627,heavy?-1.169:-.911,z,.049);
     if(heavy)strut(D,s*.627-.101,-1.21,z,s*.627+.101,-1.21,z,.192)
    }
    if(!heavy){strut(D,s*.627,-.939,-1.766,s*.627,-.939,.913,.055);strut(D,s*.627,-.939,-1.766,s*.627,-.816,-1.989,.051)}
   }
   if(!heavy){fin(0,.549,3.227,.783,1.026,.482);wing(0,.602,2.938,1.095,.421,.233,.557,.12)}
   for(let i of heavy?[-1,1]:[0]){let y=i>0?1.59:i<0?1.227:1.126;strut(R,0,.39,i*2.35,0,y,i*2.35,.105);oval(D,0,y,i*2.35,.224,.103,.224)}
  }
 }
 return out
}

const cars=[["Azur 44", "Berline", 1190, 2550, 36, 1, 1, 1], ["Mimo", "Microcitadine", 840, 1900, 30, 0.86, 0.77, 1.04], ["Rocade", "Compacte", 950, 2450, 35, 0.93, 0.86, 0.98], ["Cala", "Coupé", 1110, 3400, 44, 1, 0.97, 0.82], ["Zénith R", "Piste", 1230, 4200, 52, 1.06, 1, 0.76], ["Médora", "Grand tourisme", 1580, 4650, 51, 1.05, 1.12, 0.88], ["Foudre V10", "Supercar", 1290, 5100, 59, 1.09, 1, 0.71], ["Tassili", "Baroudeur", 1940, 3800, 35, 1.07, 1.04, 1.32], ["Boreal", "SUV", 1760, 3600, 39, 1.03, 1.11, 1.27], ["Tribu", "Monospace", 1520, 2800, 36, 1, 1.1, 1.18], ["Estacade", "Break", 1380, 2660, 38, 1, 1.08, 1.05], ["Rancher", "Pick-up", 1820, 3500, 36, 1.03, 1.19, 1.18], ["Colis", "Fourgon haut", 1970, 3100, 32, 1.09, 1.21, 1.58], ["Navette 71", "Minibus", 2150, 3550, 35, 1.09, 1.28, 1.55], ["Compteur", "Taxi", 1130, 2320, 34, 0.97, 0.96, 1], ["Agave 73", "Rétro", 1060, 1840, 29, 0.97, 1.04, 0.98], ["Éclat 4R", "Rallye", 1060, 3650, 43, 0.95, 0.89, 0.92], ["Consul", "Limousine", 1900, 3900, 43, 1.06, 1.35, 1.04], ["Balise", "Dépanneuse", 2200, 3700, 32, 1.11, 1.31, 1.21], ["Ionis", "Électrique", 1620, 4800, 47, 1.01, 1.02, 0.95], ["Tempête GT", "Fastback", 1450, 4400, 53, 1.04, 1.07, 0.88], ["Marché", "Utilitaire", 2070, 3650, 33, 1.07, 1.09, 1.42], ["Relais", "Assistance", 2240, 4080, 37, 1.07, 1.09, 1.46], ["Orbite S", "Propulsion", 1350, 4800, 54, 1.03, 1, 0.94], ["Piste Nord", "Intégrale", 1440, 4250, 47, 1.03, 1.04, 1.07]];
const bikes=[["Luma 50", "Scooter", 112, 260, 17], ["Ventura", "Maxi-scooter", 158, 465, 26], ["Pastel", "Rétro", 139, 335, 22], ["Sauterelle", "Motocross", 151, 645, 34], ["Kef 450", "Enduro", 184, 685, 37], ["Noroît", "Trail", 226, 780, 40], ["Braise", "Roadster", 190, 865, 44], ["Vélia", "Sportive", 202, 1050, 53], ["Vortex R", "Superbike", 208, 1260, 61], ["Fauve", "Cruiser", 287, 930, 38], ["Route 81", "Touring", 312, 980, 42], ["Silex 650", "Scrambler", 201, 735, 36], ["Impulsion", "Hyperbike", 184, 1680, 82]];
const planes=[["Plume", "Monomoteur", 24, 10, 1], ["Loop", "Voltige", 35, 8, 1], ["Alizé", "Bimoteur", 40, 15, 2], ["Caravane", "Transport", 45, 21, 2], ["Écume", "Hydravion", 28, 12, 1], ["Ellipse", "Jet privé", 58, 14, 0], ["Horizon 90", "Avion de ligne", 65, 24, 0], ["Flèche", "Aile delta", 76, 11, 0], ["Baladin", "Biplan", 26, 9, 1], ["Libellule", "Hélicoptère léger", 21, 8, -1], ["Kestrel", "Hélicoptère tactique", 30, 12, -1], ["Atlas Duo", "Double rotor", 36, 16, -1]];

export {cars,bikes,planes,forge19,carProfiles19,paints19};
