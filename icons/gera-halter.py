# Desenha o ícone do app. Uso: python3 icons/gera-halter.py b 2304 saida.png (precisa de numpy e Pillow); depois reduza para 180, 192 e 512.
import numpy as np,sys
from PIL import Image
F=np.float32
def n(v):return v/np.linalg.norm(v,axis=-1,keepdims=True)
def lin(h):c=np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],F);return c**2.2
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
# eixo do halter, olhando um pouco para uma das pontas
V=sys.argv[1];S=int(sys.argv[2]);out=sys.argv[3]
AX=n(np.array([.70,.56,.44] if V!='c' else [.80,.42,.43],F))
# (centro, meia largura, raio, cor)
DISCOS=[(.57,.115,.64,0),(.825,.10,.50,1),(1.035,.075,.35,2)]
EST={
 'a':dict(fundo=('#D8FF3E','#A9E000'),cores=['#141516','#1D1F21','#2A2C2F'],barra='#FFFFFF',aspero=.42),
 'b':dict(fundo=('#2B2D2A','#070807'),cores=['#C8FF00','#9CCB12','#6A8A12'],barra='#F4F6F8',aspero=.40),
 'c':dict(fundo=('#2A2C28','#060706'),cores=['#C6FF00','#C6FF00','#C6FF00'],barra='#C9CDD2',aspero=.38)}[V]
def cil(x,r,c,w,R,q):
    dx=np.abs(x-c)-w+q;dr=r-R+q
    return np.minimum(np.maximum(dx,dr),0)+np.hypot(np.maximum(dx,0),np.maximum(dr,0))-q
def mapa(p,mat=False):
    x=p@AX;r=np.sqrt(np.maximum((p*p).sum(-1)-x*x,0));ax=np.abs(x)
    ds=[]
    for c,w,R,_ in DISCOS:
        d=cil(ax,r,c,w,R,.034)
        # sulco fino em volta da face
        d=np.maximum(d,.016-np.hypot(np.abs(ax-c)-w,r-R*.84))
        # rebaixo na face, como anilha de verdade
        ds.append(d)
    cabo=cil(ax,r,0,.52,.118+.022*np.cos(np.clip(x/.48,-1,1)*np.pi/2)**2,.02)
    anel=cil(ax,r,.455,.045,.185,.02)
    ponta=cil(ax,r,1.10,.045,.155,.03)
    ds+= [np.minimum(np.minimum(cabo,anel),ponta)]
    D=np.stack(ds,-1)
    return (D.min(-1),D.argmin(-1)) if mat else D.min(-1)
def normal(p):
    e=.0012;g=[]
    for i in range(3):
        d=np.zeros(3,F);d[i]=e;g.append(mapa(p+d)-mapa(p-d))
    return n(np.stack(g,-1))
def marcha(o,d,maxt,passos=90):
    t=np.zeros(len(o),F);viva=np.ones(len(o),bool);bate=np.zeros(len(o),bool)
    for _ in range(passos):
        i=np.where(viva)[0]
        if not len(i):break
        s=mapa(o[i]+d[i]*t[i,None]);h=s<.0008;bate[i[h]]=True;t[i]+=np.where(h,0,s);viva[i[h]]=False;viva[t>maxt]=False
    return t,bate
def caixa_luz(r,dirl,larg,suave):return ss(np.cos(larg+suave),np.cos(larg),r@n(np.array(dirl,F)))
def ambiente(r,suave):
    y=r[:,1]
    base=.07+.22*ss(-.4,1,y)
    k=caixa_luz(r,(-.55,.9,.75),.42,.18+suave)*3.4
    k+=caixa_luz(r,(.95,.25,.35),.22,.16+suave)*1.5
    k+=caixa_luz(r,(-.95,-.1,-.15),.25,.2+suave)*1.3
    k+=caixa_luz(r,(.1,-.9,.5),.30,.35+suave)*.25
    return base+k
W=S
yy,xx=np.mgrid[0:W,0:W].astype(F);u=((xx+.5)/W-.5)*2;v=-((yy+.5)/W-.5)*2
cam=np.array([0,0,7.2],F);d=n(np.stack([u*.183,v*.183,-np.ones_like(u)],-1)).reshape(-1,3).astype(F);o=np.broadcast_to(cam,d.shape).astype(F)
f0,f1=map(lin,EST['fundo'])
raio=np.hypot(u+.25,v-.45).reshape(-1,1)
cor=f0+(f1-f0)*ss(0,1.75,raio)
# sombra macia no fundo, um plano atrás do halter
L=n(np.array([-.45,.95,1.05],F))
tp=(-0.95-cam[2])/d[:,2];pf=o+d*tp[:,None]
occ=np.zeros(len(d),F);t=np.full(len(d),.05,F);m=np.ones(len(d),F)
for _ in range(70):
    s=mapa(pf+L*t[:,None]);m=np.minimum(m,np.clip(.5+s/(t*.34+.02)*.5,0,1));t+=np.clip(s*.5,.02,.12)
m=m*m*(3-2*m);forca=.62 if V=='a' else .75
cor=cor*(1-forca*(1-m[:,None]))
t,b=marcha(o,d,12)
i=np.where(b)[0];p=o[i]+d[i]*t[i,None];nn=normal(p);_,mt=mapa(p,True);D=d[i]
cores=np.stack([lin(EST['cores'][q]) for q in range(3)]+[lin(EST['barra'])]);alb=cores[mt];metal=(mt==3)
ao=np.ones(len(i),F)
for k in range(1,7):
    h=.045*k*1.3;ao-=np.maximum(h-mapa(p+nn*h),0)*(1.5/ (1.35**k))
ao=np.clip(ao,.12,1)
sh=np.ones(len(i),F);ts=np.full(len(i),.03,F)
for _ in range(34):
    s=mapa(p+nn*.004+L*ts[:,None]);sh=np.minimum(sh,np.clip(.5+s/(ts*.16+.004)*.5,0,1));ts+=np.clip(s,.015,.2)
sh=sh*sh*(3-2*sh)
dif=np.clip(nn@L,0,1)*sh
r=D-2*(D*nn).sum(-1,keepdims=True)*nn;fr=np.clip(1+(D*nn).sum(-1),0,1)**5
amb=(.22+.30*ss(-1,1,nn[:,1]))*ao
fundoref=(f0*.35 if V=='a' else np.array([.02,.025,.015],F))
c1=alb*(dif*1.05+amb)[:,None]+ (ambiente(r,.30)*(.055+.6*fr)*ao)[:,None]+fundoref*(ss(.2,-1,nn[:,1])*ao*.6)[:,None]
c2=alb*(ambiente(r,.05)*(.8+.2*fr)*(.35+.65*ao))[:,None]+(fundoref*(.12 if V=='a' else .5))*(ao)[:,None]
cor[i]=np.where(metal[:,None],c2,c1)
cor=cor*(1.0) ;cor=np.where(cor>.8,.8+(1-np.exp(-(cor-.8)*2.2))*.2,cor)
img=(np.clip(cor,0,1)**(1/2.2)*255+.5).astype(np.uint8).reshape(W,W,3)
Image.fromarray(img).save(out)
