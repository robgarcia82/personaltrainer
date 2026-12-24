// Coach: as abas e a tela de um movimento. Cada aba tem seu arquivo: conversa, calendario, evolucao e plano.
function DetalheTreino({t}){
  const[ed,setEd]=useState(null);
  return h(Fragment,null,
    h("div",{className:"lista"},t.movimentos.map(m=>h("div",{key:m.id,className:"item toca",style:{display:"block"}},
      h("button",{className:"entre toca__alvo",style:{width:"100%",minHeight:44},onClick:()=>ir(["coach","movimento",String(m.id)])},h("h3",null,m.nome),h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18}))),
      h("div",{className:"series",style:{marginTop:2}},m.series.map(e=>h(ChipSerie,{key:e.id,e,editar:setEd})))))),
    ed&&h(EditorSerie,{serie:ed,fechar:()=>setEd(null)}));
}
function Vazio(){
  return h("div",{className:"card toca"},h("h3",null,"Nenhum treino salvo ainda"),h("p",{className:"sec",style:{margin:"6px 0 16px"}},"Salve uma série e ela aparece aqui, com a evolução de cada exercício."),
    h("button",{className:"btn toca__alvo",onClick:()=>ir(["treino"])},"Escolher treino"));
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
        h("div",{className:"series"},t.series.map(e=>h(ChipSerie,{key:e.id,e,editar:setEd}))))))),
    ed&&h(EditorSerie,{serie:ed,fechar:()=>setEd(null)}));
}
function Coach(p){
  const{aba,log,agora,programa,bloco}=p,a=["treinos","movimentos","guia"].includes(aba)?aba:"conversa";
  return h("main",{className:"tela"+(a==="conversa"?" tela--papo":a==="movimentos"&&log.length?" tela--evo":" tela--luz")},
    h("h1",{style:{marginBottom:16}},"Coach"),
    h("div",{style:{marginBottom:16}},h(Segmentado,{rotulo:"Seção",opcoes:[["conversa","Conversa"],["treinos","Treinos"],["movimentos","Evolução"],["guia","Plano"]],valor:a,mudar:x=>ir(["coach",x],true)})),
    a==="conversa"?h(Conversa,p):a==="treinos"?h(AbaTreinos,{log,agora}):a==="movimentos"?h(AbaMovimentos,{log,agora}):h(AbaPlano,{programa,bloco,log,agora}));
}
