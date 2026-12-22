// O dia: aberto pelo calendário. O que foi feito, como foi e o que mudar.
const MESES_LONGOS=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
function dataDe(chave){const[a,m,d]=chave.split("-").map(Number);return new Date(a,m-1,d);}

function Dia({chave,log,agora,bloco,programa,encerrados}){
  const treinos=useMemo(()=>agrupaTreinos(log),[log]),data=dataDe(chave),hoje=diaKey(agora);
  const dias=semanaDe(data,log,agora),doDia=treinos.filter(t=>diaKey(t.ini)===chave).reverse();
  const ativo=chave===hoje?treinoAtivo(log,bloco,encerrados,agora):null;
  const abre=k=>{if(k!==chave)ir(["dia",k],true);};
  // Trocar de semana cai no último treino dela; sem treino, no mesmo dia da semana
  const pula=n=>{
    const alvo=addDias(data,7*n),sem=semanaDe(alvo,log,agora),f=sem.filter(d=>d.feito).pop();
    abre(f?f.key:diaKey(Math.min(+alvo,agora)));
  };
  const ini=dias[0].ts,fim=dias[6].ts,mesmoMes=new Date(ini).getMonth()===new Date(fim).getMonth();
  return h("main",{className:"tela"},
    h(Topo,{pai:["treino"],titulo:(mesmoMes?new Date(ini).getDate():fmtDia(ini))+" a "+fmtDiaAno(fim,agora)},
      h("button",{className:"btn-ic","aria-label":"Semana anterior",onClick:()=>pula(-1)},h(Icone,{nome:"voltar",t:18})),
      h("button",{className:"btn-ic","aria-label":"Próxima semana",disabled:dias.some(d=>d.hoje||d.futuro),onClick:()=>pula(1)},h(Icone,{nome:"avancar",t:18}))),
    h(Semana,{dias,sel:chave,abre}),
    h("p",{className:"sec",style:{marginBottom:4}},DIAS_LONGOS[(data.getDay()+6)%7]+", "+data.getDate()+" de "+MESES_LONGOS[data.getMonth()]),
    doDia.length
      ?doDia.map(t=>h(TreinoDoDia,{key:t.key,t,treinos,bloco,agora,ativo:ativo&&ativo.sessao===t.sessao?ativo:null}))
      :h(DiaVazio,{chave,hoje,treinos,agora,abre,rec:chave===hoje?recomendacao(programa,log,agora,null):null}));
}
function DiaVazio({chave,hoje,treinos,agora,abre,rec}){
  if(chave>hoje)return h("h1",null,"Este dia ainda não chegou");
  if(rec){
    const n=nomeSessao(rec.sessao),descansa=rec.status==="descanso";
    return h(Fragment,null,h("h1",null,descansa?"Hoje é descanso":"Ainda sem treino hoje"),
      h("p",{className:"sec",style:{margin:"8px 0 20px"}},(descansa?"O próximo é ":"O treino de hoje é ")+n.titulo+"."),
      h("button",{className:"btn"+(descansa?"":" btn--acao"),onClick:()=>ir(["treino",rec.sessao])},"Ver treino"));
  }
  const antes=treinos.find(t=>diaKey(t.fim)<chave),depois=treinos.filter(t=>diaKey(t.ini)>chave).pop();
  const vai=(t,l)=>t&&h("button",{className:"card entre",style:{width:"100%"},onClick:()=>abre(diaKey(t.ini))},
    h("div",null,h("p",{className:"peq sec"},l+", "+fmtDiaAno(t.ini,agora)),h("h3",{style:{marginTop:2}},nomeSessao(t.sessao).titulo)),h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18})));
  return h(Fragment,null,h("h1",null,"Sem treino neste dia"),
    h("p",{className:"sec",style:{margin:"8px 0 20px"}},antes||depois?"Veja o treino mais próximo.":"Salve uma série e ela aparece aqui."),
    h("div",{className:"pilha",style:{gap:8}},vai(antes,"Antes"),vai(depois,"Depois")));
}

const PLACAR=[["subiu","evoluiu","evoluíram"],["igual","igual","iguais"],["desceu","abaixo","abaixo"]];
function TreinoDoDia({t,treinos,bloco,agora,ativo}){
  const a=useMemo(()=>analisaTreino(t,treinos,bloco,!!ativo),[t,treinos,bloco,!!ativo]),n=nomeSessao(t.sessao);
  const[ed,setEd]=useState(null);
  const pontos=treinos.filter(x=>x.sessao===t.sessao&&x.ini<=t.ini&&x.volume>0).slice(0,10).reverse().map((x,i,l)=>({ts:x.fim,valor:(x.volume/l[0].volume-1)*100}));
  const entre=Math.max(0,t.minutos-a.emSerie),sobre=a.anterior?" sobre "+fmtDiaAno(a.anterior.fim,agora):"";
  const sinal=v=>(v>0?"+":"−")+Math.abs(v);
  const fato=(rotulo,valor,nota,meio)=>h("div",{className:"card"},h("p",{className:"peq sec"},rotulo),h("div",{className:"num valor"},valor),meio,nota&&h("p",{className:"peq ter"},nota));
  return h("article",{style:{marginBottom:40}},
    h("h1",null,n.titulo),
    h("section",{className:"card",style:{marginTop:16}},
      h("h2",null,ativo?"Treino em andamento":a.veredito),
      ativo&&h("p",{className:"sec",style:{marginTop:4}},ativo.feitas+" de "+ativo.total+" séries feitas."),
      a.comparados>0&&h(Fragment,null,
        h("div",{className:"placar","aria-hidden":true},a.movimentos.map(m=>h("i",{key:m.id,className:m.status}))),
        h("div",{className:"legenda"},PLACAR.filter(([s])=>a[s]>0).map(([s,um,varios])=>
          h("span",{key:s},h("span",{className:"placar placar--legenda","aria-hidden":true},h("i",{className:s})),a[s]+" "+(a[s]===1?um:varios))))),
      ativo&&h("button",{className:"btn btn--acao",style:{marginTop:16},onClick:()=>ir(["treino",t.sessao])},"Continuar treino")),
    h("div",{className:"dupla",style:{marginTop:12}},
      fato("Duração",t.minutos?t.minutos+" min":"–",
        a.emSerie>0&&t.minutos?a.emSerie+" min em série, "+entre+" entre elas":a.dMinutos?sinal(a.dMinutos)+" min"+sobre:"",
        a.emSerie>0&&t.minutos>0&&h("div",{className:"tempo","aria-hidden":true},h("i",{style:{flex:Math.max(1,a.emSerie)}}),h("i",{style:{flex:Math.max(1,entre)}}))),
      a.dVolume===null?fato("Repetições",t.reps,"somando todas as séries")
        :fato("Carga total",fmtVariacao(a.dVolume),(a.dVolume?"sobre ":"a ")+fmtDiaAno(a.anterior.fim,agora)),
      fato("Séries",t.series.length,a.planejadas?"de "+a.planejadas+" do plano":""),
      fato("Esforço",t.pse?fmtNum(t.pse):"–",a.alvo?"PSE médio, alvo "+faixa(a.alvo.pMin,a.alvo.pMax):"PSE médio, de 10")),
    !ativo&&a.leituras.length>0&&h("section",{className:"bloco"},h("h2",null,"Como foi"),
      h("div",{className:"lista"},a.leituras.map(l=>h("div",{key:l.titulo,className:"item",style:{display:"block"}},h("h3",null,l.titulo),h("p",{className:"sec",style:{marginTop:4}},l.texto))))),
    h("section",{className:"bloco"},h("h2",null,"O que você fez"),
      h("div",{className:"pilha",style:{gap:8}},a.movimentos.map(m=>h(MovimentoDoDia,{key:m.id,m,agora,editar:setEd})))),
    pontos.length>2&&h("section",{className:"bloco"},h("h2",{style:{marginBottom:4}},"Evolução da carga total"),
      h("p",{className:"sec",style:{marginBottom:12}},"Quanto mudou desde "+fmtDiaAno(pontos[0].ts,agora)+", contando peso e repetições."),
      h("div",{className:"card"},h(GraficoLinha,{pontos,formato:v=>Math.round(v)?fmtVariacao(v):"0%",rotulo:"Evolução da carga total de "+n.titulo}))),
    ed&&h(EditorSerie,{serie:ed,fechar:()=>setEd(null)}));
}
function MovimentoDoDia({m,agora,editar}){
  const p=m.proxima;
  return h("div",{className:"card mov"},
    h("button",{className:"entre",style:{width:"100%",minHeight:44},onClick:()=>ir(["coach","movimento",String(m.id)])},
      h("h3",null,m.nome),h("span",{className:"mov__marca "+m.status},m.texto)),
    h("div",{className:"series",style:{marginTop:2}},m.series.map(e=>h("button",{key:e.id,className:"serie","aria-label":"Corrigir "+textoSerie(e)+", PSE "+e.pse,onClick:()=>editar(e)},textoSerie(e),h("small",null,"PSE "+e.pse)))),
    m.antes&&h("p",{className:"peq sec",style:{marginTop:10}},"Em "+fmtDiaAno(m.antes.ts,agora)+": "+textoSeries(m.antes.series)),
    p&&h("div",{className:"mov__prox"},
      h("p",{style:{fontWeight:600}},"Na próxima: "+(p.carga>0?fmtKg(p.carga)+" × ":"")+p.reps),
      h("p",{className:"peq sec",style:{marginTop:2}},p.motivo)));
}
