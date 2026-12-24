// O dia: aberto pelo calendário. O que foi feito, como foi e o que mudar.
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
  return h("main",{className:"tela "+(doDia.length?"tela--dia":"tela--luz")},
    h(Topo,{pai:["treino"],titulo:(mesmoMes?new Date(ini).getDate():fmtDia(ini))+" a "+fmtDiaAno(fim,agora)},
      h("button",{className:"btn-ic","aria-label":"Semana anterior",onClick:()=>pula(-1)},h(Icone,{nome:"voltar",t:18})),
      h("button",{className:"btn-ic","aria-label":"Próxima semana",disabled:dias.some(d=>d.hoje||d.futuro),onClick:()=>pula(1)},h(Icone,{nome:"avancar",t:18}))),
    h(Semana,{dias,sel:chave,abre}),
    doDia.length
      ?doDia.map((t,i)=>h(TreinoDoDia,{key:t.key,seguinte:i>0,t,treinos,log,bloco,agora,ativo:ativo&&ativo.sessao===t.sessao?ativo:null}))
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

// ── O treino feito ────────────────────────────────────────────────
// De que lado e de que altura ver o corpo: onde está a maior parte do treino
function vistaDoTreino(luz){
  const soma=l=>l.reduce((a,m)=>a+(luz[m]||0),0),ms=Object.keys(luz),perna=ms.some(m=>_DE_PERNA.includes(m)),tronco=ms.some(m=>m!=="abdomen"&&!_DE_PERNA.includes(m));
  return perna?(tronco?"Todos":"Pernas"):soma(_DE_COSTAS)>soma(ms)/2?"TroncoCostas":"TroncoFrente";
}
// O corpo com os músculos do treino acesos e, ao lado, o número que resume o dia
function CorpoDoTreino({t,titulo,num,un,nota,classe}){
  const luz=useMemo(()=>luzDoTreino(t,_musculosDe),[t]);
  return h("section",{className:"corpo corpo--dia "+(classe||"")},
    h("div",{className:"corpo__cena"},h(Corpo,{grupo:vistaDoTreino(luz),luz,rotulo:"os músculos deste treino"})),
    h("div",{className:"corpo__texto"},h("h1",null,titulo),
      h("div",{className:"num"},num,h("small",null,un)),h("p",{className:"sec"},nota)));
}
const PLACAR=[["subiu","evoluiu","evoluíram"],["igual","igual","iguais"],["desceu","abaixo","abaixo"]];
function Placar({a}){
  const partes=PLACAR.filter(([s])=>a[s]>0);
  if(!a.comparados)return h("p",{className:"recado"},a.veredito);
  return h("div",null,h("h2",null,a.veredito),
    h("div",{className:"placar","aria-hidden":true},a.movimentos.map(m=>h("i",{key:m.id,className:m.status}))),
    partes.length>1&&h("div",{className:"legenda"},partes.map(([s,um,varios])=>
      h("span",{key:s},h("span",{className:"placar placar--legenda","aria-hidden":true},h("i",{className:s})),a[s]+" "+(a[s]===1?um:varios)))));
}
// As marcas batidas no dia, uma anilha cada
function MarcasNovas({recordes}){
  return h("section",{className:"bloco"},h("div",{className:"entre titulo-lado"},h("h2",null,recordes.length===1?"Marca nova":"Marcas novas"),h("span",{className:"peq sec"},plural(recordes.length,"recorde","recordes"))),
    h("div",{className:"anilhas anilhas--novas"},recordes.map(r=>h("button",{key:r.id,onClick:()=>ir(["coach","movimento",String(r.id)]),"aria-label":r.nome+", "+fmtMarca(r.para,r.comCarga)+", antes "+fmtMarca(r.de,r.comCarga)+". Ver evolução"},
      h("span",{className:"anilha anilha--nova"},h("b",null,fmtNum(r.para),h("small",null,r.comCarga?"kg":"reps"))),
      h("span",{className:"peq graf__ganho"},"+"+fmtNum(r.para-r.de)),h("span",{className:"peq anilhas__nome"},nomeCurto(r.nome))))));
}
// O treino do começo ao fim: cada traço é uma série, e o tom muda quando muda o exercício
function Duracao({t,emSerie}){
  const l=linhaDoTempo(t),hora=ts=>{const d=new Date(ts);return d.getHours()+":"+String(d.getMinutes()).padStart(2,"0");};
  if(!t.minutos||!l.length)return null;
  return h("div",{className:"card"},h("p",{className:"peq sec"},"Duração"),
    h("div",{className:"entre",style:{alignItems:"baseline"}},h("div",{className:"num valor"},t.minutos,h("small",null," min")),
      emSerie>0&&h("p",{className:"peq ter"},emSerie+" min em série")),
    h("div",{className:"ritmo","aria-hidden":true},l.map((s,k)=>h("i",{key:k,className:s.i%2?"outro":"",style:{left:s.x*100+"%",width:Math.max(1.4,s.w*100)+"%"}}))),
    h("div",{className:"entre peq ter"},h("span",null,hora(t.ini)),h("span",null,hora(t.fim))));
}
function SeriesEsforco({t,a}){
  const teto=Math.max(...t.movimentos.map(m=>m.series.length));
  return h("div",{className:"dupla",style:{marginTop:12}},
    h("div",{className:"card graf"},h("p",{className:"peq sec"},"Séries"),
      h("div",{className:"num"},t.series.length,a.planejadas>0&&h("small",null," de "+a.planejadas)),h("p",{className:"peq ter"},plural(t.reps,"repetição","repetições")),
      h("div",{className:"semanas","aria-hidden":true},t.movimentos.map(m=>h("span",{key:m.id},Array.from({length:teto},(_,k)=>h("i",{key:k,className:k<m.series.length?"on":""})))))),
    h("div",{className:"card graf"},h("p",{className:"peq sec"},"Esforço"),
      h("div",{className:"num"},t.pse?fmtNum(t.pse):"–",h("small",null," PSE")),h("p",{className:"peq ter"},a.alvo&&a.alvo.pMax?"alvo de "+faixa(a.alvo.pMin,a.alvo.pMax):"média, de 10"),
      h(Arco,{valor:t.pse||0})));
}
// Um exercício do treino: o que saiu, contra a última vez, e o que fazer na próxima
function MovimentoDoDia({m,agora,editar}){
  const p=m.proxima,ex=EX.find(x=>x.id===m.id),comCarga=m.carga>0,antes=m.antes&&m.antes.series;
  const teto=Math.max(12,...m.series.map(e=>Number(e.reps)||0)),marca=l=>{const c=Math.max(...l.map(e=>Number(e.carga)||0));return c>0?fmtKg(c):plural(Math.max(...l.map(e=>Number(e.reps)||0)),"rep","reps");};
  return h("div",{className:"card sessao toca"+(m.status==="subiu"?" sessao--nova":"")},
    h("button",{className:"toca__alvo sessao__topo",onClick:()=>ir(["coach","movimento",String(m.id)]),"aria-label":m.nome+", "+m.texto+". Ver evolução"},
      h("div",{className:"peca__foto"},ex&&h(Cena,{ex})),
      h("div",{className:"cresce sessao__nome"},h("h3",null,nomeCurto(m.nome)),h("span",{className:"mov__marca "+m.status},m.texto)),
      h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18}))),
    h("div",{className:"sessao__corpo"},
      h("div",{className:"sessao__marca"},h("div",{className:"num"},fmtNum(comCarga?m.carga:m.reps),h("small",null,comCarga?" kg":" reps")),
        antes&&h("p",{className:"peq ter"},marca(antes)+" em "+cola(fmtDiaAno(m.antes.ts,agora)))),
      h(ColunasSeries,{series:m.series,teto,editar})),
    p&&h("div",{className:"sessao__prox"},
      h("div",{className:"entre"},h("span",{className:"sec"},"Na próxima"),h("strong",null,(p.carga>0?fmtKg(p.carga)+" × ":"")+p.reps)),
      p.muda!==0&&h("p",{className:"peq ter"},p.motivo)));
}
function EvolucaoDaFicha({ev,titulo,agora}){
  const[sel,setSel]=useState(null),p=ev.pontos,fim=p.length-1,i=sel===null||sel>fim?fim:sel,v=num1(p[i].valor);
  return h("section",{className:"bloco"},h("h2",null,"Evolução da ficha"),
    h("div",{className:"feitio","aria-live":"polite",style:{marginTop:14}},
      h("div",null,h("div",{className:"num",style:{fontSize:44}},(v>0?"+":v<0?"−":"")+fmtNum(Math.abs(v)),h("small",null,ev.comCarga?"kg":"reps")),
        h("p",{className:"sec"},"em média, por exercício")),
      h("div",{className:"feitio__dia"},h("strong",null,fmtDiaAno(p[i].ts,agora)),h("p",{className:"sec"},"desde "+fmtDia(p[0].ts)))),
    h(Curva,{pontos:p,i,mudar:setSel,rotulo:"Evolução de "+titulo}));
}
function TreinoDoDia({t,treinos,log,bloco,agora,ativo,seguinte}){
  const a=useMemo(()=>analisaTreino(t,treinos,bloco,!!ativo),[t,treinos,bloco,!!ativo]),n=nomeSessao(t.sessao);
  const[ed,setEd]=useState(null);
  const ev=useMemo(()=>progressaoDaFicha(t.movimentos,log.filter(e=>e.ts<=t.fim)),[t,log]);
  const leituras=a.leituras.filter(l=>!l.recorde);
  const[num,un,nota]=ativo?[ativo.feitas,"de "+ativo.total,"séries feitas"]:resumoDoDia(t,a);
  return h("article",{style:{marginBottom:40}},
    h(CorpoDoTreino,{t,titulo:n.titulo,num,un,nota,classe:seguinte?"corpo--meio":""}),
    ativo?h("button",{className:"btn btn--acao",onClick:()=>ir(["treino",t.sessao])},"Continuar treino"):h(Placar,{a}),
    !ativo&&a.recordes.length>0&&h(MarcasNovas,{recordes:a.recordes}),
    h("div",{style:{marginTop:32}},h(Duracao,{t,emSerie:a.emSerie}),h(SeriesEsforco,{t,a})),
    !ativo&&leituras.length>0&&h("section",{className:"bloco"},h("h2",null,"Como foi"),
      h("div",{className:"lista"},leituras.map(l=>h("div",{key:l.titulo,className:"item",style:{display:"block"}},h("h3",null,l.titulo),h("p",{className:"sec",style:{marginTop:4}},l.texto))))),
    h("section",{className:"bloco"},h("h2",null,"O que você fez"),
      h("div",{className:"sessoes"},a.movimentos.map(m=>h(MovimentoDoDia,{key:m.id,m,agora,editar:setEd})))),
    ev.pontos.length>2&&h(EvolucaoDaFicha,{ev,titulo:n.titulo,agora}),
    ed&&h(EditorSerie,{serie:ed,fechar:()=>setEd(null)}));
}
// O número do alto: quanto a carga subiu; senão, quantas séries
function resumoDoDia(t,a){
  return a.dCarga>0?["+"+fmtNum(a.dCarga),"kg","por exercício, em média"]
    :[t.series.length,t.series.length===1?"série":"séries",plural(t.reps,"repetição","repetições")];
}
