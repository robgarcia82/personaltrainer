// Conversa com o Coach: monta o que ele precisa saber, fala com a função do
// servidor (supabase/functions/coach) e aplica as trocas que a pessoa aceitar.
const CONVERSA_KEY="coach_conversa",FIOS_KEY="coach_treinos",RASCUNHO_COACH="coach_rascunho";
const CASA="Polia MC-1000 regulável com barra fixa, paralelas, apoio de joelhos e de pés; halteres de 2,5 a 24 kg; banco regulável; sandbags de 10 e 20 kg. Sem extensora, flexora nem barra com anilhas.";
const EQUIPAMENTO={mc1000:"Polia MC-1000",halter:"Halteres",sandbag:"Sandbag",corporal:"Peso do corpo",elastico:"Elástico",kettlebell:"Kettlebell",maquina:"Máquina de academia",barra:"Barra",cardio:"Cardio"};
// Fora da MC-1000, polia, barra fixa e paralelas são iguais às de qualquer academia
const soNaAcademia=ex=>ex.eq==="maquina"||ex.eq==="barra";
const equipamentoGeral=ex=>ex.eq==="mc1000"?"polia, barra fixa ou paralelas":(EQUIPAMENTO[ex.eq]||"").toLowerCase();

function contextoDoCoach({programa,bloco,log,encerrados,agora,foco}){
  const ativo=treinoAtivo(log,bloco,encerrados,agora),r=recomendacao(programa,log,agora,ativo),l=[],diz=t=>l.push(t);
  const nome=id=>(EX.find(x=>x.id===id)||{}).n;
  diz("Hoje: "+new Date(agora).toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})+".");
  // Quem respondeu as perguntas do começo tem o seu perfil; sem ele, é a ficha original, de casa
  const eu=perfilPessoal(),da=eu&&lugaresDe(eu).map(k=>[LOCAIS[k].curto,podeFazer(eu,k)]),quem=quemTreina(),maquinas=maquinasDe(quem);
  const meus=eu?[]:lugaresDe(quem).map(k=>[LOCAIS[k].em,podeFazer(quem,k)]),onde=x=>{const l=meus.filter(m=>m[1].has(x.id)).map(m=>m[0]);return!l.length?"só em academia":l.join(" ou ")+(x.meu?"":" ou em academia");};
  if(eu){
    diz("Objetivo: "+OBJETIVOS[eu.objetivo].nome+(corpoDe(eu)?", corpo "+CORPOS[eu.corpo].nome.toLowerCase():"")+". Prioridade: "+(_junta(eu.prioridade)||"corpo todo por igual")+".");
    diz("Experiência: "+NIVEIS[eu.nivel].nome+". Rotina: "+eu.dias+" treinos por semana"+(diasMarcados(eu)?" ("+_junta(diasMarcados(eu).map(d=>DIAS_LONGOS[d].toLowerCase()))+")":"")+", "+eu.minutos+" minutos cada.");
    if((eu.dores||[]).length)diz("Evita forçar: "+_junta(eu.dores.map(d=>DORES[d]))+".");
    eu.locais.forEach(k=>diz("Onde treina: "+LOCAIS[k].curto+(k==="academia"?", com os aparelhos comuns":", com "+(_junta(itensDe(eu,k).map(i=>ITENS[i].toLowerCase()))||"só o peso do corpo")+((eu.halterMax||{})[k]?"; halteres até "+eu.halterMax[k]+" kg":""))+"."));
  }else{
    diz("Objetivo: hipertrofia, com prioridade para os dorsais.");
    diz("Onde treina: em casa, salvo quando disser que está em outro lugar.");
    diz("Equipamento de casa: "+CASA);
  }
  (eu?lugaresDe(eu).filter(k=>!eu.locais.includes(k)):["casa","predio","parque"]).forEach(k=>{const l=((quem.itens||{})[k]||[]).filter(i=>eu||k!=="casa"||!_ORIGINAL.itens.casa.includes(i));if(l.length)diz("Também tem "+LOCAIS[k].em+": "+_junta(l.map(i=>ITENS[i].toLowerCase()))+".");});
  maquinas.forEach(m=>diz("Aparelho que a pessoa cadastrou "+LOCAIS[m.local].em+": "+m.nome+", para "+(_junta((m.exercicios||[]).map(nome).filter(Boolean))||"vários exercícios")+"."));
  const gosta=preferidosDe(quem);
  if(quem.cardio)diz("Cardio que prefere: "+(_junta(gosta.map(k=>CARDIOS[k].nome.toLowerCase()))||"não quer cardio")+(gosta.includes("esporte")?" (o esporte é para os dias sem treino)":"")+".");
  diz("Limite: no máximo 3 séries por exercício. Não sugira mais que isso.");
  diz("Cardio: o app registra minutos, distância e esforço. É medido em minutos, não em séries, e entra por último na ficha, um por ficha. Para sugerir, prefira o que a pessoa gosta e use incluir; no dia de folga, sugira em palavras.");
  diz((eu?"Lugar escolhido agora: ":"Programa: ")+PROGRAMS[programa].label+". Bloco: "+BLOCO_NOME[bloco]+" ("+BLOCO_CURTO[bloco]+"), semana "+Math.max(1,semanasNoBloco(log,bloco,agora))+" de "+BLOCO_SEMANAS[bloco]+".");
  diz(ativo?"Treino em andamento: "+ativo.sessao+", "+ativo.feitas+" de "+ativo.total+" séries feitas.":"Próximo treino: "+r.sessao+(r.status==="descanso"?" (hoje é descanso no ciclo)":r.status==="feito"?" (o de hoje, "+r.feito+", já foi feito)":"")+".");
  if(eu)diz("O app mostra à pessoa o nome entre parênteses de cada ficha. Use esse nome na resposta e o nome entre aspas só em \"sessao\".");
  diz("\nFichas do programa (id, exercício, séries × repetições e PSE no bloco atual):");
  const fichas=PROGRAMS[programa].sessions;
  (foco&&!fichas.includes(foco)?[foco]:[]).concat(fichas).forEach(s=>{
    diz("Ficha \""+s+"\" ("+sessaoInfo(s).sub+")"+(fichaMudou(s)?", já mudada pela pessoa; a original tinha "+_antes[s].map(id=>id+" "+nome(id)).join(", "):"")+":");
    fichaDoDia(s,log,agora).forEach(x=>{const p=fmtPrescricao(x,bloco);diz("  "+x.id+" "+x.n+", "+p.series+(p.pse?", "+p.pse:"")+(x.trocaDe?" (no lugar de "+nome(x.trocaDe)+")":""));});
  });
  if(foco){
    diz("\nA pessoa abriu esta conversa dentro da ficha \""+foco+"\". As perguntas são sobre este treino, e as trocas são nesta ficha, a não ser que ela cite outra ou que o músculo seja de outra.");
    diz("Como o app ensina os exercícios desta ficha:");
    fichaDoDia(foco,log,agora).forEach(x=>diz("  "+x.id+" "+x.n+": "+x.st.join(" ")+(x.e?" Evitar: "+x.e:"")));
  }
  diz("\nCatálogo para trocas (id, exercício, músculo, equipamento, onde dá para fazer):");
  EX.forEach(x=>diz("  "+x.id+" "+x.n+", "+x.m.replace(/ — /g,", ")+", "+equipamentoGeral(x)+(x.eq==="cardio"?_AO_AR_LIVRE.includes(x.id)?", em qualquer lugar":", se a pessoa tiver o aparelho":da?", "+(da.filter(d=>d[1].has(x.id)).map(d=>d[0]).join(" ou ")||"em nenhum dos lugares da pessoa"):soNaAcademia(x)?", "+onde(x):", em casa ou academia")));
  const mov=listaMovimentos(log);
  diz(mov.length?"\nÚltima vez de cada exercício:":"\nAinda não há nenhum treino registrado.");
  mov.slice(0,40).forEach(m=>{const d=m.h.dias[0],pse=media(d.series.map(e=>Number(e.pse)||0).filter(Boolean));
    diz("  "+m.nome+", "+fmtDia(d.fim)+": "+textoSeries(d.series)+(pse?", PSE "+fmtNum(pse):"")+(m.h.recorde?". Recorde "+fmtMarca(m.h.recorde.valor,m.h.comCarga):"")+", "+plural(m.h.dias.length,"treino","treinos"));
    const ex=textoExecucao(m.id,d.series);if(ex)diz("    Execução vista pela câmera, "+ex+".");});
  const tr=agrupaTreinos(log).slice(0,8);
  if(tr.length){diz("\nÚltimos treinos:");tr.forEach(t=>diz("  "+fmtDia(t.fim)+", "+t.sessao+", "+plural(t.series.length,"série","séries")+(t.minutos?", "+t.minutos+" min":"")+(t.pse?", PSE "+fmtNum(t.pse):"")));}
  return l.join("\n");
}
// O Coach às vezes escreve o nome da ficha com o subtítulo junto
function fichaCitada(nome){
  const n=String(nome||"").replace(/"/g,"").trim();
  return FICHAS[n]?n:Object.keys(FICHAS).filter(s=>n.startsWith(s)&&!/[\wÀ-ÿ]/.test(n.charAt(s.length))).sort((a,b)=>b.length-a.length)[0];
}
// Só vira botão a proposta que o app consegue cumprir
function trocasValidas(l,log,agora,bloco,encerrados){
  const vistos={};
  return(Array.isArray(l)?l:[]).map(t=>t&&Object.assign({},t,{sessao:fichaCitada(t.sessao)})).filter(t=>{
    if(!t||!t.sessao)return false;
    const de=vistos[t.sessao+"|"+t.de],para=vistos[t.sessao+"|"+t.para];
    if(de||para||recusaTroca(t.sessao,t.de,t.para,log,agora,bloco,encerrados))return false;
    return vistos[t.sessao+"|"+t.de]=vistos[t.sessao+"|"+t.para]=true;
  }).map(t=>Object.assign({sessao:t.sessao,de:t.de,para:t.para,motivo:String(t.motivo||"")},t.sempre===true?{sempre:true}:{}));
}
// Incluir ou tirar um exercício da ficha, de vez. Só vira cartão o que cabe
function mudancasValidas(l,log,agora,bloco,encerrados){
  const vistos=new Set();
  return(Array.isArray(l)?l:[]).map(m=>m&&({sessao:fichaCitada(m.sessao),de:m.tipo==="tirar"?m.exercicio:0,para:m.tipo==="incluir"?m.exercicio:0,motivo:String(m.motivo||"")})).filter(m=>{
    if(!m||!m.sessao||!(m.de||m.para)||vistos.has(m.sessao+"|"+(m.de||m.para))||recusaMudanca(m.sessao,m.de,m.para,log,agora,bloco,encerrados))return false;
    vistos.add(m.sessao+"|"+(m.de||m.para));return true;
  });
}

const ERROS_COACH={
  offline:"Você está sem internet. A pergunta fica aqui para quando ela voltar.",
  login:"Sua entrada venceu. Entre de novo na conta e repita a pergunta.",
  acesso:"O Coach ainda não foi liberado para a sua conta.",
  desligado:"O Coach ainda não foi ligado no servidor.",
  chave:"O servidor não conseguiu entrar no Claude. Confira a chave no Supabase.",
  creditos:"Os créditos do Claude acabaram. Eles voltam no próximo ciclo da assinatura.",
  ocupado:"O Coach está ocupado agora. Tente de novo em um minuto.",
  falhou:"A resposta não chegou. Tente de novo.",
  limite:"Você já montou muitas fichas hoje. Tente amanhã."
};
const perguntaAoCoach=(falas,contexto)=>chamaCoach({falas,contexto});
async function chamaCoach(pedido){
  if(navigator.onLine===false)throw new Error("offline");
  let token;try{token=await tokenDeAcesso();}catch(e){throw new Error("falhou");}
  if(!token)throw new Error("login");
  // Pensar leva mais que os segundos do cloudFetch
  const corte=new AbortController(),t=setTimeout(()=>corte.abort(),130000);
  try{
    const r=await fetch(NUVEM_URL+"/functions/v1/coach",{method:"POST",signal:corte.signal,headers:{apikey:NUVEM_CHAVE,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(pedido)});
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(ERROS_COACH[j.erro]?j.erro:r.status===404?"desligado":r.status===401?"login":"falhou");
    return j;
  }catch(e){
    if(ERROS_COACH[e.message])throw e;
    // Função que não existe responde sem CORS e parece queda de rede. Se o servidor atende, falta ligá-la.
    if(e.name==="TypeError"&&await fetch(NUVEM_URL+"/functions/v1/coach",{method:"GET",mode:"no-cors"}).then(()=>true,()=>false))throw new Error("desligado");
    throw new Error("falhou");
  }
  finally{clearTimeout(t);}
}
// Vai junto com a última pergunta, sem aparecer na tela: perto da pergunta, pesa mais que a regra de tamanho do servidor
const JEITO_DO_COACH="[Do app: responda em 1 ou 2 frases curtas, até 30 palavras, com simpatia. Comece pela resposta, sem introdução, sem repetir a pergunta e sem explicar o que não foi perguntado. Se for passo a passo, até 4 linhas de poucas palavras. Só escreva mais se a pessoa pedir detalhes ou se houver dor ou outro sinal de alerta. Toda alternativa do catálogo que você sugerir vai também em \"trocas\", porque é ela que vira o botão Trocar; o cartão já mostra os nomes, então diga em uma frase por que serve, e use até 8 palavras em \"motivo\". Se a pessoa citar um exercício que não está na ficha, não pare aí: proponha esse exercício, ou o mais parecido que ela consegue fazer, no lugar de um que treine o mesmo músculo, nesta ficha ou na ficha do programa que treina esse músculo. No cartão, a pessoa escolhe se a troca vale um treino ou fica na ficha: você pode propor mudar de vez.]";
const MAX_PERGUNTA=1000;// com o recado acima, cabe nos 2000 que o servidor aceita
// As últimas falas, começando por uma da pessoa. As trocas entram no texto para ele lembrar o que propôs.
function falasParaEnviar(msgs){
  const nome=id=>(EX.find(x=>x.id===id)||{}).n;
  const l=msgs.slice(-15).map(m=>({p:m.p,t:(m.t+(m.trocas&&m.trocas.length?"\n[Trocas propostas: "+m.trocas.map(t=>nome(t.de)+" por "+nome(t.para)+" em "+t.sessao).join("; ")+"]":"")+(m.mudancas&&m.mudancas.length?"\n[Mudanças propostas: "+m.mudancas.map(t=>(t.para?"incluir ":"tirar ")+nome(t.para||t.de)+" em "+t.sessao).join("; ")+"]":"")).slice(0,m.p==="eu"?MAX_PERGUNTA:4000)}));
  while(l.length&&l[0].p!=="eu")l.shift();
  const u=l[l.length-1];if(u&&u.p==="eu")u.t+="\n\n"+JEITO_DO_COACH;
  return l;
}

// A conversa vive fora da tela: a resposta chega mesmo se a pessoa for olhar a ficha.
const _papo={msgs:null,pensando:false,erro:"",vez:0,nova:0};// nova: a resposta que ainda não foi "falada"
// Dentro de um treino, cada ficha tem a sua conversa. Ela vale para aquele treino: horas depois, começa outra.
const _fios={},VALE_FIO=12*36e5;
const _fioVivo=l=>Array.isArray(l)&&l.length&&Date.now()-l[l.length-1].ts<VALE_FIO?l:[];
function fioDe(sessao){
  if(!sessao)return _papo;
  const f=_fios[sessao]||(_fios[sessao]={sessao,msgs:null,pensando:false,erro:"",vez:0,nova:0});
  if(f.msgs&&f.msgs.length&&!f.pensando&&!_fioVivo(f.msgs).length)Object.assign(f,{msgs:[],erro:""});
  return f;
}
const _avisaPapo=()=>window.dispatchEvent(new Event("guia:papo"));
function _papoMsgs(f=_papo){if(!f.msgs)f.msgs=f.sessao?_fioVivo((leJSON(FIOS_KEY,null)||{})[f.sessao]):leJSON(CONVERSA_KEY,[]);return f.msgs;}
function _papoMuda(p,f=_papo){
  Object.assign(f,p);
  if(p.msgs){
    f.msgs=p.msgs.slice(-60);
    if(!f.sessao)gravaJSON(CONVERSA_KEY,f.msgs);
    else{const t=leJSON(FIOS_KEY,null)||{},vivos={};Object.keys(t).forEach(k=>{if(_fioVivo(t[k]).length)vivos[k]=t[k];});if(f.msgs.length)vivos[f.sessao]=f.msgs;else delete vivos[f.sessao];gravaJSON(FIOS_KEY,vivos);}
  }
  _avisaPapo();
}
// Ao sair da conta, vão todas
function limpaConversa(){
  _guarda.tira(CONVERSA_KEY);_guarda.tira(FIOS_KEY);
  [_papo].concat(Object.values(_fios)).forEach(f=>Object.assign(f,{msgs:null,pensando:false,erro:"",vez:f.vez+1}));_avisaPapo();
}
const apagaFio=f=>_papoMuda({msgs:[],pensando:false,erro:"",vez:f.vez+1},f);
async function mandaAoCoach(texto,dados,f=_papo){
  if(f.pensando)return;
  const vez=f.vez+1,msgs=texto?_papoMsgs(f).concat({p:"eu",t:texto,ts:Date.now()}):_papoMsgs(f);
  _papoMuda({msgs,pensando:true,erro:"",vez},f);
  try{
    const agora=Date.now(),r=await perguntaAoCoach(falasParaEnviar(msgs),contextoDoCoach(Object.assign({},dados,{log:getWorkoutLog(),agora,foco:f.sessao})));
    if(vez!==f.vez)return;// apagou a conversa enquanto esperava
    const trocas=trocasValidas(r.trocas,getWorkoutLog(),agora,dados.bloco,dados.encerrados),mudancas=mudancasValidas(r.mudancas,getWorkoutLog(),agora,dados.bloco,dados.encerrados);
    const ts=Date.now();
    _papoMuda({pensando:false,nova:ts,msgs:msgs.concat({p:"coach",t:r.resposta,ts,trocas,mudancas,barradas:(r.trocas||[]).length-trocas.length+(r.mudancas||[]).length-mudancas.length})},f);
  }catch(e){if(vez===f.vez)_papoMuda({pensando:false,erro:e.message},f);}
}

// A troca tem dois tamanhos: só no próximo treino, ou na ficha de vez. `sempre` é o que o Coach acha melhor
function CartaoTroca({t,log,agora,bloco,encerrados,atual}){
  const de=EX.find(x=>x.id===t.de),para=EX.find(x=>x.id===t.para);if(!de||!para)return null;
  const dia=fichaDoDia(t.sessao,log,agora),item=dia.find(x=>x.id===t.para),fixa=(FICHAS[t.sessao]||[]).includes(t.para),sai=(dia.find(x=>x.id===t.de)||{}).trocaDe||t.de;
  const recusa=item||fixa?"":recusaTroca(t.sessao,t.de,t.para,log,agora,bloco,encerrados),titulo=nomeSessao(t.sessao).titulo.toLowerCase();
  const so=()=>{if(trocaExercicio(t.sessao,t.de,t.para,log,agora))toast(para.n+" entrou no próximo treino de "+titulo+".");else toast("A troca não foi salva: o aparelho está sem espaço.","erro");};
  const muda=(a,b,texto)=>{
    const r=recusaMudanca(t.sessao,a,b,log,agora,bloco,encerrados);if(r){toast(r,"erro");return;}
    vibra(12);if(mudaFicha(t.sessao,a,b,log,Date.now(),bloco,encerrados))toast(texto);else toast("A mudança não foi salva: o aparelho está sem espaço.","erro");
  };
  const deVez=()=>muda(item&&item.trocaDe||sai,t.para,para.n+" agora faz parte da ficha de "+titulo+"."),pequeno={width:"auto",padding:"0 4px"};
  const feito=(texto,desfaz)=>h("div",{className:"entre",style:{marginTop:8}},h("span",{className:"linha",style:{gap:6,fontWeight:600}},h(Icone,{nome:"certo",t:18}),texto),desfaz&&h("button",{className:"btn btn--texto",style:pequeno,onClick:desfaz},"Desfazer"));
  const botoes=[["Só no próximo treino",so],["Mudar na ficha",deVez]];
  return h("div",{className:"troca"},
    h("div",{className:"linha"},h("div",{className:"ficha__foto"},h(Cena,{ex:para})),
      h("div",{className:"cresce"},h("p",{className:"peq ter"},"No lugar de "+de.n),h("h3",{style:{marginTop:2}},para.n),h("p",{className:"peq sec",style:{marginTop:3}},nomeSessao(t.sessao).titulo))),
    t.motivo&&h("p",{className:"peq sec",style:{marginTop:10}},t.motivo),
    fixa?feito("Mudou na ficha",!recusaMudanca(t.sessao,t.para,t.de,log,agora,bloco,encerrados)&&(()=>muda(t.para,t.de,"A ficha voltou como estava.")))
      :item?h(Fragment,null,feito("Vale no próximo treino",item.trocaDe&&!seriesHoje(item,t.sessao,log,agora).length&&(()=>trocaExercicio(t.sessao,t.para,item.trocaDe,log,agora))),
          item.trocaDe&&!seriesHoje(item,t.sessao,log,agora).length&&h("button",{className:"btn",style:{marginTop:8,minHeight:48},onClick:deVez},"Deixar sempre assim"))
      :recusa?(atual&&h("p",{className:"peq ter",style:{marginTop:10}},recusa))
      :h("div",{className:"pilha",style:{gap:8,marginTop:12}},(t.sempre?botoes.reverse():botoes).map(([nome,faz])=>h("button",{key:nome,className:"btn",style:{minHeight:48},onClick:faz},nome))));
}
// O Coach grande, com o balão de boas-vindas. Tocar nele faz ele pular.
function Apresenta({titulo,texto,humor,olha,tam}){
  const[pulos,setPulos]=useState(0);
  return h("div",{className:"apresenta"},
    h("button",{type:"button",className:"apresenta__bicho"+(pulos?" pulou":""),key:pulos,"aria-label":"Cumprimentar o Coach",onClick:()=>setPulos(pulos+1)},h(Bichinho,{humor,olha,tam:tam||128})),
    h("div",{className:"balao"},h("h2",null,titulo),h("p",{className:"sec"},texto)));
}
const IDEIAS=["Hoje vou treinar em outra academia","Tenho só 30 minutos. O que eu priorizo?","Minha carga parou de subir. O que eu mudo?"];
// O que se pergunta de dentro de um treino: fala do exercício da vez, com o nome dele
const ideiasDoTreino=x=>["Não consigo fazer "+nomeCurto(x.n)+" aqui. O que entra no lugar?","Como faço "+nomeCurto(x.n)+" do jeito certo?","Tenho pouco tempo hoje. O que eu priorizo?"];
// `treino`: a versão pequena, dentro da ficha: {sessao, ex}
function Conversa(p){
  const{log,agora,bloco,programa,encerrados,treino}=p,[,muda]=useState(0),fio=fioDe(treino&&treino.sessao);
  useEffect(()=>{const f=()=>muda(x=>x+1);window.addEventListener("guia:papo",f);return()=>window.removeEventListener("guia:papo",f);},[]);
  const[texto,setTexto]=useState(()=>_guarda.le(RASCUNHO_COACH)||""),campo=useRef(null),fim=useRef(null),chegou=useRef(false);
  const msgs=_papoMsgs(fio),{pensando,erro}=fio,dados={programa,bloco,encerrados};
  const ajusta=()=>{const c=campo.current;if(c){c.style.height="auto";c.style.height=Math.min(140,c.scrollHeight)+"px";}};
  useEffect(ajusta,[texto]);
  useEffect(()=>{
    if((msgs.length||pensando)&&fim.current){
      // Resposta maior que a tela: começa pelo começo dela
      const u=fim.current.previousElementSibling.lastElementChild,longa=chegou.current&&!pensando&&!erro&&u&&u.offsetHeight>window.innerHeight*(treino?.4:.55);
      (longa?u:fim.current).scrollIntoView({block:longa?"start":"end",behavior:_calmo()||!chegou.current?"auto":"smooth"});
    }
    chegou.current=true;
  },[msgs.length,pensando,erro]);
  const conta=getConta();
  // Sem conta também dá para escrever. A pergunta fica guardada enquanto a pessoa entra
  const fora=!conta||conta.expirada;
  useEffect(()=>{if(!fora)_guarda.tira(RASCUNHO_COACH);},[fora]);
  const manda=async t=>{
    t=t.trim();if(!t||pensando)return;
    if(fora){
      setTexto(t);
      if(!await confirmar({titulo:"Entre para receber a resposta",texto:"Sua pergunta fica guardada enquanto você entra com o Google.",acao:"Entrar com Google"}))return;
      try{localStorage.setItem(RASCUNHO_COACH,t);}catch(e){}
      ir(["treino"],true);abreEntrada();entrarComGoogle().catch(e=>toast(e.message,"erro"));return;
    }
    setTexto("");mandaAoCoach(t,dados,fio);
  };
  // Voz: {t} enquanto ouve (t é null até o microfone abrir). Quando a pessoa para de falar, a pergunta segue sozinha
  const[voz,setVoz]=useState(null),[avisoVoz,setAvisoVoz]=useState(""),escuta=useRef(null),mandaRef=useRef(manda);mandaRef.current=manda;
  const calaVoz=ja=>{if(escuta.current)escuta.current.cancela(ja===true);escuta.current=null;setVoz(null);};
  const fala=()=>{
    if(escuta.current||pensando)return;vibra(12);setAvisoVoz("");setVoz({t:null});
    escuta.current=escutaVoz({aoOuvir:t=>setVoz({t}),
      aoFim:t=>{escuta.current=null;setVoz(null);vibra(12);mandaRef.current(t.charAt(0).toUpperCase()+t.slice(1,MAX_PERGUNTA));},
      aoErro:e=>{escuta.current=null;setVoz(null);setAvisoVoz(ERROS_VOZ[e]);}});
  };
  useEffect(()=>{
    const some=()=>{if(document.hidden&&escuta.current)calaVoz(true);};document.addEventListener("visibilitychange",some);
    return()=>{document.removeEventListener("visibilitychange",some);if(escuta.current)escuta.current.cancela();};
  },[]);
  const apaga=async()=>{if(await confirmar({titulo:"Apagar a conversa?",texto:"As trocas que você já fez continuam valendo.",acao:"Apagar conversa",perigo:true}))apagaFio(fio);};
  return h("section",{className:"papo"+(treino?" papo--treino":""),"aria-label":"Conversa com o Coach"},
    msgs.length?h("div",{className:"papo__falas",role:"log","aria-live":"polite"},
        h("button",{className:"btn btn--texto papo__apaga",onClick:apaga},"Apagar conversa"),
        msgs.map((m,i)=>m.p==="eu"?h("div",{key:m.ts+m.p,className:"fala fala--eu"},h("p",null,m.t)):h(FalaDoCoach,{key:m.ts+m.p,m,fio,ultima:i===msgs.length-1},
          (m.trocas||[]).map(t=>h(CartaoTroca,{key:t.sessao+t.de,t,log,agora:Math.max(agora,m.ts),bloco,encerrados,atual:i===msgs.length-1})),
          (m.mudancas||[]).map(t=>h(CartaoMudanca,Object.assign({key:"m"+t.sessao+t.de+t.para,log,agora:Math.max(agora,m.ts),bloco,encerrados},t))),
          m.barradas>0&&h("p",{className:"peq ter",style:{marginTop:10}},m.barradas===1?"Uma sugestão não cabe na sua ficha agora. Peça outra opção.":m.barradas+" sugestões não cabem na sua ficha agora. Peça outras opções."))),
        pensando&&h("div",{className:"fala fala--coach"},h(Bichinho,{humor:"pensa",tam:46}),h("div",{className:"balao pensa"},h("span",{className:"oculto"},"Pensando"),[0,1,2].map(i=>h("i",{key:i})))),
        erro&&h("div",{className:"fala fala--coach"},h(Bichinho,{humor:"triste",tam:46}),h("div",{className:"balao"},h("p",null,ERROS_COACH[erro]||ERROS_COACH.falhou),h("button",{className:"btn",style:{marginTop:10,minHeight:44},onClick:()=>mandaAoCoach("",dados,fio)},"Tentar de novo"))))
      :h("div",{className:"papo__inicio"},h(Apresenta,{tam:treino?84:128,titulo:treino?"Alguma dúvida neste treino?":"Oi"+(conta&&conta.nome?", "+conta.nome.split(" ")[0]:"")+"! Como posso ajudar?",texto:treino?"Explico os exercícios e troco o que você não puder fazer.":"Conheço sua ficha e suas cargas. Se faltar um aparelho, sugiro outro exercício.",
          humor:texto||voz?"ouve":"calmo",olha:texto?(texto.length%32)/16-1:0}),
        h("div",{className:"pilha",style:{gap:8}},(treino?ideiasDoTreino(treino.ex):IDEIAS).map(t=>h("button",{key:t,className:"ideia",onClick:()=>manda(t)},h("span",{className:"cresce"},t),h(Icone,{nome:"avancar",t:18}))))),
    h("div",{ref:fim,className:"papo__fim"}),
    voz?h("div",{className:"papo__campo papo__campo--voz"},
      h("button",{type:"button",className:"papo__manda papo__manda--cinza","aria-label":"Cancelar a gravação",onClick:calaVoz},h(Icone,{nome:"fechar",t:20})),
      h("div",{className:"papo__ouve",role:"status"},h("p",{className:voz.t?"":"sec"},voz.t||(voz.t===null?"Abrindo o microfone…":"Pode falar"))),
      h("button",{type:"button",className:"papo__manda"+(voz.t===null?"":" papo__manda--ouve"),"aria-label":"Enviar o que falei",disabled:!voz.t,onClick:()=>escuta.current&&escuta.current.para()},h(Icone,{nome:voz.t?"enviar":"microfone",t:22})))
    :h("form",{className:"papo__campo",onSubmit:e=>{e.preventDefault();manda(texto);}},
      h("button",{type:"button",className:"papo__manda papo__manda--cinza","aria-label":"Cadastrar um aparelho por foto",onClick:abreCadastro},h(Icone,{nome:"camera",t:22})),
      avisoVoz&&h("p",{className:"papo__aviso",role:"alert"},avisoVoz),
      h("textarea",{ref:campo,rows:1,value:texto,maxLength:MAX_PERGUNTA,placeholder:temVoz()?"Escreva ou fale":"Escreva sua pergunta","aria-label":"Pergunta para o Coach",enterKeyHint:"send",
        onChange:e=>{setTexto(e.target.value);if(avisoVoz)setAvisoVoz("");},onKeyDown:e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();manda(texto);}}}),
      !texto.trim()&&temVoz()?h("button",{key:"voz",type:"button",className:"papo__manda papo__manda--voz","aria-label":"Falar com o Coach",disabled:pensando,onClick:fala},h(Icone,{nome:"microfone",t:22}))
        :h("button",{key:"envia",type:"submit",className:"papo__manda","aria-label":"Enviar pergunta",disabled:!texto.trim()||pensando},h(Icone,{nome:"enviar",t:22}))));
}

// O Coach dentro do treino: um botão pequeno ao lado de Começar abre a conversa sobre aquela ficha
function CoachDoTreino(p){
  const[aberto,setAberto]=useState(false),n=nomeSessao(p.sessao);
  // No iPhone o teclado cobre a página sem encolher a tela: a folha sobe junto com ele
  useEffect(()=>{
    const v=window.visualViewport;if(!aberto||!v)return;
    const r=document.documentElement,mede=()=>{r.style.setProperty("--teclado",Math.max(0,Math.round(window.innerHeight-v.height-v.offsetTop))+"px");r.style.setProperty("--visivel",Math.round(v.height)+"px");};
    mede();v.addEventListener("resize",mede);v.addEventListener("scroll",mede);
    return()=>{v.removeEventListener("resize",mede);v.removeEventListener("scroll",mede);r.style.removeProperty("--teclado");r.style.removeProperty("--visivel");};
  },[aberto]);
  return h(Fragment,null,
    h("button",{className:"coach-aqui","aria-label":"Falar com o Coach sobre este treino",onClick:()=>{vibra(10);setAberto(true);}},h(Bichinho,{humor:"calmo",tam:38})),
    aberto&&h(Folha,{titulo:n.titulo,classe:"folha--papo",fechar:()=>setAberto(false)},h(Conversa,Object.assign({},p,{treino:{sessao:p.sessao,ex:p.ex}}))));
}
