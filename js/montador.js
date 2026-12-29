// Montador: toda ficha nova é pensada pelo Claude, com todas as respostas do começo (função `coach`, no servidor).
// Não há ficha de reserva: se ele não responde, as respostas ficam guardadas e a pessoa tenta de novo.
// As regras de perfil.js só dizem o que ele pode usar e conferem o que ele devolveu.
const ERROS_FICHA={
  offline:"Você está sem internet. Suas respostas estão guardadas.",
  login:"Entre na sua conta para o Coach montar a ficha. Suas respostas estão guardadas.",
  limite:"Você já montou muitas fichas hoje. Suas respostas estão guardadas: tente amanhã.",
  ocupado:"O Coach está ocupado agora. Suas respostas estão guardadas: tente em um minuto."
};
const erroDaFicha=e=>ERROS_FICHA[e.message]||"O Coach não respondeu. Suas respostas estão guardadas.";
const limiteDeTempo=p=>p.minutos*60+120;
const maxExercicios=p=>p.nivel==="comecando"?6:9;

// Tudo o que a pessoa respondeu e, para cada lugar, só o que ela pode fazer
function pedidoDaFicha(p){
  const l=[],diz=t=>l.push(t),descanso=descansoDe(p),dias=diasMarcados(p)||SEMANA_PADRAO[p.dias],imc=imcDe(p),m=metaDePeso(p);
  diz("Respostas da pessoa");
  diz("Sexo: "+({homem:"homem",mulher:"mulher"}[p.sexo]||"não informado"));
  diz("Objetivo: "+OBJETIVOS[p.objetivo].nome+" ("+OBJETIVOS[p.objetivo].texto.toLowerCase()+")"+(corpoDe(p)?". Corpo que quer: "+CORPOS[p.corpo].nome:""));
  diz("Prioridade: "+(_junta(p.prioridade)||"nenhuma, corpo todo por igual"));
  diz("Experiência: "+NIVEIS[p.nivel].nome+" ("+NIVEIS[p.nivel].texto.toLowerCase()+")");
  diz("Dias de treino: "+p.dias+" por semana ("+_junta(dias.map(d=>DIAS_LONGOS[d].toLowerCase()))+")");
  diz("Tempo por treino: "+p.minutos+" minutos");
  if(p.cardio)diz("Cardio que prefere: "+(_junta(preferidosDe(p).map(c=>CARDIOS[c].nome.toLowerCase()))||"não quer cardio")+(p.cardio.includes("esporte")?". O esporte ela faz nos dias sem treino":""));
  diz("Dores: "+(_junta((p.dores||[]).map(d=>DORES[d].toLowerCase()))||"nenhuma"));
  diz("Peso: "+(p.peso?fmtNum(p.peso)+" kg":"não informado")+". Altura: "+(p.altura?p.altura+" cm":"não informada")+(imc?". IMC: "+fmtNum(imc.valor):"")+". Gordura: "+(p.gordura?p.gordura+"%":"não informada")+(m?". Meta: "+fmtNum(p.meta)+" kg":""));
  p.locais.forEach(k=>diz("Lugar \""+k+"\": "+LOCAIS[k].nome+(k==="academia"?", com os aparelhos comuns":", com "+(_junta(itensDe(p,k).map(i=>ITENS[i].toLowerCase()))||"só o peso do corpo")+((p.halterMax||{})[k]?"; halteres até "+p.halterMax[k]+" kg":""))+(maquinasDe(p,k).length?". Aparelhos que cadastrou: "+_junta(maquinasDe(p,k).map(m=>m.nome)):"")));
  diz("\nLimites");
  diz("Treinos: exatamente "+p.dias+". Cada um com uma ficha para cada lugar: "+p.locais.join(", ")+".");
  diz("Exercícios por ficha: de 3 a "+maxExercicios(p)+". Segundos por ficha: no máximo "+limiteDeTempo(p)+".");
  const vezes=vezesDeCardio(p),min=minutosDeCardio(p);
  if(vezes)diz("Cardio: ponha um exercício de cardio, e só um, em "+(vezes===p.dias?"todos os treinos":vezes+" dos "+p.dias+" treinos")+", sempre como o último da ficha. São "+min+" a "+(min+5)+" minutos corridos, sem séries, já dentro do limite de segundos; ele não conta no número de exercícios nem nas séries semanais. Varie entre os que a pessoa prefere. Evite pôr corrida, escada ou corda no treino de pernas e na véspera dele.");
  else diz("Cardio: nenhum nas fichas.");
  const ditos=new Set();// quem treina em mais de um lugar: cada exercício é descrito uma vez, e nos outros lugares vai só o id
  p.locais.forEach(k=>{
    const pode=podeFazer(p,k),cardios=cardiosDaFicha(p,k),repete=[...pode].filter(id=>ditos.has(id));
    diz("\nExercícios que dá para fazer em \""+k+"\" (id, nome, músculo, detalhe, equipamento, segundos com 3 séries e descanso):");
    EX.filter(x=>pode.has(x.id)&&!ditos.has(x.id)).forEach(x=>{ditos.add(x.id);diz(x.id+" | "+x.n+" | "+(_musculoDe(x.id)==="Core"?"Abdômen":_musculoDe(x.id))+" | "+x.m.replace(/ — /g,", ")+" | "+(EQUIPAMENTO[x.eq]||"").replace(" MC-1000","")+" | "+segundosDe(x,descanso));});
    if(repete.length)diz("Em \""+k+"\" também dá para fazer estes, já descritos acima (ids): "+repete.join(", "));
    if(cardios.length){diz("Cardio que a pessoa prefere em \""+k+"\" (id, nome, detalhe, segundos):");cardios.map(id=>EX.find(x=>x.id===id)).forEach(x=>diz(x.id+" | "+x.n+" | "+x.m+" | "+segundosDe(x,descanso)));}
  });
  return l.join("\n");
}

// Devolve o plano pronto para guardar e o que está errado nele. `grave` é o que nunca pode ir para a pessoa
function confereFicha(p,r){
  const grave=[],leve=[],treinos=Array.isArray(r&&r.treinos)?r.treinos:[],plano={},nome=id=>(EX.find(x=>x.id===id)||{n:"id "+id}).n,descanso=descansoDe(p);
  if(treinos.length!==p.dias)return{grave:["São "+p.dias+" treinos, e vieram "+treinos.length+"."],leve};
  const meus=treinos.map(t=>({musculos:[...new Set(t.musculos||[])].slice(0,3),corpoInteiro:!!t.corpo_inteiro})),nomes=meus.map(nomeDoTreino);
  meus.forEach((t,i)=>{if(!t.musculos.length)grave.push("O treino "+(i+1)+" veio sem músculos no nome.");});
  nomes.forEach((n,i)=>{if(nomes.indexOf(n)!==i)grave.push("Dois treinos se chamam \""+n+"\".");});
  p.locais.forEach(k=>{
    const cardios=cardiosDaFicha(p,k),pode=new Set([...podeFazer(p,k),...cardios]),eh=id=>cardios.includes(id);
    plano[k]=treinos.map((t,i)=>{
      const ids=((t.fichas||[]).find(f=>f.lugar===k)||{}).exercicios||[],forca=ids.filter(id=>!eh(id)),onde="Treino "+(i+1)+" em "+k+": ";
      ids.filter(id=>!pode.has(id)).forEach(id=>grave.push(onde+nome(id)+" não está na lista do lugar."));
      if(new Set(ids).size<ids.length)grave.push(onde+"exercício repetido.");
      if(forca.length<3||forca.length>maxExercicios(p))grave.push(onde+forca.length+" exercícios; vale de 3 a "+maxExercicios(p)+".");
      if(ids.every(id=>pode.has(id))){
        const s=ids.reduce((a,id)=>a+segundosDe(EX.find(x=>x.id===id),descanso),0);
        if(s>limiteDeTempo(p)&&forca.length>3)(s>limiteDeTempo(p)*1.15?grave:leve).push(onde+s+" segundos, e o limite é "+limiteDeTempo(p)+".");
        meus[i].musculos.filter(m=>!ids.some(id=>_doMusculo(m,id))).forEach(m=>leve.push(onde+"o nome fala em "+m.toLowerCase()+", mas não há exercício disso."));
      }
      if(ids.length-forca.length>1||ids.slice(0,-1).some(eh))leve.push(onde+"o cardio é um só, e o último da ficha.");
      return ids;
    });
    const tem=plano[k].filter(ids=>ids.some(eh)).length;
    if(cardios.length&&tem<vezesDeCardio(p))leve.push("Em "+k+", o cardio aparece em "+plural(tem,"treino","treinos")+", e são "+vezesDeCardio(p)+".");
  });
  // A prioridade aparece em dois dias e soma pelo menos 9 séries (6 no abdômen), se as regras mostram que o equipamento deixa
  if(!grave.length&&p.prioridade.length){
    const da=montaPlano(vezesDeCardio(p)?Object.assign({},p,{minutos:p.minutos-minutosDeCardio(p)}):p);
    p.locais.forEach(k=>p.prioridade.forEach(g=>{
      const tem=contaGrupo(plano[k],g),minimo=Math.min(g==="Abdômen"?6:9,contaGrupo(da[k],g)),dias=plano[k].filter(ids=>contaGrupo([ids],g)).length;
      if(tem<minimo||p.dias>2&&dias<2&&minimo>3)leve.push("Em "+k+", "+g.toLowerCase()+" é prioridade e tem só "+tem+" séries, em "+plural(dias,"treino","treinos")+". Precisa de pelo menos "+minimo+" séries, em 2 treinos.");
    }));
  }
  return{grave,leve,plano,treinos:meus,porque:String(r.porque||"").trim().slice(0,600)};
}

// Pede, confere e, se algo não fechou, devolve os erros ao Claude uma vez
async function montaComClaude(p){
  const pedido=pedidoDaFicha(p);let boa=null,extra="";
  for(let vez=0;vez<2;vez++){
    let r;try{r=await chamaCoach({ficha:pedido+extra});}catch(e){if(boa)break;throw e;}
    const c=confereFicha(p,r);
    if(!c.grave.length)boa=c;
    if(!c.grave.length&&!c.leve.length)break;
    extra="\n\nVocê já respondeu isto:\n"+JSON.stringify(r)+"\nO app conferiu e achou estes problemas. Corrija todos e devolva a ficha inteira:\n"+c.grave.concat(c.leve).slice(0,20).join("\n");
  }
  if(!boa)throw new Error("falhou");
  const nomes=boa.treinos.map(t=>t.musculos);
  p.locais.forEach(k=>{boa.plano[k]=poeCardio(p,k,boa.plano[k],nomes);});
  return Object.assign({},p,{plano:boa.plano,treinos:boa.treinos,porque:boa.porque});
}
