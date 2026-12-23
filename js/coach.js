// Coach: conversa (conversa.js), histórico de treinos, evolução por movimento e o guia do plano.
function DetalheTreino({t}){
  const[ed,setEd]=useState(null);
  return h(Fragment,null,
    h("div",{className:"lista"},t.movimentos.map(m=>h("div",{key:m.id,className:"item toca",style:{display:"block"}},
      h("button",{className:"entre toca__alvo",style:{width:"100%",minHeight:44},onClick:()=>ir(["coach","movimento",String(m.id)])},h("h3",null,m.nome),h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18}))),
      h("div",{className:"series",style:{marginTop:2}},m.series.map(e=>h("button",{key:e.id,className:"serie","aria-label":"Corrigir "+textoSerie(e)+", PSE "+e.pse,onClick:()=>setEd(e)},textoSerie(e),h("small",null,"PSE "+e.pse))))))),
    ed&&h(EditorSerie,{serie:ed,fechar:()=>setEd(null)}));
}
function CartaoTreino({t,treinos,aberto,agora}){
  const[ab,setAb]=useState(aberto),n=nomeSessao(t.sessao),com=ab?comentariosDo(t,treinos):[];
  return h("article",{className:"dobra"},
    h("button",{"aria-expanded":ab,onClick:()=>setAb(!ab),style:{padding:"14px 16px"}},
      h("div",{className:"cresce"},h("div",{className:"entre"},h("h3",null,n.titulo),h("span",{className:"peq sec"},fmtDiaAno(t.fim,agora))),
        h("p",{className:"peq sec",style:{marginTop:4,fontWeight:400}},[plural(t.series.length,"série","séries"),t.minutos?t.minutos+" min":null,plural(t.reps,"repetição","repetições"),t.pse?"PSE "+fmtNum(t.pse):null].filter(Boolean).join(", "))),
      h(Icone,{nome:"baixo",t:18})),
    ab&&h("div",{style:{padding:"0 0 4px"}},
      com.length>0&&h("div",{className:"sec pilha",style:{padding:"0 16px 12px",gap:6}},com.map((c,i)=>h("p",{key:i},c))),
      h(DetalheTreino,{t})));
}
function AbaTreinos({log,agora}){
  const treinos=useMemo(()=>agrupaTreinos(log),[log]),[max,setMax]=useState(10);
  if(!treinos.length)return h(Vazio,null);
  return h("div",{className:"pilha"},
    treinos.slice(0,max).map((t,i)=>h(CartaoTreino,{key:t.key,t,treinos,aberto:i===0,agora})),
    treinos.length>max&&h("button",{className:"btn",onClick:()=>setMax(max+20)},"Mostrar mais ("+(treinos.length-max)+")"));
}
function Vazio(){
  return h("div",{className:"card toca"},h("h3",null,"Nenhum treino salvo ainda"),h("p",{className:"sec",style:{margin:"6px 0 16px"}},"Salve uma série e ela aparece aqui, com a evolução de cada exercício."),
    h("button",{className:"btn toca__alvo",onClick:()=>ir(["treino"])},"Escolher treino"));
}
function AbaMovimentos({log,agora}){
  const lista=useMemo(()=>listaMovimentos(log),[log]),[g,setG]=useState("Todos");
  if(!lista.length)return h(Vazio,null);
  const grupos=["Todos"].concat(Array.from(new Set(lista.map(m=>m.grupo)))),atual=grupos.includes(g)?g:"Todos";
  return h(Fragment,null,
    h("div",{className:"fichas-op",style:{marginBottom:12},role:"group","aria-label":"Grupo muscular"},grupos.map(x=>h("button",{key:x,"aria-pressed":atual===x,onClick:()=>setG(x)},x))),
    h("div",{className:"lista"},lista.filter(m=>atual==="Todos"||m.grupo===atual).map(m=>{
      const u=m.h.pontos[m.h.pontos.length-1];
      return h("button",{key:m.id,className:"item",onClick:()=>ir(["coach","movimento",String(m.id)])},
        h("div",{className:"cresce"},h("h3",null,m.nome),h("p",{className:"peq sec",style:{marginTop:2}},haQuanto(m.ts,agora)+", "+plural(m.h.dias.length,"treino","treinos"))),
        h(Faisca,{valores:m.h.pontos.map(p=>p.valor),larg:56,alt:26}),
        h("div",{className:"num",style:{fontSize:18,minWidth:58,textAlign:"right"}},u?fmtMarca(u.valor,m.h.comCarga):"–"));})));
}
function Movimento({id,log,agora}){
  const ex=EX.find(x=>x.id===id),d=useMemo(()=>historicoMovimento(id,log),[id,log]),[ed,setEd]=useState(null);
  const nome=ex?ex.n:(d.dias[0]&&d.dias[0].series[0].exerciseName)||"Exercício";
  const pr=d.pontos[0],ul=d.pontos[d.pontos.length-1],delta=pr?num1(ul.valor-pr.valor):0;
  return h("main",{className:"tela"},
    h(Topo,{pai:["coach","movimentos"]}),
    h("h1",null,nome),ex&&h("p",{className:"sec",style:{marginTop:6}},ex.m.replace(/ — /g,", ")),
    !d.dias.length&&h("p",{className:"sec",style:{marginTop:20}},"Você ainda não registrou este exercício."),
    d.pontos.length>0&&h("section",{className:"card",style:{marginTop:20}},
      h("p",{className:"sec",style:{marginBottom:10}},d.comCarga?"Maior carga por treino":"Mais repetições por treino"),
      h(GraficoLinha,{pontos:d.pontos,rotulo:nome,formato:v=>fmtMarca(v,d.comCarga)})),
    d.pontos.length>0&&h("div",{className:"card fato",style:{marginTop:12}},
      [[fmtMarca(d.recorde.valor,d.comCarga),"recorde, "+fmtDia(d.recorde.ts)],[(delta>0?"+":delta<0?"−":"")+fmtMarca(Math.abs(delta),d.comCarga),"desde o início"],[d.totalSeries,"séries no total"]].map(([v,l],i)=>
        h("div",{key:i},h("div",{className:"num"},v),h("p",{className:"peq sec"},l)))),
    d.dias.length>0&&h("section",{className:"bloco"},h("h2",null,"Todos os treinos"),
      h("div",{className:"lista"},d.dias.map(t=>h("div",{key:t.key,className:"item toca",style:{display:"block"}},
        h("button",{className:"entre toca__alvo",style:{width:"100%",minHeight:32},onClick:()=>ir(["dia",diaKey(t.ini)])},h("strong",{className:"cresce",style:{fontWeight:600}},fmtDiaAno(t.fim,agora)),h("span",{className:"peq sec"},t.sessao),h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18}))),
        h("div",{className:"series"},t.series.map(e=>h("button",{key:e.id,className:"serie","aria-label":"Corrigir "+textoSerie(e)+", PSE "+e.pse,onClick:()=>setEd(e)},textoSerie(e),h("small",null,"PSE "+e.pse)))))))),
    ed&&h(EditorSerie,{serie:ed,fechar:()=>setEd(null)}));
}
function AbaGuia({programa,bloco}){
  const ciclo=PROGRAMS[programa].cycle;
  return h("div",{className:"pilha"},
    h("section",null,h("h2",{style:{marginBottom:12}},"Ciclo "+PROGRAMS[programa].label),
      h("ol",{className:"lista"},ciclo.map((c,i)=>{const n=c.type==="workout"&&nomeSessao(c.session);
        return h("li",{key:i,className:"item"+(n?" toca":" ter"),style:{minHeight:48}},h("span",{className:"num ter",style:{width:20}},i+1),
          n?h("button",{className:"entre cresce toca__alvo",onClick:()=>ir(["treino",c.session])},h("span",null,n.titulo,n.detalhe&&h("span",{className:"sec"},", "+n.detalhe)),h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18}))):"Descanso");})),
      h("p",{className:"peq ter",style:{marginTop:8}},"O ciclo anda conforme você treina, não pelo dia da semana.")),
    h("section",{className:"bloco"},h("h2",null,"Plano de 12 semanas"),h("div",{className:"pilha",style:{gap:8}},COACH.blocos.map((b,i)=>
      h(Dobra,{key:i,titulo:b.nome.replace(" — ",": ")+(BLOCOS[i]===bloco?" (atual)":""),aberta:BLOCOS[i]===bloco},
        h("p",{className:"sec",style:{marginBottom:10}},b.foco+"."),
        [["Semanas",b.semanas],["Séries",b.series],["Repetições",b.reps],["PSE",b.pse]].map(([l,v])=>h("div",{key:l,className:"entre",style:{padding:"4px 0",alignItems:"baseline"}},h("span",{className:"sec"},l),h("span",{style:{fontWeight:600,textAlign:"right"}},v))))))),
    h("section",{className:"bloco"},h("h2",null,"Quando subir a carga"),h("ul",{className:"card pilha sec"},COACH.progressao.map((r,i)=>h("li",{key:i},r.replace(" → ",": "))))),
    h("section",{className:"bloco"},h("h2",null,"Quanto descansar"),h("div",{className:"lista"},COACH.descanso.map((d,i)=>h("div",{key:i,className:"item entre",style:{minHeight:48}},h("span",null,d.tipo.replace(" — ",", ")),h("strong",{style:{fontWeight:600,whiteSpace:"nowrap"}},d.tempo.replace("s"," s")))))),
    h("section",{className:"bloco"},h("h2",null,"Rumo à barra fixa"),h("div",{className:"pilha",style:{gap:8}},COACH.bonus.map((b,i)=>
      h(Dobra,{key:i,titulo:b.nome},h("ol",{className:"passos"},b.passos.map((p,j)=>h("li",{key:j},h("span",null,p)))),h("p",{style:{marginTop:12}},b.obs+"."))))));
}
function Coach(p){
  const{aba,log,agora,programa,bloco}=p,a=["treinos","movimentos","guia"].includes(aba)?aba:"conversa";
  return h("main",{className:"tela"+(a==="conversa"?" tela--papo":"")},
    h("div",{className:"entre",style:{marginBottom:16}},h("h1",null,"Coach"),h(AcoesTopo,{agora})),
    h("div",{style:{marginBottom:16}},h(Segmentado,{rotulo:"Seção",opcoes:[["conversa","Conversa"],["treinos","Treinos"],["movimentos","Evolução"],["guia","Plano"]],valor:a,mudar:x=>ir(["coach",x],true)})),
    a==="conversa"?h(Conversa,p):a==="treinos"?h(AbaTreinos,{log,agora}):a==="movimentos"?h(AbaMovimentos,{log,agora}):h(AbaGuia,{programa,bloco}));
}
