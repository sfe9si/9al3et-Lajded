// Original adult street extras. Metres, Y up, +Z forward.
function person(id){
 if(!Number.isInteger(id)||id<1||id>12000)throw RangeError('1–12000')
 let seed=id*7319
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(roll()*a.length)]
 const k=id-1,group=Math.floor(k/100),female=group%2,haircut=Math.floor(group/2)%5,style=Math.floor(group/10)%6,access=group>=60
 const skin=parseInt(toneSwatch(.19+.55*roll(),.21+.48*roll()).slice(1),16)
 const hair=pick([0x241b18,0x161417,0x30211a,0x362920,0x5e4635,0x4c423e])
 const palette=[0x145864,0x804134,0xb07429,0x30465b,0x435541,0x232531,0xe5d5ba,0x884958,0x165580,0x437c74]
 const white=0xf6eee0,ink=0x181c24,top=style===0?(roll()<.5?ink:white):pick(palette)
 const accent=style===0?(top===ink?white:ink):pick([0xffd597,white,0xc8dbe6])
 const denim=pick([0x223347,0x435675,0x343334,0x8b765e,0x1a2230,0x4e5549])
 const shoe=pick([ink,0x6b4232,white,0x872d25])
 const p=[],indices=[],colors=[],joints=[],weights=[],starts=[],channels=[],vectors=[],bones=[]
 const h=roll()*2-1,width=roll()*2-1,head=roll()*2-1,jaw=roll()*2-1,nose=roll()*2-1
 const knobs=[h-(female?.46:0),width,head,jaw,nose,roll()*2-1]
 const limb=female?.211:.242,H=female?.179:.191
 function delta(x,y,z){
  const face=Math.min(1,Math.max(0,(y-1.48)*14)),mid=Math.max(0,1-Math.abs(y-1.61)/.059)
  return [[0,y*.078,0],[x*.153*(1-face),0,z*.22*(1-face)],[x*.117*face,0,z*.065*face],[x*.19*mid,0,0],[0,0,y>1.61&&y<1.69&&z>.098&&Math.abs(x)<.021?(z-.098)*.47:0],[0,Math.max(0,y-1.53)*.09,0]]
 }
 function bone(name,parent,x,y,z){
  const at=[x,y,z]
  delta(x,y,z).forEach((v,k)=>v.forEach((d,j)=>at[j]+=d*knobs[k]))
  bones.push({name,parent,at});return bones.length-1
 }
 const pelvis=bone('Hips',-1,0,.908,0),spine=bone('Spine',pelvis,0,1.011,0),neck=bone('Neck',spine,0,1.465,0),face=bone('Head',neck,0,1.54,0)
 const cache=new Map()
 function vertex(x,y,z,c,b){
  starts.push(channels.length)
  delta(x,y,z).forEach((v,k)=>{if(v[0]||v[1]||v[2]){channels.push(k);vectors.push(...v)}})
  p.push(x,y,z)
  if(!cache.has(c))cache.set(c,[16,8,0].map(s=>Math.round(255*((c>>s&255)/255)**2.2)))
  colors.push(...cache.get(c),255)
  const [i,j,w]=typeof b==='number'?[b,0,255]:b
  joints.push(i,j,0,0);weights.push(w,255-w,0,0)
 }
 // Ring rows contain elevation, half-width, depth radius, centre and optional tint/joints.
 function loft(b,c,rows,n=12){
  let q=p.length/3
  for(let r=0;r<rows.length;r++){
   const [y,w,d,x=0,z=0,t=c,j=b]=rows[r]
   for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n
    vertex(x+w*Math.sin(a),y,z+d*Math.cos(a),t,j)
    const a0=q+r*n+i,a1=q+r*n+(i+1)%n
    if(r)indices.push(a0-n,a1-n,a0,a0,a1-n,a1)
   }
  }
  const end=q+(rows.length-1)*n
  for(let i=1;i<n-1;i++)indices.push(q,q+i+1,q+i,end,end+i,end+i+1)
 }
 function oval(b,c,x,y,z,w,a,d,n=8){
  loft(b,c,[-.96,-.55,.12,.72,.98].map(v=>[y+v*a,w*Math.sqrt(1-v*v),d*Math.sqrt(1-v*v),x,z]),n)
 }
 const short=style<3,coat=style===4
 const hem=coat?.777:.91
 loft(pelvis,denim,[[.828,.156,.091],[.894,H,.126],[1.017,H-.012,.108]])
 const waist=female?.134:.158
 const torso=[[hem,H+.016,.131],[hem+.035,H+.016,.132],[1.04,H-.01,.117],[1.135,waist,.113],[1.257,H,.136,0,.009],[1.335,H+.011,.133,0,.014],[1.405,limb-.01,.109],[1.443,limb-.041,.081],[1.477,.078,.074]]
 if(style===0||style===3){
  torso.splice(4,2);for(let j=0;j<4;j++)torso.splice(4+j*2,0,[1.159+j*.061,waist+.008+j*.012,.12+j*.005,0,.005,accent],[1.182+j*.061,waist+.014+j*.012,.123+j*.005,0,.006,accent])
 }
 loft(spine,top,torso,16)
 loft(neck,skin,[[1.407,.069,.066],[1.491,.054,.057],[1.574,.059,.058,0,-.008]])
 loft(spine,style===5?accent:top,[[1.45,.101,.087],[1.48,.085,.079],[1.499,.07,.07]],14)
 if(style===2||coat)for(let i=0;i<4;i++)oval(spine,accent,0,1.18+i*.063,[.122,.145,.151,.143][i],.006,.006,.004,5)
 if(style===5)oval(spine,top,0,1.423,-.086,.139,.091,.087)
 const skull=[[1.537,.029,.042,0,.042],[1.552,.053,.065,0,.027],[1.582,.072,.084,0,.009],[1.625,.082,.097],[1.657,.086,.096],[1.685,.087,.103],[1.737,.082,.092,0,-.006],[1.778,.054,.066,0,-.009],[1.79,.021,.029]]
 loft(face,skin,skull,18)
 loft(face,skin,[[1.614,.008,.01,0,.098],[1.623,.017,.019,0,.101],[1.635,.011,.024,0,.103],[1.675,.007,.009,0,.096]],8)
 oval(face,0x854b40,0,1.587,.094,.024,.004,.003)
 for(const side of [-1,1]){
  oval(face,skin,.086*side,1.633,-.003,.014,.026,.016)
  const X=.035*side
  oval(face,0xc6a08b,X,1.656,.09,.019,.008,.006)
  oval(face,white,X,1.656,.095,.013,.004,.002)
  oval(face,0x30201c,X,1.656,.097,.005,.005,.002)
  oval(face,hair,X,1.671,.097,.021,.004,.004)
  if(access&&style%2===1)oval(face,ink,X,1.655,.101,.03,.017,.006)
 }
 if(access&&style%2===1)oval(face,ink,0,1.66,.11,.012,.003,.003)
 if(haircut!==4||female){
  const rise=[.008,.029,.015,.045,.014][haircut]
  loft(face,hair,[[1.699,.09,.105,0,-.005],[1.74,.094,.109,0,-.005],[1.775+rise,.075,.09,haircut===1?.019:0,-.004],[1.8+rise,.036,.056,0,-.008]],16)
  oval(face,hair,0,1.673,-.065,.082,.101,.049,12)
  if(female&&haircut<3)oval(face,hair,0,1.561,-.099,.101,.188,.06,12)
  if(female&&haircut===3)oval(face,hair,0,1.737,-.121,.065,.062,.063)
 }
 if(!female&&haircut%2===1)loft(face,hair,[[1.52,.024,.038,0,.04],[1.55,.062,.065,0,.029],[1.575,.075,.087,0,.01]],14)
 if(access&&style%2===0){
  loft(face,top,[[1.701,.097,.115],[1.758,.098,.115],[1.807,.068,.09],[1.82,.026,.043]])
  oval(face,top,0,1.703,.108,.096,.009,.075,12)
 }
 for(const s of [-1,1]){
  const label=s>0?'Left':'Right',x=.101*s
  const thigh=bone(label+'UpLeg',pelvis,x,.904,0),shin=bone(label+'Leg',thigh,x,.49,.014),foot=bone(label+'Foot',shin,x,.101,0)
  loft(thigh,denim,[[.083,.062,.067,x,0,denim,shin],[.132,.066,.075,x,0,denim,shin],[.33,.079,.086,x,-.009,denim,shin],[.474,.074,.075,x,.012,denim,[shin,thigh,188]],[.52,.076,.083,x,.012,denim,[shin,thigh,64]],[.696,.09,.097,x],[.846,.096,.109,x*.93],[.928,.086,.105,x*.86]])
  loft(foot,shoe,[[.003,.07,.137,x,.054,white],[.034,.072,.14,x,.054,white],[.046,.072,.138,x,.054],[.078,.067,.131,x,.05],[.119,.063,.08,x,.002],[.136,.061,.066,x]],12)
  const upper=bone(label+'Arm',spine,s*limb,1.383,0),lower=bone(label+'ForeArm',upper,s*(limb+.052),1.094,0),hand=bone(label+'Hand',lower,s*(limb+.064),.861,.04)
  const a=s*limb,b=a+s*.05,d=a+s*.064,cloth=short?skin:top
  loft(upper,top,[[.837,.036,.039,d,.047,cloth,lower],[.9,.041,.05,d,.036,cloth,lower],[1.028,.055,.063,b,.006,cloth,lower],[1.095,.054,.056,b,0,cloth,[upper,lower,128]],[1.185,.063,.071,a+s*.04,0,cloth],[1.19,.071,.078,a+s*.04,0,short?accent:top],[1.221,.072,.078,a+s*.034],[1.345,.077,.092,a],[1.406,.065,.075,a-s*.02],[1.438,.038,.049,a-s*.041]],10)
  oval(hand,skin,d,.804,.058,.034,.077,.047)
  oval(hand,skin,d-.022*s,.811,.093,.018,.041,.019,6)
 }
 starts.push(channels.length)
 const positions=morph(p,starts,channels,vectors,knobs),ix=Uint16Array.from(indices)
 return {id,positions,ix,normal:normals(positions,ix),colors:Uint8Array.from(colors),joints:Uint8Array.from(joints),weights:Uint8Array.from(weights),bones,style,female,haircut}
}
