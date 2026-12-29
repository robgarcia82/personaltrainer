// Treino: a ficha da sessão, o exercício, o fluxo da série e o resumo.
const DESCANSOS=[45,60,90,120,180];
let _entrySeq=0;// desempata ids de séries salvas no mesmo milissegundo

const nomeDe=id=>(EX.find(x=>x.id===id)||{n:"outro exercício"}).n;

// ── Ficha ─────────────────────────────────────────────────────────
// O exercício desta ficha que mais subiu: nome, carga de agora, quanto ganhou e a curva dele. Abre a evolução dele
function CartaoCarga({exs,log}){
  const d=useMemo(()=>destaqueDaFicha(exs,log),[exs.map(x=>x.id).join(),log]),L=170,A=60,f=6;
  if(!d)return h("button",{className:"card carga",onClick:()=>ir(["coach","movimentos"])},h("p",{className:"peq sec"},"Maior evolução"),h("div",{className:"num"},"–"),
    h("p",{className:"peq ter"},"aparece no 2º treino"),h("svg",{viewBox:"0 0 "+L+" "+A,"aria-hidden":true},h("path",{className:"carga__zero",d:"M"+f+" "+(A-f)+"H"+(L-f),strokeDasharray:"3 5"})));
  const{pontos:ps,comCarga,recorde}=d.h,u=ps[ps.length-1],vs=ps.map(q=>q.valor),mn=Math.min(...vs),mx=Math.max(...vs),t0=ps[0].ts,vao=u.ts-t0||1;
  const X=q=>f+(q.ts-t0)/vao*(L-2*f),Y=v=>mx===mn?A/2:f+(mx-v)/(mx-mn)*(A-2*f-8),linha="M"+ps.map(q=>X(q).toFixed(1)+" "+Y(q.valor).toFixed(1)).join("L");
  const desde="desde "+cola(fmtDia(t0)),nota=d.ganho>0?fmtGanho(d.ganho,comCarga)+" "+desde:recorde.valor>u.valor?"sua maior foi "+cola(fmtMarca(recorde.valor,comCarga)):"igual "+desde;
  return h("button",{className:"card carga",onClick:()=>ir(["coach","movimento",String(d.ex.id)])},
    h("p",{className:"peq sec"},d.ganho>0?"Maior evolução":"Última vez"),
    h("h3",null,nomeCurto(d.ex.n)),
    h("div",{className:"num"},fmtNum(u.valor),h("small",null," "+unidade(comCarga))),
    h("p",{className:"peq "+(d.ganho>0?"carga__ganho":"ter")},nota),
    h("svg",{viewBox:"0 0 "+L+" "+A,"aria-hidden":true},h("path",{className:"carga__area",d:linha+"L"+(L-f)+" "+A+"L"+f+" "+A+"Z"}),h("path",{className:"carga__linha",d:linha}),h("circle",{cx:X(u),cy:Y(u.valor),r:4.5})));
}
// As mesmas ondas cinza da ficha pronta, só no alto da tela. Ficam fora do <main>: não rolam nem entram na montagem
const FundoDoTreino=()=>h("div",{ref:useSaida("sai--some",240),className:"ob-fundo ob-fundo--cinza ob-fundo--treino","aria-hidden":true},h(Ondas,{tom:"ferro"}));
function Ficha({sessao,log,agora,bloco,setBloco,descanso,encerrar,programa,encerrados}){
  const p=progressoSessao(sessao,bloco,log,agora),n=nomeSessao(sessao),naFicha=p.linhas.map(l=>l.ex.id).join();
  useEffect(()=>{adiantaVideos(p.linhas.map(l=>l.ex));},[naFicha]);
  useTelaAcesa(p.comecou&&!p.completo);
  const finaliza=async()=>{
    if(!p.completo&&!await confirmar({titulo:"Encerrar o treino?",texto:"Faltam "+plural(p.total-p.feitas,"série","séries")+". O que você já fez continua salvo.",acao:"Encerrar treino"}))return;
    encerrar(sessao);ir(["treino",sessao,"resumo"],true);
  };
  const[pondo,setPondo]=useState(false),temCardioAqui=p.linhas.some(l=>l.ex.eq==="cardio");
  const vai=p.completo?"":(p.comecou?"Continuar: ":"Começar: ")+nomeCurto(p.proximo.n);
  return h(Fragment,null,h(FundoDoTreino),h("main",{className:"tela tela--sem-nav"},
    h(Topo,{pai:["treino"]}),
    h("div",{style:{marginBottom:20}},h("h1",null,n.titulo),n.detalhe&&h("p",{className:"sec",style:{marginTop:4}},n.detalhe)),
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
        h("div",{className:"peca__foto"},h(Cena,{ex:l.ex})),
        h("div",{className:"cresce"},h("h3",null,l.ex.n),h("p",{className:"peq sec",style:{marginTop:3}},pr.texto),
          l.ex.trocaDe&&h("p",{className:"peq ter",style:{marginTop:2}},"No lugar de "+nomeDe(l.ex.trocaDe)),
          h("span",{className:"oculto"},", "+l.feitas.length+" de "+total+" séries feitas"),
          h("div",{className:"peca__pe"},pr.pse&&h("span",{className:"chip"},pr.pse),h(Riscos,{n:total,on:l.feitas.length}))),
        h("span",{className:"vidro"+(l.completo?" feito":"")},h(Icone,{nome:l.completo?"certo":"tocar",t:18})));
    })),
    !temCardioAqui&&!p.completo&&h("button",{className:"btn",style:{marginTop:12},onClick:()=>{vibra(10);setPondo(true);}},"Adicionar cardio"),
    fichaMudou(sessao)&&h("button",{className:"btn btn--texto",style:{marginTop:12},onClick:async()=>{if(await confirmar({titulo:"Voltar à ficha original?",texto:"As mudanças que você fez em "+n.titulo.toLowerCase()+" saem. Seus treinos e recordes continuam.",acao:"Voltar à original"}))toast(voltaFicha(sessao)?"A ficha voltou à original.":"Não deu para salvar. Tente de novo.");}},"Voltar à ficha original"),
    h("div",{className:"rodape"},h("div",null,
      h("div",{className:"rodape__linha"},p.completo
        ?h("button",{className:"btn btn--acao",onClick:finaliza},"Ver resumo do treino")
        :h("button",{className:"btn btn--acao"+(vai.length>23?" btn--longo":""),onClick:()=>ir(["treino",sessao,String(p.proximo.id)])},vai),
        h(CoachDoTreino,{sessao,log,agora,bloco,programa,encerrados,ex:p.completo?p.linhas[0].ex:p.proximo})),
      p.comecou&&!p.completo&&h("button",{className:"btn btn--texto",onClick:finaliza},"Encerrar treino")))),
    pondo&&h(FolhaCardio,{sessao,log,agora,bloco,encerrados,fechar:()=>setPondo(false),vai:id=>ir(["treino",sessao,String(id)])}));
}

// Dois cartões abaixo das séries: a maior carga por treino, em barras do primeiro ao mais
// recente, e as repetições da última vez, um segmento por repetição, até o topo da faixa da ficha.
// Tocar ou arrastar nas barras mostra a carga daquele dia; o resto do cartão abre a evolução.
const BARRAS=9;
function CartaoBarras({hist,abre}){
  const[sel,setSel]=useState(null),marca=v=>fmtMarca(v,hist.comCarga);
  const ps=hist.pontos,l=amostra(ps,BARRAS);
  const fim=l.length-1,i=sel===null||sel>fim?fim:sel,q=l[i],u=l[fim],ganho=num1(u.valor-l[0].valor),maior=Math.max(...l.map(x=>x.valor));
  const subiu=ganho>0&&u.valor>=hist.recorde.valor;
  const linha=i<fim?fmtDia(q.ts)+", agora "+marca(u.valor):subiu?fmtGanho(ganho,hist.comCarga)+" desde "+fmtDia(l[0].ts):"Recorde: "+marca(hist.recorde.valor);
  const vai=n=>setSel(Math.max(0,Math.min(fim,n)));
  const acha=e=>{const k=[...e.currentTarget.children].findIndex(b=>e.clientX<b.getBoundingClientRect().right+2.5);vai(k<0?fim:k);};
  return h("div",{className:"card graf toca"},
    h("button",{className:"toca__alvo",onClick:abre,"aria-label":({min:"Tempo: ",kg:"Carga: ",reps:"Repetições: "})[unidade(hist.comCarga)]+marca(q.valor)+", "+linha+". Ver evolução"},
      h("p",{className:"peq sec"},hist.comCarga==="min"?"Tempo":hist.comCarga?"Carga":"Melhor série"),
      h("div",{className:"num"},fmtNum(q.valor),h("small",null," "+unidade(hist.comCarga))),
      h("p",{className:"peq"+(i===fim&&subiu?" graf__ganho":" ter")},linha)),
    h("div",{className:"barras",role:"slider",tabIndex:0,"aria-label":"Treino","aria-valuemin":1,"aria-valuemax":l.length,"aria-valuenow":i+1,"aria-valuetext":fmtDia(q.ts)+", "+marca(q.valor),
      onPointerDown:acha,onPointerMove:e=>{if(e.buttons)acha(e);},
      onKeyDown:e=>{const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(d){e.preventDefault();vai(i+d);}}},
      Array.from({length:BARRAS},(_,k)=>h("i",{key:k,className:!l[k]?"vazia":k===i?"atual":"",style:l[k]?{height:Math.max(12,l[k].valor/maior*100)+"%"}:null}))));
}
function UltimaVez({antes,hist,alvo,agora}){
  const abre=()=>ir(["coach","movimento",String(hist.id)]);
  const reps=antes.map(e=>Number(e.reps)||0),teto=Math.max(alvo||0,1,...reps),mesma=antes.every(e=>Number(e.carga)===Number(antes[0].carga));
  return h("div",{className:"dupla",style:{marginTop:12}},
    hist.pontos.length>0&&h(CartaoBarras,{hist,abre}),
    hist.comCarga==="min"?h("button",{className:"card graf",onClick:abre,"aria-label":"Última vez, "+haQuanto(antes[0].ts,agora)+": "+textoSeries(antes)+". Ver evolução"},
      h("p",{className:"peq sec"},"Última vez"),h("div",{className:"num"},fmtNum(antes[0].minutos),h("small",null," min")),h("p",{className:"peq ter"},haQuanto(antes[0].ts,agora)),
      h("p",{className:"peq sec",style:{marginTop:"auto"}},(Number(antes[0].km)>0?fmtNum(antes[0].km)+" km, ":"")+"PSE "+antes[0].pse))
    :h("button",{className:"card graf",onClick:abre,"aria-label":"Última vez, "+haQuanto(antes[0].ts,agora)+": "+textoSeries(antes)+". Ver evolução"},
      h("p",{className:"peq sec"},"Última vez"),
      h("p",{className:"peq ter"},haQuanto(antes[0].ts,agora)+(mesma&&Number(antes[0].carga)>0?", "+fmtKg(antes[0].carga):"")),
      h("div",{className:"colunas","aria-hidden":true},antes.map((e,i)=>h("div",{key:e.id},
        h("b",null,reps[i]||"?"),h("span",null,Array.from({length:teto},(_,k)=>h("i",{key:k,className:k<reps[i]?"feita":""}))),!mesma&&h("small",null,fmtNum(e.carga))))),
      h("p",{className:"peq ter"},mesma?"repetições":"repetições e kg")));
}
// ── Exercício ─────────────────────────────────────────────────────
// Os textos citam a polia do dono do app; para os outros, é "a máquina"
const _semMarca=t=>perfilPessoal()?t.replace("Polia MC-1000","Polia").replace(/MC-1000/g,"máquina"):t;
// O Coach mostra as trocas aqui mesmo, sem sair do treino. As opções são regras do app
// (`alternativas`): aparecem na hora, sem internet nem conta.
function TrocaAqui({ex,sessao,log,agora,bloco,encerrados,fechar,vai}){
  const meu=useMemo(()=>lugarDa(sessao),[sessao]),[local,setLocal]=useState(meu),[falando,setFalando]=useState(true),[sempre,setSempre]=useState(false),lugares=useMemo(()=>[...new Set([meu,...lugaresDe(quemTreina()),"academia"])],[meu]);
  const l=useMemo(()=>alternativas(ex,sessao,local,fichaDoDia(sessao,log,agora).map(x=>x.id)),[ex.id,sessao,local,log]);
  useEffect(()=>{setFalando(true);const t=setTimeout(()=>setFalando(false),1400);return()=>clearTimeout(t);},[local]);
  const cheia=!l.length&&alternativas(ex,sessao,local,[]).length>0;// os outros já estão nesta ficha
  const troca=x=>{
    if(sempre){
      const de=ex.trocaDe||ex.id,recusa=x.id===ex.id?"":recusaMudanca(sessao,de,x.id,log,agora,bloco,encerrados);
      if(recusa){toast(recusa,"erro");return;}
      if(!mudaFicha(sessao,de,x.id,log,agora,bloco,encerrados)){toast("A mudança não foi salva: o aparelho está sem espaço.","erro");return;}
      vibra(12);fechar();toast(x.n+" agora faz parte da ficha.");if(fichaDoDia(sessao,log,agora).some(y=>y.id===x.id))vai(x.id);return;
    }
    if(!trocaExercicio(sessao,ex.id,x.id,log,agora)){toast("A troca não foi salva: o aparelho está sem espaço.","erro");return;}
    vibra(12);fechar();vai(x.id);
  };
  return h(Folha,{titulo:"Trocar exercício",fechar},
    h("div",{className:"fala fala--coach troca-fala"},h(Bichinho,{humor:falando?"fala":"calmo",tam:56}),
      h("div",{className:"balao",role:"status"},h("p",null,cheia?"Os outros exercícios para este músculo já estão nesta ficha. Eu ficaria com este.":!l.length?"Não achei outro exercício para este músculo com o que você tem."+(local!=="academia"?" Veja as opções de academia.":"")
        :l.length===1?"Esta trabalha o mesmo músculo.":"Estas trabalham o mesmo músculo. Eu iria na primeira."))),
    lugares.length>1&&h("div",{className:"seg",role:"group","aria-label":"Onde você está"},lugares.map(k=>h("button",{key:k,"aria-pressed":local===k,onClick:()=>setLocal(k)},LOCAIS[k][lugares.length>2?"curto":"nome"]))),
    l.length>0&&h("div",{className:"seg",role:"group","aria-label":"Por quanto tempo",style:{marginTop:8}},[[false,"Só um treino"],[true,"Mudar na ficha"]].map(([k,t])=>h("button",{key:t,"aria-pressed":sempre===k,onClick:()=>{vibra(10);setSempre(k);}},t))),
    h("div",{className:"pilha troca-lista",key:local},l.map((x,i)=>{
      const u=ultimaSerie(x,log),kg=u&&Number(u.carga)>0;
      return h("button",{key:x.id,className:"card troca-op",style:{"--i":i},onClick:()=>troca(x)},
        h("div",{className:"troca-op__cena"},h(Cena,{ex:x})),
        h("div",{className:"cresce"},h("h3",null,x.n),h("p",{className:"peq sec"},x.aparelho||_semMarca(EQUIPAMENTO[x.eq]||"")),kg&&h("p",{className:"peq ter"},"Você já fez com "+fmtKg(u.carga))),
        h(Icone,{nome:"avancar",t:18}));
    })),
    l.length>0&&h("p",{className:"peq ter",style:{marginTop:16}},sempre?"A ficha muda de vez. Dá para voltar à original no fim dela.":"A troca vale para um treino. Depois a ficha volta ao normal."));
}
function Exercicio({sessao,ex,log,agora,bloco,descanso,setDescanso,encerrar,encerrados}){
  const cardio=ex.eq==="cardio",[etapa,setEtapa]=useState(()=>cardio&&cardioEmCurso(sessao,ex.id)?"cardio":null),[dur,setDur]=useState(0),[editando,setEditando]=useState(null),[trocando,setTrocando]=useState(false),[novaId,setNovaId]=useState(null);
  // A pessoa escolhe entre o cronômetro e o Coach ao vivo, que usa a câmera
  const cam=!cardio&&_temCamera()?cameraDe(ex):null,[modo,setModo]=useModoSerie(),[exec,setExec]=useState(null);
  const relogio=Math.max(agora,Date.now());
  const p=progressoSessao(sessao,bloco,log,relogio),i=p.linhas.findIndex(l=>l.ex.id===ex.id),linha=p.linhas[i];
  const ultima=ultimaSerie(ex,log),antes=seriesAnteriores(ex,log,relogio),sug=getSugestao(ex,referencia(ex,log,relogio),bloco,relogio);
  const hist=useMemo(()=>historicoMovimento(trackId(ex),log),[ex.id,log]),marcos=marcosDe(hist.pontos);
  const n=linha.feitas.length+1;
  useTelaAcesa(true);
  useLayoutEffect(()=>{if(etapa)montaTela(document.querySelector(".fluxo__in"),"entra");},[etapa]);
  useEffect(()=>{_travaRota=etapa;return()=>{_travaRota=null;};},[etapa]);
  const vai=id=>ir(["treino",sessao,String(id)],true);
  // Com o exercício pela metade, nenhuma festa: ela espera a última série
  const noMeio=linha.feitas.length>0&&!linha.completo;
  useEffect(()=>{_noMeio=noMeio;return()=>{_noMeio=false;};},[noMeio]);
  // Depois deste: o próximo aberto da ficha, dando a volta (cobre exercício pulado)
  const depois=p.linhas.slice(i+1).concat(p.linhas.slice(0,i)).find(l=>!l.completo);
  const resumo=()=>{encerrar(sessao);ir(["treino",sessao,"resumo"],true);};
  const comeca=()=>{preparaAudio();setExec(null);if(cardio){esqueceCardio();setEtapa("cardio");}else if(cam&&modo==="coach"){chamaCamera(cam);setEtapa("camera");}else setEtapa("contagem");};
  const salva=v=>{
    const id=Date.now()+"-"+(++_entrySeq);
    const nova={id,ts:Date.now(),date:new Date().toLocaleDateString("pt-BR"),session:sessao,exerciseId:trackId(ex),exerciseName:ex.n,
      duration:dur,reps:v.reps||0,pse:v.pse,carga:v.carga||0,...(cardio?{minutos:v.minutos}:{}),...(cardio&&v.km>0?{km:v.km}:{}),block:bloco,setNumber:n,restSeconds:descanso,...(ex.trocaDe?{trocaDe:ex.trocaDe}:{}),...(exec?{exec}:{})};
    if(!addSet(nova)){toast((cardio?"O cardio não foi salvo":"A série não foi salva")+": o aparelho está sem espaço. Libere espaço e toque em Salvar de novo.","erro");return;}
    setNovaId(id);if(cardio)esqueceCardio();
    // Última série do exercício: se saiu marca nova, é a hora da festa. Série extra só festeja se passou das outras
    if(n>=linha.planejadas){
      const m=marcaBatida(trackId(ex),linha.feitas.concat(nova),log),ja=n>linha.planejadas&&marcaBatida(trackId(ex),linha.feitas,log);
      if(m&&!(ja&&ja.para>=m.para))festejaMarca(ex,m);
    }
    const fechouFicha=p.feitas+1>=p.total&&(!depois)&&n>=linha.planejadas;
    if(fechouFicha){setEtapa(null);_travaRota=null;resumo();}
    else setEtapa(cardio?null:"descanso");
  };
  // Fim do descanso: abre a tela do exercício da vez. Quem começa a série é sempre a pessoa
  const seguir=()=>{
    setEtapa(null);_travaRota=null;
    if(linha.completo&&depois)vai(depois.ex.id);
  };
  const fimDoDescanso=()=>{
    tocaAlarme();seguir();
    toast("Descanso acabou."+(!linha.completo?" Hora da série "+n+".":depois?" Agora, "+nomeCurto(depois.ex.n)+".":""));
  };
  // Peso do corpo não tem coluna de carga, a não ser que já tenha sido feito com peso
  const comPeso=!["corporal","elastico"].includes(ex.eq)||sug.carga>0||linha.feitas.concat(antes).some(e=>Number(e.carga)>0);
  const anota=()=>{preparaAudio();setDur(0);setExec(null);setEtapa("registro");};
  const alvoReps=sug.rMin?faixa(sug.rMin,sug.rMax)+" reps":sug.guarda?"máximo menos "+sug.guarda:"máximo de reps";
  return h(Fragment,null,
    h("main",{className:"tela tela--sem-nav",key:ex.id},
      h("div",{className:"ex"},h("div",{className:"ex__lado"},
        h(Palco,{ex,classe:"palco--ex",controles:true,parado:!!etapa,barra:h(Fragment,null,
          h("button",{className:"vidro","aria-label":"Voltar",onClick:()=>voltar(["treino",sessao])},h(Icone,{nome:"voltar"})),
          h("div",{className:"linha",style:{gap:8}},
            h("button",{className:"vidro","aria-label":"Exercício anterior",disabled:i===0,onClick:()=>vai(p.linhas[i-1].ex.id)},h(Icone,{nome:"voltar",t:18})),
            h("button",{className:"vidro","aria-label":"Próximo exercício",disabled:i===p.linhas.length-1,onClick:()=>vai(p.linhas[i+1].ex.id)},h(Icone,{nome:"avancar",t:18}))))}),
        h("h1",null,ex.n),
        h("p",{className:"sec",style:{margin:"6px 0 22px"}},cardio?linha.completo?"Feito hoje":fmtPrescricao(ex,bloco).texto+", "+fmtPrescricao(ex,bloco).pse:linha.feitas.length+" de "+linha.planejadas+" séries feitas")),
      h("div",null,cardio?h(TabelaCardio,{ex,linha,sug,novaId:etapa?null:novaId,editar:setEditando,anota}):h(TabelaSeries,{linha,antes,sug,comPeso,novaId:etapa?null:novaId,editar:setEditando,anota}),
      cam&&modo==="coach"&&h(SuaExecucao,{c:cam,feitas:linha.feitas,antes}),
      antes.length>0&&h(UltimaVez,{antes,hist,alvo:sug.rMax,agora:relogio}),
      marcos.length>1&&h(Marcas,{marcos,comCarga:hist.comCarga}),
      !cardio&&h("section",{style:{marginTop:20}},h("h2",{style:{marginBottom:10}},"Descanso entre séries"),
        h("div",{className:"fichas-op",role:"group","aria-label":"Descanso entre séries"},DESCANSOS.map(s=>h("button",{key:s,"aria-pressed":descanso===s,onClick:()=>setDescanso(s)},s<60?s+" s":fmtRelogio(s))))),
      h("section",{className:"pilha",style:{marginTop:24,gap:8}},
        h("div",{className:"nota"},h("h3",{style:{marginBottom:6}},cardio?"Hoje":"Dica"),h("p",{className:"sec"},cardio?sug.motivo:ex.t)),
        h(Dobra,{titulo:"Como executar",aberta:!ultima},h("p",{style:{marginBottom:12}},ex.m.replace(/ — /g,", ")+". "+(ex.aparelho||_semMarca(EQUIPAMENTO[ex.eq]||""))),h("ol",{className:"passos"},ex.st.map((s,k)=>h("li",{key:k},h("span",null,_semMarca(s)))))),
        ex.e&&h(Dobra,{titulo:"Erros comuns"},h("p",{className:"sec"},ex.e)),
        !linha.feitas.length&&(ex.trocaDe
          ?h("button",{className:"btn",onClick:()=>{if(trocaExercicio(sessao,ex.id,ex.trocaDe,log,relogio))vai(ex.trocaDe);}},"Voltar para "+nomeDe(ex.trocaDe))
          :h("button",{className:"btn btn--texto btn--link",onClick:()=>setTrocando(true)},cardio?"Trocar o cardio":"Trocar este exercício"))))),
      !etapa&&h("div",{className:"rodape"},h("div",null,
        linha.completo
          ?h(Fragment,null,
              h("button",{className:"btn btn--acao",onClick:depois?()=>vai(depois.ex.id):resumo},depois?"Próximo: "+nomeCurto(depois.ex.n):"Ver resumo do treino"),
              h("button",{className:"btn btn--texto",onClick:comeca},cardio?"Fazer mais um pouco":"Fazer série extra"))
          :h(Fragment,null,
              cam&&h(Segmentado,{rotulo:"Como fazer a série",opcoes:MODOS_SERIE,valor:modo,mudar:m=>{vibra(10);setModo(m);}}),
              h("button",{className:"btn btn--acao",onClick:comeca},cardio?"Começar o cardio":"Começar série "+n))))),
    etapa&&h(Camada,{rotulo:ex.n},
      etapa==="cardio"&&h(EmCardio,{ex,sessao,sug,terminou:s=>{setDur(s);setEtapa("registro");}}),
      etapa==="contagem"&&h(Contagem,{ex,sug,alvoReps,pronto:()=>setEtapa("serie"),cancela:()=>setEtapa(null)}),
      etapa==="serie"&&h(EmSerie,{ex,n,planejadas:linha.planejadas,sug,terminou:s=>{setDur(s);setEtapa("registro");}}),
      etapa==="camera"&&h(EmSerieCamera,{ex,c:cam,n,planejadas:linha.planejadas,sug,terminou:(s,e)=>{setDur(s);setExec(e);setEtapa("registro");},semCamera:sempre=>{calaAlto();if(sempre)setModo("cronometro");setEtapa("contagem");},cancela:()=>setEtapa(null)}),
      etapa==="registro"&&cardio&&h(RegistroCardio,{ex,dur,sug,ultima,salva,descarta:()=>{esqueceCardio();setEtapa(null);}}),
      etapa==="registro"&&!cardio&&h(Registro,{ex,n,dur,sug,log,exec,cam,salva,descarta:()=>setEtapa(null)}),
      etapa==="descanso"&&h(Descanso,{segundos:descanso,destino:linha.completo&&depois?"Ir para "+nomeCurto(depois.ex.n):"Voltar ao exercício",posicao:(i+1)+" de "+p.linhas.length,seguir,acabou:fimDoDescanso,fechar:()=>setEtapa(null)})),
    trocando&&h(cardio?FolhaCardio:TrocaAqui,{ex,sessao,log,agora:relogio,bloco,encerrados,fechar:()=>setTrocando(false),vai}),
    editando&&h(EditorSerie,{serie:editando,alvo:[sug.pMin,sug.pMax],fechar:()=>setEditando(null)}));
}

// Uma linha por série. Feita: toque para corrigir. A da vez: toque para anotar sem o cronômetro.
function TabelaSeries({linha,antes,sug,comPeso,novaId,editar,anota}){
  const total=Math.max(linha.planejadas,linha.feitas.length),reps=sug.rMin?faixa(sug.rMin,sug.rMax):sug.guarda?"máx−"+sug.guarda:"máx.",pse=sug.pMin>0?faixa(sug.pMin,sug.pMax):"–";
  const tab="tab"+(comPeso?"":" tab--corpo"),peso=c=>[fmtNum(c),h("small",{key:"u"},"kg")];
  return h("div",null,
    h("div",{className:tab+" tab--cab","aria-hidden":true},h("span",null,"Série"),comPeso&&h("span",null,"Carga"),h("span",null,"Repetições"),h("span",null,"PSE"),h("span")),
    Array.from({length:total},(_,k)=>{
      const f=linha.feitas[k],vez=!f&&k===linha.feitas.length,a=antes[k]||antes[antes.length-1],carga=Number(f?f.carga:sug.carga||(a?a.carga:0))||0;
      return h("button",{key:k,className:"serie-l "+tab+(f?f.id===novaId?" nova":"":vez?" vez":" depois"),disabled:!f&&!vez,onClick:()=>f?editar(f):anota(),
          "aria-label":"Série "+(k+1)+(f?" feita: "+textoSerie(f)+", PSE "+f.pse+". Corrigir":", meta: "+(carga?fmtKg(carga)+", ":"")+reps+" repetições, PSE "+pse+(vez?". Anotar sem cronômetro":""))},
        h("b",null,k+1),comPeso&&h("span",{className:"pilula"},carga?peso(carga):f?"–":"Livre"),h("span",{className:"pilula"},f?f.reps:reps),
        h("span",{className:"pilula pilula--pse "+(f?"pilula--"+nivelPse(Number(f.pse),[sug.pMin,sug.pMax]):"")},f?f.pse:pse),h("span",{className:"marca"},(f||vez)&&h(Icone,{nome:"certo",t:20})));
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
    h(Palco,{ex,classe:"palco--serie",controles:true}),
    h("h1",null,ex.n),h("p",{className:"sec",style:{marginTop:6}},n<=planejadas?"Série "+n+" de "+planejadas:"Série extra"),
    h("div",{className:"serie__tempo"},
      h(Relogio,{s,classe:"gigante"}),
      sug.pMin>0&&h("span",{className:"chip"},"PSE "+faixa(sug.pMin,sug.pMax))),
    h("button",{className:"btn btn--acao btn--fim",onClick:()=>terminou(Math.round((Date.now()-ini.current)/1000))},"Terminei a série"));
}
function Registro({ex,n,dur,sug,log,exec,cam,salva,descarta}){
  const[v,setV]=useState(()=>Object.assign(valoresIniciais(ex,log,sug),{pse:null},exec?{reps:exec.reps}:{}));
  const atual=useRef(v);// a régua muda o valor entre um desenho e outro da tela
  const muda=p=>{const novo=atual.current=Object.assign({},atual.current,p);setV(novo);if(!("pse" in p))guardaDigitado(ex,novo);};
  const sai=async()=>{if(await confirmar({titulo:"Descartar a série?",texto:"Ela não será salva no histórico.",acao:"Descartar série",perigo:true}))descarta();};
  return h("div",{className:"fluxo__in"},
    h("h1",null,"Como foi a série "+n+"?"),
    h("p",{className:"sec",style:{margin:"6px 0 16px"}},ex.n+(dur?", "+fmtRelogio(dur):"")),
    h(NotaExecucao,{c:cam,e:exec}),
    h(CamposSerie,{v,mudar:muda,alvo:[sug.pMin,sug.pMax]}),
    h("div",{style:{marginTop:"auto",paddingTop:16}},
      h("button",{className:"btn btn--acao",disabled:!v.pse,onClick:()=>salva(v)},v.pse?"Salvar série":"Escolha o esforço para salvar"),
      h("button",{className:"btn btn--texto",onClick:sai},"Descartar")));
}
// Ondas do descanso: faixas de luz que passam devagar atrás de tudo e sobem e descem como a respiração
// (4 s puxando o ar, 6 s soltando). Cada onda é calculada uma vez, numa imagem pequena que se repete dos
// lados; depois o CSS só desliza e a placa de vídeo amplia: nada é redesenhado e a memória fica pequena.
// Cada onda: força, altura da crista, onde ela é nítida (0 a 1), segundos por volta, sentido.
const _ONDAS=[[.5,.13,.1,70,1],[.55,.1,.6,52,-1],[.55,.15,.35,42,1],[.42,.08,.85,34,-1]];
// O verde é o do descanso; os cinzas são os das medalhas de ferro e de aço
const _TONS={lima:[[96,140,20],[132,184,16],[176,226,20],[205,255,70]],aco:[[92,96,90],[136,141,133],[190,194,186],[232,235,228]],ferro:[[52,55,49],[78,82,74],[108,112,103],[140,145,134]]};
const _ondasProntas={};// o desenho de cada onda fica guardado: só a primeira vez custa
function _ondaPronta(i,tom){
  if(_ondasProntas[tom+i])return _ondasProntas[tom+i];
  const cor=_TONS[tom][i],[forca,crista,nitida]=_ONDAS[i],L=400,A=260,t=_ondasProntas[tom+i]=document.createElement("canvas"),g=t.getContext("2d");t.width=L;t.height=A;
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
  g.putImageData(im,0,0);return t;
}
function _pintaOnda(c,i,tom){const t=_ondaPronta(i,tom),v=c.getContext("2d");c.width=t.width*2;c.height=t.height;v.drawImage(t,0,0);v.drawImage(t,t.width,0);}
const Ondas=React.memo(({tom})=>{
  const ref=useRef(null);
  useEffect(()=>{ref.current.querySelectorAll(".onda__anda").forEach((c,i)=>_pintaOnda(c,i,tom||"lima"));},[tom]);
  return h("div",{ref,className:"ondas","aria-hidden":true},h("i",{className:"ondas__luz"}),
    _ONDAS.map((o,i)=>h("div",{key:i,className:"onda",style:{"--i":i}},
      h("canvas",{className:"onda__anda",style:{animationDuration:o[3]+"s",animationDirection:o[4]<0?"reverse":"normal"}}))));
});
// O anel verde esvazia; no fim o alarme toca e o app volta sozinho para o exercício
function Descanso({segundos,destino,posicao,seguir,acabou,fechar}){
  const[fim,setFim]=useState(()=>Date.now()+segundos*1000),[total,setTotal]=useState(segundos),[agora,setAgora]=useState(Date.now);
  useEffect(()=>{const f=()=>setAgora(Date.now()),id=setInterval(f,250);document.addEventListener("visibilitychange",f);
    return()=>{clearInterval(id);document.removeEventListener("visibilitychange",f);};},[]);
  const resta=Math.max(0,(fim-agora)/1000),C=2*Math.PI*45;
  useEffect(()=>{if(!resta)acabou();},[!resta]);
  const muda=s=>{const agr=Date.now();if(fim+s*1000<=agr)return seguir();setFim(fim+s*1000);setTotal(x=>Math.max(15,x+s));setAgora(agr);};
  return h("div",{className:"fluxo__in"},h(Ondas),
    h("div",{className:"pausa__barra"},
      h("button",{className:"vidro","aria-label":"Fechar descanso",onClick:fechar},h(Icone,{nome:"fechar",t:20})),
      h("span",{className:"vidro vidro--texto","aria-label":"Exercício "+posicao},posicao)),
    h("div",{className:"roda"},
      h("svg",{viewBox:"0 0 100 100","aria-hidden":true},h("circle",{cx:50,cy:50,r:45}),
        h("circle",{className:"cheia",cx:50,cy:50,r:45,strokeDasharray:C,strokeDashoffset:C*(1-Math.min(1,resta/total))})),
      h(Relogio,{s:Math.ceil(resta)}),
      h("p",{className:"respira"},h("span",null,"Inspire"),h("span",null,"Expire"))),
    h("div",{className:"comandos"},
      h("button",{className:"vidro vidro--g","aria-label":"Menos 15 segundos",onClick:()=>muda(-15)},"−15"),
      h("button",{className:"redondo redondo--g","aria-label":destino,onClick:seguir},h(Icone,{nome:"tocar",t:34})),
      h("button",{className:"vidro vidro--g","aria-label":"Mais 15 segundos",onClick:()=>muda(15)},"+15")));
}

// ── Resumo ────────────────────────────────────────────────────────
function Resumo({sessao,log,agora}){
  const[ed,setEd]=useState(null);
  const treinos=useMemo(()=>agrupaTreinos(log),[log]);
  const t=treinos.find(x=>x.key===diaKey(agora)+"|"+sessao),n=nomeSessao(sessao);
  if(!t)return h("main",{className:"tela"},h(Topo,{pai:["treino"]}),h("h1",null,"Nenhuma série hoje"),
    h("p",{className:"sec",style:{margin:"10px 0 20px"}},"Quando você treinar "+n.titulo+", o resumo aparece aqui."),
    h("button",{className:"btn btn--acao",onClick:()=>ir(["treino",sessao],true)},"Abrir ficha"));
  const a=analisaTreino(t,treinos,t.bloco||"b1",false),com=comentariosDo(t,treinos),[num,un,nota]=resumoDoDia(t,a);
  return h("main",{className:"tela tela--sem-nav tela--dia"},
    h(Topo,{pai:["treino"],titulo:n.titulo}),
    h(CorpoDoTreino,{t,titulo:"Treino feito",num,un,nota,classe:"corpo--fim"}),
    h(Placar,{a}),
    a.recordes.length>0&&h(MarcasNovas,{recordes:a.recordes}),
    h("div",{style:{marginTop:32}},h(Duracao,{t,emSerie:a.emSerie}),h(SeriesEsforco,{t,a})),
    h("section",{className:"bloco"},h("h2",null,"O que você fez"),
      h("div",{className:"sessoes"},a.movimentos.map(m=>h(MovimentoDoDia,{key:m.id,m,agora,editar:setEd})))),
    com.length>0&&h("section",{className:"bloco"},h("h2",null,"Para a próxima"),h("div",{className:"card pilha"},com.map((c,i)=>h("p",{key:i},c)))),
    h("div",{className:"rodape"},h("div",null,h("button",{className:"btn btn--acao",onClick:()=>ir(["treino"],true)},"Concluir"))),
    ed&&h(EditorSerie,{serie:ed,fechar:()=>setEd(null)}));
}
