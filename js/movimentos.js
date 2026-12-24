// O movimento de cada exercício do catálogo, para o boneco 3D (boneco.js).
// Todo exercício de data.js precisa de uma entrada aqui: os testes cobram. Como criar uma: PROJETO.md.
//
// pose(k): k=0 é o ponto de maior alongamento e k=1 o de maior contração.
//   quadril, inclina (graus: + à frente, -90 deitado de costas), curva (coluna enrolando), ombro (sobe)
//   mao(s): s=-1 direita, s=1 esquerda. Por ângulos (cima, ante) ou pelo ponto segurado (g).
//           `pol` é para onde aponta o polegar; `raio` é a grossura do que se segura.
//   pe(s):  tornozelo em `p`, ou ângulos (coxa, canela); `dir` é a ponta do pé.
// `capa` é o k da imagem parada das listas (sem ela, 1). `lado:1` acende só o músculo do lado que trabalha.
const MOVIMENTOS=(()=>{
const{V}=Motor3D,G=Math.PI/180;
const mix=(a,b,t)=>a+(b-a)*t;
const sag=(a,x)=>V.n([x||0,-Math.cos(a*G),Math.sin(a*G)]);// de lado: 0 baixo, 90 frente, 180 cima, -90 trás
const lat=(a,s,z)=>V.n([s*Math.sin(a*G),-Math.cos(a*G),z||0]);// de frente: 0 baixo, 90 para o lado
const deOmbro=(o,a,om)=>[o[0],o[1]-Math.cos(a*G)*(.47+(om||0)),o[2]-Math.sin(a*G)*(.47+(om||0))];// quadril a partir da linha dos ombros

// ── Pegadas e apoios ──
const pronada=s=>[-s,0,0],supinada=s=>[s,0,0],neutra=a=>sag(a+90);
const solta=s=>({cima:sag(4,s*.16),ante:sag(16,s*.05),pol:[0,.2,1],raio:.034});
const apoiada=(s,p,palma,dedos,x)=>Object.assign({g:V.s(p,V.m(palma,.18)),raio:.15,palma,dedos,polo:[s,.1,-.2]},x);

// ── Pés ──
const emPe=(s,z,x)=>({p:[s*(x||.11),.08,z||0]});
const sentado=s=>({p:[s*.18,.08,.44],polo:[s*.1,1,.5]});
const ajoelhado=s=>({coxa:sag(2,s*.06),canela:[0,0,-1],dir:[0,-.05,-1],sola:[0,1,0]});

// ── Aparelhos ── `fora`: não entra no enquadramento
const barra=(a,b,r,fora)=>Object.assign([a,b,r,r],{fora});
const caixa=(c,meia,giro,fora)=>Object.assign([c,meia,giro||0],{caixa:true,fora});
const halter=(c,eixo)=>{const e=V.n(eixo),q=k=>V.s(c,V.m(e,k));return[barra(q(-.09),q(.09),.014),barra(q(-.112),q(-.078),.05),barra(q(.078),q(.112),.05)];};
const halteres=m=>[...halter(m[-1].mao,m[-1].pol),...halter(m[1].mao,m[1].pol)];
const torre=(x,z)=>[caixa([x,1.08,z],[.05,1.08,.05],0,true),caixa([x,.03,z],[.17,.03,.17],0,true)];
// A torre fica em (x,z) e o cabo sai a `braco` metros dela, na direção da pessoa. O cabo tem que cair como na
// máquina de verdade: os testes cobram o ângulo. `alta`: polia acima da cabeça, com a roldana dentro do quadro
const polia=(x,y,z,braco,alta)=>{const d=V.n([-x,0,-z]),b=braco||.1,p=[x+d[0]*b,y,z+d[2]*b];
  return{p,pecas:[...torre(x,z),barra([x,y+(alta?.06:0),z],[p[0],y+(alta?.06:0),p[2]],alta?.026:.034,true),...(alta?[barra([p[0]-.016,y,p[2]],[p[0]+.016,y,p[2]],.045)]:[])]};};
const puxador=(m,P)=>{const a=V.s(m.mao,V.m(m.pol,-.06)),b=V.s(m.mao,V.m(m.pol,.06)),n=V.s(m.mao,V.m(V.n(V.d(P.p,m.mao)),.15));
  return[...P.pecas,barra(a,b,.014),barra(a,n,.007),barra(b,n,.007),barra(n,P.p,.006,true)];};
const corda=(m,P)=>{const c=V.mix(m[-1].mao,m[1].mao,.5),n=V.s(c,V.m(V.n(V.d(P.p,c)),.2)),l=s=>{const d=V.n(V.d(n,m[s].mao)),e=V.m(m[s].pol,V.p(m[s].pol,d)<0?-1:1);
    return[barra(V.s(m[s].mao,V.m(e,-.07)),V.s(m[s].mao,V.m(e,.05)),.014),barra(V.s(m[s].mao,V.m(e,.05)),n,.011)];};
  return[...P.pecas,...l(-1),...l(1),barra(n,P.p,.006,true)];};
const barraReta=(m,P,x,queda)=>{const y=m[1].mao[1],z=m[1].mao[2],c=[0,y,z],q=queda||0;return[...P.pecas,barra([-x,y,z],[x,y,z],.015),
  ...(q?[barra([-x,y,z],[-x-.12,y-q,z],.015),barra([x,y,z],[x+.12,y-q,z],.015)]:[]),barra(c,P.p,.006,true)];};
const barraFixa=()=>{const z=-.62;return[...torre(0,z),barra([-.52,2.2,0],[.52,2.2,0],.016),barra([-.3,2.2,0],[-.05,2.12,z],.022,true),barra([.3,2.2,0],[.05,2.12,z],.022,true)];};
const pes=(z,x)=>[barra([-(x||.17),.025,z],[x||.17,.025,z],.022)];
const banco=(z0,z1)=>[caixa([0,.41,(z0+z1)/2],[.14,.045,Math.abs(z1-z0)/2]),barra([0,.38,z1-.08],[0,.03,z1-.08],.024),barra([0,.38,z0+.12],[0,.03,z0+.12],.024),...pes(z0+.12),...pes(z1-.08)];
const bancoAtravessado=(z,topo)=>[caixa([0,topo-.045,z],[.4,.045,.14]),barra([-.3,topo-.07,z],[-.3,.02,z],.022),barra([.3,topo-.07,z],[.3,.02,z],.022)];
// Banco com encosto: a pessoa sentada em `q`, tronco inclinado em `a` graus
const encosto=(q,a)=>{const u=[0,Math.cos(a*G),Math.sin(a*G)],f=[0,-u[2],u[1]],c=V.s(q,V.s(V.m(u,.32),V.m(f,-.162)));
  return[caixa([0,.41,q[2]+.05],[.15,.045,.19]),caixa(c,[.14,.04,.36],Math.atan2(u[1],-u[2])),barra([0,.38,q[2]+.08],[0,.03,q[2]+.08],.024),barra(V.s(c,V.m(f,-.03)),[0,.03,c[2]-.02],.022),...pes(q[2]+.08),...pes(c[2]-.02)];};
const sandbag=(c,s)=>[barra([c[0]-.21,c[1],c[2]],[c[0]+.21,c[1],c[2]],s||.075)];

// ── Peças de pose que se repetem ──
const SENTADO=[0,.56,0];
// Empurrar halteres para cima: o braço vai de `e0` a `e1` graus acima do ombro, `aberto` graus longe do
// tronco, e o antebraço fica na vertical, com o peso em cima do cotovelo
const empurra=(k,e0,e1,aberto)=>s=>{const e=mix(e0,e1,k)*G,A=aberto*G,t=mix(0,13,k)*G;
  return{cima:[s*Math.cos(e)*Math.sin(A),Math.sin(e),Math.cos(e)*Math.cos(A)],ante:[-s*Math.sin(t),Math.cos(t),0],pol:pronada(s)};};
const supino=a=>k=>{const q=SENTADO;return{quadril:q,inclina:a*G,cabeca:0,mao:empurra(k,-24,74,60),pe:sentado,
  aparelho:m=>[...(a<-80?banco(-.8,.2):encosto(q,a)),...halteres(m)]};};
const pendurado=(k,I,sh,mao,pernas)=>({quadril:deOmbro(sh,I,.03),inclina:I*G,ombro:.03,mao,pe:pernas||(s=>({coxa:sag(4,s*.05),canela:sag(-55),dir:sag(-10)})),aparelho:barraFixa});
const remada=(k,mao,ap)=>{const a=mix(12,-4,k);return{quadril:[0,.36,-.16],inclina:a*G,cabeca:.8,mao,
  pe:s=>({p:[s*.15,.33,.68],polo:[s*.3,1,0],dir:[0,1,.25],sola:[0,-.25,1]}),
  aparelho:m=>{const P=polia(0,.52,1.12);return[caixa([0,.2,-.18],[.18,.05,.22]),barra([0,.17,-.18],[0,.02,-.18],.03),caixa([0,.33,.78],[.24,.14,.025]),...ap(m,P)];}};};
const afundo=(q,i,frente,tras,ap)=>({quadril:q,inclina:i*G,cabeca:.8,mao:s=>({cima:sag(-2,s*.24),ante:sag(5,s*.12),pol:neutra(5)}),
  pe:s=>s>0?frente:tras,aparelho:m=>[...halteres(m),...(ap||[])]});
const rosca=(k,cima,a0,a1,pol,x)=>s=>{const a=mix(a0,a1,k);return{cima:sag(cima,s*(x||.12)),ante:sag(a,s*(x?x*.7:.05)),pol:pol?pol(s,a):supinada(s)};};
// Deitado com os pés no chão. `o`: linha dos ombros, `p`: tornozelo. `ponte` dá a inclinação do tronco que
// deixa ombro, quadril e joelho em linha reta: passar dela é hiperestender a lombar.
const COXA=.44,CANELA=.43,OMBRO_QUADRIL=.49;
const angulo=(a,p,l1,l2)=>{const y=p[1]-a[1],z=p[2]-a[2],L=Math.hypot(y,z);return Math.atan2(y,z)+Math.acos(Math.min(1,(l1*l1+L*L-l2*l2)/(2*l1*L)));};
const ponte=(o,p)=>-90-angulo(o,p,OMBRO_QUADRIL+COXA,CANELA)/G;
const joelho=(q,p)=>{const a=angulo(q,p,COXA,CANELA);return[0,q[1]+Math.sin(a)*COXA,q[2]+Math.cos(a)*COXA];};
// Centro do sandbag, apoiado na dobra entre o tronco e as coxas
const saco=(o,i,p)=>{const u=[0,Math.cos(i*G),Math.sin(i*G)],f=[0,-u[2],u[1]],q=V.s(o,V.m(u,-OMBRO_QUADRIL)),c=V.n(V.d(joelho(q,p),q));
  const meia=Math.acos(Math.max(-1,Math.min(1,V.p(u,c))))/2;return V.s(q,V.m(V.n(V.s(V.s(u,c),V.m(f,.6))),Math.max(.18,.16/Math.sin(meia))));};
const BARRA=1.02;// meia barra olímpica, com as anilhas
const barraLivre=(c,x)=>[barra([-(x||BARRA),c[1],c[2]],[x||BARRA,c[1],c[2]],.015),...[-1,1].map(s=>barra([s*.74,c[1],c[2]],[s*.79,c[1],c[2]],.19))];
// Cadeira de máquina: assento, encosto e a coluna de pesos atrás (z<0) ou à frente (z>0)
const cadeira=(q,a,z)=>[...encosto(q,a),caixa([0,.75,z],[.2,.75,.09],0,true)];
const alca=(m,s)=>barra(V.s(m[s].mao,V.m(m[s].pol,-.07)),V.s(m[s].mao,V.m(m[s].pol,.07)),.016);
// ── Peso do corpo, elástico e kettlebell ──
// Corpo reto dos ombros (`o`) às pontas dos pés (`t`): o tornozelo roda sobre os dedos e o quadril nunca cai
const cruza=(o,R,t,r)=>{const dy=o[1]-t[1],dz=o[2]-t[2],L=Math.hypot(dy,dz),a=(r*r-R*R+L*L)/(2*L),h=Math.sqrt(Math.max(0,r*r-a*a)),y=t[1]+dy/L*a,z=t[2]+dz/L*a;
  return[0,y+dz/L*h,z-dy/L*h];};
const prancha=(o,t)=>{const a=cruza(o,OMBRO_QUADRIL+COXA+CANELA,t,.15),u=V.n(V.d(o,a)),tras=s=>[s*-.02,-u[1],-u[2]];
  return{quadril:V.s(o,V.m(u,-.47)),inclina:Math.atan2(u[2],u[1]),cabeca:.12,pe:s=>({coxa:tras(s),canela:tras(s),dir:V.d(t,a)})};};
// `x`: abertura das mãos; `y`: altura do apoio; o ombro desce de `alto` a `baixo` e avança sobre as mãos
// Mão espalmada em cima de um plano na altura `y`
const noPlano=(s,x,y,z,polo,dedos)=>({g:[x,y-.6,z],raio:.6,palma:[0,-1,0],dedos:dedos||[0,0,1],polo});
const flexao=(k,x,y,alto,baixo,z,polo,ap)=>Object.assign(prancha([0,mix(baixo,alto,k),z+mix(.17,.03,k)],[0,.043,0]),
  {mao:s=>noPlano(s,s*x,y,z+.078,polo(s)),aparelho:ap||(()=>[])});
const passada=k=>{const c=1-k,e=Math.sin(k*Math.PI)*.07;return afundo([0,mix(.56,.958,k),mix(-.24,0,k)],mix(8,3,k),{p:[.1,.08,.06],polo:[.06,0,1]},{p:[-.1,mix(.2,.08,k)+e,mix(-.72,.06,k)],polo:[0,mix(-1,.1,k),mix(.5,1,k)],dir:[0,-c,1-.75*c]});};
const pontePose=(k,ap)=>{const o=[0,.125,-.45],p=[0,.08,.42],i=mix(-93,ponte(o,p),k);return{quadril:deOmbro(o,i),inclina:i*G,olhar:[0,.2,-1],mao:s=>({cima:[s*.35,-.16,1],ante:[s*.1,-.08,1],palma:[0,-1,0],raio:.15}),
  pe:s=>({p:[s*.13,p[1],p[2]],polo:[s*.1,1,.3]}),aparelho:()=>ap?ap(o,i,p):[]};};
const naPonta=(k,ap)=>{const t=mix(-20,42,k)*G,dir=[0,-Math.sin(t),Math.cos(t)],sola=[0,-Math.cos(t),-Math.sin(t)],p=V.s([.1,.15,.12],V.s(V.m(dir,-.15),V.m(sola,-.052)));return{quadril:[0,p[1]+.887,p[2]+.02],inclina:2*G,
  mao:s=>s>0?(ap?{cima:sag(0,.17),ante:sag(5,.06),pol:neutra(5)}:solta(s)):{g:[-.09,1.3,.36],raio:.02,pol:[0,1,0],polo:[s,-.6,-.2]},pe:s=>s>0?{p,dir,sola}:{coxa:sag(12,-.04),canela:sag(-58),dir:sag(-25)},
  aparelho:m=>[caixa([.03,.062,.2],[.26,.062,.1]),caixa([-.09,1.08,.36],[.022,1.08,.022],0,true),...(ap?ap(m):[])]};};
const agacha=(k,mao,ap)=>{const q=[0,mix(.47,.957,k),mix(-.2,-.01,k)],a=mix(25,3,k)*G,C=[0,q[1]+Math.cos(a)*.36-Math.sin(a)*.24,q[2]+Math.sin(a)*.36+Math.cos(a)*.24];return{quadril:q,inclina:a,cabeca:.7,
  mao:(s,m)=>mao(s,m,C),pe:s=>({p:[s*.18,.08,0],polo:[s*.35,.1,1],dir:[s*.35,0,1]}),aparelho:m=>ap?ap(m,C):[]};};
const deitado=(k,curva,mao,ap)=>({quadril:[0,.125,0],inclina:-90*G,curva:curva*G,cabeca:0,mao,pe:s=>({p:[s*.13,.08,.42],polo:[s*.1,1,.3]}),aparelho:ap||(()=>[])});
const stiff=(k,ap)=>{const q=[0,mix(.9,.95,k),mix(-.23,0,k)],i=mix(70,2,k),o=[0,q[1]+Math.cos(i*G)*.47,q[2]+Math.sin(i*G)*.47];return{quadril:q,inclina:i*G,cabeca:.3,
  mao:s=>({g:[s*.17,o[1]-mix(.625,.617,k),mix(.15,.16,k)],pol:pronada(s),polo:[s,-.2,-.5]}),pe:s=>emPe(s,0),aparelho:ap};};
const lateral=(k,ap)=>{const a=mix(10,86,k);return{quadril:[0,.95,-.02],inclina:8*G,mao:s=>({cima:lat(a,s,.14),ante:lat(a-5,s,.26),pol:[0,0,1]}),pe:s=>emPe(s,0,.12),aparelho:ap};};
// Elástico com puxadores: a alça na mão e a borracha até cada ponto de `ps` (o pé, a porta)
const LIGA=.0105;
const elastico=(m,ps)=>{const alcas=[],liga=[];[-1,1].forEach(s=>{const M=m[s].mao,l=ps(s),a=V.s(M,V.m(m[s].pol,-.06)),b=V.s(M,V.m(m[s].pol,.06)),n=V.s(M,V.m(V.n(V.d(l[0],M)),.12));
  alcas.push(barra(a,b,.015),barra(a,n,.007),barra(b,n,.007));[n,...l].slice(1).forEach((p,i)=>liga.push(Object.assign(barra(i?l[i-1]:n,p,LIGA,i>0),{lima:true})));});
  return[...alcas,...liga];};
const noPe=(x,z)=>s=>[[s*x,.03,z||.03],[0,.02,z||.03]];
const porta=z=>[caixa([0,1.03,z],[.42,1.03,.022],0,true)];
// Kettlebell: a alça passa por `h` na direção `eixo`, e a bola fica para o lado de `d`
const kettle=(h,eixo,d)=>{const e=V.m(V.n(eixo),.075),n=V.n(d),a=V.s(h,V.m(e,-1)),b=V.s(h,e),c=V.s(h,V.m(n,.135));
  return[barra(a,b,.0145),barra(a,V.s(c,V.m(e,-.75)),.015),barra(b,V.s(c,V.m(e,.75)),.015),barra(V.s(c,[0,.004,0]),V.s(c,[0,-.012,0]),.088)];};

// ── Equipamentos sozinhos, para a pessoa escolher o que tem ── A parte em lima vem por último.
const lima=l=>l.map(x=>Object.assign(x,{lima:true}));
const disco=(c,e,r,g)=>barra(V.s(c,V.m(e,-g)),V.s(c,V.m(e,g)),r);
const EIXO=[1,0,0],copia=(l,d)=>l.map(x=>Object.assign([V.s(x[0],d),x.caixa?x[1]:V.s(x[1],d),...x.slice(2)],{caixa:x.caixa}));
const grandeHalter=(c,e)=>[barra(V.s(c,V.m(e,-.36)),V.s(c,V.m(e,.36)),.035),...[-1,1].flatMap(s=>[disco(V.s(c,V.m(e,s*.26)),e,.2,.06),disco(V.s(c,V.m(e,s*.4)),e,.165,.055)])];
// Do exercício fica só a máquina; as alças (e o rolo das pernas) vão em lima
const soAparelho=(id,k)=>{const M=Motor3D.monta(MOV[id],k),e=M.m[1].joelho,verde=b=>b[2]===.016||b[2]===.045,liso=b=>barra(b[0],b[1],b[2]);
  return[...M.barras.filter(b=>!verde(b)).map(liso),...(id===81?[barra([.27,e[1],e[2]],[0,.5,e[2]],.018)]:[]),...M.caixas.map(c=>caixa(c[0],c[1],c[2])),...lima(M.barras.filter(verde).map(liso))];};
const comAnilhas=n=>({camera:[.42,.16],peca:()=>[...[-1,1].flatMap(s=>Array.from({length:n},(_,i)=>disco([s*(.4+i*.1),.28,0],EIXO,.28-i*.055,.036))),...lima([barra([-.82,.28,0],[.82,.28,0],.024)])]});
const PECAS={
  nivel1:comAnilhas(1),nivel2:comAnilhas(2),nivel3:comAnilhas(3),
  halter:{camera:[.75,.35],peca:()=>[...grandeHalter([-.05,.2,-.24],V.n([1,0,.12])),...lima([barra([-.31,.2,.27],[.41,.2,.13],.036)]),...copia(grandeHalter([.05,.2,.2],V.n([1,0,-.2])).slice(1),[0,0,0])]},
  kettlebell:{camera:[.6,.2],peca:()=>[barra([0,.122,0],[0,.118,0],.116),barra([0,.03,0],[0,.026,0],.07),...lima([[-.07,.2,-.088,.275],[-.088,.275,-.05,.32],[-.05,.32,.05,.32],[.05,.32,.088,.275],[.088,.275,.07,.2]].map(l=>barra([l[0],l[1],0],[l[2],l[3],0],.018)))]},
  elastico:{camera:[.35,.3],peca:()=>[...[-1,1].flatMap(s=>[barra([s*.42,.62,.12],[s*.42,.62,-.12],.045),barra([s*.42,.62,.12],[s*.36,.44,0],.014),barra([s*.42,.62,-.12],[s*.36,.44,0],.014)]),
    ...lima((()=>{const p=t=>[-.36+.72*t,.44-.36*Math.sin(t*Math.PI),Math.sin(t*2*Math.PI)*.24];return Array.from({length:9},(_,i)=>barra(p(i/9),p((i+1)/9),.026));})())]},
  banco:{camera:[.85,.25],peca:()=>[...banco(-.7,.5),...pes(-.58),...lima([barra([-.11,.47,-.67],[.11,.47,-.67],.012)])]},
  barraFixa:{camera:[.55,.06],peca:()=>[caixa([-.62,.95,0],[.05,.95,.05]),caixa([.62,.95,0],[.05,.95,.05]),caixa([-.62,.03,0],[.07,.03,.36]),caixa([.62,.03,0],[.07,.03,.36]),...lima([barra([-.62,1.84,0],[.62,1.84,0],.035)])]},
  paralelas:{camera:[.7,.25],peca:()=>[...[-1,1].flatMap(s=>[barra([s*.3,.03,-.42],[s*.3,.03,.42],.03),barra([s*.3,.03,-.32],[s*.3,.82,-.32],.03),barra([s*.3,.03,.32],[s*.3,.82,.32],.03)]),barra([-.3,.03,-.32],[.3,.03,-.32],.03),...lima([-1,1].map(s=>barra([s*.3,.84,-.46],[s*.3,.84,.46],.036)))]},
  polia:{camera:[.6,.1],peca:()=>[caixa([0,1,-.1],[.16,1,.05]),caixa([0,.03,.05],[.34,.03,.34]),caixa([0,.52,.0],[.13,.42,.07]),barra([0,1.94,-.1],[0,1.94,.36],.04),barra([-.02,1.9,.36],[.02,1.9,.36],.075),barra([0,1.86,.36],[0,1.46,.36],.012),...lima([barra([-.4,1.42,.36],[.4,1.42,.36],.028),barra([-.4,1.42,.36],[-.5,1.34,.36],.028),barra([.4,1.42,.36],[.5,1.34,.36],.028)])]},
  barra:{camera:[.5,.2],peca:()=>[...[-1,1].flatMap(s=>[disco([s*.62,.28,0],EIXO,.28,.035),disco([s*.71,.28,0],EIXO,.21,.03),disco([s*.78,.28,0],EIXO,.14,.025)]),...lima([barra([-.95,.28,0],[.95,.28,0],.024)])]},
  sandbag:{camera:[.6,.4],peca:()=>[barra([-.34,.19,0],[.34,.19,0],.185),...lima([barra([-.22,.38,0],[-.14,.46,0],.022),barra([-.14,.46,0],[.14,.46,0],.026),barra([.14,.46,0],[.22,.38,0],.022)])]},
  smith:{camera:[.6,.12],peca:()=>[...[-1,1].flatMap(s=>[caixa([s*.62,1,0],[.045,1,.045]),caixa([s*.62,.03,0],[.06,.03,.4])]),barra([-.62,1.97,0],[.62,1.97,0],.035),...[-1,1].map(s=>disco([s*.8,1.15,.06],EIXO,.2,.04)),...lima([barra([-.92,1.15,.06],[.92,1.15,.06],.026)])]}
};
// As máquinas são as mesmas dos exercícios, sem ninguém em cima
[["legpress",79,.4,[.9,.2]],["extensora",80,.35,[.8,.2]],["flexora",81,.3,[.8,.25]],["maqPeito",83,.4,[.7,.2]],["maqRemada",84,.4,[.8,.2]],["peckdeck",86,.45,[.6,.2]],["maqOmbro",88,.4,[.65,.2]],["maqPanturrilha",90,.5,[.8,.12]]]
  .forEach(([n,id,k,camera])=>{PECAS[n]={camera,peca:()=>soAparelho(id,k)};});
const TRAS=2.5,FRENTE=.7;// câmeras de costume

const MOV={
1:{musculos:["peito"],camera:[1.05,.4],pose:supino(-90)},
2:{musculos:["peitoSuperior"],camera:[1.05,.25],pose:supino(-60)},
3:{musculos:["peito"],capa:.8,lado:1,camera:[-.45,.2],pose:k=>{const t=mix(-4,112,k),d=x=>[Math.cos(x*G),-.13,Math.sin(x*G)];return{quadril:[0,.95,0],inclina:5*G,
  mao:s=>s>0?{cima:d(t),ante:d(t+20),pol:[0,1,0]}:solta(s),pe:s=>emPe(s,s*-.14,.13),aparelho:m=>puxador(m[1],polia(1.15,1.35,-.05))};}},
4:{musculos:["peito","triceps"],camera:[1.0,.12],pose:k=>{const i=mix(32,16,k),o=[0,mix(1.55,1.81,k),mix(.28,.05,k)];return{quadril:deOmbro(o,i),inclina:i*G,cabeca:.7,
  mao:s=>({g:[s*.27,1.2,0],pol:[0,0,1],dedos:[0,-1,0],polo:[s*.35,.2,-1],raio:.018}),pe:s=>({coxa:sag(18,s*.05),canela:sag(-72),dir:sag(-30)}),
  aparelho:()=>[...torre(0,-.75),barra([-.27,1.2,-.6],[-.27,1.2,.22],.02),barra([.27,1.2,-.6],[.27,1.2,.22],.02),barra([-.27,1.2,-.6],[.27,1.2,-.6],.02)]};}},
5:{musculos:["triceps"],camera:[1.25,.15],pose:k=>{const a=mix(102,12,k);return{quadril:[0,.945,0],inclina:8*G,mao:s=>({cima:sag(6,s*.02),ante:sag(a,s*-.12),pol:pronada(s)}),pe:s=>emPe(s,0),
  aparelho:m=>barraReta(m,polia(0,2.0,.72,.27),.24)};}},
6:{musculos:["triceps"],camera:[1.2,.35],pose:k=>{const a=mix(292,191,k);return{quadril:SENTADO,inclina:-90*G,cabeca:0,mao:s=>({cima:sag(186,s*-.02),ante:sag(a,s*-.02),pol:neutra(a)}),pe:sentado,
  aparelho:m=>[...banco(-.8,.2),...halteres(m)]};}},
7:{musculos:["dorsal"],camera:[TRAS,.2],pose:k=>({quadril:SENTADO,inclina:mix(-5,-12,k)*G,ombro:mix(.045,-.015,k),cabeca:.75,
  mao:s=>({g:[s*.36,mix(1.665,1.07,k),mix(.1,.17,k)],pol:pronada(s),raio:.015,polo:[s*.25,-1,-.35]}),pe:s=>({p:[s*.15,.08,.46],polo:[s*.1,1,.5]}),
  aparelho:m=>[...barraReta(m,polia(0,2.1,.72,.56,true),.4,.07),barra([-.2,.72,.36],[.2,.72,.36],.05),barra([0,.72,.36],[0,.72,.7],.018),caixa([0,.41,-.02],[.17,.04,.19]),barra([0,.38,-.02],[0,.02,-.02],.03)]})},
8:{musculos:["dorsal"],camera:[2.15,.3],pose:k=>remada(k,s=>({g:[s*.05,mix(.66,.6,k),mix(.525,0,k)],pol:[0,1,0],polo:[s*.3,-.5,-1]}),(m,P)=>{const c=V.mix(m[-1].mao,m[1].mao,.5),n=V.s(c,[0,-.01,.13]),l=s=>[barra(V.s(m[s].mao,[0,-.06,0]),V.s(m[s].mao,[0,.06,0]),.014),barra(m[s].mao,n,.01)];
  return[...P.pecas,...l(-1),...l(1),barra(n,P.p,.006,true)];})},
9:{musculos:["dorsal"],capa:.9,lado:1,camera:[2.1,.35],pose:k=>({quadril:[.02,.93,-.22],inclina:80*G,cabeca:.25,
  mao:s=>s>0?{cima:sag(mix(2,-88,k),.16),ante:sag(mix(4,6,k),.05),pol:neutra(mix(2,6,k))}:apoiada(s,[-.17,.475,.24],[0,-1,0],[0,0,1]),
  pe:s=>s>0?{p:[.2,.08,-.34]}:{coxa:sag(0,-.05),canela:[0,0,-1],dir:[0,-.05,-1],sola:[0,1,0]},
  aparelho:m=>[caixa([-.14,.41,-.08],[.14,.045,.56]),barra([-.14,.38,.36],[-.14,.03,.36],.024),barra([-.14,.38,-.5],[-.14,.03,-.5],.024),...halter(m[1].mao,m[1].pol)]})},
10:{musculos:["dorsal"],camera:[1.9,.15],pose:k=>{const a=mix(119,-4,k);return{quadril:[0,.945,-.05],inclina:15*G,ombro:mix(.035,-.015,k),cabeca:.7,mao:s=>({cima:sag(a,s*.05),ante:sag(a+18,s*-.1),pol:pronada(s)}),pe:s=>emPe(s,0,.13),
  aparelho:m=>barraReta(m,polia(0,2.1,.95,.25),.26)};}},
11:{musculos:["biceps"],camera:[1.2,.2],pose:k=>({quadril:SENTADO,inclina:-32*G,cabeca:.4,mao:rosca(k,-6,2,138,null,.3),pe:sentado,aparelho:m=>[...encosto(SENTADO,-32),...halteres(m)]})},
12:{musculos:["biceps"],lado:1,camera:[1.15,.2],pose:k=>{const q=[0,.53,0],i=10,o=[0,q[1]+Math.cos(i*G)*.47,Math.sin(i*G)*.47],d=sag(44),c=V.s(V.s(o,V.m(d,.35)),V.m([0,-d[2],d[1]],.095));return{quadril:q,inclina:i*G,cabeca:.7,
  mao:s=>s>0?{cima:sag(44,-.12),ante:sag(mix(56,158,k),-.05),pol:supinada(s)}:{cima:sag(44,.05),ante:sag(62,.55),pol:[-s,.3,0],raio:.05},pe:ajoelhado,
  aparelho:m=>[caixa(c,[.17,.045,.2],Math.atan2(-d[1],d[2])),caixa([0,.41,.72],[.15,.045,.2]),barra([0,.4,.62],[0,.03,.62],.024),barra(c,[0,.4,.56],.02),...pes(.62),...halter(m[1].mao,m[1].pol)]};}},
13:{musculos:["ombroFrente","ombroLateral"],camera:[FRENTE,.15],pose:k=>({quadril:SENTADO,inclina:-7*G,ombro:mix(0,.03,k),cabeca:.8,mao:empurra(k,-18,74,62),pe:sentado,
  aparelho:m=>[...encosto(SENTADO,-7),...halteres(m)]})},
14:{musculos:["ombroFrente","ombroLateral"],camera:[FRENTE,.15],pose:k=>({quadril:SENTADO,inclina:-7*G,ombro:mix(0,.03,k),cabeca:.8,
  mao:s=>({g:[s*mix(.13,.2,k)+s*.16*Math.sin(k*Math.PI),mix(1.17,1.66,k),mix(.27,.02,k)],pol:[s*Math.cos(k*Math.PI),0,-Math.sin(k*Math.PI)],polo:[s*mix(.25,1,k),-1,.35]}),pe:sentado,
  aparelho:m=>[...encosto(SENTADO,-7),...halteres(m)]})},
15:{musculos:["ombroLateral"],lado:1,camera:[.35,.15],pose:k=>{const a=mix(8,86,k);return{quadril:[0,.95,0],inclina:3*G,mao:s=>s>0?{cima:lat(a,s,.14),ante:lat(a-6,s,.26),pol:[0,0,1]}:solta(s),pe:s=>emPe(s,0,.13),
  aparelho:m=>puxador(m[1],polia(-.66,.2,.24))};}},
16:{musculos:["ombroTras"],camera:[2.2,.25],pose:k=>({quadril:[0,.95,-.05],inclina:mix(2,-4,k)*G,cabeca:.8,
  mao:s=>({g:[s*mix(.05,.37,k),mix(1.5,1.71,k),mix(.58,.12,k)],pol:[0,1-.4*k,-.8*k],polo:[s,.05,-.35]}),pe:s=>emPe(s,s*.12,.12),aparelho:m=>corda(m,polia(0,1.62,1.1))})},
17:{musculos:["ombroFrente"],capa:.3,lado:1,camera:[1.0,.15],pose:k=>{const a=mix(10,88,k);return{quadril:[0,.95,0],inclina:2*G,mao:s=>s>0?{cima:sag(a,.08),ante:sag(a+7),pol:pronada(s)}:solta(s),pe:s=>emPe(s,s*-.12,.11),
  aparelho:m=>puxador(m[1],polia(.36,.2,-.62))};}},
18:{musculos:["ombroTras"],lado:1,camera:[2.75,.25],pose:k=>{const t=mix(118,-6,k),d=x=>[Math.cos(x*G),mix(.12,-.08,k),Math.sin(x*G)];return{quadril:[0,.935,-.05],inclina:13*G,cabeca:.7,mao:s=>s>0?{cima:d(t),ante:d(t+14),pol:[0,1,0]}:solta(s),pe:s=>emPe(s,0,.14),
  aparelho:m=>puxador(m[1],polia(-1,1.95,.85))};}},
19:{musculos:["quadriceps","gluteo"],capa:.25,lado:1,camera:[1.25,.15],pose:k=>afundo([0,mix(.57,.93,k),mix(-.17,-.05,k)],mix(18,8,k),{p:[.1,.08,.14],polo:[.06,0,1]},{p:[-.1,mix(.52,.56,k),-.6],polo:[0,-1,.4],dir:[0,mix(-.1,-.42,k),-1]},bancoAtravessado(-.72,.455))},
20:{musculos:["gluteo","posterior"],capa:.3,camera:[2.3,.12],pose:k=>{const q=[0,mix(.55,.922,k),mix(-.16,-.02,k)],i=mix(42,3,k),o=[0,q[1]+Math.cos(i*G)*.47,q[2]+Math.sin(i*G)*.47];return{quadril:q,inclina:i*G,cabeca:.7,
  mao:s=>({g:[s*.1,o[1]-mix(.625,.59,k),o[2]+mix(.02,.2,k)],pol:[0,0,1],polo:[s,-.2,-.4]}),pe:s=>({p:[s*.36,.08,0],polo:[s,.2,.75],dir:[s*.75,0,.7]}),aparelho:halteres};}},
21:{musculos:["posterior","gluteo"],capa:.35,camera:[1.75,.15],pose:k=>stiff(k,halteres)},
22:{musculos:["gluteo"],camera:[1.75,.04],pose:k=>pontePose(k,(o,i,p)=>sandbag(saco(o,i,p)))},
23:{musculos:["panturrilha"],lado:1,camera:[2.05,.12],pose:k=>naPonta(k,m=>halter(m[1].mao,m[1].pol))},
24:{musculos:["abdomen"],camera:[1.2,.1],pose:k=>pendurado(k,mix(2,-10,k),[0,1.572,0],s=>({g:[s*.25,2.2,0],pol:pronada(s),raio:.016,polo:[s,-.3,.2]}),s=>({coxa:sag(mix(3,94,k),s*.03),canela:sag(mix(-3,84,k)),dir:sag(mix(50,130,k))}))},
25:{musculos:["dorsal"],camera:[TRAS,.05],pose:k=>pendurado(k,mix(0,-14,k),[0,mix(1.597,2.03,k),mix(0,-.16,k)],s=>({g:[s*.36,2.2,0],pol:pronada(s),raio:.016,polo:[s*.6,-1,-.15]}))},
26:{musculos:["dorsal","biceps"],camera:[1.9,.05],pose:k=>pendurado(k,mix(0,-14,k),[0,mix(1.57,2.03,k),mix(0,-.16,k)],s=>({g:[s*.18,2.2,0],pol:supinada(s),raio:.016,polo:[s*.15,-1,.5]}))},
27:{musculos:["quadriceps","gluteo"],capa:.15,camera:[.75,.12],pose:k=>agacha(k,(s,m,C)=>({g:V.s(C,[0,.113,-.02]),raio:.05,pol:[0,0,-1],dedos:[s*-.4,1,0],polo:[s*.8,-1,.1]}),(m,C)=>halter(V.s(C,[0,.05,-.02]),[0,1,0]))},
36:{musculos:["gluteo"],capa:.9,camera:[1.75,.04],pose:k=>{const o=[0,.54,-.42],p=[0,.08,.47],i=mix(-55,ponte(o,p),k),c=saco(o,i,p);return{quadril:deOmbro(o,i),inclina:i*G,olhar:[0,mix(1,.75,k),mix(-.1,-.65,k)],mao:s=>({g:V.s(c,[s*.15,0,0]),raio:.075,palma:[-s*.25,-1,-.1],polo:[s,.1,-.3]}),
  pe:s=>({p:[s*.14,p[1],p[2]],polo:[s*.1,1,.2]}),aparelho:()=>[...sandbag(c),...bancoAtravessado(-.56,.425)]};}},
120:{musculos:["gluteo"],capa:.9,camera:[1.75,.04],pose:k=>{const o=[0,.54,-.42],p=[0,.08,.47],i=mix(-55,ponte(o,p),k),q=saco(o,i,p),c=[0,q[1]+.03,q[2]];return{quadril:deOmbro(o,i),inclina:i*G,olhar:[0,mix(1,.75,k),mix(-.1,-.65,k)],mao:s=>({g:V.s(c,[s*.36,0,0]),raio:.015,pol:pronada(s),polo:[s,.1,-.3]}),
  pe:s=>({p:[s*.14,p[1],p[2]],polo:[s*.1,1,.2]}),aparelho:()=>[...barraLivre(c),...bancoAtravessado(-.56,.425)]};}},
42:{musculos:["abdomen"],camera:[1.0,.1],pose:k=>({quadril:[0,.53,-.12],inclina:mix(26,34,k)*G,curva:mix(4,60,k)*G,cabeca:0,mao:(s,c)=>({g:V.s(c.cab,V.s([s*.145,0,0],V.s(V.m(c.f,.09),V.m(c.u,.02)))),raio:.014,pol:V.n(V.s(V.m(c.u,.55),V.m(c.f,-.8))),polo:V.s([s*.35,0,0],V.s(V.m(c.u,-1),V.m(c.f,.6)))}),
  pe:ajoelhado,aparelho:m=>corda(m,polia(0,2.05,.78))})},
44:{musculos:["quadriceps","gluteo"],capa:.15,lado:1,camera:[1.25,.15],pose:passada},
51:{musculos:["peito","dorsal"],capa:.6,camera:[1.25,.35],pose:k=>{const a=mix(250,183,k),d=sag(a),C=V.s([0,.56,-.47],V.m(d,.603));return{quadril:SENTADO,inclina:-90*G,cabeca:0,mao:s=>({g:C,raio:.05,pol:neutra(a),dedos:V.s(d,[s*.28,0,0]),polo:[s,.1,.35]}),pe:sentado,
  aparelho:()=>[...banco(-.8,.2),...halter(V.s(C,V.m(d,-.095)),d)]};}},
52:{musculos:["triceps"],camera:[1.15,.15],pose:k=>{const a=mix(238,126,k);return{quadril:[0,.9,.02],inclina:34*G,cabeca:.4,mao:s=>({cima:sag(121,s*-.03),ante:sag(a,s*mix(-.12,.06,k)),pol:neutra(a)}),pe:s=>s>0?{p:[.11,.08,.3]}:{p:[-.11,.12,-.28],dir:[0,-.45,.9]},
  aparelho:m=>corda(m,polia(0,2.05,-.95))};}},
53:{musculos:["biceps"],camera:[1.0,.12],pose:k=>({quadril:[0,.95,0],inclina:0,mao:rosca(k,0,6,136,(s,a)=>neutra(a)),pe:s=>emPe(s,0,.12),aparelho:halteres})},
54:{musculos:["ombroLateral"],camera:[.35,.15],pose:k=>lateral(k,halteres)},
76:{musculos:["dorsal"],lado:1,camera:[TRAS,.2],pose:k=>({quadril:SENTADO,inclina:mix(2,-8,k)*G,ombro:0,cabeca:.75,
  mao:s=>s>0?{g:[mix(.13,.25,k),mix(1.705,1.12,k),mix(.16,.15,k)],ombro:mix(.055,-.015,k),pol:[-(1-k),0,-k-.001],polo:[.35,-1,-.5]}:apoiada(s,[-.16,.665,.2],[0,-1,-.1]),
  pe:s=>({p:[s*.15,.08,.46],polo:[s*.1,1,.5]}),aparelho:m=>[...puxador(m[1],polia(0,2.1,.72,.56,true)),barra([-.2,.72,.36],[.2,.72,.36],.05),barra([0,.72,.36],[0,.72,.7],.018),caixa([0,.41,-.02],[.17,.04,.19]),barra([0,.38,-.02],[0,.02,-.02],.03)]})},
77:{musculos:["dorsal"],lado:1,camera:[TRAS,.3],pose:k=>remada(k,s=>s>0?{g:[mix(.13,.22,k),mix(.66,.6,k),mix(.54,.01,k)],pol:[0,1,0],polo:[.2,-.5,-1]}:apoiada(s,[-.15,.6,.25],[0,-1,-.2]),(m,P)=>puxador(m[1],P))},
78:{musculos:["posterior","gluteo"],camera:[1.75,.08],pose:k=>{const o=[0,.125,-.45],z=mix(.86,.42,k),t=[0,.085,z],i=ponte(o,t),q=deOmbro(o,i),c=V.n(V.d(t,joelho(V.s(o,V.m([0,Math.cos(i*G),Math.sin(i*G)],-OMBRO_QUADRIL)),t)));return{quadril:q,inclina:i*G,olhar:[0,.2,-1],mao:s=>({cima:[s*.45,-.16,1],ante:[s*.15,-.08,1],palma:[0,-1,0],raio:.15}),
  pe:s=>({p:[s*.1,.085,z],polo:[s*.1,1,.2],dir:[0,c[2]-c[1]*.2,-c[1]-c[2]*.2]}),aparelho:()=>[caixa([0,-.006,z],[.22,.02,.12])]};}},
// ── Peso do corpo ──
91:{musculos:["peito","triceps"],camera:[1.2,.22],pose:k=>flexao(k,.36,0,.517,.22,1.22,s=>[s*.8,.5,-.9])},
92:{musculos:["peito","triceps"],camera:[1.2,.12],pose:k=>flexao(k,.33,.46,.985,.68,.98,s=>[s*.8,.5,-.9],()=>bancoAtravessado(1.03,.46))},
93:{musculos:["quadriceps","gluteo"],capa:.1,camera:[.95,.12],pose:k=>agacha(k,s=>{const a=mix(86,14,k);return{cima:sag(a,s*.12),ante:sag(a+7,s*-.04),pol:neutra(a),raio:.034};})},
94:{musculos:["quadriceps","gluteo"],capa:.15,lado:1,camera:[1.25,.15],pose:k=>Object.assign(passada(k),{mao:solta,aparelho:()=>[]})},
95:{musculos:["gluteo","posterior"],camera:[1.75,.04],pose:k=>pontePose(k)},
96:{musculos:["panturrilha"],lado:1,camera:[2.05,.12],pose:k=>naPonta(k)},
97:{musculos:["abdomen"],capa:.6,camera:[1.45,.18],pose:k=>{const a=mix(8,84,k),d=x=>[0,Math.sin(x*G),Math.cos(x*G)];return{quadril:[0,.125,0],inclina:-90*G,cabeca:0,mao:s=>({cima:[s*.35,-.16,1],ante:[s*.1,-.08,1],palma:[0,-1,0],raio:.15}),
  pe:s=>({coxa:V.s(d(a),[s*.03,0,0]),canela:d(a-8),dir:d(a+45)})};}},
98:{musculos:["abdomen"],camera:[1.3,.18],pose:k=>deitado(k,mix(0,40,k),s=>({cima:[s*.32,mix(.1,.02,k),1],ante:[s*.1,mix(.16,.2,k),1],pol:pronada(s),raio:.034}))},
99:{musculos:["ombroFrente","ombroLateral"],camera:[1.35,.12],pose:k=>{const o=[0,mix(.31,.495,k),mix(.84,.745,k)],a=[0,.142,0],h=cruza(o,.49,a,.862),u=V.n(V.d(o,h));return{quadril:V.s(o,V.m(u,-.47)),inclina:Math.atan2(u[2],u[1]),cabeca:0,
  mao:s=>noPlano(s,s*.3,0,1.05,[s*.9,.2,-.8],[s*-.15,0,1]),pe:s=>({p:[s*.1,a[1],a[2]],polo:[0,.4,1],dir:[0,-.62,.78]})};}},
100:{musculos:["triceps","peito"],camera:[1.35,.2],pose:k=>flexao(k,.17,0,.545,.23,1.22,s=>[s*.12,.6,-1])},
101:{musculos:["dorsal","ombroTras"],camera:[1.9,.35],pose:k=>({quadril:[0,.115,0],inclina:90*G,curva:mix(-6,-24,k)*G,olhar:[0,.12,1],mao:s=>({cima:[s*mix(.22,1,k),mix(.05,.1,k),mix(1,-.4,k)],ante:[s*mix(-.02,.12,k),mix(.02,.04,k),1],pol:pronada(s),raio:.034}),
  pe:s=>({coxa:[s*.05,mix(0,.1,k),-1],canela:[s*.02,mix(0,.12,k),-1],dir:[0,mix(-.05,.08,k),-1],sola:[0,1,0]})})},
// ── Elástico ──
102:{musculos:["dorsal"],camera:[TRAS,.12],pose:k=>({quadril:[0,.53,-.06],inclina:mix(9,-5,k)*G,ombro:mix(.04,-.015,k),cabeca:.75,mao:s=>({g:[s*mix(.2,.33,k),mix(1.5,1.08,k),mix(.45,.17,k)],pol:pronada(s),raio:.015,polo:[s*.35,-1,-.25]}),pe:ajoelhado,
  aparelho:m=>[...porta(.98),...elastico(m,()=>[[0,2.03,.95]])]})},
103:{musculos:["dorsal"],camera:[2.15,.3],pose:k=>({quadril:[0,.125,-.05],inclina:mix(9,-4,k)*G,cabeca:.8,mao:s=>({g:[s*mix(.1,.22,k),mix(.49,.4,k),mix(.635,.13,k)],pol:[0,1,0],raio:.015,polo:[s*.3,-.5,-1]}),
  pe:s=>({p:[s*.1,.085,.76],polo:[s*.15,1,0],dir:[0,1,.2],sola:[0,-.2,1]}),aparelho:m=>elastico(m,s=>[[s*.1,.17,.835],[0,.17,.84]])})},
104:{musculos:["peito"],camera:[1.05,.22],pose:k=>({quadril:[0,.93,0],inclina:7*G,cabeca:.8,mao:s=>({g:[s*mix(.38,.2,k),mix(1.27,1.36,k),mix(.23,.668,k)],pol:pronada(s),raio:.015,polo:[s,-.4,-.4]}),pe:s=>s>0?{p:[.11,.08,.26]}:{p:[-.11,.12,-.3],dir:[0,-.45,.9]},
  aparelho:m=>[...porta(-.9),...elastico(m,s=>[[s*.235,1.2,-.04],[0,1.25,-.87]])]})},
105:{musculos:["quadriceps","gluteo"],capa:.15,camera:[.8,.12],pose:k=>agacha(k,(s,m)=>({g:m.T(s*.26,.44,.19),pol:pronada(s),raio:.015,polo:[s*.5,-1,-.4]}),m=>elastico(m,noPe(.27,.05)))},
106:{musculos:["ombroFrente","ombroLateral"],camera:[FRENTE,.12],pose:k=>({quadril:[0,.95,0],inclina:1*G,ombro:mix(0,.03,k),cabeca:.8,mao:s=>({g:[s*mix(.33,.24,k),mix(1.47,2.055,k),mix(.13,.02,k)],pol:pronada(s),raio:.015,polo:[s,-1,.25]}),pe:s=>emPe(s,0,.14),aparelho:m=>elastico(m,noPe(.2))})},
107:{musculos:["ombroLateral"],camera:[.35,.15],pose:k=>lateral(k,m=>elastico(m,noPe(.14)))},
108:{musculos:["biceps"],camera:[1.0,.12],pose:k=>({quadril:[0,.95,0],inclina:0,mao:rosca(k,0,6,136),pe:s=>emPe(s,0,.13),aparelho:m=>elastico(m,noPe(.16,.05))})},
109:{musculos:["triceps"],camera:[1.25,.12],pose:k=>{const a=mix(100,12,k);return{quadril:[0,.945,0],inclina:8*G,mao:s=>({cima:sag(6,s*.02),ante:sag(a,s*-.06),pol:pronada(s)}),pe:s=>emPe(s,0),aparelho:m=>[...porta(.86),...elastico(m,()=>[[0,2.03,.83]])]};}},
110:{musculos:["ombroTras"],camera:[2.1,.3],pose:k=>{const t=mix(80,-2,k),d=(x,s)=>[s*Math.cos(x*G),-.05,Math.sin(x*G)];return{quadril:[0,.95,0],inclina:2*G,cabeca:.8,mao:s=>({cima:d(t,s),ante:d(t+12,s),pol:[0,1,0]}),pe:s=>emPe(s,0,.13),
  aparelho:m=>elastico(m,()=>[V.mix(m[-1].mao,m[1].mao,.5)])};}},
111:{musculos:["posterior","gluteo"],capa:.35,camera:[1.75,.15],pose:k=>stiff(k,m=>elastico(m,noPe(.15,.05)))},
// ── Kettlebell ──
112:{musculos:["gluteo","posterior"],capa:.85,camera:[1.35,.1],pose:k=>{const i=mix(60,-2,k),q=[0,mix(.84,.955,k),mix(-.26,.01,k)],o=[0,q[1]+Math.cos(i*G)*.47,q[2]+Math.sin(i*G)*.47],d=sag(mix(-16,84,k)),h=V.s(o,V.m(d,.61));return{quadril:q,inclina:i*G,cabeca:.55,
  mao:s=>({g:V.s(h,[s*.036,0,0]),raio:.0145,pol:pronada(s),polo:[s,-.3,-.2]}),pe:s=>({p:[s*.22,.08,0],polo:[s*.4,.1,1],dir:[s*.35,0,1]}),aparelho:()=>kettle(h,[1,0,0],d)};}},
113:{musculos:["quadriceps","gluteo"],capa:.15,camera:[.75,.12],pose:k=>agacha(k,(s,m,C)=>({g:V.s(C,[s*.062,.105,.02]),raio:.015,pol:[0,1,0],polo:[s,-1,.1]}),(m,C)=>{const h=V.s(C,[0,.105,.02]),l=s=>barra(V.s(h,[s*.062,-.055,0]),V.s(h,[s*.062,.055,0]),.015);
  return[l(-1),l(1),barra(V.s(h,[-.062,.055,0]),V.s(h,[.062,.055,0]),.015),barra(V.s(h,[0,-.115,0]),V.s(h,[0,-.13,0]),.088)];})},
114:{musculos:["dorsal"],capa:.9,lado:1,camera:[2.1,.2],pose:k=>{const q=[0,.85,-.2],i=62*G,o=[.185,q[1]+Math.cos(i)*.47,q[2]+Math.sin(i)*.47],p=[0,.08,.16],j=V.mix([0,q[1]-.02,q[2]],joelho([0,q[1]-.02,q[2]],p),.7);return{quadril:q,inclina:i,cabeca:.35,
  mao:s=>s>0?{g:[mix(.2,.25,k),mix(o[1]-.622,o[1]-.29,k),mix(o[2]+.02,o[2]-.19,k)],pol:[0,0,1],raio:.0145,polo:[.35,.5,-1]}:apoiada(s,[-.15,j[1]+.13,j[2]+.02],[0,-1,-.25]),
  pe:s=>s>0?{p:[.15,.08,-.42],polo:[.2,.1,1]}:{p:[-.12,p[1],p[2]],polo:[-.05,.2,1]},aparelho:m=>kettle(m[1].mao,m[1].pol,[0,-1,0])};}},
115:{musculos:["ombroFrente","ombroLateral"],lado:1,camera:[FRENTE,.12],pose:k=>({quadril:[0,.95,0],inclina:0,ombro:mix(0,.03,k),cabeca:.8,mao:s=>s>0?{g:[mix(.27,.23,k),mix(1.43,2.055,k),mix(.17,.0,k)],pol:pronada(s),raio:.0145,polo:[.6,-1,.35]}:solta(s),pe:s=>emPe(s,0,.14),
  aparelho:m=>kettle(m[1].mao,m[1].pol,[mix(.75,.35,k),mix(-.5,-.55,k),mix(.1,-.75,k)])})},
// ── Halteres sem banco ──
116:{musculos:["peito","triceps"],camera:[1.05,.4],pose:k=>deitado(k,0,empurra(k,-8,74,52),halteres)},
117:{musculos:["dorsal"],camera:[2.1,.25],pose:k=>{const i=62,q=[0,.88,-.26],o=[0,q[1]+Math.cos(i*G)*.47,q[2]+Math.sin(i*G)*.47];return{quadril:q,inclina:i*G,cabeca:.35,
  mao:s=>({g:[s*mix(.2,.25,k),mix(o[1]-.622,o[1]-.3,k),mix(o[2]+.02,o[2]-.18,k)],pol:[0,0,1],polo:[s*.35,.5,-1]}),pe:s=>emPe(s,0,.13),aparelho:halteres};}},
118:{musculos:["ombroFrente","ombroLateral"],camera:[FRENTE,.12],pose:k=>({quadril:[0,.95,0],inclina:-2*G,ombro:mix(0,.03,k),cabeca:.8,mao:empurra(k,-18,74,62),pe:s=>emPe(s,0,.13),aparelho:halteres})},
119:{musculos:["triceps"],capa:.6,lado:1,camera:[1.7,.12],pose:k=>{const a=mix(292,190,k);return{quadril:[0,.95,0],inclina:0,cabeca:.9,mao:s=>s>0?{cima:sag(178,.02),ante:sag(a,mix(-.3,-.05,k)),pol:neutra(a)}:solta(s),pe:s=>emPe(s,0,.13),aparelho:m=>halter(m[1].mao,m[1].pol)};}},
// ── Aparelhos de academia ──
79:{musculos:["quadriceps","gluteo"],capa:.2,camera:[1.3,.2],pose:k=>{const i=-60,d=V.n([0,1,1]),q=[0,.42,-.3],c=V.s(q,V.m(d,mix(.58,.855,k))),n=V.n([0,1,-1]);const P=V.s(c,V.m(n,.03));return{quadril:q,inclina:i*G,cabeca:.3,
  mao:s=>({g:[s*.25,.37,-.2],pol:[0,.5,1],polo:[s,-.3,-.8],raio:.016}),pe:s=>({p:V.s(P,[s*.13,0,0]),polo:[s*.35,1,-.7],dir:n,sola:d}),
  aparelho:m=>{const u=[0,Math.cos(i*G),Math.sin(i*G)],f=[0,-u[2],u[1]],b=V.s(q,V.s(V.m(u,.3),V.m(f,-.165))),pl=V.s(P,V.s(V.m(d,.085),V.m(n,.05)));
    return[caixa(b,[.17,.04,.42],Math.atan2(u[1],-u[2])),caixa(V.s(q,V.s(V.m(f,-.15),V.m(u,-.08))),[.17,.04,.14],0),caixa(pl,[.27,.2,.022],-Math.PI/4),
      ...[-1,1].flatMap(s=>[barra([s*.33,.2,-.35],[s*.33,1.15,.6],.022,true),barra([s*.33,1.15,.6],[s*.33,.03,.6],.022,true),alca(m,s)]),barra(V.s(pl,[-.42,.05,.05]),V.s(pl,[.42,.05,.05]),.02),barra(V.s(pl,[-.42,.05,.05]),V.s(pl,[-.36,.05,.05]),.15),barra(V.s(pl,[.36,.05,.05]),V.s(pl,[.42,.05,.05]),.15)];}};}},
80:{musculos:["quadriceps"],camera:[1.15,.2],pose:k=>{const a=mix(-14,82,k),q=[0,.6,0];return{quadril:q,inclina:-14*G,cabeca:.7,mao:s=>({g:[s*.25,.56,.04],pol:[0,0,1],polo:[s*.5,-.1,-1],raio:.016}),
  pe:s=>({coxa:sag(88,s*.04),canela:sag(a),dir:sag(a+85)}),aparelho:m=>{const j=V.mix(m[-1].pe,m[1].pe,.5),t=V.s(j,V.s(V.m(sag(a+90),.082),V.m(sag(a),-.05))),e=[0,m[1].joelho[1],m[1].joelho[2]];
    return[caixa([0,q[1]-.15,.12],[.2,.045,.24]),...cadeira(q,-14,-.62).filter((x,i)=>i===1||i===6),barra(V.s(t,[-.2,0,0]),V.s(t,[.2,0,0]),.045),barra([.27,e[1],e[2]],[.27,t[1],t[2]],.018),barra([.27,t[1],t[2]],[.18,t[1],t[2]],.014),barra([0,.42,.1],[0,.03,.1],.03),...pes(.25,.24),...pes(-.3,.24),alca(m,-1),alca(m,1)];}};}},
81:{musculos:["posterior"],camera:[1.75,.25],pose:k=>{const a=mix(-84,28,k),q=[0,.68,0];return{quadril:q,inclina:90*G,olhar:[0,-.25,1],mao:s=>({g:[s*.17,.5,.62],pol:[0,0,1],polo:[s,-.4,-.2],raio:.016}),
  pe:s=>({coxa:[s*.03,-.03,-1],canela:V.n([0,Math.sin((a+84)*G),-Math.cos((a+84)*G)]),dir:V.n([0,-Math.cos((a+84)*G),-Math.sin((a+84)*G)])}),aparelho:m=>{const b=(a+84)*G,j=V.mix(m[-1].pe,m[1].pe,.5),t=V.s(j,V.s(V.m([0,Math.cos(b),Math.sin(b)],.08),V.m([0,Math.sin(b),-Math.cos(b)],-.05))),e=m[1].joelho;
    return[caixa([0,.52,.12],[.2,.045,.52]),barra([0,.48,.45],[0,.03,.45],.03),barra([0,.48,-.25],[0,.03,-.25],.03),...pes(.45,.24),...pes(-.25,.24),barra(V.s(t,[-.2,0,0]),V.s(t,[.2,0,0]),.045),barra([.27,e[1],e[2]],[.27,t[1],t[2]],.018),barra([.27,t[1],t[2]],[.18,t[1],t[2]],.014),alca(m,-1),alca(m,1)];}};}},
82:{musculos:["peito"],camera:[1.05,.4],pose:k=>{const y=mix(.73,1.15,k),z=mix(-.33,-.45,k);return{quadril:SENTADO,inclina:-90*G,cabeca:0,mao:s=>({g:[s*.36,y,z],pol:pronada(s),raio:.015,polo:[s,-.75,.85]}),pe:sentado,
  aparelho:()=>[...banco(-.8,.2),...barraLivre([0,y,z]),...[-1,1].map(s=>barra([s*.56,.03,-.62],[s*.56,1.1,-.62],.025,true))]};}},
83:{musculos:["peito"],camera:[1.0,.25],pose:k=>{const y=.93,z=mix(.2,.53,k);return{quadril:SENTADO,inclina:-7*G,cabeca:.8,mao:s=>({g:[s*mix(.37,.29,k),y,z],pol:pronada(s),raio:.016,polo:[s,-.45,-.3]}),pe:sentado,
  aparelho:m=>[...cadeira(SENTADO,-7,-.55),...[-1,1].flatMap(s=>[barra([m[s].mao[0]-s*.07,y,z],[s*.44,y,z],.016),barra([s*.44,y,z],[s*.44,1.42,-.42],.02),barra([s*.44,1.42,-.42],[0,1.42,-.5],.02,true)])]};}},
84:{musculos:["dorsal"],camera:[2.15,.3],pose:k=>{const z=mix(.6,.12,k);return{quadril:[0,.56,-.05],inclina:4*G,ombro:0,cabeca:.8,mao:s=>({g:[s*mix(.17,.23,k),mix(.9,.84,k),z],pol:[0,1,0],polo:[s*.25,-.6,-1],raio:.016}),pe:s=>({p:[s*.2,.08,.38],polo:[s*.2,1,.5]}),
  aparelho:m=>[caixa([0,.41,-.03],[.16,.045,.17]),barra([0,.38,-.03],[0,.03,-.03],.03),caixa([0,.9,.17],[.1,.17,.035]),barra([0,.86,.2],[0,.86,.8],.022),caixa([0,.75,.86],[.2,.75,.09],0,true),...pes(-.03,.2),...[-1,1].flatMap(s=>[alca(m,s),barra(m[s].mao,[s*.3,m[s].mao[1],z+.14],.012),barra([s*.3,m[s].mao[1],z+.14],[s*.3,1.3,.8],.018)])]};}},
85:{musculos:["dorsal"],camera:[2.1,.25],pose:k=>{const i=62,q=[0,.88,-.26],o=[0,q[1]+Math.cos(i*G)*.47,q[2]+Math.sin(i*G)*.47],y=mix(o[1]-.622,o[1]-.31,k),z=mix(o[2]+.02,o[2]-.17,k);return{quadril:q,inclina:i*G,cabeca:.35,
  mao:s=>({g:[s*.27,y,z],pol:pronada(s),raio:.015,polo:[s*.35,.5,-1]}),pe:s=>emPe(s,0,.13),aparelho:()=>barraLivre([0,y,z])};}},
86:{musculos:["peito"],camera:[.75,.3],pose:k=>{const t=mix(2,76,k),d=(x,s)=>[s*Math.cos(x*G),-.06,Math.sin(x*G)];return{quadril:SENTADO,inclina:-5*G,cabeca:.8,mao:s=>({cima:d(t,s),ante:d(t+18,s),pol:[0,1,0],raio:.016}),pe:sentado,
  aparelho:m=>[...cadeira(SENTADO,-5,-.55),...[-1,1].flatMap(s=>[alca(m,s),barra(V.s(m[s].mao,[0,.07,0]),[m[s].mao[0],1.42,m[s].mao[2]],.014),barra([m[s].mao[0],1.42,m[s].mao[2]],[s*.2,1.42,-.1],.018)])]};}},
87:{musculos:["ombroTras"],camera:[2.5,.25],pose:k=>{const t=mix(82,-4,k),d=(x,s)=>[s*Math.cos(x*G),-.04,Math.sin(x*G)];return{quadril:[0,.56,-.05],inclina:4*G,cabeca:.8,mao:s=>({cima:d(t,s),ante:d(t+12,s),pol:[0,1,0],raio:.016}),pe:s=>({p:[s*.2,.08,.38],polo:[s*.2,1,.5]}),
  aparelho:m=>[caixa([0,.41,-.03],[.16,.045,.17]),barra([0,.38,-.03],[0,.03,-.03],.03),caixa([0,.88,.17],[.12,.2,.035]),caixa([0,.75,.75],[.2,.75,.09],0,true),...pes(-.03,.2),...[-1,1].flatMap(s=>[alca(m,s),barra(V.s(m[s].mao,[0,.07,0]),[m[s].mao[0],1.45,m[s].mao[2]],.014),barra([m[s].mao[0],1.45,m[s].mao[2]],[s*.12,1.45,.3],.018)])]};}},
88:{musculos:["ombroFrente","ombroLateral"],camera:[FRENTE,.15],pose:k=>{const y=mix(1.2,1.64,k),z=mix(.12,.05,k);return{quadril:SENTADO,inclina:-7*G,ombro:mix(0,.03,k),cabeca:.8,mao:s=>({g:[s*mix(.37,.29,k),y,z],pol:pronada(s),raio:.016,polo:[s,-1,.2]}),pe:sentado,
  aparelho:m=>[...cadeira(SENTADO,-7,-.55),...[-1,1].flatMap(s=>[barra([m[s].mao[0]-s*.07,y,z],[s*.45,y,z],.016),barra([s*.45,y,z],[s*.45,1.05,-.5],.02)])]};}},
89:{musculos:["quadriceps","gluteo"],capa:.2,camera:[.95,.15],pose:k=>{const q=[0,mix(.5,.94,k),mix(-.26,-.06,k)],i=mix(27,5,k),a=i*G,b=[0,q[1]+Math.cos(a)*.515+Math.sin(a)*.115,q[2]+Math.sin(a)*.515-Math.cos(a)*.115];return{quadril:q,inclina:a,cabeca:.7,
  mao:s=>({g:[s*.36,b[1],b[2]],pol:pronada(s),raio:.015,polo:[s*.5,-1,-.5]}),pe:s=>({p:[s*.18,.08,.14],polo:[s*.3,.1,1],dir:[s*.3,0,1]}),aparelho:()=>[...barraLivre(b),...[-1,1].map(s=>barra([s*.62,.03,b[2]],[s*.62,2.1,b[2]],.02,true))]};}},
90:{musculos:["panturrilha"],camera:[2.05,.12],pose:k=>{const t=mix(-20,42,k)*G,dir=[0,-Math.sin(t),Math.cos(t)],sola=[0,-Math.cos(t),-Math.sin(t)],p=V.s([0,.15,.12],V.s(V.m(dir,-.15),V.m(sola,-.052))),h=p[1]+.887;return{quadril:[0,h,p[2]+.02],inclina:2*G,
  mao:s=>({g:[s*.2,h+.5,p[2]+.27],pol:[0,1,0],polo:[s*.6,-1,-.2],raio:.018}),pe:s=>({p:[s*.1,p[1],p[2]],dir,sola}),
  aparelho:m=>[caixa([0,.062,.2],[.26,.062,.1]),caixa([0,1,.62],[.2,1,.09],0,true),...[-1,1].flatMap(s=>[barra([s*.15,h+.58,p[2]-.07],[s*.15,h+.565,p[2]+.13],.042),alca(m,s),barra(V.s(m[s].mao,V.m(m[s].pol,.07)),[s*.15,h+.565,p[2]+.2],.014),barra([s*.15,h+.565,p[2]+.13],[s*.12,h+.565,.55],.022)])]};}}
};
// Empurrar o peso: ele fica na base da palma, em cima do antebraço (ver maoEm, em boneco.js)
[1,2,4,5,13,14,82,83,88,104,106,109,115,116,118].forEach(id=>{MOV[id].empurra=true;});
// Alças, cordas e elásticos que se ajeitam na mão. Barra fixa e barra reta não giram
[3,15,16,17,18,42,52,76,77,79,80,81,90,102,103,104,106,107,108,109,110,111].forEach(id=>{MOV[id].gira=true;});
Motor3D.PECAS=PECAS;
return MOV;
})();
