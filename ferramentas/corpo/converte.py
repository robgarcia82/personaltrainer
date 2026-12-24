import sys,json,struct,io,zlib
sys.path.insert(0,sys.path[0])
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.optimize import minimize_scalar
from glb import *
S=__file__.rsplit('/',1)[0]+'/' if '/' in __file__ else './';OUT=sys.argv[1]
j,bi,le=abre(S+'corpo.glb');a=j['meshes'][0]['primitives'][0];at=a['attributes']
P0=le(at['POSITION']);N0=le(at['NORMAL']);J0=le(at['JOINTS_0']).astype(int);W0=le(at['WEIGHTS_0']);F0=le(a['indices']).reshape(-1,3).astype(int)
nomes=[j['nodes'][k]['name'].replace('mixamorig:','') for k in j['skins'][0]['joints']];M=mundo(j);JP={n:M[k][:3,3] for n,k in zip(nomes,j['skins'][0]['joints'])}
# solda os vértices repetidos pelas costuras da textura
_,ini,inv=np.unique(np.round(P0,5),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();P=P0[ini];nv=len(P)
Nn=np.zeros((nv,3));np.add.at(Nn,inv,N0);Nn/=np.linalg.norm(Nn,axis=1)[:,None]+1e-9
W=np.zeros((nv,len(nomes)));W[np.arange(nv)[:,None],J0[ini]]+=0
for c in range(4):np.add.at(W,(np.arange(nv),J0[ini,c]),W0[ini,c])
W/=W.sum(1)[:,None];F=inv[F0];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
w=lambda *n:sum(W[:,nomes.index(x)] for x in n)
un=lambda v:v/np.linalg.norm(v);perp=lambda v,e:v-e*(v@e);vec=lambda *x:np.array(x,float)
O={};ordem=[]
def quadro(nome,o,y,z,L=1):y=un(y);z=un(perp(z,y));O[nome]=dict(nome=nome,o=o.tolist(),x=np.cross(y,z).tolist(),y=y.tolist(),z=z.tolist(),L=float(L));ordem.append(nome)
Y,Z=vec(0,1,0),vec(0,0,1);sm=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
ZT=-.035;OMB=1.425;base=vec(0,OMB-.47,ZT)
for n in('pelve','cintura','peito'):quadro(n,base if n!='cintura' else base+Y*.17,Y,Z)
nuca=vec(0,1.51,-.05);quadro('pescoco',base+Y*.47,nuca-(base+Y*.47),Z,np.linalg.norm(nuca-base-Y*.47));quadro('cabeca',nuca+Y*.17,Y,Z)
Q={'pelve':w('Hips'),'cintura':w('Spine'),'peito':w('Spine1','Spine2'),'pescoco':w('Neck'),'cabeca':w('Head','HeadTop_End','Bone_019','headfront')}
ombros={}
for s,n,L in((-1,'D','Right'),(1,'E','Left')):
    o=vec(s*.185,OMB,-.045);cot=JP[L+'ForeArm']+vec(0,0,0);pu=JP[L+'Hand'];ombros[s]=(o,cot,pu)
    est=vec(s*.02,OMB,ZT+.02);quadro('clav'+n,est,o-est,Z,np.linalg.norm(o-est));Q['clav'+n]=w(L+'Shoulder')
    y1=cot-o;l1=np.linalg.norm(y1)
    for k in('bracoA','braco','bracoC'):quadro(k+n,o,y1,Z,l1)
    t=(P-o)@un(y1)/l1;A=w(L+'Arm');c1=sm((t-.05)/.4);c2=sm((t-.5)/.4);Q['bracoA'+n]=A*(1-c1);Q['braco'+n]=A*c1*(1-c2);Q['bracoC'+n]=A*c1*c2
    y2=un(pu-cot);l2=np.linalg.norm(pu-cot);zf=np.cross(np.array(O['bracoC'+n]['x']),y2)
    for k in('ante','anteB','anteC'):quadro(k+n,cot,y2,zf,l2)
    t=(P-cot)@y2/l2;A=w(L+'ForeArm');c1=sm((t-.1)/.4);c2=sm((t-.5)/.4);Q['ante'+n]=A*(1-c1);Q['anteB'+n]=A*c1*(1-c2);Q['anteC'+n]=A*c1*c2
    H=L+'Hand';k1={f:JP[H+f+'1'] for f in('Index','Middle','Ring','Pinky')};hd=(k1['Middle']+k1['Ring'])/2-pu;pol=un(perp(un(k1['Index']-k1['Pinky']),un(hd)))
    quadro('mao'+n,pu,hd,np.cross(un(hd),pol)*s,np.linalg.norm(hd));Q['mao'+n]=w(H);px=pol*s
    for f,G in(('ind','Index'),('med','Middle'),('ane','Ring'),('min','Pinky')):
        A=w(*[H+G+str(i) for i in range(1,5)]);p1,p4=JP[H+G+'1'],JP[H+G+'4'];e=un(p4-p1);meu=A>.6
        T=((P[meu]-p1)@e).max()-.007;cur=[p1+(JP[H+G+str(i)]-p1) for i in range(1,5)]
        def em(d):# ponto a `d` metros da raiz, pela linha dos ossos do arquivo
            ac=0
            for q in range(3):
                l=np.linalg.norm(cur[q+1]-cur[q])
                if d<=ac+l or q==2:return cur[q]+un(cur[q+1]-cur[q])*(d-ac)
                ac+=l
        nos=[em(T*x) for x in(0,.44,.75,1)];t=((P-p1)@e)/T
        for i in range(3):quadro(f+str(i)+n,nos[i],nos[i+1]-nos[i],np.cross(px,un(nos[i+1]-nos[i])),np.linalg.norm(nos[i+1]-nos[i]))
        a0,b,c=sm((t+.12)/.24),sm((t-.34)/.2),sm((t-.66)/.18);Q['mao'+n]=Q['mao'+n]+A*(1-a0);Q[f+'0'+n]=A*a0*(1-b);Q[f+'1'+n]=A*a0*b*(1-c);Q[f+'2'+n]=A*a0*b*c
    A=w(*[H+'Thumb'+str(i) for i in range(1,5)]);r=JP[H+'Thumb1']+vec(0,.022,-.018);ip=JP[H+'Thumb4'];meu=A>.6;tip=ip+un(ip-JP[H+'Thumb3']);d=un(ip-JP[H+'Thumb3']);tip=ip+d*(((P[meu]-ip)@d).max()-.008);zp=np.array(O['mao'+n]['z'])
    quadro('pol1'+n,r,ip-r,zp,np.linalg.norm(ip-r));quadro('pol2'+n,ip,tip-ip,zp,np.linalg.norm(tip-ip));t=(P-r)@un(ip-r)/np.linalg.norm(ip-r);u=(P-ip)@d;a0=sm((t-.05)/.4);b=sm((u+.008)/.016)
    Q['mao'+n]=Q['mao'+n]+A*(1-a0);Q['pol1'+n]=A*a0*(1-b);Q['pol2'+n]=A*a0*b
    q=vec(s*.098,OMB-.49,-.036);jo=vec(s*.12,.525,-.038);pe=vec(s*.15,.088,-.075);fr=Z
    quadro('coxa'+n,q,jo-q,fr,np.linalg.norm(jo-q));quadro('canela'+n,jo,pe-jo,fr,np.linalg.norm(pe-jo));quadro('pe'+n,pe,-Y,vec(s*.1,0,1))
    Q['coxa'+n]=w(L+'UpLeg');Q['canela'+n]=w(L+'Leg');Q['pe'+n]=w(L+'Foot',L+'ToeBase',L+'Toe_End','Bone_013' if s>0 else 'Bone_007')
B=np.stack([Q[n] for n in ordem],1);print('ossos',len(ordem),'soma',B.sum(1).min(),B.sum(1).max())
# suaviza os pesos pela vizinhança: a pele dobra em curva, sem degrau. Mais no quadril, nada nos dedos
from scipy.sparse import coo_matrix,diags
e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);G=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(nv,nv)).tocsr();G.data[:]=1;G=diags(1/np.asarray(G.sum(1)).ravel())@G
bracos=sum(w(L+x) for L in('Left','Right') for x in('ForeArm','Hand'))+sum(W[:,i] for i,n in enumerate(nomes) if 'Hand' in n and len(n)>10)
quad=np.exp(-((P[:,1]-.95)/.13)**2)*(bracos<.05);tx0=np.where(bracos>.5,0,.35);NQ=int(sys.argv[2]) if len(sys.argv)>2 else 40
for i in range(NQ):
    r=np.maximum(quad*.9,tx0 if i<8 else 0)[:,None];B=B*(1-r)+(G@B)*r
ix=np.argsort(-B,1)[:,:4];pw=np.take_along_axis(B,ix,1);pw/=pw.sum(1)[:,None];qw=np.round(pw*255).astype(int);qw[:,0]+=255-qw.sum(1)
# coordenada de cada ponto nas imagens de frente e de costas: tronco e pernas direto; o braço gira no ombro
def figura(nome):
    im=np.asarray(Image.open(S+nome+'.png').convert('RGB')).astype(float);m=im.max(2)>60;l,_=nd.label(m);t=nd.sum(m,l,range(1,l.max()+1));m=l==1+np.argmax(t);ys,xs=np.where(m);return im,m,(ys.min(),ys.max())
imf,mf,yf=figura('mapa-f');imc,mc,yc=figura('mapa-c')
def eixo(m,y):# centro: meio da cabeça
    f=m[y[0]:y[0]+int((y[1]-y[0])*.1)];return np.where(f)[1].mean()
cf,cc=eixo(mf,yf),eixo(mc,yc);Hh=820;Wh=512;X0,X1=-.56,.56
def recorta(im,y,c,flip,ordem):
    esc=(y[1]-y[0])/1.8;gy,gx=np.mgrid[0:Hh,0:Wh];X=X0+(gx+.5)/Wh*(X1-X0);YY=(1-(gy+.5)/Hh)*1.8;co=[y[1]-YY*esc,c+(X if not flip else -X)*esc]
    return np.stack([nd.map_coordinates(im[...,k],co,order=ordem,mode='nearest') for k in range(im.shape[2])],-1) if im.ndim==3 else nd.map_coordinates(im,co,order=ordem,mode='nearest')
MF,MC=recorta(mf.astype(float),yf,cf,False,1)>.5,recorta(mc.astype(float),yc,cc,True,1)>.5
br={s:w(*[('Left' if s>0 else 'Right')+x for x in('Arm','ForeArm','Hand')])+sum(W[:,i] for i,n in enumerate(nomes) if n.startswith(('Left' if s>0 else 'Right')+'Hand') and len(n)>9) for s in(-1,1)}
def uv(ang,k=1):
    U=P[:,:2].copy()
    for s in(-1,1):
        o=ombros[s][0][:2];t=ang*s;R=np.array([[np.cos(t),np.sin(t)],[-np.sin(t),np.cos(t)]]);U+=((P[:,:2]-o)@R.T*k+o-P[:,:2])*np.clip(br[s],0,1)[:,None]
    return U
def fora(U,m):
    gx=((U[:,0]-X0)/(X1-X0)*Wh).astype(int).clip(0,Wh-1);gy=((1-U[:,1]/1.8)*Hh).astype(int).clip(0,Hh-1);return (~m)[gy,gx].mean()
mel=min((fora(uv(np.radians(a),k),MF)+fora(uv(np.radians(a),k),MC),a,k) for a in np.arange(-4,14,.5) for k in(.92,.95,.98,1,1.03));print('braço gira',mel);U=uv(np.radians(mel[1]),mel[2])
CORES={'f':[((255,0,0),1),((0,0,255),3),((0,255,0),4),((255,255,0),5),((255,0,255),6),((128,128,128),12),((255,255,255),0)],'c':[((255,0,0),7),((0,0,255),8),((0,255,0),9),((255,255,0),10),((255,0,255),11),((0,255,255),14),((128,128,128),13),((255,255,255),0)]}
def ids(im,m,y,c,flip,q):
    r=recorta(im,y,c,flip,1);C=np.array([x[0] for x in CORES[q]],float);I=np.array([x[1] for x in CORES[q]]);d=((r[...,None,:]-C)**2).sum(-1);i=I[d.argmin(-1)]
    ok=nd.binary_erosion(m,iterations=3)&(d.min(-1)<900)&nd.binary_erosion(nd.maximum_filter(i,3)==nd.minimum_filter(i,3));k=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);return i[tuple(k)]
def alisa(i,sg=3.5):
    n=np.unique(i);return n[np.argmax([nd.gaussian_filter((i==x).astype(np.float32),sg) for x in n],0)]
IF,IC=ids(imf,MF,yf,cf,False,'f'),ids(imc,MC,yc,cc,True,'c')
gy,gx=np.mgrid[0:Hh,0:Wh];X=X0+(gx+.5)/Wh*(X1-X0);YY=(1-(gy+.5)/Hh)*1.8
IF[(IF==1)&(YY>1.335+.25*abs(X))]=2;IF[(IF==5)&(abs(X)>.088)]=0
# dorsal: as fibras de baixo saem da coluna em diagonal até a crista ilíaca; o meio da lombar é fáscia
IC[(IC==7)&((YY<1.07)|(abs(X)<.018+np.clip(1.25-YY,0,1)*.42))]=0
cos=lambda I,p:np.median([YY[:,x][I[:,x]==p].max() for x in range(Wh) if abs(X[0,x])<.1 and (I[:,x]==p).any()])
print('cós',cos(IF,12),cos(IC,13));CO=(cos(IF,12)+cos(IC,13))/2
for I,p in((IF,12),(IC,13)):I[(abs(X)<.2)&(abs(YY-CO)<.04)&(YY<=CO)]=p;I[(I==p)&(YY>CO)]=0
IF,IC=alisa(IF),alisa(IC)
def relevo(nome,m,flip):
    im=np.asarray(Image.open(S+nome+'.png').convert('L')).astype(float);bg=im[:60].mean();mm=nd.binary_fill_holes(abs(im-bg)>14);l,_=nd.label(mm);t=nd.sum(mm,l,range(1,l.max()+1));mm=l==1+np.argmax(t);ys=np.where(mm)[0];y=(ys.min(),ys.max());c=eixo(mm,y)
    r=recorta(im,y,c,flip,1);k=nd.binary_erosion(recorta(mm.astype(float),y,c,flip,1)>.9,iterations=3);pano=nd.binary_dilation(np.isin(IF if nome=='frente' else IC,[12,13]),iterations=3);r[pano]=0;k&=~pano;g=nd.gaussian_filter(r*k,16)/(nd.gaussian_filter(k.astype(float),16)+1e-3);q=np.where(k,r/(g+1e-3),1);q=np.where(k,q,1);q=1+(q-1)*np.clip(nd.distance_transform_edt(k)/8,0,1);return np.clip(q*128,40,190)
RF,RC=relevo('frente',MF,False),relevo('costas',MC,True)
DX=abs(X)-.13;coxa=(abs(X)<.3)&(YY<.95);IF[coxa&(YY>.4)]=0;IF[(abs(X)<.3)&(YY<.965-1.3*np.clip(.17-abs(X),0,1))&(YY>.58+9*DX**2)]=6
IC[(abs(X)<.3)&(YY<1.075)&(YY>.6)&(IC!=7)]=0;IC[(abs(X)<.3)&(YY>.835)&(YY<CO-.03-.9*np.clip(.05-abs(X),0,1))]=13;IC[(abs(X)<.3)&(YY<=.835)&(YY>.59+8*DX**2)]=11
IF[(IF==3)&(abs(X)>.2)]=15;IC[(IC==8)&(abs(X)>.2)]=15
IF[IF==12]=0;IF,IC=alisa(IF,5),alisa(IC,5)
# vértices na ordem em que os triângulos os usam: comprime melhor
vis=np.full(nv,-1);k=0;adj=np.argsort(P[F].mean(1)[:,1],kind='stable');F=F[adj]
for v in F.ravel():
    if vis[v]<0:vis[v]=k;k+=1
od=np.argsort(np.where(vis<0,nv+1,vis))[:k];F=vis[F];E=2.
# de que desenho (frente ou costas) cada ponto tira a cor: a normal, suavizada; nas pernas, a posição em volta do osso
fr=Nn[:,2].copy()
for i in range(12):fr=.4*fr+.6*(G@fr)
eixoz=np.interp(P[:,1],[.09,.525,.93],[-.075,-.038,-.036]);perna=np.clip((.98-P[:,1])/.06,0,1)*np.clip((P[:,1]-.12)/.05,0,1)*(bracos<.05);fr=fr*(1-perna)+np.clip((P[:,2]-eixoz)/.05+.25,-1,1)*perna
pos=np.zeros((k,4),'<i2');pos[:,3]=np.round(np.clip(fr[od]*4,-1,1)*32767);pos[:,:3]=np.round(P[od]/E*32767);nor=np.zeros((k,4),'i1');nor[:,:3]=np.round(Nn[od]*127)
# distância até a borda da bermuda (medida na textura do modelo): interpolada, a borda sai lisa
cosa=(P[:,2]+.022)/np.hypot(P[:,0],P[:,2]+.022).clip(1e-3);sd=np.minimum(1.0375-.012*cosa-P[:,1],P[:,1]-.711);sd[(br[-1]+br[1]>.3)|(abs(P[:,0])>.24)]=-1;nor[:,3]=np.round(np.clip(sd[od]/.05,-1,1)*127)
uvq=np.stack([(U[od,0]-X0)/(X1-X0),U[od,1]/1.8],1).clip(0,1);uvq=np.round(uvq*65535).astype('<u2')
partes={'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':uvq.tobytes(),'osso':ix[od].astype('u1').tobytes(),'peso':qw[od].astype('u1').tobytes(),'tri':F.astype('<u2').tobytes()}
def dif(a):# diferenças por coluna, com os bytes de cada coluna juntos
    a=a.reshape(len(a),-1);u=a.astype('<u2') if a.dtype.itemsize==2 else a.view('u1');d=u.copy();d[1:]=u[1:]-u[:-1];return b''.join(d[:,c].tobytes() if d.dtype.itemsize==1 else (d[:,c]&255).astype('u1').tobytes()+(d[:,c]>>8).astype('u1').tobytes() for c in range(d.shape[1]))
import gzip
cima=lambda a:(lambda u:np.concatenate([u[:1],u[1:]-u[:-1]]).tobytes())(a[::-1].astype('u1'))# de baixo para cima, como a placa lê; cada linha guarda a diferença para a anterior
T=F.astype(np.int64);mx=np.maximum.accumulate(np.concatenate([[-1],T.ravel()]))[:-1]+1;tr=(mx-T.ravel()).astype('<u2')# distância até o próximo vértice novo
bl={'pos':dif(pos),'nor':dif(nor),'uv':dif(uvq),'osso':dif(ix[od].astype('u1')),'peso':dif(qw[od].astype('u1')),'tri':(tr&255).astype('u1').tobytes()+(tr>>8).astype('u1').tobytes(),'ids':cima(np.concatenate([IF,IC],1)),'rel':cima((np.concatenate([RF,RC],1)//4).astype('u1'))}
corpo=b'';tab={}
for n,x in bl.items():tab[n]=[len(corpo),len(x)];corpo+=x
info=json.dumps(dict(escala=E,n=k,tri=len(F),mapa=[2*Wh,Hh],ossos=[{q:([round(t,5) for t in v] if isinstance(v,list) else v) for q,v in O[n].items()} for n in ordem],partes=tab)).encode()
arq=gzip.compress(struct.pack('<I',len(info))+info+corpo,9,mtime=0);open(OUT,'wb').write(arq)
print({n:len(zlib.compress(x,9)) for n,x in bl.items()},'arquivo',len(arq))
