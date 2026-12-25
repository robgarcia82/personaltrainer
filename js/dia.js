// O dia: aberto pelo calendário. O que foi feito, como foi e o que mudar; nos que ainda vêm, o que está programado.
function dataDe(chave){const[a,m,d]=chave.split("-").map(Number);return new Date(a,m-1,d);}

function Dia({chave,log,agora,bloco,programa,descanso,encerrados}){
  const treinos=useMemo(()=>agrupaTreinos(log),[log]),data=dataDe(chave),hoje=diaKey(agora);
  const dias=semanaDe(data,log,agora),doDia=treinos.filter(t=>diaKey(t.ini)===chave).reverse();
  const ativo=chave===hoje?treinoAtivo(log,bloco,encerrados,agora):null;
  const correndo=treinoAtivo(log,bloco,encerrados,agora),marcados=useMemo(()=>diasComTreino(programa,log,agora,dias,correndo),[programa,log,dias[0].key,hoje]);
  const abre=k=>{if(k!==chave)ir(["dia",k],true);};
  // Trocar de semana cai no último treino dela; sem treino, no mesmo dia da semana
  const pula=n=>{
    const alvo=addDias(data,7*n),sem=semanaDe(alvo,log,agora),f=sem.filter(d=>d.feito).pop();
    abre(f?f.key:diaKey(sem[0].futuro?alvo:Math.min(+alvo,agora)));
  };
  const ini=dias[0].ts,fim=dias[6].ts,mesmoMes=new Date(ini).getMonth()===new Date(fim).getMonth();
  return h("main",{className:"tela "+(doDia.length?"tela--dia":"tela--luz")},
    mostraVoltar("dia",_passo().de)&&h(Topo,{pai:["coach","treinos"]}),
    // O dedo troca de semana arrastando a faixa; quem usa leitor de tela tem estes dois botões
    h("div",{className:"oculto"},h("span",{role:"status"},(mesmoMes?new Date(ini).getDate():fmtDia(ini))+" a "+fmtDiaAno(fim,agora)),
      h("button",{onClick:()=>pula(-1)},"Semana anterior"),h("button",{disabled:dias[0].futuro,onClick:()=>pula(1)},"Próxima semana")),
    h(Semana,{dias,sel:chave,abre,marcados,pula}),
    doDia.length
      ?doDia.map((t,i)=>h(TreinoDoDia,{key:t.key,data:dias.some(d=>d.hoje)?null:fmtDiaAno(t.ini,agora),seguinte:i>0,t,treinos,log,bloco,agora,ativo:ativo&&ativo.sessao===t.sessao?ativo:null}))
      :chave>=hoje?h(DiaQueVem,{key:chave,chave,log,agora,bloco,descanso,abre,v:previsaoDoDia(programa,log,agora,chave,correndo)})
      :h(DiaVazio,{chave,treinos,agora,abre}));
}
const _nomeDoDia=chave=>DIAS_LONGOS[(dataDe(chave).getDay()+6)%7];
function _quandoE(chave,agora){
  const n=Math.round((dataDe(chave)-addDias(agora,0))/DIA);
  return n<1?"Hoje":n===1?"Amanhã":_nomeDoDia(chave)+", daqui a "+n+" dias";
}
// Um dia que ainda não teve treino, de hoje em diante
const DiaQueVem=q=>h(q.v.descanso?DiaDeDescanso:DiaDeTreino,q);
// A lista é a mesma da tela do treino, com as trocas. Todo cartão abre um exercício; o do corpo, o próximo a fazer
function DiaDeTreino({chave,log,agora,bloco,descanso,v}){
  const s=v.sessao,p=progressoSessao(s,bloco,log,agora),ids=p.linhas.map(l=>l.ex),n=nomeSessao(s),luz=useMemo(()=>{const t=sessaoInfo(s).titulares;return luzDoTreino({movimentos:t?t.map(id=>({id})):ids},_musculosDe);},[s,ids.map(x=>x.id).join()]),vai=x=>ir(["treino",s,String(x.id)]);
  return h("div",{className:"previsto"},
    h("div",{className:"chamada"},h("p",null,_quandoE(chave,agora)),h("h1",null,n.titulo)),
    h("button",{className:"card previsto__treino",onClick:()=>vai(p.proximo||ids[0]),"aria-label":"Começar o treino "+n.titulo},
      h("div",{className:"ob-treinos__cena"},["frente","costas"].map(lado=>h("div",{key:lado},h(Retrato,{luz,lado})))),
      h("div",{className:"ob-treinos__n"},[["treino",ids.length,ids.length===1?"exercício":"exercícios"],["relogio",duracaoEstimada(s,bloco,descanso),"minutos"],["pausa",fmtRelogio(descanso),"descanso"]].map(([icone,x,l])=>
        h("div",{key:l},h("span",{className:"previsto__l"},l),h("span",{className:"num"},x),h(Icone,{nome:icone,t:16}))))),
    h("section",{className:"bloco"},h("h2",null,"O que você irá treinar"),
      h("div",{className:"pecas"},ids.map(x=>h("button",{key:x.id,className:"peca",onClick:()=>vai(x)},
        h("div",{className:"peca__foto"},h(Cena,{ex:x})),
        h("div",{className:"cresce"},h("h3",null,nomeCurto(x.n)),h("p",{className:"peq sec",style:{marginTop:4}},plural(seriesPlanejadas(x,bloco),"série","séries")),
          x.trocaDe&&h("p",{className:"peq ter",style:{marginTop:2}},"No lugar de "+nomeDe(x.trocaDe))),
        h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18})))))));
}
// ── O sono ────────────────────────────────────────────────────────
// Adultos: 7 horas ou mais (AASM), de 7 a 9 (National Sleep Foundation). Profundo de 10 a 20% e REM de 20 a 25%
// (Sleep Foundation). As horas abaixo são essas partes numa noite de 7 a 8 horas.
const FASES=[
  ["rem","REM","1h30 a 2h","De 20 a 25% da noite. É a fase dos sonhos e ajuda a memória."],
  ["leve","Leve","4h a 5h","Mais da metade da noite. Liga uma fase à outra."],
  ["fundo","Profundo","45 min a 1h30","De 10 a 20% da noite. É quando o corpo mais repara os músculos."]];
// Uma noite de 8 horas em 5 ciclos, em minutos: o profundo vem no começo, o REM cresce no fim
const NOITE=[["leve",15],["fundo",30],["leve",35],["rem",10],["leve",15],["fundo",28],["leve",40],["rem",18],["leve",20],["fundo",16],["leve",42],["rem",22],["leve",70],["rem",28],["leve",61],["rem",30]];
function Sono(){
  const[fase,setFase]=useState(null),L=320,linha={rem:0,leve:1,fundo:2},x=h_=>(h_-4)/6*100;let t=0;
  const blocos=NOITE.map(([f,m])=>{const b={f,x:t/480*L,w:m/480*L,y:linha[f]*36};t+=m;return b;});
  return h("section",{className:"bloco"},h("h2",null,"Uma boa noite de sono"),
    h("div",{className:"pilha sono"},
      h("div",{className:"card"},h("div",{className:"num sono__h"},"7 a 8",h("small",null," horas")),
        h("div",{className:"sono__regua","aria-hidden":true},h("i",{style:{left:x(7)+"%",width:x(8)-x(7)+"%"}}),h("i",{className:"ok",style:{left:x(8)+"%",width:x(9)-x(8)+"%"}})),
        h("div",{className:"sono__horas","aria-hidden":true},[4,5,6,7,8,9,10].map(n=>h("span",{key:n,className:n===7||n===8?"on":"",style:{left:x(n)+"%"}},n+"h"))),
        h("p",{className:"peq sec"},"Menos de 7 é pouco para a maioria dos adultos. Até 9 também é normal.")),
      h("div",{className:"card"},h("h3",null,"As fases da noite"),
        h("div",{className:"sono__graf"},
          h("div",{className:"sono__nomes","aria-hidden":true},FASES.map(f=>h("span",{key:f[0]},f[1]))),
          h("div",{className:"cresce"},
            h("svg",{viewBox:"0 0 "+L+" 102",preserveAspectRatio:"none",className:fase?"escolhe":"",role:"img","aria-label":"Exemplo de uma noite de 8 horas: o sono profundo se concentra no começo e o REM aumenta perto de acordar"},
              blocos.slice(1).map((b,i)=>h("path",{key:"l"+i,d:"M"+b.x+" "+(Math.min(b.y,blocos[i].y)+15)+"V"+(Math.max(b.y,blocos[i].y)+15)})),
              blocos.map((b,i)=>h("rect",{key:i,className:"fase--"+b.f+(fase===b.f?" on":""),x:b.x,y:b.y,width:b.w,height:30,rx:Math.min(5,b.w/2)}))),
            h("div",{className:"sono__eixo","aria-hidden":true},["0h","2h","4h","6h","8h"].map(n=>h("span",{key:n},n))))),
        h("div",{className:"sono__fases"},FASES.map(([id,nome,tempo,texto])=>h("button",{key:id,"aria-pressed":fase===id,onClick:()=>{vibra(8);setFase(fase===id?null:id);}},
          h("i",{className:"fase--"+id}),h("div",{className:"cresce"},h("div",{className:"entre"},h("strong",null,nome),h("span",{className:"num"},tempo)),h("p",{className:"peq sec"},texto))))),
        h("p",{className:"peq ter",style:{marginTop:14}},"Exemplo de uma noite de 8 horas. Varia com a pessoa e com a idade."))));
}
const LUA="M22 58A96 96 0 1 0 202 40A5 5 0 0 0 193 40A100 100 0 0 1 31 56A5 5 0 0 0 22 58Z";
// Dia de folga: o Coach dorme no colo da lua. Um toque acorda, e ele volta a dormir
function DiaDeDescanso({chave,agora,abre,v}){
  const[acordou,setAcordou]=useState(0),p=v.proximo&&nomeSessao(v.proximo);
  useEffect(()=>{if(!acordou)return;const t=setTimeout(()=>setAcordou(0),1900);return()=>clearTimeout(t);},[acordou]);
  return h("div",{className:"previsto"},
    h("button",{className:"soneca"+(acordou?" acordou":""),"aria-label":"Acordar o Coach",onClick:()=>{vibra(10);setAcordou(x=>x+1);}},
      h("svg",{className:"soneca__ceu",viewBox:"0 0 353 250",preserveAspectRatio:"xMidYMin slice","aria-hidden":true},
        [[46,52,2],[98,28,1.5],[150,60,1.5],[222,34,2],[250,92,1.5],[70,108,1.5],[326,128,2]].map(([cx,cy,r],i)=>h("circle",{key:i,cx,cy,r,fill:"#E6EBD6",style:{animationDelay:i*.7+"s"}}))),
      h("div",{className:"soneca__cama","aria-hidden":true},
        h("div",{className:"soneca__z"},[0,1,2].map(i=>h("b",{key:i,style:{animationDelay:i*1.3+"s"}},"z"))),
        h("div",{key:acordou,className:"soneca__bicho"+(acordou?" pulou":"")},h(Bichinho,{humor:acordou?"ouve":"dorme",tam:126})),
        h("svg",{className:"soneca__lua",viewBox:"0 0 224 180"},
          h("defs",null,
            h("radialGradient",{id:"lua-luz",gradientUnits:"userSpaceOnUse",cx:70,cy:96,r:150},[[0,"#FFFFF4"],[.45,"#E3E8D2"],[1,"#8E9580"]].map(([offset,stopColor])=>h("stop",{key:offset,offset,stopColor}))),
            h("clipPath",{id:"lua-forma"},h("path",{d:LUA}))),
          h("path",{d:LUA,fill:"url(#lua-luz)"}),
          h("path",{d:"M40 68A100 100 0 0 0 186 53",fill:"none",stroke:"#FFFFFA",strokeWidth:3,strokeLinecap:"round",opacity:.7}),
          h("g",{clipPath:"url(#lua-forma)"},
            [[62,140,9],[92,160,5],[152,146,11],[182,112,6],[34,104,5]].map(([cx,cy,r])=>h("g",{key:cx},h("circle",{cx,cy,r,fill:"#8B927B",opacity:.42}),h("circle",{cx:cx+r*.16,cy:cy+r*.2,r:r*.84,fill:"#DDE2CB",opacity:.75}))))))),
    h("div",{className:"chamada"},h("p",null,_quandoE(chave,agora)),h("h1",null,"Dia de descanso")),
    h("p",{className:"sec soneca__texto"},v.adiantado?"Você adiantou este treino para "+(v.adiantado===diaKey(agora)?"hoje":_nomeDoDia(v.adiantado).toLowerCase())+", então o dia ficou livre. Durma de 7 a 8 horas.":"O músculo cresce enquanto você descansa. Durma de 7 a 8 horas."),
    p&&h("button",{className:"card entre",style:{width:"100%"},onClick:()=>abre(v.quando)},
      h("div",null,h("p",{className:"peq sec"},"Próximo treino, "+_quandoE(v.quando,agora).split(",")[0].toLowerCase()),h("h3",{style:{marginTop:2}},p.titulo)),h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18}))),
    h(Sono,null));
}
function DiaVazio({chave,treinos,agora,abre}){
  const antes=treinos.find(t=>diaKey(t.fim)<chave),depois=treinos.filter(t=>diaKey(t.ini)>chave).pop();
  const vai=(t,l)=>t&&h("button",{className:"card entre",style:{width:"100%"},onClick:()=>abre(diaKey(t.ini))},
    h("div",null,h("p",{className:"peq sec"},l+", "+fmtDiaAno(t.ini,agora)),h("h3",{style:{marginTop:2}},nomeSessao(t.sessao).titulo)),h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18})));
  return h(Fragment,null,h("div",{className:"chamada",style:{marginBottom:0}},h("p",null,_nomeDoDia(chave)+", "+fmtDiaAno(+dataDe(chave),agora)),h("h1",null,"Sem treino neste dia")),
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
function CorpoDoTreino({t,data,titulo,num,un,nota,classe}){
  const luz=useMemo(()=>luzDoTreino(t,_musculosDe),[t]);
  return h("section",{className:"corpo corpo--dia "+(classe||"")},
    h("div",{className:"corpo__cena"},h(Corpo,{grupo:vistaDoTreino(luz),luz,rotulo:"os músculos deste treino"})),
    h("div",{className:"corpo__texto"},data&&h("p",{className:"sec"},data),h("h1",null,titulo),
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
// `data` só vem fora desta semana, quando os números da faixa não dizem o mês
function TreinoDoDia({data,t,treinos,log,bloco,agora,ativo,seguinte}){
  const a=useMemo(()=>analisaTreino(t,treinos,bloco,!!ativo),[t,treinos,bloco,!!ativo]),n=nomeSessao(t.sessao);
  const[ed,setEd]=useState(null);
  const ev=useMemo(()=>progressaoDaFicha(t.movimentos,log.filter(e=>e.ts<=t.fim)),[t,log]);
  const leituras=a.leituras.filter(l=>!l.recorde);
  const[num,un,nota]=ativo?[ativo.feitas,"de "+ativo.total,"séries feitas"]:resumoDoDia(t,a);
  return h("article",{style:{marginBottom:40}},
    h(CorpoDoTreino,{t,data,titulo:n.titulo,num,un,nota,classe:seguinte?"corpo--meio":""}),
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
