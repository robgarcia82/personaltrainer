// Primeiros passos: uma pergunta por tela, quase tudo no toque. No fim sai a ficha de perfil.js.
// As respostas ficam em `r` e num rascunho no aparelho: fechar o app no meio não perde nada.
const RASCUNHO_KEY="onboarding";
const _R0={sexo:null,objetivo:null,corpo:null,prioridade:[],locais:[],itens:{},halterMax:{},dias:0,semana:[],cardio:null,minutos:45,nivel:null,dores:[],peso:70,altura:170,gordura:18,meta:70,naoSei:{peso:true,altura:true,gordura:true,meta:true}};
let _refazendo=(leJSON(RASCUNHO_KEY,null)||{}).refaz||false;// foi entrar na conta no meio de refazer
// `so`: "lugar" refaz só o lugar e os aparelhos; sem ele, todas as perguntas
function refazPerfil(so){_refazendo=so||true;_guarda.tira(RASCUNHO_KEY);avisaLogMudou();}
const querRefazer=()=>_refazendo;
// O perfil salvo de volta em respostas, para refazer sem começar do zero
const _respostas=p=>p&&p.plano?Object.assign({},_R0,p,{plano:undefined,pendente:undefined,semana:_semanaDas(p),peso:p.peso||70,altura:p.altura||170,gordura:p.gordura||18,meta:p.meta||p.peso||70,naoSei:{peso:!p.peso,altura:!p.altura,gordura:!p.gordura,meta:!p.meta}}):Object.assign({},_R0);
const _perfilDe=r=>{
  const p={sexo:r.sexo,objetivo:r.objetivo,corpo:corpoDe(r),prioridade:r.prioridade,locais:Object.keys(LOCAIS).filter(l=>r.locais.includes(l)),itens:{},halterMax:{},dias:r.dias,semana:_semanaDas(r),minutos:r.minutos,nivel:r.nivel,dores:r.dores,
    peso:r.naoSei.peso?null:r.peso,altura:r.naoSei.altura?null:r.altura,gordura:r.naoSei.gordura?null:r.gordura,meta:r.naoSei.peso||r.naoSei.meta?null:r.meta};
  if(temCardio(r.objetivo)&&Array.isArray(r.cardio))p.cardio=r.cardio;
  p.locais.forEach(l=>{if(l==="academia")return;p.itens[l]=r.itens[l]||[];if(p.itens[l].includes("halter"))p.halterMax[l]=r.halterMax[l]||10;});
  if((r.maquinas||[]).length)Object.assign(p,{maquinas:r.maquinas,exercicios:r.exercicios||[]});// cadastradas por foto: continuam dela
  return p;
};

// ── Fotos dos aparelhos e dos lugares ─────────────────────────────
// Foto refeita ganha outro número no nome, como nos vídeos: o aparelho guarda a antiga
const FotoFixa=({de,nome})=>h(Capa,{url:"videos/"+de+"/"+nome+"-1"});
const Marca=({on})=>h("span",{className:"ob-marca"+(on?" on":""),"aria-hidden":true},h(Icone,{nome:"certo",t:16}));
// Mostrador redondo: arraste em volta para escolher os minutos
function Mostrador({valor,min,max,passo,mudar}){
  const n=(max-min)/passo,arco=280,ini=-140,k=(valor-min)/(max-min),ponto=(a,r)=>[120+r*Math.sin(a*Math.PI/180),120-r*Math.cos(a*Math.PI/180)];
  const vai=v=>{v=Math.max(min,Math.min(max,v));if(v!==valor){vibra(8);mudar(v);}};
  const pega=e=>{
    const q=e.currentTarget.getBoundingClientRect(),a=Math.atan2(e.clientX-q.left-q.width/2,q.top+q.height/2-e.clientY)*180/Math.PI;
    const v=min+Math.round(Math.max(0,Math.min(1,(a-ini)/arco))*n)*passo;
    if(e.type==="pointermove"&&Math.abs(v-valor)>(max-min)/2)return;// passou por baixo: não pula de uma ponta à outra
    vai(v);
  };
  const [x,y]=ponto(ini+arco*k,96);
  return h("div",{className:"ob-relogio",role:"slider",tabIndex:0,"aria-label":"Minutos por treino","aria-valuemin":min,"aria-valuemax":max,"aria-valuenow":valor,"aria-valuetext":valor+" minutos",
    onPointerDown:e=>{try{e.currentTarget.setPointerCapture(e.pointerId);}catch(_){}pega(e);},onPointerMove:e=>{if(e.buttons)pega(e);},
    onKeyDown:e=>{const d=({ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1})[e.key];if(d){e.preventDefault();vai(valor+d*passo);}}},
    h("svg",{viewBox:"0 0 240 240","aria-hidden":true},
      Array.from({length:57},(_,i)=>{const a=ini+arco*i/56,on=i/56<=k+.001,[x1,y1]=ponto(a,86),[x2,y2]=ponto(a,on?108:102);return h("line",{key:i,x1,y1,x2,y2,className:on?"on":""});}),
      h("circle",{cx:x,cy:y,r:15})),
    h("div",{className:"ob-relogio__n"},h("span",{className:"num"},valor),h("span",{className:"sec"},"minutos")));
}
// Uma medida da pessoa: número grande, régua e a saída "Não sei"
function Medida({rotulo,ajuda,unidade,valor,sem,min,max,mudar,setSem,naoSei,children}){
  const pega=useRef(null);
  return h("div",{className:"card ob-medida"+(sem?" sem":"")},
    h("div",{className:"entre"},h("div",null,h("h3",null,rotulo),h("p",{className:"peq sec"},ajuda)),
      h("div",{className:"num"},sem?"?":valor,!sem&&h("small",null,unidade))),
    h(Regua,{pega,rotulo,unidade,valor,passo:1,min,max,mudar:v=>{mudar(v);}}),
    h("button",{className:"ob-naosei","aria-pressed":sem,onClick:()=>setSem(!sem)},h(Marca,{on:sem}),naoSei||"Não sei"),children);
}
// Onde fica cada parte no personagem de pé: serve para o toque e para os pinos. [grupo, ponto, para onde a pele aponta]
const _PARTES=[["Peito",[-.1,1.33,.1],[0,0,1]],["Peito",[.1,1.33,.1],[0,0,1]],["Abdômen",[0,1.13,.1],[0,0,1]],["Costas",[-.1,1.26,-.1],[0,0,-1]],["Costas",[.1,1.26,-.1],[0,0,-1]],["Glúteos",[-.09,.92,-.12],[0,0,-1]],["Glúteos",[.09,.92,-.12],[0,0,-1]],
  ["Ombro",[-.2,1.42,0]],["Ombro",[.2,1.42,0]],["Braços",[-.27,1.2,0]],["Braços",[.27,1.2,0]],["Braços",[-.32,1,.03]],["Braços",[.32,1,.03]],["Pernas",[-.12,.66,0]],["Pernas",[.12,.66,0]],["Pernas",[-.14,.3,0]],["Pernas",[.14,.3,0]]];
const _LUZ_FOCO={Peito:["peito","peitoSuperior"],Costas:["dorsal"],Ombro:["ombroFrente","ombroLateral","ombroTras"],"Braços":["biceps","triceps"],"Abdômen":["abdomen"],"Glúteos":["gluteo"],Pernas:["quadriceps","posterior","panturrilha"]};
Object.assign(VISTAS,{ObFrente:[{x:0,giro:.32,y:.9,D:3.5}],ObCostas:[{x:0,giro:2.85,y:.9,D:3.5}],ObDor:[{x:.1,giro:2.7,y:.9,D:3.5}]});
const _luzDe=l=>{const o={};l.forEach(g=>_LUZ_FOCO[g].forEach(m=>{o[m]=1;}));return o;};


const _diaDaSemana=d=>DIAS_LONGOS[d]+(d<5?"-feira":"");
const _semanaDas=r=>diasMarcados(r)||SEMANA_PADRAO[r.dias];
// Os sete dias: treino em lima, descanso com a lua. Para mudar um dia, arraste, ou toque nele e depois no novo
function SemanaTipo({r,muda,fim}){
  // Cada treino é uma pílula por cima dos sete dias. Ela é sempre a mesma: só muda de lugar, e o CSS faz o deslize
  const dias=_semanaDas(r),ordem=useRef([]),arrasto=useRef(null),ref=useRef(null),[pego,setPego]=useState(null),[alvo,setAlvo]=useState(null);
  if(ordem.current.slice().sort().join()!==dias.join())ordem.current=dias.slice();
  const pilula=d=>ref.current.querySelectorAll(".ob-pilula")[ordem.current.indexOf(d)],passo=()=>ref.current.children[1].offsetLeft-ref.current.children[0].offsetLeft;
  const leva=(de,para)=>{vibra(12);ordem.current=ordem.current.map(d=>d===de?para:d);setPego(null);muda({semana:ordem.current.slice().sort()});};
  const toca=i=>{
    if(arrasto.current&&arrasto.current.foi){arrasto.current=null;return;}// o clique que vem depois de soltar
    if(dias.includes(i)){vibra(8);setPego(pego===i?null:i);}else if(pego!==null)leva(pego,i);
  };
  const desce=(e,i)=>{arrasto.current=null;if(!dias.includes(i)||e.button)return;arrasto.current={i,x:e.clientX,dx:0,foi:false};try{e.currentTarget.setPointerCapture(e.pointerId);}catch(_){}};
  const move=e=>{
    const a=arrasto.current;if(!a||a.solto)return;const p=passo();a.dx=Math.max(-a.i*p,Math.min((6-a.i)*p,e.clientX-a.x));
    if(!a.foi){if(Math.abs(a.dx)<7)return;a.foi=true;a.el=pilula(a.i);a.el.classList.add("na-mao");vibra(8);setPego(null);}
    a.el.style.setProperty("--dx",a.dx+"px");
    const para=a.i+Math.round(a.dx/p),livre=para!==a.i&&!dias.includes(para)?para:null;if(livre!==a.alvo){a.alvo=livre;setAlvo(livre);}
  };
  const solta=e=>{
    const a=arrasto.current;if(!a||a.solto)return;a.solto=true;if(!a.foi)return;
    a.el.classList.remove("na-mao");a.el.style.setProperty("--dx","0px");setAlvo(null);
    if(e.type==="pointerup"&&a.alvo!=null)leva(a.i,a.alvo);
  };
  return h("div",{className:"ob-dias7"},
    h("p",{className:"peq sec",role:"status"},pego!==null?"Agora escolha o novo dia.":diasColados({dias:r.dias,semana:dias})?"Corpo inteiro pede uma folga entre os treinos.":"Arraste um treino para mudar o dia."),
    h("div",{ref,className:"ob-semana"+(fim?" ob-semana--fim":"")+(pego!==null?" pegou":""),role:"group","aria-label":"Dias de treino"},DIAS_CURTOS.map((nome,i)=>{const m=dias.includes(i);
      return h("button",{key:i,type:"button","aria-pressed":pego===i,"aria-label":DIAS_LONGOS[i]+(m?", treino":", descanso"),className:(m?"tem":"")+(alvo===i?" alvo":""),
        onClick:()=>toca(i),onPointerDown:e=>desce(e,i),onPointerMove:move,onPointerUp:solta,onPointerCancel:solta},
        h("i",null,h(Icone,{nome:"lua",t:16})),h("span",null,nome));}),
      ordem.current.map((d,k)=>h("b",{key:"p"+k,"aria-hidden":true,className:"ob-pilula"+(pego===d?" pega":""),style:{"--d":d}},h("i",{style:fim?{animationDelay:k*90+"ms"}:null},h(Icone,{nome:"treino",t:18}))))));
}
// ── As telas ──────────────────────────────────────────────────────
function ObAbertura(){
  useEffect(()=>{adiantaCapas(Object.keys(_CENAS).map(_cena));},[]);
  return h("div",{className:"ob-abre"},h(Cena,{ex:_cena("abertura"),vivo:true}));
}
const _CENAS={abertura:53,recompor:116,forca:85,resistencia:112,voltar:93};
const _cena=k=>EX.find(x=>x.id===_CENAS[k]);
// Quem é escolhido cruza os braços; quem deixa de ser descruza. O vídeo tem as duas metades: a ida e a mesma ida
// de trás para a frente. Mudar de ideia no meio continua do mesmo ponto, no outro sentido.
function CruzaBracos({quem,on}){
  const url="videos/pessoas/"+quem+"-1",ref=useRef(null),novo=useRef(true),[src,setSrc]=useState(null),[visto,setVisto]=useState(false);
  useEffect(()=>{let vivo=true;abreVideo(url).then(s=>{if(vivo)setSrc(s);},()=>{});return()=>{vivo=false;};},[url]);
  useEffect(()=>{
    const v=ref.current;if(!v||!src)return;
    const parado=novo.current||_calmo();novo.current=false;if(parado&&!on&&!v.currentTime)return;
    let q=0;v.muted=true;
    const vai=()=>{
      const fim=v.duration,meio=fim/2,t=v.currentTime;
      if(parado)v.currentTime=on?meio-.06:fim-.06;else if(on?t>meio+.05:t<meio-.05)v.currentTime=fim-t;
      const olha=()=>{if(on&&!v.seeking&&v.currentTime>=meio-.02){v.pause();return;}if(!v.ended)q=requestAnimationFrame(olha);};
      const p=v.play();if(p)p.catch(()=>{});q=requestAnimationFrame(olha);
    };
    if(v.readyState)vai();else v.addEventListener("loadedmetadata",vai,{once:true});
    return()=>{cancelAnimationFrame(q);v.removeEventListener("loadedmetadata",vai);};
  },[src,on]);
  return h(Fragment,null,h(Capa,{url}),
    h("video",{ref,src:src||undefined,className:visto?"on":"",muted:true,playsInline:true,preload:"auto",disablePictureInPicture:true,"aria-hidden":true,onTimeUpdate:e=>{if(!visto&&e.currentTarget.currentTime>0)setVisto(true);}}));
}
function ObPessoa({r,muda}){
  const escolhe=k=>({role:"radio","aria-checked":r.sexo===k,onClick:()=>{vibra(10);muda({sexo:k});}});
  return h("div",{className:"ob-pessoa",role:"radiogroup","aria-label":"Corpo de referência"},
    h("div",{className:"ob-dupla"},[["homem","Homem"],["mulher","Mulher"]].map(([k,nome])=>h("button",Object.assign(escolhe(k),{key:k,className:"ob-op"+(r.sexo===k?" on":"")}),
      h("div",{className:"ob-op__cena"},h(CruzaBracos,{quem:k,on:r.sexo===k||r.sexo==="neutro"})),h(Marca,{on:r.sexo===k}),
      h("div",{className:"ob-op__pe"},h("h3",null,nome))))),
    h("button",Object.assign(escolhe("neutro"),{className:"ob-linha"+(r.sexo==="neutro"?" on":"")}),h("h3",null,"Prefiro não dizer"),h(Marca,{on:r.sexo==="neutro"})));
}
function ObObjetivo({r,muda}){
  return h("div",{className:"ob-quatro",role:"radiogroup","aria-label":"Objetivo"},Object.keys(OBJETIVOS).filter(k=>!OBJETIVOS[k].antigo).map(k=>{const on=r.objetivo===k;
    return h("button",{key:k,role:"radio","aria-checked":on,className:"ob-op"+(on?" on":""),onClick:()=>{vibra(10);muda({objetivo:k});}},
      h("div",{className:"ob-op__cena"},h(Cena,{ex:_cena(k),vivo:on})),h(Marca,{on}),
      h("div",{className:"ob-op__pe"},h("h3",null,OBJETIVOS[k].nome),h("p",{className:"peq sec"},OBJETIVOS[k].texto)));}));
}
function ObCorpo({r,muda}){
  return h("div",{className:"ob-quatro ob-corpos",role:"radiogroup","aria-label":"Tipo de corpo"},Object.keys(CORPOS).map(k=>{const on=r.corpo===k;
    return h("button",{key:k,role:"radio","aria-checked":on,className:"ob-op"+(on?" on":""),onClick:()=>{vibra(10);muda({corpo:k});}},
      h("div",{className:"ob-op__cena"+(r.sexo==="neutro"?" ob-op__cena--dois":"")},(r.sexo==="neutro"?["homem","mulher"]:[r.sexo||"homem"]).map(q=>h(FotoFixa,{key:q,de:"corpos",nome:q+"-"+k}))),h(Marca,{on}),
      h("div",{className:"ob-op__pe"},h("h3",null,CORPOS[k].nome)));}));
}
function ObFoco({r,muda,cabeca}){
  const[lado,setLado]=useState("ObFrente"),[cheio,setCheio]=useState(0),luz=useMemo(()=>_luzDe(r.prioridade),[r.prioridade.join()]);
  const toca=g=>{
    const tem=r.prioridade.includes(g);if(!tem&&r.prioridade.length>1){setCheio(x=>x+1);vibra([20,40,20]);return;}
    vibra(12);muda({prioridade:tem?r.prioridade.filter(x=>x!==g):r.prioridade.concat(g)});
    if(!tem){if(["Costas","Glúteos"].includes(g))setLado("ObCostas");if(["Peito","Abdômen"].includes(g))setLado("ObFrente");}
  };
  return h(Fragment,null,
    h("div",{className:"ob-corpo"},cabeca,h(Corpo,{grupo:lado,luz,rotulo:r.prioridade.join(" e ")||"nenhum músculo",toca:(px,py,proj)=>{
      let m=null,d0=.13;_PARTES.forEach(([g,p,n])=>{const q=proj(p,n);if(!q)return;const d=Math.hypot(q[0]-px,q[1]-py);if(d<d0){d0=d;m=g;}});if(m)toca(m);}}),
      h("button",{className:"vidro vidro--texto ob-vira",onClick:()=>setLado(lado==="ObFrente"?"ObCostas":"ObFrente")},lado==="ObFrente"?"Ver costas":"Ver frente")),
    h("div",{className:"ob-fichas",role:"group","aria-label":"Músculos"},GRUPOS_FOCO.map(g=>h("button",{key:g,"aria-pressed":r.prioridade.includes(g),onClick:()=>toca(g)},g))),
    h("p",{key:cheio,className:"peq "+(cheio?"ob-cheio":"ter"),role:"status"},cheio&&r.prioridade.length>1?"São dois no máximo. Tire um para trocar.":"Escolha até dois. Sem escolha, o corpo todo por igual."));
}
function ObLugar({r,muda}){
  const t={casa:"Com o que você tiver por aí",predio:"Você marca o que tem lá",academia:"De rede, com todas as máquinas",parque:"Barra, praça, praia"};
  const toca=k=>{
    vibra(10);const tem=r.locais.includes(k),itens=Object.assign({},r.itens);if(!tem&&!itens[k]&&JA_MARCADOS[k])itens[k]=JA_MARCADOS[k].slice();
    muda({locais:tem?r.locais.filter(x=>x!==k):r.locais.concat(k),itens});
  };
  return h("div",{className:"pilha ob-lugares",role:"group","aria-label":"Lugares"},Object.keys(LOCAIS).map(k=>{const on=r.locais.includes(k);
    return h("button",{key:k,"aria-pressed":on,className:"ob-lugar"+(on?" on":""),onClick:()=>toca(k)},
      h("div",{className:"ob-lugar__cena"},h(FotoFixa,{de:"lugares",nome:k})),
      h("div",{className:"ob-lugar__texto"},h("h3",null,LOCAIS[k].nome),h("p",{className:"peq sec"},t[k])),h(Marca,{on}));}));
}
function ObItens({r,muda,local,semPeso}){
  const l=r.itens[local]||[],max=r.halterMax[local]||10,pega=useRef(null);
  const toca=i=>{vibra(10);muda({itens:Object.assign({},r.itens,{[local]:l.includes(i)?l.filter(x=>x!==i):l.concat(i)})});};
  return h("div",{className:"ob-itens",role:"group","aria-label":"Equipamentos"},ITENS_DO_LUGAR[local].map(i=>{const on=l.includes(i);
      return h(Fragment,{key:i},h("button",{"aria-pressed":on,className:"ob-item"+(on?" on":""),onClick:()=>toca(i)},
          h("div",{className:"ob-item__cena"},h(FotoFixa,{de:"aparelhos",nome:i})),h(Marca,{on}),h("h3",null,ITENS[i])),
        i==="halter"&&on&&!semPeso&&h("div",{className:"card ob-medida ob-peso"},h("div",{className:"entre"},h("div",null,h("h3",null,"O halter mais pesado"),h("p",{className:"peq sec"},"O app nunca pede mais que isso.")),h("div",{className:"num"},max,h("small",null,"kg"))),
          h(Regua,{pega,rotulo:"Halter mais pesado",unidade:"kg",valor:max,passo:1,min:1,max:50,mudar:v=>muda({halterMax:Object.assign({},r.halterMax,{[local]:v})})})));}));
}
// Os dias da semana, um por linha: nada vem marcado, a pessoa toca nos que quer
const MIN_DIAS=2,MAX_DIAS=6;
function ObDias({r,muda}){
  const dias=diasMarcados(r)||[],[cheio,setCheio]=useState(0);
  const toca=d=>{
    const tem=dias.includes(d);if(!tem&&dias.length>=MAX_DIAS){setCheio(x=>x+1);vibra([20,40,20]);return;}
    vibra(10);const semana=(tem?dias.filter(x=>x!==d):dias.concat(d)).sort();setCheio(0);muda({semana,dias:semana.length});
  };
  return h("div",{className:"ob-dias",role:"group","aria-label":"Dias da semana"},DIAS_LONGOS.map((nome,d)=>{const on=dias.includes(d);
      return h("button",{key:d+(!on&&cheio?"-"+cheio:""),"aria-pressed":on,className:"ob-linha"+(on?" on":!on&&cheio?" ob-linha--nega":""),onClick:()=>toca(d)},h("h3",null,nome),h(Marca,{on}));}));
}
const contaDosDias=r=>[r.dias||0,!r.dias?"dias marcados":r.dias<MIN_DIAS?"dia. Marque pelo menos "+MIN_DIAS+".":r.dias>=MAX_DIAS?"treinos por semana. Um dia fica de descanso.":diasColados(r)?"treinos por semana. Com uma folga entre eles, você recupera melhor.":"treinos por semana"];
function ObRotina({r,muda}){
  const p=_perfilDe(Object.assign({},r,{nivel:r.nivel||"voltando"})),n=useMemo(()=>{const l=montaFicha(treinosDe(p.dias)[0],p,p.locais[0],{});return l.length;},[r.dias,r.minutos]);
  return h("div",{className:"ob-tempo"},h(Mostrador,{valor:r.minutos,min:20,max:90,passo:5,mudar:v=>muda({minutos:v})}),
    h("p",{className:"sec",role:"status"},r.dias+" treinos por semana, com cerca de "+n+" exercícios cada."));
}
// Os tipos de cardio, com a figura em movimento no que foi escolhido. `valor`: null (ainda não respondeu), [] (não quer) ou as chaves
function CartoesCardio({valor,mudar}){
  const l=valor||[],nao=!!valor&&!l.length;
  return h("div",{role:"group","aria-label":"Tipos de cardio"},
    h("div",{className:"ob-itens"},Object.keys(CARDIOS).map(k=>{const on=l.includes(k),c=CARDIOS[k];
      return h("button",{key:k,"aria-pressed":on,className:"ob-item"+(on?" on":""),onClick:()=>{vibra(10);const n=on?l.filter(x=>x!==k):l.concat(k);mudar(n.length?n:null);}},
        h("div",{className:"ob-item__cena"},h(Cena,{ex:EX.find(x=>x.id===c.ex),vivo:on})),h(Marca,{on}),h("h3",null,c.nome,c.texto&&h("small",null,c.texto)));})),
    h("button",{className:"ob-linha ob-semcardio"+(nao?" on":""),"aria-pressed":nao,onClick:()=>{vibra(10);mudar(nao?null:[]);}},h("h3",null,"Não quero cardio"),h(Marca,{on:nao})));
}
const ObCardio=({r,muda})=>h(CartoesCardio,{valor:r.cardio,mudar:cardio=>muda({cardio})});
// O que a escolha vira na semana: o número e a frase acima do botão
function contaDoCardio(r){
  const p=_perfilDe(r),n=vezesDeCardio(p);if(!preferidosDe(p).length)return null;
  return n?[minutosDeCardio(p),"minutos no fim de "+plural(n,"treino","treinos")+(r.cardio.includes("esporte")?", e esporte na folga":"")]:["Na folga","o Coach sugere nos dias sem treino"];
}
function ObNivel({r,muda}){
  return h("div",{className:"pilha ob-lugares",role:"radiogroup","aria-label":"Experiência"},Object.keys(NIVEIS).map((k,i)=>{const on=r.nivel===k;
    return h("button",{key:k,role:"radio","aria-checked":on,className:"ob-lugar"+(on?" on":""),onClick:()=>{vibra(10);muda({nivel:k});}},
      h("div",{className:"ob-lugar__cena"},h(FotoFixa,{de:"aparelhos",nome:"nivel"+(i+1)})),
      h("div",{className:"ob-lugar__texto"},h("h3",null,NIVEIS[k].nome),h("p",{className:"peq sec"},NIVEIS[k].texto)),h(Marca,{on}));}));
}
const _PINOS={ombro:[.2,1.42,-.04],lombar:[0,1.06,-.12],joelho:[.13,.49,-.03]},_SEM_LUZ={};
function ObDores({r,muda,cabeca}){
  const pinos=useRef({}),toca=k=>{vibra(10);muda({dores:r.dores.includes(k)?r.dores.filter(x=>x!==k):r.dores.concat(k)});};
  const pintou=useCallback(proj=>{for(const k in _PINOS){const b=pinos.current[k],q=proj(_PINOS[k]);if(b&&q){b.style.left=q[0]*100+"%";b.style.top=q[1]*100+"%";b.style.opacity=1;}}},[]);
  return h(Fragment,null,
    h("div",{className:"ob-corpo ob-corpo--dor"},cabeca,h(Corpo,{grupo:"ObDor",luz:_SEM_LUZ,rotulo:"as costas do corpo",pintou}),
      Object.keys(_PINOS).map(k=>h("button",{key:k,ref:e=>{pinos.current[k]=e;},className:"ob-pino"+(r.dores.includes(k)?" on":""),"aria-pressed":r.dores.includes(k),onClick:()=>toca(k)},h("i",{"aria-hidden":true}),h("span",null,DORES[k])))),
    h("button",{className:"ob-linha"+(r.dores.length?"":" on"),"aria-pressed":!r.dores.length,onClick:()=>{vibra(10);muda({dores:[]});}},h("h3",null,"Nenhuma dor"),h(Marca,{on:!r.dores.length})),
    h("p",{className:"peq ter"},"Dor forte, recente ou que não passa: fale com um médico antes de treinar."));
}
// O corpo em 3D com o percentual de gordura escolhido. Muda junto com a régua; parado, é uma imagem
const _FAIXAS=[[9,"Abdômen bem marcado"],[14,"Abdômen aparecendo"],[19,"Barriga reta"],[24,"Barriga começando a aparecer"],[30,"Barriga mais cheia"],[99,"Cintura mais larga"]];
const _faixaDe=(v,sexo)=>_FAIXAS.find(([ate])=>v-porSexo(sexo,0,8)<=ate)[1];
function CorpoGordura({valor,sexo}){
  const ref=useRef(null),agora=useRef(null),gordo=Math.max(-.2,Math.min(1,(valor-porSexo(sexo,12,20))/26));
  useEffect(()=>{
    const c=ref.current,escala=Math.min(2,window.devicePixelRatio||1);let q=0,antes=0;
    const pinta=g=>{agora.current=g;return _pinta(c,{pose:CORPO.pose,musculos:[],gordo:g,foco:{x:0,y:1.13,D:2.5},camera:[.62,.05]},0,.62,escala,1,true,0);};
    const anda=t=>{const d=antes?Math.min(50,t-antes):16,g=agora.current+(gordo-agora.current)*(1-Math.exp(-d/70)),fim=Math.abs(g-gordo)<.004;antes=t;pinta(fim?gordo:g);if(!fim)q=requestAnimationFrame(anda);};
    const tira=agora.current==null||_calmo()?_naVez(()=>pinta(gordo)):(q=requestAnimationFrame(anda),()=>{});
    return()=>{tira();cancelAnimationFrame(q);};
  },[gordo]);
  return h("canvas",{ref,className:"boneco","aria-hidden":true});
}
// IMC num arco de 15 a 40: a faixa em que a pessoa está acende e a bolinha anda com as réguas
const _imc=v=>v.toFixed(1).replace(".",","),_metros=cm=>(cm/100).toFixed(2).replace(".",",")+" m";
const _ARCO_IMC=[[15,18.5,"baixo"],[18.5,25,"bom"],[25,30,"alto"],[30,40,"muitoAlto"]],_grausImc=v=>(Math.max(15,Math.min(40,v))-15)/25*180-90;
const _noArco=(v,raio)=>{const a=_grausImc(v)*Math.PI/180;return[160+raio*Math.sin(a),158-raio*Math.cos(a)].map(num1);};
function ObImc({i}){
  const ref=useSaida("sai--some",240);
  return h("div",{ref,className:"card ob-imc "+i.nivel},
    h("div",{className:"entre"},h("h3",null,"Seu IMC"),h("span",{className:"peq sec"},"Peso para a sua altura")),
    h("div",{className:"ob-imc__arco"},
      h("svg",{viewBox:"0 0 320 172","aria-hidden":true},
        _ARCO_IMC.map(([a,b,k])=>h("path",{key:k,className:k+(i.faixa===k?" on":""),d:"M"+_noArco(a+(a>15?.35:0),122).join(" ")+"A122 122 0 0 1 "+_noArco(b-(b<40?.35:0),122).join(" ")})),
        [18.5,25,30].map(v=>{const[x,y]=_noArco(v,146);return h("text",{key:v,x,y:y+4,textAnchor:"middle"},fmtNum(v));}),
        i.meta&&h("g",{className:"ob-imc__meta",style:{transform:"rotate("+_grausImc(i.meta)+"deg)"}},h("circle",{cx:160,cy:36,r:6})),
        h("g",{className:"ob-imc__eu",style:{transform:"rotate("+_grausImc(i.valor)+"deg)"}},h("circle",{cx:160,cy:36,r:13}))),
      h("div",{className:"num"},_imc(i.valor))),
    h("div",{className:"ob-imc__pe","aria-live":"polite"},h("h3",null,i.titulo),h("p",{className:"peq sec"},i.texto),i.meta&&h("p",{className:"peq sec"},"Na sua meta, ele vai para "+_imc(i.meta)+".")));
}
function ObPartida({r,muda}){
  const sabe=(k,v)=>Object.assign({[k]:v},{naoSei:Object.assign({},r.naoSei,{[k]:false})}),q=_perfilDe(r),imc=imcDe(q);
  const[min,max]=limitesDaMeta({peso:r.peso,altura:q.altura,gordura:q.gordura,sexo:r.sexo}),prende=(m,[a,b])=>Math.max(a,Math.min(b,m));
  // Mudar o peso ou a gordura muda até onde a meta pode ir; sem meta marcada, ela acompanha o peso
  const comMeta=n=>{const t=Object.assign({},r,n),u=_perfilDe(t);return Object.assign(n,{meta:t.naoSei.meta?t.peso:prende(t.meta,limitesDaMeta({peso:t.peso,altura:u.altura,gordura:u.gordura,sexo:t.sexo}))});};
  const nao=k=>v=>muda(comMeta({naoSei:Object.assign({},r.naoSei,{[k]:v})}));
  return h("div",{className:"pilha"},
    h(Medida,{rotulo:"Seu peso",ajuda:"Para sugerir a primeira carga",unidade:"kg",valor:r.peso,sem:r.naoSei.peso,min:35,max:160,mudar:v=>muda(comMeta(sabe("peso",v))),setSem:nao("peso")}),
    h(Medida,{rotulo:"Sua altura",ajuda:"Com o peso, mostra o seu IMC",unidade:"cm",valor:r.altura,sem:r.naoSei.altura,min:140,max:210,mudar:v=>muda(comMeta(sabe("altura",v))),setSem:nao("altura")}),
    imc&&h(ObImc,{key:"imc",i:imc}),
    h("div",{className:"card ob-gordura"+(r.naoSei.gordura?" sem":"")},
      h("div",{className:"ob-gordura__cena"},h(CorpoGordura,{valor:r.gordura,sexo:r.sexo})),
      h("div",{className:"ob-gordura__texto"},h("h3",null,"Percentual de gordura"),h("p",{className:"peq sec"},"Arraste até parecer com você"),
        h("div",{className:"num"},r.naoSei.gordura?"?":r.gordura,!r.naoSei.gordura&&h("small",null,"%")),h("p",{className:"ob-gordura__faixa","aria-live":"polite"},r.naoSei.gordura?"":_faixaDe(r.gordura,r.sexo))),
      h(ReguaSolta,{rotulo:"Percentual de gordura",unidade:"%",valor:r.gordura,passo:1,min:porSexo(r.sexo,6,14),max:r.sexo==="homem"?40:48,mudar:v=>muda(comMeta(sabe("gordura",v)))}),
      h("button",{className:"ob-naosei","aria-pressed":r.naoSei.gordura,onClick:()=>nao("gordura")(!r.naoSei.gordura)},h(Marca,{on:r.naoSei.gordura}),"Não sei")),
    !r.naoSei.peso&&h(Medida,{rotulo:"Peso que você quer",ajuda:"Sua meta aparece no Perfil",unidade:"kg",valor:r.meta,sem:r.naoSei.meta,min,max,mudar:v=>muda(sabe("meta",v)),setSem:nao("meta"),naoSei:"Sem meta de peso"}),
    r.objetivo==="recompor"&&r.corpo!=="musculoso"&&h("p",{className:"peq sec"},"Quem ganha músculo e perde gordura ao mesmo tempo vê a balança mudar pouco. O percentual de gordura mostra melhor o resultado."),
    h("p",{className:"peq ter"},"As respostas ficam só no seu app e na sua conta."));
}
function ReguaSolta(p){const pega=useRef(null);return h(Regua,Object.assign({pega},p));}
function ObFinal({p,muda}){
  const[local,setLocal]=useState(p.locais[0]),compra=valeComprar(p),motivos=useMemo(()=>motivosDoPlano(p),[p.plano]),pausa=descansoDe(p);
  const numeros=ids=>{const[a,b]=faixaDeTempo(ids,pausa),n=ids.filter(id=>grupoDe(id)!=="Cardio").length;return[["treino",n,"exercícios",n+" exercícios"],["relogio",a+"–"+b,"minutos","De "+a+" a "+b+" minutos"],["pausa",fmtRelogio(pausa),"descanso",pausa+" segundos de descanso entre as séries"]];};
  return h(Fragment,null,
    p.locais.length>1&&h("div",{style:{marginBottom:14}},h(Segmentado,{rotulo:"Lugar",opcoes:p.locais.map(l=>[l,LOCAIS[l].curto]),valor:local,mudar:setLocal})),
    h(SemanaTipo,{r:p,muda,fim:true}),
    h("ol",{className:"ob-treinos",key:local,"aria-label":"Seus treinos"},p.plano[local].map((ids,i)=>[ids,i,treinoDoPlano(p,i,ids)]).map(([ids,i,t])=>h("li",{key:i,className:"card",style:{animationDelay:260+i*110+"ms"}},
      h("div",{className:"ob-treinos__cena"},["frente","costas"].map(lado=>h("div",{key:lado},h(Retrato,{luz:luzDoTreino({movimentos:t.titulares.map(id=>({id}))},_musculosDe),lado})))),
      h("div",{className:"ob-treinos__nome"},h("h3",null,t.titulo),h("span",null,_diaDaSemana(_semanaDas(p)[i]))),h("dl",{className:"ob-treinos__n"},numeros(ids).map(([icone,v,l,dito])=>h("div",{key:l},h("dt",{"aria-hidden":true},l),h("dd",{className:"num","aria-label":dito},v),h(Icone,{nome:icone,t:16})))),
      ids.filter(id=>grupoDe(id)==="Cardio").map(id=>h("p",{key:id,className:"ob-treinos__cardio peq"},h("span",{className:"sec"},"No fim, "+EX.find(x=>x.id===id).n.toLowerCase()),h("strong",null,faixa(minutosDeCardio(p),minutosDeCardio(p)+5)+" min")))))),
    h("section",{className:"bloco"},h("h2",null,"Por que ficou assim"),h("p",{className:"sec ob-porque__quer"},motivos.quer),
      h("div",{className:"ob-porque"},
        motivos.prioridade&&h("div",{className:"card ob-porque__foco"},
          h("p",{className:"peq sec"},"Prioridade"),h("h3",null,motivos.prioridade.nome),
          h("div",{className:"ob-porque__series"},motivos.prioridade.series.map(x=>h("div",{key:x.grupo},h("span",{className:"num"},x.n),h("p",{className:"peq sec"},x.texto))))),
        motivos.blocos.map(b=>h("div",{key:b.rotulo,className:"card"+(b.largo?" ob-porque__foco":"")},h("p",{className:"peq sec"},b.rotulo),h("div",{className:"num"},b.valor,b.un&&h("small",null," "+b.un)),h("p",{className:"peq sec"},b.texto))),
        [motivos.nivel,{nome:"O que faz dar certo",texto:motivos.certo}].map(x=>h("div",{key:x.nome,className:"card ob-porque__dor"},h("div",null,h("h3",null,x.nome),h("p",{className:"peq sec"},x.texto)))),
        motivos.dor&&h("div",{className:"card ob-porque__dor"},h("span",{className:"ob-icone"},h(Icone,{nome:"certo",t:20})),
          h("div",null,h("h3",null,motivos.dor),h("p",{className:"peq sec"},"Os exercícios que mais forçam essa região ficaram de fora."))))),
    compra&&h("section",{className:"card ob-compra"},h("div",{className:"ob-compra__cena"},h(FotoFixa,{de:"aparelhos",nome:compra.item})),
      h("div",null,h("h3",null,"Um elástico muda muito"),h("p",{className:"peq sec"},"Com ele entram mais "+compra.quantos+" exercícios. Quando tiver um, marque em Trocar lugar ou aparelhos, no Perfil."))),
    h("section",{className:"card ob-compra"},h("div",{className:"ob-compra__cena ob-compra__cena--medalha"},h(Medalha,{m:{fam:"estrada",nivel:4,alvo:1,num:"1"},tam:84})),
      h("div",null,h("h3",null,"Sua primeira medalha"),h("p",{className:"peq sec"},"Sai no fim do primeiro treino."))));
}

// ── O Coach lê as respostas ───────────────────────────────────────
// O que ele lê, na ordem das perguntas. Só entra o que a pessoa respondeu; os números saem da ficha de verdade
function leituraDe(p){
  const junta=l=>l.length>3?l.slice(0,2).join(", ")+" e mais "+(l.length-2):_junta(l),itens=[...new Set(p.locais.filter(l=>l!=="academia").flatMap(l=>itensDe(p,l)))].map(i=>ITENS[i]);
  const m=metaDePeso(p),imc=imcDe(p),varias=p.prioridade.length>1;
  return[["no seu objetivo",OBJETIVOS[p.objetivo].nome],corpoDe(p)&&["no corpo que você quer",CORPOS[p.corpo].nome],
    p.peso&&[imc?"no seu IMC":"no seu peso",fmtNum(p.peso)+" kg"+(imc?", IMC "+_imc(imc.valor):"")],m&&["na sua meta","De "+fmtNum(p.peso)+" para "+fmtNum(p.meta)+" kg"],
    p.prioridade.length&&[varias?"nas suas prioridades":"na sua prioridade",junta(p.prioridade)],["no lugar onde você treina",_junta(p.locais.map(l=>LOCAIS[l].nome))],
    itens.length&&["no equipamento que você tem",junta(itens)],["na sua rotina",p.dias+" dias por semana, "+p.minutos+" minutos"],
    preferidosDe(p).length&&["no cardio que você prefere",junta(p.cardio.map(k=>CARDIOS[k].nome))],["na sua experiência",NIVEIS[p.nivel].nome],
    p.dores.length&&["nos cuidados que você precisa",_junta(p.dores.map(d=>DORES[d]))]].filter(Boolean);
}
// Uma frase só: o começo fica e o final troca a cada resposta lida. As respostas dão a volta até o Claude terminar
function ObLendo({p,aoFim,voltar}){
  const itens=useMemo(()=>leituraDe(p),[]),[n,setN]=useState(0),[lado,setLado]=useState(-1),[ficha,setFicha]=useState(null),[erro,setErro]=useState(null),pronta=!!ficha&&n>=itens.length,ref=useSaida("sai--some",240),fim=useRef(aoFim);fim.current=aoFim;
  const conta=useMemo(()=>ficha?[new Set(Object.values(ficha.plano).flat(2).filter(id=>grupoDe(id)!=="Cardio")).size,new Set(p.locais.flatMap(l=>[...podeFazer(p,l)])).size]:[0,0],[ficha]);
  const vivo=useRef(true),pede=()=>{setErro(null);montaComClaude(p).then(x=>vivo.current&&setFicha(x),e=>vivo.current&&setErro(e));};
  useEffect(()=>{vivo.current=true;pede();return()=>{vivo.current=false;};},[]);
  useEffect(()=>{
    if(erro)return;
    if(pronta){vibra([30,50,60]);const t=setTimeout(()=>fim.current(ficha),2100);return()=>clearTimeout(t);}
    setLado(-1);const a=setTimeout(()=>setLado(1),450),b=setTimeout(()=>{vibra(8);setN(n+1);},n?1150:1900);return()=>{clearTimeout(a);clearTimeout(b);};
  },[n,pronta,erro]);
  const passou=Math.max(0,n-itens.length);
  if(erro)return h("div",{ref,key:"erro",className:"ob-lendo"},
    h(Bichinho,{humor:"calmo",olha:0,tam:132}),
    h("div",{role:"alert"},h("h1",null,"Sua ficha ainda não ficou pronta"),h("p",{className:"sec"},erroDaFicha(erro))),
    h("div",{className:"pilha",style:{marginTop:26}},
      erro.message==="login"?h("button",{className:"btn btn--acao",onClick:abreConta},"Entrar com o Google"):h("button",{className:"btn btn--acao",onClick:pede},"Tentar de novo"),
      h("button",{className:"btn btn--texto",onClick:voltar},"Voltar às respostas")));
  return h("div",{ref,className:"ob-lendo"+(pronta?" pronta":"")},
    h("div",{key:pronta,className:pronta?"pulou":""},h(Bichinho,{humor:pronta?"calmo":"ouve",olha:pronta?0:lado,tam:132})),
    h("div",{className:"ob-lendo__pilha"},
      h("div",{className:pronta?"foi":"","aria-hidden":pronta},
        h("h1",{"aria-label":"Calculando o seu treino",role:"status"},"Montando seu treino com base"),
        h("div",{className:"ob-lendo__pilha ob-lendo__troca","aria-hidden":true},[n-1,n].filter(i=>i>=0).map(i=>{const[a,b]=itens[i%itens.length];return h("div",{key:i,className:i<n?"foi":"vem"},h("strong",null,a),h("p",{className:"sec"},b));}))),
      pronta&&h("div",{className:"vem"},h("h1",{role:"status"},"Sua ficha está pronta"),h("p",{className:"sec"},conta[0]+" exercícios escolhidos entre "+conta[1]+" que cabem nas suas respostas."))),
    h("div",{className:"ob-lendo__barra","aria-hidden":true},h("i",{style:{transform:"scaleX("+(pronta?1:.8*Math.min(1,(n+.5)/itens.length)+.18*(1-Math.pow(.93,passou)))+")"}})));
}

// ── A sequência ───────────────────────────────────────────────────
const _PASSOS_OB={
  abertura:{titulo:"Vamos montar o seu treino",texto:"Algumas perguntas rápidas e sai uma ficha feita para você, com o que você tem.",acao:"Começar",Tela:ObAbertura},
  pessoa:{titulo:"Qual corpo usamos como referência?",texto:"",Tela:ObPessoa,pronto:r=>!!r.sexo},
  objetivo:{titulo:"Vamos mapear seus objetivos",texto:"O que você quer? Isso define a sua ficha.",Tela:ObObjetivo,pronto:r=>!!r.objetivo&&!OBJETIVOS[r.objetivo].antigo},
  corpo:{titulo:"Qual resultado você quer atingir?",texto:"O treino se ajusta a ele.",Tela:ObCorpo,pronto:r=>!!corpoDe(r)},
  foco:{titulo:"Alguma prioridade?",texto:"Toque no corpo. Esses músculos têm prioridade na ficha.",Tela:ObFoco,acao:r=>r.prioridade.length?"Continuar":"Corpo todo por igual"},
  lugar:{titulo:"Onde você treina?",texto:"Pode marcar mais de um. Cada lugar ganha a sua ficha.",Tela:ObLugar,pronto:r=>r.locais.length>0},
  dias:{titulo:"Quais dias você quer treinar?",texto:"Toque em todos os que cabem na sua semana.",Tela:ObDias,pronto:r=>!!diasMarcados(r)&&r.dias>=MIN_DIAS},
  rotina:{titulo:"Quanto tempo você tem por treino?",Tela:ObRotina},
  cardio:{titulo:"Que cardio você prefere?",texto:"Marque o que você gosta e tem como fazer. Pode ser mais de um.",Tela:ObCardio,pronto:r=>Array.isArray(r.cardio)},
  nivel:{titulo:"Você já treina?",texto:"Para começar no ponto certo.",Tela:ObNivel,pronto:r=>!!r.nivel},
  dores:{titulo:"Alguma dor?",texto:"Os exercícios que forçam essa região ficam de fora.",Tela:ObDores},
  partida:{titulo:"Seu ponto de partida",texto:"Arraste as réguas. Tudo aqui é opcional.",Tela:ObPartida,acao:()=>nuvemLigada()?"Montar minha ficha":"Entrar e montar minha ficha"},
  final:{titulo:"Com base nos seus objetivos, este é o seu treino",texto:"",Tela:ObFinal,acao:"Começar a treinar"}
};
const _TITULO_ITENS={casa:["O que você tem em casa?","Toque em tudo que der para usar."],predio:["O que tem no condomínio?","Já marquei o mais comum. Tire o que não tiver."],parque:["O que tem por lá?","E o que você leva com você."]};
// Só o lugar: o resto das respostas vem do perfil e fica como estava
const _soLugar=r=>["lugar",...Object.keys(ITENS_DO_LUGAR).filter(l=>r.locais.includes(l)).map(l=>"itens:"+l),"final"];
const _sequencia=r=>["abertura","pessoa","objetivo",...(r.objetivo==="recompor"?["corpo"]:[]),"foco","lugar",...Object.keys(ITENS_DO_LUGAR).filter(l=>r.locais.includes(l)).map(l=>"itens:"+l),"dias","rotina",...(temCardio(r.objetivo)?["cardio"]:[]),"nivel","dores","partida","final"];
function Onboarding({refaz,pronto,fechar}){
  const salvo=useMemo(()=>leJSON(RASCUNHO_KEY,null),[]);
  const[r,setR]=useState(()=>salvo&&salvo.r?Object.assign({},_R0,salvo.r,{naoSei:Object.assign({},_R0.naoSei,salvo.r.naoSei)}):_respostas(lePerfil())),so=refaz==="lugar",seq=so?_soLugar(r):_sequencia(r),ini=so?0:1;// `ini`: a primeira pergunta de quem refaz
  const trocou=useMemo(()=>Object.keys((lePerfil()||{}).mudancas||{}).length>0,[]);
  const[passo,setPasso]=useState(()=>salvo&&seq.includes(salvo.passo)&&salvo.passo!=="final"?salvo.passo:refaz?seq[ini]:"abertura"),[dir,setDir]=useState("vai"),corpo=useRef(null);
  const i=Math.max(0,seq.indexOf(passo)),local=passo.indexOf("itens:")===0?passo.slice(6):null;
  const d=local?{titulo:_TITULO_ITENS[local][0],texto:_TITULO_ITENS[local][1],Tela:ObItens,acao:x=>(x.itens[local]||[]).length?"Continuar":"Só o peso do corpo"}:so&&passo==="lugar"?Object.assign({},_PASSOS_OB.lugar,{texto:"Tire o que não vale mais e marque o certo. As outras respostas continuam."+(trocou?" As trocas que você fez na ficha recomeçam.":"")}):_PASSOS_OB[passo],ultima=seq[i+1]==="final";
  const saida=useSaida("sai--some",240);
  useEffect(()=>{gravaJSON(RASCUNHO_KEY,{passo,r});},[passo,r]);
  useLayoutEffect(()=>{if(corpo.current)corpo.current.scrollTop=0;const t=corpo.current&&corpo.current.querySelector("h1");if(t)t.focus({preventScroll:true});},[passo]);
  // A ficha que o Claude montou. Mudar o dia na última tela não muda a ficha
  const[ficha,setFicha]=useState(null);
  const p=useMemo(()=>passo==="final"&&ficha&&Object.assign({},ficha,{semana:_perfilDe(r).semana}),[passo,ficha,r]);
  const anda=n=>{const x=seq[i+n];if(x){setDir(n>0?"vai":"vem");setPasso(x);}},muda=o=>setR(a=>Object.assign({},a,o));
  const[lendo,setLendo]=useState(null),[verde,setVerde]=useState(false);
  const segue=async()=>{
    if(ultima){
      vibra(12);
      const antes=so&&lePerfil(),x=so?guardaOutros(_perfilDe(r),antes):_perfilDe(r);
      if(so&&mesmoLugar(x,antes)&&!await confirmar({titulo:"Montar outra ficha?",texto:"O lugar e os aparelhos são os mesmos de antes. O Coach pode montar uma ficha nova com eles.",acao:"Montar outra"}))return;
      if(!nuvemLigada()){gravaJSON(RASCUNHO_KEY,{passo,r,refaz});abreConta();return;}
      saiDeCena(saida.current,"sai--some",240);setVerde(true);setLendo(x);return;
    }
    if(passo!=="final"){vibra(12);anda(1);return;}
    if(!salvaPerfil(p)){toast("O aparelho não deixou salvar. Libere espaço e tente de novo.","erro");return;}
    try{
      localStorage.setItem("activeProgram",p.locais[0]);
      if(!so){localStorage.setItem("restSeconds",String(descansoDe(p)));localStorage.setItem("currentBlock","b1");}// trocar de lugar não recomeça o plano
    }catch(e){}
    _guarda.tira(RASCUNHO_KEY);_guarda.tira("trocas");_refazendo=false;vibra([30,50,60]);pronto();
  };
  const cabem=local?podeFazer(_perfilDe(Object.assign({},r,{nivel:r.nivel||"voltando"})),local).size:0;
  const conta=local?[cabem,"exercícios liberados"]:passo==="dias"?contaDosDias(r):passo==="cardio"?contaDoCardio(r):null;
  const primeira=passo==="abertura",fluido=passo==="foco"||passo==="dores",acao=ultima?_PASSOS_OB.partida.acao():typeof d.acao==="function"?d.acao(r):d.acao||"Continuar";
  const cabeca=h("div",{className:"ob__titulo"},h("h1",{tabIndex:-1},d.titulo),d.texto&&h("p",{className:"sec"},d.texto));
  // A leitura e a ficha dividem a mesma tela: trocar tudo fazia o fundo apagar e voltar. O verde da leitura
  // se desfaz por cima do cinza da ficha, que é mais calmo para ler
  const ondas=[(lendo||verde)&&h("div",{key:"verde",className:"ob-fundo"+(lendo?"":" vai")},h(Ondas)),!lendo&&h("div",{key:"cinza",className:"ob-fundo ob-fundo--cinza"},h(Ondas,{tom:"ferro"}))];
  if(lendo)return h("main",{ref:saida,className:"ob ob--fim ob--lendo"},ondas,h(ObLendo,{key:"lendo",p:lendo,voltar:()=>{setLendo(null);setVerde(false);},aoFim:x=>{setFicha(x);setLendo(null);anda(1);setTimeout(()=>setVerde(false),1000);}}));
  return h("main",{ref:saida,className:"ob"+(primeira?" ob--abre":"")+(fluido?" ob--fluido":"")+(passo==="final"?" ob--fim":"")},
    passo==="final"&&ondas,
    !primeira&&h("div",{key:"topo",className:"ob__topo"},
      h("button",{className:"vidro","aria-label":refaz&&i<=ini?"Desistir":"Voltar",onClick:()=>refaz&&i<=ini?fechar():anda(-1)},h(Icone,{nome:refaz&&i<=ini?"fechar":"voltar"})),
      h("div",{className:"ob__fio",role:"progressbar","aria-label":"Andamento","aria-valuemin":0,"aria-valuemax":seq.length-1,"aria-valuenow":i},h("i",{style:{transform:"scaleX("+i/(seq.length-1)+")"}}))),
    h("div",{key:"meio",className:"ob__meio",ref:corpo,onScroll:e=>e.currentTarget.parentNode.classList.toggle("ob--rolou",e.currentTarget.scrollTop>6)},h("div",{key:passo,className:"ob__tela ob__tela--"+dir},
      primeira&&h(d.Tela,null),
      !fluido&&cabeca,
      !primeira&&h(d.Tela,{r,muda,local,p,cabeca:fluido?cabeca:null}))),
    h("div",{key:"pe",className:"ob__pe"},
      conta&&h("p",{className:"ob-conta"+(conta[0]?"":" ob-conta--zero"),role:"status"},h("span",{key:conta[0],className:"num"},conta[0]),h("span",{className:"sec"},conta[1])),
      h("button",{className:"btn btn--acao",disabled:d.pronto?!d.pronto(r):false,onClick:segue},acao),
      primeira&&!getConta()&&nuvemConfigurada()&&h("button",{className:"btn btn--texto",onClick:abreConta},"Já uso o app, quero entrar")));
}
