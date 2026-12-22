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
function fmtVolume(v){return v>=1000?(v/1000).toFixed(1).replace(".",",")+" t":Math.round(v)+" kg";}
function faixa(a,b){return a===b?String(a):a+"–"+b;}
function media(arr){return arr.length?arr.reduce((a,b)=>a+b,0)/arr.length:0;}
function plural(n,um,varios){return n+" "+(n===1?um:varios);}

// ── Prescrição ("3-4x8-10 | PSE 7-8", "3x10/perna", "3× máx") ─────
function parseBloco(str){
  const s=String(str||"");
  const se=s.match(/(\d+)(?:-(\d+))?\s*[x×]/i),re=s.match(/[x×]\s*(\d+)(?:-(\d+))?/i),ps=s.match(/PSE\s*(\d+)(?:-(\d+))?/i);
  if(!se||!re)return null;
  return{seriesMin:+se[1],seriesMax:+(se[2]||se[1]),rMin:+re[1],rMax:+(re[2]||re[1]),
    pMin:ps?+ps[1]:6,pMax:ps?+(ps[2]||ps[1]):8,porPerna:/\/perna/i.test(s)};
}
function seriesPlanejadas(ex,bloco){const m=String((ex&&ex[bloco])||"").match(/(\d+)/);return m?+m[1]:0;}
function fmtPrescricao(ex,bloco){
  const p=parseBloco(ex[bloco]);
  if(!p){const n=seriesPlanejadas(ex,bloco);return n?{series:n+" × máximo",pse:""}:{series:"",pse:""};}
  return{series:faixa(p.seriesMin,p.seriesMax)+" × "+faixa(p.rMin,p.rMax)+(p.porPerna?" por perna":""),pse:"PSE "+faixa(p.pMin,p.pMax)};
}

// ── Sugestão de carga ─────────────────────────────────────────────
function getLoadStep(ex){
  if(!ex)return 2.5;
  if(ex.f==="Braços"||ex.f==="Ombro")return 1;
  return ex.eq==="halter"?2:2.5;
}
const SUG_TOM={ideal:"bom",progressing:"bom",easy:"subir",low_effort:"subir",first_time:"neutro",missing_reps:"neutro",below_range:"neutro",retorno:"neutro",too_heavy:"descer"};
function getSugestao(ex,ultima,bloco,agora){
  const nome=BLOCO_NOME[bloco]||"bloco",deload=bloco==="dl",b1=bloco==="b1",b3=bloco==="b3";
  const p=parseBloco(ex&&ex[bloco]);
  const semPeso=ex&&ex.eq==="corporal"&&!(ultima&&Number(ultima.carga)>0);
  if(!p)return{carga:ultima?Number(ultima.carga)||0:0,rMin:0,rMax:0,pMin:0,pMax:0,
    motivo:"Faça o máximo de repetições com boa técnica e pare antes de perder a forma.",status:"first_time"};
  const base={carga:0,rMin:p.rMin,rMax:p.rMax,pMin:p.pMin,pMax:p.pMax};
  if(!ultima){
    const m=semPeso?"Primeira vez aqui. Comece só com o peso do corpo e mire no esforço indicado."
      :deload?"Carga leve: a semana é de recuperação."
      :b3?"Escolha uma carga firme, que você controle do começo ao fim."
      :"Escolha uma carga confortável e mire no esforço indicado.";
    return Object.assign(base,{motivo:m,status:"first_time"});
  }
  const pse=Number(ultima.pse||0),carga=Number(ultima.carga||0),r=Number(ultima.reps||0),step=getLoadStep(ex);
  const com=(c,motivo,status)=>Object.assign(base,{carga:num1(Math.max(0,c)),motivo,status});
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
    return com(carga+step,semPeso?"Topo das repetições com folga. Hora de adicionar peso.":"Topo das repetições com folga. Suba a carga.","easy");
  }
  if(pse<p.pMin){
    if(deload)return com(carga,"Esforço leve, como pede o deload. Mantenha.","ideal");
    return com(carga,"Sobrou esforço. Mantenha a carga e busque mais repetições.","low_effort");
  }
  if(r<p.rMin)return com(carga,"Faltaram repetições para a faixa. Mantenha a carga e tente chegar a "+p.rMin+".","below_range");
  if(r<=p.rMax)return com(carga,deload?"Carga leve no alvo. Mantenha."
    :r===p.rMax?"Você bateu o topo da faixa. Mantenha a carga e, se repetir com folga, suba."
    :"No alvo do "+nome+". Mantenha a carga e tente mais 1 repetição.","ideal");
  return com(carga,"Você passou da faixa de repetições. Se a técnica está boa, suba a carga na próxima.","progressing");
}

// ── Sessão de hoje ────────────────────────────────────────────────
function exerciciosDa(sessao){return EX.filter(x=>x.s===sessao);}
function sessaoInfo(s){return SESSIONS.find(x=>x.s===s)||{s:s,sub:s};}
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
// Base da sugestão. No meio do treino vale a série que acabou de sair. Na
// primeira do dia, o conjunto do treino anterior: a última série dele é a mais
// cansada, e sozinha mandava reduzir uma carga que estava certa.
function referencia(ex,log,agora){
  const u=ultimaSerie(ex,log);
  if(!u||diaKey(u.ts)===diaKey(agora))return u;
  const a=seriesAnteriores(ex,log,agora),m=c=>Math.round(media(a.map(e=>Number(e[c])||0).filter(Boolean)));
  return Object.assign({},u,{reps:m("reps"),pse:m("pse")});
}
function progressoSessao(sessao,bloco,log,agora){
  const linhas=exerciciosDa(sessao).map(ex=>{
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
function recomendacao(programa,log,agora,ativo){
  const prog=PROGRAMS[programa]||PROGRAMS.split,ciclo=prog.cycle;
  const noCiclo=new Set(ciclo.filter(i=>i.type==="workout").map(i=>i.session));
  const hoje=diaKey(agora);
  let ultimo=null;
  log.forEach(e=>{
    if(!noCiclo.has(e.session)||(ativo&&ativo.sessao===e.session&&diaKey(e.ts)===hoje))return;
    if(!ultimo||e.ts>ultimo.ts)ultimo=e;
  });
  const depoisDe=s=>{
    const i=ciclo.findIndex(x=>x.type==="workout"&&x.session===s);
    let descanso=false;
    for(let k=1;k<=ciclo.length;k++){
      const it=ciclo[(i+k)%ciclo.length];
      if(it.type==="workout")return{sessao:it.session,descanso};
      descanso=true;
    }
  };
  if(!ultimo){
    const dow=new Date(agora).getDay();
    if(programa==="split"||!PROGRAMS[programa]){
      const s=PRIMEIRO_USO_SPLIT[dow];
      return s?{status:"treino",sessao:s}:{status:"descanso",sessao:DEPOIS_DO_DESCANSO[dow]};
    }
    return{status:"treino",sessao:ciclo.find(i=>i.type==="workout").session};
  }
  const prox=depoisDe(ultimo.session);
  if(diaKey(ultimo.ts)===hoje)return{status:"feito",sessao:prox.sessao,feito:ultimo.session,descanso:prox.descanso};
  // O descanso do ciclo vale para o dia seguinte. Depois disso, o treino está liberado:
  // antes a Home repetia "Descanso" até alguém treinar, mesmo semanas depois.
  const diasParado=Math.round((addDias(agora,0)-addDias(ultimo.ts,0))/DIA);
  if(prox.descanso&&diasParado<=1)return{status:"descanso",sessao:prox.sessao,ultimo:ultimo.ts};
  return{status:"treino",sessao:prox.sessao,ultimo:ultimo.ts,diasParado};
}
function duracaoEstimada(sessao,bloco,descanso){
  // 40s por série, o descanso escolhido e 1 min de troca de aparelho
  const linhas=exerciciosDa(sessao);
  const series=linhas.reduce((a,x)=>a+seriesPlanejadas(x,bloco),0);
  return Math.max(5,Math.round((series*(40+descanso)+linhas.length*60)/60/5)*5);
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

// ── Painel da Home ────────────────────────────────────────────────
function metricasHome(programa,log,agora){
  const nomes=new Set((PROGRAMS[programa]||PROGRAMS.split).sessions);
  const hoje=addDias(agora,0),Y=hoje.getFullYear(),M=hoje.getMonth();
  const porDia={},porMov={},pseMes=[];
  log.forEach(e=>{
    if(!e||!e.ts||!nomes.has(e.session))return;
    const k=diaKey(e.ts),d=porDia[k]||(porDia[k]={vol:0,pse:[]});
    d.vol+=(Number(e.carga)||0)*(Number(e.reps)||0);
    if(Number(e.pse)>0)d.pse.push(Number(e.pse));
    const dt=new Date(e.ts);
    if(dt.getFullYear()===Y&&dt.getMonth()===M){
      if(Number(e.pse)>0)pseMes.push(Number(e.pse));
      if(Number(e.carga)>0)(porMov[e.exerciseId]=porMov[e.exerciseId]||[]).push(e);
    }
  });
  const seg=addDias(hoje,-((hoje.getDay()+6)%7));
  const semana=Array.from({length:7},(_,i)=>{const d=addDias(seg,i);
    return{ts:+d,num:d.getDate(),feito:!!porDia[diaKey(d)],hoje:+d===+hoje,futuro:d>hoje};});
  const dias28=Array.from({length:28},(_,i)=>{const d=addDias(hoje,i-27);return{ts:+d,feito:!!porDia[diaKey(d)],hoje:i===27};});
  const volumes=Array.from({length:8},(_,i)=>{
    const fim=addDias(hoje,-(7-i)*7);let v=0;
    for(let j=0;j<7;j++){const b=porDia[diaKey(addDias(fim,-j))];if(b)v+=b.vol;}
    return v;
  });
  let evolucao=null;
  Object.keys(porMov).forEach(id=>{
    const a=porMov[id].sort((x,y)=>x.ts-y.ts),delta=num1(a[a.length-1].carga-a[0].carga);
    if(delta>0&&(!evolucao||delta>evolucao.delta))evolucao={id:a[0].exerciseId,nome:a[a.length-1].exerciseName||"Exercício",delta,de:a[0].carga,para:a[a.length-1].carga};
  });
  return{semana,dias28,treinos28:dias28.filter(d=>d.feito).length,volumes,
    variacaoVolume:volumes[6]>0?(volumes[7]-volumes[6])/volumes[6]*100:null,pseMedio:media(pseMes),evolucao};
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
    const movimentos=Object.values(mov).map(m=>Object.assign(m,{carga:Math.max.apply(null,m.series.map(e=>Number(e.carga)||0)),reps:Math.max.apply(null,m.series.map(e=>Number(e.reps)||0))}))
      .sort((a,b)=>a.series[0].ts-b.series[0].ts);
    // ts é o fim da série; soma a duração da primeira para contar o treino todo
    const min=Math.round((fim-ini)/60000+(Number(s[0].duration)||0)/60);
    return Object.assign(t,{ini,fim,movimentos,minutos:s.length>1?min:0,
      volume:s.reduce((a,e)=>a+(Number(e.carga)||0)*(Number(e.reps)||0),0),
      reps:s.reduce((a,e)=>a+(Number(e.reps)||0),0),
      pse:media(s.map(e=>Number(e.pse)||0).filter(Boolean)),
      pesadas:s.filter(e=>Number(e.pse)>=9).length,
      bloco:(s.find(e=>e.block)||{}).block||null});
  }).sort((a,b)=>b.fim-a.fim);
}
// Tudo de um movimento, somando os três programas
function historicoMovimento(id,log){
  const dias=agrupaTreinos(log.filter(e=>e.exerciseId===id)).reverse();
  const comCarga=dias.some(d=>d.movimentos[0].carga>0);
  const pontos=dias.map(d=>({ts:d.fim,valor:comCarga?d.movimentos[0].carga:d.movimentos[0].reps,sessao:d.sessao,series:d.series}))
    .filter(p=>p.valor>0);
  let recorde=null;pontos.forEach(p=>{if(!recorde||p.valor>recorde.valor)recorde=p;});
  return{id,comCarga,pontos,recorde,dias:dias.reverse(),totalSeries:dias.reduce((a,d)=>a+d.series.length,0)};
}
function textoSerie(e){return(Number(e.carga)>0?fmtKg(e.carga)+" × ":"")+(Number(e.reps)||"?")+(Number(e.carga)>0?"":" reps");}
// "16 kg × 12, 11, 10" quando a carga não muda; senão, série a série
function textoSeries(l){
  if(l.length<2||!l.every(e=>Number(e.carga)===Number(l[0].carga)))return l.map(textoSerie).join(", ");
  const r=l.map(e=>Number(e.reps)||"?").join(", ");
  return Number(l[0].carga)>0?fmtKg(l[0].carga)+" × "+r:r+" reps";
}
function fmtMarca(v,comCarga){return comCarga?fmtKg(v):plural(num1(v),"rep","reps");}
function listaMovimentos(log){
  const ids=Array.from(new Set(log.map(e=>e.exerciseId)));
  return ids.map(id=>{
    const ex=EX.find(x=>x.id===id),h=historicoMovimento(id,log);
    if(!h.dias.length)return null;
    return{id,nome:ex?ex.n:(h.dias[0].series[0].exerciseName||"Exercício"),grupo:ex?ex.f:"Outros",ts:h.dias[0].fim,h};
  }).filter(Boolean).sort((a,b)=>b.ts-a.ts);
}
// Marcas superadas num treino, contra tudo que veio antes dele
function recordesDo(treino,log){
  return treino.movimentos.map(m=>{
    const antes=log.filter(e=>e.exerciseId===m.id&&e.ts<treino.ini);
    if(!antes.length)return null;
    const comCarga=m.carga>0,campo=comCarga?"carga":"reps";
    const marca=Math.max.apply(null,antes.map(e=>Number(e[campo])||0));
    return marca>0&&m[campo]>marca?{id:m.id,nome:m.nome,de:marca,para:m[campo],comCarga}:null;
  }).filter(Boolean);
}
function comentariosDo(treino,treinos){
  const out=[],bloco=treino.bloco||"b1";
  const amostra=exerciciosDa(treino.sessao).map(x=>parseBloco(x[bloco])).find(Boolean)||{pMin:6,pMax:8};
  const alvo="PSE "+faixa(amostra.pMin,amostra.pMax);
  if(treino.pse>0){
    if(treino.pse>amostra.pMax+.3)out.push("Ficou mais pesado que o alvo do bloco ("+alvo+"). Na próxima, reduza um pouco a carga.");
    else if(treino.pse<amostra.pMin-.3)out.push("Ficou leve para o alvo do bloco ("+alvo+"). Se a técnica estiver boa, suba um pouco a carga.");
    else out.push("Esforço dentro do alvo do bloco ("+alvo+"). Mantenha a carga e busque mais 1 repetição.");
  }
  if(treino.pesadas>=3)out.push(treino.pesadas+" séries chegaram perto da falha. Cuide do descanso antes do próximo treino.");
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

const PSE_TEXTO={1:"Muito leve",2:"Muito leve",3:"Leve",4:"Leve",5:"Sobravam 5 ou mais repetições",6:"Sobravam 4 repetições",7:"Sobravam 3 repetições",8:"Sobravam 2 repetições",9:"Sobrava 1 repetição",10:"Falha: não saía mais nenhuma"};
