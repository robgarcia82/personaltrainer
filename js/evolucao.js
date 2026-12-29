// Aba Evolução do Coach: o mapa do corpo em 3D, a curva da carga, o pódio e a lista de exercícios.
// O personagem de pé, sem aparelho. `VISTAS`: ângulo, altura e distância da câmera para cada grupo;
// com duas, ele se vira de tempos em tempos para mostrar a frente e as costas.
const CORPO={musculos:[],pose:()=>({quadril:[0,.95,0],inclina:0,cabeca:.9,
  mao:s=>({cima:[s*.36,-1,-.05],ante:[s*.2,-1,.2],pol:[-s*.25,.1,1],raio:.034}),
  pe:s=>({p:[s*.15,.08,0],polo:[s*.25,0,1],dir:[s*.32,0,1]})})};
const VISTAS={
  TroncoFrente:[{giro:.42,y:1.2,D:2.4},{giro:2.78,y:1.2,D:2.4}],
  TroncoCostas:[{giro:2.78,y:1.2,D:2.4},{giro:.42,y:1.2,D:2.4}],
  Todos:[{giro:.35,y:.9,D:3.42},{giro:2.8,y:.9,D:3.42}],
  Costas:[{giro:2.78,y:1.2,D:2.35}],
  Peito:[{giro:.42,y:1.23,D:2.3}],
  Ombro:[{giro:.7,y:1.23,D:2.3},{giro:2.45,y:1.23,D:2.3}],
  "Braços":[{giro:.85,y:1.18,D:2.35},{giro:2.25,y:1.18,D:2.35}],
  Pernas:[{giro:.6,y:.88,D:3.3},{giro:2.55,y:.88,D:3.3}],
  Core:[{giro:.35,y:1.16,D:2.3}],
  Cardio:[{giro:.6,y:.88,D:3.3},{giro:2.55,y:.88,D:3.3}]
};
const LUZ_DO_GRUPO={Costas:["dorsal"],Peito:["peito","peitoSuperior"],Ombro:["ombroFrente","ombroLateral","ombroTras"],"Braços":["biceps","triceps"],Pernas:["quadriceps","posterior","gluteo","panturrilha"],Core:["abdomen"],Cardio:["quadriceps","gluteo","panturrilha"]};
const _PASSOS=24;// quadros de uma virada: calculados na primeira vez, repetidos depois
// Só calcula enquanto se mexe: parado, é uma imagem, e a tela rola leve.
// `toca` recebe o ponto tocado e `pintou` cada quadro novo; os dois ganham `proj`, que diz onde um ponto do corpo está na tela (0 a 1)
function Corpo({grupo,luz,rotulo,toca,pintou}){
  const ref=useRef(null),proj=useRef(null),avisa=useRef(null),est=useRef(null),refaz=useRef(null),mexeu=useRef(false),[semGl,setSemGl]=useState(false);
  avisa.current=pintou;
  useEffect(()=>{
    const c=ref.current;if(!c||semGl)return;
    mexeu.current=false;
    const vs=VISTAS[grupo]||VISTAS.Todos,lado=vs[0].x==null?.6:vs[0].x,calmo=_calmo(),suave=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
    const de=est.current||{giro:vs[0].giro-1.6,y:vs[0].y,D:vs[0].D,luz:{}},nomes=Array.from(new Set(Object.keys(de.luz).concat(Object.keys(luz))));
    const entre=(a,b,t,la)=>{const l={};nomes.forEach(m=>{const v=mix(la[m]||0,luz[m]||0,t);if(v>.01)l[m]=v;});return{giro:mix(a.giro,b.giro,t),y:mix(a.y,b.y,t),D:mix(a.D,b.D,t),luz:l};};
    let quadro=0,visivel=true,antes=0,etapa="chega",k=calmo?1:0,vez=0,filme=[],livre=0,escala=1;
    const mede=()=>{const L=c.clientWidth,A=c.clientHeight;escala=Math.min(2,window.devicePixelRatio||1,Math.sqrt(340000/Math.max(1,L*A)));const cab=c.closest(".ob-corpo")&&c.closest(".ob-corpo").querySelector(".ob__titulo");livre=Math.min(.55,(cab?cab.offsetHeight:parseFloat(getComputedStyle(c.parentNode).paddingTop))/Math.max(1,A)||0);filme=[];};mede();
    const pinta=e=>{
      est.current=e;
      const ok=_pinta(c,{pose:CORPO.pose,musculos:Object.keys(e.luz),luz:e.luz,foco:{x:lado,y:e.y,D:e.D},camera:[e.giro,.07]},0,e.giro,escala,1,true,livre);
      proj.current=(p,n)=>{
        const V=Motor3D.V,w=c.clientWidth/(c.clientHeight*(1-livre)),{alvo,olho}=Motor3D.camera({foco:{x:lado,y:e.y,D:e.D}},e.giro,.07,w),f=V.n(V.d(alvo,olho)),r=V.n(V.x(f,[0,1,0])),v=V.x(r,f),q=V.d(p,olho),z=V.p(q,f);
        if(n&&V.p(n,f)>-.15)return null;// do outro lado do corpo
        return[.5+V.p(q,r)*3.4/z/w/2,livre+(1-livre)*(.5-V.p(q,v)*3.4/z/2)];
      };
      if(avisa.current)avisa.current(proj.current);
      if(!ok)setSemGl(true);return ok;
    };
    const parado=()=>entre(vs[vez],vs[vez],1,luz);
    const vira=n=>{// n: 0 é a primeira vista e _PASSOS a segunda
      const e=entre(vs[0],vs[1],suave(n/_PASSOS),luz);
      if(filme[n]&&!avisa.current){est.current=e;c.getContext("2d").drawImage(filme[n],0,0);return;}
      if(!pinta(e))return;
      const q=document.createElement("canvas");q.width=c.width;q.height=c.height;q.getContext("2d",{alpha:false}).drawImage(c,0,0);filme[n]=q;
    };
    const passo=t=>{
      quadro=requestAnimationFrame(passo);
      if(!visivel||document.hidden||_rolando()){antes=0;return;}
      const d=antes?Math.min(100,t-antes):16;if(d<15)return;antes=t;
      if(mexeu.current){cancelAnimationFrame(quadro);quadro=0;return;}
      k+=d/(etapa==="chega"?900:etapa==="espera"?3600:1300);
      const x=Math.min(1,k);
      if(etapa==="chega")pinta(entre(de,vs[0],suave(x),de.luz));
      else if(etapa==="vira")vira(Math.round((vez?1-x:x)*_PASSOS));
      if(x<1)return;
      k=0;
      if(etapa==="vira")vez=1-vez;
      if(etapa==="espera")etapa="vira";
      else if(vs.length<2){cancelAnimationFrame(quadro);quadro=0;}
      else etapa="espera";
    };
    refaz.current=d=>{mexeu.current=true;const e=est.current||parado();pinta(Object.assign({},e,{giro:e.giro+d,luz}));};
    const tira=_naVez(()=>{if(calmo)pinta(parado());else quadro=requestAnimationFrame(passo);});
    const olho=window.IntersectionObserver&&new IntersectionObserver(l=>{visivel=l[l.length-1].isIntersecting;});if(olho)olho.observe(c);
    let larg=c.clientWidth,alt=c.clientHeight;
    const medida=window.ResizeObserver&&new ResizeObserver(()=>{if(c.clientWidth===larg&&c.clientHeight===alt)return;larg=c.clientWidth;alt=c.clientHeight;mede();if(est.current)pinta(est.current);});if(medida)medida.observe(c);
    return()=>{tira();cancelAnimationFrame(quadro);filme.forEach(q=>{if(q)q.width=q.height=0;});if(olho)olho.disconnect();if(medida)medida.disconnect();};
  },[grupo,luz,semGl]);
  if(semGl)return null;
  const arrasta=e=>{
    const c=e.currentTarget,x0=e.clientX,y0=e.clientY;let x=x0;
    const move=v=>{if(Math.abs(v.clientX-x)<1||x===x0&&Math.abs(v.clientX-x)<6)return;refaz.current((x-v.clientX)*.011);x=v.clientX;},solta=s=>{if(toca&&proj.current&&s.type==="pointerup"&&x===x0&&Math.abs(s.clientY-y0)<8){const q=c.getBoundingClientRect();toca((s.clientX-q.left)/q.width,(s.clientY-q.top)/q.height,proj.current);}c.removeEventListener("pointermove",move);["pointerup","pointercancel"].forEach(n=>c.removeEventListener(n,solta));};
    try{c.setPointerCapture(e.pointerId);}catch(_){}
    c.addEventListener("pointermove",move);["pointerup","pointercancel"].forEach(n=>c.addEventListener(n,solta));
  };
  return h("canvas",{ref,className:"boneco boneco--gira",role:"img",tabIndex:0,onPointerDown:arrasta,
    "aria-label":"Corpo em 3D com "+(rotulo||(grupo==="Todos"?"os músculos treinados":grupo.toLowerCase()))+" em verde. Use as setas para girar.",
    onKeyDown:e=>{const d=({ArrowLeft:-.25,ArrowRight:.25})[e.key];if(d){e.preventDefault();refaz.current(d);}}});
}
// De borda a borda. Tocar ou arrastar escolhe o dia, e o número lá em cima acompanha. `piso`: valor da linha de baixo.
function Curva({pontos,i,mudar,rotulo,piso}){
  const L=Math.min(960,window.innerWidth||393),A=L>700?210:150,topo=16,base=26,vs=pontos.map(p=>p.valor),hi=Math.max(1,...vs),lo=piso==null?Math.min(0,...vs):piso,t0=pontos[0].ts,t1=pontos[pontos.length-1].ts;
  const X=p=>20+(t1===t0?1:(p.ts-t0)/(t1-t0))*(L-40),Y=v=>topo+(hi-v)/(hi-lo)*(A-topo-base),p=pontos[i];
  const acha=e=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*L;let m=0;pontos.forEach((q,j)=>{if(Math.abs(X(q)-x)<Math.abs(X(pontos[m])-x))m=j;});mudar(m);};
  const linha=pontos.map(q=>X(q).toFixed(1)+" "+Y(q.valor).toFixed(1)).join("L"),meses=[];
  for(let d=new Date(t0);;){d=new Date(d.getFullYear(),d.getMonth()+1,1);if(+d>t1)break;meses.push(+d);}
  return h("div",{className:"curva",role:"slider",tabIndex:0,"aria-label":rotulo,"aria-valuemin":1,"aria-valuemax":pontos.length,"aria-valuenow":i+1,"aria-valuetext":fmtDia(p.ts)+", "+fmtNum(p.valor),
    onPointerDown:acha,onPointerMove:e=>{if(e.buttons)acha(e);},
    onKeyDown:e=>{const d=({ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1})[e.key];if(d){e.preventDefault();mudar(Math.max(0,Math.min(pontos.length-1,i+d)));}}},
    h("svg",{viewBox:"0 0 "+L+" "+A,"aria-hidden":true},
      h("defs",null,h("linearGradient",{id:"curva-luz",x1:0,y1:0,x2:0,y2:1},h("stop",{offset:0,stopColor:"#C6FF00",stopOpacity:.34}),h("stop",{offset:1,stopColor:"#C6FF00",stopOpacity:0}))),
      meses.map(m=>h("g",{key:m},h("line",{x1:X({ts:m}),x2:X({ts:m}),y1:topo,y2:A-base}),X({ts:m})<L-30&&h("text",{x:X({ts:m})+5,y:A-8},MESES[new Date(m).getMonth()]))),
      h("path",{className:"curva__area",d:"M"+linha+"L"+X(pontos[pontos.length-1]).toFixed(1)+" "+(A-base)+"L20 "+(A-base)+"Z"}),
      h("path",{className:"curva__linha",pathLength:1,d:"M"+linha}),
      h("line",{className:"curva__dia",x1:X(p),x2:X(p),y1:Y(p.valor),y2:A-base}),
      h("circle",{cx:X(p),cy:Y(p.valor),r:12,className:"curva__halo"}),h("circle",{cx:X(p),cy:Y(p.valor),r:5.5})));
}
// Os três que mais subiram, com o primeiro no meio; no corpo todo, o melhor de cada grupo. A altura
// da coluna é o ganho, a partir do zero.
function Podio({movs,porGrupo}){
  const t=movs.filter((m,i)=>m.h.comCarga===movs[0].h.comCarga&&ganhoDo(m)>0&&(!porGrupo||movs.findIndex(x=>x.grupo===m.grupo)===i)).slice(0,3);if(t.length<2)return null;
  const mx=ganhoDo(t[0]),ordem=t.length>2?[1,0,2]:[0,1];
  return h("section",{className:"bloco"},h("h2",null,porGrupo?"Campeões de cada grupo":"Quem mais subiu"),
    h("div",{className:"podio"},ordem.map(k=>{const m=t[k],ex=EX.find(x=>x.id===m.id),g=ganhoDo(m);
      return h("button",{key:m.id,onClick:()=>ir(["coach","movimento",String(m.id)]),"aria-label":(k+1)+"º, "+m.nome+", "+fmtGanho(g,m.h.comCarga)+". Ver evolução"},
        h("div",{className:"podio__foto"},ex&&h(Cena,{ex})),
        h("div",{className:"podio__col"+(g<mx?"":" podio__col--1"),style:{height:Math.max(44,g/mx*132)}},h("strong",null,"+"+fmtNum(g),h("small",null," "+unidade(m.h.comCarga)))),
        h("p",{className:"peq"},porGrupo&&h("span",{className:"ter"},m.grupo),nomeCurto(m.nome)));})));
}
function LinhaMovimento({m}){
  const ex=EX.find(x=>x.id===m.id),p=m.h.pontos,u=p[p.length-1],l=amostra(p,BARRAS),mx=Math.max(1,...l.map(q=>q.valor)),g=ganhoDo(m);
  return h("button",{className:"peca subida",onClick:()=>ir(["coach","movimento",String(m.id)])},
    h("div",{className:"peca__foto"},ex&&h(Cena,{ex})),
    h("div",{className:"cresce"},h("h3",null,nomeCurto(m.nome)),
      h("div",{className:"subida__pe"},
        h("div",{className:"barrinhas","aria-hidden":true},l.map((q,i)=>h("i",{key:i,className:i===l.length-1?"atual":"",style:{height:Math.max(12,q.valor/mx*100)+"%"}}))),
        h("div",{className:"subida__num"},h("div",{className:"num"},u?fmtNum(u.valor):"–",h("small",null," "+unidade(m.h.comCarga))),
          h("p",{className:"peq "+(g>0?"graf__ganho":"ter")},g===null?"1 treino":g?fmtGanho(g,m.h.comCarga):"igual")))));
}
const cola=t=>t.replace(/ /g,"\u00a0");// número e unidade não se separam na quebra de linha
function AbaMovimentos({log}){
  const movs=useMemo(()=>listaMovimentos(log),[log]),grupos=useMemo(()=>evolucaoPorGrupo(movs,log),[movs]);
  const[nome,setNome]=useDoPasso("grupo","Todos"),[sel,setSel]=useState(null),[max,setMax]=useDoPasso("max",8);
  const g=grupos.find(x=>x.nome===nome)||grupos[0];
  const luz=useMemo(()=>{
    if(g.nome==="Todos")return calorDosMusculos(movs,_musculosDe);
    const l={};(LUZ_DO_GRUPO[g.nome]||[]).forEach(m=>{l[m]=1;});return l;
  },[g.nome,movs]);
  if(!movs.length)return h(Vazio,null);
  const p=g.pontos,fim=p.length-1,i=sel===null||sel>fim?fim:sel,v=p.length?num1(p[i].valor):null,un=unidade(g.comCarga);
  const muda=n=>{setNome(n);setSel(null);setMax(8);},subiram=g.movs.filter(m=>ganhoDo(m)>0).length;
  return h(Fragment,null,
    h("section",{className:"corpo"},
      h("div",{className:"corpo__cena"},h(Corpo,{grupo:g.nome,luz})),
      h("div",{className:"corpo__texto","aria-live":"polite"},
        h("h2",null,g.nome==="Todos"?"Corpo todo":g.nome),
        v===null?h("p",{className:"sec"},"Repita um exercício para ver aqui quanto ele subiu.")
        :h(Fragment,null,
          h("div",{className:"num"},(v>0?"+":v<0?"−":"")+fmtNum(Math.abs(v)),h("small",null,un)),
          h("p",{className:"sec"},i<fim?"em "+cola(fmtDia(p[i].ts))+", agora "+cola(fmtGanho(p[fim].valor,g.comCarga)):"em média, por exercício, desde "+cola(fmtDia(p[0].ts)))))),
    h("div",{className:"grupos",role:"group","aria-label":"Grupo muscular"},grupos.map(x=>
      h("button",{key:x.nome,"aria-pressed":x===g,onClick:e=>{muda(x.nome);e.currentTarget.scrollIntoView({inline:"center",block:"nearest",behavior:_calmo()?"auto":"smooth"});}},
        h("span",null,x.nome),h("b",null,x.ganho===null?"novo":x.ganho?fmtGanho(x.ganho,x.comCarga):"igual")))),
    p.length>1&&p.some(q=>q.valor)&&h(Curva,{key:g.nome,pontos:p,i,mudar:setSel,rotulo:"Ganho médio por exercício ao longo do tempo"}),
    h(Podio,{key:"podio-"+g.nome,movs:g.movs,porGrupo:g.nome==="Todos"}),
    h("section",{className:"bloco"},h("div",{className:"entre",style:{marginBottom:12,alignItems:"baseline"}},h("h2",null,"Exercícios"),
        subiram>0&&h("span",{className:"peq sec"},subiram+" de "+g.movs.length+(subiram===1?" subiu":" subiram"))),
      h("div",{className:"pecas"},g.movs.slice(0,max).map(m=>h(LinhaMovimento,{key:m.id,m}))),
      g.movs.length>max&&h("button",{className:"btn",style:{marginTop:12},onClick:()=>setMax(99)},"Mostrar mais "+(g.movs.length-max))));
}
