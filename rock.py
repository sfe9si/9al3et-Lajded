import numpy as np,json,base64
from PIL import Image
from io import BytesIO
d=json.load(open('boulder_01_1k.gltf'));data=open('boulder_01.bin','rb').read()
def arr(k):
 a=d['accessors'][k];v=d['bufferViews'][a['bufferView']]
 return np.frombuffer(data,{5126:'f',5125:'I',5123:'H'}[a['componentType']],count=a['count']*[3,3,2,1][k],offset=v.get('byteOffset',0)).reshape(a['count'],-1)
p,n,uv,ind=map(arr,range(4))
ids,inv=np.unique(np.floor(p*49).astype(int),axis=0,return_inverse=True)
inv=inv.reshape(-1)
tri=inv[ind].reshape(-1,3)
tri=tri[(tri[:,0]!=tri[:,1])&(tri[:,2]!=tri[:,0])&(tri[:,1]!=tri[:,2])]
def enc(a):return base64.b64encode(a).decode()
def avg(a):return np.array([np.bincount(inv,x)/np.bincount(inv) for x in a.T],dtype='f').T.copy()
p,n,uv=map(avg,[p,n,uv]);uv[:,1]=1-uv[:,1]
print(p.shape,tri.shape)
def tex(s):
 out=BytesIO();Image.open('boulder_01_'+s+'_1k.jpg').resize((512,512)).save(out,'WEBP',quality=83);return 'data:image/webp;base64,'+enc(out.getvalue())
json.dump([enc(a) for a in [p,n,uv,tri.astype('H')]]+[tex('diff'),tex('nor_gl')],open('scan.json','w'))
