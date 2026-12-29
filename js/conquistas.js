// Medalhas: o que cada uma pede e quando foi ganha. Tudo sai das séries salvas, então vale para o que já
// foi treinado e acompanha a conta. Só o "já mostrei esta" fica no aparelho.
const TREINO_VALE=4;// séries para um treino contar: abrir a ficha e desistir não vale medalha
const FAMILIAS=[
  {id:"constancia",nome:"Constância",como:"Semanas seguidas com 4 dias de treino, ou 3 no Full Body",niveis:[2,4,8,12,26,52],un:["semana","semanas"]},
  {id:"mes",nome:"Mês cheio",como:"Meses com 12 dias de treino ou mais",niveis:[1,2,3,6,9,12],un:["mês","meses"]},
  {id:"estrada",nome:"Estrada",como:"Treinos feitos",niveis:[1,10,25,50,100,200],un:["treino","treinos"]},
  {id:"forca",nome:"Força",como:"Quilos a mais num mesmo exercício, desde a primeira vez",niveis:[5,10,15,20,30,40],un:["kg","kg"]},
  {id:"recordes",nome:"Recordes",como:"Marcas batidas, somando todos os exercícios",niveis:[5,10,25,50,100,200],un:["recorde","recordes"]},
  {id:"dorsais",nome:"Dorsais",como:"Séries de costas, a sua prioridade",niveis:[50,100,250,500,1000,2000],un:["série","séries"]}
];
const ESPECIAIS=[
  {id:"corpo",nome:"Corpo inteiro",como:"Treine todos os grupos musculares na mesma semana",frase:"Todos os grupos musculares treinados na mesma semana."},
  {id:"subiu",nome:"Tudo subiu",como:"Evolua em todos os exercícios de um treino",frase:"Todos os exercícios do treino evoluíram de uma vez."},
  {id:"faixa",nome:"Na medida",como:"Faça um treino inteiro na faixa de PSE da ficha",frase:"Um treino inteiro no esforço certo, série por série."},
  {id:"leve",nome:"Descanso ativo",como:"Complete 3 treinos na semana leve",frase:"Semana leve completa. É nela que o músculo se recupera."},
  {id:"volta",nome:"De volta",como:"Volte a treinar depois de 14 dias parado",frase:"Você parou e voltou. Essa é a parte mais difícil."},
  {id:"barra",nome:"Barra fixa",como:"Registre a primeira série de barra fixa",frase:"A primeira série de barra fixa está registrada."}
];
const _GRUPOS_DO_CORPO=[["peito","peitoSuperior"],["dorsal"],["ombroFrente","ombroLateral","ombroTras"],["biceps","triceps"],["quadriceps","posterior","gluteo","panturrilha"],["abdomen"]];
const _segunda=ts=>+addDias(ts,-((new Date(ts).getDay()+6)%7));
const _quantos=(n,[um,varios])=>n.toLocaleString("pt-BR")+" "+(n===1?um:varios);

// `emCurso` é a chave do treino em andamento: ele só vale como treino feito depois de terminar
function medalhasDe(log,musculosDe,emCurso,agora){
  const todos=agrupaTreinos(log).reverse(),feitos=todos.filter(t=>t.series.length>=TREINO_VALE&&t.key!==emCurso);
  // Com ficha própria, a meta é a rotina que a pessoa escolheu, e somem as medalhas que não são para ela
  const eu=perfilPessoal(),noMes=eu?Math.min(12,Math.round(eu.dias*3.2)):12;
  const comos=eu?{constancia:"Semanas seguidas com "+eu.dias+" dias de treino",mes:"Meses com "+noMes+" dias de treino ou mais"}:{};
  const temBarra=!eu||eu.locais.some(l=>[25,26].some(i=>podeFazer(eu,l).has(i)));
  const familias=FAMILIAS.filter(f=>f.id!=="dorsais"||!eu||eu.prioridade.includes("Costas"));
  const ganha={},atual={},marca=(id,ts,frase)=>{if(!ganha[id])ganha[id]={ts,frase};};
  const sobe=(fam,n,ts,frase)=>FAMILIAS.find(f=>f.id===fam).niveis.forEach(v=>{if(n>=v)marca(fam+"-"+v,ts,frase(v));});
  // Estrada
  feitos.forEach((t,i)=>sobe("estrada",i+1,t.fim,v=>v===1?"O primeiro treino está feito. Tudo começa aqui.":v+" treinos feitos desde "+fmtDiaAno(feitos[0].ini,t.fim)+"."));
  atual.estrada=feitos.length;
  // Constância e mês cheio contam dias, não treinos: dois no mesmo dia são um dia de treino
  const semanas={},meses={};let seguidas=0,ultimaBoa=0,cheios=0;
  feitos.forEach(t=>{
    const s=_segunda(t.ini),d=diaKey(t.ini),S=semanas[s]=semanas[s]||{dias:new Set(),full:true},M=meses[mesDe(t.ini)]=meses[mesDe(t.ini)]||new Set();
    S.dias.add(d);S.full=S.full&&t.sessao.indexOf("Full Body")===0;
    if(!S.ok&&S.dias.size>=(eu?eu.dias:S.full?3:4)){
      S.ok=true;seguidas=ultimaBoa&&+addDias(ultimaBoa,7)===s?seguidas+1:1;ultimaBoa=s;
      sobe("constancia",seguidas,t.fim,v=>v+" semanas seguidas sem falhar.");
    }
    if(!M.has(d)){M.add(d);if(M.size===noMes)sobe("mes",++cheios,t.fim,v=>v===1?"Um mês com "+noMes+" dias de treino.":v+" meses com "+noMes+" dias de treino ou mais.");}
  });
  atual.constancia=ultimaBoa&&ultimaBoa>=+addDias(_segunda(agora),-7)?seguidas:0;// a semana em curso ainda pode fechar
  atual.mes=cheios;
  // Força, recordes, dorsais e barra fixa valem na hora em que a série é salva
  const base={},topo={};let recordes=0,costas=0,melhor=0;
  todos.forEach(t=>{
    t.movimentos.forEach(m=>{
      const p=topo[m.id],campo=_campo(medidaDe(m)),serieDe=v=>m.series.find(e=>(Number(e[campo])||0)>=v).ts;
      if(p&&p[campo]>0&&m[campo]>p[campo])sobe("recordes",++recordes,serieDe(m[campo]),v=>"Você já superou as suas marcas "+v+" vezes.");
      topo[m.id]={carga:Math.max(m.carga,p?p.carga:0),reps:Math.max(m.reps,p?p.reps:0),minutos:Math.max(m.minutos||0,p?p.minutos:0)};
      if(m.carga>0&&t.bloco!=="dl"){
        const de=base[m.id]=base[m.id]||m.carga,ganho=num1(m.carga-de);
        if(ganho>melhor){melhor=ganho;sobe("forca",ganho,serieDe(m.carga),()=>nomeCurto(m.nome)+" foi de "+fmtNum(de)+" para "+fmtKg(m.carga)+".");}
      }
    });
    t.series.forEach(e=>{
      if((musculosDe(e.exerciseId)||[]).includes("dorsal"))sobe("dorsais",++costas,e.ts,v=>v.toLocaleString("pt-BR")+" séries para as costas, a sua prioridade.");
      if((e.exerciseId===25||e.exerciseId===26)&&Number(e.reps)>0)marca("barra",e.ts);
    });
  });
  atual.forca=melhor;atual.recordes=recordes;atual.dorsais=costas;
  // Especiais
  const placar=placarDosTreinos(todos),porSemana={},leves={};
  feitos.forEach((t,i)=>{
    const s=_segunda(t.ini),G=porSemana[s]=porSemana[s]||new Set(),p=placar[t.key];
    t.movimentos.forEach(m=>(musculosDe(m.id)||[]).forEach(x=>G.add(x)));
    if(_GRUPOS_DO_CORPO.every(g=>g.some(x=>G.has(x))))marca("corpo",t.fim);
    if(p.comparados>=4&&p.subiu===p.comparados)marca("subiu",t.fim);
    if(t.bloco==="dl"&&(leves[s]=(leves[s]||0)+1)===3)marca("leve",t.fim);
    if(i&&t.ini-feitos[i-1].fim>=14*DIA)marca("volta",t.fim);
    if(t.series.length>=9&&t.series.every(e=>{const ex=EX.find(x=>x.id===e.exerciseId),b=ex&&parseBloco(ex[e.block]);return b&&nivelPse(Number(e.pse),[b.pMin,b.pMax])==="dentro";}))marca("faixa",t.fim);
  });
  const monta=(id,x)=>Object.assign(x,{id,ts:ganha[id]?ganha[id].ts:0,frase:ganha[id]&&ganha[id].frase||x.frase});
  return familias.flatMap(f=>f.niveis.map((v,i)=>monta(f.id+"-"+v,{fam:f.id,nivel:i,alvo:v,atual:Math.min(v,atual[f.id]),
      num:f.id==="forca"?"+"+v:v>=1000?v/1000+"k":String(v),nome:f.id==="forca"?"+"+v+" kg":f.id==="constancia"?v+" semanas seguidas":f.id==="mes"?v+(v===1?" mês cheio":" meses cheios"):_quantos(v,f.un)+(f.id==="dorsais"?" de costas":""),como:comos[f.id]||f.como,un:f.un})))
    .concat(ESPECIAIS.filter(e=>e.id!=="barra"||temBarra).map(e=>monta(e.id,{fam:"especial",nivel:5,icone:e.id,nome:e.nome,como:e.como,frase:e.frase})));
}
// A que está mais perto de sair, para dar um alvo
function proximaMedalha(lista){
  const vistas={};
  return lista.filter(m=>m.alvo&&!m.ts&&!vistas[m.fam]&&(vistas[m.fam]=1)).sort((a,b)=>b.atual/b.alvo-a.atual/a.alvo)[0]||null;
}
// Quais medalhas ainda não apareceram neste aparelho. As antigas entram caladas: vieram de outro aparelho
// ou de uma correção no histórico. Na primeira vez, `estreia` pede um resumo em vez de uma festa por medalha.
const JANELA_FESTA=3*DIA;
function medalhasNovas(lista,vistas,agora){
  const ganhas=lista.filter(m=>m.ts),marcadas=Object.assign({},vistas);
  ganhas.forEach(m=>{marcadas[m.id]=Math.max(m.ts,marcadas[m.id]||0);});
  const novas=vistas?ganhas.filter(m=>m.ts>(vistas[m.id]||0)&&agora-m.ts<JANELA_FESTA).sort((a,b)=>a.ts-b.ts):[];
  return{novas,vistas:marcadas,estreia:!vistas&&ganhas.length>0,mudou:!vistas||ganhas.some(m=>m.ts>(vistas[m.id]||0))};
}
