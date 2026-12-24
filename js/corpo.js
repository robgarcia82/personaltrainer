// O corpo do boneco: uma malha com esqueleto (modelos/corpo-1.bin) que veste a pose de boneco.js.
// `Motor3D.monta` dá a posição das articulações; aqui ela vira a posição de cada osso da malha, e a
// placa de vídeo dobra a pele. O arquivo nasce em ferramentas/corpo (ver PROJETO.md).
(()=>{
const{V,MUSCULOS}=Motor3D,ARQUIVO="modelos/corpo-1.bin",F=3.4;
const cruz=V.x,neg=a=>V.m(a,-1);
// Quadro de um osso: origem, eixo y ao longo dele, z para a frente dele, comprimento
const Q=(o,y,z,L)=>{y=V.n(y);z=V.n(V.perp(z,y));return{o,x:cruz(y,z),y,z,L:L==null?1:L};};
const doSeg=(q,L)=>{const y=[q[1],q[5],q[9]],z=[q[2],q[6],q[10]],xi=[q[0],q[4],q[8]];return Q(neg(V.s(V.s(V.m(xi,q[12]),V.m(y,q[13])),V.m(z,q[14]))),y,z,L);};
const gira=(v,e,a)=>{const c=Math.cos(a),s=Math.sin(a);return V.s(V.s(V.m(v,c),V.m(cruz(e,v),s)),V.m(e,V.p(e,v)*(1-c)));};
const meio=(A,B,t,o)=>Q(o||V.mix(A.o,B.o,t),V.mix(A.y,B.y,t),V.mix(A.z,B.z,t));
// Leva `v` pela menor rotação que põe `a` em cima de `b`
const menor=(v,a,b)=>{const e=cruz(a,b),s=Math.hypot(...e),c=V.p(a,b);return s<1e-5?v:gira(v,V.m(e,1/s),Math.atan2(s,c));};
const angulo=(a,b,e)=>Math.atan2(V.p(cruz(a,b),e),V.p(a,b));

const BACIA=[5,19].map(g=>g*Math.PI/180);// quanto a bacia fica para trás do tronco: em pé e com o quadril a 90°
// Quadros de todos os ossos na pose. `B`: os quadros de repouso, que dão as medidas
function ossos(M,B){
  const R={},A=doSeg(M.seg[0]),C=doSeg(M.seg[1]),H=doSeg(M.seg[2]);
  // A bacia não gira presa ao tronco: quanto mais o quadril dobra, mais ela fica para trás. Sem isso a
  // lombar cava em todo exercício inclinado. O quadril é a média das duas pernas
  const dobra=[5,6].reduce((t,i)=>{const y=doSeg(M.seg[i]).y;return t+Math.max(0,Math.atan2(V.p(y,A.z),-V.p(y,A.y)))/2;},0),bacia=-(BACIA[0]+(BACIA[1]-BACIA[0])*Math.min(1,dobra/1.6));
  const pv=Q(A.o,gira(A.y,A.x,bacia),gira(A.z,A.x,bacia));
  R.pelve=pv;R.cintura=meio(pv,C,.5,V.mix(V.s(A.o,V.m(pv.y,.17)),V.s(A.o,V.m(A.y,.17)),.5));R.peito=C;
  const nuca=V.s(H.o,V.m(H.y,-.17)),base=V.s(C.o,V.m(C.y,.47));
  R.pescoco=Q(base,V.d(nuca,base),V.mix(C.z,H.z,.5),Math.hypot(...V.d(nuca,base)));R.cabeca=H;
  [-1,1].forEach((s,l)=>{
    const m=M.m[s],n=s<0?"D":"E",br=doSeg(M.seg[3+l]),esterno=V.s(C.o,V.s(V.s(V.m(C.x,s*.02),V.m(C.y,.47)),V.m(C.z,.02)));
    R["clav"+n]=Q(esterno,V.d(m.ombro,esterno),C.z,Math.hypot(...V.d(m.ombro,esterno)));
    const y1=V.n(V.d(m.cotovelo,m.ombro)),L1=Math.hypot(...V.d(m.cotovelo,m.ombro)),dc=V.d(m.punho,m.cotovelo),L2=Math.hypot(...dc),y2=V.n(dc);
    // perto do ombro o braço só balança; a rotação em torno dele mesmo aparece até o cotovelo
    const b0=B["braco"+n],bp=B.peito,local=v=>[V.p(v,bp.x),V.p(v,bp.y),V.p(v,bp.z)],mundo=v=>V.s(V.s(V.m(C.x,v[0]),V.m(C.y,v[1])),V.m(C.z,v[2]));
    const z0=menor(mundo(local(b0.z)),mundo(local(b0.y)),y1),q=Q(m.ombro,y1,br.z,L1),q0=Q(m.ombro,y1,z0,L1),dt=angulo(q0.z,q.z,y1);
    R["bracoA"+n]=Q(m.ombro,y1,gira(q0.z,y1,dt*.25),L1);R["braco"+n]=Q(m.ombro,y1,gira(q0.z,y1,dt*.7),L1);R["bracoC"+n]=q;
    const zf=cruz(q.x,y2),f=Q(m.cotovelo,y2,Math.hypot(...zf)>.1?zf:q.z,L2),d=M.dedos.slice(l*17,l*17+17);
    const nos=[3,6,9,12].map(i=>d[i][0]),hd=V.d(V.mix(nos[1],nos[2],.5),m.punho),pol=V.n(m.pol),pn=V.m(cruz(V.n(V.perp(hd,pol)),pol),s);
    const mao=Q(m.punho,hd,pn,Math.hypot(...hd));
    // rádio e ulna: o antebraço vai girando do cotovelo até o punho
    const bf=B["ante"+n],bm=B["mao"+n],t0=angulo(bf.z,V.n(V.perp(bm.z,bf.y)),bf.y),t1=angulo(f.z,V.n(V.perp(mao.z,y2)),y2);let dg=t1-t0;while(dg>Math.PI)dg-=2*Math.PI;while(dg<-Math.PI)dg+=2*Math.PI;
    R["ante"+n]=f;R["anteB"+n]=Q(f.o,y2,gira(f.z,y2,dg*.45),L2);R["anteC"+n]=Q(f.o,y2,gira(f.z,y2,dg*.9),L2);R["mao"+n]=mao;
    const px=V.m(pol,s);// de um dedo ao outro
    ["ind","med","ane","min"].forEach((nome,i)=>{for(let j=0;j<3;j++){const c=d[3+i*3+j],e=V.d(c[1],c[0]);R[nome+j+n]=Q(c[0],e,cruz(px,V.n(e)),Math.hypot(...e));}});
    // polegar: nasce no mesmo ponto da palma que no repouso e só balança a partir dali; torcer rasgaria a pele
    const a=d[15],b=d[16],p1=B["pol1"+n],naMao=v=>[V.p(v,bm.x),V.p(v,bm.y),V.p(v,bm.z)],daMao=v=>V.s(V.s(V.m(mao.x,v[0]),V.m(mao.y,v[1])),V.m(mao.z,v[2]));
    const lr=naMao(V.d(p1.o,bm.o));lr[1]*=mao.L/bm.L;const raiz=V.s(mao.o,daMao(lr));let yp=daMao(naMao(p1.y)),zp=daMao(naMao(p1.z));
    [[raiz,a[1]],[b[0],b[1]]].forEach(([p,r],j)=>{const e=V.d(r,p),y=V.n(e);zp=menor(zp,yp,y);yp=y;R["pol"+(j+1)+n]=Q(p,e,zp,Math.hypot(...e));});
    const co=doSeg(M.seg[5+l],.44),ca=doSeg(M.seg[7+l],.43),pe=doSeg(M.seg[9+l]);
    R["coxa"+n]=co;R["canela"+n]=ca;R["pe"+n]=pe;
  });
  return R;
}
// Matriz que leva o repouso até a pose, em três linhas de quatro
function matriz(a,b,out,i){
  const k=a.L&&b.L?b.L/a.L:1,ax=[a.x,V.m(a.y,k),a.z],bx=[b.x,b.y,b.z];
  for(let r=0;r<3;r++){let t=b.o[r];for(let c=0;c<3;c++){const v=bx[0][r]*ax[0][c]+bx[1][r]*ax[1][c]+bx[2][r]*ax[2][c];out[i+r*4+c]=v;t-=v*a.o[c];}out[i+r*4+3]=t;}
}


const VERT=n=>`attribute vec4 p,n,j,w;attribute vec2 u;uniform vec4 O[${n*3}];uniform mat4 PV,LV;uniform float modo,gordo;uniform vec3 A,B,fx,fy,fz;uniform vec2 rr;
varying vec3 vp,vn;varying vec2 vu;varying vec4 vl;varying float vz,vb;
float monte(float y,float c,float l){y=(y-c)/l;return exp(-y*y);}
// Percentual de gordura (gordo, 0 a 1): afasta a pele do corpo em repouso, mais na barriga e no quadril, e alisa o desenho dos músculos
void engorda(inout vec3 p,inout vec3 n){vec3 m=p*2.;float a=abs(m.x),t=1.-smoothstep(.2,.29,a),g=max(gordo,0.),b=monte(m.y,1.1,.17)*t,q=monte(m.y,.92,.1)*t,s=monte(m.y,1.29,.075)*t;
  vec3 d=normalize(vec3(m.x,0.,(m.z+.03)*1.35)+1e-4);float f=max(d.z,0.),l=1.-abs(d.z);
  float k=b*(.034+.115*f*f+.036*l)+q*(.014+.004*l+.02*f*f+.026*max(-d.z,0.))+s*(.006+.022*f)+monte(m.y,.74,.15)*.022*(1.-smoothstep(.26,.32,a))*(1.-q);
  k+=(1.-t)*smoothstep(1.1,1.24,m.y)*.018+monte(m.y,1.5,.06)*t*.016+monte(m.y,1.58,.05)*f*.012;
  float liso=clamp(b*1.2+q+s*.75,0.,1.)*(1.-(1.-g)*(1.-g))*.94;float x=sign(m.x);vec3 e=normalize(vec3((a-.1)*x,0.,m.z+.02)+1e-4),o=mix(e,d,smoothstep(.8,.94,m.y));p+=mix(n,o,max(t,1.-smoothstep(.86,.95,m.y)))*k*g*.5;n=normalize(mix(n,normalize(d+vec3(0.,(m.y-1.05)*2.2*b,0.)),liso));}
vec4 osso(float i,vec4 q){int k=int(i+.5)*3;return vec4(dot(O[k],q),dot(O[k+1],q),dot(O[k+2],q),1.);}
void main(){vec3 P,N;
  if(modo<.5){vec3 pp=p.xyz,nn=n.xyz;if(gordo>0.)engorda(pp,nn);vec4 q=vec4(pp,1.),m=vec4(nn,0.);P=(osso(j.x,q)*w.x+osso(j.y,q)*w.y+osso(j.z,q)*w.z+osso(j.w,q)*w.w).xyz;N=(osso(j.x,m)*w.x+osso(j.y,m)*w.y+osso(j.z,m)*w.z+osso(j.w,m)*w.w).xyz;}
  else if(modo<1.5){float e=p.z;N=fx*n.x+fy*n.z+fz*n.y;P=mix(A,B,e)+(fx*n.x+fz*n.y)*mix(rr.x,rr.y,e)+fy*n.z*mix(rr.x,rr.y,e)*j.x;}
  else{P=A+fx*p.x+fy*p.y+fz*p.z;N=normalize(fx)*n.x+normalize(fy)*n.y+normalize(fz)*n.z;}
  vz=p.w;vb=n.w;vp=P;vn=N;vu=u;vl=LV*vec4(P+normalize(N)*.014,1.);gl_Position=PV*vec4(P,1.);}`;
const SOMBRA=`uniform sampler2D sombra;float fundura(vec2 u){return dot(texture2D(sombra,u),vec4(1.,1./255.,1./65025.,1./16581375.));}`;
// A pele e os equipamentos. `mapa` traz o brilho do músculo (r) e o relevo (g): metade frente, metade costas
const FRAG=`precision highp float;varying vec3 vp,vn;varying vec2 vu;varying vec4 vl;varying float vz,vb;uniform sampler2D mapa;uniform vec3 olho,w,r,v,cor;uniform float modo,clima,forca,gordo;${SOMBRA}
float claro(){vec3 q=vl.xyz/vl.w*.5+.5;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99)return 1.;float s=0.;for(int i=-1;i<=1;i++)for(int k=-1;k<=1;k++)s+=step(q.z-.0015,fundura(q.xy+vec2(float(i),float(k))*1.3/1024.));return s/9.;}
void main(){vec3 n=normalize(vn),rd=normalize(vp-olho),L1=normalize(-w*.42+v*.95-r*.75),L2=normalize(w*.35+v*.25+r*.9);
  float dif=clamp((dot(n,L1)+.3)/1.3,0.,1.),con=max(dot(n,L2),0.),ceu=.5+.5*n.y,bor=pow(1.-max(dot(n,-rd),0.),3.5),ao=1.,aceso=0.,pele=modo<.5?1.:0.;vec3 base=cor;
  if(modo<.5){vec4 m=mix(texture2D(mapa,vec2(.5+vu.x*.5,vu.y)),texture2D(mapa,vec2(vu.x*.5,vu.y)),smoothstep(-.48,.48,vz));
    aceso=m.r*(.85+.15*forca);base=mix(mix(vec3(.97,.97,.98),vec3(.17,.18,.17),smoothstep(-.02,.02,vb)),vec3(.68,1.05,0.),aceso);ao=mix(1.,clamp(m.g*2.,0.,1.15),.8-.7*(1.-(1.-max(gordo,0.))*(1.-max(gordo,0.)))-.5*min(gordo,0.));}
  dif*=mix(.45,1.,claro());
  vec3 k=base*((mix(.15,.2,pele)+mix(.24,.26,pele)*ceu)*ao+.74*dif*(.55+.45*ao)+.2*con*ao)+vec3(1.)*bor*mix(.12,.16,pele)*ao+vec3(.7,.72,.66)*clima*(bor*.4+con*.06)*ao;
  k=mix(k,vec3(.72,1.05,.02)*mix(1.,ao,.55),aceso*.42);k=k*1.12/(1.+k*.2);gl_FragColor=vec4(pow(k,vec3(.92)),1.);}`;
const FRAG_SOMBRA=`precision highp float;void main(){vec4 c=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));c-=c.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=c;}`;
const TELA_CHEIA="attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,.9999,1.);}";
// O fundo, com a sombra no chão. A cena desce para baixo da faixa livre; a luz do fundo fica onde está
const FRAG_FUNDO=`precision highp float;varying vec2 q;uniform float asp,clima,livre;uniform vec3 olho,w,r,v,centro;uniform mat4 LV;${SOMBRA}
void main(){vec2 uv=vec2(q.x*asp,q.y),c=(uv+vec2(0.,livre))/(1.-livre);vec3 rd=normalize(c.x*r+c.y*v+${F}*w);
  vec3 f=mix(vec3(.2,.2,.21),vec3(.1),smoothstep(.1,1.6,length(uv*vec2(.8,1.)-vec2(-.2,.25))));f=mix(f,vec3(.02)+vec3(.29,.29,.3)*pow(smoothstep(1.55,0.,length((uv-vec2(.62,.12))*vec2(1.,.85))),1.5),clima);
  float t=rd.y<0.?-olho.y/rd.y:99.;if(t<20.){vec3 p=olho+rd*t;vec4 l=LV*vec4(p,1.);vec3 u=l.xyz/l.w*.5+.5;float s=0.;
    if(u.x>.02&&u.x<.98&&u.y>.02&&u.y<.98)for(int i=0;i<16;i++){float a=float(i)*2.4,k=sqrt(float(i)+.5)*.0075;s+=step(fundura(u.xy+vec2(cos(a),sin(a))*k)+.002,u.z);}
    f*=1.-.6*s/16.*smoothstep(1.5,.35,length(p.xz-centro.xz));}
  gl_FragColor=vec4(pow(f,vec3(.92)),1.);}`;
// Acende os músculos: troca o número de cada ponto do mapa pelo brilho dele em `luz` (uma linha por lado do corpo)
const FRAG_ACENDE=`precision highp float;varying vec2 q;uniform sampler2D ids,relevo,luz;uniform vec2 passo;
void main(){vec2 u=q*.5+.5;float s=0.,l=step(.5,fract(u.x*2.));for(int i=-1;i<=1;i++)for(int k=-1;k<=1;k++){float m=texture2D(ids,u+vec2(float(i),float(k))*passo).r*255.;s+=texture2D(luz,vec2((m+.5)/16.,.25+.5*l)).r;}
  gl_FragColor=vec4(s/9.,texture2D(relevo,u).r,0.,1.);}`;

let dados=null,motor=null,abrindo=null;// um contexto só para o app inteiro: o iOS limita quantos podem existir
async function baixa(raiz){
  const r=await fetch(raiz+ARQUIVO);if(!r.ok)throw new Error("corpo 3D "+r.status);
  const buf=await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const n=new DataView(buf).getUint32(0,true),info=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),nv=info.n,b=q=>new Uint8Array(buf,4+n+info.partes[q][0],info.partes[q][1]);
  // os números vêm como diferença para o anterior, coluna por coluna, com os bytes separados: comprime melhor
  const abre=(q,c,T)=>{const e=b(q),r=new T(nv*c),d=T.BYTES_PER_ELEMENT===2;for(let k=0,o=0;k<c;k++){let v=0;for(let i=0;i<nv;i++){v+=d?e[o+i]|e[o+nv+i]<<8:e[o+i];r[i*c+k]=v;}o+=d?nv*2:nv;}return r;};
  const mapa=(q,vezes)=>{const r=b(q).slice(),L=info.mapa[0];for(let i=L;i<r.length;i++)r[i]+=r[i-L];if(vezes>1)for(let i=0;i<r.length;i++)r[i]*=vezes;return r;};
  const t=b("tri"),nt=info.tri*3,tri=new Uint16Array(nt);for(let i=0,m=0;i<nt;i++){const v=m-(t[i]|t[i+nt]<<8);tri[i]=v;if(v===m)m++;}
  const repouso={};info.ossos.forEach(o=>{repouso[o.nome]=o;});
  return{info,repouso,tri,pos:abre("pos",4,Int16Array),nor:abre("nor",4,Int8Array),uv:abre("uv",2,Uint16Array),osso:abre("osso",4,Uint8Array),peso:abre("peso",4,Uint8Array),ids:mapa("ids",1),relevo:mapa("rel",4)};
}
function liga(){
  if(motor)return motor;
  const D=dados,I=D.info,tela=document.createElement("canvas");tela.width=tela.height=16;
  const gl=tela.getContext("webgl",{antialias:true,alpha:false});if(!gl)return null;
  if(gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)<I.ossos.length*3+16)return null;
  tela.addEventListener("webglcontextlost",()=>{motor=null;});// o próximo desenho cria outro
  const prog=(vs,fs)=>{const p=gl.createProgram();[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(([t,s])=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));gl.attachShader(p,x);});
    ["p","n","j","w","u"].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};return{p,u:x=>x in u?u[x]:(u[x]=gl.getUniformLocation(p,x))};};
  const buf=(d,t)=>{const b=gl.createBuffer();gl.bindBuffer(t||gl.ARRAY_BUFFER,b);gl.bufferData(t||gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b;};
  const textura=(L,A,tipo,d,filtro)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,tipo,L,A,0,tipo,gl.UNSIGNED_BYTE,d);
    [[gl.TEXTURE_MIN_FILTER,filtro],[gl.TEXTURE_MAG_FILTER,filtro],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b));return t;};
  const alvo=(t,L,A,fundo)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
    if(fundo){const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,L,A);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r);}return f;};
  // tampas em meia esfera; disco e barra curta usam as mesmas, achatadas
  const capsula=(()=>{const p=[],n=[],t=[],A=20,H=5,fila=(e,f)=>{for(let i=0;i<=A;i++){const a=i/A*2*Math.PI;p.push(0,0,e);n.push(Math.cos(f)*Math.cos(a),Math.cos(f)*Math.sin(a),Math.sin(f));}};
    for(let h=0;h<=H;h++)fila(0,-Math.PI/2+h/H*Math.PI/2);for(let h=0;h<=H;h++)fila(1,h/H*Math.PI/2);
    for(let y=0;y<2*H+1;y++)for(let i=0;i<A;i++){const a=y*(A+1)+i,b=a+A+1;t.push(a,b,a+1,a+1,b,b+1);}return{p:buf(new Float32Array(p)),n:buf(new Float32Array(n)),i:buf(new Uint16Array(t),gl.ELEMENT_ARRAY_BUFFER),t:t.length};})();
  const cubo=(()=>{const p=[],n=[],t=[];[[0,1,2],[1,2,0],[2,0,1]].forEach(([a,b,c])=>[-1,1].forEach(s=>{const k=p.length/3;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v])=>{const q=[0,0,0],m=[0,0,0];q[a]=s;q[b]=u;q[c]=v;m[a]=s;p.push(...q);n.push(...m);});t.push(k,k+1,k+2,k,k+2,k+3);}));return{p:buf(new Float32Array(p)),n:buf(new Float32Array(n)),i:buf(new Uint16Array(t),gl.ELEMENT_ARRAY_BUFFER),t:36};})();
  const tri=buf(new Float32Array([-1,-1,3,-1,-1,3]));
  const TS=1024,[ML,MA]=I.mapa,ts=textura(TS,TS,gl.RGBA,null,gl.NEAREST),tm=textura(ML,MA,gl.RGBA,null,gl.LINEAR);
  return motor={gl,tela,TS,ML,MA,ts,tm,fs:alvo(ts,TS,TS,true),fm:alvo(tm,ML,MA),ids:textura(ML,MA,gl.LUMINANCE,D.ids,gl.NEAREST),relevo:textura(ML,MA,gl.LUMINANCE,D.relevo,gl.NEAREST),luz:textura(16,2,gl.LUMINANCE,null,gl.NEAREST),aceso:"",
    cena:prog(VERT(I.ossos.length),FRAG),escuro:prog(VERT(I.ossos.length),FRAG_SOMBRA),fundo:prog(TELA_CHEIA,FRAG_FUNDO),acende:prog(TELA_CHEIA,FRAG_ACENDE),
    corpo:{p:buf(D.pos),n:buf(D.nor),u:buf(D.uv),j:buf(D.osso),w:buf(D.peso),i:buf(D.tri,gl.ELEMENT_ARRAY_BUFFER),t:D.tri.length},capsula,cubo,tri:buf(new Float32Array([-1,-1,3,-1,-1,3])),O:new Float32Array(I.ossos.length*12)};
}
const lente=(e,d,c,o,n,f,pers)=>{// câmera: eixos r,v,w a partir de `o`
  const[r,v,w]=c,t=x=>-V.p(x,o);if(pers){const a=(f+n)/(f-n),b=-2*f*n/(f-n);return[r[0]*e,v[0]*d,w[0]*a,w[0],r[1]*e,v[1]*d,w[1]*a,w[1],r[2]*e,v[2]*d,w[2]*a,w[2],t(r)*e,t(v)*d,t(w)*a+b,t(w)];}
  const a=2/(f-n),b=-(f+n)/(f-n);return[r[0]*e,v[0]*d,w[0]*a,0,r[1]*e,v[1]*d,w[1]*a,0,r[2]*e,v[2]*d,w[2]*a,0,t(r)*e,t(v)*d,t(w)*a+b,1];};
const METAL=[.2,.2,.22],CROMO=[.62,.62,.64];
// Desenha no canvas do motor e devolve a área usada (canto de baixo, à esquerda); `null` se o aparelho não consegue.
// `clima` acende a luz cinza do palco; sem ele o fundo é o cinza das listas. `livre` é a parte
// do alto do quadro (0 a 1) onde o personagem não entra, porque ali fica o menu
function desenha(mov,k,giro,alto,w,h,forca,clima,livre){
  if(!dados)return null;
  const G=liga();if(!G)return null;
  livre=livre||0;const{gl,tela,O}=G,I=dados.info;if(tela.width<w)tela.width=w;if(tela.height<h)tela.height=h;
  const at=(i,b,n,t,norm)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,!!norm,0,0);},solta=(...l)=>l.forEach(i=>gl.disableVertexAttribArray(i));
  const tex=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);},cheia=()=>{gl.disable(gl.DEPTH_TEST);at(0,G.tri,2,gl.FLOAT);solta(1,2,3,4);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);};
  const asp=w/(h*(1-livre)),M=Motor3D.monta(mov,k),C=Motor3D.camera(mov,giro,alto,asp);
  if(!mov.peca){
    // o brilho de cada músculo, de 0 a 1 (`luz`, no mapa do corpo da Evolução); o mapa só é refeito quando muda
    const t=new Uint8Array(32);mov.musculos.forEach(m=>MUSCULOS[m].forEach(i=>[-1,1].forEach((s,l)=>{if(!mov.lado||mov.lado===s)t[l*16+i]=Math.max(t[l*16+i],Math.round(255*(mov.luz?mov.luz[m]:1)));})));
    const ch=t.join();if(ch!==G.aceso){G.aceso=ch;const P=G.acende;tex(2,G.luz);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,16,2,gl.LUMINANCE,gl.UNSIGNED_BYTE,t);tex(0,G.ids);tex(1,G.relevo);
      gl.bindFramebuffer(gl.FRAMEBUFFER,G.fm);gl.viewport(0,0,G.ML,G.MA);gl.useProgram(P.p);gl.uniform1i(P.u("ids"),0);gl.uniform1i(P.u("relevo"),1);gl.uniform1i(P.u("luz"),2);gl.uniform2f(P.u("passo"),1/G.ML,1/G.MA);cheia();}
    // as posições da malha vêm em inteiros: a escala entra na matriz do osso
    const R=ossos(M,dados.repouso);I.ossos.forEach((o,i)=>matriz(o,R[o.nome],O,i*12));for(let i=0;i<O.length;i++)if(i%4<3)O[i]*=I.escala;
  }
  const tudo=(P,sombra)=>{
    const v3=(n,a)=>gl.uniform3f(P.u(n),a[0],a[1],a[2]),byte=gl.UNSIGNED_BYTE;
    if(!mov.peca){gl.uniform1f(P.u("modo"),0);gl.uniform1f(P.u("gordo"),mov.gordo||0);gl.uniform4fv(P.u("O"),O);at(0,G.corpo.p,4,gl.SHORT,true);at(1,G.corpo.n,4,gl.BYTE,true);at(2,G.corpo.j,4,byte);at(3,G.corpo.w,4,byte,true);at(4,G.corpo.u,2,gl.UNSIGNED_SHORT,true);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,G.corpo.i);gl.drawElements(gl.TRIANGLES,G.corpo.t,gl.UNSIGNED_SHORT,0);}
    const metal=mov.peca?[.4,.4,.42]:METAL;
    solta(2,3,4);gl.uniform1f(P.u("modo"),1);at(0,G.capsula.p,3,gl.FLOAT);at(1,G.capsula.n,3,gl.FLOAT);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,G.capsula.i);
    M.barras.forEach(b=>{const y=V.d(b[1],b[0]),L=Math.hypot(...y);if(L<1e-6)return;const q=Q(b[0],y,Math.abs(V.n(y)[1])>.9?[0,0,1]:[0,1,0]);
      gl.vertexAttrib4f(2,DISCO(b,L)?0:1,0,0,0);// disco e peso têm face reta, sem a meia esfera da ponta
      v3("A",b[0]);v3("B",b[1]);v3("fx",q.x);v3("fy",q.y);v3("fz",q.z);gl.uniform2f(P.u("rr"),b[2],b[3]);if(!sombra)v3("cor",b.lima?(mov.peca?[.62,.95,0]:CROMO):metal);gl.drawElements(gl.TRIANGLES,G.capsula.t,gl.UNSIGNED_SHORT,0);});
    gl.uniform1f(P.u("modo"),2);at(0,G.cubo.p,3,gl.FLOAT);at(1,G.cubo.n,3,gl.FLOAT);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,G.cubo.i);if(!sombra)v3("cor",metal);
    M.caixas.forEach(c=>{const g=c[2]||0,m=c[1];v3("A",c[0]);v3("fx",[m[0],0,0]);v3("fy",[0,m[1]*Math.cos(g),m[1]*Math.sin(g)]);v3("fz",[0,-m[2]*Math.sin(g),m[2]*Math.cos(g)]);gl.drawElements(gl.TRIANGLES,36,gl.UNSIGNED_SHORT,0);});
  };
  // câmera e, do lado dela, a luz que faz a sombra
  const cw=V.n(V.d(C.alvo,C.olho)),r=V.n(cruz(cw,[0,1,0])),v=cruz(r,cw),PV=lente(F/asp,F,[r,v,cw],C.olho,.1,30,true);
  const L=V.n(V.s(V.s(V.m(cw,-.42),V.m(v,.95)),V.m(r,-.75))),lw=neg(L),lr=V.n(cruz(lw,Math.abs(lw[1])>.95?[0,0,1]:[0,1,0])),lv=cruz(lr,lw),cen=mov.peca?C.alvo:[C.alvo[0],Math.max(.6,C.alvo[1]),C.alvo[2]],LV=lente(1/1.35,1/1.35,[lr,lv,lw],V.s(cen,V.m(L,3)),.5,6,false);
  const comum=P=>{const s=(n,a)=>gl.uniform3f(P.u(n),a[0],a[1],a[2]);s("olho",C.olho);s("w",cw);s("r",r);s("v",v);gl.uniform1f(P.u("clima"),clima?1:0);gl.uniform1i(P.u("sombra"),1);gl.uniformMatrix4fv(P.u("LV"),false,LV);};
  tex(0,null);tex(1,null);
  let P=G.escuro;gl.bindFramebuffer(gl.FRAMEBUFFER,G.fs);gl.viewport(0,0,G.TS,G.TS);gl.clearColor(1,1,1,1);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(P.p);gl.uniformMatrix4fv(P.u("PV"),false,LV);gl.uniformMatrix4fv(P.u("LV"),false,LV);tudo(P,true);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);tex(1,G.ts);tex(0,G.tm);
  P=G.fundo;gl.useProgram(P.p);comum(P);gl.uniform1f(P.u("asp"),w/h);gl.uniform1f(P.u("livre"),livre);gl.uniform3f(P.u("centro"),M.cab[0],0,M.cab[2]);cheia();
  if(livre)for(let i=0;i<16;i+=4)PV[i+1]=PV[i+1]*(1-livre)-livre*PV[i+3];// a cena desce para baixo da faixa livre
  P=G.cena;gl.useProgram(P.p);comum(P);gl.uniformMatrix4fv(P.u("PV"),false,PV);gl.uniform1i(P.u("mapa"),0);gl.uniform1f(P.u("forca"),forca==null?k:forca);tudo(P,false);
  return{tela,x:0,y:tela.height-h};
}
const DISCO=(b,L)=>L>.02&&(b[2]>.12||b[2]>L);// a bola do kettlebell é um ponto com raio
Motor3D.desenha=desenha;
Motor3D.ossos=(mov,k)=>ossos(Motor3D.monta(mov,k),dados.repouso);// para os testes
// Baixa o corpo uma vez. A promessa sempre termina: sem corpo, `desenha` devolve `null` e o app mostra as fotos
Motor3D.abre=raiz=>abrindo||(abrindo=baixa(raiz||"").catch(()=>new Promise(ok=>setTimeout(ok,1500)).then(()=>baixa(raiz||""))).then(d=>{dados=d;},e=>{console.warn("corpo 3D indisponível",e);}));
})();
