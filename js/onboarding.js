// Primeiros passos: uma pergunta por tela, quase tudo no toque. No fim sai a ficha de perfil.js.
// As respostas ficam em `r` e num rascunho no aparelho: fechar o app no meio não perde nada.
const RASCUNHO_KEY="onboarding";
const _R0={sexo:null,objetivo:null,prioridade:[],locais:[],itens:{},halterMax:{},dias:3,minutos:45,nivel:null,dores:[],peso:70,flexoes:8,barras:0,naoSei:{peso:true,flexoes:true,barras:true}};
let _refazendo=false;
function refazPerfil(){_refazendo=true;_guarda.tira(RASCUNHO_KEY);avisaLogMudou();}
const querRefazer=()=>_refazendo;
// O perfil salvo de volta em respostas, para refazer sem começar do zero
const _respostas=p=>p&&p.plano?Object.assign({},_R0,p,{plano:undefined,pendente:undefined,peso:p.peso||70,flexoes:p.flexoes==null?8:p.flexoes,barras:p.barras||0,naoSei:{peso:!p.peso,flexoes:p.flexoes==null,barras:p.barras==null}}):Object.assign({},_R0);
const _perfilDe=r=>{
  const p={sexo:r.sexo,objetivo:r.objetivo,prioridade:r.prioridade,locais:Object.keys(LOCAIS).filter(l=>r.locais.includes(l)),itens:{},halterMax:{},dias:r.dias,minutos:r.minutos,nivel:r.nivel,dores:r.dores,
    peso:r.naoSei.peso?null:r.peso,flexoes:r.naoSei.flexoes?null:r.flexoes,barras:r.naoSei.barras?null:r.barras};
  p.locais.forEach(l=>{if(l==="academia")return;p.itens[l]=r.itens[l]||[];if(p.itens[l].includes("halter"))p.halterMax[l]=r.halterMax[l]||10;});
  return p;
};

// ── Peças ─────────────────────────────────────────────────────────
// Um equipamento em 3D. Parado é uma imagem; escolhido, dá uma volta e para
function Peca3D({nome,on}){
  const ref=useRef(null),antes=useRef(on);
  useEffect(()=>{
    const c=ref.current,m=Motor3D.PECAS[nome],escala=Math.min(2,window.devicePixelRatio||1);let q=0,t0=0;
    const pinta=g=>_pinta(c,m,0,m.camera[0]+g,escala,1,false,0),volta=on&&!antes.current&&!_calmo();antes.current=on;
    const passo=t=>{if(!t0)t0=t;const k=Math.min(1,(t-t0)/900),e=1-Math.pow(1-k,3);pinta(e*2*Math.PI);if(k<1)q=requestAnimationFrame(passo);};
    const tira=volta?(q=requestAnimationFrame(passo),()=>{}):_naVez(()=>pinta(0));
    return()=>{tira();cancelAnimationFrame(q);};
  },[nome,on]);
  return h("canvas",{ref,className:"boneco","aria-hidden":true});
}
const Marca=({on})=>h("span",{className:"ob-marca"+(on?" on":""),"aria-hidden":true},h(Icone,{nome:"certo",t:16}));
// Barra de arrastar com um número grande. É um campo de faixa comum: funciona com teclado e leitor de tela
function Deslizador({rotulo,valor,min,max,passo,mudar,texto}){
  return h("input",{type:"range",className:"ob-fio",min,max,step:passo||1,value:valor,"aria-label":rotulo,"aria-valuetext":texto,style:{"--p":(valor-min)/(max-min)},
    onChange:e=>{const v=Number(e.target.value);if(v!==valor){vibra(8);mudar(v);}}});
}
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
function Medida({rotulo,ajuda,unidade,valor,sem,min,max,mudar,setSem}){
  const pega=useRef(null);
  return h("div",{className:"card ob-medida"+(sem?" sem":"")},
    h("div",{className:"entre"},h("div",null,h("h3",null,rotulo),h("p",{className:"peq sec"},ajuda)),
      h("div",{className:"num"},sem?"?":valor,!sem&&h("small",null,unidade))),
    h(Regua,{pega,rotulo,unidade,valor,passo:1,min,max,mudar:v=>{mudar(v);}}),
    h("button",{className:"ob-naosei","aria-pressed":sem,onClick:()=>setSem(!sem)},h(Marca,{on:sem}),"Não sei"));
}
// Onde fica cada parte no personagem de pé: serve para o toque e para os pinos. [grupo, ponto, para onde a pele aponta]
const _PARTES=[["Peito",[-.1,1.33,.1],[0,0,1]],["Peito",[.1,1.33,.1],[0,0,1]],["Abdômen",[0,1.13,.1],[0,0,1]],["Costas",[-.1,1.26,-.1],[0,0,-1]],["Costas",[.1,1.26,-.1],[0,0,-1]],["Glúteos",[-.09,.92,-.12],[0,0,-1]],["Glúteos",[.09,.92,-.12],[0,0,-1]],
  ["Ombro",[-.2,1.42,0]],["Ombro",[.2,1.42,0]],["Braços",[-.27,1.2,0]],["Braços",[.27,1.2,0]],["Braços",[-.32,1,.03]],["Braços",[.32,1,.03]],["Pernas",[-.12,.66,0]],["Pernas",[.12,.66,0]],["Pernas",[-.14,.3,0]],["Pernas",[.14,.3,0]]];
const _LUZ_FOCO={Peito:["peito","peitoSuperior"],Costas:["dorsal"],Ombro:["ombroFrente","ombroLateral","ombroTras"],"Braços":["biceps","triceps"],"Abdômen":["abdomen"],"Glúteos":["gluteo"],Pernas:["quadriceps","posterior","panturrilha"]};
Object.assign(VISTAS,{ObFrente:[{x:0,giro:.32,y:.9,D:3.5}],ObCostas:[{x:0,giro:2.85,y:.9,D:3.5}],ObAbre:[{x:.16,giro:.45,y:.98,D:3.1},{x:.16,giro:2.75,y:.98,D:3.1}],ObDor:[{x:.1,giro:2.7,y:.9,D:3.5}]});
const _luzDe=l=>{const o={};l.forEach(g=>_LUZ_FOCO[g].forEach(m=>{o[m]=1;}));return o;};

// Um jeito de espalhar os treinos em sete dias, só para mostrar
const _SETE={2:[1,0,0,1,0,0,0],3:[1,0,1,0,1,0,0],4:[1,1,0,1,1,0,0],5:[1,1,0,1,1,1,0],6:[1,1,1,1,1,1,0]};

// ── As telas ──────────────────────────────────────────────────────
function ObAbertura(){
  const[i,setI]=useState(0),ordem=["Peito","Ombro","Costas","Braços","Abdômen","Pernas"];
  useEffect(()=>{if(_calmo())return;const t=setInterval(()=>setI(x=>x+1),2300);return()=>clearInterval(t);},[]);
  const g=ordem[i%ordem.length],luz=useMemo(()=>_luzDe([g]),[g]);
  return h("div",{className:"ob-abre"},h(Corpo,{grupo:"ObAbre",luz,rotulo:"os músculos"}));
}
const _CENAS={massa:116,forca:85,definir:112,voltar:93,casa:91,predio:1,academia:79,parque:25};
const _cena=k=>EX.find(x=>x.id===_CENAS[k]);
function ObPessoa({r,muda}){
  return h("div",{className:"ob-dupla",role:"radiogroup","aria-label":"Homem ou mulher"},[["homem","Homem"],["mulher","Mulher"]].map(([k,nome])=>{const on=r.sexo===k;
    return h("button",{key:k,role:"radio","aria-checked":on,className:"ob-op"+(on?" on":""),onClick:()=>{vibra(10);muda({sexo:k});}},
      h("div",{className:"ob-op__cena"},h("img",{src:"videos/"+k+".jpg",alt:""})),h(Marca,{on}),
      h("div",{className:"ob-op__pe"},h("h3",null,nome)));}));
}
function ObObjetivo({r,muda}){
  return h("div",{className:"ob-quatro",role:"radiogroup","aria-label":"Objetivo"},Object.keys(OBJETIVOS).map(k=>{const on=r.objetivo===k;
    return h("button",{key:k,role:"radio","aria-checked":on,className:"ob-op"+(on?" on":""),onClick:()=>{vibra(10);muda({objetivo:k});}},
      h("div",{className:"ob-op__cena"},h(Cena,{ex:_cena(k),vivo:on})),h(Marca,{on}),
      h("div",{className:"ob-op__pe"},h("h3",null,OBJETIVOS[k].nome),h("p",{className:"peq sec"},OBJETIVOS[k].texto)));}));
}
function ObFoco({r,muda}){
  const[lado,setLado]=useState("ObFrente"),[cheio,setCheio]=useState(0),luz=useMemo(()=>_luzDe(r.prioridade),[r.prioridade.join()]);
  const toca=g=>{
    const tem=r.prioridade.includes(g);if(!tem&&r.prioridade.length>1){setCheio(x=>x+1);vibra([20,40,20]);return;}
    vibra(12);muda({prioridade:tem?r.prioridade.filter(x=>x!==g):r.prioridade.concat(g)});
    if(!tem){if(["Costas","Glúteos"].includes(g))setLado("ObCostas");if(["Peito","Abdômen"].includes(g))setLado("ObFrente");}
  };
  return h(Fragment,null,
    h("div",{className:"ob-corpo"},h(Corpo,{grupo:lado,luz,rotulo:r.prioridade.join(" e ")||"nenhum músculo",toca:(px,py,proj)=>{
      let m=null,d0=.13;_PARTES.forEach(([g,p,n])=>{const q=proj(p,n);if(!q)return;const d=Math.hypot(q[0]-px,q[1]-py);if(d<d0){d0=d;m=g;}});if(m)toca(m);}}),
      h("button",{className:"vidro vidro--texto ob-vira",onClick:()=>setLado(lado==="ObFrente"?"ObCostas":"ObFrente")},lado==="ObFrente"?"Ver costas":"Ver frente")),
    h("div",{className:"ob-fichas",role:"group","aria-label":"Músculos"},GRUPOS_FOCO.map(g=>h("button",{key:g,"aria-pressed":r.prioridade.includes(g),onClick:()=>toca(g)},g))),
    h("p",{key:cheio,className:"peq "+(cheio?"ob-cheio":"ter"),role:"status"},cheio&&r.prioridade.length>1?"São dois no máximo. Tire um para trocar.":"Escolha até dois. Sem escolha, o corpo todo por igual."));
}
function ObLugar({r,muda}){
  const t={casa:"Com o que você tiver por aí",predio:"A salinha do condomínio",academia:"Todas as máquinas e pesos",parque:"Barra, praça, praia"};
  const toca=k=>{
    vibra(10);const tem=r.locais.includes(k),itens=Object.assign({},r.itens);if(!tem&&!itens[k]&&JA_MARCADOS[k])itens[k]=JA_MARCADOS[k].slice();
    muda({locais:tem?r.locais.filter(x=>x!==k):r.locais.concat(k),itens});
  };
  return h("div",{className:"pilha ob-lugares",role:"group","aria-label":"Lugares"},Object.keys(LOCAIS).map(k=>{const on=r.locais.includes(k);
    return h("button",{key:k,"aria-pressed":on,className:"ob-lugar"+(on?" on":""),onClick:()=>toca(k)},
      h("div",{className:"ob-lugar__cena"},h(Cena,{ex:_cena(k),vivo:on})),
      h("div",{className:"ob-lugar__texto"},h("h3",null,LOCAIS[k].nome),h("p",{className:"peq sec"},t[k])),h(Marca,{on}));}));
}
function ObItens({r,muda,local}){
  const l=r.itens[local]||[],max=r.halterMax[local]||10,pega=useRef(null);
  const toca=i=>{vibra(10);muda({itens:Object.assign({},r.itens,{[local]:l.includes(i)?l.filter(x=>x!==i):l.concat(i)})});};
  return h("div",{className:"ob-itens",role:"group","aria-label":"Equipamentos"},ITENS_DO_LUGAR[local].map(i=>{const on=l.includes(i);
      return h(Fragment,{key:i},h("button",{"aria-pressed":on,className:"ob-item"+(on?" on":""),onClick:()=>toca(i)},
          h("div",{className:"ob-item__cena"},h(Peca3D,{nome:i,on})),h(Marca,{on}),h("h3",null,ITENS[i])),
        i==="halter"&&on&&h("div",{className:"card ob-medida ob-peso"},h("div",{className:"entre"},h("div",null,h("h3",null,"O halter mais pesado"),h("p",{className:"peq sec"},"O app nunca pede mais que isso.")),h("div",{className:"num"},max,h("small",null,"kg"))),
          h(Regua,{pega,rotulo:"Halter mais pesado",unidade:"kg",valor:max,passo:1,min:1,max:50,mudar:v=>muda({halterMax:Object.assign({},r.halterMax,{[local]:v})})})));}));
}
function ObRotina({r,muda}){
  const semana=_SETE[r.dias],p=_perfilDe(Object.assign({},r,{nivel:r.nivel||"voltando"})),n=useMemo(()=>{const l=montaFicha(treinosDe(p.dias)[0],p,p.locais[0],{});return l.length;},[r.dias,r.minutos]);
  return h(Fragment,null,
    h("div",{className:"card ob-dias"},
      h("div",{className:"entre"},h("h3",null,"Dias por semana"),h("div",{className:"num"},r.dias)),
      h("div",{className:"ob-semana","aria-hidden":true},semana.map((m,i)=>h("i",{key:i,className:m?"on":""},m?h(Icone,{nome:"treino",t:18}):null))),
      h(Deslizador,{rotulo:"Dias por semana",valor:r.dias,min:2,max:6,mudar:v=>muda({dias:v}),texto:r.dias+" dias por semana"}),
      h("div",{className:"entre peq ter","aria-hidden":true},[2,3,4,5,6].map(x=>h("span",{key:x},x)))),
    h("div",{className:"card ob-tempo"},h(Mostrador,{valor:r.minutos,min:20,max:90,passo:5,mudar:v=>muda({minutos:v})}),
      h("p",{className:"sec",role:"status"},r.dias+" treinos por semana, com cerca de "+n+" exercícios cada.")));
}
function ObNivel({r,muda}){
  return h("div",{className:"pilha ob-lugares",role:"radiogroup","aria-label":"Experiência"},Object.keys(NIVEIS).map((k,i)=>{const on=r.nivel===k;
    return h("button",{key:k,role:"radio","aria-checked":on,className:"ob-lugar"+(on?" on":""),onClick:()=>{vibra(10);muda({nivel:k});}},
      h("div",{className:"ob-lugar__cena"},h(Peca3D,{nome:"nivel"+(i+1),on})),
      h("div",{className:"ob-lugar__texto"},h("h3",null,NIVEIS[k].nome),h("p",{className:"peq sec"},NIVEIS[k].texto)),h(Marca,{on}));}));
}
const _PINOS={ombro:[.2,1.42,-.04],lombar:[0,1.06,-.12],joelho:[.13,.49,-.03]},_SEM_LUZ={};
function ObDores({r,muda}){
  const pinos=useRef({}),toca=k=>{vibra(10);muda({dores:r.dores.includes(k)?r.dores.filter(x=>x!==k):r.dores.concat(k)});};
  const pintou=useCallback(proj=>{for(const k in _PINOS){const b=pinos.current[k],q=proj(_PINOS[k]);if(b&&q){b.style.left=q[0]*100+"%";b.style.top=q[1]*100+"%";b.style.opacity=1;}}},[]);
  return h(Fragment,null,
    h("div",{className:"ob-corpo ob-corpo--dor"},h(Corpo,{grupo:"ObDor",luz:_SEM_LUZ,rotulo:"as costas do corpo",pintou}),
      Object.keys(_PINOS).map(k=>h("button",{key:k,ref:e=>{pinos.current[k]=e;},className:"ob-pino"+(r.dores.includes(k)?" on":""),"aria-pressed":r.dores.includes(k),onClick:()=>toca(k)},h("i",{"aria-hidden":true}),h("span",null,DORES[k])))),
    h("button",{className:"ob-linha"+(r.dores.length?"":" on"),"aria-pressed":!r.dores.length,onClick:()=>{vibra(10);muda({dores:[]});}},h("h3",null,"Nenhuma dor"),h(Marca,{on:!r.dores.length})),
    h("p",{className:"peq ter"},"Dor forte, recente ou que não passa: fale com um médico antes de treinar."));
}
function ObPartida({r,muda}){
  const um=(k,o)=>h(Medida,Object.assign({key:k,valor:r[k],sem:r.naoSei[k],mudar:v=>muda({[k]:v,naoSei:Object.assign({},r.naoSei,{[k]:false})}),setSem:v=>muda({naoSei:Object.assign({},r.naoSei,{[k]:v})})},o));
  return h("div",{className:"pilha"},
    um("peso",{rotulo:"Seu peso",ajuda:"Para sugerir a primeira carga",unidade:"kg",min:35,max:160}),
    um("flexoes",{rotulo:"Flexões seguidas",ajuda:"Sem apoiar os joelhos",unidade:"",min:0,max:60}),
    um("barras",{rotulo:"Barras seguidas",ajuda:"Queixo acima da barra",unidade:"",min:0,max:30}),
    h("p",{className:"peq ter"},"Arraste a régua. As respostas ficam só no seu app e na sua conta."));
}
function ObFinal({p}){
  const[local,setLocal]=useState(p.locais[0]),mods=treinosDe(p.dias),compra=valeComprar(p),motivos=motivosDoPlano(p);
  return h(Fragment,null,
    p.locais.length>1&&h("div",{style:{marginBottom:14}},h(Segmentado,{rotulo:"Lugar",opcoes:p.locais.map(l=>[l,LOCAIS[l].curto]),valor:local,mudar:setLocal})),
    h("div",{className:"ob-semana ob-semana--fim","aria-hidden":true},_SETE[p.dias].map((m,i)=>h("i",{key:i,className:m?"on":"",style:{animationDelay:i*70+"ms"}},m?h(Icone,{nome:"treino",t:18}):null))),
    h("ol",{className:"ob-treinos",key:local,tabIndex:0,"aria-label":"Seus treinos"},p.plano[local].map((ids,i)=>h("li",{key:i,className:"card",style:{animationDelay:260+i*110+"ms"}},
      h("div",{className:"ob-treinos__cena"},h(Cena,{ex:EX.find(x=>x.id===ids[0]),vivo:i===0})),
      h("h3",null,MODELOS[mods[i]].nome),h("ul",{className:"peq sec"},ids.map(id=>h("li",{key:id},nomeCurto(nomeDe(id)))))))),
    h("section",{className:"bloco"},h("h2",null,"Por que ficou assim"),
      h("div",{className:"ob-porque"},
        motivos.prioridade&&h("div",{className:"card ob-porque__foco"},
          h("p",{className:"peq sec"},"Prioridade"),h("h3",null,motivos.prioridade.nome),
          h("div",{className:"ob-porque__series"},motivos.prioridade.series.map(x=>h("div",{key:x.grupo},h("span",{className:"num"},x.n),h("p",{className:"peq sec"},"séries de "+x.grupo.toLowerCase()+" por semana"))))),
        motivos.blocos.map(b=>h("div",{key:b.rotulo,className:"card"},h("p",{className:"peq sec"},b.rotulo),h("div",{className:"num"},b.valor),h("p",{className:"peq sec"},b.texto))),
        motivos.dor&&h("div",{className:"card ob-porque__dor"},h("span",{className:"ob-icone"},h(Icone,{nome:"certo",t:20})),
          h("div",null,h("h3",null,motivos.dor),h("p",{className:"peq sec"},"Os exercícios que mais forçam essa região ficaram de fora."))))),
    compra&&h("section",{className:"card ob-compra"},h("div",{className:"ob-compra__cena"},h(Peca3D,{nome:compra.item,on:false})),
      h("div",null,h("h3",null,"Um elástico muda muito"),h("p",{className:"peq sec"},"Com ele entram mais "+compra.quantos+" exercícios. Quando tiver um, refaça as perguntas no Perfil."))),
    h("section",{className:"card ob-compra"},h("div",{className:"ob-compra__cena ob-compra__cena--medalha"},h(Medalha,{m:{fam:"estrada",nivel:4,alvo:1,num:"1"},tam:84})),
      h("div",null,h("h3",null,"Sua primeira medalha"),h("p",{className:"peq sec"},"Sai no fim do primeiro treino."))));
}

// ── A sequência ───────────────────────────────────────────────────
const _PASSOS_OB={
  abertura:{titulo:"Vamos montar o seu treino",texto:"Algumas perguntas rápidas e sai uma ficha feita para você, com o que você tem.",acao:"Começar",Tela:ObAbertura},
  pessoa:{titulo:"Homem ou mulher?",texto:"Muda quem mostra os exercícios. Dá para trocar depois, no Perfil.",Tela:ObPessoa,pronto:r=>!!r.sexo},
  objetivo:{titulo:"O que você quer?",texto:"Muda as cargas e o descanso.",Tela:ObObjetivo,pronto:r=>!!r.objetivo},
  foco:{titulo:"Alguma prioridade?",texto:"Toque no corpo. Esses músculos têm prioridade na ficha.",Tela:ObFoco,acao:r=>r.prioridade.length?"Continuar":"Corpo todo por igual"},
  lugar:{titulo:"Onde você treina?",texto:"Pode marcar mais de um. Cada lugar ganha a sua ficha.",Tela:ObLugar,pronto:r=>r.locais.length>0},
  rotina:{titulo:"Quanto tempo você tem?",texto:"Melhor pouco e sempre do que muito e parar.",Tela:ObRotina},
  nivel:{titulo:"Você já treina?",texto:"Para começar no ponto certo.",Tela:ObNivel,pronto:r=>!!r.nivel},
  dores:{titulo:"Alguma dor?",texto:"Os exercícios que forçam essa região ficam de fora.",Tela:ObDores},
  partida:{titulo:"Seu ponto de partida",texto:"Tudo aqui é opcional.",Tela:ObPartida,acao:"Montar minha ficha"},
  final:{titulo:"Sua ficha está pronta",texto:"",Tela:ObFinal,acao:"Começar a treinar"}
};
const _TITULO_ITENS={casa:["O que você tem em casa?","Toque em tudo que der para usar."],predio:["O que tem no prédio?","Já marquei o mais comum. Tire o que não tiver."],parque:["O que tem por lá?","E o que você leva com você."]};
const _sequencia=r=>["abertura",...(escolhePessoa()?["pessoa"]:[]),"objetivo","foco","lugar",...Object.keys(ITENS_DO_LUGAR).filter(l=>r.locais.includes(l)).map(l=>"itens:"+l),"rotina","nivel","dores","partida","final"];
function Onboarding({refaz,pronto,fechar}){
  const salvo=useMemo(()=>leJSON(RASCUNHO_KEY,null),[]);
  const[r,setR]=useState(()=>salvo&&salvo.r?Object.assign({},_R0,salvo.r):_respostas(lePerfil())),seq=_sequencia(r);
  const[passo,setPasso]=useState(()=>salvo&&seq.includes(salvo.passo)&&salvo.passo!=="final"?salvo.passo:refaz?seq[1]:"abertura"),[dir,setDir]=useState("vai"),corpo=useRef(null);
  const i=Math.max(0,seq.indexOf(passo)),local=passo.indexOf("itens:")===0?passo.slice(6):null;
  const d=local?{titulo:_TITULO_ITENS[local][0],texto:_TITULO_ITENS[local][1],Tela:ObItens,acao:x=>(x.itens[local]||[]).length?"Continuar":"Só o peso do corpo"}:_PASSOS_OB[passo];
  useEffect(()=>{gravaJSON(RASCUNHO_KEY,{passo,r});},[passo,r]);
  useLayoutEffect(()=>{if(corpo.current)corpo.current.scrollTop=0;const t=corpo.current&&corpo.current.querySelector("h1");if(t)t.focus({preventScroll:true});},[passo]);
  const p=useMemo(()=>{if(passo!=="final")return null;const x=_perfilDe(r);x.plano=montaPlano(x);return x;},[passo,r]);
  const anda=n=>{const x=seq[i+n];if(x){setDir(n>0?"vai":"vem");setPasso(x);}},muda=o=>setR(a=>Object.assign({},a,o));
  const segue=()=>{
    if(passo!=="final"){vibra(12);anda(1);return;}
    if(!salvaPerfil(p)){toast("O aparelho não deixou salvar. Libere espaço e tente de novo.","erro");return;}
    try{localStorage.setItem("restSeconds",String(OBJETIVOS[p.objetivo].descanso));localStorage.setItem("activeProgram",p.locais[0]);localStorage.setItem("currentBlock","b1");}catch(e){}
    _guarda.tira(RASCUNHO_KEY);_guarda.tira("trocas");_refazendo=false;vibra([30,50,60]);pronto();
  };
  const cabem=local?podeFazer(_perfilDe(Object.assign({},r,{nivel:r.nivel||"voltando"})),local).size:0;
  const primeira=passo==="abertura",acao=typeof d.acao==="function"?d.acao(r):d.acao||"Continuar";
  return h("main",{className:"ob"+(primeira?" ob--abre":"")+(passo==="final"?" ob--fim":"")},
    passo==="final"&&h(Ondas,null),
    h("div",{className:"ob__topo"},
      primeira?h("p",{className:"entrada__marca",style:{position:"static"}},"Guia Treino"):h(Fragment,null,
        h("button",{className:"vidro","aria-label":refaz&&i<=1?"Desistir":"Voltar",onClick:()=>refaz&&i<=1?fechar():anda(-1)},h(Icone,{nome:refaz&&i<=1?"fechar":"voltar"})),
        h("div",{className:"ob__fio",role:"progressbar","aria-label":"Andamento","aria-valuemin":0,"aria-valuemax":seq.length-1,"aria-valuenow":i},h("i",{style:{transform:"scaleX("+i/(seq.length-1)+")"}})))),
    h("div",{className:"ob__meio",ref:corpo},h("div",{key:passo,className:"ob__tela ob__tela--"+dir},
      primeira&&h(d.Tela,null),
      h("div",{className:"ob__titulo"},h("h1",{tabIndex:-1},d.titulo),d.texto&&h("p",{className:"sec"},d.texto)),
      !primeira&&h(d.Tela,{r,muda,local,p}))),
    h("div",{className:"ob__pe"},
      local&&h("p",{className:"ob-conta",role:"status"},h("span",{key:cabem,className:"num"},cabem),h("span",{className:"sec"},"exercícios liberados")),
      h("button",{className:"btn btn--acao",disabled:d.pronto?!d.pronto(r):false,onClick:segue},acao),
      primeira&&!getConta()&&nuvemConfigurada()&&h("button",{className:"btn btn--texto",onClick:abreConta},"Já uso o app, quero entrar")));
}
