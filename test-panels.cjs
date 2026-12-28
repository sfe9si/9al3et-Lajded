const fs=require('fs'),zlib=require('zlib'),assert=require('assert'),{createCanvas}=require('@napi-rs/canvas');
const html=fs.readFileSync('docs/index.html','utf8'),s=zlib.gunzipSync(Buffer.concat(html.match(/medina-\w+.bin/g).map(f=>fs.readFileSync('docs/'+f)))).toString()
const start=s.indexOf('const library=',s.indexOf('const scultaWorks'))+14
const library=JSON.parse(s.slice(start,s.indexOf(', cache=new Map()',start)))
const document={createElement:()=>createCanvas(1,1)}
class ki{constructor(x){this.image=x}}
class aI{constructor(o){Object.assign(this,o)}}
class iI{setAttribute(k,v){this[k]=v}computeBoundingSphere(){}}
class qI{constructor(p){this.array=p;assert(p.every(Number.isFinite))}}
const panel=eval(s.slice(s.indexOf(' // Aircraft sheet joints.'),s.indexOf(' function mount(parent,key'))+';makePanels')
for(let j=0;j<12;j++){
 const key='2-'+j,b=panel(key),{geo,mat,stats}=b
 assert.strictEqual(b,panel(key))
 assert(geo.position.array.length===geo.normal.array.length&&geo.position.array.length*2===geo.uv.array.length*3)
 console.log(key,stats,Math.max(...geo.uv.array))
 assert(stats.body===240&&stats.wing===(j===8?16:j<9?8:0)&&stats.fin===4&&stats.stabilizer===4)
 assert(geo.uv.array.every(x=>x>=0&&x<=1))
 for(let idx=0;idx<240*6;idx+=6){const v=[1,3,5].map(n=>geo.uv.array[idx+n]);assert(Math.max(...v)-Math.min(...v)<.04)}
}
