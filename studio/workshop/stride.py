"""Retarget BoneDry world-space link tracks to the Humanoit sagittal plane."""
import json, math, struct, sys
from pathlib import Path

raw = Path(sys.argv[1]).read_bytes()
size, = struct.unpack_from('<I', raw, 12)
doc = json.loads(raw[20:20+size])
anim = doc['animations'][0]
def read(index):
    a = doc['accessors'][index]
    v = doc['bufferViews'][a['bufferView']]
    offset = 28+size+v.get('byteOffset',0)+a.get('byteOffset',0)
    n = {'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
    return [struct.unpack_from('<'+'f'*n,raw,offset+i*v.get('byteStride',4*n)) for i in range(a['count'])]

tracks = {}
for ch in anim['channels']:
    t = ch['target']
    if t['path']=='translation':
        tracks[doc['nodes'][t['node']]['name']] = read(anim['samplers'][ch['sampler']]['output'])

# Project the ankle trajectory onto the shorter leg lengths of the target mesh.
result = {}
for suffix,side in [('_L','Left'),('_R','Right')]:
    foot = tracks['foot'+suffix]
    shoulder = tracks['upper_arm'+suffix]
    elbow = tracks['forearm'+suffix]
    assert len(foot)==31
    for i,(x,y,z) in enumerate(foot):
        ahead = x * .92
        # Same phase, opposite foot gives the floor reference for each side.
        lift = min(.09,max(0,y-tracks['foot'+('_R' if suffix=='_L' else '_L')][i][1]))
        hip = .414
        shin = .389
        down = min(.795-lift, math.sqrt((hip+shin)**2-ahead**2))
        bend = math.acos(max(-1,min(1,(down**2+ahead**2-hip**2-shin**2)/(2*hip*shin))))
        upper = -math.atan2(ahead,down)-math.atan2(shin*math.sin(bend), hip+shin*math.cos(bend))
        swing = math.atan2(shoulder[i][0]-elbow[i][0],shoulder[i][1]-elbow[i][1])
        for name,value in [('UpLeg',upper),('Leg',bend),('Foot',-upper-bend),('Arm',swing),('ForeArm',-.25-.12*abs(swing))]:
            result.setdefault(side+name,[]).append(round(value,6))
for values in result.values():
    values[-1]=values[0]
    assert all(math.isfinite(v) and abs(v)<2 for v in values)
Path('godot/step.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
