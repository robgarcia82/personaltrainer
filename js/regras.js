// Regras de treino: prescrição, sugestão de carga, recomendação do dia,
// métricas e histórico. Só funções puras (recebem o log e a hora), para poder
// testar sem abrir o app: node --test tests/

const BLOCOS=["b1","b2","b3","dl"];
const BLOCO_CURTO={b1:"Volume",b2:"Intensidade",b3:"Carga",dl:"Deload"};
const BLOCO_NOME={b1:"Bloco 1",b2:"Bloco 2",b3:"Bloco 3",dl:"Deload"};
const BLOCO_SEMANAS={b1:4,b2:4,b3:3,dl:1};
const HORA=3600000,DIA=86400000;
const JANELA_ATIVA=3*HORA;// sem série nova por 3h, o treino deixa de estar em andamento
const PAUSA_LONGA=21*DIA;

// ── Datas ─────────────────────────────────────────────────────────
function diaKey(ts){const d=new Date(ts);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
// Por Date e não por múltiplos de 86400000: com horário de verão, somar ms erra o dia.
function addDias(base,n){const d=new Date(base);d.setDate(d.getDate()+n);d.setHours(0,0,0,0);return d;}
const MESES=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
function fmtDia(ts){const d=new Date(ts);return d.getDate()+" "+MESES[d.getMonth()];}
function fmtDiaAno(ts,agora){const d=new Date(ts);return fmtDia(ts)+(d.getFullYear()!==new Date(agora||Date.now()).getFullYear()?" "+d.getFullYear():"");}
function haQuanto(ts,agora){
  const dias=Math.round((addDias(agora,0)-addDias(ts,0))/DIA);
  if(dias<=0)return"hoje";
  if(dias===1)return"ontem";
  if(dias<14)return"há "+dias+" dias";
  if(dias<60)return"há "+Math.round(dias/7)+" semanas";
  return"há "+Math.round(dias/30)+" meses";
}

// ── Números ───────────────────────────────────────────────────────
function num1(v){return parseFloat(Number(v||0).toFixed(1));}
function fmtNum(v){return String(num1(v)).replace(".",",");}
function fmtKg(v){return fmtNum(v)+" kg";}
// A soma de carga × reps só serve para comparar treinos. Na tela ela aparece
// como variação: "5 toneladas" não diz nada a quem treina.
function fmtGanho(v,comCarga){const n=num1(v);return n?(n>0?"+":"−")+fmtMarca(Math.abs(n),comCarga):"Igual";}
function faixa(a,b){return a===b?String(a):a+"–"+b;}
function media(arr){return arr.length?arr.reduce((a,b)=>a+b,0)/arr.length:0;}
function fmtRelogio(s){return Math.floor(s/60)+":"+String(Math.floor(s)%60).padStart(2,"0");}
function plural(n,um,varios){return n+" "+(n===1?um:varios);}
// A medida de um exercício (`comCarga`, em todo o app): true é kg, false é repetição e "min" é o tempo do cardio
const unidade=c=>c==="min"?"min":c?"kg":"reps",_campo=c=>c==="min"?"minutos":c?"carga":"reps";
const medidaDe=m=>m.minutos>0?"min":m.carga>0,valorDe=m=>m[_campo(medidaDe(m))];
const ehCardio=e=>Number(e&&e.minutos)>0;// uma série salva
const semCardio=l=>{const f=l.filter(e=>!ehCardio(e));return f.length?f:l;};// a média de esforço é da musculação, quando há

// ── Prescrição ("3-4x8-10 | PSE 7-8", "3x10/perna", "3× máx") ─────
function parseBloco(str){
  const s=String(str||"");
  const se=s.match(/(\d+)(?:-(\d+))?\s*[x×]/i),re=s.match(/[x×]\s*(\d+)(?:-(\d+))?/i),ps=s.match(/PSE\s*(\d+)(?:-(\d+))?/i);
  if(!se||!re)return null;
  return{seriesMin:+se[1],seriesMax:+(se[2]||se[1]),rMin:+re[1],rMax:+(re[2]||re[1]),
    pMin:ps?+ps[1]:6,pMax:ps?+(ps[2]||ps[1]):8,cada:/\/perna/i.test(s)?" por perna":/\/braço/i.test(s)?" por braço":"",min:/ min\b/.test(s)};
}
// "3× máx, guarda 2": até perto do máximo, parando 2 repetições antes
function guardaReps(ex,bloco){const m=String((ex&&ex[bloco])||"").match(/guarda (\d+)/);return m?+m[1]:0;}
function seriesPlanejadas(ex,bloco){const m=String((ex&&ex[bloco])||"").match(/(\d+)/);return m?+m[1]:0;}
// `series` é a forma curta, com "por perna/braço" (contexto do Coach); `texto`, a que se lê na ficha
function fmtPrescricao(ex,bloco){
  const ate=(a,b)=>a===b?String(a):a+" a "+b;
  const p=parseBloco(ex[bloco]);
  if(!p){const n=seriesPlanejadas(ex,bloco),g=guardaReps(ex,bloco),mais=/\+peso/.test(ex[bloco]);return n?{series:n+" × máximo"+(g?" menos "+g:mais?" com peso":""),texto:plural(n,"série","séries")+(g?", parando "+g+" antes do máximo":" até o máximo"+(mais?", com peso extra":"")),pse:""}:{series:"",texto:"",pse:""};}
  if(p.min)return{series:faixa(p.rMin,p.rMax)+" min",texto:ate(p.rMin,p.rMax)+" min",pse:"PSE "+faixa(p.pMin,p.pMax)};
  return{series:faixa(p.seriesMin,p.seriesMax)+" × "+faixa(p.rMin,p.rMax)+p.cada,
    texto:ate(p.seriesMin,p.seriesMax)+(p.seriesMax===1?" série de ":" séries de ")+ate(p.rMin,p.rMax),pse:"PSE "+faixa(p.pMin,p.pMax)};
}

// "3 séries" ou, no cardio, "20 a 25 min"
const quantoFazer=(ex,bloco)=>ex.eq==="cardio"?fmtPrescricao(ex,bloco).texto:plural(seriesPlanejadas(ex,bloco),"série","séries");
// Quanto um exercício ocupa: 40 s por série (80 s quando é um lado de cada vez), o descanso e 1 min de troca de aparelho.
// No cardio, o tempo dele mais o mesmo minuto
function segundosDaLinha(x,bloco,descanso){
  const p=x.eq==="cardio"&&parseBloco(x[bloco]);if(p)return Math.round((p.rMin+p.rMax)/2)*60+60;
  return seriesPlanejadas(x,bloco)*((/\/(perna|braço)/.test(x[bloco])?80:40)+descanso)+60;
}

// ── Sugestão de carga ─────────────────────────────────────────────
function getLoadStep(ex){
  if(!ex)return 2.5;
  if(ex.passo)return ex.passo;
  if(ex.f==="Braços"||ex.f==="Ombro")return 1;
  return ex.eq==="halter"?2:2.5;
}
const SUG_TOM={ideal:"bom",progressing:"bom",easy:"subir",low_effort:"subir",first_time:"neutro",missing_reps:"neutro",below_range:"neutro",retorno:"neutro",too_heavy:"descer"};
const CARGA_LIMITE={halter:24,sandbag:30};// o que existe em casa
function getSugestao(ex,ultima,bloco,agora){
  const nome=BLOCO_NOME[bloco]||"bloco",deload=bloco==="dl",b1=bloco==="b1",b3=bloco==="b3";
  const p=parseBloco(ex&&ex[bloco]);
  if(p&&p.min)return sugestaoDeCardio(p,ultima);
  const liga=!!ex&&ex.eq==="elastico",semPeso=ex&&(ex.eq==="corporal"||liga)&&!(ultima&&Number(ultima.carga)>0);
  const guarda=guardaReps(ex,bloco);
  if(!p)return{carga:ultima?Number(ultima.carga)||0:0,rMin:0,rMax:0,pMin:0,pMax:0,guarda,
    motivo:guarda?"Pare quando ainda der para fazer mais "+guarda+" repetições com boa técnica.":/\+peso/.test(ex&&ex[bloco])?"Prenda um peso leve e faça o máximo de repetições com boa técnica.":"Faça o máximo de repetições com boa técnica e pare antes de perder a forma.",status:"first_time"};
  const base={carga:0,rMin:p.rMin,rMax:p.rMax,pMin:p.pMin,pMax:p.pMax};
  if(!ultima){
    const inicio=!deload&&!semPeso?cargaDePartida(ex):0;
    if(inicio)return Object.assign(base,{carga:inicio,motivo:"Uma carga para começar, pelo seu peso. Ajuste até sobrarem 2 ou 3 repetições.",status:"first_time"});
    const m=liga?"Primeira vez aqui. Escolha o elástico em que sobram 2 ou 3 repetições no fim."
      :semPeso?"Primeira vez aqui. Comece só com o peso do corpo e mire no esforço indicado."
      :deload?"Carga leve: a semana é de recuperação."
      :b3?"Escolha uma carga firme, que você controle do começo ao fim."
      :"Escolha uma carga confortável e mire no esforço indicado.";
    return Object.assign(base,{motivo:m,status:"first_time"});
  }
  const pse=Number(ultima.pse||0),carga=Number(ultima.carga||0),r=Number(ultima.reps||0),step=getLoadStep(ex);
  const com=(c,motivo,status)=>Object.assign(base,{carga:num1(Math.max(0,c)),motivo,status});
  // Acima do limite, a pessoa anota a soma dos dois halteres ou trocou de halter
  const lim=ex&&limiteDe(ex.eq),noLimite=!!lim&&carga===lim;
  const semMais=lim+" kg é o máximo do seu equipamento. Passe de "+p.rMax+" repetições e desça em 3 segundos.";
  const parado=(agora||Date.now())-Number(ultima.ts||0);
  if(ultima.ts&&parado>PAUSA_LONGA){
    const alvo=carga>0?Math.max(step,Math.floor(carga*.9/step)*step):0;
    return com(Math.min(alvo,carga),"Última vez "+haQuanto(ultima.ts,agora||Date.now())+". Volte um pouco mais leve e suba nas próximas séries.","retorno");
  }
  if(!r)return com(carga,"A última série ficou sem repetições. Use a mesma carga e anote as reps hoje.","missing_reps");
  // Esforço acima da meta vem primeiro, mesmo com as reps dentro da faixa
  if(pse>p.pMax){
    if(semPeso)return com(0,"Passou do esforço planejado. Pare uma ou duas repetições antes.","too_heavy");
    const m=deload?"Deload pede esforço leve. Reduza a carga."
      :b1?"O esforço passou da meta do Bloco 1. Reduza para manter o volume com qualidade."
      :b3&&pse>=10?"Você chegou à falha. Reduza um pouco para completar as séries."
      :"O esforço passou da meta. Reduza um pouco a carga.";
    return com(carga-step,m,"too_heavy");
  }
  if(pse<p.pMin&&r>=p.rMax){
    if(deload)return com(carga,"Está fácil, e é para estar. Mantenha leve.","low_effort");
    if(noLimite)return com(carga,semMais,"progressing");
    if(liga&&semPeso)return com(0,"Topo das repetições com folga. Use um elástico mais forte ou deixe ele mais esticado.","easy");
    return com(lim&&carga<lim?Math.min(lim,carga+step):carga+step,semPeso?"Topo das repetições com folga. Hora de adicionar peso.":"Topo das repetições com folga. Suba a carga.","easy");
  }
  if(pse<p.pMin){
    if(deload)return com(carga,"Esforço leve, como pede o deload. Mantenha.","ideal");
    return com(carga,"Sobrou esforço. Mantenha a carga e busque mais repetições.","low_effort");
  }
  if(r<p.rMin)return com(carga,"Faltaram repetições para a faixa. Mantenha a carga e tente chegar a "+p.rMin+".","below_range");
  if(r<=p.rMax)return com(carga,deload?"Carga leve no alvo. Mantenha."
    :r===p.rMax?"Você bateu o topo da faixa. Mantenha a carga e, se repetir com folga, suba."
    :"No alvo do "+nome+". Mantenha a carga e tente mais 1 repetição.","ideal");
  if(noLimite&&!deload)return com(carga,semMais,"progressing");
  return com(carga,"Você passou da faixa de repetições. Se a técnica está boa, suba a carga na próxima.","progressing");
}

// No cardio o que se ajusta é o ritmo: o esforço manda, depois o tempo
function sugestaoDeCardio(p,ultima){
  const diz=(motivo,status)=>({carga:0,cardio:true,rMin:p.rMin,rMax:p.rMax,pMin:p.pMin,pMax:p.pMax,motivo,status});
  const m=Number(ultima&&ultima.minutos)||0,pse=Number(ultima&&ultima.pse)||0;
  if(!m)return diz("Primeira vez aqui. Comece no ritmo em que dá para conversar.","first_time");
  if(pse>p.pMax)return diz("Passou do esforço planejado. Diminua o ritmo e feche o tempo.","too_heavy");
  if(m<p.rMin)return diz("Mantenha o ritmo e tente chegar a "+p.rMin+" minutos.","below_range");
  if(pse&&pse<p.pMin)return diz("Sobrou fôlego. Suba um pouco o ritmo, a carga ou a inclinação.","easy");
  return diz("No alvo. Mantenha o tempo e tente ir um pouco mais longe.","ideal");
}

// Coach e dia só mostram o voltar para quem chegou por um atalho. O dia aberto pela home fica sem:
// o calendário está no mesmo lugar nas duas telas
function mostraVoltar(aba,de){return aba==="dia"?/^coach/.test(de||""):!!de;}
// ── Sessão de hoje ────────────────────────────────────────────────
const _fichas={};
function exerciciosDa(sessao){
  if(!_fichas[sessao])_fichas[sessao]=(FICHAS[sessao]||[]).map(id=>EX.find(x=>x.id===id));
  return _fichas[sessao];
}
// De onde a tela nova chega. `ordem` é a sequência dos exercícios na ficha.
// "entra" monta de baixo, "volta" só aparece, "dir"/"esq" vêm do lado, "aba" troca só o miolo.
function sentidoDaTela(antes,agora,ordem){
  if(!antes)return"entra";
  if(agora.d<antes.d)return"volta";
  const a=antes.rota,b=agora.rota,abas=["treino","coach","medalhas","ajustes"],aba=r=>r[0]==="dia"?-1:Math.max(0,abas.indexOf(r[0]));
  const ia=aba(a),ib=aba(b);
  if(ib<0||ia<0&&agora.d===antes.d)return"entra";
  if(ia!==ib)return ib>ia?"dir":"esq";
  if(ib===1&&a[1]!=="movimento"&&b[1]!=="movimento")return"aba";
  const pa=(ordem||[]).indexOf(a[2]),pb=(ordem||[]).indexOf(b[2]);
  if(ib===0&&a[1]===b[1]&&pa>=0&&pb>=0)return pb>pa?"dir":"esq";
  return"entra";
}

// Um passo da mola da rolagem: `o` é o deslocamento, `v` a velocidade dele, `alvo` vem da velocidade da rolagem.
function passoMola(m,alvo,ms){
  let{o,v}=m;
  for(let t=Math.min(ms,64);t>0;t-=8){const s=Math.min(t,8)/1000;v+=(-180*(o-alvo)-14*v)*s;o+=v*s;}
  return{o,v};
}

// ── Trocas ────────────────────────────────────────────────────────
// Um exercício no lugar de outro, só no próximo treino daquela ficha:
// {"Superiores 1":{ts,pares:{"1":83}}}. Depois do treino (ou de 7 dias) a ficha volta ao normal.
// A série feita guarda `trocaDe`, e é por ela que o outro aparelho e o histórico sabem da troca.
const TROCAS_KEY="trocas";
function leTrocas(){try{return JSON.parse(localStorage.getItem(TROCAS_KEY))||{};}catch(e){return{};}}
function _trocaViva(sessao,log,agora){
  const t=leTrocas()[sessao],hoje=diaKey(agora);
  return t&&agora-t.ts<7*DIA&&!log.some(e=>e.session===sessao&&e.ts>t.ts&&diaKey(e.ts)!==hoje)?t:null;
}
const trocasPendentes=(sessao,log,agora)=>(_trocaViva(sessao,log,agora)||{}).pares||{};
// ── Cardio a mais ──
// Um cardio incluído só neste treino fica junto das trocas (`mais`) e, depois de feito, é a própria série que o conta.
// "Cardio" é a sessão de quem faz só isso no dia: não tem ficha e não mexe na ordem dos treinos.
const SO_CARDIO="Cardio";
function cardioPendente(sessao,log,agora){const t=_trocaViva(sessao,log,agora);return t&&(sessao!==SO_CARDIO||diaKey(t.ts)===diaKey(agora))&&t.mais||[];}
function comCardio(ficha,ids){
  const r=ficha.slice();ids.forEach(id=>{const x=!r.some(y=>y.id===id)&&EX.find(e=>e.id===id&&e.eq==="cardio");if(x)r.push(Object.assign({},x,{extra:true}));});return r;
}
// `de` é o cardio a mais que sai (0 = nenhum); `para`, o que entra (0 = só tirar)
function mudaCardioDeHoje(sessao,de,para,log,agora){
  const todas=leTrocas(),mais=(sessao===SO_CARDIO?[]:cardioPendente(sessao,log,agora)).filter(id=>id!==de&&id!==para);
  if(para)mais.push(para);todas[sessao]={ts:agora,pares:trocasPendentes(sessao,log,agora),mais};
  try{localStorage.setItem(TROCAS_KEY,JSON.stringify(todas));}catch(e){return false;}
  avisaLogMudou();return true;
}
function noLugarDe(novo,ex){// o exercício novo, com o número de séries do que saiu
  const r=Object.assign({},novo,{trocaDe:ex.id});
  BLOCOS.forEach(b=>{const n=String(ex[b]).match(/^\d+(-\d+)?/);if(n)r[b]=String(novo[b]).replace(/^\d+(-\d+)?/,n[0]);});
  return r;
}
function fichaCom(sessao,pares,base){return(base||exerciciosDa(sessao)).map(ex=>{const n=pares[ex.id]&&EX.find(x=>x.id===pares[ex.id]);return n?noLugarDe(n,ex):ex;});}
function trocasFeitas(series){const p={};series.forEach(e=>{if(e.trocaDe)p[e.trocaDe]=e.exerciseId;});return p;}
function fichaDoDia(sessao,log,agora){
  const k=diaKey(agora),hoje=log.filter(e=>e.session===sessao&&diaKey(e.ts)===k),pares={},pend=trocasPendentes(sessao,log,agora);
  // Quem já tem série hoje fica: a troca espera o próximo treino
  Object.keys(pend).forEach(id=>{if(!hoje.some(e=>e.exerciseId===Number(id)))pares[id]=pend[id];});
  // Mudou a ficha depois de treinar: o treino de hoje continua sendo o que foi feito
  const m=mudancaDa(sessao),antes=m&&m.antes&&m.antes.dia===k?m.antes.ids.map(id=>EX.find(x=>x.id===id)).filter(Boolean):null;
  return comCardio(fichaCom(sessao,Object.assign(pares,trocasFeitas(hoje)),antes),cardioPendente(sessao,log,agora).concat(hoje.filter(ehCardio).map(e=>e.exerciseId)));
}
// Por que a troca não pode ser feita, em palavras. "" = pode.
function recusaTroca(sessao,de,para,log,agora,bloco,encerrados){
  const ficha=fichaDoDia(sessao,log,agora),sai=ficha.find(x=>x.id===de),entra=EX.find(x=>x.id===para);
  if(!sai)return"Esse exercício não está mais na ficha.";
  if(!entra)return"O app não tem esse exercício.";
  if(ficha.some(x=>x.id===para))return entra.n+" já está nesta ficha.";
  const ativo=treinoAtivo(log,bloco,encerrados,agora);
  if(ativo&&ativo.sessao===sessao&&seriesHoje(sai,sessao,log,agora).length)return"Você já começou "+sai.n+" neste treino.";
  return"";
}
// `de` é quem está na ficha agora. Pôr o original de volta desfaz a troca.
function trocaExercicio(sessao,de,para,log,agora){
  const sai=fichaDoDia(sessao,log,agora).find(x=>x.id===de);if(!sai)return false;
  const original=sai.trocaDe||sai.id,todas=leTrocas(),pares=Object.assign({},trocasPendentes(sessao,log,agora));
  if(para===original)delete pares[original];else pares[original]=para;
  todas[sessao]={ts:agora,pares,mais:cardioPendente(sessao,log,agora)};
  try{localStorage.setItem(TROCAS_KEY,JSON.stringify(todas));}catch(e){return false;}
  avisaLogMudou();return true;
}
// A mudança de vez vence a troca de um treino só
function esqueceTroca(sessao,de){const t=leTrocas();if(t[sessao]&&t[sessao].pares[de]){delete t[sessao].pares[de];try{localStorage.setItem(TROCAS_KEY,JSON.stringify(t));}catch(e){}avisaLogMudou();}}
const EM_USO=new Set(Object.keys(FICHAS).reduce((a,s)=>a.concat(FICHAS[s]),[]));
function sessaoInfo(s){return SESSIONS.find(x=>x.s===s)||{s:s,sub:s};}
function capaDa(s){return EX.find(x=>x.id===sessaoInfo(s).capa)||exerciciosDa(s)[0];}
function tituloSessao(s){const i=sessaoInfo(s);return String(i.sub||i.s).split(" · ").pop().replace(/^./,c=>c.toUpperCase());}
function seriesHoje(ex,sessao,log,agora){
  const k=diaKey(agora),id=trackId(ex);
  return log.filter(e=>e.exerciseId===id&&e.session===sessao&&diaKey(e.ts)===k).sort((a,b)=>a.ts-b.ts);
}
// Séries do treino anterior deste movimento, em qualquer programa
function seriesAnteriores(ex,log,agora){
  const id=trackId(ex),hoje=diaKey(agora);
  const antes=log.filter(e=>e.exerciseId===id&&diaKey(e.ts)!==hoje).sort((a,b)=>a.ts-b.ts);
  if(!antes.length)return[];
  const u=antes[antes.length-1],k=diaKey(u.ts);
  return antes.filter(e=>diaKey(e.ts)===k&&e.session===u.session);
}
function ultimaSerie(ex,log){
  const id=trackId(ex);let u=null;
  log.forEach(e=>{if(e.exerciseId===id&&(!u||e.ts>u.ts))u=e;});
  return u;
}
// O que a pessoa digitou por último neste movimento, mesmo sem salvar a série. Fica no
// aparelho e perde para uma série salva depois (aqui ou em outro aparelho da conta).
const DIGITADO_KEY="ultimo_digitado";
function guardaDigitado(ex,v){
  const t=leJSON(DIGITADO_KEY,{});t[trackId(ex)]={carga:v.carga,reps:v.reps,ts:Date.now()};
  return gravaJSON(DIGITADO_KEY,t);
}
function valoresIniciais(ex,log,sug){
  const u=ultimaSerie(ex,log),d=leJSON(DIGITADO_KEY,{})[trackId(ex)],x=d&&(!u||d.ts>u.ts)?d:u;
  return{carga:x?Number(x.carga)||0:sug.carga||0,reps:Number(x&&x.reps)||sug.rMin||8};
}
// Base da sugestão. No meio do treino vale a série que acabou de sair. Na
// primeira do dia, o conjunto do treino anterior: a última série dele é a mais
// cansada, e sozinha mandava reduzir uma carga que estava certa.
function referencia(ex,log,agora){
  const u=ultimaSerie(ex,log);
  if(!u||diaKey(u.ts)===diaKey(agora))return u;
  const a=seriesAnteriores(ex,log,agora),m=c=>Math.round(media(a.map(e=>Number(e[c])||0).filter(Boolean)));
  return Object.assign({},u,{reps:m("reps"),pse:m("pse")});
}
// Quanto a carga da ficha subiu, em média, por exercício: cada um é comparado com o primeiro
// registro dele, e o ponto do dia é a média dos que já têm registro. Ficha só com peso do corpo
// compara repetições.
function progressaoDaFicha(exs,log){
  const ids=exs.map(trackId),l=log.filter(e=>ids.includes(e.exerciseId)).sort((a,b)=>a.ts-b.ts),comCarga=l.length>0&&l.every(ehCardio)?"min":l.some(e=>Number(e.carga)>0);
  const dias=[],primeiro={},ultimo={};
  l.forEach(e=>{
    const v=Number(e[_campo(comCarga)])||0;if(v<=0)return;
    const k=diaKey(e.ts);let d=dias[dias.length-1];if(!d||d.k!==k)dias.push(d={k,ts:e.ts,maior:{}});
    d.maior[e.exerciseId]=Math.max(d.maior[e.exerciseId]||0,v);
  });
  const pontos=dias.map(d=>{
    Object.keys(d.maior).forEach(id=>{if(!primeiro[id])primeiro[id]=d.maior[id];ultimo[id]=d.maior[id];});
    return{ts:d.ts,valor:media(Object.keys(ultimo).map(id=>ultimo[id]-primeiro[id]))};
  });
  return{pontos,comCarga:comCarga||!l.length};
}
function progressoSessao(sessao,bloco,log,agora){
  const linhas=fichaDoDia(sessao,log,agora).map(ex=>{
    const feitas=seriesHoje(ex,sessao,log,agora),planejadas=seriesPlanejadas(ex,bloco);
    return{ex,feitas,planejadas,completo:planejadas>0&&feitas.length>=planejadas};
  });
  const total=linhas.reduce((a,l)=>a+l.planejadas,0);
  const feitas=linhas.reduce((a,l)=>a+Math.min(l.feitas.length,l.planejadas),0);
  // Continua pelo que já começou; senão, pelo primeiro ainda aberto
  const aberto=linhas.filter(l=>!l.completo);
  const comecado=aberto.filter(l=>l.feitas.length).sort((a,b)=>b.feitas[b.feitas.length-1].ts-a.feitas[a.feitas.length-1].ts)[0];
  return{linhas,total,feitas,completo:total>0&&aberto.length===0,comecou:linhas.some(l=>l.feitas.length>0),proximo:(comecado||aberto[0]||{}).ex||null};
}
// Treino iniciado e ainda não encerrado. `encerrados` = {"2026-12-22|Superiores 1":ts}
function treinoAtivo(log,bloco,encerrados,agora){
  let u=null;log.forEach(e=>{if(e.session&&(!u||e.ts>u.ts))u=e;});
  if(!u||agora-u.ts>JANELA_ATIVA||diaKey(u.ts)!==diaKey(agora))return null;
  if((encerrados||{})[diaKey(agora)+"|"+u.session]>=u.ts)return null;
  const p=progressoSessao(u.session,bloco,log,agora);
  if(p.completo||!exerciciosDa(u.session).length)return null;
  return Object.assign({sessao:u.session},p);
}

// ── Recomendação do dia (segue o ciclo, não o calendário) ─────────
const PRIMEIRO_USO_SPLIT={1:"Superiores 1",2:"Superiores 2",3:null,4:"Inferiores",5:"Superiores 3",6:null,0:null};
const DEPOIS_DO_DESCANSO={3:"Inferiores",6:"Superiores 1",0:"Superiores 1"};
// Treinos do GRUPOS já resolvidos: o próprio treino foi feito, ou o músculo dele recebeu ao menos
// metade das séries da ficha. Vale a semana, de segunda a domingo; na segunda, também o domingo.
function gruposFeitos(log,agora,ativo){
  const seg=(new Date(agora).getDay()+6)%7,ini=+addDias(agora,-Math.max(1,seg)),hoje=diaKey(agora);
  const semana=log.filter(e=>e.ts>=ini&&e.ts<=agora),musculo=new Map(EX.map(x=>[trackId(x),x.m]));
  return new Set(Object.keys(GRUPO_ALVO).filter(s=>{
    if(ativo&&ativo.sessao===s)return false;
    if(semana.some(e=>e.session===s))return true;
    const eh=m=>GRUPO_ALVO[s].m.test(m||"");
    const plano=exerciciosDa(s).filter(x=>eh(x.m)).reduce((a,x)=>a+seriesPlanejadas(x,"b1"),0);
    return semana.filter(e=>eh(musculo.get(e.exerciseId))).length>=plano/2;
  }));
}
// Os dias marcados, corrigidos pelo que a pessoa fez na semana. Devolve uma função: dia → {treina,adiantado}.
// Treinou num dia livre: repõe um dia marcado que ela perdeu antes ou, se não perdeu nenhum, adianta o próximo,
// e o dia dele vira descanso. Nada é guardado: sai do histórico, então apagar as séries desfaz a troca.
function agendaDaSemana(prog,log){
  const feitos=new Set(),semanas={};let primeiro=Infinity;
  log.forEach(e=>{if(e&&e.ts&&prog.cycle.some(c=>c.session===e.session)){feitos.add(diaKey(e.ts));primeiro=Math.min(primeiro,e.ts);}});
  return d=>{
    const i=(new Date(d).getDay()+6)%7,seg=addDias(d,-i),k=diaKey(seg);
    if(!semanas[k]){
      const fez=[0,1,2,3,4,5,6].filter(x=>feitos.has(diaKey(addDias(seg,x)))),pend=new Set(prog.dias.filter(x=>!fez.includes(x))),adiantado={};
      fez.filter(x=>!prog.dias.includes(x)).forEach(x=>{
        const l=[...pend].sort(),perdido=l.find(m=>m<x&&+addDias(seg,m)>primeiro),m=perdido!==undefined?perdido:l.find(m=>m>x);
        if(m!==undefined){pend.delete(m);if(m>x)adiantado[m]=diaKey(addDias(seg,x));}
      });
      semanas[k]={treina:x=>pend.has(x)||fez.includes(x),adiantado};
    }
    return{treina:semanas[k].treina(i),adiantado:semanas[k].adiantado[i]};
  };
}
function recomendacao(programa,log,agora,ativo){
  const prog=PROGRAMS[programa]||PROGRAMS[programaInicial()],ciclo=prog.cycle;
  // Quem treina em mais de um lugar tem o mesmo treino em cada um: feito no prédio, conta em casa
  if(prog.iguais)log=log.map(e=>prog.iguais[e.session]&&prog.iguais[e.session]!==e.session?Object.assign({},e,{session:prog.iguais[e.session]}):e);
  const noCiclo=new Set(ciclo.filter(i=>i.type==="workout").map(i=>i.session));
  const hoje=diaKey(agora);
  let ultimo=null;
  log.forEach(e=>{
    if(!noCiclo.has(e.session)||(ativo&&ativo.sessao===e.session&&diaKey(e.ts)===hoje))return;
    if(!ultimo||e.ts>ultimo.ts)ultimo=e;
  });
  const feitos=programa==="grupos"?gruposFeitos(log,agora,ativo):new Set();
  if(feitos.size===noCiclo.size)feitos.clear();// semana completa: o ciclo recomeça
  const depoisDe=s=>{
    const i=s?ciclo.findIndex(x=>x.type==="workout"&&x.session===s):-1,pulou=[];
    let descanso=false;
    for(let k=1;k<=ciclo.length;k++){
      const it=ciclo[(i+k)%ciclo.length];
      if(it.type!=="workout")descanso=true;
      else if(feitos.has(it.session)&&it.session!==s)pulou.push(it.session);
      else return{sessao:it.session,descanso,pulou};
    }
  };
  if(!ultimo){
    const dow=new Date(agora).getDay();
    if(programa==="split"||!PROGRAMS[programa]){
      const s=PRIMEIRO_USO_SPLIT[dow];
      return s?{status:"treino",sessao:s}:{status:"descanso",sessao:DEPOIS_DO_DESCANSO[dow]};
    }
    const p=depoisDe(null);return{status:prog.dias&&!agendaDaSemana(prog,log)(agora).treina?"descanso":"treino",sessao:p.sessao,pulou:p.pulou};
  }
  const prox=depoisDe(ultimo.session);
  if(diaKey(ultimo.ts)===hoje)return{status:"feito",sessao:prox.sessao,feito:ultimo.session,descanso:prox.descanso};
  // O descanso do ciclo vale para o dia seguinte. Depois disso, o treino está liberado:
  // antes a Home repetia "Descanso" até alguém treinar, mesmo semanas depois.
  const diasParado=Math.round((addDias(agora,0)-addDias(ultimo.ts,0))/DIA);
  if(prog.dias){// com dia marcado, vale o calendário da pessoa
    const livre=!agendaDaSemana(prog,log)(agora).treina;
    return{status:livre?"descanso":"treino",sessao:prox.sessao,ultimo:ultimo.ts,diasParado,pulou:prox.pulou};
  }
  if(prox.descanso&&diasParado<=1)return{status:"descanso",sessao:prox.sessao,ultimo:ultimo.ts};
  return{status:"treino",sessao:prox.sessao,ultimo:ultimo.ts,diasParado,pulou:prox.pulou};
}
// O que está programado para um dia, de hoje em diante: {sessao} ou {descanso:true,proximo,quando}.
// Com dias marcados, os treinos seguem na ordem por esses dias; sem eles, seguem o ciclo do programa dia a dia.
function previsaoDoDia(programa,log,agora,chave,ativo){
  const prog=PROGRAMS[programa]||PROGRAMS[programaInicial()],ciclo=prog.cycle,rec=recomendacao(programa,log,agora,ativo),n=ciclo.length;
  const pos=s=>Math.max(0,ciclo.findIndex(x=>x.type==="workout"&&x.session===s)),treinoDe=i=>{while(ciclo[i%n].type!=="workout")i++;return i%n;};
  const iguais=prog.iguais||{},agenda=prog.dias&&agendaDaSemana(prog,log.map(e=>iguais[e.session]?Object.assign({},e,{session:iguais[e.session]}):e));
  const marcado=d=>agenda(d).treina,em=ativo&&ciclo.some(x=>x.session===ativo.sessao)?ativo.sessao:null;
  let i=pos(em||rec.sessao),folga=!em&&rec.status==="feito"&&!!rec.descanso,achou=null,troca;
  for(let k=0;k<=60;k++){
    const d=addDias(agora,k),key=diaKey(d);let s=null;
    if(!k){// hoje: só gasta um treino da fila quando ainda é dia de treinar
      if(em||rec.status==="treino"&&(!prog.dias||marcado(d))){s=ciclo[i].session;i++;}
      else if(rec.status==="feito"&&key===chave)s=rec.feito;
    }else if(prog.dias){if(marcado(d)){i=treinoDe(i);s=ciclo[i].session;i++;}}
    else if(folga)folga=false;
    else{const it=ciclo[i%n];i++;if(it.type==="workout")s=it.session;}
    if(achou&&s)return{descanso:true,proximo:s,quando:key,adiantado:troca};
    if(key===chave){if(s)return{sessao:s};achou=key;troca=agenda&&agenda(d).adiantado;}
  }
  return{descanso:true};
}
// Os dias com bolinha na faixa da semana: de hoje em diante, onde há treino programado
function diasComTreino(programa,log,agora,dias,ativo){
  return dias.filter(d=>(d.hoje||d.futuro)&&!d.feito&&previsaoDoDia(programa,log,agora,d.key,ativo).sessao).map(d=>d.key);
}
function duracaoEstimada(sessao,bloco,descanso){
  const seg=exerciciosDa(sessao).reduce((a,x)=>a+segundosDaLinha(x,bloco,descanso),0);
  return Math.max(5,Math.round(seg/60/5)*5);
}
// Quanto falta do treino em andamento, em minutos
function minutosQueFaltam(ativo,bloco,descanso){
  const s=ativo.linhas.reduce((a,l)=>{const n=l.planejadas-Math.min(l.planejadas,l.feitas.length);return a+(!n?0:l.ex.eq==="cardio"?segundosDaLinha(l.ex,bloco,descanso):n*(40+descanso));},0);
  return Math.max(5,Math.round(s/300)*5);
}
// Há quantas semanas as séries vêm sendo salvas no bloco atual
function semanasNoBloco(log,bloco,agora){
  const ord=log.filter(e=>e.block).sort((a,b)=>a.ts-b.ts);
  let ini=null,ant=agora;
  for(let i=ord.length-1;i>=0;i--){
    if(ord[i].block!==bloco||ant-ord[i].ts>PAUSA_LONGA)break;
    ini=ord[i].ts;ant=ord[i].ts;
  }
  return ini===null?0:Math.floor((agora-ini)/(7*DIA))+1;
}
function avisoDeBloco(log,bloco,agora){
  const n=semanasNoBloco(log,bloco,agora),max=BLOCO_SEMANAS[bloco];
  if(n<=max)return null;
  return{semanas:n,max,proximo:BLOCOS[(BLOCOS.indexOf(bloco)+1)%4]};
}

const DIAS_CURTOS=["seg","ter","qua","qui","sex","sáb","dom"];
const DIAS_LONGOS=["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"];
// Os dias que rolam no alto: três semanas cheias, a de hoje e as duas vizinhas. Um dia mais longe, aberto
// pelo calendário do mês, traz a semana dele e as vizinhas dela. Conta treino de qualquer programa.
function tresSemanas(ts,log,agora){
  const segunda=t=>{const d=addDias(t,0);return addDias(d,-((d.getDay()+6)%7));},hoje=addDias(agora,0),esta=segunda(agora),dele=segunda(ts);
  const meio=Math.abs(dele-esta)<7.5*DIA?esta:dele,com=new Set(log.filter(e=>e&&e.session&&e.ts).map(e=>diaKey(e.ts)));
  return Array.from({length:21},(_,i)=>{const d=addDias(meio,i-7);
    return{ts:+d,key:diaKey(d),num:d.getDate(),feito:com.has(diaKey(d)),hoje:+d===+hoje,futuro:d>hoje};});
}

// ── Painel da Home ────────────────────────────────────────────────
// Quantos kg cada exercício subiu, em média: a maior carga dele na semana contra a do último dia
// antes dela. Comparar exercício com exercício não pune a semana que ainda não acabou, nem a fase
// de menos repetições. Sem treino com peso nesta semana, vale a passada. Semana leve não entra.
function cargaDaSemana(doPrograma,log,agora){
  const seg=addDias(agora,-((new Date(agora).getDay()+6)%7)),comPeso=e=>e&&e.ts&&Number(e.carga)>0&&e.block!=="dl";
  for(const passada of[false,true]){
    const ini=+addDias(seg,passada?-7:0),fim=passada?+seg:agora+1,maior={};
    doPrograma.forEach(e=>{if(comPeso(e)&&e.ts>=ini&&e.ts<fim)maior[e.exerciseId]=Math.max(maior[e.exerciseId]||0,Number(e.carga));});
    const ids=Object.keys(maior);if(!ids.length)continue;
    const deltas=[];
    ids.forEach(id=>{
      const antes=log.filter(e=>comPeso(e)&&String(e.exerciseId)===id&&e.ts<ini);if(!antes.length)return;
      const dia=diaKey(Math.max.apply(null,antes.map(e=>e.ts)));
      deltas.push(maior[id]-Math.max.apply(null,antes.filter(e=>diaKey(e.ts)===dia).map(e=>Number(e.carga))));
    });
    return{passada,delta:deltas.length?num1(media(deltas)):null};
  }
  return null;
}
// O ritmo conta os treinos de todos os programas: o dia treinado vale, qualquer que seja a ficha
function metricasHome(log,agora){
  const nomes=new Set(Object.values(PROGRAMS).flatMap(p=>p.iguais?Object.keys(p.iguais):p.sessions).concat(SO_CARDIO));
  const hoje=addDias(agora,0),Y=hoje.getFullYear(),M=hoje.getMonth();
  const porDia={},porMov={},pseMes=[];
  log.forEach(e=>{
    if(!e||!e.ts||!nomes.has(e.session))return;
    porDia[diaKey(e.ts)]=true;
    const dt=new Date(e.ts);
    if(dt.getFullYear()===Y&&dt.getMonth()===M){
      if(Number(e.pse)>0&&!ehCardio(e))pseMes.push(Number(e.pse));
      if(Number(e.carga)>0)(porMov[e.exerciseId]=porMov[e.exerciseId]||[]).push(e);
    }
  });
  const dias=tresSemanas(agora,log,agora);
  const dias28=Array.from({length:28},(_,i)=>{const d=addDias(hoje,i-27);return{ts:+d,feito:!!porDia[diaKey(d)],hoje:i===27};});
  let evolucao=null;
  Object.keys(porMov).forEach(id=>{
    const a=porMov[id].sort((x,y)=>x.ts-y.ts),delta=num1(a[a.length-1].carga-a[0].carga);
    if(delta>0&&(!evolucao||delta>evolucao.delta))evolucao={id:a[0].exerciseId,nome:a[a.length-1].exerciseName||"Exercício",delta,de:a[0].carga,para:a[a.length-1].carga};
  });
  return{dias,dias28,treinos28:dias28.filter(d=>d.feito).length,
    carga:cargaDaSemana(log.filter(e=>e&&nomes.has(e.session)),log,agora),pseMedio:media(pseMes),evolucao};
}

// ── Histórico ─────────────────────────────────────────────────────
function agrupaTreinos(log){
  const g={};
  log.forEach(e=>{
    if(!e||!e.session||!e.ts)return;
    const k=diaKey(e.ts)+"|"+e.session;
    (g[k]=g[k]||{key:k,sessao:e.session,series:[]}).series.push(e);
  });
  return Object.values(g).map(t=>{
    t.series.sort((a,b)=>a.ts-b.ts);
    const s=t.series,ini=s[0].ts,fim=s[s.length-1].ts;
    const mov={};
    s.forEach(e=>{(mov[e.exerciseId]=mov[e.exerciseId]||{id:e.exerciseId,nome:e.exerciseName||"Exercício",series:[]}).series.push(e);});
    const movimentos=Object.values(mov).map(m=>{const mx=c=>Math.max.apply(null,m.series.map(e=>Number(e[c])||0));return Object.assign(m,{carga:mx("carga"),reps:mx("reps"),minutos:mx("minutos"),km:mx("km")});})
      .sort((a,b)=>a.series[0].ts-b.series[0].ts);
    // ts é o fim da série; soma a duração da primeira para contar o treino todo
    const min=Math.round((fim-ini)/60000+(Number(s[0].duration)||0)/60),soma=c=>num1(s.reduce((a,e)=>a+(Number(e[c])||0),0)),forca=semCardio(s);
    return Object.assign(t,{ini,fim,movimentos,minutos:s.length>1||ehCardio(s[0])?min:0,cardio:soma("minutos"),km:soma("km"),
      reps:s.reduce((a,e)=>a+(Number(e.reps)||0),0),
      pse:media(forca.map(e=>Number(e.pse)||0).filter(Boolean)),
      pesadas:forca.filter(e=>Number(e.pse)>=9).length,
      bloco:(s.find(e=>e.block)||{}).block||null});
  }).sort((a,b)=>b.fim-a.fim);
}
// Tudo de um movimento, somando os três programas
function historicoMovimento(id,log){
  const dias=agrupaTreinos(log.filter(e=>e.exerciseId===id)).reverse();
  const comCarga=dias.some(d=>d.movimentos[0].minutos>0)?"min":dias.some(d=>d.movimentos[0].carga>0);
  const pontos=dias.map(d=>({ts:d.fim,valor:d.movimentos[0][_campo(comCarga)],sessao:d.sessao,dia:diaKey(d.ini),series:d.series}))
    .filter(p=>p.valor>0);
  let recorde=null;pontos.forEach(p=>{if(!recorde||p.valor>recorde.valor)recorde=p;});
  return{id,comCarga,pontos,recorde,dias:dias.reverse(),totalSeries:dias.reduce((a,d)=>a+d.series.length,0)};
}
// O primeiro treino e cada vez que a marca subiu: são os degraus da evolução
function marcosDe(pontos){let topo=0;return pontos.filter(p=>p.valor>topo&&(topo=p.valor)).map(p=>({ts:p.ts,valor:p.valor,dia:p.dia}));}
// A marca batida nas séries de hoje, comparada com os treinos anteriores; null se não bateu ou se é a primeira vez
function marcaBatida(id,feitas,log){
  const hoje=new Set(feitas.map(e=>e.id)),h=historicoMovimento(id,log.filter(e=>!hoje.has(e.id)));
  if(!h.recorde)return null;
  const para=Math.max(0,...feitas.map(e=>Number(e[_campo(h.comCarga)])||0));
  return para>h.recorde.valor?{de:h.recorde.valor,para,comCarga:h.comCarga}:null;
}
// Treinos por semana, da mais antiga à atual. A semana começa na segunda
function semanasDoMovimento(dias,agora,n){
  const seg=ts=>+addDias(ts,-((new Date(ts).getDay()+6)%7)),atual=seg(agora),conta=Array(n).fill(0);
  dias.forEach(d=>{const k=n-1-Math.round((atual-seg(d.ini))/(7*DIA));if(k>=0&&k<n)conta[k]++;});
  return conta;
}
function textoSerie(e){if(ehCardio(e))return fmtNum(e.minutos)+" min"+(Number(e.km)>0?", "+fmtNum(e.km)+" km":"");return(Number(e.carga)>0?fmtKg(e.carga)+" × ":"")+(Number(e.reps)||"?")+(Number(e.carga)>0?"":" reps");}
// "16 kg × 12, 11, 10" quando a carga não muda; senão, série a série
function textoSeries(l){
  if(l.length<2||l.some(ehCardio)||!l.every(e=>Number(e.carga)===Number(l[0].carga)))return l.map(textoSerie).join(", ");
  const r=l.map(e=>Number(e.reps)||"?").join(", ");
  return Number(l[0].carga)>0?fmtKg(l[0].carga)+" × "+r:r+" reps";
}
function fmtMarca(v,comCarga){return comCarga==="min"?fmtNum(v)+" min":comCarga?fmtKg(v):plural(num1(v),"rep","reps");}
function listaMovimentos(log){
  const ids=Array.from(new Set(log.map(e=>e.exerciseId)));
  return ids.map(id=>{
    const ex=EX.find(x=>x.id===id),h=historicoMovimento(id,log);
    if(!h.dias.length)return null;
    return{id,nome:ex?ex.n:(h.dias[0].series[0].exerciseName||"Exercício"),grupo:ex?ex.f:"Outros",ts:h.dias[0].fim,h};
  }).filter(Boolean).sort((a,b)=>b.ts-a.ts);
}
// Até `n` itens da lista, espalhados do primeiro ao último
function amostra(l,n){return l.length>n?Array.from({length:n},(_,i)=>l[Math.round(i*(l.length-1)/(n-1))]):l;}
// Quanto um movimento subiu do primeiro treino ao mais recente; null com um treino só
function ganhoDo(m){const p=m.h.pontos;return p.length>1?num1(p[p.length-1].valor-p[0].valor):null;}
const _kgAntes=(a,b)=>(b.h.comCarga===true)-(a.h.comCarga===true)||(a.h.comCarga==="min")-(b.h.comCarga==="min");// quilos, depois repetições, depois minutos
// O exercício que conta a história da ficha: o que mais subiu (em quilos; senão, em repetições). Se nenhum subiu, o que
// tem mais treinos. Uma média de todos não dizia de quem era o número. null antes do segundo treino.
function destaqueDaFicha(exs,log){
  const l=exs.map(ex=>{const m={ex,h:historicoMovimento(ex.id,log)};return Object.assign(m,{ganho:ganhoDo(m)});}).filter(m=>m.ganho!==null);
  const sobe=m=>m.ganho>0?1:0;
  return l.sort((a,b)=>(sobe(b)-sobe(a))||_kgAntes(a,b)||(sobe(a)?b.ganho-a.ganho:b.h.pontos.length-a.h.pontos.length))[0]||null;
}
// A aba Evolução: o corpo todo e cada grupo, com a curva do ganho médio por exercício. Exercício
// feito uma vez só não tem com o que comparar e fica fora da média.
function evolucaoPorGrupo(movs,log){
  const de=(nome,l)=>{
    const r=progressaoDaFicha(l.filter(m=>m.h.pontos.length>1).map(m=>({id:m.id})),log),p=r.pontos;
    const ord=l.slice().sort((a,b)=>_kgAntes(a,b)||(ganhoDo(b)||0)-(ganhoDo(a)||0)||b.ts-a.ts);
    return{nome,movs:ord,pontos:p,comCarga:r.comCarga,ganho:p.length?num1(p[p.length-1].valor):null};
  };
  const tem=Array.from(new Set(movs.map(m=>m.grupo))),ordem=["Costas","Peito","Ombro","Braços","Pernas","Core","Cardio"];
  return[de("Todos",movs)].concat(ordem.filter(g=>tem.includes(g)).concat(tem.filter(g=>!ordem.includes(g))).map(g=>de(g,movs.filter(m=>m.grupo===g))));
}
// Brilho de cada músculo no mapa do corpo: o que mais subiu em kg vale 1; treinado sem ganho em kg, .2
function calorDosMusculos(movs,musculosDe){
  const g={};
  movs.forEach(m=>(musculosDe(m.id)||[]).forEach(x=>{(g[x]=g[x]||[]).push(m.h.comCarga===true?Math.max(0,ganhoDo(m)||0):0);}));
  const ks=Object.keys(g),v={};ks.forEach(k=>{v[k]=media(g[k]);});
  const mx=Math.max(0,...ks.map(k=>v[k])),r={};ks.forEach(k=>{r[k]=mx?.2+.8*v[k]/mx:.5;});
  return r;
}
// Os músculos de um treino: 1 para o mais trabalhado, .5 ou mais para os outros
function luzDoTreino(t,musculosDe){
  const n={};t.movimentos.forEach(m=>(musculosDe(m.id)||[]).forEach(x=>{n[x]=(n[x]||0)+1;}));
  const mx=Math.max(1,...Object.values(n)),r={};Object.keys(n).forEach(k=>{r[k]=.4+.6*n[k]/mx;});
  return r;
}
// Onde cada série caiu dentro do treino, de 0 a 1. O registro é salvo no fim da série
function linhaDoTempo(t){
  const l=t.movimentos.flatMap((m,i)=>m.series.map(e=>({i,ini:e.ts-(Number(e.duration)||(Number(e.minutos)||0)*60||40)*1000,fim:e.ts}))).sort((a,b)=>a.fim-b.fim);
  if(l.length<2)return[];
  const de=Math.min(...l.map(x=>x.ini)),total=l[l.length-1].fim-de;
  return l.map(x=>({i:x.i,x:(x.ini-de)/total,w:(x.fim-x.ini)/total}));
}
// Como cada exercício foi contra a última vez dele, treino a treino, na régua de analisaTreino
function placarDosTreinos(treinos){
  const ultimo={},r={};
  treinos.slice().reverse().forEach(t=>{
    const leve=t.bloco==="dl",status=t.movimentos.map(m=>!ultimo[m.id]?"novo":leve?"leve":comparaMovimento(m,ultimo[m.id]).status);
    r[t.key]={status,subiu:status.filter(s=>s==="subiu").length,comparados:status.filter(s=>s!=="novo"&&s!=="leve").length};
    if(!leve)t.movimentos.forEach(m=>{ultimo[m.id]=m;});
  });
  return r;
}
// Meses contados em sequência, para andar de um ano a outro só somando
function mesDe(ts){const d=new Date(ts);return d.getFullYear()*12+d.getMonth();}
function calendarioDoMes(n,treinos,agora){
  const ano=Math.floor(n/12),mes=n%12,ini=new Date(ano,mes,1),hoje=diaKey(agora),doMes=treinos.filter(t=>mesDe(t.ini)===n);
  return{ano,mes,treinos:doMes,vazios:(ini.getDay()+6)%7,// casas antes do dia 1, com a semana na segunda
    dias:Array.from({length:new Date(ano,mes+1,0).getDate()},(_,i)=>{const key=diaKey(new Date(ano,mes,i+1));
      return{num:i+1,key,hoje:key===hoje,futuro:key>hoje,treinos:doMes.filter(t=>diaKey(t.ini)===key)};})};
}
// Marcas superadas num treino, contra tudo que veio antes dele
function recordesDo(treino,log){
  return treino.movimentos.map(m=>{
    const antes=log.filter(e=>e.exerciseId===m.id&&e.ts<treino.ini);
    if(!antes.length)return null;
    const comCarga=medidaDe(m),campo=_campo(comCarga);
    const marca=Math.max.apply(null,antes.map(e=>Number(e[campo])||0));
    return marca>0&&m[campo]>marca?{id:m.id,nome:m.nome,de:marca,para:m[campo],comCarga}:null;
  }).filter(Boolean);
}
function comentariosDo(treino,treinos){
  const out=[],bloco=treino.bloco||"b1";
  const amostra=(treino.ini<desdeDa(treino.sessao)?[]:exerciciosDa(treino.sessao)).filter(x=>x.eq!=="cardio").map(x=>parseBloco(x[bloco])).find(Boolean)||{pMin:6,pMax:8};
  if(treino.series.every(ehCardio))return[treino.pse>7?"Foi puxado. No próximo cardio, um ritmo em que dá para conversar recupera melhor.":"Some uns 5 minutos por semana ou vá um pouco mais longe no mesmo tempo."];
  const alvo="PSE "+faixa(amostra.pMin,amostra.pMax);
  if(treino.pse>0){
    if(treino.pse>amostra.pMax+.3)out.push("Ficou mais pesado que o alvo do bloco ("+alvo+"). Na próxima, reduza um pouco a carga.");
    else if(treino.pse<amostra.pMin-.3)out.push("Ficou leve para o alvo do bloco ("+alvo+"). Se a técnica estiver boa, suba um pouco a carga.");
    else out.push("Esforço dentro do alvo do bloco ("+alvo+"). Mantenha a carga e busque mais 1 repetição.");
  }
  if(treino.pesadas>=3&&treino.pse>amostra.pMax)out.push(treino.pesadas+" séries chegaram perto da falha. Cuide do descanso antes do próximo treino.");
  const antes=treinos.filter(t=>t.fim<treino.ini);
  let sobe=null,desce=null;
  treino.movimentos.forEach(m=>{
    if(!(m.carga>0))return;
    for(const t of antes){
      const p=t.movimentos.find(x=>x.id===m.id);
      if(!p||!(p.carga>0))continue;
      const d=num1(m.carga-p.carga);
      if(d>0&&(!sobe||d>sobe.d))sobe={d,m,p};
      if(d<0&&(!desce||d<desce.d))desce={d,m,p};
      break;
    }
  });
  if(sobe)out.push(sobe.m.nome+" subiu de "+fmtKg(sobe.p.carga)+" para "+fmtKg(sobe.m.carga)+".");
  else if(desce)out.push(desce.m.nome+" caiu de "+fmtKg(desce.p.carga)+" para "+fmtKg(desce.m.carga)+". Pode ser cansaço ou ajuste de técnica.");
  return out.slice(0,3);
}

function nomeCurto(n){return n.replace(/\s*[—(].*$/,"").replace(/ (na|nas|com|c\/|em) .*$/,"");}

// ── Análise de um treino (tela do dia) ────────────────────────────
// Compara com a última vez do mesmo movimento, em qualquer programa. A carga
// manda; com a mesma carga valem as reps; com as mesmas reps, o esforço.
function comparaMovimento(m,p){
  const dc=num1(m.carga-p.carga),sinal=v=>(v>0?"+":"−")+fmtNum(Math.abs(v));
  if(m.minutos>0||p.minutos>0){// no cardio: o tempo, depois a distância, depois o esforço
    const dm=num1(m.minutos-p.minutos),dk=m.km&&p.km?num1(m.km-p.km):0,e=x=>media(x.series.map(s=>Number(s.pse)||0).filter(Boolean));
    if(Math.abs(dm)>=1)return{status:dm>0?"subiu":"desceu",texto:sinal(dm)+" min"};
    if(dk)return{status:dk>0?"subiu":"desceu",texto:sinal(dk)+" km"};
    return e(m)&&e(p)&&e(p)-e(m)>=1?{status:"subiu",texto:"Mais fácil"}:{status:"igual",texto:"Igual"};
  }
  if(dc)return{status:dc>0?"subiu":"desceu",texto:sinal(dc)+" kg"};
  const topo=x=>x.series.filter(e=>(Number(e.carga)||0)===x.carga&&Number(e.reps)>0),a=topo(m),b=topo(p);
  if(!a.length||!b.length)return{status:"igual",texto:"Mesma carga"};
  const soma=l=>l.reduce((x,e)=>x+Number(e.reps),0),iguais=a.length===b.length;
  const dr=iguais?soma(a)-soma(b):num1(soma(a)/a.length-soma(b)/b.length);
  if(iguais?dr!==0:Math.abs(dr)>=.5)return{status:dr>0?"subiu":"desceu",texto:sinal(dr)+(Math.abs(dr)===1?" rep":" reps")+(iguais?"":" por série")};
  const pse=l=>media(l.map(e=>Number(e.pse)||0).filter(Boolean)),pa=pse(a),pb=pse(b);
  if(pa&&pb&&pb-pa>=1)return{status:"subiu",texto:"Mais fácil"};
  return{status:"igual",texto:"Igual"};
}
function analisaTreino(t,treinos,bloco,emAndamento){
  const blocoT=t.bloco||bloco,leve=blocoT==="dl",ficha=t.ini<desdeDa(t.sessao)?[]:comCardio(fichaCom(t.sessao,trocasFeitas(t.series)),t.series.filter(ehCardio).map(e=>e.exerciseId)),soCardio=t.series.every(ehCardio);
  const antes=treinos.filter(x=>x.fim<t.ini),depois=treinos.filter(x=>x.ini>t.fim);
  const tem=(x,id)=>x.movimentos.find(m=>m.id===id);
  const movimentos=t.movimentos.map(m=>{
    // Semana leve não serve de régua: contra ela, qualquer volta parece evolução
    const ta=antes.find(x=>x.bloco!=="dl"&&tem(x,m.id)),p=ta&&tem(ta,m.id);
    const c=!p?{status:"novo",texto:"Primeira vez"}:leve?{status:"leve",texto:"Semana leve"}:comparaMovimento(m,p);
    const ex=ficha.find(x=>trackId(x)===m.id)||EX.find(x=>x.id===m.id);
    let proxima=null;
    if(ex&&(EM_USO.has(m.id)||ex.eq==="cardio")&&!emAndamento&&!depois.some(x=>tem(x,m.id))){// sugestão velha só confunde
      const u=m.series[m.series.length-1],med=k=>Math.round(media(m.series.map(e=>Number(e[k])||0).filter(Boolean)));
      const s=getSugestao(ex,Object.assign({},u,{reps:med("reps"),pse:med("pse")}),bloco,u.ts);
      proxima={carga:s.carga,reps:s.rMin?faixa(s.rMin,s.rMax)+(s.cardio?" min":" reps"):s.guarda?"máximo menos "+s.guarda:"máximo de reps",motivo:s.motivo,muda:num1(s.carga-(Number(u.carga)||0))};
    }
    return Object.assign({},m,c,{antes:p?{ts:ta.fim,series:p.series}:null,cargaAntes:p?p.carga:0,proxima});
  });
  const conta=s=>movimentos.filter(m=>m.status===s).length;
  const kg=movimentos.filter(m=>m.antes&&(m.carga>0||m.cargaAntes>0)).map(m=>m.carga-m.cargaAntes);
  const anterior=antes.find(x=>x.sessao===t.sessao&&x.bloco!=="dl")||null;
  // Tempo: em série (cronômetro) e o descanso real entre séries do mesmo exercício
  const crono=t.series.filter(e=>Number(e.duration)>0),emSerie=Math.round(crono.reduce((a,e)=>a+Number(e.duration),0)/60);
  const pausas=[],plano=[];
  t.movimentos.forEach(m=>m.series.forEach((e,i)=>{
    if(!i||!(Number(e.duration)>0))return;
    const s=(e.ts-m.series[i-1].ts)/1000-Number(e.duration);
    if(s>10&&s<900){pausas.push(s);if(Number(e.restSeconds)>0)plano.push(Number(e.restSeconds));}
  }));
  const descanso=pausas.length>=3?Math.round(media(pausas)):0,descansoPlano=plano.length?Math.round(media(plano)):0;
  const alvo=ficha.filter(x=>soCardio===(x.eq==="cardio")).map(x=>parseBloco(x[blocoT])).find(Boolean)||null;
  const planejadas=ficha.reduce((a,x)=>a+seriesPlanejadas(x,blocoT),0);
  const faltou=emAndamento?[]:ficha.filter(x=>!tem(t,trackId(x))).map(x=>x.n);

  // Um conselho por causa: quem já descansou bastante e mesmo assim cansou
  // precisa de menos carga, não de mais descanso (nem de menos).
  const leituras=[],diz=(titulo,texto,recorde)=>leituras.push({titulo,texto,recorde});
  const lista=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" e "+l[l.length-1];
  const longo=descanso>0&&descansoPlano>0&&descanso-descansoPlano>=40,pesado=!!alvo&&t.pse>alvo.pMax+.3;
  let queda=null;
  t.movimentos.forEach(m=>{
    const a=m.series[0],b=m.series[m.series.length-1],ra=Number(a.reps),rb=Number(b.reps);
    if(m.series.length>2&&Number(a.carga)===Number(b.carga)&&ra>=6&&rb>0&&rb/ra<=.7&&(!queda||rb/ra<queda.f))queda={f:rb/ra,nome:nomeCurto(m.nome),ra,rb};
  });
  const recordes=recordesDo(t,treinos.reduce((a,x)=>a.concat(x.series),[]));
  if(recordes.length)diz(recordes.length===1?"Recorde novo":recordes.length+" recordes novos",
    lista(recordes.slice(0,3).map(r=>nomeCurto(r.nome)+" com "+fmtMarca(r.para,r.comCarga)).concat(recordes.length>3?["mais "+(recordes.length-3)]:[]))+".",true);
  if(alvo&&t.pse>0){
    const v="A média foi "+fmtNum(t.pse)+" e o alvo era "+faixa(alvo.pMin,alvo.pMax)+".";
    if(pesado&&soCardio)diz("Esforço acima do alvo",v+" Na próxima, diminua o ritmo.");
    else if(pesado)diz("Esforço acima do alvo",v+(t.pesadas>=3?" Em "+t.pesadas+" séries você chegou perto da falha.":"")+(longo?" Você já descansou bastante, então tire um pouco de carga.":" Na próxima, tire um pouco de carga ou descanse mais."));
    else if(t.pse<alvo.pMin-.3)diz("Sobrou esforço",v+(leve?" É o esperado numa semana leve.":soCardio?" Na próxima, suba um pouco o ritmo.":" Se a técnica estiver boa, suba a carga."));
    else diz("Esforço no alvo",v+(soCardio?" Mantenha o tempo e tente ir mais longe.":" Mantenha a carga e busque mais 1 repetição."));
  }
  if(queda)diz("As repetições caíram",queda.nome+" foi de "+queda.ra+" para "+queda.rb+" com a mesma carga. "+(longo?"Comece um pouco mais leve.":"Descanse mais entre as séries ou comece um pouco mais leve."));
  if(longo&&!pesado&&!queda){
    const ganho=Math.round((descanso-descansoPlano)*pausas.length/60);
    diz("Descanso maior que o plano","Foram "+fmtRelogio(descanso)+" em média entre séries, e o plano era "+fmtRelogio(descansoPlano)+"."+(ganho>=3?" No tempo certo, o treino fica uns "+ganho+" min mais curto.":""));
  }
  if(faltou.length)diz(faltou.length===1?"Faltou 1 exercício":"Faltaram "+faltou.length+" exercícios",lista(faltou.slice(0,3).map(nomeCurto).concat(faltou.length>3?["mais "+(faltou.length-3)]:[]))+"."+(faltou.every(n=>EX.some(x=>x.n===n&&x.eq==="cardio"))?"":" Comece por "+(faltou.length===1?"ele":"eles")+" na próxima."));

  const subiu=conta("subiu"),igual=conta("igual"),desceu=conta("desceu"),comparados=subiu+igual+desceu;
  const veredito=leve?"Semana leve: o objetivo era recuperar, não bater marca."
    :!comparados?"Primeira vez destes exercícios. O próximo treino já terá comparação."
    :!subiu&&!desceu?"Você manteve o nível da última vez."
    :subiu>=desceu?(subiu===comparados&&subiu>1?"Todos os "+subiu+" exercícios evoluíram.":subiu+" de "+comparados+(subiu===1?" exercício evoluiu.":" exercícios evoluíram."))
    :desceu+" de "+comparados+(desceu===1?" exercício ficou":" exercícios ficaram")+" abaixo da última vez.";
  return{movimentos,recordes,subiu,igual,desceu,comparados,veredito,anterior,emSerie,descanso,descansoPlano,alvo,planejadas,faltou,leituras,
    dCarga:!leve&&kg.length?num1(media(kg)):null,// kg por exercício, em média, sobre a última vez de cada um
    dMinutos:anterior&&!emAndamento&&anterior.minutos&&t.minutos?t.minutos-anterior.minutos:null};
}

// Esforço contra a faixa da ficha: "baixo", "dentro", "alto", ou "" quando não há faixa
function nivelPse(valor,alvo){return!valor||!alvo||!(alvo[1]>0)?"":valor<alvo[0]?"baixo":valor>alvo[1]?"alto":"dentro";}
const PSE_TEXTO={1:"Muito leve",2:"Muito leve",3:"Leve",4:"Leve",5:"Sobravam 5 ou mais repetições",6:"Sobravam 4 repetições",7:"Sobravam 3 repetições",8:"Sobravam 2 repetições",9:"Sobrava 1 repetição",10:"Falha: não saía mais nenhuma"};
const PSE_CARDIO={1:"Muito leve",2:"Muito leve",3:"Leve, dá para cantar",4:"Leve",5:"Dá para conversar",6:"Conversa com pausas",7:"Só frases curtas",8:"Só algumas palavras",9:"Quase sem fôlego",10:"No limite"};
