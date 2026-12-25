// Home: o treino do dia primeiro, a constância e a evolução depois.

function nomeSessao(s){
  const i=sessaoInfo(s),sub=i.sub||s;
  if(i.area!==undefined)return{titulo:sub,detalhe:i.area};// ficha montada pelo app
  if(sub.indexOf(" · ")>=0)return{titulo:s,detalhe:sub.split(" · ").pop()};
  if(s.toLowerCase().indexOf(sub.toLowerCase())>=0)return{titulo:sub,detalhe:""};
  return{titulo:sub,detalhe:s};
}

// Os dias no alto, sete à vista, para arrastar de lado. O que passou abre o que foi feito nele; o que vem, o
// que está programado. O dia aberto fica no meio (na Home, hoje), e a faixa desliza até ele a partir de onde
// estava: Home e tela do dia dividem a mesma posição, guardada em `_faixa`.
let _faixa=null;
function Semana({dias,sel,abre,marcados}){
  const ref=useRef(null),ini=dias[0].ts,n=dias.findIndex(d=>sel?d.key===sel:d.hoje);
  useLayoutEffect(()=>{
    const f=ref.current,li=f.children[Math.max(0,n)],passo=f.children[1].offsetLeft-f.children[0].offsetLeft;
    const meio=li.offsetLeft-(f.clientWidth-li.offsetWidth)/2,pulo=_faixa?Math.round((_faixa.ini-ini)/DIA):99;
    if(Math.abs(pulo)<15)f.scrollLeft=_faixa.x+pulo*passo;
    _faixa={ini,x:f.scrollLeft};
    f.scrollTo({left:meio,behavior:Math.abs(pulo)<15&&!_calmo()?"smooth":"auto"});
  },[n,ini]);
  const marca=d=>marcados.includes(d.key),ponto=d=>marca(d)||(sel&&d.feito);// na tela do dia, o que já foi treinado também leva a bolinha
  return h("ul",{ref,className:"semana"+(sel?" semana--dia":""),"aria-label":"Dias",onScroll:e=>{_faixa={ini,x:e.currentTarget.scrollLeft};}},dias.map(d=>{
    const s=(new Date(d.ts).getDay()+6)%7;
    return h("li",{key:d.key},h("button",{"aria-current":sel===d.key?"date":undefined,onClick:()=>abre(d.key),
        className:(d.feito?"feito ":"")+(d.hoje?"hoje ":"")+(!d.feito&&!d.hoje&&!d.futuro?"passou":"")+(ponto(d)?" marcado":""),
        "aria-label":DIAS_LONGOS[s]+", "+d.num+" de "+MESES_LONGOS[new Date(d.ts).getMonth()].toLowerCase()+(d.hoje?", hoje":"")+(d.feito?", treino feito":marca(d)?", dia de treino":"")},
      h("small",null,DIAS_CURTOS[s]),h("span",null,d.feito&&!sel?h(Icone,{nome:"certo",t:20}):d.num)));}));
}
// O treino do dia numa cena só: a semana no alto, a pessoa treinando e, sobre ela, o nome e o botão
function CenaDeHoje({s,exs,ativo,bloco,descanso,semana}){
  const n=exerciciosDa(s).length;
  return h("section",{className:"palco heroi toca"},
    h("div",{className:"palco__cena"},h(Rodizio,{key:s+exs.map(x=>x.id),exs})),semana,
    h("div",{className:"heroi__pe"},
      h("div",{className:"cresce"},h("h1",null,nomeSessao(s).titulo),
        h("p",{className:"sec"},ativo?ativo.feitas+" de "+ativo.total+" séries, faltam "+Math.max(5,Math.round((ativo.total-ativo.feitas)*(descanso+40)/300)*5)+" min"
          :plural(n,"exercício","exercícios")+", cerca de "+duracaoEstimada(s,bloco,descanso)+" min")),
      h("button",{className:"redondo toca__alvo","aria-label":(ativo?"Continuar ":"Começar ")+nomeSessao(s).titulo,onClick:()=>ir(["treino",s])},h(Icone,{nome:"tocar",t:28}))),
    ativo&&h("div",{className:"tubo"},h("i",{style:{width:ativo.feitas/ativo.total*100+"%"}})));
}
// Os treinos de todos os programas numa fila só, para arrastar de lado. Quem abre um e volta encontra a fila onde deixou
function FilaDeTreinos({treinos,bloco,descanso}){
  const ref=useRef(null),[x0,guarda]=useDoPasso("fila",0);
  useLayoutEffect(()=>{if(x0)ref.current.scrollLeft=x0;},[]);
  return h("ul",{ref,className:"ciclo fila","aria-label":"Outros treinos"},treinos.map(({s:x,programa})=>
    h("li",{key:x},h("button",{onClick:()=>{guarda(ref.current.scrollLeft);ir(["treino",x]);}},
      h("div",{className:"ciclo__foto"},h(Cena,{ex:capaDa(x)}),programa&&h("span",{className:"chip fila__chip"},programa),h("h3",null,nomeSessao(x).titulo)),
      h("div",{className:"ob-treinos__n"},[["treino",exerciciosDa(x).length,"exercícios"],["relogio",duracaoEstimada(x,bloco,descanso),"minutos"]].map(([icone,v,l])=>
        h("div",{key:l},h("span",{className:"previsto__l"},l),h("span",{className:"num"},v),h(Icone,{nome:icone,t:16}))))))));
}
// Um treino começado em outro programa não prende o card, mas continua a um toque
function OutroEmAndamento({ativo}){
  const n=nomeSessao(ativo.sessao);
  return h("button",{className:"card linha",style:{marginBottom:12,width:"100%"},onClick:()=>ir(["treino",ativo.sessao])},
    h("div",{className:"cresce"},h("p",{className:"peq sec"},"Em andamento, "+ativo.feitas+" de "+ativo.total+" séries"),h("h3",{style:{marginTop:3}},n.titulo)),
    h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18})));
}
function Home({log,agora,programa,bloco,setBloco,descanso,encerrados}){
  const emCurso=treinoAtivo(log,bloco,encerrados,agora),ativo=emCurso&&PROGRAMS[programa].sessions.includes(emCurso.sessao)?emCurso:null;
  const rec=recomendacao(programa,log,agora,emCurso);
  const hoje=diaKey(agora);
  const m=useMemo(()=>metricasHome(log,agora),[log,hoje]);
  const marcados=useMemo(()=>diasComTreino(programa,log,agora,m.dias,emCurso),[m,!!emCurso]);
  const aviso=avisoDeBloco(log,bloco,agora);
  const s=ativo?ativo.sessao:rec.sessao;
  // Os treinos de todos os programas em sequência: o Split, que é a ficha principal, depois os outros
  const ks=Object.keys(PROGRAMS),outros=["split",programa,"grupos"].concat(ks).filter((k,i,l)=>PROGRAMS[k]&&l.indexOf(k)===i).flatMap(k=>{
    const g=PROGRAMS[k],ordem=g.cycle.filter(i=>i.type==="workout").map(i=>i.session);
    return ordem.concat(g.sessions).filter((x,i,l)=>x!==s&&l.indexOf(x)===i).map(x=>({s:x,programa:ks.length>1&&g.label}));
  });
  const c=m.carga,tem=m.treinos28>0,historico=()=>ir(["coach","treinos"]);
  return h("main",{className:"tela"},
    h(CenaDeHoje,{s,exs:fichaDoDia(s,log,agora),ativo,bloco,descanso,semana:h(Semana,{dias:m.dias,marcados,abre:k=>ir(["dia",k])})}),
    emCurso&&!ativo&&h(OutroEmAndamento,{ativo:emCurso}),
    h(AvisoBackup,{agora}),
    aviso&&h("div",{className:"nota",style:{marginTop:12}},
      h("p",null,"Você está na "+aviso.semanas+"ª semana do "+BLOCO_NOME[bloco]+", planejado para "+aviso.max+". Hora de passar para o "+BLOCO_NOME[aviso.proximo]+" ("+BLOCO_CURTO[aviso.proximo].toLowerCase()+")."),
      h("button",{className:"btn",onClick:()=>{setBloco(aviso.proximo);toast(BLOCO_NOME[aviso.proximo]+" ativado.");}},"Mudar para "+BLOCO_NOME[aviso.proximo])),
    outros.length>0&&h("section",{className:"bloco"},h("h2",null,"Outros treinos"),h(FilaDeTreinos,{treinos:outros,bloco,descanso})),
    h("section",{className:"bloco"},h("h2",null,"Seu ritmo"),
      h("div",{className:"pilha"},
        h("button",{className:"card entre",onClick:historico},
          h("div",null,h("div",{className:"num",style:{fontSize:44}},m.treinos28),
            h("p",{className:"sec",style:{marginTop:6}},(m.treinos28===1?"treino":"treinos")+" em 28 dias")),
          h("div",{className:"dias28",role:"img","aria-label":m.treinos28+" de 28 dias com treino"},m.dias28.map(d=>
            h("span",{key:d.ts,className:(d.feito?"feito ":"")+(d.hoje?"hoje":"")})))),
        tem&&h("div",{className:"dupla"},
          h("button",{className:"card",onClick:historico},h("p",{className:"peq sec"},c&&c.passada?"Carga na semana passada":"Carga na semana"),
            h("div",{className:"num valor"},c&&c.delta!==null?fmtGanho(c.delta,true):"–"),
            h("p",{className:"peq ter"},!c?"sem treino com peso":c.delta===null?"compara na próxima semana":c.delta?"em média, por exercício":"à última vez")),
          h("button",{className:"card",onClick:historico},h("p",{className:"peq sec"},"Esforço no mês"),
            h("div",{className:"num valor"},m.pseMedio?fmtNum(m.pseMedio):"–"),
            h("p",{className:"peq ter"},"PSE médio, de 10"))),
        m.evolucao&&h("button",{className:"card linha",onClick:()=>ir(["coach","movimento",String(m.evolucao.id)])},
          h("div",{className:"cresce"},h("p",{className:"peq sec"},"Maior evolução do mês"),h("h3",{style:{marginTop:4}},m.evolucao.nome),
            h("p",{className:"peq sec",style:{marginTop:2}},"de "+fmtKg(m.evolucao.de)+" para "+fmtKg(m.evolucao.para))),
          h("div",{className:"num",style:{fontSize:24}},"+"+fmtKg(m.evolucao.delta)),h(Icone,{nome:"avancar",t:18})),
        !tem&&h("p",{className:"sec"},"Carga, esforço e evolução aparecem aqui depois do seu primeiro treino."))));
}
// Só aparece quando a nuvem está parada e não há cópia recente fora do aparelho
function AvisoBackup({agora}){
  const[,muda]=useState(0);
  const s=situacaoNuvem(agora);
  if(!s.emRisco||leJSON("backup_notice_until",0)>agora)return null;
  return h("div",{className:"nota",style:{marginTop:12}},
    h("p",null,h("strong",null,"Seus treinos estão só neste aparelho. "),s.ligada?"A sincronização parou de responder. Guarde uma cópia para não perder o histórico.":s.podeEntrar?"Entre na sua conta para ver em qualquer aparelho, ou guarde uma cópia.":"Guarde uma cópia para não perder o histórico."),
    !s.ligada&&s.podeEntrar&&h("button",{className:"btn",onClick:abreConta},"Entrar com o Google"),
    h("button",{className:"btn",onClick:()=>salvaCopia()},"Guardar cópia"),
    h("button",{className:"btn btn--texto",style:{marginTop:0},onClick:()=>{gravaJSON("backup_notice_until",agora+7*DIA);muda(x=>x+1);}},"Lembrar em 7 dias"));
}
async function salvaCopia(){
  try{const r=await exportWorkoutData();if(r!=="cancelado")toast(r==="baixado"?"Cópia baixada.":"Cópia guardada.");}
  catch(e){toast("Não deu para gerar a cópia: "+e.message,"erro");}
}
