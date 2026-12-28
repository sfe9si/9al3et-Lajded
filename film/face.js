 // MakeHuman hm08, CC0. Bind the head to the same animated neck and morph channels.
 const [xyz,faces]=headModel,offset=p.length/3
 for(let i=0;i<xyz.length;i+=3){
   const x=xyz[i]*.0001,y=xyz[i+1]*.0001,z=xyz[i+2]*.0001
   const lip=z>.093&&Math.abs(x)<.026&&Math.abs(y-1.58)<.006
   vertex(x,y,z,lip?0x93554c:skin,face)
 }
 for(const index of faces)indices.push(offset+index)
 for(const side of [-1,1]){
   const x=.0323*side
   oval(face,0xe9d8c4,x,1.6534,.0699,.0137,.0134,.0137,12)
   oval(face,0x492d20,x,1.6534,.0825,.0059,.006,.0019,12)
   oval(face,0x1c1514,x,1.6534,.084,.0028,.003,.0009)
   oval(face,white,x-.0014,1.6552,.0854,.0008,.0008,.0004)
   oval(face,hair,x,1.671,.086,.020,.0027,.0049,12)
   if(access&&style%2===1)oval(face,ink,x,1.655,.101,.03,.017,.006)
 }
 if(access&&style%2===1)oval(face,ink,0,1.66,.11,.012,.003,.003)
