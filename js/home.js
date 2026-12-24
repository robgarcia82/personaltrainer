// Home: o treino do dia primeiro, a constância e a evolução depois.

function nomeSessao(s){
  const i=sessaoInfo(s),sub=i.sub||s;
  if(i.area!==undefined)return{titulo:sub,detalhe:i.area};// ficha montada pelo app
  if(sub.indexOf(" · ")>=0)return{titulo:s,detalhe:sub.split(" · ").pop()};
  if(s.toLowerCase().indexOf(sub.toLowerCase())>=0)return{titulo:sub,detalhe:""};
  return{titulo:sub,detalhe:s};
}

// A faixa da semana. O dia que passou abre o que foi feito nele; o que vem, o que está programado.
function Semana({dias,sel,abre,marcados}){
  const marca=d=>marcados.includes(d.key),ponto=d=>marca(d)||(sel&&d.feito);// na tela do dia, o que já foi treinado também leva a bolinha
  return h("ul",{className:"semana"+(sel?" semana--dia":""),"aria-label":"Dias da semana"},dias.map((d,i)=>
    h("li",{key:d.key},h("button",{"aria-current":sel===d.key?"date":undefined,onClick:()=>abre(d.key),
        className:(d.feito?"feito ":"")+(d.hoje?"hoje ":"")+(!d.feito&&!d.hoje&&!d.futuro?"passou":"")+(ponto(d)?" marcado":""),
        "aria-label":DIAS_LONGOS[i]+", dia "+d.num+(d.hoje?", hoje":"")+(d.feito?", treino feito":marca(d)?", dia de treino":"")},
      h("small",null,DIAS_CURTOS[i]),h("span",null,d.feito&&!sel?h(Icone,{nome:"certo",t:20}):d.num)))));
}
function rotuloDoDia(rec,ativo,agora){
  return ativo?"Treino em andamento"
    :rec.status==="feito"?"Treino de hoje feito. O próximo é"
    :rec.status==="descanso"?"Hoje é descanso. O próximo é"
    :rec.pulou&&rec.pulou.length?"Você já treinou "+rec.pulou.map(x=>GRUPO_ALVO[x].nome).join(", ").replace(/, ([^,]*)$/," e $1")+". Agora é"
    :rec.ultimo?"Seu próximo treino. O último foi "+haQuanto(rec.ultimo,agora):"Treino de hoje";
}
function CartaoHoje({s,ativo,bloco,descanso}){
  const n=exerciciosDa(s).length;
  return h("section",{className:"card meta toca"},
    h("div",{className:"entre"},
      h("div",null,h("h2",null,ativo?ativo.feitas+" de "+ativo.total+" séries feitas":plural(n,"exercício","exercícios")),
        h("p",{className:"sec",style:{marginTop:4}},ativo?"Faltam cerca de "+Math.max(5,Math.round((ativo.total-ativo.feitas)*(descanso+40)/300)*5)+" min":"Cerca de "+duracaoEstimada(s,bloco,descanso)+" min")),
      h("button",{className:"redondo toca__alvo","aria-label":ativo?"Continuar treino":"Começar treino",onClick:()=>ir(["treino",s])},h(Icone,{nome:"tocar",t:26}))),
    ativo&&h("div",{className:"tubo"},h("i",{style:{width:ativo.feitas/ativo.total*100+"%"}})));
}
// Um treino começado em outro programa não prende o card, mas continua a um toque
function OutroEmAndamento({ativo}){
  const n=nomeSessao(ativo.sessao);
  return h("button",{className:"card linha",style:{marginBottom:12,width:"100%"},onClick:()=>ir(["treino",ativo.sessao])},
    h("div",{className:"cresce"},h("p",{className:"peq sec"},"Em andamento, "+ativo.feitas+" de "+ativo.total+" séries"),h("h3",{style:{marginTop:3}},n.titulo)),
    h("span",{className:"ter"},h(Icone,{nome:"avancar",t:18})));
}
function Home({log,agora,programa,setPrograma,bloco,setBloco,descanso,encerrados}){
  const emCurso=treinoAtivo(log,bloco,encerrados,agora),ativo=emCurso&&PROGRAMS[programa].sessions.includes(emCurso.sessao)?emCurso:null;
  const rec=recomendacao(programa,log,agora,emCurso);
  const hoje=diaKey(agora);
  const m=useMemo(()=>metricasHome(programa,log,agora),[programa,log,hoje]);
  const marcados=useMemo(()=>diasComTreino(programa,log,agora,m.semana,emCurso),[m,!!emCurso]);
  const aviso=avisoDeBloco(log,bloco,agora);
  const s=ativo?ativo.sessao:rec.sessao,prog=PROGRAMS[programa],ordem=prog.cycle.filter(i=>i.type==="workout").map(i=>i.session);
  const outros=ordem.concat(prog.sessions.filter(s=>!ordem.includes(s))).filter(x=>x!==s);
  const ultimaVez=useMemo(()=>{const u={};log.forEach(e=>{u[e.session]=Math.max(u[e.session]||0,e.ts);});return u;},[log]);
  const c=m.carga,tem=m.treinos28>0,historico=()=>ir(["coach","treinos"]);
  const tela=useRef(null),antes=useRef(programa);
  useLayoutEffect(()=>{
    if(antes.current===programa)return;// a abertura da tela já é montada pela casca
    const l=Object.keys(PROGRAMS),dir=l.indexOf(programa)>l.indexOf(antes.current);antes.current=programa;
    montaTela(tela.current,dir?"dir":"esq",true);
  },[programa]);
  return h("main",{className:"tela",ref:tela},
    h(Palco,{ex:capaDa(s),classe:"palco--menu",barra:Object.keys(PROGRAMS).length>1&&h(Segmentado,{rotulo:perfilPessoal()?"Lugar":"Programa",opcoes:Object.keys(PROGRAMS).map(k=>[k,PROGRAMS[k].label]),valor:programa,mudar:setPrograma})}),
    h(Semana,{dias:m.semana,marcados,abre:k=>ir(["dia",k])}),
    h("div",{key:"titulo-"+programa,className:"chamada"},h("p",null,rotuloDoDia(rec,ativo,agora)),h("h1",null,nomeSessao(s).titulo)),
    h(CartaoHoje,{key:"hoje-"+programa,s,ativo,bloco,descanso}),
    emCurso&&!ativo&&h(OutroEmAndamento,{ativo:emCurso}),
    h(AvisoBackup,{agora}),
    aviso&&h("div",{className:"nota",style:{marginTop:12}},
      h("p",null,"Você está na "+aviso.semanas+"ª semana do "+BLOCO_NOME[bloco]+", planejado para "+aviso.max+". Hora de passar para o "+BLOCO_NOME[aviso.proximo]+" ("+BLOCO_CURTO[aviso.proximo].toLowerCase()+")."),
      h("button",{className:"btn",onClick:()=>{setBloco(aviso.proximo);toast(BLOCO_NOME[aviso.proximo]+" ativado.");}},"Mudar para "+BLOCO_NOME[aviso.proximo])),
    h("section",{className:"bloco"},h("h2",null,"Outros treinos"),
      h("div",{key:programa,className:"pecas"},outros.map(x=>{const u=ultimaVez[x];
        return h("button",{key:x,className:"peca",onClick:()=>ir(["treino",x])},
          h("div",{className:"peca__foto"},h(Cena,{ex:capaDa(x)})),
          h("div",{className:"cresce"},h("h3",null,nomeSessao(x).titulo),
            h("p",{className:"peq sec",style:{marginTop:4}},plural(exerciciosDa(x).length,"exercício","exercícios")+", "+duracaoEstimada(x,bloco,descanso)+" min"),
            h("p",{className:"peq ter",style:{marginTop:2}},u?"Último "+haQuanto(u,agora):"Ainda não feito")),
          h("span",{className:"vidro"},h(Icone,{nome:"tocar",t:18})));}))),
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
