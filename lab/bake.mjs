import {Compiler} from 'inkjs/full'
import i18n from 'i18next'
import fs from 'node:fs'
import {NodeIO} from '@gltf-transform/core'
import {KHRDracoMeshCompression} from '@gltf-transform/extensions'
import {draco} from '@gltf-transform/functions'
import draco3d from 'draco3d'
const io=new NodeIO().registerExtensions([KHRDracoMeshCompression]).registerDependencies({
 'draco3d.encoder':await draco3d.createEncoderModule(),
 'draco3d.decoder':await draco3d.createDecoderModule()
})
const doc=await io.read('phone.glb')
await doc.transform(draco({quantizePosition:14}))
const bytes=await io.writeBinary(doc)
fs.writeFileSync('phone.drc.glb',bytes)
const model=await io.readBinary(bytes)
const parts=model.getRoot().listMeshes()[0].listPrimitives().map(p=>[p.getMaterial().getName(),Array.from(p.getAttribute('POSITION').getArray(),x=>Math.round(x*10000)),Array.from(p.getIndices().getArray())])
if(parts.length!==4)throw Error('materials')
fs.writeFileSync('phone.json',JSON.stringify(parts))
const strings=JSON.parse(fs.readFileSync('lines.json'))
await i18n.init({fallbackLng:false,resources:Object.fromEntries(['fr','ar'].map((lang,i)=>[lang,{translation:Object.fromEntries(Object.entries(strings).map(([k,v])=>[k,v[i]]))}]))})
const ink=fs.readFileSync('last.ink','utf8')
function walk(path=[]){
 const s=new Compiler(ink).Compile()
 for(const n of path){s.ContinueMaximally();s.ChooseChoiceIndex(n)}
 const id=s.ContinueMaximally().trim()
 const label=key=>['fr','ar'].map(lng=>{if(!i18n.exists(key,{lng}))throw Error(key);return i18n.t(key,{lng})})
 return {id,text:label(id),choices:s.currentChoices.map(({text,index})=>[label(text),walk([...path,index])])}
}
fs.writeFileSync('last.json',JSON.stringify(walk()))
console.log('Draco GLB',bytes.length,parts.map(p=>p[0]))
