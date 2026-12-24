// Perfil: as respostas do começo e a ficha montada com elas. Aqui só há regras; as telas estão em onboarding.js.
// Quem já usava o app fica com `{original:true}`: as fichas de data.js, sem mudar nada.
// Os outros têm `plano`, com os ids escolhidos para cada lugar. Ele é guardado pronto: uma versão nova do
// app não troca a ficha de ninguém sem a pessoa refazer as perguntas.
const PERFIL_KEY="perfil";
const LOCAIS={
  casa:{nome:"Em casa",curto:"Casa",em:"em casa"},predio:{nome:"Academia do prédio",curto:"Prédio",em:"no prédio"},
  academia:{nome:"Academia completa",curto:"Academia",em:"na academia"},parque:{nome:"Ao ar livre",curto:"Parque",em:"ao ar livre"}
};
const OBJETIVOS={
  massa:{nome:"Ganhar músculo",texto:"Volume e carga na medida",descanso:90},
  forca:{nome:"Ficar mais forte",texto:"Mais carga, mais descanso",descanso:120},
  definir:{nome:"Perder gordura",texto:"Baixar o percentual",descanso:60},
  voltar:{nome:"Voltar à forma",texto:"Do começo, sem pressa",descanso:90}
};
const NIVEIS={comecando:{nome:"Estou começando",texto:"Nunca treinei ou faz muito tempo"},voltando:{nome:"Estou voltando",texto:"Já treinei e parei por uns meses"},treina:{nome:"Treino há mais de um ano",texto:"Conheço os exercícios e as cargas"}};
const DORES={ombro:"Ombro",lombar:"Lombar",joelho:"Joelho"};
const GRUPOS_FOCO=["Peito","Costas","Ombro","Braços","Abdômen","Glúteos","Pernas"];
// O que se pode ter em cada lugar. Na academia completa há de tudo, e ninguém precisa marcar
const ITENS={
  halter:"Halteres",elastico:"Elástico",banco:"Banco",barraFixa:"Barra fixa",kettlebell:"Kettlebell",paralelas:"Paralelas",polia:"Polia",barra:"Barra e anilhas",sandbag:"Sandbag",
  legpress:"Leg press",extensora:"Cadeira extensora",flexora:"Mesa flexora",maqPeito:"Supino máquina",maqRemada:"Remada máquina",maqOmbro:"Ombro máquina",peckdeck:"Voador",smith:"Smith"
};
const ITENS_DO_LUGAR={
  casa:["halter","elastico","banco","barraFixa","kettlebell","paralelas","polia","barra","sandbag"],
  predio:["halter","banco","polia","legpress","extensora","flexora","maqPeito","maqRemada","peckdeck","smith","barra","kettlebell","barraFixa","elastico"],
  parque:["barraFixa","paralelas","elastico","kettlebell"]
};
const JA_MARCADOS={casa:[],predio:["halter","banco","polia"],parque:["barraFixa"]};
const PRECISA={
  1:["halter","banco"],2:["halter","banco"],3:["polia"],4:["paralelas"],5:["polia"],6:["halter","banco"],7:["polia"],8:["polia"],9:["halter","banco"],10:["polia"],
  11:["halter","banco"],12:["halter","banco"],13:["halter","banco"],14:["halter","banco"],15:["polia"],16:["polia"],17:["polia"],18:["polia"],19:["halter","banco"],20:["halter"],
  21:["halter"],22:["sandbag"],23:["halter"],24:["barraFixa"],25:["barraFixa"],26:["barraFixa"],27:["halter"],36:["sandbag","banco"],42:["polia"],44:["halter"],
  51:["halter","banco"],52:["polia"],53:["halter"],54:["halter"],76:["polia"],77:["polia"],
  79:["legpress"],80:["extensora"],81:["flexora"],82:["barra","banco"],83:["maqPeito"],84:["maqRemada"],85:["barra"],86:["peckdeck"],87:["peckdeck"],88:["maqOmbro"],89:["smith"],90:["smith"],120:["barra","banco"],
  102:["elastico"],103:["elastico"],104:["elastico"],105:["elastico"],106:["elastico"],107:["elastico"],108:["elastico"],109:["elastico"],110:["elastico"],111:["elastico"],
  112:["kettlebell"],113:["kettlebell"],114:["kettlebell"],115:["kettlebell"],116:["halter"],117:["halter"],118:["halter"],119:["halter"]
};// os que faltam aqui só pedem o corpo
// O que cada região dolorida manda tirar
const EVITA={
  ombro:[4,6,13,14,17,24,51,82,88,99,106,115,118,119],
  lombar:[120,20,21,24,82,85,89,97,111,112,114,117],
  joelho:[19,44,80,89,94]
};
const TECNICOS=[4,14,19,24,25,26,82,85,89,99,112];// pedem prática: não entram na ficha de quem começa
// Cada passo da ficha pede um movimento, e a lista vai do melhor para o que dá para fazer com menos
const PADROES={
  peito:{g:"Peito",ids:[82,1,83,116,104,91,92]},peitoAlto:{g:"Peito",ids:[2,83,3,116,104,91,92]},peitoIso:{g:"Peito",ids:[86,3,51,104,100]},
  puxada:{g:"Costas",ids:[7,102,26,25,101]},remada:{g:"Costas",ids:[8,84,9,117,85,114,103,101]},dorsal:{g:"Costas",ids:[76,10,77,51,102,103,114]},
  agacha:{g:"Pernas",ids:[79,89,27,113,105,93]},umaPerna:{g:"Pernas",ids:[19,44,80,94,113,105,93]},coxaTras:{g:"Pernas",ids:[21,81,111,112,78,95]},flexora:{g:"Pernas",ids:[81,78,21,111,95]},
  gluteo:{g:"Glúteos",ids:[120,36,22,20,112,95]},panturrilha:{g:"Pernas",ids:[90,23,96]},
  ombro:{g:"Ombro",ids:[13,88,118,115,106,99]},lateral:{g:"Ombro",ids:[54,15,107]},ombroTras:{g:"Ombro",ids:[18,16,87,110,101]},
  biceps:{g:"Braços",ids:[11,53,108,12]},triceps:{g:"Braços",ids:[5,52,6,119,109,100]},abdome:{g:"Abdômen",ids:[42,24,98,97]}
};
const REFORCO={Peito:"peitoIso",Costas:"dorsal",Ombro:"lateral","Braços":"biceps",Pernas:"umaPerna","Glúteos":"gluteo","Abdômen":"abdome"};
const DE_BAIXO=["Pernas","Glúteos","Abdômen"];
const MODELOS={
  A:{nome:"Corpo inteiro A",p:["agacha","peito","remada","coxaTras","lateral","triceps","abdome","panturrilha"]},
  B:{nome:"Corpo inteiro B",p:["puxada","umaPerna","ombro","gluteo","biceps","peitoAlto","abdome","ombroTras"]},
  C:{nome:"Corpo inteiro C",p:["agacha","peitoAlto","dorsal","flexora","ombroTras","triceps","biceps","abdome"]},
  cimaA:{nome:"Parte de cima A",p:["peito","puxada","ombro","remada","triceps","biceps","lateral","ombroTras"]},
  baixoA:{nome:"Pernas A",p:["agacha","coxaTras","umaPerna","gluteo","panturrilha","abdome"]},
  cimaB:{nome:"Parte de cima B",p:["remada","peitoAlto","dorsal","lateral","ombroTras","biceps","triceps","peitoIso"]},
  baixoB:{nome:"Pernas B",p:["gluteo","umaPerna","flexora","agacha","panturrilha","abdome"]},
  peito:{nome:"Peito e tríceps",p:["peito","peitoAlto","triceps","peitoIso","lateral","abdome"]},
  costas:{nome:"Costas e bíceps",p:["puxada","remada","biceps","dorsal","ombroTras","abdome"]},
  pernas:{nome:"Pernas",p:["agacha","coxaTras","umaPerna","gluteo","panturrilha","abdome"]},
  ombros:{nome:"Ombros e braços",p:["ombro","lateral","biceps","triceps","ombroTras","abdome"]},
  empurrar:{nome:"Empurrar",p:["ombro","peitoAlto","triceps","lateral","peitoIso","abdome"]},
  puxar:{nome:"Puxar",p:["remada","dorsal","biceps","ombroTras","puxada","abdome"]}
};
// Quais treinos e em que ordem; null é descanso. Um dia de folga separa os que usam os mesmos músculos
const SEMANAS={2:["A",null,"B",null],3:["A",null,"B",null,"C",null],4:["cimaA","baixoA",null,"cimaB","baixoB",null],
  5:["peito","costas",null,"baixoA","ombros","A",null],6:["peito","costas","baixoA","empurrar","puxar","baixoB",null]};
const treinosDe=dias=>SEMANAS[dias].filter(Boolean);
const divisaoDe=n=>n<=3?"Corpo inteiro em cada treino, com folga no meio.":n===4?"Parte de cima e pernas, duas vezes cada.":"Um grupo por dia, para dar tempo de recuperar.";

// ── A escolha dos exercícios ──────────────────────────────────────
const itensDe=(p,local)=>local==="academia"?Object.keys(ITENS).filter(i=>i!=="elastico"&&i!=="sandbag"):((p.itens||{})[local]||[]);
const foraPelaDor=p=>new Set((p.dores||[]).flatMap(d=>EVITA[d]||[]));
function podeFazer(p,local){
  const tem=new Set(itensDe(p,local)),fora=foraPelaDor(p),novato=p.nivel==="comecando",firme=p.nivel==="treina";
  const cabe=id=>{
    if(novato&&TECNICOS.includes(id)&&!(id===25&&!tem.has("polia")&&!tem.has("elastico")))return false;// só com barra fixa, a descida lenta é o caminho
    if(id===91)return !novato;// flexão
    if([100,99,4,26].includes(id))return firme;// flexões difíceis, paralelas e barra fixa pedem mais de um ano de treino
    return true;
  };
  return new Set(EX.map(x=>x.id).filter(id=>(PRECISA[id]||[]).every(t=>tem.has(t))&&!fora.has(id)&&cabe(id)));
}
const segundosDe=(x,descanso)=>seriesPlanejadas(x,"b1")*((/\/(perna|braço)/.test(x.b1)?80:40)+descanso)+60;
function ordemDe(padrao,p,local){
  const ids=PADROES[padrao].ids.slice(),max=(p.halterMax||{})[local];
  const antes=id=>{const i=ids.indexOf(id);if(i>=0){ids.splice(i,1);ids.unshift(id);}};
  if(p.nivel==="comecando"){if(padrao==="peito")antes(83);if(padrao==="remada")antes(84);if(padrao==="ombro")antes(88);}
  // Com halter leve, uma perna de cada vez rende mais que as duas juntas
  if(padrao==="agacha"&&local!=="academia"&&max&&max<=12&&p.nivel==="treina")antes(44);
  return ids;
}
function escolhe(padrao,p,local,pode,naFicha,usos){
  const temPeso=itensDe(p,local).length>0,cabo=itensDe(p,local).includes("polia");let melhor=null,menor=1e9;
  ordemDe(padrao,p,local).forEach((id,i)=>{
    if(!pode.has(id)||naFicha.includes(id)||id===93&&naFicha.some(x=>[27,79,89,105,113].includes(x)))return;// agachar sem peso depois de agachar com peso não soma
    const x=EX.find(e=>e.id===id),custo=i+(usos[id]||0)*2.5+(temPeso&&x.eq==="corporal"?6:0)+(cabo&&x.eq==="elastico"?4:0);
    if(custo<menor){menor=custo;melhor=x;}
  });
  return melhor;
}
function montaFicha(modelo,p,local,usos){
  const pode=podeFazer(p,local),descanso=OBJETIVOS[p.objetivo].descanso,foco=p.prioridade||[],M=MODELOS[modelo],full=modelo.length===1;
  const passos=M.p.map((n,i)=>({n,peso:i-(foco.includes(PADROES[n].g)?2.5:0)}));
  foco.forEach(g=>{
    const n=g==="Braços"&&modelo.charCodeAt(modelo.length-1)%2?"triceps":REFORCO[g],emCima=!DE_BAIXO.includes(g);
    const cabe=full||g==="Abdômen"||(emCima?/^(cima|peito|costas|ombros|empurrar|puxar)/:/^(baixo|pernas)/).test(modelo)&&M.p.some(x=>PADROES[x].g===g);
    const j=passos.find(x=>x.n===n);
    if(cabe&&j)j.peso=Math.min(j.peso,g==="Glúteos"?.5:1.5);else if(cabe)passos.push({n,peso:g==="Glúteos"?.5:1.6});
  });
  passos.sort((a,b)=>a.peso-b.peso);
  const teto=p.nivel==="comecando"?6:8,limite=p.minutos*60+120,ficha=[];let s=0;
  passos.forEach(({n})=>{
    if(ficha.length>=teto)return;
    const x=escolhe(n,p,local,pode,ficha,usos);if(!x)return;
    const t=segundosDe(x,descanso);if(ficha.length>=3&&s+t>limite)return;
    ficha.push(x.id);s+=t;
  });
  // Com pouco equipamento sobram passos vazios: completa com o que dá para fazer
  ["abdome","triceps","ombroTras","abdome","gluteo","coxaTras","peito","agacha"].forEach(n=>{
    const x=ficha.length<4&&escolhe(n,p,local,pode,ficha,usos);if(!x)return;
    const t=segundosDe(x,descanso);if(ficha.length<3||s+t<=limite){ficha.push(x.id);s+=t;}
  });
  ficha.forEach(id=>{usos[id]=(usos[id]||0)+1;});
  return ficha;
}
// {casa:[[ids],[ids],…],predio:[…]}: um treino por posição da semana, em cada lugar
function montaPlano(p){
  const plano={};
  p.locais.forEach(local=>{const usos={};plano[local]=treinosDe(p.dias).map(m=>montaFicha(m,p,local,usos));});
  return plano;
}
// Séries por semana de cada grupo, no primeiro lugar da lista
function seriesDaSemana(p){
  const n={};GRUPOS_FOCO.forEach(g=>{n[g]=0;});
  p.plano[p.locais[0]].forEach(ids=>ids.forEach(id=>{const x=EX.find(e=>e.id===id),g=PADROES.gluteo.ids.includes(id)?"Glúteos":(Object.values(PADROES).find(d=>d.ids.includes(id))||{g:x.f}).g;n[g]=(n[g]||0)+seriesPlanejadas(x,"b1");}));
  return n;
}
const _junta=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" e "+l[l.length-1];
// Por que a ficha ficou assim: a prioridade, quatro números e o que ficou de fora
function motivosDoPlano(p){
  const n=treinosDe(p.dias).length,todos=new Set(Object.values(p.plano).flat(2)),series=seriesDaSemana(p),foco=p.prioridade||[],dores=p.dores||[];
  const meus=p.locais.filter(x=>x!=="academia"),itens=meus.flatMap(x=>itensDe(p,x)),forca=p.objetivo==="forca";
  return{
    prioridade:foco.length?{nome:_junta(foco),series:foco.map(g=>({grupo:g,n:series[g]||0}))}:null,
    blocos:[
      {rotulo:"Dias por semana",valor:p.dias,texto:divisaoDe(n)},
      {rotulo:"Exercícios",valor:todos.size,texto:p.locais.length>1?"Cada lugar tem a sua versão do mesmo treino.":!meus.length?"Máquinas, polias e pesos livres.":itens.length?"Todos cabem no que você tem.":"Todos usam só o peso do corpo."},
      {rotulo:"Descanso",valor:fmtRelogio(OBJETIVOS[p.objetivo].descanso),texto:forca?"Carga alta pede mais tempo entre as séries.":p.objetivo==="definir"?"Curto, para manter o ritmo.":"Para repetir a série com a mesma qualidade."},
      {rotulo:"Primeira semana",valor:"2 a 3",texto:"Repetições que devem sobrar no fim da série."}],
    dor:dores.length?_junta(dores.map(d=>DORES[d]))+(dores.length>1?" protegidos":dores[0]==="lombar"?" protegida":" protegido"):null
  };
}
// O equipamento barato que mais abre a ficha de quem treina em casa sem nada para puxar
function valeComprar(p){
  if(!p.locais.includes("casa")||p.locais.some(l=>["polia","elastico","barraFixa","maqRemada"].some(i=>itensDe(p,l).includes(i))))return null;
  const mais=Object.assign({},p,{itens:Object.assign({},p.itens,{casa:itensDe(p,"casa").concat("elastico")})}),antes=podeFazer(p,"casa");
  return{item:"elastico",quantos:[...podeFazer(mais,"casa")].filter(id=>!antes.has(id)).length};
}
// Primeira carga, pelo peso da pessoa. É baixa de propósito: o app sobe a partir do esforço anotado.
const PARTIDA={halter:{Peito:.1,Costas:.14,Ombro:.07,"Braços":.06,Pernas:.14},mc1000:{Peito:.08,Costas:.35,Ombro:.05,"Braços":.15,Core:.2},maquina:{Peito:.3,Costas:.35,Ombro:.2,Pernas:.5},kettlebell:{Costas:.14,Ombro:.09,Pernas:.16}};
// Quem tem mais gordura não levanta mais por pesar mais: a conta usa o peso que a pessoa teria com a gordura média
const GORDURA_MEDIA={homem:18,mulher:26};
const pesoParaCarga=p=>p.gordura?p.peso*Math.max(.75,Math.min(1.12,(100-p.gordura)/(100-GORDURA_MEDIA[p.sexo==="mulher"?"mulher":"homem"]))):p.peso;
// A meta de peso: quanto falta, em quanto tempo e, para quem perde só gordura, o percentual de chegada
function metaDePeso(p){
  if(!p||!p.peso||!p.meta||p.meta===p.peso)return null;
  const falta=num1(Math.abs(p.meta-p.peso)),perde=p.meta<p.peso,[lento,rapido]=perde?[.005,.01]:[.0025,.005],a=falta/p.peso/rapido,b=falta/p.peso/lento;
  const faixa=(x,y,um,varios)=>{x=Math.max(1,Math.round(x));y=Math.max(x,Math.round(y));return x===y?x+" "+(x===1?um:varios):x+" a "+y+" "+varios;};
  return{falta,perde,tempo:b<=8?faixa(a,b,"semana","semanas"):faixa(a/4.35,b/4.35,"mês","meses"),gordura:perde&&p.gordura?Math.round(100-p.peso*(100-p.gordura)/p.meta):null};
}
// Até onde a meta pode ir: abaixo disso o corpo perde mais que gordura
function limitesDaMeta(p){
  const chao=p.gordura?p.peso*(100-p.gordura)/(100-(p.sexo==="mulher"?18:10)):0;
  return[Math.min(p.peso,Math.ceil(Math.max(p.peso*.7,chao))),Math.floor(p.peso*1.2)];
}
function cargaDePartida(ex){
  const p=lePerfil();if(!p||p.original||!p.peso||!PARTIDA[ex.eq])return 0;
  let f=PARTIDA[ex.eq][ex.f]||0;if([54,107].includes(ex.id))f=.04;
  const passo=Math.max(1,getLoadStep(ex)),bruto=pesoParaCarga(p)*f*({comecando:.8,voltando:1,treina:1.3})[p.nivel],lim=limiteDe(ex.eq);
  return Math.min(lim||1e9,Math.max(passo,Math.round(bruto/passo)*passo));
}

// ── Aplicar ───────────────────────────────────────────────────────
const _DE_FABRICA={programas:Object.assign({},PROGRAMS),sessoes:SESSIONS.slice(),fichas:Object.assign({},FICHAS),desde:FICHAS_DESDE};
let _perfilAtivo=null;
const nomeNoLugar=(modelo,local,p)=>MODELOS[modelo].nome+(p.locais.length>1?" ("+LOCAIS[local].curto+")":"");
// Troca o conteúdo de PROGRAMS, SESSIONS e FICHAS, que o app inteiro já lê
function aplicaPerfil(p){
  const troca=(o,n)=>{Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,n);};
  _perfilAtivo=p&&p.plano?p:null;
  if(!_perfilAtivo){
    troca(PROGRAMS,_DE_FABRICA.programas);troca(FICHAS,_DE_FABRICA.fichas);SESSIONS.splice(0,SESSIONS.length,..._DE_FABRICA.sessoes);FICHAS_DESDE=_DE_FABRICA.desde;
  }else{
    const programas={},fichas={},sessoes=[],semana=SEMANAS[p.dias],modelos=treinosDe(p.dias);
    p.locais.forEach(local=>{
      const nomes=modelos.map(m=>nomeNoLugar(m,local,p)),iguais={};
      modelos.forEach((m,i)=>{
        fichas[nomes[i]]=p.plano[local][i];sessoes.push({s:nomes[i],sub:MODELOS[m].nome,capa:p.plano[local][i][0]});
        p.locais.forEach(l=>{iguais[nomeNoLugar(m,l,p)]=nomes[i];});
      });
      let k=0;programas[local]={id:local,label:LOCAIS[local].curto,sessions:nomes,iguais,cycle:semana.map(m=>m?{type:"workout",session:nomes[k++]}:{type:"rest"})};
    });
    troca(PROGRAMS,programas);troca(FICHAS,fichas);FICHAS_DESDE=p.desde||p.ts||0;
    SESSIONS.splice(0,SESSIONS.length,...sessoes,..._DE_FABRICA.sessoes);// os nomes antigos continuam legíveis no histórico
  }
  Object.keys(_fichas).forEach(k=>delete _fichas[k]);
  EM_USO.clear();Object.values(FICHAS).forEach(l=>l.forEach(id=>EM_USO.add(id)));
}
const perfilPessoal=()=>_perfilAtivo;
const programaInicial=()=>Object.keys(PROGRAMS)[0];
// O halter mais pesado do lugar em que a pessoa está
function limiteDe(eq){
  if(!_perfilAtivo)return CARGA_LIMITE[eq];
  if(eq!=="halter")return undefined;
  let l=null;try{l=localStorage.getItem("activeProgram");}catch(e){}
  return(_perfilAtivo.halterMax||{})[PROGRAMS[l]?l:_perfilAtivo.locais[0]];
}
// Quem usa a ficha original treina em casa, com o que está em CASA (conversa.js)
const _ORIGINAL={locais:["casa"],itens:{casa:["halter","banco","polia","barraFixa","paralelas","sandbag"]},nivel:"treina"};
const lugarDa=sessao=>{const p=_perfilAtivo||_ORIGINAL;return p.locais.find(l=>(PROGRAMS[l]||{sessions:[]}).sessions.includes(sessao))||p.locais[0];};
// Exercícios que não entram em ficha montada, mas podem estar na original
const _PARENTES={4:["peito","triceps"],14:["ombro"],17:["ombro","lateral"]};
// Outros exercícios para o mesmo músculo que dá para fazer em `local`, do mais indicado ao mais simples
function alternativas(ex,sessao,local,ficha){
  const p=_perfilAtivo||_ORIGINAL;local=local||lugarDa(sessao);
  const pode=podeFazer(p,local),tem=itensDe(p,local),naFicha=ficha||FICHAS[sessao]||[];
  const padroes=_PARENTES[ex.id]||Object.keys(PADROES).filter(k=>PADROES[k].ids.includes(ex.id)),ids=[...new Set(padroes.flatMap(k=>PADROES[k].ids))];
  // Com peso à mão, o que só usa o corpo ou o elástico vai para o fim
  const custo=x=>ids.indexOf(x.id)+(tem.length&&x.eq==="corporal"?20:0)+(tem.includes("polia")&&x.eq==="elastico"?10:0);
  return ids.filter(id=>id!==ex.id&&pode.has(id)&&!naFicha.includes(id)).map(id=>EX.find(x=>x.id===id)).sort((a,b)=>custo(a)-custo(b));
}

// ── Guardar: no aparelho e, com conta, junto do login ─────────────
function lePerfil(){const p=leJSON(PERFIL_KEY,null);return p&&(p.original||p.plano&&p.locais&&SEMANAS[p.dias]&&p.locais.every(l=>LOCAIS[l]&&Array.isArray(p.plano[l])))?p:null;}
function gravaPerfil(p){if(!gravaJSON(PERFIL_KEY,p))return false;aplicaPerfil(p);avisaLogMudou();return true;}
function salvaPerfil(p){const ok=gravaPerfil(Object.assign({},p,{v:1,ts:Date.now(),pendente:true}));if(ok)enviaPerfil();return ok;}
// Quem mostra os exercícios. Não mexe na ficha nem na data em que ela começou
function trocaDemonstrador(sexo){const p=lePerfil()||{original:true};return salvaPerfil(Object.assign({},p,{sexo,desde:p.desde||p.ts}));}
const perfilPendente=()=>!!(lePerfil()||{}).pendente;
async function enviaPerfil(){
  const p=lePerfil();if(!p||!p.pendente||!nuvemLigada())return;
  try{
    const token=await tokenDeAcesso();if(!token)return;
    const perfil=Object.assign({},p);delete perfil.pendente;
    const r=await cloudFetch(NUVEM_URL+"/auth/v1/user",{method:"PUT",headers:{apikey:NUVEM_CHAVE,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({data:{perfil}})});
    if(!r.ok)throw new Error("http_"+r.status);
    const a=lePerfil();if(a&&a.ts===p.ts)gravaJSON(PERFIL_KEY,perfil);
  }catch(e){console.warn("[Perfil]",String(e&&e.message));}// tenta de novo na próxima sincronização
}
// O que veio com o login. Ao entrar, vale o da conta; numa renovação, só se for mais novo que o daqui
function recebePerfil(remoto,entrando){
  const aqui=lePerfil();
  if(!remoto||!(remoto.original||remoto.plano)){if(entrando&&aqui)gravaJSON(PERFIL_KEY,Object.assign({},aqui,{pendente:true}));return false;}
  if(!entrando&&aqui&&(aqui.pendente||(aqui.ts||0)>=(remoto.ts||0)))return true;
  const antes=JSON.stringify(aqui);gravaJSON(PERFIL_KEY,remoto);
  if(!lePerfil()){antes==="null"?_guarda.tira(PERFIL_KEY):gravaJSON(PERFIL_KEY,aqui);return false;}// de uma versão que este app não entende
  aplicaPerfil(remoto);return true;
}
// Quem já tinha treinos, ou já estava na conta antes de existir o perfil, continua com a ficha original
function reconheceQuemJaUsa(){
  const c=getConta();
  if(!lePerfil()&&(getWorkoutLog().length||c&&!c.comPerfil))salvaPerfil({original:true});
  return lePerfil();
}
function tiraPerfil(){_guarda.tira(PERFIL_KEY);aplicaPerfil(null);}
aplicaPerfil(lePerfil());
