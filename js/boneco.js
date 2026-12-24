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
const N={mao:17,liga:18,parte:13,musc:34,barra:16,caixa:6};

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

// Quadro de medidas de uma parte: x para fora do corpo, y ao longo do osso, z para a frente
const quadro=(o,y,z,s)=>{const x=V.m(V.x(y,z),s);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.p(x,o),-V.p(y,o),-V.p(z,o),1];};

const MUSCULOS={
  dorsal:(m,s,T)=>[[T(s*.145,.36,-.06),T(s*.075,.13,-.085),.075]],
  peito:(m,s,T)=>[[T(s*.05,.36,.085),T(s*.13,.42,.07),.066]],
  peitoSuperior:(m,s,T)=>[[T(s*.045,.425,.085),T(s*.13,.45,.06),.055]],
  triceps:m=>[[no(m,.2,-.042),no(m,.8,-.036),.05]],
  biceps:m=>[[no(m,.3,.042),no(m,.84,.036),.045]],
  ombroLateral:(m,s)=>{const d=V.n(V.d(m.cotovelo,m.ombro)),k=Math.abs(d[0]),o=V.m(V.n([s*(1-k),k,0]),.036);return[[V.s(m.ombro,o),V.s(V.mix(m.ombro,m.cotovelo,.34),o),.05]];},
  ombroFrente:(m,s,T,f)=>[[V.s(m.ombro,V.m(f,.04)),V.s(V.mix(m.ombro,m.cotovelo,.34),V.m(V.perp(f,V.n(V.d(m.cotovelo,m.ombro))),.04)),.05]],
  ombroTras:(m,s,T,f)=>[[V.s(m.ombro,V.m(f,-.045)),V.s(V.mix(m.ombro,m.cotovelo,.32),V.m(V.perp(f,V.n(V.d(m.cotovelo,m.ombro))),-.04)),.052]],
  quadriceps:m=>[[V.s(V.mix(m.quadril,m.joelho,.24),V.m(m.frente,.056)),V.s(V.mix(m.quadril,m.joelho,.84),V.m(m.frente,.038)),.069]],
  posterior:m=>[[V.s(V.mix(m.quadril,m.joelho,.24),V.m(m.frente,-.056)),V.s(V.mix(m.quadril,m.joelho,.87),V.m(m.frente,-.034)),.067]],
  gluteo:(m,s,T)=>[[T(s*.082,.0,-.08),T(s*.098,-.08,-.068),.09]],
  panturrilha:m=>[[V.s(V.mix(m.joelho,m.pe,.13),V.m(m.frente,-.036)),V.s(V.mix(m.joelho,m.pe,.5),V.m(m.frente,-.036)),.052]],
  abdomen:(m,s,T)=>[[T(s*.035,.0,.085),T(s*.035,.16,.085),.056],[T(s*.035,.18,.085),T(s*.035,.26,.1),.056]]
};
// De pé e de perto, no mapa do corpo (`luz`): a dorsal abre em asa e o abdome para no cós da bermuda
const MAPA={
  dorsal:(m,s,T)=>[[T(s*.125,.34,-.05),T(s*.055,.14,-.07),.06],[T(s*.115,.35,-.07),T(s*.035,.17,-.085),.048],[T(s*.13,.34,-.02),T(s*.1,.2,-.03),.056]],
  abdomen:(m,s,T)=>[[T(s*.034,.125,.085),T(s*.035,.26,.1),.05]]
};
const no=(m,k,x)=>V.s(V.mix(m.ombro,m.cotovelo,k),V.m(m.biceps,x));

// Pose (descrita em movimentos.js) -> tudo o que vai para a tela
function monta(mov,k){
  const P=mov.pose(k),A=eixos(P.inclina||0),B=eixos((P.inclina||0)+(P.curva||0)),pivo=V.s(P.quadril,V.m(A.u,PIVO));
  const T=(x,y,z)=>{const e=y>PIVO?B:A,o=y>PIVO?pivo:P.quadril,q=y>PIVO?y-PIVO:y;return[o[0]+x,o[1]+e.u[1]*q+e.f[1]*z,o[2]+e.u[2]*q+e.f[2]*z];};
  const nuca=T(0,.55,0),cab=V.s(nuca,V.m(V.n(P.olhar||V.mix(B.u,[0,1,.05],P.cabeca==null?.6:P.cabeca)),.17));
  const cap=[],musc=[],dedos=[],centros=[],m={T,cab,u:B.u,f:B.f};let falta=0;
  // `seg`: do mundo para as medidas de cada parte do corpo, onde os músculos são esculpidos (ver ESCULTURA)
  const cu=V.n(V.d(cab,nuca)),cf=V.n(V.perp(B.f,cu)),base=T(0,-.05,0),eixo=V.n(V.d(cab,base)),arco=Math.max(...[PIVO,.33,.5].map(y=>Math.hypot(...V.perp(V.d(T(0,y,0),base),eixo)))),partes=[[base,cab,.235+arco]],seg=[quadro(P.quadril,A.u,A.f,1),quadro(V.s(pivo,V.m(B.u,-PIVO)),B.u,B.f,1),quadro(cab,cu,cf,1)],liga=[];
  // contorno simples do corpo, para enquadrar e para os testes de chão e de saltos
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
    seg[s<0?3:4]=quadro(o,e1,fr,-s);
    // Músculos que saem do tronco e acompanham o braço: peito, dorsal, ombro (frente, lado, trás) e trapézio
    const x=V.m(V.x(fr,e1),s),sobe=(H.ombro==null?P.ombro||0:H.ombro),ab=Math.abs(e1[0]),fora=V.n(V.perp(V.s(V.m([s,0,0],1-.75*ab),V.m(B.u,.25+.75*ab)),e1)),tr=V.n(V.perp(V.m(V.x(e1,fora),s),e1)),frt=V.p(tr,V.s(B.f,V.m(B.u,.01)))<0?V.m(tr,-1):tr;
    const no=(y,a,b)=>V.s(o,V.s(V.m(e1,y),V.s(V.m(fora,a),V.m(frt,b)))),ins=no(.16,.026,.002);
    liga.push(
      [T(s*.055,.35,.06),no(.07,.0,.022),.05,.028,.008],[T(s*.055,.425,.044),no(.045,.01,.024),.05,.034,.006],
      [T(s*.12,.31,-.042),no(.06,-.01,-.024),.054,.034,.006],
      [T(s*.024,.57,-.026),T(s*.16,.486+sobe*.8,-.012),.026,.034,.008],
      [no(-.002,.012,.029),ins,.047,.022,.018],[no(-.002,.022,.0),ins,.049,.023,.022],[no(-.002,.012,-.029),ins,.047,.022,.016]);
    partes[s<0?1:2]=[o,b.meio,.15];partes[s<0?3:4]=[b.meio,b.fim,.115];partes[s<0?11:12]=[T(s*.05,.42,0),o,.17];
    // Antebraço: rádio e ulna se cruzam quando a mão gira
    const E=b.meio,W=b.fim;
    liga.push([V.s(E,V.s(V.m(x,.015),V.m(fr,.006))),V.s(W,V.m(pol,.0125)),.032,.0185,.019],[V.s(E,V.s(V.m(x,-.016),V.m(fr,.002))),V.s(W,V.m(pol,-.0125)),.033,.0175,.016]);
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
    seg[s<0?5:6]=quadro(q,coxa,V.n(V.perp(frente,coxa)),-s);seg[s<0?7:8]=quadro(j.meio,canela,V.n(V.perp(frente,canela)),-s);
    partes[s<0?5:6]=[q,j.meio,.165];partes[s<0?7:8]=[j.meio,j.fim,.125];partes[s<0?9:10]=[pt(.03,-.03),pt(.05,.13),.105];
    const sl=V.n(V.perp(sola,dir));seg[s<0?9:10]=quadro(j.fim,sl,V.n(dir),-s);
    m[s]={ombro:o,cotovelo:b.meio,punho:b.fim,mao:g,pol,biceps:fr,quadril:q,joelho:j.meio,pe:j.fim,ponta:pt(.052,.15),frente};
  });
  // o quarto valor é o brilho do músculo, de 0 a 1 (`luz`, no mapa do corpo da Evolução)
  [-1,1].forEach(s=>{if(!mov.lado||mov.lado===s)mov.musculos.forEach(x=>musc.push(...((mov.luz&&MAPA[x])||MUSCULOS[x])(m[s],s,T,B.f).map(c=>[c[0],c[1],c[2],mov.luz?mov.luz[x]:1])));});
  const barras=[],caixas=[];(P.aparelho?P.aparelho(m):[]).forEach(x=>(x.caixa?caixas:barras).push(x));
  return{seg,partes,liga,cap,musc,dedos,centros,cab,A,B,barras,caixas,falta,m};
}

// ESCULTURA: cada músculo é um fuso (dois pontos, dois raios e a barriga) nas medidas da sua parte do
// corpo. Os que ligam tronco e braço vêm prontos de `monta`, porque mudam de forma com a pose.
const FRAG=`precision highp float;
uniform vec2 tela;uniform vec3 olho,alvo,uH0,uH1,uCentro;uniform int nBarra,nCaixa,nMusc;uniform float uRaio,forca,clima,livre;
uniform mat4 S[11];uniform vec4 LA[${N.liga}],LB[${N.liga}];uniform float LG[${N.liga}];uniform vec4 PA[${N.parte}],PB[${N.parte}];
uniform vec4 MA[${N.musc}],MB[${N.musc}],GA[${N.barra}],GB[${N.barra}],HA[${N.mao*2}],HB[${N.mao*2}],XC[${N.caixa}],XH[${N.caixa}];
float cap(vec3 p,vec4 a,vec4 b){vec3 q=p-a.xyz,d=b.xyz-a.xyz;float h=clamp(dot(q,d)/max(dot(d,d),1e-5),0.,1.);return length(q-d*h)-mix(a.w,b.w,h);}
float fus(vec3 p,vec3 a,vec3 b,float r1,float r2,float g){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);float u=h*(1.-h);return length(q-d*h)-mix(r1,r2,h*h*(3.-2.*h))-g*16.*u*u;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float eli(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),1e-4);}
// Cada ponto da tela só calcula as partes por onde o seu raio passa: tronco 0, braços 1 e 2, antebraços
// 3 e 4, coxas 5 e 6, canelas 7 e 8, pés 9 e 10, ombros 11 e 12. Sem isto o desenho pesa quatro vezes mais.
bool v0=true,v1=true,o0,o1,o2,o3,o4,o5,o6,o7,o8,o9,o10,o11,o12,oF;float pano;
float linha(vec3 o,vec3 d,vec3 a,vec3 b){a-=o;b-=o;a-=d*dot(a,d);b-=d*dot(b,d);b-=a;return length(a+b*clamp(-dot(a,b)/max(dot(b,b),1e-6),0.,1.));}
void marca(vec3 o,vec3 d,float m){// d=0: o que está perto do ponto
  o0=linha(o,d,PA[0].xyz,PB[0].xyz)<PA[0].w+m;o1=linha(o,d,PA[1].xyz,PB[1].xyz)<PA[1].w+m;o2=linha(o,d,PA[2].xyz,PB[2].xyz)<PA[2].w+m;o3=linha(o,d,PA[3].xyz,PB[3].xyz)<PA[3].w+m;o4=linha(o,d,PA[4].xyz,PB[4].xyz)<PA[4].w+m;o5=linha(o,d,PA[5].xyz,PB[5].xyz)<PA[5].w+m;
  o6=linha(o,d,PA[6].xyz,PB[6].xyz)<PA[6].w+m;o7=linha(o,d,PA[7].xyz,PB[7].xyz)<PA[7].w+m;o8=linha(o,d,PA[8].xyz,PB[8].xyz)<PA[8].w+m;o9=linha(o,d,PA[9].xyz,PB[9].xyz)<PA[9].w+m;o10=linha(o,d,PA[10].xyz,PB[10].xyz)<PA[10].w+m;o11=linha(o,d,PA[11].xyz,PB[11].xyz)<PA[11].w+m;o12=linha(o,d,PA[12].xyz,PB[12].xyz)<PA[12].w+m;
  oF=false;for(int i=0;i<${N.barra};i++){if(i>=nBarra)break;if(linha(o,d,GA[i].xyz,GB[i].xyz)<GA[i].w+.03+m)oF=true;}
  for(int i=0;i<${N.caixa};i++){if(i>=nCaixa)break;vec3 q=XC[i].xyz-o;q-=d*dot(q,d);if(length(q)<length(XH[i].xyz)+.03+m)oF=true;}
  v0=linha(o,d,uH0,uH0)<.135+m;v1=linha(o,d,uH1,uH1)<.135+m;}
float raio(vec3 o,vec3 d,vec3 c){vec3 q=c-o;return length(q-d*dot(q,d));}
float mao0(vec3 p){float b=length(p-uH0);if(!v0)return 9.;if(b>.2)return b-.13;float d=9.;for(int i=0;i<${N.mao};i++)d=sm(d,cap(p,HA[i],HB[i]),i<3?.02:.007);return d;}
float mao1(vec3 p){float b=length(p-uH1);if(!v1)return 9.;if(b>.2)return b-.13;float d=9.;for(int i=0;i<${N.mao};i++)d=sm(d,cap(p,HA[i+${N.mao}],HB[i+${N.mao}]),i<3?.02:.007);return d;}
float braco(vec3 p){// x fora, y do ombro ao cotovelo, z bíceps
  float d=fus(p,vec3(0.),vec3(0.,.3,0.),.04,.035,0.);
  d=sm(d,fus(p,vec3(-.004,.04,.02),vec3(-.002,.3,.012),.022,.02,.03),.016);
  d=sm(d,fus(p,vec3(.018,.12,.0),vec3(.018,.32,.006),.016,.024,.008),.018);
  d=sm(d,fus(p,vec3(-.014,.02,-.02),vec3(-.006,.3,-.014),.028,.02,.022),.018);
  d=sm(d,fus(p,vec3(.014,.04,-.02),vec3(.008,.25,-.02),.024,.014,.02),.012);
  return sm(d,length(p-vec3(0.,.292,-.018))-.022,.02);}
float coxa(vec3 p){
  float d=fus(p,vec3(0.),vec3(0.,.45,0.),.076,.042,0.);
  d=sm(d,fus(p,vec3(.004,.0,.034),vec3(.0,.41,.018),.044,.02,.022),.016);
  d=sm(d,fus(p,vec3(.036,.03,.006),vec3(.024,.425,.008),.04,.02,.029),.016);
  d=sm(d,fus(p,vec3(-.024,.14,.016),vec3(-.026,.43,.01),.026,.024,.024),.014);
  d=sm(d,fus(p,vec3(-.032,.0,-.004),vec3(-.02,.36,-.006),.054,.028,.006),.026);
  d=sm(d,fus(p,vec3(.018,.02,-.03),vec3(.026,.46,-.016),.038,.015,.024),.016);
  d=sm(d,fus(p,vec3(-.02,.02,-.03),vec3(-.026,.46,-.016),.038,.015,.024),.014);
  return sm(d,eli(p-vec3(0.,.435,.03),vec3(.026,.032,.022)),.016);}
float canela(vec3 p){
  float d=fus(p,vec3(0.,-.01,0.),vec3(0.,.43,0.),.046,.026,0.);
  d=sm(d,fus(p,vec3(0.,-.03,.018),vec3(0.,.06,.022),.026,.018,0.),.026);
  d=sm(d,fus(p,vec3(.014,.01,.006),vec3(.004,.37,.006),.026,.018,.017),.016);
  d=sm(d,fus(p,vec3(-.02,-.03,-.012),vec3(-.012,.29,-.018),.022,.012,.036),.014);
  d=sm(d,fus(p,vec3(.02,-.03,-.012),vec3(.012,.26,-.018),.022,.012,.033),.014);
  d=sm(d,fus(p,vec3(0.,.1,-.012),vec3(0.,.41,-.012),.03,.016,.012),.02);
  d=sm(d,fus(p,vec3(0.,.3,-.02),vec3(0.,.455,-.03),.013,.015,0.),.026);
  return sm(d,fus(p,vec3(.022,.43,-.004),vec3(-.021,.422,.002),.0145,.0145,0.),.02);}
float pe(vec3 p){// y para a sola, z para a ponta
  float d=fus(p,vec3(0.,.036,-.034),vec3(0.,.044,-.02),.034,.032,0.);
  d=sm(d,fus(p,vec3(-.004,.012,.012),vec3(-.012,.052,.115),.034,.02,0.),.03);
  d=sm(d,fus(p,vec3(.014,.05,-.02),vec3(.026,.06,.1),.026,.016,0.),.025);
  d=sm(d,fus(p,vec3(-.024,.056,.112),vec3(.03,.061,.092),.02,.015,0.),.02);
  d=sm(d,fus(p,vec3(-.026,.06,.125),vec3(-.025,.064,.168),.014,.0135,0.),.01);
  d=sm(d,fus(p,vec3(-.004,.06,.12),vec3(-.002,.067,.166),.0105,.0095,0.),.006);
  d=sm(d,fus(p,vec3(.011,.06,.115),vec3(.014,.068,.157),.01,.009,0.),.006);
  d=sm(d,fus(p,vec3(.024,.061,.105),vec3(.028,.069,.145),.0095,.0085,0.),.006);
  return sm(d,fus(p,vec3(.035,.062,.095),vec3(.04,.07,.13),.009,.008,0.),.006);}
// A perna inteira; a bermuda sai junto, em \`pano\`
float perna(vec3 p,mat4 C,mat4 K,mat4 F,bool a,bool b,bool e){
  float d=9.;
  if(a){vec3 c=(C*vec4(p,1.)).xyz;d=coxa(c);pano=sm(pano,max(sm(fus(c,vec3(.002,-.02,-.002),vec3(.002,.3,.001),.1,.082,.004),d-.004,.02),c.y-.25),.06);}
  if(b)d=sm(d,canela((K*vec4(p,1.)).xyz),.035);
  if(e)d=sm(d,pe((F*vec4(p,1.)).xyz),.025);
  return d;}
float ab(float x){return sqrt(x*x+3e-5);}// espelha sem deixar quina no meio do corpo
float tronco(vec3 p){
  vec3 l=(S[0]*vec4(p,1.)).xyz,c=(S[1]*vec4(p,1.)).xyz,h=(S[2]*vec4(p,1.)).xyz;l.x=ab(l.x);c.x=ab(c.x);h.x=ab(h.x);
  // cabeça lisa em forma de ovo, com o queixo mais estreito
  vec3 e=h-vec3(0.,.016,.01);float af=1.12-1.1*e.y+2.6*e.y*e.y;
  float cb=eli(e*vec3(af,1.,mix(1.,af,.6)),vec3(.088,.117,.1))*.88;
  float d=eli(c-vec3(0.,.33,-.008),vec3(.158,.2,.102));
  d=sm(d,eli(l-vec3(0.,.11,.0),vec3(.133,.2,.092)),.08);
  d=sm(d,eli(l-vec3(0.,-.02,-.006),vec3(.15,.12,.1)),.06);
  d=sm(d,fus(c,vec3(.0,.465,-.02),vec3(.135,.46,-.014),.056,.046,0.),.04);
  // peito
  d=sm(d,eli(c-vec3(.078,.372,.056),vec3(.084,.066,.054)),.018);
  // abdome: três gomos de cada lado, linha do meio e oblíquos
  d=sm(d,eli(c-vec3(.035,.258,.071),vec3(.037,.033,.028)),.016);
  d=sm(d,eli(c-vec3(.035,.2,.071),vec3(.036,.032,.028)),.016);
  d=sm(d,eli(l-vec3(.034,.142,.07),vec3(.035,.032,.027)),.016);
  d=sm(d,eli(l-vec3(.031,.062,.066),vec3(.035,.06,.027)),.024);
  d=sm(d,eli(l-vec3(.096,.115,.016),vec3(.042,.085,.06)),.03);
  // costas: lombar, dorsal e escápula
  d=sm(d,fus(l,vec3(.03,-.02,-.06),vec3(.032,.18,-.066),.03,.03,.006),.02);
  d=sm(d,fus(c,vec3(.032,.18,-.066),vec3(.03,.46,-.07),.03,.034,.004),.022);
  d=sm(d,fus(c,vec3(.055,.12,-.045),vec3(.118,.35,-.042),.036,.058,.014),.026);
  d=sm(d,eli(c-vec3(.092,.415,-.066),vec3(.068,.075,.04)),.024);
  // pescoço
  d=sm(d,fus(c,vec3(0.,.49,-.022),vec3(0.,.61,-.002),.056,.052,0.),.028);
  cb=sm(cb,fus(h,vec3(0.,-.18,-.014),vec3(0.,-.05,-.01),.056,.05,0.),.03);
  cb=sm(cb,fus(h,vec3(.034,-.09,-.008),vec3(.014,-.19,.026),.014,.011,.002),.03);
  float q=eli(l-vec3(0.,-.03,-.004),vec3(.156,.14,.108));
  q=sm(q,eli(l-vec3(.07,-.055,-.046),vec3(.084,.092,.076)),.05);
  q=sm(q,eli(l-vec3(0.,.1,.001),vec3(.147,.21,.106)),.05);
  q=sm(q,fus(l,vec3(0.,-.06,.022),vec3(0.,-.085,-.01),.062,.06,0.),.05);
  pano=max(sm(q,d-.004,.02),l.y-.085);
  return sm(d,cb,.025);}
float lig(vec3 p,vec4 a,vec4 b,float g){return fus(p,a.xyz,b.xyz,a.w,b.w,g);}
float corpo(vec3 p){
  pano=9.;float d=o0?tronco(p):9.,b0=9.,b1=9.;
  d=sm(d,min(perna(p,S[5],S[7],S[9],o5,o7,o9),perna(p,S[6],S[8],S[10],o6,o8,o10)),.035);
  // lado direito e esquerdo: 0-2 peito e dorsal, 3 trapézio, 4-6 ombro, 7 e 8 antebraço
  if(o11)for(int i=0;i<4;i++)d=sm(d,lig(p,LA[i],LB[i],LG[i]),i==3?.05:.03);
  if(o12)for(int i=9;i<13;i++)d=sm(d,lig(p,LA[i],LB[i],LG[i]),i==12?.05:.03);
  if(o1){for(int i=4;i<7;i++)b0=sm(b0,lig(p,LA[i],LB[i],LG[i]),.012);b0=sm(b0,braco((S[3]*vec4(p,1.)).xyz),.02);}
  if(o2){for(int i=13;i<16;i++)b1=sm(b1,lig(p,LA[i],LB[i],LG[i]),.012);b1=sm(b1,braco((S[4]*vec4(p,1.)).xyz),.02);}
  if(o3)for(int i=7;i<9;i++)b0=sm(b0,lig(p,LA[i],LB[i],LG[i]),.018);
  if(o4)for(int i=16;i<18;i++)b1=sm(b1,lig(p,LA[i],LB[i],LG[i]),.018);
  return sm(d,min(sm(b0,mao0(p),.02),sm(b1,mao1(p),.02)),.026);}
float caixa(vec3 p,vec4 c,vec4 h){vec3 q=p-c.xyz;float s=sin(c.w),k=cos(c.w);q=vec3(q.x,k*q.y+s*q.z,-s*q.y+k*q.z);vec3 d=abs(q)-h.xyz+h.w;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-h.w;}
// Peça curta e muito grossa é anilha: disco, não cápsula
float disco(vec3 p,vec4 a,vec4 b){vec3 q=p-a.xyz,d=b.xyz-a.xyz;float l=length(d)*.5;d/=l*2.;float y=dot(q,d);vec2 e=vec2(length(q-d*y)-a.w,abs(y-l)-l)+.008;return length(max(e,0.))+min(max(e.x,e.y),0.)-.008;}
float ferro(vec3 p){float d=9.;if(!oF)return d;for(int i=0;i<${N.barra};i++){if(i>=nBarra)break;d=min(d,GA[i].w>.12?disco(p,GA[i],GB[i]):cap(p,GA[i],GB[i]));}for(int i=0;i<${N.caixa};i++){if(i>=nCaixa)break;d=min(d,caixa(p,XC[i],XH[i]));}return d;}
float cena(vec3 p){float c=corpo(p);return min(min(c,pano),ferro(p));}
vec3 normal(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*cena(p+e.xyy)+e.yyx*cena(p+e.yyx)+e.yxy*cena(p+e.yxy)+e.xxx*cena(p+e.xxx));}
// barra e cós da bermuda: um risco fino, só na cor
float risco(float x){return 1.-.16*smoothstep(.0022,.0006,abs(x));}
float costura(vec3 p){
  float y=(S[0]*vec4(p,1.)).y;vec3 a=(S[5]*vec4(p,1.)).xyz,b=(S[6]*vec4(p,1.)).xyz;
  return risco(y-.055)*risco((length(a.xz)<length(b.xz)?a.y:b.y)-.236);}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-tela)/tela.y;
  vec2 q=(uv+vec2(0.,livre))/(1.-livre);// a cena desce para baixo da faixa livre; a luz do fundo fica onde está
  vec3 w=normalize(alvo-olho),r=normalize(cross(w,vec3(0.,1.,0.))),v=cross(r,w),rd=normalize(q.x*r+q.y*v+3.4*w);
  vec3 fundo=mix(vec3(.2,.2,.21),vec3(.1),smoothstep(.1,1.6,length(uv*vec2(.8,1.)-vec2(-.2,.25))));fundo=mix(fundo,vec3(.02)+vec3(.29,.29,.3)*pow(smoothstep(1.55,0.,length((uv-vec2(.62,.12))*vec2(1.,.85))),1.5),clima);vec3 cor=fundo;
  float tc=rd.y<0.?-olho.y/rd.y:99.,fim=length(uCentro-olho)+uRaio;
  float t=max(.05,length(uCentro-olho)-uRaio),d=1.,perto=9.;
  bool bate=false;float px=2./(tela.y*(1.-livre)*3.4);
  bool fora=raio(olho,rd,uCentro)>uRaio;
  if(!fora){marca(olho,rd,0.);for(int i=0;i<72;i++){vec3 p=olho+rd*t;d=cena(p);if(d<.001){bate=true;break;}perto=min(perto,d/(t*px));t+=d*.9;if(t>tc+.1||t>fim)break;}}
  if(bate&&t<tc+.05){
    vec3 p=olho+rd*t;marca(p,vec3(0.),.05);vec3 n=normal(p);float dc=corpo(p),dp=pano,df=ferro(p);bool eCorpo=min(dc,dp)<df,ePano=dp<dc;
    vec3 L1=normalize(-w*.42+v*.95-r*.75),L2=normalize(w*.35+v*.25+r*.9);
    float dif=clamp((dot(n,L1)+.3)/1.3,0.,1.),con=max(dot(n,L2),0.),ceu=.5+.5*n.y,bor=pow(1.-max(dot(n,-rd),0.),3.5);
    // vincos entre os músculos e a sombra larga de uma parte sobre a outra
    float ao=clamp(cena(p+n*.022)/.022,0.,1.)*.45+clamp(cena(p+n*.08)/.08,0.,1.)*.55;
    vec3 base=eCorpo?(ePano?vec3(.17,.18,.17)*costura(p):vec3(.97,.97,.98)):vec3(.2,.2,.22);
    float aceso=0.;// o músculo do exercício, em verde com luz própria
    if(eCorpo){for(int i=0;i<${N.musc};i++){if(i>=nMusc)break;aceso=max(aceso,smoothstep(.013,-.007,cap(p,MA[i],vec4(MB[i].xyz,MA[i].w)))*MB[i].w);}aceso*=.85+.15*forca;base=mix(base,vec3(.68,1.05,0.),aceso);}
    if(eCorpo&&dif>.05){float s=1.,h=.02;marca(p,L1,.07);for(int i=0;i<9;i++){float a=cena(p+n*.012+L1*h);s=min(s,a/h*3.5+.12);h+=clamp(a,.018,.07);}s=clamp(s,0.,1.);dif*=mix(.5,1.,s*s*(3.-2.*s));}
    cor=base*((eCorpo?.2+.26*ceu:.15+.24*ceu)*ao+.74*dif*(.55+.45*ao)+.2*con*ao)+vec3(1.)*bor*(eCorpo?.16:.12)*ao+vec3(.7,.72,.66)*clima*(bor*.4+con*.06)*ao;cor=mix(cor,vec3(.72,1.05,.02),aceso*.42);
  }else if(tc<9.&&length(olho+rd*tc-vec3(uCentro.x,0.,uCentro.z))<uRaio+.3){
    vec3 p=olho+rd*tc;marca(p,vec3(0.),.25);float s=clamp(cena(p+vec3(0.,.03,0.))/.28,0.,1.);cor=mix(fundo*.35,fundo,smoothstep(0.,1.,s));}
  if(!bate)cor=mix(mix(vec3(.4),fundo*1.5,clima),cor,smoothstep(0.,1.3,perto)*.75+.25);
  if(bate)cor=cor*1.12/(1.+cor*.2);// segura o branco para não estourar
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
  const w=[-Math.sin(giro)*Math.cos(alto),-Math.sin(alto),-Math.cos(giro)*Math.cos(alto)],r=V.n(V.x(w,[0,1,0])),v=V.x(r,w);
  // `foco`: câmera na altura `y`, à distância `D`, com o personagem `x` para o lado do centro
  if(mov.foco){const{x,y,D}=mov.foco,alvo=V.s([0,y,0],V.m(r,-x*D/3.4));return{alvo,olho:V.d(alvo,V.m(w,D))};}
  const l=pontos(mov);
  const lim=e=>{let a=9,b=-9;l.forEach(([p,q])=>{const x=V.p(p,e);a=Math.min(a,x-q);b=Math.max(b,x+q);});return(a+b)/2;};
  const alvo=V.s(V.s(V.m(r,lim(r)),V.m(v,lim(v))),V.m(w,lim(w)));let D=1.6;
  l.forEach(([p,q])=>{const e=V.d(p,alvo),z=V.p(e,w);D=Math.max(D,(Math.abs(V.p(e,r))+q)*3.4/(asp*.92)-z,(Math.abs(V.p(e,v))+q)*3.4/.92-z);});
  return{alvo,olho:V.d(alvo,V.m(w,D))};
}

// Desenha no canvas do motor e devolve a área usada (canto de baixo, à esquerda)
// `clima` acende a luz cinza do palco; sem ele o fundo é o cinza das listas. `livre` é a parte
// do alto do quadro (0 a 1) onde o personagem não entra, porque ali fica o menu
function desenha(mov,k,giro,alto,w,h,forca,clima,livre){
  livre=livre||0;
  if(!disponivel())return null;
  const G=liga();if(!G)return null;
  const{gl,tela,loc}=G;if(tela.width<w)tela.width=w;if(tela.height<h)tela.height=h;
  const v3=(n,a)=>gl.uniform3f(loc(n),a[0],a[1],a[2]);
  const lista=(n1,n2,l,max)=>{const a=new Float32Array(max*4),b=new Float32Array(max*4);l.slice(0,max).forEach((c,i)=>{a.set([...c[0],c[2]],i*4);b.set([...c[1],c[3]],i*4);});gl.uniform4fv(loc(n1),a);gl.uniform4fv(loc(n2),b);};
  const M=monta(mov,k),C=camera(mov,giro,alto,w/(h*(1-livre)));
  gl.viewport(0,0,w,h);gl.uniform2f(loc("tela"),w,h);v3("alvo",C.alvo);v3("olho",C.olho);gl.uniform1f(loc("forca"),forca==null?k:forca);gl.uniform1f(loc("clima"),clima?1:0);gl.uniform1f(loc("livre"),livre);
  gl.uniformMatrix4fv(loc("S[0]"),false,new Float32Array(M.seg.flat()));v3("uH0",M.centros[0]);v3("uH1",M.centros[1]);
  // esfera que envolve a cena: fora dela o raio nem começa
  const pts=[M.cab,...M.cap.flatMap(c=>[c[0],c[1]]),...M.barras.flatMap(c=>[c[0],c[1]]),...M.caixas.flatMap(c=>[-1,1].map(l=>V.s(c[0],V.m(c[1],l))))],cx=[0,1,2].map(i=>(Math.min(...pts.map(p=>p[i]))+Math.max(...pts.map(p=>p[i])))/2);
  v3("uCentro",cx);gl.uniform1f(loc("uRaio"),Math.max(...pts.map(p=>Math.hypot(...V.d(p,cx))),...M.barras.filter(b=>b[2]>.12).map(b=>Math.hypot(...V.d(b[0],cx))+b[2]))+.13);
  lista("HA[0]","HB[0]",M.dedos,N.mao*2);lista("LA[0]","LB[0]",M.liga,N.liga);lista("PA[0]","PB[0]",M.partes.map(x=>[x[0],x[1],x[2],0]),N.parte);gl.uniform1fv(loc("LG[0]"),new Float32Array(M.liga.map(c=>c[4])));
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
