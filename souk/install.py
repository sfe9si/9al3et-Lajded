"""Instance painted Sculta parts on existing surfaces, preserving gameplay anchors."""
from pathlib import Path

def add_district(s):
 def sub(old,new):
  nonlocal s
  assert s.count(old)==1,(old,s.count(old))
  s=s.replace(old,new)
 def before(old,new):sub(old,new+'\n'+old)
 def span(a,b,new):
  nonlocal s
  assert s.count(a)==1,a
  start=s.index(a)
  s=s[:start]+new+s[s.index(b,start):]
 before(' for(const [name,[coord,groups]] of Object.entries(data)){',' Object.assign(data,'+Path('souk/district.json').read_text()+');')
 before('function balcony(x,y,wide){',"""function trimPart(key,x,y,z,w=1,h=1,d=1){
     part(kit.mat,x,y,z,w,h,d,0,kit.geo[key])
    }""")
 before('part(cream,x,y,.42,W,.19,.94);',"""trimPart('balcony',x,y-.214,.34,W/2.44)
     if(wide&&seed%3===2)trimPart('line',x,y+1.58,.72)
 """)
 span('      part(0xa15034,x+.49','     }\n    }\n    for(let {u,next,i}',"      trimPart('planter',x+.49,y+.106,.55)\n")
 before('part(cream,door,.095,.2,1.42,.18,.47);',"""trimPart('entry',door,1.28,.158)
        trimPart('knocker',door+.28*sx,1.23,.114)
        trimPart(id%6===1?'roller':'shopFrame',px,1.19,.141)
        if(i===0&&id%3===0)trimPart('downpipe',u+2.81,1.65,.222)
 """)
 sub('if(style%3!==2)for(let d of [-1,1])flat(shutters,wx+d*.985,wy,.09,.432,hh,trim);',"""if(floor<=3){
        trimPart('sash',wx,wy,.185,1,hh/1.76)
        if(floor===1&&style%3===2)trimPart('canopy',wx,y+1.208,.147)
        if(style%3!==2)for(let d of [-1,1])trimPart(['shutterjade','shutterblue','shutterclay'][style%3===1?2:id%2],wx+d*.985,wy,.126,1,hh/1.76)
       }else if(style%3!==2)for(let d of [-1,1])flat(shutters,wx+d*.985,wy,.09,.432,hh,trim);""")
 before("if(near&&seed%3===1)kit.batch", """if(near){
     kit.batch(put,'parapet',cx,h+.076,cz,0,width,1,width)
     kit.batch(put,['collector','waterTank','dish','ventRoof'][seed%4],cx-width*.30,h+.08,cz+width*.29,style*Math.PI/2)
     if(seed%2)kit.batch(put,'aerial',cx+width*.29,h+.08,cz-width*.31)
    }""")
 before('for(let J=0;J<24;J++){let L=(J+.5)*$I/24',"""for(const side of [-1,1]){
    kit.batch(Z,'voussoirs',y,3.05,side*1.917,side===1?0:Math.PI,R/2.7,R/2.7,1)
    kit.batch(Z,'keyStone',y,3.05+R+.105,side*2.03,side===1?0:Math.PI)
   }""")
 before('for(let y=-10;y<=10;y++)k(y,8.72',"""for(const x of [-10,-3.5,3.5,10])for(const side of [-1,1]){
   kit.batch(Z,'pilaster',x,2.78,side*1.984,side===1?0:Math.PI)
   kit.batch(Z,'bracket',x,4.50,side*1.85,side===1?0:Math.PI)
 }
 for(const side of [-1,1])for(let j=0;j<8;j++)for(let t=.5;t<18;t+=1.18)
   kit.batch(Z,'wallCap',side*(21+j*18)-9+t,8.41,0)
 """)
 sub("kit.batch(Z,'post',x,.03,2.52)","kit.batch(Z,'bollard',x,.03,2.52)")
 span('Z(x,y,3,R,.09,6,.09,16777215','Z(O,y,6,R+2,.55,.2,.85)',"kit.batch(Z,'lampPost',y,0,R),")
 sub('Z(O,y,6,R+2,.55,.2,.85)','Z(O,y,5.86,R+2,.49,.046,.74)')
 span('for(let L=-3;L<=3;L++)Z(O,y+L,1.26','hI(-26,22);',"""kit.batch(Z,'machine',y+1.66,1.168,R)
 for(let j=0;j<4;j++)kit.batch(Z,'bottle',y-.83+j*.18,1.169,R+.29)
 kit.batch(Z,'bread',y-1.63,1.17,R+.19)
 for(let shift of [-3,0,3]){
  const u=y+shift
  D(u,.42,R+6,.98,.84,.98)
  kit.batch(Z,'table',u,.008,R+6)
  kit.batch(Z,'coffee',u-.19,.859,R+6)
  kit.batch(Z,'coffee',u+.19,.859,R+6.15)
  kit.batch(Z,'cards',u,.86,R+5.78)
  for(const side of [-1,1]){
   kit.batch(Z,'stool',u+side,.008,R+6,-side*Math.PI/2)
   D(u+side,.51,R+6,.45,1,.45)
  }
 }
}""")
 before('D(y,.56,R,2.87,1.12,1.16)',"""kit.batch(Z,'scales',y-.68,1.212,R+.03)
 kit.batch(Z,'bottle',y+1.15,1.22,R+.12)
 """)
 before("kit.batch(Z,j%2?'awningRed'", """if(j<2){
   for(const s of [-1,1]){
    kit.batch(Z,'folded',shop.x+s*1.5,1.046,shop.z-1.98)
    for(let j=0;j<8;j++)kit.batch(Z,'hanger',shop.x+s*2.27,1.50,shop.z-1.26+.31*j)
   }
  }else{
   kit.batch(Z,'tools',shop.x-2.72,2.24,shop.z-2.47)
   kit.batch(Z,'helmet',shop.x-1.67,1.046,shop.z-1.92)
   kit.batch(Z,'jack',shop.x+.47,1.046,shop.z-1.96)
   kit.batch(Z,'cabinet',shop.x+3.18,.056,shop.z+.41,-Math.PI/2)
   D(shop.x+3.18,.556,shop.z+.41,.62,1.03,1.19)
  }
 """)
 before("for(const x of [-3.5,3.5,-10,10]){","""kit.batch(Z,'dolly',-30.22,.036,23.37)
 D(-30.22,.57,23.58,.69,1.12,.56)
 """)
 sub('for(let z=-300;z<=300;z+=15)put(beacon,570+side*16,.23,z,.35,.23,.35);',"""for(let z=-300;z<=300;z+=15){
   kit.batch(put,'runway',570+side*16,.06,z)
   put(beacon,570+side*16,.495,z,.143,.055,.139)
  }""")
 before('put(0xa2a8a8,681,6,z,34,12,47);',"""for(const d of [-1,1]){
   kit.batch(put,'hangarDoor',663.30,4.59,z+10*d,-Math.PI/2)
   kit.batch(put,'safety',662.83,.065,z+19.54*d)
   kit.batch(put,'ventRoof',681,12.46,z+13*d)
  }""")
 span('n(J,9920827,0,0,0,.84,.84,.84);','y2.push([R,J])',"kit.add(J,'trunk',0,0,0,.87,.933,.912);")
 sub('window.test={fx,','window.test={loadBlock:(x,z)=>HA(sI(x,0,z)),fx,')
 return s
