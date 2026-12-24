// As medalhas na tela: o desenho, a coleção e a festa de quando uma sai.
const _MATERIAL={ferro:["#A9ADA2","#5B5F55","#2B2D27","#DDE0D6"],aco:["#FFFFFF","#C4C8BE","#6F7369",null],lima:["#F1FFB4","#C6FF00","#739900",null],falta:["#2E302A","#24261F","#1B1C18","#62665A"]};
const materialDe=m=>m.nivel<2?"ferro":m.nivel<4?"aco":"lima";
const _GRADE=[-11,0,11].map(y=>[-11,0,11].map(x=>"M"+(x-2)+" "+(y-3.5)+"h4q1.500 0 1.500 1.500v4q0 1.500-1.500 1.500h-4q-1.500 0-1.500-1.500v-4q0-1.500 1.500-1.500z").join("")).join("");
const _EMBLEMA={
  constancia:"M1 -17C3 -9 12 -5 12 5C12 12.500 6.800 17 0 17C-6.800 17 -12 12.500 -12 5.500C-12 0 -8.500 -2.500 -7 -6.500C-4.500 -5 -3.500 -3 -3.500 -.5C0 -4.500 1.500 -10 1 -17Z",
  mes:_GRADE,
  estrada:"M-9 -2.500H9V2.500H-9ZM-14 -11H-7.500V11H-14ZM7.500 -11H14V11H7.500ZM-19 -6.500H-15V6.500H-19ZM15 -6.500H19V6.500H15Z",
  forca:"M0 -17.500L14 -3.500V4.500L0 -9.500L-14 4.500V-3.500ZM0 -4.500L14 9.500V17.500L0 3.500L-14 17.500V9.500Z",
  recordes:"M0 -17L5 -6.200L16.500 -5L8 3L10.300 14.500L0 8.700L-10.300 14.500L-8 3L-16.500 -5L-5 -6.200Z",
  dorsais:"M-1.500 -17H-5L-7 -12L-18 -9C-20 -2 -12 4 -8 16H-1.500ZM1.500 -17H5L7 -12L18 -9C20 -2 12 4 8 16H1.500Z",
  corpo:"M0 -17.500A4.500 4.500 0 1 1 -.01 -17.500ZM-13 -6H13V-1.500H5.500V17H1V6H-1V17H-5.500V-1.500H-13Z",
  faixa:"M-16 9A16 16 0 0 1 16 9H10A10 10 0 0 0 -10 9ZM-2.500 8L8 -7L2.500 10Z",
  subiu:"M-15 3H-7V15H-15ZM-4 -5H4V15H-4ZM7 -15H15V15H7Z",
  leve:"M6 -15A15.500 15.500 0 1 0 14 9A13 13 0 0 1 6 -15Z",
  volta:"M-15 -3L-4 -13V-7H3A10.500 10.500 0 0 1 3 14H-8V8H3A4.500 4.500 0 0 0 3 -1H-4V6Z",
  barra:"M-18 -16H18V-11.500H-18ZM-12 -13H-7.500V-4L-3 0H3L7.500 -4V-13H12V-2L5 5V16H-5V5L-12 -2ZM0 -10A4 4 0 1 1 -.01 -10Z"
};
function _estrela(pontas,fora,dentro){
  return"M"+Array.from({length:pontas*2},(_,i)=>{const a=i*Math.PI/pontas-Math.PI/2,r=i%2?dentro:fora;return(60+r*Math.cos(a)).toFixed(1)+" "+(60+r*Math.sin(a)).toFixed(1);}).join("L")+"Z";
}
// Cada família tem a sua silhueta: dá para reconhecer sem ler
const _SILHUETA={constancia:_estrela(10,55,48),mes:"M24 8H96Q112 8 112 24V96Q112 112 96 112H24Q8 112 8 96V24Q8 8 24 8Z",estrada:"M60 5L107 32V88L60 115L13 88V32Z",
  forca:"M60 5A55 55 0 1 1 59.900 5Z",recordes:_estrela(8,57,47),dorsais:"M60 114C36 104 12 76 10 22C28 10 44 7 60 7C76 7 92 10 110 22C108 76 84 104 60 114Z",especial:"M60 4L116 60L60 116L4 60Z"};
_SILHUETA.marca=_SILHUETA.forca;// a marca nova é uma anilha com a carga no meio
const _naEscala=e=>"translate(60 60) scale("+e+") translate(-60 -60)";
let _nMedalha=0;
// `falta` desenha a medalha apagada; `verso` troca o emblema pela data
function Medalha({m,tam,falta,verso}){
  const id=useMemo(()=>"md"+(++_nMedalha),[]),[clara,cor,escura,tinta]=_MATERIAL[falta?"falta":materialDe(m)],f=_SILHUETA[m.fam],u=x=>"url(#"+id+x+")",cheia=!m.alvo;
  const tons=l=>l.map(([offset,stopColor])=>h("stop",{key:offset,offset,stopColor})),risco=tinta||u("a"),escudo=m.fam==="dorsais",letras=(m.num||"").length;
  const texto=(t,y,size)=>h("text",{x:60,y,textAnchor:"middle",fontWeight:700,fontSize:size,letterSpacing:-1,fill:risco,style:{fontFamily:"var(--fonte)"}},t);
  const d=m.ts?new Date(m.ts):null;
  return h("svg",{className:"medalha",viewBox:"0 0 120 120",width:tam,height:tam,"aria-hidden":true},
    h("defs",null,
      h("linearGradient",{id:id+"a",x1:.15,y1:0,x2:.85,y2:1},tons([[0,clara],[.45,cor],[1,escura]])),
      h("linearGradient",{id:id+"b",x1:.85,y1:1,x2:.15,y2:0},tons([[0,clara],[.5,cor],[1,escura]])),
      h("radialGradient",{id:id+"d",cx:.4,cy:.25,r:.9},tons(falta?[[0,"#121310"],[1,"#121310"]]:[[0,"#2B2D27"],[1,"#0D0E0B"]]))),
    h("path",{d:f,fill:u("a"),stroke:u("a"),strokeWidth:5,strokeLinejoin:"round"}),
    h("path",{d:f,fill:u("b"),transform:_naEscala(.89)}),
    h("path",{d:f,fill:u("d"),stroke:u("d"),strokeWidth:4,strokeLinejoin:"round",transform:_naEscala(.76)}),
    m.fam==="marca"&&!verso?h(Fragment,null,texto(m.num,m.un?69:70,letras>3?30:38),texto(m.un,86,14))
    :verso?h(Fragment,null,texto(d?d.getDate():"",escudo?58:62,28),texto(d?MESES[d.getMonth()]+" "+d.getFullYear():"",escudo?74:79,12))
      :h(Fragment,null,
        h("path",{d:_EMBLEMA[m.icone||m.fam],fill:risco,stroke:risco,strokeWidth:1.6,strokeLinejoin:"round",transform:"translate(60 "+(cheia?60:escudo?44:46)+") scale("+(cheia?1.05:.78)+")"}),
        !cheia&&texto(m.num,escudo?80:83,(letras>3?25:29)-(escudo?3:0))));
}

// ── A coleção ─────────────────────────────────────────────────────
const _falta=m=>{const n=num1(m.alvo-m.atual);return(n===1?"Falta ":"Faltam ")+(m.fam==="forca"?fmtKg(n):_quantos(n,m.un));};
const Andamento=({m})=>h("div",{className:"andamento"},h("div",{className:"andamento__fio","aria-hidden":true},h("i",{style:{transform:"scaleX("+Math.max(.02,m.atual/m.alvo)+")"}})),
  h("div",{className:"entre peq"},h("span",{className:"sec"},_falta(m)),h("span",{className:"ter"},fmtNum(m.atual)+" de "+m.alvo.toLocaleString("pt-BR"))));
function Medalhas({medalhas,agora}){
  const[aberta,setAberta]=useState(null),ganhas=medalhas.filter(m=>m.ts),prox=proximaMedalha(medalhas),ultima=ganhas.slice().sort((a,b)=>b.ts-a.ts||b.nivel-a.nivel)[0];
  const grupo=(id,nome,como,l)=>h("section",{key:id,className:"bloco"},h("div",{className:"entre titulo-lado"},h("h2",null,nome),h("span",{className:"peq sec"},l.filter(m=>m.ts).length+" de "+l.length)),
    h("p",{className:"peq sec",style:{margin:"4px 0 14px"}},como),
    h("div",{className:"colecao"},l.map(m=>h("button",{key:m.id,className:m.ts?"":"falta",onClick:()=>setAberta(m),"aria-label":m.nome+(m.ts?", ganha em "+fmtDiaAno(m.ts,agora):", ainda não ganha")},h(Medalha,{m,falta:!m.ts}),h("span",{className:"peq"},m.nome)))));
  return h("main",{className:"tela tela--luz"},
    h("div",{className:"vitrine"},h("div",null,h("h1",null,"Medalhas"),h("div",{className:"num"},ganhas.length,h("small",null,"de "+medalhas.length)),
        h("p",{className:"sec"},ultima?"A última saiu em "+fmtDiaAno(ultima.ts,agora)+".":"Termine o primeiro treino para ganhar a primeira.")),
      h("button",{"aria-label":ultima?ultima.nome+", a última que você ganhou":"A primeira medalha",onClick:()=>setAberta(ultima||medalhas.find(m=>m.id==="estrada-1"))},h(Medalha,{m:ultima||medalhas.find(m=>m.id==="estrada-1"),falta:!ultima,tam:148}))),
    prox&&h("button",{className:"card proxima",onClick:()=>setAberta(prox)},h(Medalha,{m:prox,falta:true,tam:76}),
      h("div",{className:"cresce"},h("p",{className:"peq sec"},"A mais perto de sair"),h("h3",null,prox.nome),h(Andamento,{m:prox}))),
    FAMILIAS.map(f=>[f,medalhas.filter(m=>m.fam===f.id)]).filter(x=>x[1].length).map(([f,l])=>grupo(f.id,f.nome,l[0].como,l)),
    grupo("especial","Especiais","Um feito cada",medalhas.filter(m=>m.fam==="especial")),
    aberta&&h(Folha,{titulo:aberta.nome,fechar:()=>setAberta(null)},
      h("div",{className:"folha__medalha"},h(Medalha,{m:aberta,falta:!aberta.ts,tam:190})),
      h("p",{style:{marginBottom:16}},aberta.ts?aberta.frase:aberta.como+"."),
      aberta.ts?h(Fragment,null,h("p",{className:"sec",style:{marginBottom:20}},"Você ganhou em "+fmtDiaAno(aberta.ts,agora)+"."),
          h("button",{className:"btn btn--acao",onClick:()=>{preparaAudio();festeja([aberta]);}},"Ver a animação"),
          h("button",{className:"btn btn--texto",onClick:()=>ir(["dia",diaKey(aberta.ts)])},"Abrir o treino desse dia"))
        :aberta.alvo&&h(Andamento,{m:aberta})));
}

// ── A festa ───────────────────────────────────────────────────────
// O app para: a medalha chega apagada, treme, estoura em luz e gira até mostrar o que é.
const _ESTOURO=1.15;// segundos até o estouro; o som usa o mesmo tempo
function _fanfarra(){
  try{
    if(!_audio||_audio.state!=="running")return()=>{};
    const a=_audio,q=a.currentTime+.03,geral=a.createGain();geral.gain.value=.8;geral.connect(a.destination);
    const nota=(tipo,f,ini,dura,vol,ate)=>{const o=a.createOscillator(),g=a.createGain();o.type=tipo;o.frequency.setValueAtTime(f,ini);if(ate)o.frequency.exponentialRampToValueAtTime(ate,ini+dura);
      o.connect(g);g.connect(geral);g.gain.setValueAtTime(.0001,ini);g.gain.exponentialRampToValueAtTime(vol,ini+.015);g.gain.exponentialRampToValueAtTime(.0001,ini+dura);o.start(ini);o.stop(ini+dura+.05);};
    // A subida: tambores cada vez mais juntos e um assobio que cresce
    [0,.3,.54,.72,.86,.97,1.06].forEach((t,i)=>nota("triangle",150+i*28,q+t,.12,.16+i*.03,90));
    const o=a.createOscillator(),g=a.createGain();o.type="sine";o.frequency.setValueAtTime(180,q);o.frequency.exponentialRampToValueAtTime(1400,q+_ESTOURO);o.connect(g);g.connect(geral);
    g.gain.setValueAtTime(.0001,q);g.gain.exponentialRampToValueAtTime(.12,q+_ESTOURO-.02);g.gain.linearRampToValueAtTime(0,q+_ESTOURO+.03);o.start(q);o.stop(q+_ESTOURO+.1);
    // O estouro: um baque e o acorde que se abre
    const e=q+_ESTOURO;nota("sine",170,e,.5,.6,42);
    [523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>{nota("triangle",f,e+i*.075,1.5,.17);nota("sine",f*2,e+i*.075,.9,.05);});
    return()=>{try{geral.gain.setTargetAtTime(0,a.currentTime,.05);}catch(x){}};
  }catch(e){return()=>{};}
}
function _faiscas(L,A,cx,cy,cores,quantas){
  return Array.from({length:quantas},(_,i)=>{const a=Math.random()*2*Math.PI,v=(i%5<2?620:300)*(.45+Math.random())*Math.min(1.25,A/760);
    return{x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-150,r:2+Math.random()*4.5,gira:Math.random()*6,vg:(Math.random()-.5)*14,cor:cores[i%cores.length],vida:1.3+Math.random()*1.7,fio:i%5<2};});
}
function _pintaFaiscas(g,l,t,dt){
  l.forEach(p=>{
    const v=1-t/p.vida;if(v<=0)return;
    const atrito=Math.pow(p.fio?.12:.3,dt);p.vx*=atrito;p.vy=p.vy*atrito+(p.fio?120:420)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.gira+=p.vg*dt;
    g.globalAlpha=Math.min(1,v*2);g.fillStyle=g.strokeStyle=p.cor;
    if(p.fio){g.lineWidth=p.r*.6;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.05,p.y-p.vy*.05);g.stroke();}
    else{g.save();g.translate(p.x,p.y);g.rotate(p.gira);g.scale(1,Math.cos(p.gira*1.7));g.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);g.restore();}
  });
  g.globalAlpha=1;
}
function Festa({itens,fechar}){
  const[n,setN]=useState(0),item=itens[n],resta=itens.length-n-1;
  return h(CenaDaMedalha,{key:n,item,posicao:itens.length>1?(n+1)+" de "+itens.length:"",acao:resta?"Próxima":"Continuar",segue:()=>resta?setN(n+1):fechar(),fechar});
}
// `item` é uma medalha, ou {grupo:[...],nome,frase} para mostrar várias de uma vez
function CenaDaMedalha({item,posicao,acao,segue,fechar}){
  const raiz=useRef(null),moeda=useRef(null),tela=useRef(null),pega=useRef({giro:0,v:0,x:null}),ini=useRef(0),calmo=useMemo(_calmo,[]);
  const[estourou,setEstourou]=useState(calmo),[leve,setLeve]=useState(_celularFraco),grupo=item.grupo,tom=grupo?"lima":materialDe(item),mat=_MATERIAL[tom];
  useEffect(()=>{
    const antes=document.activeElement,rolagem=document.body.style.overflow;document.body.style.overflow="hidden";raiz.current.focus();
    const tecla=e=>{if(e.key==="Escape"){e.stopPropagation();fechar();}if(e.key==="Tab"){e.preventDefault();const b=raiz.current.querySelector("button");if(b)b.focus();}};
    document.addEventListener("keydown",tecla,true);
    return()=>{document.removeEventListener("keydown",tecla,true);document.body.style.overflow=rolagem;if(antes&&antes.focus)antes.focus();};
  },[]);
  // O app de baixo para e some: sobra o aparelho inteiro para a festa
  useLayoutEffect(()=>{const e=raiz.current;return()=>saiDeCena(e,"sai--some",240);},[]);
  useEffect(()=>{_emFesta=true;document.body.classList.add("em-festa");return()=>{_emFesta=false;document.body.classList.remove("em-festa");};},[]);
  useEffect(()=>{
    if(calmo)return;
    const cala=_fanfarra();vibra([20,240,25,180,30,120,35,90,40,60,40,30,220]);
    const c=tela.current,g=c.getContext("2d"),L=c.clientWidth,A=c.clientHeight,E=Math.min(_celularFraco?1:1.5,window.devicePixelRatio||1);c.width=L*E;c.height=A*E;g.scale(E,E);
    let id,antes=performance.now(),faiscas=null,limpo=false,fraco=_celularFraco,lento=0;ini.current=antes;
    const quadro=agr=>{
      id=requestAnimationFrame(quadro);
      const t=(agr-ini.current)/1000,dt=Math.min(.04,(agr-antes)/1000),k=pega.current;
      // Menos de 40 quadros por segundo por um tempo: este aparelho pede a versão leve, agora e nas próximas
      if(!fraco&&t>.2){lento=Math.max(0,lento+(agr-antes>25?1:-.5));if(lento>8){fraco=_celularFraco=true;if(faiscas)faiscas.length=Math.min(faiscas.length,45);setLeve(true);}}
      antes=agr;
      let x=0,y=0,e=1,giro=0,tomba=0;
      if(t<_ESTOURO){
        const u=Math.min(1,t/.5),forca=Math.max(0,(t-.45)/(_ESTOURO-.45));
        e=(1-Math.pow(1-u,3))*(1-.14*forca*forca);y=-60*Math.pow(1-u,3);x=Math.sin(t*88)*9*forca*forca;tomba=Math.sin(t*71)*7*forca*forca;
      }else{
        if(!faiscas){const q=moeda.current.parentNode.getBoundingClientRect();faiscas=_faiscas(L,A,q.left+q.width/2,q.top+q.height/2,[mat[0],mat[1],mat[0],mat[1],"#FFFFFF"],fraco?45:110);setEstourou(true);}
        const s=t-_ESTOURO,u=Math.min(1,s/2.1);
        e=1+.32*Math.exp(-5*s)*Math.cos(9*s);
        if(!grupo){
          if(k.x===null){k.v*=Math.pow(.12,dt);k.v+=(Math.round(k.giro/360)*360-k.giro)*dt*(Math.abs(k.v)<240?9:0);k.v*=Math.abs(k.v)<240?Math.pow(.05,dt):1;k.giro+=k.v*dt;}
          giro=-1080*Math.pow(1-u,3)+k.giro+Math.max(0,Math.min(1,s-1.6))*15*Math.sin((s-1.6)*1.3);tomba=0;
        }
        if(!limpo){g.clearRect(0,0,L,A);if(s<3)_pintaFaiscas(g,faiscas,s,dt);else limpo=true;}
      }
      moeda.current.style.transform="translate("+x.toFixed(2)+"px,"+y.toFixed(2)+"px) scale("+e.toFixed(4)+") rotateZ("+tomba.toFixed(2)+"deg) rotateY("+giro.toFixed(2)+"deg)";
    };
    id=requestAnimationFrame(quadro);
    return()=>{cancelAnimationFrame(id);cala();vibra(0);};
  },[]);
  // Arrastar gira a medalha, que volta sozinha para a frente
  const arrasta={
    onPointerDown:e=>{pega.current.x=e.clientX;pega.current.v=0;e.currentTarget.setPointerCapture(e.pointerId);},
    onPointerMove:e=>{const k=pega.current;if(k.x===null)return;const d=(e.clientX-k.x)*.9;k.x=e.clientX;k.giro+=d;k.v=k.v*.6+d*24;},
    onPointerUp:()=>{pega.current.x=null;},onPointerCancel:()=>{pega.current.x=null;}};
  const pula=()=>{if(!estourou)ini.current=Math.min(ini.current,performance.now()-_ESTOURO*1000);};
  return h("div",{ref:raiz,className:"festa"+(estourou?" estourou":"")+(leve?" festa--leve":""),style:{"--tom":mat[1],"--clarao":mat[0]},role:"dialog","aria-modal":true,"aria-label":(item.aviso||"Medalha nova")+": "+item.nome+". "+item.frase,tabIndex:-1,onClick:pula},
    h(Ondas,{tom}),
    h("canvas",{ref:tela,"aria-hidden":true}),
    h("p",{className:"festa__aviso"},item.aviso||"Você ganhou uma medalha"),
    h("div",{className:"festa__palco","aria-hidden":true},
      h("i",{className:"festa__onda"}),h("i",{className:"festa__onda"}),
      grupo?h("div",{ref:moeda,className:"festa__grupo"},grupo.map((m,i)=>h("span",{key:m.id,style:{"--i":i}},h(Medalha,{m}))))
      :h("div",Object.assign({ref:moeda,className:"moeda"},arrasta),
        // A espessura: a mesma silhueta repetida em camadas
        Array.from({length:leve?4:7},(_,i)=>h("svg",{key:i,viewBox:"0 0 120 120",style:{transform:"translateZ("+(leve?i*5-7.5:i*2.7-8)+"px)"}},h("path",{d:_SILHUETA[item.fam],fill:mat[2],stroke:mat[2],strokeWidth:5,strokeLinejoin:"round"}))),
        h("div",{className:"moeda__verso"},h(Medalha,{m:item,verso:true})),
        // As duas já ficam prontas: no estouro só uma apaga
        h("div",{className:"moeda__frente"},h(Medalha,{m:item})),h("div",{className:"moeda__frente moeda__apagada"},h(Medalha,{m:item,falta:true})))),
    h("div",{className:"festa__texto"},h("h1",null,item.nome),h("p",null,item.frase),
      item.alvo&&h("div",{className:"festa__niveis","aria-hidden":true},Array.from({length:6},(_,i)=>h("i",{key:i,className:i<=item.nivel?"on":""})))),
    h("div",{className:"festa__pe"},posicao&&h("p",{className:"peq sec"},posicao),
      h("button",{className:"btn btn--acao",disabled:!estourou,onClick:segue},acao),
      item.depois&&h("button",{className:"btn btn--texto",disabled:!estourou,onClick:()=>{fechar();ir(["medalhas"]);}},item.depois)),
    h("i",{className:"festa__clarao"}));
}
// Pouca memória ou dois núcleos já começam na versão leve; os outros só passam a ela se engasgarem
let _celularFraco=(navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=2;
let _abreFesta=null,_noMeio=false;
const _marcasNovas=[];
function festejaMarca(ex,m){
  _marcasNovas.push({id:"marca-"+ex.id+"-"+m.para,fam:"marca",nivel:5,num:fmtNum(m.para),un:m.comCarga?"kg":"reps",ts:Date.now(),aviso:"Marca nova",
    nome:fmtMarca(m.para,m.comCarga),frase:nomeCurto(ex.n)+". Antes era "+fmtMarca(m.de,m.comCarga)+"."});
}
function festeja(itens){if(_abreFesta)_abreFesta(itens);}
const VISTAS_KEY="medalhas_vistas";
// Espera o fim do exercício: nunca cobre a série nem o descanso entre duas séries
function Festeiro({medalhas}){
  const[itens,setItens]=useState(null),[,tenta]=useState(0),fila=useRef({l:[]});
  _abreFesta=setItens;
  // A medalha só conta como vista quando aparece: se o app fechar antes, ela sai na próxima vez
  useEffect(()=>{
    const r=medalhasNovas(medalhas,leJSON(VISTAS_KEY,null),Date.now()),melhores=l=>FAMILIAS.map(f=>l.filter(m=>m.fam===f.id).pop()).concat(l.filter(m=>m.fam==="especial")).filter(Boolean).slice(0,6);
    const varias=(l,aviso,frase)=>[{grupo:melhores(l),aviso,nome:plural(l.length,"medalha","medalhas"),frase,depois:"Ver todas"}];
    const l=r.estreia?varias(medalhas.filter(m=>m.ts),"Seus treinos já valeram","Contei tudo o que você treinou até aqui. As próximas aparecem na hora.")
      :r.novas.length>4?varias(r.novas,"Você ganhou várias de uma vez","Um treino e tanto."):r.novas;
    fila.current={l,vistas:r.vistas};
    if(r.mudou&&!l.length)gravaJSON(VISTAS_KEY,r.vistas);
  },[medalhas]);
  useEffect(()=>{
    const f=fila.current;
    if(itens||!f.l.length&&!_marcasNovas.length)return;
    if(_noMeio||_travaRota&&_travaRota!=="descanso"){const id=setTimeout(()=>tenta(x=>x+1),400);return()=>clearTimeout(id);}
    const abre=()=>{
      if(f.l.length)gravaJSON(VISTAS_KEY,f.vistas);
      fila.current={l:[]};setItens(_marcasNovas.splice(0).concat(f.l));
    };
    // Acabou o exercício: entra na hora, antes de o descanso aparecer
    if(_travaRota==="descanso"){abre();return;}
    // Nas outras telas espera a de baixo chegar; enquanto isso as ondas do fundo são desenhadas, uma por quadro
    const primeira=_marcasNovas[0]||f.l[0],tom=primeira.grupo?"lima":materialDe(primeira);
    _ONDAS.forEach((_,i)=>_naVez(()=>_ondaPronta(i,tom)));
    const id=setTimeout(abre,350);
    return()=>clearTimeout(id);
  });
  return itens&&itens.length?h(Festa,{key:itens[0].id||"grupo",itens,fechar:()=>setItens(null)}):null;
}
