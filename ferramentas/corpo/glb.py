# Leitor de GLB: devolve json, e uma função que lê cada accessor
import json,struct,sys
import numpy as np
T={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def abre(f):
    b=open(f,'rb').read();assert b[:4]==b'glTF';i=12;j=None;bi=b''
    while i<len(b):
        n,t=struct.unpack('<II',b[i:i+8]);c=b[i+8:i+8+n];i+=8+n
        if t==0x4E4F534A:j=json.loads(c)
        elif t==0x004E4942:bi=c
    def le(k):
        a=j['accessors'][k];v=j['bufferViews'][a['bufferView']];d=T[a['componentType']];n=N[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride',0);tam=np.dtype(d).itemsize*n
        if s and s!=tam:
            r=np.stack([np.frombuffer(bi,d,n,o+q*s) for q in range(a['count'])])
        else:r=np.frombuffer(bi,d,a['count']*n,o).reshape(a['count'],n)
        r=r.astype(np.float64) if d==np.float32 else r
        if a.get('normalized'):r=r/np.iinfo(d).max
        return r
    return j,bi,le
def mundo(j):
    M={}
    def loc(n):
        if 'matrix' in n:return np.array(n['matrix'],float).reshape(4,4).T
        m=np.eye(4);x,y,z,w=n.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
        m[:3,:3]=R*np.array(n.get('scale',[1,1,1]));m[:3,3]=n.get('translation',[0,0,0]);return m
    def anda(i,p):
        M[i]=p@loc(j['nodes'][i])
        for c in j['nodes'][i].get('children',[]):anda(c,M[i])
    for r in j['scenes'][j.get('scene',0)]['nodes']:anda(r,np.eye(4))
    return M
if __name__=='__main__':
    j,bi,le=abre(sys.argv[1]);M=mundo(j)
    print('extensões',j.get('extensionsUsed'));print('malhas',[(m.get('name'),[(p['attributes'],j['accessors'][p['indices']]['count']//3) for p in m['primitives']]) for m in j['meshes']])
    print('imagens',[(im.get('mimeType'),j['bufferViews'][im['bufferView']]['byteLength']) for im in j.get('images',[])]);print('animações',len(j.get('animations',[])))
    for s in j.get('skins',[]):
        for k in s['joints']:print(j['nodes'][k].get('name'),np.round(M[k][:3,3],3).tolist())
