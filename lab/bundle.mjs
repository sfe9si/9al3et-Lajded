import {build} from 'esbuild'
import fs from 'node:fs'
const {metafile}=await build({entryPoints:['tour.mjs'],format:'iife',globalName:'SfaxTour',outfile:'tour.js',minify:true,bundle:true,metafile:true})
const names=[...new Set(Object.keys(metafile.inputs).filter(p=>p.startsWith('node_modules/')).map(p=>p.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)/)[1]))]
fs.writeFileSync('licenses.txt',names.map(n=>n+'\n'+fs.readFileSync('node_modules/'+n+'/LICENSE','utf8')).join('\n'))
