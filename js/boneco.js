// Boneco 3D que demonstra os exercícios: articulações, mãos, câmera e ritmo. O movimento de cada
// exercício está em movimentos.js e o corpo que veste a pose, com o desenho, em corpo.js.
// Eixos: a pessoa olha para +z, +y é para cima, +x é a esquerda dela. Medidas em metros.
const Motor3D=(()=>{
const V={
  s:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],m:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],d:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  p:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],n:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];},
  x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  mix:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),perp:(a,e)=>V.d(a,V.m(e,V.p(a,e)))};
const VIES=Math.tan(15*Math.PI/180);// o quanto a barra pode cruzar a palma na diagonal
const OSSO={braco:.29,ante:.27,coxa:.44,canela:.43},PIVO=.17;// PIVO: onde a coluna enrola

// Articulação do meio (cotovelo ou joelho), dobrando para o lado de `polo`.
// `falta` diz quanto o alvo ficou fora do alcance: os testes exigem zero.
function dobra(a,alvo,l1,l2,polo){
  let v=V.d(alvo,a),L=Math.hypot(...v);const max=(l1+l2)*.999,falta=Math.max(0,L-max);if(falta){v=V.m(v,max/L);L=max;}
  const u=V.n(v),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),q=V.n(V.perp(polo,u));
  return{meio:V.s(a,V.s(V.m(u,x),V.m(q,h))),fim:V.s(a,v),falta};
}
// Mão fechada em volta de algo de raio `R` centrado em `g`. `pol` aponta para o polegar, ao longo
// do que se segura; `hd` vai do punho aos nós dos dedos; `n` sai da palma para o objeto. São duas pegadas:
// - puxar e carregar: o peso fica no gancho dos dedos, com a mão na linha do antebraço;
// - empurrar (`apoio`): o peso fica na base da palma, bem em cima do antebraço, e a mão vai um pouco para
//   trás. Com a pegada de puxar, o peso ficaria à frente do antebraço e dobraria o punho.
// `viés`: quanto a mão atravessa a barra na diagonal (tangente), para o punho não entortar de lado.
const PALMA=.096;// do punho aos nós dos dedos
function maoEm(g,R,pol,hd,n,apoio,vies){
  const r=R+.0125,D=apoio?.056:.078;
  if(apoio){const e=Math.atan((r+.004)/D),c=Math.cos(e),q=Math.sin(e);[hd,n]=[V.d(V.m(hd,c),V.m(n,q)),V.s(V.m(n,c),V.m(hd,q))];}
  const cap=[],no=(ang,k)=>V.s(g,V.s(V.m(pol,k),V.s(V.m(n,-r*Math.cos(ang)),V.m(hd,r*Math.sin(ang)))));
  const punho=V.s(g,V.s(V.m(pol,-D*(vies||0)),V.s(V.m(n,-r-.004),V.m(hd,-D)))),a0=Math.atan(.024/r);
  // No apoio a palma passa da barra, e a primeira falange dá a volta até encostar do outro lado
  const alem=PALMA-D,H=Math.hypot(alem,r),volta=c=>Math.atan2(alem,r)+Math.acos(Math.max(-1,Math.min(1,(H*H+r*r-(.04*c)**2)/(2*H*r))));
  const raiz=k=>apoio?V.s(g,V.s(V.m(pol,k),V.s(V.m(n,-r),V.m(hd,alem)))):no(a0,k);
  [[.03,.017],[0,.0185],[-.03,.016]].forEach(([k,e])=>cap.push([V.s(punho,V.m(pol,k*.42)),V.s(raiz(k),V.m(n,-.004)),.021,e]));
  [[.034,.96],[.0115,1.05],[-.0115,.98],[-.033,.8]].forEach(([k,c])=>{const q=apoio?[raiz(k),...[0,.028,.05].map(x=>no(volta(c)+x*c/r,k))]:[0,.04,.068,.09].map(x=>no(a0+x*c/r,k));
    cap.push([q[0],q[1],.0125,.0115],[q[1],q[2],.0115,.0105],[q[2],q[3],.0105,.0092]);});
  const base=V.s(punho,V.s(V.m(pol,.02),V.m(hd,.022))),d=R>.2?[[0,.05],[.075/r,.068]]:R>.03?[[.0,.05],[.5,.068]]:apoio?[[-.022/r,.06],[-.058/r,.05]]:[[-.036/r,.046],[-.066/r,.044]];
  cap.push([base,no(d[0][0],d[0][1]),.0185,.0135],[no(d[0][0],d[0][1]),no(d[1][0],d[1][1]),.0135,.0108]);
  return{cap,punho,centro:V.s(g,V.s(V.m(hd,-.015),V.m(n,-Math.max(0,r-.03))))};
}
const eixos=a=>({u:[0,Math.cos(a),Math.sin(a)],f:[0,-Math.sin(a),Math.cos(a)]});

// Quadro de medidas de uma parte: x para fora do corpo, y ao longo do osso, z para a frente
const quadro=(o,y,z,s)=>{const x=V.m(V.x(y,z),s);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.p(x,o),-V.p(y,o),-V.p(z,o),1];};

// Cada músculo e o seu número no mapa pintado do corpo (`ids`, em modelos/corpo-1.bin)
const MUSCULOS={peito:[1,2],peitoSuperior:[2],ombroFrente:[3],biceps:[4],abdomen:[5],quadriceps:[6],dorsal:[7],ombroTras:[8],triceps:[9],panturrilha:[10],posterior:[11],gluteo:[13],ombroLateral:[15]};

// Só um equipamento, sem ninguém
function montaPeca(mov,k){
  const barras=[],caixas=[];mov.peca(k).forEach(x=>(x.caixa?caixas:barras).push(x));
  const vs=[...barras.flatMap(b=>[b[0],b[1]]),...caixas.map(c=>c[0])],cab=[0,1,2].map(i=>(Math.min(...vs.map(v=>v[i]))+Math.max(...vs.map(v=>v[i])))/2);
  return{seg:[],cap:[],dedos:[],centros:[],cab,barras,caixas,falta:0};
}
// Pose (descrita em movimentos.js) -> tudo o que vai para a tela
function monta(mov,k){
  if(mov.peca)return montaPeca(mov,k);
  const P=mov.pose(k),A=eixos(P.inclina||0),B=eixos((P.inclina||0)+(P.curva||0)),pivo=V.s(P.quadril,V.m(A.u,PIVO));
  const T=(x,y,z)=>{const e=y>PIVO?B:A,o=y>PIVO?pivo:P.quadril,q=y>PIVO?y-PIVO:y;return[o[0]+x,o[1]+e.u[1]*q+e.f[1]*z,o[2]+e.u[2]*q+e.f[2]*z];};
  const nuca=T(0,.55,0),cab=V.s(nuca,V.m(V.n(P.olhar||V.mix(B.u,[0,1,.05],P.cabeca==null?.6:P.cabeca)),.17));
  const cap=[],dedos=[],centros=[],m={T,cab,u:B.u,f:B.f};let falta=0;
  // `seg`: o quadro de cada parte do corpo, que corpo.js transforma em ossos
  const cu=V.n(V.d(cab,nuca)),cf=V.n(V.perp(B.f,cu)),seg=[quadro(P.quadril,A.u,A.f,1),quadro(V.s(pivo,V.m(B.u,-PIVO)),B.u,B.f,1),quadro(cab,cu,cf,1)];
  // contorno simples do corpo, para enquadrar e para os testes de chão e de saltos
  const osso=(a,r1,b,r2,gordo,lado)=>cap.push([a,b,r1,r2,[...(lado||[0,0,0]),gordo]]);
  [-1,1].forEach(s=>{
    // Braço: por ângulos (`cima` e `ante`) ou pelo ponto que a mão segura (`g`)
    const H=P.mao(s,m),o=T(s*.185,.47+(H.ombro==null?P.ombro||0:H.ombro),0),R=H.raio==null?.014:H.raio,polo=H.polo||[s*.3,-1,-.3];
    // A mão segue o antebraço, e o antebraço depende de onde a mão põe o punho: poucas voltas acertam os dois
    const pega=(fd,g)=>{
      const u=V.n(fd);let pol=H.palma?V.m(V.n(V.x(H.palma,V.perp(u,V.n(H.palma)))),s):V.n(H.pol);
      // `gira`, no movimento: alça, corda ou elástico, que se ajeitam na mão em vez de entortar o punho
      const c=V.p(u,pol);if(mov.gira&&Math.abs(c)>.1)pol=V.n(V.d(pol,V.m(u,c-.1*Math.sign(c))));
      const hd=V.n(V.perp(u,pol)),n=V.m(V.x(hd,pol),s),t=H.palma?0:Math.max(-VIES,Math.min(VIES,V.p(u,pol)/Math.max(.2,V.p(u,hd))));
      return Object.assign(maoEm(g,R,pol,hd,n,mov.empurra&&!H.palma&&R<.03,t),{pol,n});
    };
    let g=H.g,b,M;
    if(H.cima){const meio=V.s(o,V.m(V.n(H.cima),OSSO.braco)),fim=V.s(meio,V.m(V.n(H.ante),OSSO.ante));b={meio,fim,falta:0};
      M=pega(H.dedos||H.ante,[0,0,0]);g=V.d(fim,M.punho);M=pega(H.dedos||H.ante,g);}
    else{b=dobra(o,g,OSSO.braco,OSSO.ante,polo);for(let i=0;i<(H.dedos?1:5);i++){M=pega(H.dedos||V.d(b.fim,b.meio),g);b=dobra(o,M.punho,OSSO.braco,OSSO.ante,polo);}}
    const pol=M.pol;
    falta=Math.max(falta,b.falta);dedos.push(...M.cap);centros.push(M.centro);
    const e1=V.n(V.d(b.meio,o)),L=V.perp(V.n(V.d(b.fim,b.meio)),e1),fr=Math.hypot(...L)>.08?V.n(L):V.n(V.perp(H.cima?B.f:V.m(polo,-1),e1));
    seg[s<0?3:4]=quadro(o,e1,fr,-s);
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
    const sl=V.n(V.perp(sola,dir));seg[s<0?9:10]=quadro(j.fim,sl,V.n(dir),-s);
    m[s]={ombro:o,cotovelo:b.meio,punho:b.fim,mao:g,pol,biceps:fr,quadril:q,joelho:j.meio,pe:j.fim,ponta:pt(.052,.15),frente};
  });
  const barras=[],caixas=[];(P.aparelho?P.aparelho(m):[]).forEach(x=>(x.caixa?caixas:barras).push(x));
  return{seg,cap,dedos,centros,cab,A,B,barras,caixas,falta,m};
}

// Distância e centro para o corpo e o peso caberem no quadro, em qualquer ângulo.
// A torre e os cabos ficam de fora da conta: podem sair pela borda.
const _pontos=new WeakMap();
function pontos(mov){
  if(!_pontos.has(mov))_pontos.set(mov,(mov.ciclo?[0,.17,.33,.5,.67,.83]:[0,.35,.7,1]).flatMap(k=>{const M=monta(mov,k);
    return[...(mov.peca?[[M.cab,.02]]:[[M.cab,.11]]),...M.cap.flatMap(c=>[[c[0],c[2]],[c[1],c[3]]]),...(mov.peca?[]:M.centros.map(c=>[c,.08])),...M.barras.filter(b=>!b.fora).flatMap(b=>[[b[0],b[2]],[b[1],b[3]]]),
      ...(mov.peca?M.caixas.flatMap(c=>[-1,1].flatMap(a=>[-1,1].map(l=>[V.s(c[0],[a*c[1][0],l*c[1][1]*Math.cos(c[2]||0),0]),.03]))):[]),...M.caixas.filter(c=>!c.fora).flatMap(c=>[-1,1].map(l=>[V.s(c[0],V.m([0,-Math.sin(c[2]||0),Math.cos(c[2]||0)],l*c[1][2])),.05]))];}));
  return _pontos.get(mov);
}
function camera(mov,giro,alto,asp){
  const w=[-Math.sin(giro)*Math.cos(alto),-Math.sin(alto),-Math.cos(giro)*Math.cos(alto)],r=V.n(V.x(w,[0,1,0])),v=V.x(r,w);
  // `foco`: câmera na altura `y`, à distância `D`, com o personagem `x` para o lado do centro
  if(mov.foco){const{x,y,D}=mov.foco,alvo=V.s([0,y,0],V.m(r,-x*D/3.4));return{alvo,olho:V.d(alvo,V.m(w,D))};}
  const l=pontos(mov);
  const lim=e=>{let a=9,b=-9;l.forEach(([p,q])=>{const x=V.p(p,e);a=Math.min(a,x-q);b=Math.max(b,x+q);});return(a+b)/2;};
  const alvo=V.s(V.s(V.m(r,lim(r)),V.m(v,lim(v))),V.m(w,lim(w)));let D=mov.peca?.5:1.6;
  l.forEach(([p,q])=>{const e=V.d(p,alvo),z=V.p(e,w);D=Math.max(D,(Math.abs(V.p(e,r))+q)*3.4/(asp*.92)-z,(Math.abs(V.p(e,v))+q)*3.4/.92-z);});
  return{alvo,olho:V.d(alvo,V.m(w,D))};
}

// 1 s de força, meio segundo segurando, 2,2 s de volta, um respiro. No cardio (`volta`, em segundos), roda sem parar
const CICLO=4.1;
function fase(t,volta){if(volta)return t/volta%1;const c=t%CICLO,s=x=>x*x*(3-2*x);return c<1?s(c):c<1.5?1:c<3.7?1-s((c-1.5)/2.2):0;}
return{V,monta,camera,fase,MUSCULOS};
})();
