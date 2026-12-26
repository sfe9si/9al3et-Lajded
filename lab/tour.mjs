import {createActor,createMachine} from 'xstate'
import KDBush from 'kdbush'
import {Easing} from '@tweenjs/tween.js'

// Use the same 2 m walkway graph as the investigation. Cache pair costs.
export function create(places,atlas) {
 const stops=[4,6,7,5], index=new KDBush(stops.length)
 for(const i of stops)index.add(...places[i].slice(1))
 index.finish()
 const machine=createMachine({initial:'idle',states:{
   idle:{on:{START:'running'}}, running:{on:{STOP:'idle',FINISH:'complete',TIMEOUT:'expired'}},
   complete:{on:{START:'running'}},expired:{on:{START:'running'}}
 }})
 const actor=createActor(machine).start()
 const costs=new Map()
 function distance(a,b){
   if(a>=0&&costs.has(a*10+b))return costs.get(a*10+b)
   const line=atlas.path(...(a<0?origin:places[a].slice(1)),...places[b].slice(1))
   const d=line.length?line.slice(1).reduce((s,[x,z],i)=>s+Math.hypot(x-line[i][0],z-line[i][1]),0):Infinity
   if(a>=0)costs.set(a*10+b,d)
   return d
 }
 let origin,route=[],elapsed=0
 const send=type=>actor.send({type}), active=()=>actor.getSnapshot().matches('running')
 return {
   active, get next(){return route[0]}, get count(){return 4-route.length},
   get seconds(){return Math.ceil(90-elapsed)},
   get pulse(){return 1+.24*Easing.Sinusoidal.InOut(Math.abs(elapsed%2-1))},
   stop(){send('STOP')},
   start(x,z){
     origin=[x,z]
     let best=Infinity
     function search(from,left,path,total){
       if(total>=best)return
       if(!left.length){best=total;route=path;return}
       for(const i of left)if(i!==5||left.length===1)
         search(i,left.filter(j=>i!==j),path.concat(i),total+distance(from,i))
     }
     search(-1,stops,[],0)
     if(!Number.isFinite(best))return false
     elapsed=0;send('START');return true
   },
   step(x,z,dt){
     if(!active())return
     elapsed+=dt
     if(elapsed>=90){send('TIMEOUT');return 'timeout'}
     if(!index.within(x,z,3.6).some(k=>stops[k]===route[0]))return
     route.shift()
     if(route.length)return 'next'
     send('FINISH');return 'done'
   }
 }
}
