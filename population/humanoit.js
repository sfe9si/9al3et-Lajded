// Excerpts from azakhary/humanoit 36021fae83065b0112b2a4b4ccc165bb79826857
// src/character/morph.js, src/math/mesh.js and src/skin/tone.js. Exports scoped locally.
function morph(rest, starts, channels, vectors, knobs, destination = new Float32Array(rest.length)) {
  const F = Math.fround

  for (let i = 0; i + 1 < starts.length; i++) {
    const base = 3 * i
    let x = 0
    let y = 0
    let z = 0

    for (let j = starts[i]; j < starts[i + 1]; j++) {
      const weight = knobs[channels[j]]
      const offset = 3 * j
      x = F(x + F(weight * vectors[offset]))
      y = F(y + F(weight * vectors[offset + 1]))
      z = F(z + F(weight * vectors[offset + 2]))
    }

    destination[base] = rest[base] + x
    destination[base + 1] = rest[base + 1] + y
    destination[base + 2] = rest[base + 2] + z
  }

  return destination
}

// All runtime geometry uses right-handed, Y-up coordinates and faces +Z.
function normals(positions, triangles, out=new Float32Array(positions.length)) {
  out.fill(0)
  accumulate(positions,triangles,out)
  for(let i=0;i<out.length;i+=3)normalize(out,i)
  return out
}

// Offsets are the unique XYZ starts of *all* corners in triangles.
// Scratch outside the patch is neither read nor cleared.
function patchNormals(positions,triangles,offsets,out) {
  for(let j=0;j<offsets.length;j++){
    const i=offsets[j]
    out[i]=out[i+1]=out[i+2]=0
  }
  accumulate(positions,triangles,out)
  for(let j=0;j<offsets.length;j++)normalize(out,offsets[j])
  return out
}

function accumulate(positions,triangles,out) {
  for (let k=0;k<triangles.length;k+=3) {
    const i=3*triangles[k], j=3*triangles[k+1], l=3*triangles[k+2]
    const ax=positions[j]-positions[i], ay=positions[j+1]-positions[i+1], az=positions[j+2]-positions[i+2]
    const bx=positions[l]-positions[i], by=positions[l+1]-positions[i+1], bz=positions[l+2]-positions[i+2]
    const x=ay*bz-az*by, y=az*bx-ax*bz, z=ax*by-ay*bx
    out[i]+=x; out[i+1]+=y; out[i+2]+=z
    out[j]+=x; out[j+1]+=y; out[j+2]+=z
    out[l]+=x; out[l+1]+=y; out[l+2]+=z
  }
}
function normalize(out,i) {
  const x=out[i], y=out[i+1], z=out[i+2]
  const inv=1/(Math.sqrt(x*x+y*y+z*z)||1)
  out[i]*=inv; out[i+1]*=inv; out[i+2]*=inv
}

// Hand-picked endpoints in display RGB. Horizontal motion goes from rose
// to gold. Depth runs from light to dark, on the same base color used by the
// whole character. The optical profile and local edits remain independent.
const bands=[
  [[250,215,213],[253,228,189]],
  [[225,162,156],[233,185,125]],
  [[175,109,100],[187,132,72]],
  [[103,59,59],[121,77,38]],
  [[36,23,29],[48,31,17]]
]
const bound=x=>Math.min(1,Math.max(0,x))
const mix=(a,b,t)=>a+t*(b-a)
function row(depth){
  const offset=bound(depth)*(bands.length-1),i=Math.min(bands.length-2,Math.floor(offset))
  return bands[i].map((edge,k)=>edge.map((v,j)=>mix(v,bands[i+1][k][j],offset-i)))
}
const hex=rgb=>'#'+rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')
function toneSwatch(warmth,depth){
  if(!Number.isFinite(warmth)||!Number.isFinite(depth))throw Error('Invalid tone coordinates')
  const [a,b]=row(depth)
  return hex(a.map((v,j)=>mix(v,b[j],bound(warmth))))
}

