// Treino: a ficha da sessão, o exercício, o fluxo da série e o resumo.
const DESCANSOS=[45,60,90,120,180];
let _entrySeq=0;// desempata ids de séries salvas no mesmo milissegundo

const nomeDe=id=>(EX.find(x=>x.id===id)||{n:"outro exercício"}).n;

// ── Ficha ─────────────────────────────────────────────────────────
// Quantos quilos a carga subiu nesta ficha, em média, por exercício
function CartaoCarga({exs,log}){
  const{pontos:ps,comCarga}=useMemo(()=>progressaoDaFicha(exs,log),[exs.map(x=>x.id).join(),log]),tem=ps.length>1;
  const L=170,A=74,f=6,vs=ps.map(q=>q.valor),mn=Math.min(0,...vs),mx=Math.max(.5,...vs);
  const X=q=>f+(q.ts-ps[0].ts)/(ps[ps.length-1].ts-ps[0].ts)*(L-2*f),Y=v=>f+(mx-v)/(mx-mn)*(A-2*f);
  const u=tem&&ps[ps.length-1],n=tem?num1(u.valor):0,un=comCarga?"kg":"reps",nome=comCarga?"Carga":"Repetições",desde=tem&&"desde "+fmtDia(ps[0].ts);
  const linha=tem&&ps.map((q,i)=>(i?"L":"M")+X(q).toFixed(1)+" "+Y(q.valor).toFixed(1)).join("");
  return h("button",{className:"card carga",onClick:()=>ir(["coach","movimentos"]),
      "aria-label":nome+": "+(tem?(n>0?"+":"")+fmtNum(n)+" "+un+" em média por exercício, "+desde:"o gráfico aparece no segundo treino")+". Ver evolução"},
    h("p",{className:"peq sec"},nome),
    h("div",{className:"num"},tem?(n>0?"+":n<0?"−":"")+fmtNum(Math.abs(n)):"–",tem&&h("small",null," "+un)),
    h("p",{className:"peq ter"},tem?h(Fragment,null,"por exercício,",h("br"),desde):"aparece no 2º treino"),
    h("svg",{viewBox:"0 0 "+L+" "+A,"aria-hidden":true},
      h("path",{className:"carga__zero",d:"M"+f+" "+(tem?Y(0):A-f)+"H"+(L-f),strokeDasharray:tem?null:"3 5"}),
      tem&&h(Fragment,null,h("path",{className:"carga__area",d:linha+"L"+X(u)+" "+Y(0)+"L"+f+" "+Y(0)+"Z"}),h("path",{className:"carga__linha",d:linha}),
        h("circle",{cx:X(u),cy:Y(u.valor),r:4.5}))));
}
function Ficha({sessao,log,agora,bloco,setBloco,descanso,encerrar}){
  const p=progressoSessao(sessao,bloco,log,agora),n=nomeSessao(sessao);
  useTelaAcesa(p.comecou&&!p.completo);
  const finaliza=async()=>{
    if(!p.completo&&!await confirmar({titulo:"Encerrar o treino?",texto:"Faltam "+plural(p.total-p.feitas,"série","séries")+". O que você já fez continua salvo.",acao:"Encerrar treino"}))return;
    encerrar(sessao);ir(["treino",sessao,"resumo"],true);
  };
  return h("main",{className:"tela tela--sem-nav"},
    h(Palco,{ex:capaDa(sessao),barra:h(Fragment,null,
        h("button",{className:"vidro","aria-label":"Voltar",onClick:()=>voltar(["treino"])},h(Icone,{nome:"voltar"})),
        h("button",{className:"vidro","aria-label":"Perfil e ajustes",onClick:()=>ir(["ajustes","voltar"])},h(Icone,{nome:"ajustes",t:20})))},
      h("p",null,n.detalhe),h("h1",null,n.titulo)),
    h("div",{className:"painel"},
      h(CartaoCarga,{exs:p.linhas.map(l=>l.ex),log}),
      h("div",{className:"painel__lado"},
        h("div",{className:"card"},h("p",{className:"peq sec"},"Duração"),h("div",{className:"num"},duracaoEstimada(sessao,bloco,descanso)+" min")),
        h("div",{className:"card"},h("p",{className:"peq sec"},"Séries"),h("div",{className:"num"},p.feitas,h("small",null," de "+p.total))))),
    h("section",{style:{margin:"24px 0 14px"}},h("h2",{style:{marginBottom:12}},plural(p.linhas.length,"exercício","exercícios")),
      h(Segmentado,{rotulo:"Bloco do plano",opcoes:BLOCOS.map(b=>[b,BLOCO_CURTO[b]]),valor:bloco,mudar:setBloco})),
    h("div",{className:"pecas"},p.linhas.map(l=>{
      const pr=fmtPrescricao(l.ex,bloco),total=Math.max(l.planejadas,l.feitas.length);
      return h("button",{key:l.ex.id,className:"peca",onClick:()=>ir(["treino",sessao,String(l.ex.id)])},
        h("div",{className:"peca__foto"},h(Boneco,{ex:l.ex})),
        h("div",{className:"cresce"},h("h3",null,l.ex.n),h("p",{className:"peq sec",style:{marginTop:3}},pr.texto),
          l.ex.trocaDe&&h("p",{className:"peq ter",style:{marginTop:2}},"No lugar de "+nomeDe(l.ex.trocaDe)),
          h("span",{className:"oculto"},", "+l.feitas.length+" de "+total+" séries feitas"),
          h("div",{className:"peca__pe"},pr.pse&&h("span",{className:"chip"},pr.pse),h(Riscos,{n:total,on:l.feitas.length}))),
        h("span",{className:"vidro"+(l.completo?" feito":"")},h(Icone,{nome:l.completo?"certo":"tocar",t:18})));
    })),
    h("div",{className:"rodape"},h("div",null,
      p.completo
        ?h("button",{className:"btn btn--acao",onClick:finaliza},"Ver resumo do treino")
        :h("button",{className:"btn btn--acao",onClick:()=>ir(["treino",sessao,String(p.proximo.id)])},(p.comecou?"Continuar: ":"Começar: ")+nomeCurto(p.proximo.n)),
      p.comecou&&!p.completo&&h("button",{className:"btn btn--texto",onClick:finaliza},"Encerrar treino"))));
}

// ── Exercício ─────────────────────────────────────────────────────
function Exercicio({sessao,ex,log,agora,bloco,descanso,setDescanso,encerrar}){
  const[etapa,setEtapa]=useState(null),[dur,setDur]=useState(0),[editando,setEditando]=useState(null),[novaId,setNovaId]=useState(null);
  const relogio=Math.max(agora,Date.now());
  const p=progressoSessao(sessao,bloco,log,relogio),i=p.linhas.findIndex(l=>l.ex.id===ex.id),linha=p.linhas[i];
  const ultima=ultimaSerie(ex,log),antes=seriesAnteriores(ex,log,relogio),sug=getSugestao(ex,referencia(ex,log,relogio),bloco,relogio);
  const hist=useMemo(()=>historicoMovimento(trackId(ex),log),[ex.id,log]);
  const n=linha.feitas.length+1;
  useTelaAcesa(true);
  useLayoutEffect(()=>{if(etapa)montaTela(document.querySelector(".fluxo__in"),"entra");},[etapa]);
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
  // Peso do corpo não tem coluna de carga, a não ser que já tenha sido feito com peso
  const comPeso=ex.eq!=="corporal"||sug.carga>0||linha.feitas.concat(antes).some(e=>Number(e.carga)>0);
  const anota=()=>{preparaAudio();setDur(0);setEtapa("registro");};
  const alvoReps=sug.rMin?faixa(sug.rMin,sug.rMax)+" reps":"máximo de reps";
  return h(Fragment,null,
    h("main",{className:"tela tela--sem-nav",key:ex.id},
      h("div",{className:"ex"},h("div",{className:"ex__lado"},
        h(Palco,{ex,classe:"palco--ex",controles:true,parado:!!etapa,barra:h(Fragment,null,
          h("button",{className:"vidro","aria-label":"Voltar para a ficha",onClick:()=>voltar(["treino",sessao])},h(Icone,{nome:"voltar"})),
          h("div",{className:"linha",style:{gap:8}},
            h("button",{className:"vidro","aria-label":"Exercício anterior",disabled:i===0,onClick:()=>vai(p.linhas[i-1].ex.id)},h(Icone,{nome:"voltar",t:18})),
            h("button",{className:"vidro","aria-label":"Próximo exercício",disabled:i===p.linhas.length-1,onClick:()=>vai(p.linhas[i+1].ex.id)},h(Icone,{nome:"avancar",t:18}))))}),
        h("h1",null,ex.n),
        h("p",{className:"sec",style:{margin:"6px 0 22px"}},linha.feitas.length+" de "+linha.planejadas+" séries feitas")),
      h("div",null,h(TabelaSeries,{linha,antes,sug,comPeso,novaId:etapa?null:novaId,editar:setEditando,anota}),
      antes.length>0&&h("button",{className:"card entre",style:{marginTop:12,width:"100%"},onClick:()=>ir(["coach","movimento",String(trackId(ex))])},
        h("div",{className:"cresce"},h("p",{className:"peq sec"},"Última vez, "+haQuanto(antes[0].ts,relogio)),
          h("p",{style:{marginTop:4,fontWeight:500}},textoSeries(antes)),
          hist.recorde&&h("p",{className:"peq sec",style:{marginTop:4}},"Recorde: "+fmtMarca(hist.recorde.valor,hist.comCarga))),
        h(Faisca,{valores:hist.pontos.map(x=>x.valor),larg:72,alt:32}),h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18}))),
      h("section",{style:{marginTop:20}},h("h2",{style:{marginBottom:10}},"Descanso entre séries"),
        h("div",{className:"fichas-op",role:"group","aria-label":"Descanso entre séries"},DESCANSOS.map(s=>h("button",{key:s,"aria-pressed":descanso===s,onClick:()=>setDescanso(s)},s<60?s+" s":fmtRelogio(s))))),
      h("section",{className:"pilha",style:{marginTop:24,gap:8}},
        h("div",{className:"nota"},h("h3",{style:{marginBottom:6}},"Dica"),h("p",{className:"sec"},ex.t)),
        h(Dobra,{titulo:"Como executar",aberta:!ultima},h("p",{style:{marginBottom:12}},ex.m.replace(/ — /g,", ")+". "+(EQUIPAMENTO[ex.eq]||"")),h("ol",{className:"passos"},ex.st.map((s,k)=>h("li",{key:k},h("span",null,s))))),
        ex.e&&h(Dobra,{titulo:"Erros comuns"},h("p",{className:"sec"},ex.e)),
        !linha.feitas.length&&(ex.trocaDe
          ?h("button",{className:"btn",onClick:()=>{if(trocaExercicio(sessao,ex.id,ex.trocaDe,log,relogio))vai(ex.trocaDe);}},"Voltar para "+nomeDe(ex.trocaDe))
          :h("button",{className:"btn",onClick:()=>ir(["coach","conversa",String(ex.id)])},"Trocar este exercício"))))),
      !etapa&&h("div",{className:"rodape"},h("div",null,
        linha.completo
          ?h(Fragment,null,
              h("button",{className:"btn btn--acao",onClick:depois?()=>vai(depois.ex.id):resumo},depois?"Próximo: "+nomeCurto(depois.ex.n):"Ver resumo do treino"),
              h("button",{className:"btn btn--texto",onClick:comeca},"Fazer série extra"))
          :h("button",{className:"btn btn--acao",onClick:comeca},"Começar série "+n)))),
    etapa&&h("div",{className:"fluxo",role:"dialog","aria-modal":true,"aria-label":ex.n},
      etapa==="contagem"&&h(Contagem,{ex,sug,alvoReps,pronto:()=>setEtapa("serie"),cancela:()=>setEtapa(null)}),
      etapa==="serie"&&h(EmSerie,{ex,n,planejadas:linha.planejadas,sug,terminou:s=>{setDur(s);setEtapa("registro");}}),
      etapa==="registro"&&h(Registro,{ex,n,dur,sug,log,salva,descarta:()=>setEtapa(null)}),
      etapa==="descanso"&&h(Descanso,{segundos:descanso,linha,depois,posicao:(i+1)+" de "+p.linhas.length,seguir,fechar:()=>setEtapa(null)})),
    editando&&h(EditorSerie,{serie:editando,fechar:()=>setEditando(null)}));
}

// Uma linha por série. Feita: toque para corrigir. A da vez: toque para anotar sem o cronômetro.
function TabelaSeries({linha,antes,sug,comPeso,novaId,editar,anota}){
  const total=Math.max(linha.planejadas,linha.feitas.length),reps=sug.rMin?faixa(sug.rMin,sug.rMax):"máx.",pse=sug.pMin>0?faixa(sug.pMin,sug.pMax):"–";
  const tab="tab"+(comPeso?"":" tab--corpo"),peso=c=>[fmtNum(c),h("small",{key:"u"},"kg")];
  return h("div",null,
    h("div",{className:tab+" tab--cab","aria-hidden":true},h("span",null,"Série"),comPeso&&h("span",null,"Carga"),h("span",null,"Repetições"),h("span",null,"PSE"),h("span")),
    Array.from({length:total},(_,k)=>{
      const f=linha.feitas[k],vez=!f&&k===linha.feitas.length,a=antes[k]||antes[antes.length-1],carga=Number(f?f.carga:sug.carga||(a?a.carga:0))||0;
      return h("button",{key:k,className:"serie-l "+tab+(f?f.id===novaId?" nova":"":vez?" vez":" depois"),disabled:!f&&!vez,onClick:()=>f?editar(f):anota(),
          "aria-label":"Série "+(k+1)+(f?" feita: "+textoSerie(f)+", PSE "+f.pse+". Corrigir":", meta: "+(carga?fmtKg(carga)+", ":"")+reps+" repetições, PSE "+pse+(vez?". Anotar sem cronômetro":""))},
        h("b",null,k+1),comPeso&&h("span",{className:"pilula"},carga?peso(carga):f?"–":"Livre"),h("span",{className:"pilula"},f?f.reps:reps),
        h("span",{className:"pilula pilula--pse"},f?f.pse:pse),h("span",{className:"marca"},(f||vez)&&h(Icone,{nome:"certo",t:20})));
    }));
}

// ── Etapas da série ───────────────────────────────────────────────
function Contagem({ex,sug,alvoReps,pronto,cancela}){
  const[c,setC]=useState(3);
  useEffect(()=>{const id=setTimeout(()=>{vibra(60);if(c===1)pronto();else setC(c-1);},1000);return()=>clearTimeout(id);},[c]);
  return h("div",{className:"fluxo__in"},
    h("div",{className:"fluxo__centro"},
      h("p",{className:"sec"},"Prepare-se"),
      h("div",{className:"num gigante",role:"timer"},c),
      h("h2",null,ex.n),h("p",{className:"sec"},(sug.carga>0?fmtKg(sug.carga)+" × ":"")+alvoReps)),
    h("button",{className:"btn",onClick:pronto},"Começar já"),
    h("button",{className:"btn btn--texto",onClick:cancela},"Cancelar"));
}
function EmSerie({ex,n,planejadas,sug,terminou}){
  const ini=useRef(Date.now()),[s,setS]=useState(0);
  // Conta pelo relógio, não por ticks: bloquear a tela não atrasa o tempo
  useEffect(()=>{const id=setInterval(()=>setS((Date.now()-ini.current)/1000),250);return()=>clearInterval(id);},[]);
  return h("div",{className:"fluxo__in"},
    h("div",null,h("h1",null,ex.n),h("p",{className:"sec",style:{marginTop:6}},n<=planejadas?"Série "+n+" de "+planejadas:"Série extra")),
    h("div",{className:"serie__boneco"},h(Boneco,{ex,vivo:true})),
    h("div",{className:"serie__tempo"},
      h(Relogio,{s,classe:"gigante"}),
      sug.pMin>0&&h("span",{className:"chip"},"PSE "+faixa(sug.pMin,sug.pMax))),
    h("button",{className:"btn btn--acao btn--fim",onClick:()=>terminou(Math.round((Date.now()-ini.current)/1000))},"Terminei a série"));
}
function Registro({ex,n,dur,sug,log,salva,descarta}){
  const[v,setV]=useState(()=>Object.assign(valoresIniciais(ex,log,sug),{pse:null}));
  const atual=useRef(v);// a régua muda o valor entre um desenho e outro da tela
  const muda=p=>{const novo=atual.current=Object.assign({},atual.current,p);setV(novo);if(!("pse" in p))guardaDigitado(ex,novo);};
  const sai=async()=>{if(await confirmar({titulo:"Descartar a série?",texto:"Ela não será salva no histórico.",acao:"Descartar série",perigo:true}))descarta();};
  return h("div",{className:"fluxo__in"},
    h("h1",null,"Como foi a série "+n+"?"),
    h("p",{className:"sec",style:{margin:"6px 0 16px"}},ex.n+(dur?", "+fmtRelogio(dur):"")),
    h(CamposSerie,{v,mudar:muda,alvo:[sug.pMin,sug.pMax]}),
    h("div",{style:{marginTop:"auto",paddingTop:16}},
      h("button",{className:"btn btn--acao",disabled:!v.pse,onClick:()=>salva(v)},v.pse?"Salvar série":"Escolha o esforço para salvar"),
      h("button",{className:"btn btn--texto",onClick:sai},"Descartar")));
}
// Ondas do descanso: faixas de luz que passam devagar atrás de tudo e sobem e descem como a respiração
// (4 s puxando o ar, 6 s soltando). Cada onda é calculada uma vez, numa imagem pequena que se repete dos
// lados; depois o CSS só desliza e a placa de vídeo amplia: nada é redesenhado e a memória fica pequena.
// Cada onda: cor, força, altura da crista, onde ela é nítida (0 a 1), segundos por volta, sentido.
const _ONDAS=[[[96,140,20],.5,.13,.1,70,1],[[132,184,16],.55,.1,.6,52,-1],[[176,226,20],.55,.15,.35,42,1],[[205,255,70],.42,.08,.85,34,-1]];
function _pintaOnda(c,[cor,forca,crista,nitida]){
  const L=400,A=260,t=document.createElement("canvas"),g=t.getContext("2d");t.width=L;t.height=A;c.width=L*2;c.height=A;
  const im=g.createImageData(L,A),volta=2*Math.PI/L;
  const suave=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  for(let x=0;x<L;x++){
    const a=x*volta,topo=.24+crista*(Math.sin(a)*.8+Math.sin(2*a+nitida*7)*.28);
    const nevoa=.012+.17*suave(.5+.5*Math.cos(a-nitida*2*Math.PI)),queda=.2+.1*Math.sin(a+nitida*4);
    for(let y=0;y<A;y++){
      const d=y/A-topo,p=(y*L+x)*4,luz=suave(d/nevoa+.5)*Math.exp(-Math.max(0,d)/queda)*suave((1-y/A)*4);
      im.data[p]=cor[0];im.data[p+1]=cor[1];im.data[p+2]=cor[2];im.data[p+3]=luz*forca*255+Math.random();// o grão evita degraus no degradê
    }
  }
  g.putImageData(im,0,0);const v=c.getContext("2d");v.drawImage(t,0,0);v.drawImage(t,L,0);
}
const Ondas=React.memo(()=>{
  const ref=useRef(null);
  useEffect(()=>{ref.current.querySelectorAll(".onda__anda").forEach((c,i)=>_pintaOnda(c,_ONDAS[i]));},[]);
  return h("div",{ref,className:"ondas","aria-hidden":true},h("i",{className:"ondas__luz"}),
    _ONDAS.map((o,i)=>h("div",{key:i,className:"onda",style:{"--i":i}},
      h("canvas",{className:"onda__anda",style:{animationDuration:o[4]+"s",animationDirection:o[5]<0?"reverse":"normal"}}))));
});
// O anel verde esvazia até a próxima série; no fim ele enche e o alarme toca
function Descanso({segundos,linha,depois,posicao,seguir,fechar}){
  const[fim,setFim]=useState(()=>Date.now()+segundos*1000),[total,setTotal]=useState(segundos),[agora,setAgora]=useState(Date.now);
  const tocou=useRef(false);
  useEffect(()=>{const f=()=>setAgora(Date.now()),id=setInterval(f,250);document.addEventListener("visibilitychange",f);
    return()=>{clearInterval(id);document.removeEventListener("visibilitychange",f);};},[]);
  const resta=(fim-agora)/1000,acabou=resta<=0;
  useEffect(()=>{
    if(!acabou||tocou.current)return;
    tocou.current=true;
    return tocaAlarme();// começar a série, pedir mais tempo ou fechar cala
  },[acabou]);
  const muda=s=>{
    const agr=Date.now(),b=Math.max(fim,agr);
    if(s>0)tocou.current=false;
    setFim(Math.max(agr,b+s*1000));setTotal(x=>acabou?s:Math.max(15,x+s));setAgora(agr);
  };
  const mesma=!linha.completo,C=2*Math.PI*45;
  const acao=mesma?"Começar série "+(linha.feitas.length+1):depois?"Ir para "+nomeCurto(depois.ex.n):"Fechar descanso";
  return h("div",{className:"fluxo__in"},h(Ondas),
    h("div",{className:"pausa__barra"},
      h("button",{className:"vidro","aria-label":"Fechar descanso",onClick:fechar},h(Icone,{nome:"fechar",t:20})),
      h("span",{className:"vidro vidro--texto","aria-label":"Exercício "+posicao},posicao)),
    h("div",{className:"roda"},
      h("svg",{viewBox:"0 0 100 100","aria-hidden":true},h("circle",{cx:50,cy:50,r:45}),
        h("circle",{className:"cheia",cx:50,cy:50,r:45,strokeDasharray:C,strokeDashoffset:acabou?0:C*(1-Math.min(1,resta/total))})),
      h(Relogio,{s:acabou?-resta:Math.ceil(resta),mais:resta<=-1}),
      acabou?h("p",{className:"sec"},"Hora da próxima"):h("p",{className:"respira"},h("span",null,"Inspire"),h("span",null,"Expire"))),
    h("div",{className:"comandos"},
      h("button",{className:"vidro vidro--g","aria-label":"Menos 15 segundos",disabled:acabou,onClick:()=>muda(-15)},"−15"),
      h("button",{className:"redondo redondo--g","aria-label":acao,onClick:seguir},h(Icone,{nome:"tocar",t:34})),
      h("button",{className:"vidro vidro--g","aria-label":"Mais 15 segundos",onClick:()=>muda(15)},"+15")));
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
      h("div",{className:"lista"},rec.map(r=>h("button",{key:r.id,className:"item",onClick:()=>ir(["coach","movimento",String(r.id)])},h("div",{className:"cresce"},h("h3",null,r.nome),h("p",{className:"peq sec"},"antes, "+fmtMarca(r.de,r.comCarga))),h("div",{className:"num",style:{fontSize:22}},fmtMarca(r.para,r.comCarga)))))),
    h("section",{className:"bloco"},h("h2",null,"O que você fez"),h(DetalheTreino,{t})),
    com.length>0&&h("section",{className:"bloco"},h("h2",null,"Para a próxima"),h("div",{className:"card pilha"},com.map((c,i)=>h("p",{key:i},c)))),
    h("div",{className:"rodape"},h("div",null,h("button",{className:"btn btn--acao",onClick:()=>ir(["treino"],true)},"Concluir"))));
}
