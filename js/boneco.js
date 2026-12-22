// Boneco 3D que demonstra os exercícios. Desenhado por matemática (SDF em WebGL): sem
// biblioteca, sem arquivo de modelo, funciona offline. Aqui fica o corpo e o desenho; o
// movimento de cada exercício está em movimentos.js.
// Eixos: a pessoa olha para +z, +y é para cima, +x é a esquerda dela. Medidas em metros.
const Motor3D=(()=>{
const V={
  s:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],m:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],d:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  p:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],n:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];},
  x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  mix:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),perp:(a,e)=>V.d(a,V.m(e,V.p(a,e)))};
const OSSO={braco:.29,ante:.27,coxa:.44,canela:.43},PIVO=.17;// PIVO: onde a coluna enrola
const N={mao:17,nucleo:5,cap:10,musc:6,barra:16,caixa:6};

// Articulação do meio (cotovelo ou joelho), dobrando para o lado de `polo`.
// `falta` diz quanto o alvo ficou fora do alcance: os testes exigem zero.
function dobra(a,alvo,l1,l2,polo){
  let v=V.d(alvo,a),L=Math.hypot(...v);const max=(l1+l2)*.999,falta=Math.max(0,L-max);if(falta){v=V.m(v,max/L);L=max;}
  const u=V.n(v),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),q=V.n(V.perp(polo,u));
  return{meio:V.s(a,V.s(V.m(u,x),V.m(q,h))),fim:V.s(a,v),falta};
}
// Mão fechada em volta de algo de raio `R` centrado em `g`. `pol` aponta para o polegar, ao longo
// do que se segura; `hd` vai do punho aos nós dos dedos; `n` sai da palma para o objeto.
function maoEm(g,R,pol,hd,n){
  const cap=[],r=R+.0125,no=(ang,k)=>V.s(g,V.s(V.m(pol,k),V.s(V.m(n,-r*Math.cos(ang)),V.m(hd,r*Math.sin(ang)))));
  const punho=V.s(g,V.s(V.m(n,-r-.004),V.m(hd,-.078))),a0=Math.atan(.024/r);
  [[.03,.017],[0,.0185],[-.03,.016]].forEach(([k,e])=>cap.push([V.s(punho,V.m(pol,k*.42)),V.s(no(a0,k),V.m(n,-.004)),.021,e]));
  [[.034,.96],[.0115,1.05],[-.0115,.98],[-.033,.8]].forEach(([k,c])=>{const q=[0,.04,.068,.09].map(x=>no(a0+x*c/r,k));
    cap.push([q[0],q[1],.0125,.0115],[q[1],q[2],.0115,.0105],[q[2],q[3],.0105,.0092]);});
  const base=V.s(punho,V.s(V.m(pol,.02),V.m(hd,.022))),d=R>.03?[[.0,.05],[.5,.068]]:[[-.036/r,.046],[-.066/r,.044]];
  cap.push([base,no(d[0][0],d[0][1]),.0185,.0135],[no(d[0][0],d[0][1]),no(d[1][0],d[1][1]),.0135,.0108]);
  return{cap,punho,centro:V.s(g,V.s(V.m(hd,-.015),V.m(n,-Math.max(0,r-.03))))};
}
const eixos=a=>({u:[0,Math.cos(a),Math.sin(a)],f:[0,-Math.sin(a),Math.cos(a)]});

const MUSCULOS={
  dorsal:(m,s,T)=>[[T(s*.145,.36,-.06),T(s*.075,.13,-.085),.075]],
  peito:(m,s,T)=>[[T(s*.05,.36,.085),T(s*.13,.42,.07),.066]],
  peitoSuperior:(m,s,T)=>[[T(s*.045,.425,.085),T(s*.13,.45,.06),.055]],
  triceps:m=>[[no(m,.18,-.036),no(m,.82,-.03),.046]],
  biceps:m=>[[no(m,.3,.034),no(m,.86,.03),.043]],
  ombroLateral:(m,s)=>{const d=V.n(V.d(m.cotovelo,m.ombro)),k=Math.abs(d[0]),o=V.m(V.n([s*(1-k),k,0]),.036);return[[V.s(m.ombro,o),V.s(V.mix(m.ombro,m.cotovelo,.34),o),.05]];},
  ombroFrente:(m,s,T,f)=>[[V.s(m.ombro,V.m(f,.04)),V.s(V.mix(m.ombro,m.cotovelo,.34),V.m(V.perp(f,V.n(V.d(m.cotovelo,m.ombro))),.04)),.05]],
  ombroTras:(m,s,T,f)=>[[V.s(m.ombro,V.m(f,-.045)),V.s(V.mix(m.ombro,m.cotovelo,.32),V.m(V.perp(f,V.n(V.d(m.cotovelo,m.ombro))),-.04)),.052]],
  quadriceps:m=>[[V.s(V.mix(m.quadril,m.joelho,.24),V.m(m.frente,.05)),V.s(V.mix(m.quadril,m.joelho,.87),V.m(m.frente,.032)),.06]],
  posterior:m=>[[V.s(V.mix(m.quadril,m.joelho,.24),V.m(m.frente,-.05)),V.s(V.mix(m.quadril,m.joelho,.87),V.m(m.frente,-.032)),.06]],
  gluteo:(m,s,T)=>[[T(s*.085,.0,-.075),T(s*.105,-.08,-.06),.088]],
  panturrilha:m=>[[V.s(V.mix(m.joelho,m.pe,.12),V.m(m.frente,-.03)),V.s(V.mix(m.joelho,m.pe,.46),V.m(m.frente,-.03)),.046]],
  abdomen:(m,s,T)=>[[T(s*.035,.0,.085),T(s*.035,.16,.085),.056],[T(s*.035,.18,.085),T(s*.035,.26,.1),.056]]
};
const no=(m,k,x)=>V.s(V.mix(m.ombro,m.cotovelo,k),V.m(m.biceps,x));

// Pose (descrita em movimentos.js) -> tudo o que vai para a tela
function monta(mov,k){
  const P=mov.pose(k),A=eixos(P.inclina||0),B=eixos((P.inclina||0)+(P.curva||0)),pivo=V.s(P.quadril,V.m(A.u,PIVO));
  const T=(x,y,z)=>{const e=y>PIVO?B:A,o=y>PIVO?pivo:P.quadril,q=y>PIVO?y-PIVO:y;return[o[0]+x,o[1]+e.u[1]*q+e.f[1]*z,o[2]+e.u[2]*q+e.f[2]*z];};
  const nuca=T(0,.55,0),cab=V.s(nuca,V.m(V.n(P.olhar||V.mix(B.u,[0,1,.05],P.cabeca==null?.6:P.cabeca)),.17));
  const cap=[],nucleo=[[nuca,V.mix(nuca,cab,.6),.056,.05]],musc=[],dedos=[],centros=[],m={T,cab,u:B.u,f:B.f};let falta=0;
  // osso com volume: raio de a até b, mais uma barriga de músculo perto do primeiro terço
  const osso=(a,r1,b,r2,gordo,lado)=>cap.push([a,b,r1,r2,[...(lado||[0,0,0]),gordo]]);
  [-1,1].forEach(s=>{
    // Braço: por ângulos (`cima` e `ante`) ou pelo ponto que a mão segura (`g`)
    const H=P.mao(s,m),o=T(s*.185,.47+(H.ombro==null?P.ombro||0:H.ombro),0),R=H.raio==null?.014:H.raio,polo=H.polo||[s*.3,-1,-.3];
    const fd=H.dedos||(H.ante?H.ante:(x=>V.d(x.fim,x.meio))(dobra(o,H.g,OSSO.braco,OSSO.ante,polo)));
    const pol=H.palma?V.m(V.n(V.x(H.palma,V.perp(V.n(fd),V.n(H.palma)))),s):V.n(H.pol),hd=V.n(V.perp(fd,pol)),n=V.m(V.x(hd,pol),s);
    let g=H.g,b;
    if(H.cima){const meio=V.s(o,V.m(V.n(H.cima),OSSO.braco)),fim=V.s(meio,V.m(V.n(H.ante),OSSO.ante));b={meio,fim,falta:0};g=V.s(fim,V.s(V.m(n,R+.0165),V.m(hd,.078)));}
    const M=maoEm(g,R,pol,hd,n);if(!b)b=dobra(o,M.punho,OSSO.braco,OSSO.ante,polo);
    falta=Math.max(falta,b.falta);dedos.push(...M.cap);centros.push(M.centro);
    const e1=V.n(V.d(b.meio,o)),L=V.perp(V.n(V.d(b.fim,b.meio)),e1),fr=Math.hypot(...L)>.08?V.n(L):V.n(V.perp(H.cima?B.f:V.m(polo,-1),e1));
    nucleo.push([T(s*.05,.5,-.015),T(s*.15,.485+(P.ombro||0)*.5,-.005),.056,.056]);
    osso(o,.068,b.meio,.036,.004,V.m(fr,.006));osso(b.meio,.036,b.fim,.0235,.012,V.m(fr,.004));
    // Perna: pelo tornozelo (`p`) ou por ângulos (`coxa` e `canela`)
    const Q=P.pe(s,m),q=T(s*.095,-.02,0);let j;
    if(Q.coxa){const meio=V.s(q,V.m(V.n(Q.coxa),OSSO.coxa));j={meio,fim:V.s(meio,V.m(V.n(Q.canela),OSSO.canela)),falta:0};}
    else j=dobra(q,Q.p,OSSO.coxa,OSSO.canela,Q.polo||[s*.2,0,1]);
    falta=Math.max(falta,j.falta);
    const canela=V.n(V.d(j.fim,j.meio)),coxa=V.n(V.d(j.meio,q)),frente=V.n(V.s(V.d(j.meio,V.mix(q,j.fim,.5)),V.m(V.perp(A.f,coxa),.03)));
    osso(q,.094,j.meio,.053,.008);osso(j.meio,.052,j.fim,.031,.014,V.m(frente,-.016));
    const dir=V.n(Q.dir||[s*.2,0,1]),l=V.perp(canela,dir),sola=Q.sola||(dir[1]===0||Math.hypot(...l)<.15?[0,-1,0]:V.n(l)),pt=(a,c)=>V.s(j.fim,V.s(V.m(sola,a),V.m(dir,c)));
    osso(pt(.035,-.03),.036,pt(.052,.15),.025,.006);
    nucleo.push([T(s*.08,-.03,-.055),T(s*.08,-.05,-.05),.088,.086]);
    m[s]={ombro:o,cotovelo:b.meio,punho:b.fim,mao:g,pol,biceps:fr,quadril:q,joelho:j.meio,pe:j.fim,ponta:pt(.052,.15),frente};
  });
  [-1,1].forEach(s=>{if(!mov.lado||mov.lado===s)mov.musculos.forEach(x=>musc.push(...MUSCULOS[x](m[s],s,T,B.f).map(c=>[c[0],c[1],c[2],c[2]])));});
  const barras=[],caixas=[];(P.aparelho?P.aparelho(m):[]).forEach(x=>(x.caixa?caixas:barras).push(x));
  return{nucleo,cap,musc,dedos,centros,cab,A,B,pivo,quadril:P.quadril,barras,caixas,falta,m};
}

const FRAG=`precision highp float;
uniform vec2 tela;uniform vec3 olho,alvo,uU,uF,uQ,uCab;uniform vec3 uH0,uH1;uniform vec3 uCentro,uU2,uF2,uP2;uniform int nBarra,nCaixa,nMusc;uniform float uRaio,forca;
uniform vec4 A[${N.cap}],B[${N.cap}],C[${N.cap}],NA[${N.nucleo}],NB[${N.nucleo}],MA[${N.musc}],MB[${N.musc}],GA[${N.barra}],GB[${N.barra}],HA[${N.mao*2}],HB[${N.mao*2}],XC[${N.caixa}],XH[${N.caixa}];
float cap(vec3 p,vec4 a,vec4 b){vec3 q=p-a.xyz,d=b.xyz-a.xyz;float h=clamp(dot(q,d)/max(dot(d,d),1e-5),0.,1.);return length(q-d*h)-mix(a.w,b.w,h);}
float osso(vec3 p,vec4 a,vec4 b,vec4 c){vec3 q=p-a.xyz,d=b.xyz-a.xyz;float h=clamp(dot(q,d)/dot(d,d),0.,1.),m=6.75*h*(1.-h)*(1.-h);return length(q-d*h-c.xyz*m)-mix(a.w,b.w,h)-c.w*m;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float eli(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),1e-4);}
bool v0=true,v1=true;
float raio(vec3 o,vec3 d,vec3 c){vec3 q=c-o;return length(q-d*dot(q,d));}
float mao0(vec3 p){float b=length(p-uH0);if(!v0)return 9.;if(b>.2)return b-.13;float d=9.;for(int i=0;i<${N.mao};i++)d=sm(d,cap(p,HA[i],HB[i]),i<3?.02:.007);return d;}
float mao1(vec3 p){float b=length(p-uH1);if(!v1)return 9.;if(b>.2)return b-.13;float d=9.;for(int i=0;i<${N.mao};i++)d=sm(d,cap(p,HA[i+${N.mao}],HB[i+${N.mao}]),i<3?.02:.007);return d;}
float corpo(vec3 p){
  vec3 q=p-uQ;vec3 l=vec3(q.x,dot(q,uU),dot(q,uF));
  vec3 a=p-uP2;a=vec3(a.x,dot(a,uU2),dot(a,uF2));
  float d=eli(a-vec3(0.,.17,.0),vec3(.182,.205,.122));
  d=sm(d,eli(l-vec3(0.,.15,.0),vec3(.132,.19,.095)),.08);
  d=sm(d,eli(l-vec3(0.,-.01,-.005),vec3(.158,.12,.108)),.07);
  vec3 c=p-uCab;c.y*=.86;
  float hd=length(c)-.094;
  for(int i=0;i<${N.nucleo};i++)d=sm(d,cap(p,NA[i],NB[i]),.045);
  float m=9.;for(int i=0;i<${N.cap};i++)m=sm(m,osso(p,A[i],B[i],C[i]),.02);
  d=sm(sm(d,m,.05),hd,.03);
  return sm(d,min(mao0(p),mao1(p)),.016);}
float caixa(vec3 p,vec4 c,vec4 h){vec3 q=p-c.xyz;float s=sin(c.w),k=cos(c.w);q=vec3(q.x,k*q.y+s*q.z,-s*q.y+k*q.z);vec3 d=abs(q)-h.xyz+h.w;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-h.w;}
// Peça curta e muito grossa é anilha: disco, não cápsula
float disco(vec3 p,vec4 a,vec4 b){vec3 q=p-a.xyz,d=b.xyz-a.xyz;float l=length(d)*.5;d/=l*2.;float y=dot(q,d);vec2 e=vec2(length(q-d*y)-a.w,abs(y-l)-l)+.008;return length(max(e,0.))+min(max(e.x,e.y),0.)-.008;}
float ferro(vec3 p){float d=9.;for(int i=0;i<${N.barra};i++){if(i>=nBarra)break;d=min(d,GA[i].w>.12?disco(p,GA[i],GB[i]):cap(p,GA[i],GB[i]));}for(int i=0;i<${N.caixa};i++){if(i>=nCaixa)break;d=min(d,caixa(p,XC[i],XH[i]));}return d;}
float cena(vec3 p){return min(corpo(p),ferro(p));}
vec3 normal(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*cena(p+e.xyy)+e.yyx*cena(p+e.yyx)+e.yxy*cena(p+e.yxy)+e.xxx*cena(p+e.xxx));}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-tela)/tela.y;
  vec3 w=normalize(alvo-olho),r=normalize(cross(w,vec3(0.,1.,0.))),v=cross(r,w),rd=normalize(uv.x*r+uv.y*v+3.4*w);
  vec3 fundo=mix(vec3(.17),vec3(.1),smoothstep(.1,1.5,length(uv*vec2(.8,1.))));vec3 cor=fundo;
  float tc=rd.y<0.?-olho.y/rd.y:99.,fim=length(uCentro-olho)+uRaio;
  float t=max(.05,length(uCentro-olho)-uRaio),d=1.,perto=9.;v0=raio(olho,rd,uH0)<.135;v1=raio(olho,rd,uH1)<.135;
  bool bate=false;float px=2./(tela.y*3.4);
  bool fora=raio(olho,rd,uCentro)>uRaio;
  if(!fora)for(int i=0;i<64;i++){vec3 p=olho+rd*t;d=cena(p);if(d<.0012){bate=true;break;}perto=min(perto,d/(t*px));t+=d*.9;if(t>tc+.1||t>fim)break;}
  if(bate&&t<tc+.05){
    vec3 p=olho+rd*t;v0=length(p-uH0)<.28;v1=length(p-uH1)<.28;vec3 n=normal(p);float dc=corpo(p),df=ferro(p);bool eCorpo=dc<df;
    vec3 L1=normalize(-w*.55+v*.9-r*.7),L2=normalize(w*.5+v*.3+r*.9);
    float dif=max(dot(n,L1),0.),con=max(dot(n,L2),0.),bor=pow(1.-max(dot(n,-rd),0.),3.);
    float ao=clamp(.35+cena(p+n*.07)/.07*.65,0.,1.);
    vec3 base=eCorpo?vec3(.74,.75,.77):vec3(.25,.25,.27);
    if(eCorpo){float m=9.;for(int i=0;i<${N.musc};i++){if(i>=nMusc)break;m=min(m,cap(p,MA[i],MB[i]));}base=mix(base,vec3(1.,.33,.2),smoothstep(.014,-.016,m)*(.5+.5*forca));}
    cor=base*(.2+.85*dif+.25*con)*ao+vec3(1.)*bor*(eCorpo?.42:.14)*ao;
  }else if(tc<9.&&length(olho+rd*tc-vec3(uCentro.x,0.,uCentro.z))<uRaio+.3){
    vec3 p=olho+rd*tc;v0=v1=true;float s=clamp(cena(p+vec3(0.,.03,0.))/.28,0.,1.);cor=mix(fundo*.45,fundo,smoothstep(0.,1.,s));}
  if(!bate)cor=mix(vec3(.34),cor,smoothstep(0.,1.3,perto)*.75+.25);
  gl_FragColor=vec4(pow(cor,vec3(.92)),1.);}`;

let motor=null;// um contexto só para o app inteiro: o iOS limita quantos podem existir
function liga(){
  if(motor)return motor;
  const tela=document.createElement("canvas"),gl=tela.getContext("webgl",{antialias:false,alpha:false});
  if(!gl)return null;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x)||"shader");return x;};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,"attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr)||"programa");gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const lp=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  const U={};tela.addEventListener("webglcontextlost",()=>{motor=null;});// o próximo desenho cria outro
  return motor={gl,tela,loc:n=>n in U?U[n]:(U[n]=gl.getUniformLocation(pr,n))};
}
let _tem=null;
function disponivel(){if(_tem===null)try{_tem=!!liga();}catch(e){console.warn("boneco 3D indisponível",e);_tem=false;}return _tem;}

// Distância e centro para o corpo e o peso caberem no quadro, em qualquer ângulo.
// A torre e os cabos ficam de fora da conta: podem sair pela borda.
const _pontos=new WeakMap();
function pontos(mov){
  if(!_pontos.has(mov))_pontos.set(mov,[0,.35,.7,1].flatMap(k=>{const M=monta(mov,k);
    return[[M.cab,.11],...M.cap.flatMap(c=>[[c[0],c[2]],[c[1],c[3]]]),...M.centros.map(c=>[c,.08]),...M.barras.filter(b=>!b.fora).flatMap(b=>[[b[0],b[2]],[b[1],b[3]]]),
      ...M.caixas.filter(c=>!c.fora).flatMap(c=>[-1,1].map(l=>[V.s(c[0],V.m([0,-Math.sin(c[2]||0),Math.cos(c[2]||0)],l*c[1][2])),.05]))];}));
  return _pontos.get(mov);
}
function camera(mov,giro,alto,asp){
  const w=[-Math.sin(giro)*Math.cos(alto),-Math.sin(alto),-Math.cos(giro)*Math.cos(alto)],r=V.n(V.x(w,[0,1,0])),v=V.x(r,w),l=pontos(mov);
  const lim=e=>{let a=9,b=-9;l.forEach(([p,q])=>{const x=V.p(p,e);a=Math.min(a,x-q);b=Math.max(b,x+q);});return(a+b)/2;};
  const alvo=V.s(V.s(V.m(r,lim(r)),V.m(v,lim(v))),V.m(w,lim(w)));let D=1.6;
  l.forEach(([p,q])=>{const e=V.d(p,alvo),z=V.p(e,w);D=Math.max(D,(Math.abs(V.p(e,r))+q)*3.4/(asp*.92)-z,(Math.abs(V.p(e,v))+q)*3.4/.92-z);});
  return{alvo,olho:V.d(alvo,V.m(w,D))};
}

// Desenha no canvas do motor e devolve a área usada (canto de baixo, à esquerda)
function desenha(mov,k,giro,alto,w,h,forca){
  if(!disponivel())return null;
  const G=liga();if(!G)return null;
  const{gl,tela,loc}=G;if(tela.width<w)tela.width=w;if(tela.height<h)tela.height=h;
  const v3=(n,a)=>gl.uniform3f(loc(n),a[0],a[1],a[2]);
  const lista=(n1,n2,l,max)=>{const a=new Float32Array(max*4),b=new Float32Array(max*4);l.slice(0,max).forEach((c,i)=>{a.set([...c[0],c[2]],i*4);b.set([...c[1],c[3]],i*4);});gl.uniform4fv(loc(n1),a);gl.uniform4fv(loc(n2),b);};
  const M=monta(mov,k),C=camera(mov,giro,alto,w/h);
  gl.viewport(0,0,w,h);gl.uniform2f(loc("tela"),w,h);v3("alvo",C.alvo);v3("olho",C.olho);gl.uniform1f(loc("forca"),forca==null?k:forca);
  v3("uU",M.A.u);v3("uF",M.A.f);v3("uQ",M.quadril);v3("uU2",M.B.u);v3("uF2",M.B.f);v3("uP2",M.pivo);v3("uCab",M.cab);v3("uH0",M.centros[0]);v3("uH1",M.centros[1]);
  // esfera que envolve a cena: fora dela o raio nem começa
  const pts=[M.cab,...M.cap.flatMap(c=>[c[0],c[1]]),...M.barras.flatMap(c=>[c[0],c[1]]),...M.caixas.flatMap(c=>[-1,1].map(l=>V.s(c[0],V.m(c[1],l))))],cx=[0,1,2].map(i=>(Math.min(...pts.map(p=>p[i]))+Math.max(...pts.map(p=>p[i])))/2);
  v3("uCentro",cx);gl.uniform1f(loc("uRaio"),Math.max(...pts.map(p=>Math.hypot(...V.d(p,cx))),...M.barras.filter(b=>b[2]>.12).map(b=>Math.hypot(...V.d(b[0],cx))+b[2]))+.13);
  lista("HA[0]","HB[0]",M.dedos,N.mao*2);lista("A[0]","B[0]",M.cap,N.cap);gl.uniform4fv(loc("C[0]"),new Float32Array(M.cap.flatMap(c=>c[4])));lista("NA[0]","NB[0]",M.nucleo,N.nucleo);
  lista("MA[0]","MB[0]",M.musc,N.musc);lista("GA[0]","GB[0]",M.barras,N.barra);
  const xc=new Float32Array(N.caixa*4),xh=new Float32Array(N.caixa*4);M.caixas.slice(0,N.caixa).forEach((x,i)=>{xc.set([...x[0],x[2]||0],i*4);xh.set([...x[1],.02],i*4);});gl.uniform4fv(loc("XC[0]"),xc);gl.uniform4fv(loc("XH[0]"),xh);
  gl.uniform1i(loc("nBarra"),Math.min(N.barra,M.barras.length));gl.uniform1i(loc("nCaixa"),Math.min(N.caixa,M.caixas.length));gl.uniform1i(loc("nMusc"),Math.min(N.musc,M.musc.length));
  gl.drawArrays(gl.TRIANGLES,0,3);
  return{tela,x:0,y:tela.height-h};
}
// 1 s de força, meio segundo segurando, 2,2 s de volta, um respiro
const CICLO=4.1;
function fase(t){const c=t%CICLO,s=x=>x*x*(3-2*x);return c<1?s(c):c<1.5?1:c<3.7?1-s((c-1.5)/2.2):0;}
return{V,N,monta,desenha,fase,MUSCULOS};
})();
