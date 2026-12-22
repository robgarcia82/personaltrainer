// Treino: a ficha da sessão, o exercício, o fluxo da série e o resumo.
const DESCANSOS=[45,60,90,120,180];
let _entrySeq=0;// desempata ids de séries salvas no mesmo milissegundo

const nomeDe=id=>(EX.find(x=>x.id===id)||{n:"outro exercício"}).n;

// ── Ficha ─────────────────────────────────────────────────────────
function Ficha({sessao,log,agora,bloco,setBloco,encerrar}){
  const p=progressoSessao(sessao,bloco,log,agora),n=nomeSessao(sessao);
  const[editando,setEditando]=useState(null);
  useTelaAcesa(p.comecou&&!p.completo);
  const finaliza=async()=>{
    if(!p.completo&&!await confirmar({titulo:"Encerrar o treino?",texto:"Faltam "+plural(p.total-p.feitas,"série","séries")+". O que você já fez continua salvo.",acao:"Encerrar treino"}))return;
    encerrar(sessao);ir(["treino",sessao,"resumo"],true);
  };
  return h("main",{className:"tela tela--sem-nav"},
    h(Topo,{pai:["treino"],titulo:n.detalhe}),
    h("h1",{style:{marginBottom:16}},n.titulo),
    h(Segmentado,{rotulo:"Bloco do plano",opcoes:BLOCOS.map(b=>[b,BLOCO_CURTO[b]]),valor:bloco,mudar:setBloco}),
    h("p",{className:"peq sec",style:{margin:"10px 0 20px"}},BLOCO_BENEFITS[bloco]),
    h("div",{className:"entre",style:{marginBottom:8}},h("h2",null,"Ficha"),
      h("span",{className:"sec"},p.comecou?p.feitas+" de "+p.total+" séries":p.total+" séries")),
    h("div",{className:"progresso",style:{marginBottom:14}},h("i",{style:{width:(p.total?p.feitas/p.total*100:0)+"%"}})),
    h("ol",{className:"ficha"},p.linhas.map(l=>{
      const pr=fmtPrescricao(l.ex,bloco);
      return h("li",{key:l.ex.id,className:"ficha__item"},
        h("button",{className:"ficha__abre",onClick:()=>ir(["treino",sessao,String(l.ex.id)])},
          h("div",{className:"ficha__foto"},h(Boneco,{ex:l.ex})),
          h("div",{className:"cresce"},h("h3",null,l.ex.n),h("p",{className:"peq sec",style:{marginTop:3}},pr.series+(pr.pse?", "+pr.pse:"")),l.ex.trocaDe&&h("p",{className:"peq ter",style:{marginTop:2}},"No lugar de "+nomeDe(l.ex.trocaDe))),
          h("span",{className:"ter"},h(Icone,{nome:l.completo?"certo":"avancar",t:20}))),
        h(Slots,{feitas:l.feitas,anteriores:seriesAnteriores(l.ex,log,agora),planejadas:l.planejadas,editar:setEditando}));
    })),
    h("p",{className:"peq ter",style:{marginTop:14}},p.comecou?"Toque numa série feita para corrigir.":"Os números tracejados são da última vez que você fez cada exercício."),
    h("div",{className:"rodape"},h("div",null,
      p.completo
        ?h("button",{className:"btn btn--acao",onClick:finaliza},"Ver resumo do treino")
        :h("button",{className:"btn btn--acao",onClick:()=>ir(["treino",sessao,String(p.proximo.id)])},(p.comecou?"Continuar: ":"Começar: ")+nomeCurto(p.proximo.n)),
      p.comecou&&!p.completo&&h("button",{className:"btn btn--texto",onClick:finaliza},"Encerrar treino"))),
    editando&&h(EditorSerie,{serie:editando,fechar:()=>setEditando(null)}));
}

// ── Exercício ─────────────────────────────────────────────────────
function Exercicio({sessao,ex,log,agora,bloco,descanso,setDescanso,encerrar}){
  const[etapa,setEtapa]=useState(null),[dur,setDur]=useState(0),[editando,setEditando]=useState(null),[novaId,setNovaId]=useState(null);
  const relogio=Math.max(agora,Date.now());
  const p=progressoSessao(sessao,bloco,log,relogio),i=p.linhas.findIndex(l=>l.ex.id===ex.id),linha=p.linhas[i];
  const ultima=ultimaSerie(ex,log),antes=seriesAnteriores(ex,log,relogio),sug=getSugestao(ex,referencia(ex,log,relogio),bloco,relogio),pr=fmtPrescricao(ex,bloco);
  const hist=useMemo(()=>historicoMovimento(trackId(ex),log),[ex.id,log]);
  const n=linha.feitas.length+1;
  useTelaAcesa(true);
  useEffect(()=>{_travaRota=etapa;return()=>{_travaRota=null;};},[etapa]);
  const vai=id=>ir(["treino",sessao,String(id)],true);
  // Depois deste: o próximo aberto da ficha, dando a volta (cobre exercício pulado)
  const depois=p.linhas.slice(i+1).concat(p.linhas.slice(0,i)).find(l=>!l.completo);
  const resumo=()=>{encerrar(sessao);ir(["treino",sessao,"resumo"],true);};
  const comeca=()=>{preparaAudio();setEtapa("contagem");};
  const salva=v=>{
    const id=Date.now()+"-"+(++_entrySeq);
    const ok=addSet({id,ts:Date.now(),date:new Date().toLocaleDateString("pt-BR"),session:sessao,exerciseId:trackId(ex),exerciseName:ex.n,
      duration:dur,reps:v.reps,pse:v.pse,carga:v.carga,block:bloco,setNumber:n,restSeconds:descanso,...(ex.trocaDe?{trocaDe:ex.trocaDe}:{})});
    if(!ok){toast("A série não foi salva: o aparelho está sem espaço. Libere espaço e toque em Salvar de novo.","erro");return;}
    setNovaId(id);
    const fechouFicha=p.feitas+1>=p.total&&(!depois)&&n>=linha.planejadas;
    if(fechouFicha){setEtapa(null);_travaRota=null;resumo();}
    else setEtapa("descanso");
  };
  const seguir=()=>{
    setEtapa(null);_travaRota=null;
    if(!linha.completo)comeca();else if(depois)vai(depois.ex.id);
  };
  const alvoReps=sug.rMin?faixa(sug.rMin,sug.rMax)+" reps":"máximo de reps";
  return h(Fragment,null,
    h("main",{className:"tela tela--sem-nav",key:ex.id},
      h("div",{className:"topo"},
        h("button",{className:"btn-ic","aria-label":"Voltar para a ficha",onClick:()=>voltar(["treino",sessao])},h(Icone,{nome:"voltar"})),
        h("div",{className:"cresce"},(i+1)+" de "+p.linhas.length),
        h("button",{className:"btn-ic","aria-label":"Exercício anterior",disabled:i===0,onClick:()=>vai(p.linhas[i-1].ex.id)},h(Icone,{nome:"voltar",t:18})),
        h("button",{className:"btn-ic","aria-label":"Próximo exercício",disabled:i===p.linhas.length-1,onClick:()=>vai(p.linhas[i+1].ex.id)},h(Icone,{nome:"avancar",t:18}))),
      h("div",{className:"ex"},h("div",{className:"ex__lado"},
      h("div",{className:"foto-ex"},h(Boneco,{ex,vivo:true,controles:true,parado:!!etapa})),
      h("h1",null,ex.n),
      h("p",{className:"sec",style:{margin:"6px 0 18px"}},ex.m.replace(/ — /g,", ")+". "+(EQUIPAMENTO[ex.eq]||""))),
      h("div",null,h(Slots,{feitas:linha.feitas,anteriores:antes,planejadas:linha.planejadas,grande:true,editar:setEditando,novaId}),
      h("section",{className:"card",style:{marginTop:12}},
        h("p",{className:"peq sec",style:{marginBottom:8}},linha.completo?"Séries do plano feitas. Se quiser uma a mais":"Tente na série "+n),
        h("div",{className:"alvo"},sug.carga>0&&h("div",{className:"num"},fmtKg(sug.carga)),h("span",null,(sug.carga>0?"× ":"")+alvoReps+((parseBloco(ex[bloco])||{}).cada||"")),pr.pse&&h("span",{className:"sec"},pr.pse)),
        h("p",{className:"sec",style:{marginTop:10}},sug.motivo)),
      antes.length>0&&h("button",{className:"card entre",style:{marginTop:12,width:"100%"},onClick:()=>ir(["coach","movimento",String(trackId(ex))])},
        h("div",{className:"cresce"},h("p",{className:"peq sec"},"Última vez, "+haQuanto(antes[0].ts,relogio)),
          h("p",{style:{marginTop:4,fontWeight:500}},textoSeries(antes)),
          hist.recorde&&h("p",{className:"peq sec",style:{marginTop:4}},"Recorde: "+fmtMarca(hist.recorde.valor,hist.comCarga))),
        h(Faisca,{valores:hist.pontos.map(x=>x.valor),larg:72,alt:32}),h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18}))),
      h("section",{style:{marginTop:20}},h("h2",{style:{marginBottom:10}},"Descanso entre séries"),
        h("div",{className:"fichas-op",role:"group","aria-label":"Descanso entre séries"},DESCANSOS.map(s=>h("button",{key:s,"aria-pressed":descanso===s,onClick:()=>setDescanso(s)},s<60?s+" s":fmtRelogio(s))))),
      h("section",{className:"pilha",style:{marginTop:24,gap:8}},
        h("div",{className:"nota"},h("h3",{style:{marginBottom:6}},"Dica"),h("p",{className:"sec"},ex.t)),
        h(Dobra,{titulo:"Como executar",aberta:!ultima},h("ol",{className:"passos"},ex.st.map((s,k)=>h("li",{key:k},h("span",null,s))))),
        ex.e&&h(Dobra,{titulo:"Erros comuns"},h("p",{className:"sec"},ex.e)),
        !linha.feitas.length&&(ex.trocaDe
          ?h("button",{className:"btn",onClick:()=>{if(trocaExercicio(sessao,ex.id,ex.trocaDe,log,relogio))vai(ex.trocaDe);}},"Voltar para "+nomeDe(ex.trocaDe))
          :h("button",{className:"btn",onClick:()=>ir(["coach","conversa",String(ex.id)])},"Trocar este exercício"))))),
      !etapa&&h("div",{className:"rodape"},h("div",null,
        linha.completo
          ?h(Fragment,null,
              h("button",{className:"btn btn--acao",onClick:depois?()=>vai(depois.ex.id):resumo},depois?"Próximo: "+nomeCurto(depois.ex.n):"Ver resumo do treino"),
              h("button",{className:"btn btn--texto",onClick:comeca},"Fazer série extra"))
          :h(Fragment,null,
              h("button",{className:"btn btn--acao",onClick:comeca},"Começar série "+n),
              h("button",{className:"btn btn--texto",onClick:()=>{preparaAudio();setDur(0);setEtapa("registro");}},"Anotar sem cronômetro"))))),
    etapa&&h("div",{className:"fluxo",role:"dialog","aria-modal":true,"aria-label":ex.n},
      etapa==="contagem"&&h(Contagem,{ex,sug,alvoReps,pronto:()=>setEtapa("serie"),cancela:()=>setEtapa(null)}),
      etapa==="serie"&&h(EmSerie,{ex,n,planejadas:linha.planejadas,sug,alvoReps,terminou:s=>{setDur(s);setEtapa("registro");}}),
      etapa==="registro"&&h(Registro,{ex,n,dur,sug,ultima,salva,descarta:()=>setEtapa(null)}),
      etapa==="descanso"&&h(Descanso,{segundos:descanso,linha,depois,sug,alvoReps,seguir,fechar:()=>setEtapa(null)})),
    editando&&h(EditorSerie,{serie:editando,fechar:()=>setEditando(null)}));
}

// ── Etapas da série ───────────────────────────────────────────────
function Contagem({ex,sug,alvoReps,pronto,cancela}){
  const[c,setC]=useState(3);
  useEffect(()=>{const id=setTimeout(()=>{vibra(60);if(c===1)pronto();else setC(c-1);},1000);return()=>clearTimeout(id);},[c]);
  return h("div",{className:"fluxo__in entra"},
    h("div",{className:"fluxo__centro"},
      h("p",{className:"sec"},"Prepare-se"),
      h("div",{className:"num gigante",role:"timer"},c),
      h("h2",null,ex.n),h("p",{className:"sec"},(sug.carga>0?fmtKg(sug.carga)+" × ":"")+alvoReps)),
    h("button",{className:"btn",onClick:pronto},"Começar já"),
    h("button",{className:"btn btn--texto",onClick:cancela},"Cancelar"));
}
function EmSerie({ex,n,planejadas,sug,alvoReps,terminou}){
  const ini=useRef(Date.now()),[s,setS]=useState(0);
  // Conta pelo relógio, não por ticks: bloquear a tela não atrasa o tempo
  useEffect(()=>{const id=setInterval(()=>setS((Date.now()-ini.current)/1000),250);return()=>clearInterval(id);},[]);
  return h("div",{className:"fluxo__in entra"},
    h("div",{className:"fundo-foto"},h(Boneco,{ex,vivo:true})),
    h("div",{style:{position:"relative"}},h("h1",null,ex.n),h("p",{className:"sec",style:{marginTop:6}},n<=planejadas?"Série "+n+" de "+planejadas:"Série extra")),
    h("div",{className:"fluxo__centro",style:{position:"relative"}},
      h("div",{className:"num gigante",role:"timer"},fmtRelogio(s)),
      h("p",{style:{fontSize:20,fontWeight:600}},(sug.carga>0?fmtKg(sug.carga)+" × ":"")+alvoReps),
      sug.pMin>0&&h("p",{className:"sec"},"PSE "+faixa(sug.pMin,sug.pMax))),
    h("button",{className:"btn btn--acao btn--fim",style:{position:"relative"},onClick:()=>terminou(Math.round((Date.now()-ini.current)/1000))},"Terminei a série"));
}
function Registro({ex,n,dur,sug,ultima,salva,descarta}){
  const[v,setV]=useState({carga:sug.carga||0,reps:(ultima&&Number(ultima.reps))||sug.rMin||8,pse:null});
  const sai=async()=>{if(await confirmar({titulo:"Descartar a série?",texto:"Ela não será salva no histórico.",acao:"Descartar série",perigo:true}))descarta();};
  return h("div",{className:"fluxo__in entra"},
    h("h1",null,"Como foi a série "+n+"?"),
    h("p",{className:"sec",style:{margin:"6px 0 16px"}},ex.n+(dur?", "+fmtRelogio(dur):"")),
    h(CamposSerie,{v,mudar:p=>setV(a=>Object.assign({},a,p)),alvo:[sug.pMin,sug.pMax]}),
    h("div",{style:{marginTop:"auto",paddingTop:16}},
      h("button",{className:"btn btn--acao",disabled:!v.pse,onClick:()=>salva(v)},v.pse?"Salvar série":"Escolha o esforço para salvar"),
      h("button",{className:"btn btn--texto",onClick:sai},"Descartar")));
}
function Descanso({segundos,linha,depois,sug,alvoReps,seguir,fechar}){
  const[fim,setFim]=useState(()=>Date.now()+segundos*1000),[total,setTotal]=useState(segundos),[agora,setAgora]=useState(Date.now);
  const tocou=useRef(false);
  useEffect(()=>{const f=()=>setAgora(Date.now()),id=setInterval(f,250);document.addEventListener("visibilitychange",f);
    return()=>{clearInterval(id);document.removeEventListener("visibilitychange",f);};},[]);
  const resta=(fim-agora)/1000,acabou=resta<=0;
  useEffect(()=>{
    if(!acabou||tocou.current)return;
    tocou.current=true;tocaAlarme();
    let n=1;const id=setInterval(()=>{tocaAlarme();if(++n>=6)clearInterval(id);},4000);// ~20s e silencia
    return()=>clearInterval(id);
  },[acabou]);
  const mais=s=>{const agr=Date.now(),b=Math.max(fim,agr);tocou.current=false;setFim(b+s*1000);setTotal(t=>acabou?s:t+s);setAgora(agr);};
  const mesma=!linha.completo,ex=mesma?linha.ex:depois&&depois.ex,C=2*Math.PI*46;
  return h("div",{className:"fluxo__in entra"},
    h("div",{className:"topo",style:{marginBottom:0}},h("span",{className:"cresce"}),h("button",{className:"btn-ic","aria-label":"Fechar descanso",onClick:fechar},h(Icone,{nome:"fechar"}))),
    h("div",{className:"fluxo__centro"},
      h("div",{className:"anel"+(acabou?" acabou":"")},
        h("svg",{viewBox:"0 0 100 100","aria-hidden":true},h("circle",{cx:50,cy:50,r:46,style:{strokeWidth:3}}),
          h("circle",{className:"resta",cx:50,cy:50,r:46,style:{strokeWidth:3},strokeDasharray:C,strokeDashoffset:C*(1-Math.max(0,Math.min(1,resta/total)))})),
        h("p",{className:"sec"},acabou?"Hora da próxima":"Descanse"),
        h("div",{className:"num",role:"timer"},acabou?"+"+fmtRelogio(-resta):fmtRelogio(Math.ceil(resta)))),
      h("button",{className:"btn",style:{width:"auto",minHeight:44,marginTop:16},onClick:()=>mais(15)},"Mais 15 s")),
    ex&&h("div",{className:"card linha",style:{marginBottom:12,padding:14}},
      h("div",{className:"ficha__foto"},h(Boneco,{ex})),
      h("div",{className:"cresce"},h("p",{className:"peq sec"},mesma?"A seguir, série "+(linha.feitas.length+1)+" de "+linha.planejadas:"A seguir"),h("h3",null,ex.n),
        mesma&&h("p",{className:"peq sec",style:{marginTop:2}},(sug.carga>0?fmtKg(sug.carga)+" × ":"")+alvoReps))),
    h("button",{className:"btn btn--acao",onClick:seguir},mesma?"Começar série "+(linha.feitas.length+1):depois?"Ir para "+nomeCurto(depois.ex.n):"Fechar"));
}

// ── Resumo ────────────────────────────────────────────────────────
function Resumo({sessao,log,agora}){
  const treinos=useMemo(()=>agrupaTreinos(log),[log]);
  const t=treinos.find(x=>x.key===diaKey(agora)+"|"+sessao),n=nomeSessao(sessao);
  if(!t)return h("main",{className:"tela"},h(Topo,{pai:["treino"]}),h("h1",null,"Nenhuma série hoje"),
    h("p",{className:"sec",style:{margin:"10px 0 20px"}},"Quando você treinar "+n.titulo+", o resumo aparece aqui."),
    h("button",{className:"btn btn--acao",onClick:()=>ir(["treino",sessao],true)},"Abrir ficha"));
  const rec=recordesDo(t,log),com=comentariosDo(t,treinos);
  const ant=treinos.find(x=>x.sessao===sessao&&x.fim<t.ini);
  const dv=ant&&ant.volume>0?Math.round((t.volume-ant.volume)/ant.volume*100):null;
  return h("main",{className:"tela tela--sem-nav"},
    h(Topo,{pai:["treino"],titulo:n.titulo}),
    h("h1",{style:{fontSize:44,margin:"12px 0 20px"}},"Treino feito"),
    h("div",{className:"card fato"},
      [[t.series.length,"séries"],[t.minutos?t.minutos+" min":"–","de treino"],[t.reps,"repetições"]].map(([v,l],i)=>
        h("div",{key:i},h("div",{className:"num"},v),h("p",{className:"peq sec"},l)))),
    dv!==null&&h("p",{className:"sec",style:{marginTop:12}},dv===0?"Mesma carga total da última vez.":Math.abs(dv)+"% "+(dv>0?"a mais":"a menos")+" de carga total que na última vez ("+haQuanto(ant.fim,agora)+")."),
    rec.length>0&&h("section",{className:"bloco"},h("h2",null,rec.length===1?"Recorde novo":"Recordes novos"),
      h("div",{className:"lista"},rec.map(r=>h("div",{key:r.id,className:"item"},h("div",{className:"cresce"},h("h3",null,r.nome),h("p",{className:"peq sec"},"antes, "+fmtMarca(r.de,r.comCarga))),h("div",{className:"num",style:{fontSize:22}},fmtMarca(r.para,r.comCarga)))))),
    h("section",{className:"bloco"},h("h2",null,"O que você fez"),h(DetalheTreino,{t})),
    com.length>0&&h("section",{className:"bloco"},h("h2",null,"Para a próxima"),h("div",{className:"card pilha"},com.map((c,i)=>h("p",{key:i},c)))),
    h("div",{className:"rodape"},h("div",null,h("button",{className:"btn btn--acao",onClick:()=>ir(["treino"],true)},"Concluir"))));
}
