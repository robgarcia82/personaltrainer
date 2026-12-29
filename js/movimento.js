// A história de um exercício: o movimento em 3D, a curva da carga, as marcas batidas e cada treino.
// Uma anilha por carga nova, maior a cada marca; tocar abre o dia em que ela saiu.
function Marcas({marcos,comCarga}){
  const ref=useRef(null),mx=marcos[marcos.length-1].valor;
  useLayoutEffect(()=>{const e=ref.current;if(e)e.scrollLeft=e.scrollWidth;},[marcos.length]);// começa na mais recente
  return h("section",{className:"bloco"},
    h("div",{className:"entre titulo-lado"},h("h2",null,"Suas marcas"),h("span",{className:"peq sec"},comCarga==="min"?"minutos num treino":comCarga?"cargas que você já levantou":"repetições numa série")),
    h("div",{className:"anilhas",ref},marcos.map((m,i)=>{const t=Math.max(60,Math.round(104*m.valor/mx)),atual=i===marcos.length-1;
      return h("button",{key:m.ts,className:atual?"atual":"",onClick:()=>ir(["dia",m.dia]),"aria-label":fmtMarca(m.valor,comCarga)+" em "+fmtDia(m.ts)+". Ver o treino"},
        h("span",{className:"anilha",style:{width:t,height:t,fontSize:Math.max(17,t*.25)}},h("b",null,fmtNum(m.valor))),
        h("span",{className:"peq"},fmtDia(m.ts)));})));
}
// Meio arco com dez partes, uma por ponto da escala de esforço
function Arco({valor}){
  const P=(g,r)=>(60-r*Math.cos(g)).toFixed(1)+" "+(58-r*Math.sin(g)).toFixed(1),passo=Math.PI/10;
  return h("svg",{className:"arco",viewBox:"0 0 120 62","aria-hidden":true},Array.from({length:10},(_,i)=>
    h("path",{key:i,className:i<Math.round(valor)?"on":"",d:"M"+P(i*passo+.045,50)+"A50 50 0 0 1 "+P((i+1)*passo-.045,50)})));
}
function Ritmo({d,agora}){
  const semanas=semanasDoMovimento(d.dias,agora,12),teto=Math.max(2,...semanas),u=d.dias[0],noTotal=semanas.reduce((a,b)=>a+b,0);
  return h("div",{className:"dupla",style:{marginTop:32}},
    h("div",{className:"card graf"},h("p",{className:"peq sec"},"Frequência"),
      h("div",{className:"num"},noTotal,h("small",null,noTotal===1?" treino":" treinos")),h("p",{className:"peq ter"},"em 12 semanas"),
      h("div",{className:"semanas","aria-hidden":true},semanas.map((n,i)=>h("span",{key:i},Array.from({length:teto},(_,k)=>h("i",{key:k,className:k<n?"on":""})))))),
    h("div",{className:"card graf"},h("p",{className:"peq sec"},"Esforço"),
      h("div",{className:"num"},u.pse?fmtNum(u.pse):"–",h("small",null," PSE")),h("p",{className:"peq ter"},"média em "+fmtDia(u.ini)),
      h(Arco,{valor:u.pse||0})));
}
// Uma coluna por série, da altura das repetições (`teto` enche a coluna). Tocar corrige
function ColunasSeries({series,teto,editar}){
  if(series.some(ehCardio))return h("div",{className:"sessao__series"},series.map(e=>h("button",{key:e.id,onClick:()=>editar(e),"aria-label":"Corrigir "+textoSerie(e)+", PSE "+e.pse},
    h("b",null,fmtNum(e.minutos)),h("span",{"aria-hidden":true},h("i",{style:{height:Math.max(10,Math.min(1,Number(e.minutos)/45)*100)+"%"}})),
    Number(e.km)>0&&h("small",null,fmtNum(e.km)+" km"),h("small",null,"PSE "+(e.pse||"–")))));
  const mesma=series.every(e=>Number(e.carga)===Number(series[0].carga));
  return h("div",{className:"sessao__series"},series.map(e=>h("button",{key:e.id,onClick:()=>editar(e),"aria-label":"Corrigir "+textoSerie(e)+", PSE "+e.pse},
    h("b",null,Number(e.reps)||"?"),h("span",{"aria-hidden":true},h("i",{style:{height:Math.max(10,Math.min(1,(Number(e.reps)||0)/teto)*100)+"%"}})),
    !mesma&&h("small",null,fmtNum(e.carga)+(series.length>4?"":" kg")),h("small",null,"PSE "+(e.pse||"–")))));
}
// Um treino: a carga em destaque e as séries
function TreinoDoMovimento({t,comCarga,teto,recorde,agora,editar}){
  const m=t.movimentos[0];
  return h("div",{className:"card sessao toca"+(recorde?" sessao--nova":"")},
    h("button",{className:"toca__alvo sessao__topo",onClick:()=>ir(["dia",diaKey(t.ini)]),"aria-label":fmtDiaAno(t.ini,agora)+", "+nomeSessao(t.sessao).titulo+", "+fmtMarca(m[_campo(comCarga)],comCarga)+(recorde?", nova marca":"")+". Ver o treino"},
      h("strong",null,fmtDiaAno(t.ini,agora)),h("span",{className:"peq sec cresce"},nomeSessao(t.sessao).titulo),h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18}))),
    h("div",{className:"sessao__corpo"},
      h("div",{className:"sessao__marca"},h("div",{className:"num"},fmtNum(m[_campo(comCarga)]),h("small",null," "+unidade(comCarga))),
        recorde&&h("span",{className:"chip"},"Nova marca")),
      h(ColunasSeries,{series:t.series,teto,editar})));
}
function Movimento({id,log,agora}){
  const ex=EX.find(x=>x.id===id),d=useMemo(()=>historicoMovimento(id,log),[id,log]),marcos=useMemo(()=>marcosDe(d.pontos),[d]);
  const[ed,setEd]=useState(null),[sel,setSel]=useState(null),[max,setMax]=useDoPasso("max",6);
  const nome=ex?ex.n:(d.dias[0]&&d.dias[0].series[0].exerciseName)||"Exercício";
  const p=d.pontos,fim=p.length-1,i=sel===null||sel>fim?fim:sel,q=p[i],ganho=p.length?num1(p[fim].valor-p[0].valor):0;
  const vs=p.map(x=>x.valor),mn=Math.min(...vs),mx=Math.max(...vs),teto=Math.max(1,...d.dias.flatMap(t=>t.series.map(e=>Number(e.reps)||0)));
  const batidas=new Set(marcos.slice(1).map(m=>m.ts)),volta=()=>voltar(["coach","movimentos"]);
  return h("main",{className:"tela"},
    ex?h(Palco,{ex,classe:"palco--ex",controles:true,barra:h("button",{className:"vidro","aria-label":"Voltar",onClick:volta},h(Icone,{nome:"voltar"}))}):h(Topo,{pai:["coach","movimentos"]}),
    h("h1",null,nome),ex&&h("p",{className:"sec",style:{marginTop:6}},ex.m.replace(/ — /g,", ")),
    !d.dias.length&&h("p",{className:"sec",style:{marginTop:20}},"Você ainda não registrou este exercício. Salve uma série e a evolução aparece aqui."),
    q&&h("div",{className:"feitio","aria-live":"polite"},
      h("div",null,h("div",{className:"num"},fmtNum(q.valor),h("small",null,unidade(d.comCarga))),
        h("p",{className:i===fim&&ganho>0?"graf__ganho":"sec"},i<fim?"agora, "+cola(fmtMarca(p[fim].valor,d.comCarga)):p.length<2?"primeiro treino":ganho?cola(fmtGanho(ganho,d.comCarga))+" desde "+cola(fmtDia(p[0].ts)):"igual desde "+cola(fmtDia(p[0].ts)))),
      h("div",{className:"feitio__dia"},h("strong",null,fmtDiaAno(q.ts,agora)),h("p",{className:"sec"},d.comCarga==="min"?textoSeries(q.series):q.series.map(e=>Number(e.reps)||"?").join(", ")+" reps"))),
    p.length>1&&h(Curva,{pontos:p,i,mudar:setSel,rotulo:({min:"Mais minutos",kg:"Maior carga",reps:"Mais repetições"})[unidade(d.comCarga)]+" por treino",piso:Math.max(0,mn-Math.max((mx-mn)*.3,mx*.08))}),
    marcos.length>1&&h(Marcas,{marcos:marcos.slice(-12),comCarga:d.comCarga}),
    d.dias.length>0&&h(Ritmo,{d,agora}),
    d.dias.length>0&&h("section",{className:"bloco"},h("div",{className:"entre titulo-lado"},h("h2",null,"Treinos"),h("span",{className:"peq sec"},plural(d.totalSeries,"série","séries")+" no total")),
      h("div",{className:"sessoes"},d.dias.slice(0,max).map(t=>h(TreinoDoMovimento,{key:t.key,t,comCarga:d.comCarga,teto,recorde:batidas.has(t.fim),agora,editar:setEd}))),
      d.dias.length>max&&h("button",{className:"btn btn--texto btn--link",onClick:()=>setMax(max+12)},"Mostrar mais treinos")),
    ed&&h(EditorSerie,{serie:ed,fechar:()=>setEd(null)}));
}
