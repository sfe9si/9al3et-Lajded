import React,{useMemo,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas} from '@react-three/fiber'
import {CameraControls,Grid} from '@react-three/drei'
import {EffectComposer,Bloom} from '@react-three/postprocessing'
import {BlendFunction} from 'postprocessing'
import CustomShaderMaterial from 'three-custom-shader-material'
import * as THREE from 'three'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import GUI from 'lil-gui'
import Stats from 'stats.js'
import {getGPUTier} from '@pmndrs/detect-gpu'
import scene from './scene.json'
import parts from './phone.json'
import Camera from 'camera-controls'
const sample=import.meta.glob('./node_modules/@pmndrs/detect-gpu/dist/benchmarks/*.json')
document.body.innerHTML=`<a href="./">← Atelier technique</a><h1>Dernier appel</h1><p id="gpu">Analyse graphique…</p><div style="display:grid;gap:15px;grid-template-columns:repeat(auto-fit,minmax(min(100%,350px),1fr))"><div id="model" style="height:440px;background:#17242c"></div><div style="height:440px;isolation:isolate" id="map"></div></div><p id="caption"></p><p>Les tracés partent du point de test de Bab Diwan. Les carrés gris indiquent les obstacles de la grille piétonne. Sélectionne un repère pour voir le trajet.</p>`
const map=L.map('map',{crs:L.CRS.Simple,minZoom:0,maxZoom:6,attributionControl:false}).setView([-20,0],2)
const canvas=document.createElement('canvas');canvas.width=canvas.height=111
const ctx=canvas.getContext('2d')
ctx.fillStyle='#15272c';ctx.fillRect(0,0,111,111);ctx.fillStyle='#42545a'
scene.grid.forEach((row,z)=>row.forEach((v,x)=>{if(v)ctx.fillRect(x,z,1,1)}))
L.imageOverlay(canvas.toDataURL(),[[-111,-111],[111,111]]).addTo(map)
const path=L.polyline([],{color:'#6fe8c5',weight:4}).addTo(map)
function draw(i){
 const points=scene.routes[i].map(([x,z])=>[-z,x])
 path.setLatLngs(points)
 const metres=points.slice(1).reduce((s,[z,x],j)=>s+Math.hypot(z-points[j][0],x-points[j][1]),0)
 document.querySelector('#caption').textContent=scene.places[i][0]+' · '+metres+' m sur la grille'
}
scene.places.forEach(([s,x,z],i)=>L.circleMarker([-z,x],{radius:7,color:'#f8c45e',fillOpacity:1}).addTo(map).bindTooltip(s).on('click',()=>draw(i)))
draw(7)
const gui=new GUI({title:'Cabine • Bab Diwan'})
const settings={soleil:2.4,bloom:.38}
if(innerWidth<700)gui.close();const stats=new Stats();stats.dom.style.position='absolute';document.body.append(stats.dom)
function clock(){stats.update();requestAnimationFrame(clock)}clock()
function Model(){
 const [sun,setSun]=useState(settings.soleil),[bloom,setBloom]=useState(settings.bloom)
 React.useEffect(()=>{gui.add(settings,'soleil',0,5).onChange(setSun);gui.add(settings,'bloom',0,2).onChange(setBloom);return ()=>gui.destroy()},[])
 const pieces=useMemo(()=>parts.map(([key,v,i])=>{
   const g=new THREE.BufferGeometry()
   g.setAttribute('position',new THREE.Float32BufferAttribute(v.map(x=>x/10000),3));g.setIndex(i);g.computeVertexNormals()
   return <mesh geometry={g} key={key}><CustomShaderMaterial baseMaterial={THREE.MeshStandardMaterial}
    color={{steel:'#bfc6cc',rubber:'#1a2025',glass:'#91ffdd',vermilion:'#cb381f'}[key]}
    roughness={.46} metalness={key==='steel'?.7:.15} emissive={key==='glass'?'#59fad4':'#000'} emissiveIntensity={2.3}
    fragmentShader={'void main(){csm_DiffuseColor.rgb *= 0.98+0.02*fract(sin(dot(gl_FragCoord.xy,vec2(11.3,37.5)))*43758.5);}'}/></mesh>
 }),[])
 return <Canvas camera={{position:[1.1,.62,2.8],fov:43}}>
 <hemisphereLight intensity={1.2}/><directionalLight position={[2,4,3]} intensity={sun}/>
 <group position={[0,-.9,0]}>{pieces}<Grid args={[10,10]} cellSize={.25} sectionColor="#477b75" fadeDistance={7}/></group>
 <CameraControls minDistance={.45} maxDistance={7} mouseButtons={{left:Camera.ACTION.ROTATE,right:Camera.ACTION.TRUCK,middle:Camera.ACTION.DOLLY,wheel:Camera.ACTION.DOLLY}}/>
 <EffectComposer><Bloom intensity={bloom} blendFunction={BlendFunction.ADD} luminanceThreshold={.95}/></EffectComposer>
 </Canvas>
}
createRoot(document.querySelector('#model')).render(<Model/>)
getGPUTier({override:{loadBenchmarks:async f=>{
 const item=Object.entries(sample).find(([key])=>key.endsWith('/'+f))
 return item?(await item[1]()).default:[]
}}}).then(r=>document.querySelector('#gpu').textContent='GPU · '+r.type+' / '+r.tier+'　·　Glisse pour tourner la cabine')
