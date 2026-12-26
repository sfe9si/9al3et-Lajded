if(id===21||id===22){
 const rescue=id===22;
 _I.color.set(rescue?0xf1eae0:0x14577c);
 part(_I,0,.72,.83,1.91,1.38,2.62);
 part(ink,0,1.44,.83,1.96,.08,2.7);
 for(let side of [-1,1]){
   part(rescue?0xae3926:0xecc57a,side*.964,.65,.83,.02,.15,2.61);
   part(glass,side*.96,1.03,.96,.02,.41,1.85);
   part(metal,side*.79,1.52,.83,.06,.09,2.44);
   part(glass,side*.46,.99,2.151,.79,.55,.04);
   part(ink,side*.14,.52,2.17,.115,.04,.04);
 }
 if(rescue)for(let side of [-1,1])part(side<0?0xf57420:0x2470bb,side*.34,1.56,-.33,.65,.14,.18)
}
if(id===23||id===24){
 _I.color.set(id===23?0x852e39:0xd98226);
 for(const side of [-1,1]){
   part(ink,.59*side,.45,-1.32,.19,.04,.76);
   part(ink,.936*side,-.16,0,.12,.15,2.52);
   part(metal,.64*side,.55,1.78,.065,.35,.092);
   tube(extra,metal,.67*side,-.15,2.05,.078,.27);
 }
 part(ink,0,.74,1.78,1.92,.07,.34);
 if(id===24)for(let j=-2;j<=2;j++)tube(extra,white,j*.27,.18,-2.18,.113,.09)
}
