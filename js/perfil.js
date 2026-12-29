// Perfil: as respostas do começo e a ficha montada com elas. Aqui só há regras; as telas estão em onboarding.js.
// Quem já usava o app fica com `{original:true}`: as fichas de data.js, sem mudar nada.
// Os outros têm `plano`, com os ids escolhidos para cada lugar. Ele é guardado pronto: uma versão nova do
// app não troca a ficha de ninguém sem a pessoa refazer as perguntas.
const PERFIL_KEY="perfil";
// `chave`: o nome que ficou nas fichas e no histórico de quem treina em mais de um lugar. Não muda, mesmo que `curto` mude
const LOCAIS={
  casa:{nome:"Em casa",curto:"Casa",em:"em casa"},predio:{nome:"Academia do condomínio",curto:"Condomínio",chave:"Prédio",em:"no condomínio"},
  academia:{nome:"Academia completa",curto:"Academia",em:"na academia"},parque:{nome:"Ao ar livre",curto:"Parque",em:"ao ar livre"}
};
// `antigo`: saiu da tela de escolha, mas quem já escolheu continua com a ficha dele
const OBJETIVOS={
  recompor:{nome:"Ganhar músculos e perder gordura",texto:"O corpo muda mais que a balança",descanso:90},
  forca:{nome:"Ter mais força",texto:"Cargas altas e poucas repetições",descanso:120},
  resistencia:{nome:"Ter mais resistência",texto:"Muitas repetições e pouco descanso",descanso:60},
  voltar:{nome:"Ter mais disposição",texto:"Força e equilíbrio para o dia a dia",descanso:90},
  massa:{nome:"Ganhar músculo",texto:"Volume e carga na medida",descanso:90,antigo:true},
  definir:{nome:"Perder gordura",texto:"Baixar o percentual de gordura",descanso:60,antigo:true}
};
// Quem quer ganhar músculo e perder gordura escolhe também aonde quer chegar, e isso muda a dose
const CORPOS={
  magro:{nome:"Magro",descanso:45},
  definido:{nome:"Definido",descanso:60},
  atletico:{nome:"Fit / atlético",descanso:90},
  musculoso:{nome:"Musculoso",descanso:90}
};
const corpoDe=p=>p.objetivo==="recompor"&&CORPOS[p.corpo]?p.corpo:null;
const descansoDe=p=>(CORPOS[corpoDe(p)]||OBJETIVOS[p.objetivo]).descanso;
const NIVEIS={comecando:{nome:"Estou começando",texto:"Nunca treinei ou faz muito tempo"},voltando:{nome:"Estou voltando",texto:"Já treinei e parei por uns meses"},treina:{nome:"Treino há mais de um ano",texto:"Conheço os exercícios e as cargas"}};
const DORES={ombro:"Ombro",lombar:"Lombar",joelho:"Joelho"};
const GRUPOS_FOCO=["Peito","Costas","Ombro","Braços","Abdômen","Glúteos","Pernas"];
// O que se pode ter em cada lugar. Na academia completa há de tudo, e ninguém precisa marcar
const ITENS={
  halter:"Halteres",elastico:"Elástico",banco:"Banco",barraFixa:"Barra fixa",kettlebell:"Kettlebell",paralelas:"Paralelas",polia:"Polia",cross:"Crossover",mono:"Monocrossover",barra:"Barra e anilhas",sandbag:"Sandbag",
  legpress:"Leg press",extensora:"Cadeira extensora",flexora:"Mesa flexora",maqPeito:"Supino máquina",maqRemada:"Remada máquina",maqOmbro:"Ombro máquina",peckdeck:"Voador",smith:"Smith"
};
const ITENS_DO_LUGAR={
  casa:["halter","elastico","banco","barraFixa","kettlebell","paralelas","polia","mono","cross","barra","sandbag"],
  predio:["halter","banco","polia","cross","mono","legpress","extensora","flexora","maqPeito","maqRemada","peckdeck","smith","barra","kettlebell","barraFixa","elastico"],
  parque:["barraFixa","paralelas","elastico","kettlebell"]
};
const JA_MARCADOS={casa:[],predio:["halter","banco","polia"],parque:["barraFixa"]};
// "cabo" é qualquer polia: a estação, o crossover ou o monocrossover. Só a estação tem assento para puxada e remada
const COM_CABO=["polia","cross","mono"],temCabo=l=>COM_CABO.some(i=>l.includes(i));
const PRECISA={
  1:["halter","banco"],2:["halter","banco"],3:["cabo"],4:["paralelas"],5:["cabo"],6:["halter","banco"],7:["cabo"],8:["cabo"],9:["halter","banco"],10:["cabo"],
  11:["halter","banco"],12:["halter","banco"],13:["halter","banco"],14:["halter","banco"],15:["cabo"],16:["cabo"],17:["cabo"],18:["cabo"],19:["halter","banco"],20:["halter"],
  21:["halter"],22:["sandbag"],23:["halter"],24:["barraFixa"],25:["barraFixa"],26:["barraFixa"],27:["halter"],36:["sandbag","banco"],42:["cabo"],44:["halter"],
  51:["halter","banco"],52:["cabo"],53:["halter"],54:["halter"],76:["cabo"],77:["cabo"],
  79:["legpress"],80:["extensora"],81:["flexora"],82:["barra","banco"],83:["maqPeito"],84:["maqRemada"],85:["barra"],121:["cross"],86:["peckdeck"],87:["peckdeck"],88:["maqOmbro"],89:["smith"],90:["smith"],120:["barra","banco"],
  102:["elastico"],103:["elastico"],104:["elastico"],105:["elastico"],106:["elastico"],107:["elastico"],108:["elastico"],109:["elastico"],110:["elastico"],111:["elastico"],
  112:["kettlebell"],113:["kettlebell"],114:["kettlebell"],115:["kettlebell"],116:["halter"],117:["halter"],118:["halter"],119:["halter"],
  139:["academia"],140:["academia"],141:["academia"],142:["academia"],143:["academia"],144:["academia"],145:["academia"],146:["academia"],147:["academia"],148:["academia"],149:["academia"],150:["academia"],151:["academia"],152:["academia"],153:["academia"],154:["academia"],155:["academia"],156:["academia"]
};// os que faltam aqui só pedem o corpo. "academia": máquina que só há em academia completa, ou onde a pessoa cadastrou uma (maquinas.js)
// O que cada região dolorida manda tirar
const EVITA={
  ombro:[4,6,13,14,17,24,51,82,88,99,106,115,118,119,143,156],
  lombar:[120,20,21,24,82,85,89,97,111,112,114,117,141,148,155],
  joelho:[19,44,80,89,94,144]
};
const TECNICOS=[4,14,19,24,25,26,82,85,89,99,112,141];// pedem prática: não entram na ficha de quem começa
// Cada passo da ficha pede um movimento, e a lista vai do melhor para o que dá para fazer com menos
const PADROES={
  peito:{g:"Peito",ids:[82,1,83,143,116,104,91,92]},peitoAlto:{g:"Peito",ids:[2,83,139,3,116,104,91,92]},peitoIso:{g:"Peito",ids:[86,121,3,51,104,100]},
  puxada:{g:"Costas",ids:[7,140,142,102,26,25,101]},remada:{g:"Costas",ids:[8,84,9,141,117,85,114,103,101]},dorsal:{g:"Costas",ids:[76,10,156,77,51,102,103,114]},
  agacha:{g:"Pernas",ids:[79,89,144,27,113,105,93]},umaPerna:{g:"Pernas",ids:[19,44,80,94,113,105,93]},coxaTras:{g:"Pernas",ids:[21,81,155,111,112,78,95]},flexora:{g:"Pernas",ids:[81,145,78,21,111,95]},
  gluteo:{g:"Glúteos",ids:[120,36,148,22,149,146,20,112,95]},panturrilha:{g:"Pernas",ids:[90,150,23,96]},
  ombro:{g:"Ombro",ids:[13,88,118,115,106,99]},lateral:{g:"Ombro",ids:[54,15,153,107]},ombroTras:{g:"Ombro",ids:[18,16,87,110,101]},
  biceps:{g:"Braços",ids:[11,53,151,108,12]},triceps:{g:"Braços",ids:[5,52,152,6,119,109,100]},abdome:{g:"Abdômen",ids:[42,154,24,98,97]}
};
const REFORCO={Peito:"peitoIso",Costas:"dorsal",Ombro:"lateral","Braços":"biceps",Pernas:"umaPerna","Glúteos":"gluteo","Abdômen":"abdome"};
const DE_BAIXO=["Pernas","Glúteos","Abdômen"];
// `nome` é a chave do histórico e não muda; o que a pessoa lê é `tituloDoTreino`
const MODELOS={
  A:{nome:"Corpo inteiro A",area:"",musculos:["Pernas","Peito"],p:["agacha","peito","remada","coxaTras","lateral","triceps","abdome","panturrilha"]},
  B:{nome:"Corpo inteiro B",area:"",musculos:["Costas","Ombros"],p:["puxada","umaPerna","ombro","gluteo","biceps","peitoAlto","abdome","ombroTras"]},
  C:{nome:"Corpo inteiro C",area:"",musculos:["Peito","Costas"],p:["agacha","peitoAlto","dorsal","flexora","ombroTras","triceps","biceps","abdome"]},
  cimaA:{nome:"Parte de cima A",area:"Superiores",musculos:["Peito","Costas"],p:["peito","puxada","ombro","remada","triceps","biceps","lateral","ombroTras"]},
  baixoA:{nome:"Pernas A",area:"Inferiores",musculos:["Pernas"],p:["agacha","coxaTras","umaPerna","gluteo","panturrilha","abdome"]},
  cimaB:{nome:"Parte de cima B",area:"Superiores",musculos:["Costas","Ombros"],p:["remada","peitoAlto","dorsal","lateral","ombroTras","biceps","triceps","peitoIso"]},
  baixoB:{nome:"Pernas B",area:"Inferiores",musculos:["Glúteos","Pernas"],p:["gluteo","umaPerna","flexora","agacha","panturrilha","abdome"]},
  peito:{nome:"Peito e tríceps",area:"Superiores",musculos:["Peito","Tríceps"],p:["peito","peitoAlto","triceps","peitoIso","lateral","abdome"]},
  costas:{nome:"Costas e bíceps",area:"Superiores",musculos:["Costas","Bíceps"],p:["puxada","remada","biceps","dorsal","ombroTras","abdome"]},
  pernas:{nome:"Pernas",area:"Inferiores",musculos:["Pernas"],p:["agacha","coxaTras","umaPerna","gluteo","panturrilha","abdome"]},
  ombros:{nome:"Ombros e braços",area:"Superiores",musculos:["Ombros","Braços"],p:["ombro","lateral","biceps","triceps","ombroTras","abdome"]},
  empurrar:{nome:"Empurrar",area:"Superiores",musculos:["Ombros","Peito","Tríceps"],p:["ombro","peitoAlto","triceps","lateral","peitoIso","abdome"]},
  puxar:{nome:"Puxar",area:"Superiores",musculos:["Costas","Ombros","Bíceps"],p:["remada","dorsal","biceps","ombroTras","puxada","abdome"]}
};
// Quais treinos e em que ordem; null é descanso. Um dia de folga separa os que usam os mesmos músculos
const SEMANAS={2:["A",null,"B",null],3:["A",null,"B",null,"C",null],4:["cimaA","baixoA",null,"cimaB","baixoB",null],
  5:["peito","costas",null,"baixoA","ombros","A",null],6:["peito","costas","baixoA","empurrar","puxar","baixoB",null]};
// Em que dias da semana (0 é segunda). A pessoa pode mudar; quem fez a ficha antes disso não tem dia marcado
const SEMANA_PADRAO={2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,3,4,5],6:[0,1,2,3,4,5]};
const diasMarcados=p=>p&&Array.isArray(p.semana)&&p.semana.length===p.dias&&new Set(p.semana).size===p.dias&&p.semana.every(d=>Number.isInteger(d)&&d>=0&&d<7)?p.semana.slice().sort():null;
// Corpo inteiro em dois dias seguidos não deixa o músculo recuperar
const diasColados=p=>{const d=diasMarcados(p);return!!d&&p.dias<=3&&d.some(x=>d.includes((x+1)%7));};
const treinosDe=dias=>SEMANAS[dias].filter(Boolean);
const divisaoDe=n=>n<=3?"Corpo inteiro em cada treino, com folga no meio.":n===4?"Superiores e inferiores, duas vezes cada.":"Um grupo por dia, para dar tempo de recuperar.";

// ── A escolha dos exercícios ──────────────────────────────────────
// `maquinas` são os aparelhos cadastrados, por foto ou da lista. Os da lista guardam só a chave `k`, e o resto vem de maquinas.js. `itens`: vale por tudo o que aquele aparelho do app faz (uma polia,
// por exemplo). `exercicios`: só estes, porque a máquina não faz mais que isso
const maquinasDe=(p,local)=>((p||{}).maquinas||[]).filter(m=>!local||m.local===local).map(m=>m.k?Object.assign({itens:[],exercicios:[]},_daBase(m.k),m):m);
const itensDe=(p,local)=>local==="academia"?Object.keys(ITENS).filter(i=>i!=="elastico"&&i!=="sandbag"):[...new Set(((p.itens||{})[local]||[]).concat(maquinasDe(p,local).flatMap(m=>m.itens||[])))];
// Os lugares da ficha e os que a pessoa cadastrou depois
const lugaresDe=p=>Object.keys(LOCAIS).filter(l=>p.locais.includes(l)||l!=="academia"&&(itensDe(p,l).length>0||maquinasDe(p,l).length>0));
const foraPelaDor=p=>new Set((p.dores||[]).flatMap(d=>EVITA[d]||[]));
function podeFazer(p,local){
  const meus=itensDe(p,local),tem=new Set(temCabo(meus)?meus.concat("cabo"):meus),fora=foraPelaDor(p),novato=p.nivel==="comecando",simples=novato||p.objetivo==="voltar",firme=p.nivel==="treina"&&!simples,daMaquina=new Set(maquinasDe(p,local).flatMap(m=>m.exercicios||[]));
  if(local==="academia")tem.add("academia");
  const cabe=id=>{
    if(simples&&TECNICOS.includes(id)&&!(id===25&&!tem.has("cabo")&&!tem.has("elastico")))return false;// só com barra fixa, a descida lenta é o caminho
    if(id===91)return !novato;// flexão
    if([100,99,4,26].includes(id))return firme;// flexões difíceis, paralelas e barra fixa pedem mais de um ano de treino
    return true;
  };
  return new Set(EX.filter(x=>x.eq!=="cardio"&&(daMaquina.has(x.id)||!x.meu&&(PRECISA[x.id]||[]).every(t=>tem.has(t)))).map(x=>x.id).filter(id=>!fora.has(id)&&cabe(id)));
}
const segundosDe=(x,descanso)=>segundosDaLinha(x,"b1",descanso);

// ── Cardio ────────────────────────────────────────────────────────
// O que a pessoa pode preferir. Quem marca diz também que tem como fazer, por isso não há lista de aparelhos. `ex` é a figura do cartão
const CARDIOS={
  caminhada:{nome:"Caminhada",ex:134},corrida:{nome:"Corrida",ex:135},esteira:{nome:"Esteira",ex:123},bicicleta:{nome:"Bicicleta",ex:124},spinning:{nome:"Spinning",ex:126},
  eliptico:{nome:"Elíptico",ex:128},escada:{nome:"Escada",ex:129},remo:{nome:"Remo",ex:130},corda:{nome:"Pular corda",ex:133},esporte:{nome:"Esporte",ex:138,texto:"Futebol, natação, luta"}
};
const temCardio=o=>!!OBJETIVOS[o]&&o!=="forca";// quem busca força usa a energia nas cargas
const EVITA_CARDIO={joelho:[123,129,133,135,137],lombar:[126,130],ombro:[131,132,133,137]};
const foraDoCardio=p=>new Set((p.dores||[]).flatMap(d=>EVITA_CARDIO[d]||[]));
const _AO_AR_LIVRE=[134,135,136,133,137,138];// não pedem aparelho de academia
function _idsDoCardio(k,p,local){
  if(k==="caminhada"&&local==="academia")return[122];
  if(k==="corrida"&&local==="academia")return[123];
  if(k==="esteira")return p.nivel==="comecando"||p.objetivo==="voltar"?[122]:[122,123];
  if(k==="bicicleta")return local==="parque"?[136]:local==="academia"?[124,125]:[124];
  return[CARDIOS[k].ex];
}
const preferidosDe=p=>((p||{}).cardio||[]).filter(k=>CARDIOS[k]);
// Os preferidos que dá para fazer neste lugar. Se a dor ou o lugar tirou todos, sobra a caminhada
function cardiosNoLugar(p,local){
  const l=preferidosDe(p).filter(k=>k!=="esporte"),fora=foraDoCardio(p);if(!l.length)return[];
  const ids=[...new Set(l.flatMap(k=>_idsDoCardio(k,p,local)))].filter(id=>!fora.has(id)&&(local!=="parque"||_AO_AR_LIVRE.includes(id)));
  return ids.length?ids:[local==="academia"?122:134];
}
// Entram na ficha só com 30 minutos ou mais: com menos, o cardio tomaria o lugar da musculação e fica para a folga
const cardiosDaFicha=(p,local)=>temCardio(p.objetivo)&&p.minutos>=30?cardiosNoLugar(p,local):[];
// Quanto do treino é cardio e em quantos treinos por semana. Quem quer perder mais gordura faz mais
const _PARTE_CARDIO={magro:[.35,4],definido:[.3,3],atletico:[.25,2],musculoso:[.2,2],resistencia:[.4,3],voltar:[.3,2],definir:[.35,3],massa:[.2,2],forca:[.2,1]};
const _parteDe=p=>_PARTE_CARDIO[corpoDe(p)||p.objetivo]||_PARTE_CARDIO.atletico;
const minutosDeCardio=p=>Math.max(10,Math.min(30,Math.round(p.minutos*_parteDe(p)[0]/5)*5));
const vezesDeCardio=p=>p.locais.some(l=>cardiosDaFicha(p,l).length)?Math.min(p.dias,_parteDe(p)[1]):0;
// O cardio que o Coach sugere no dia de folga: o esporte, se a pessoa gosta de um; senão, o primeiro da lista dela
function cardioDaFolga(p){
  if(!preferidosDe(p).length)return null;
  const id=p.cardio.includes("esporte")?138:cardiosNoLugar(p,(p.locais||["casa"])[0])[0];
  return EX.find(x=>x.id===id)||null;
}
// Todos os que dá para pôr na ficha ou no lugar de outro: primeiro os preferidos, depois os das máquinas que a pessoa cadastrou lá
function todoCardio(p,local){
  const fora=foraDoCardio(p),meus=cardiosNoLugar(p,local).concat(preferidosDe(p).includes("esporte")?[138]:[]),dela=maquinasDe(p,local).flatMap(m=>m.exercicios||[]),livres=local==="academia"?[]:_AO_AR_LIVRE,ordem=meus.concat(dela,livres);
  const peso=id=>{const i=ordem.indexOf(id);return i<0?99:i;};
  return EX.filter(x=>x.eq==="cardio"&&!fora.has(x.id)&&(local!=="parque"||_AO_AR_LIVRE.includes(x.id)||dela.includes(x.id))).sort((a,b)=>peso(a.id)-peso(b.id)||a.id-b.id);
}
// A garantia de que o cardio entra: um por ficha, sempre no fim, em quantos treinos a semana pede e onde couber.
// `titulares` são os músculos do nome de cada treino: eles não podem ficar sem exercício
function poeCardio(p,local,fichas,titulares){
  const lista=cardiosDaFicha(p,local),eh=id=>EX.find(x=>x.id===id).eq==="cardio",usos={};
  const f=fichas.map(ids=>{const c=ids.find(eh);if(c)usos[c]=(usos[c]||0)+1;return ids.filter(id=>!eh(id)).concat(c?[c]:[]);});
  if(!lista.length)return f;
  const descanso=descansoDe(p),limite=p.minutos*60+120,tempo=ids=>ids.reduce((a,id)=>a+segundosDe(EX.find(x=>x.id===id),descanso),0),perna=ids=>ids.filter(id=>["Pernas","Glúteos"].includes(grupoDe(id))).length/ids.length;
  const ordem=f.map((_,i)=>i).filter(i=>!f[i].some(eh)).sort((a,b)=>perna(f[a])-perna(f[b])||a-b);let falta=vezesDeCardio(p)-f.filter(ids=>ids.some(eh)).length;
  ordem.forEach(i=>{
    if(falta<=0)return;
    const c=lista.slice().sort((a,b)=>(usos[a]||0)-(usos[b]||0))[0],ids=f[i].slice();
    // Não coube: sai o último exercício que não deixa nenhum músculo do nome sem treino
    while(ids.length>3&&tempo(ids.concat(c))>limite*1.05){
      const k=ids.map((_,j)=>j).reverse().find(j=>{const r=ids.filter((_,x)=>x!==j);return((titulares||[])[i]||[]).every(m=>r.some(id=>_doMusculo(m,id)))&&!(p.prioridade||[]).includes(grupoDe(ids[j]));});
      if(k===undefined)break;ids.splice(k,1);
    }
    f[i]=ids.concat(c);usos[c]=(usos[c]||0)+1;falta--;
  });
  return f;
}
function ordemDe(padrao,p,local){
  const ids=PADROES[padrao].ids.slice(),max=(p.halterMax||{})[local];
  const antes=id=>{const i=ids.indexOf(id);if(i>=0){ids.splice(i,1);ids.unshift(id);}};
  if(p.nivel==="comecando"||p.objetivo==="voltar"){if(padrao==="peito")antes(83);if(padrao==="remada")antes(84);if(padrao==="ombro")antes(88);}
  // Com halter leve, uma perna de cada vez rende mais que as duas juntas
  if(padrao==="agacha"&&local!=="academia"&&max&&max<=12&&p.nivel==="treina")antes(44);
  return ids;
}
function escolhe(padrao,p,local,pode,naFicha,usos){
  const temPeso=itensDe(p,local).length>0,cabo=temCabo(itensDe(p,local));let melhor=null,menor=1e9;
  ordemDe(padrao,p,local).forEach((id,i)=>{
    if(!pode.has(id)||naFicha.includes(id)||id===93&&naFicha.some(x=>[27,79,89,105,113].includes(x)))return;// agachar sem peso depois de agachar com peso não soma
    const x=EX.find(e=>e.id===id),custo=i+(usos[id]||0)*2.5+(temPeso&&x.eq==="corporal"?6:0)+(cabo&&x.eq==="elastico"?4:0);
    if(custo<menor){menor=custo;melhor=x;}
  });
  return melhor;
}
function montaFicha(modelo,p,local,usos){
  const pode=podeFazer(p,local),descanso=descansoDe(p),foco=p.prioridade||[],M=MODELOS[modelo],full=modelo.length===1;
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
  const monta=(q,local)=>{const usos={};return treinosDe(q.dias).map(m=>montaFicha(m,q,local,usos));};
  p.locais.forEach(local=>{plano[local]=monta(p,local);if((p.prioridade||[]).length)garantePrioridade(p,local,plano[local],monta(Object.assign({},p,{prioridade:[]}),local));});
  return plano;
}
// O movimento de um exercício: os do app estão na lista; os que nasceram de uma foto dizem o seu
const _doPadrao=(k,id)=>PADROES[k].ids.includes(id)||_padraoMeu[id]===k;
const grupoDe=id=>_doPadrao("gluteo",id)?"Glúteos":(PADROES[Object.keys(PADROES).find(k=>_doPadrao(k,id))]||{g:EX.find(x=>x.id===id).f}).g;
// O nome que a pessoa lê: só os músculos que a ficha dela treina mesmo ("Costas e bíceps")
const _musculoDe=id=>_doPadrao("triceps",id)?"Tríceps":_doPadrao("biceps",id)?"Bíceps":_doPadrao("gluteo",id)?"Glúteos":({Ombro:"Ombros"})[EX.find(x=>x.id===id).f]||EX.find(x=>x.id===id).f;
function tituloDoTreino(modelo,ids){
  const em=ids.map(_musculoDe).map(m=>MODELOS[modelo].musculos.includes("Braços")&&/ceps$/.test(m)?"Braços":m),l=[...new Set(em)].filter(m=>MODELOS[modelo].musculos.includes(m)),t=_junta(l).toLowerCase();
  return MODELOS[modelo].area?t.replace(/^./,c=>c.toUpperCase())||MODELOS[modelo].nome:"Corpo inteiro"+(t?": "+t:"");
}
// Os exercícios que dão nome ao treino: são os músculos deles que acendem na figura
const doTitulo=(modelo,ids)=>{const M=MODELOS[modelo],l=M.area?ids.filter(id=>{const m=_musculoDe(id);return M.musculos.includes(m)||/ceps$/.test(m)&&M.musculos.includes("Braços");}):ids;return l.length?l:ids;};
// ── A ficha que o Claude montou (montador.js) ─────────────────────
// `p.treinos` traz os músculos de cada dia; sem ele, a ficha é de uma versão antiga, montada por regras.
// O nome é também a chave do histórico, por isso não leva número nem letra: "Peito e braços" é sempre peito e braços
const _doMusculo=(m,id)=>{const x=_musculoDe(id);return x===m||m==="Abdômen"&&x==="Core"||m==="Braços"&&/ceps$/.test(x);};
function nomeDoTreino(t){const n=_junta(t.musculos).toLowerCase();return t.corpoInteiro?"Corpo inteiro: "+n:n.replace(/^./,c=>c.toUpperCase());}
const areaDoTreino=t=>t.corpoInteiro?"":t.musculos.every(m=>DE_BAIXO.includes(m))?"Inferiores":t.musculos.some(m=>DE_BAIXO.includes(m)&&m!=="Abdômen")?"":"Superiores";
// O treino da posição `i`: nome guardado no histórico, o que a pessoa lê, a área e os exercícios que acendem a figura
function treinoDoPlano(p,i,ids){
  const t=p.treinos&&p.treinos[i];
  if(!t){const m=treinosDe(p.dias)[i];return{nome:MODELOS[m].nome,titulo:tituloDoTreino(m,ids),area:MODELOS[m].area,titulares:doTitulo(m,ids)};}
  const nome=nomeDoTreino(t),l=t.corpoInteiro?ids.filter(id=>grupoDe(id)!=="Cardio"):ids.filter(id=>t.musculos.some(m=>_doMusculo(m,id)));
  return{nome,titulo:nome,area:areaDoTreino(t),titulares:l.length?l:ids};
}
// Quanto dura, em minutos, com folga de 10: ninguém troca de aparelho sempre no mesmo tempo
function faixaDeTempo(ids,descanso){
  const m=ids.reduce((a,id)=>a+segundosDe(EX.find(x=>x.id===id),descanso),0)/60,de=Math.max(5,Math.round((m-5)/5)*5);return[de,de+10];
}
const contaGrupo=(fichas,g)=>fichas.flat().filter(id=>grupoDe(id)===g).reduce((a,id)=>a+seriesPlanejadas(EX.find(x=>x.id===id),"b1"),0);
// Prioridade que não ganhou séries troca de lugar com o grupo que mais tem, desde que haja exercício possível
function garantePrioridade(p,local,fichas,sem){
  const pode=podeFazer(p,local),modelos=treinosDe(p.dias),foco=p.prioridade,limite=p.minutos*60+120,descanso=descansoDe(p),ex=id=>EX.find(x=>x.id===id);
  const tempo=f=>f.reduce((a,id)=>a+segundosDe(ex(id),descanso),0);
  foco.forEach(g=>{
    const alvo=contaGrupo(sem,g),nomes=Object.keys(PADROES).filter(n=>PADROES[n].g===g),baixo=DE_BAIXO.includes(g);
    if(contaGrupo(fichas,g)>alvo)return;
    let melhor=null;
    modelos.forEach((m,i)=>{
      if(m.length>1&&g!=="Abdômen"&&baixo!==/^(baixo|pernas)/.test(m))return;// perna não entra em dia de parte de cima
      const f=fichas[i],novo=nomes.flatMap(n=>ordemDe(n,p,local)).find(id=>pode.has(id)&&!f.includes(id)&&!(id===93&&f.some(x=>[27,79,89,105,113].includes(x))));
      if(!novo)return;
      const nota=f.filter(id=>grupoDe(id)===g).length*10+fichas.flat().filter(id=>id===novo).length*4;
      f.forEach((id,k)=>{
        const de=grupoDe(id);if(foco.includes(de))return;
        const f2=f.slice();f2[k]=novo;if(f2.length>3&&tempo(f2)>Math.max(limite,tempo(f)))return;
        const n=nota-contaGrupo(fichas,de)-k*.5;if(!melhor||n<melhor.n)melhor={n,i,f2};
      });
    });
    if(melhor)fichas[melhor.i]=melhor.f2;
  });
}
// Séries por semana de cada grupo, no primeiro lugar da lista
function seriesDaSemana(p){
  const n={};GRUPOS_FOCO.forEach(g=>{n[g]=0;});
  p.plano[p.locais[0]].forEach(ids=>ids.forEach(id=>{const g=grupoDe(id);if(g==="Cardio")return;n[g]=(n[g]||0)+seriesPlanejadas(EX.find(x=>x.id===id),"b1");}));
  return n;
}
const _junta=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" e "+l[l.length-1];
// Por que a ficha ficou assim: a prioridade, quatro números e o que ficou de fora
// O porquê de cada número, sempre a partir de uma resposta. As frases seguem as doses de DOSES: mudou lá, confira aqui
const PORQUES={
  magro:{quer:"Você quer ganhar músculos, perder gordura e ter um corpo magro.",descanso:"Curto, para um treino mais corrido.",reps:"Séries longas com carga média, para o corpo magro.",certo:"Treine sem faltar e mantenha as pausas curtas."},
  definido:{quer:"Você quer ganhar músculos, perder gordura e ter um corpo definido.",descanso:"Curto, para manter o ritmo sem perder carga.",reps:"Carga que segura o músculo enquanto a gordura sai.",certo:"Suba a carga aos poucos e mantenha as pausas curtas."},
  atletico:{quer:"Você quer ganhar músculos, perder gordura e ter um corpo atlético.",descanso:"Para repetir a série com a mesma força.",reps:"Junta carga e volume, para força e forma.",certo:"Suba a carga sempre que fechar as repetições."},
  musculoso:{quer:"Você quer ganhar músculos, perder gordura e ter um corpo musculoso.",descanso:"Tempo para voltar à carga alta.",reps:"Carga alta e bastante volume, para crescer.",certo:"Treine pesado e durma bem. Tamanho leva meses, não semanas."},
  forca:{quer:"Você quer ter mais força.",descanso:"Carga alta pede mais tempo entre as séries.",reps:"Poucas e pesadas nos exercícios principais.",certo:"Suba a carga aos poucos, respeite o descanso e durma bem."},
  resistencia:{quer:"Você quer ter mais resistência.",descanso:"Curto, para acostumar a trabalhar cansado.",reps:"Séries longas, para aguentar mais tempo.",certo:"Some repetições antes de somar carga e não alongue o descanso."},
  voltar:{quer:"Você quer ter mais disposição.",descanso:"Com calma, para fazer cada série bem.",reps:"Longe do limite, para terminar com energia.",certo:"Vir sempre vale mais que treinar pesado. Termine cada treino com sobra."}
};
const _porqueDe=p=>PORQUES[corpoDe(p)||p.objetivo]||PORQUES[p.objetivo==="definir"?"definido":"atletico"];
// A comida segue a meta de peso, e só na falta dela o corpo escolhido
function _comidaDe(p){
  const m=metaDePeso(p),i=imcDe(p),vai=m&&"Para ir de "+fmtNum(p.peso)+" para "+fmtNum(p.meta)+" kg, ";
  if(m)return m.perde?vai+"corte pouco das calorias e coma bastante proteína.":vai+"coma um pouco mais, com bastante proteína.";
  if(p.objetivo!=="recompor")return"";
  return corpoDe(p)==="musculoso"||(i&&i.valor<18.5)?"Coma um pouco mais, com bastante proteína.":"Coma bastante proteína e corte pouco das calorias.";
}
function motivosDoPlano(p){
  const n=treinosDe(p.dias).length,todos=new Set(Object.values(p.plano).flat(2).filter(id=>grupoDe(id)!=="Cardio")),cardio=p.plano[p.locais[0]].flat().filter(id=>grupoDe(id)==="Cardio"),series=seriesDaSemana(p),foco=p.prioridade||[],dores=p.dores||[],q=_porqueDe(p);
  const meus=p.locais.filter(x=>x!=="academia"),itens=meus.flatMap(x=>itensDe(p,x)),cabe="Cabem nos seus "+p.minutos+" minutos";
  // Quanto a prioridade mudou de verdade: a mesma ficha, montada sem ela
  const sem=foco.length?seriesDaSemana(Object.assign({},p,{plano:montaPlano(Object.assign({},p,{prioridade:[]}))})):{};
  const sobra=corpoDe(p)==="musculoso"&&!comCuidado(p)?"só der para fazer mais 1 ou 2":"ainda der para fazer mais "+(p.objetivo==="voltar"?"3 ou 4":"2 ou 3");
  return{
    quer:p.porque||q.quer,
    prioridade:foco.length?{nome:_junta(foco.map((g,i)=>i?g.toLowerCase():g)),series:foco.map(g=>{const s=series[g]||0,mais=s-(sem[g]||0);
      return{grupo:g,n:s,texto:!s?"Sem exercício só para "+g.toLowerCase()+" com o que você tem.":"séries de "+g.toLowerCase()+" por semana"+(mais>0&&!p.treinos?", "+mais+" a mais por ser prioridade":"")};})}:null,
    blocos:[
      {rotulo:"Dias por semana",valor:p.dias,texto:p.treinos?"Cada dia com o seu foco, na ordem que dá tempo de recuperar.":divisaoDe(n)},
      {rotulo:"Exercícios",valor:todos.size,texto:cabe+(p.locais.length>1?", com uma versão para cada lugar.":!meus.length?", com o que há na academia.":itens.length?" e no que você tem.":", só com o peso do corpo.")},
      {rotulo:"Descanso",valor:fmtRelogio(descansoDe(p)),texto:q.descanso},
      {rotulo:"Repetições",valor:p.objetivo==="forca"&&comCuidado(p)?"8 a 10":(doseDe(p)||{resumo:"10 a 15"}).resumo,texto:p.objetivo==="forca"&&comCuidado(p)?"Nos exercícios principais. Ficam mais pesadas com as semanas.":q.reps}].concat(cardio.length?[{rotulo:"Cardio",valor:faixa(minutosDeCardio(p),minutosDeCardio(p)+5),un:"min",largo:true,texto:"No fim de "+plural(cardio.length,"treino","treinos")+": "+_junta([...new Set(cardio)].map(id=>EX.find(x=>x.id===id).n.toLowerCase()))+"."+(p.cardio.includes("esporte")?" Na folga, o seu esporte.":"")}]
      :preferidosDe(p).length?[{rotulo:"Cardio",valor:"Na folga",largo:true,texto:"O Coach sugere "+cardioDaFolga(p).n.toLowerCase()+" nos dias sem treino."}]:[]),
    nivel:{nome:{comecando:"Para quem está começando",voltando:"Para quem está voltando",treina:"Para quem já treina"}[p.nivel]||"O seu ritmo",
      texto:"Pare cada série quando "+sobra+"."+(p.nivel==="comecando"?" Os exercícios que pedem prática ficaram de fora.":"")},
    certo:[q.certo,_comidaDe(p)].filter(Boolean).join(" "),
    dor:dores.length?_junta(dores.map((d,i)=>i?DORES[d].toLowerCase():DORES[d]))+(dores.length>1?" protegidos":dores[0]==="lombar"?" protegida":" protegido"):null
  };
}
// O equipamento barato que mais abre a ficha de quem treina em casa sem nada para puxar
function valeComprar(p){
  if(!p.locais.includes("casa")||p.locais.some(l=>["polia","cross","mono","elastico","barraFixa","maqRemada"].some(i=>itensDe(p,l).includes(i))))return null;
  const mais=Object.assign({},p,{itens:Object.assign({},p.itens,{casa:itensDe(p,"casa").concat("elastico")})}),antes=podeFazer(p,"casa");
  return{item:"elastico",quantos:[...podeFazer(mais,"casa")].filter(id=>!antes.has(id)).length};
}
// Primeira carga, pelo peso da pessoa. É baixa de propósito: o app sobe a partir do esforço anotado.
const PARTIDA={halter:{Peito:.1,Costas:.14,Ombro:.07,"Braços":.06,Pernas:.14},mc1000:{Peito:.08,Costas:.35,Ombro:.05,"Braços":.15,Core:.2},maquina:{Peito:.3,Costas:.35,Ombro:.2,Pernas:.5,"Braços":.15,Core:.25},kettlebell:{Costas:.14,Ombro:.09,Pernas:.16}};
// Quem tem mais gordura não levanta mais por pesar mais: a conta usa o peso que a pessoa teria com a gordura média
const GORDURA_MEDIA={homem:18,mulher:26,neutro:22};
// Números que mudam com o sexo. Quem prefere não dizer fica com o meio dos dois
const porSexo=(s,homem,mulher)=>s==="mulher"?mulher:s==="neutro"?(homem+mulher)/2:homem;
const pesoParaCarga=p=>p.gordura?p.peso*Math.max(.75,Math.min(1.12,(100-p.gordura)/(100-(GORDURA_MEDIA[p.sexo]||GORDURA_MEDIA.homem)))):p.peso;
// A meta de peso: quanto falta, em quanto tempo e, para quem perde só gordura, o percentual de chegada
function metaDePeso(p){
  if(!p||!p.peso||!p.meta||p.meta===p.peso)return null;
  const falta=num1(Math.abs(p.meta-p.peso)),perde=p.meta<p.peso,[lento,rapido]=perde?[.005,.01]:[.0025,.005],a=falta/p.peso/rapido,b=falta/p.peso/lento;
  const faixa=(x,y,um,varios)=>{x=Math.max(1,Math.round(x));y=Math.max(x,Math.round(y));return x===y?x+" "+(x===1?um:varios):x+" a "+y+" "+varios;};
  return{falta,perde,tempo:b<=8?faixa(a,b,"semana","semanas"):faixa(a/4.35,b/4.35,"mês","meses"),gordura:perde&&p.gordura?Math.round(100-p.peso*(100-p.gordura)/p.meta):null};
}
// IMC pelas faixas da OMS para adultos. Ele não separa músculo de gordura: sabendo o percentual, é ele quem decide.
const IMC_FAIXAS=[[18.5,"baixo"],[25,"bom"],[30,"alto"],[99,"muitoAlto"]];
function imcDe(p){
  if(!p||!p.peso||!p.altura)return null;
  const m2=(p.altura/100)**2,de=kg=>Math.round(kg/m2*10)/10,valor=de(p.peso),min=Math.ceil(18.5*m2),max=Math.floor(24.9*m2),g=p.gordura;
  const faixa=IMC_FAIXAS.find(([ate])=>valor<ate)[1],ideal="Para a sua altura, o ideal fica entre "+min+" e "+max+" kg.";
  let nivel=faixa,[titulo,texto]={baixo:["Abaixo do ideal",ideal+" Se perdeu peso sem querer, fale com um médico."],bom:["Está bom",ideal],alto:["Um pouco alto",ideal],muitoAlto:["Alto",ideal+" Vale treinar com acompanhamento médico."]}[faixa];
  if(faixa==="alto"&&g&&g<=porSexo(p.sexo,18,26)){nivel="bom";titulo="Está bom";texto="O IMC conta músculo como peso a mais. Com "+g+"% de gordura, o seu é músculo.";}
  if(faixa==="bom"&&g&&g>porSexo(p.sexo,27,35)){nivel="alto";titulo="Peso bom, gordura alta";texto="O IMC não vê isso. Ganhar músculo resolve mais que perder peso.";}
  return{valor,faixa,nivel,titulo,texto,min,max,meta:p.meta&&p.meta!==p.peso?de(p.meta):null};
}
// Até onde a meta pode ir: abaixo disso o corpo perde mais que gordura
function limitesDaMeta(p){
  const chao=p.gordura?p.peso*(100-p.gordura)/(100-porSexo(p.sexo,10,18)):0,imc=p.altura?18.5*(p.altura/100)**2:0;
  return[Math.min(p.peso,Math.ceil(Math.max(p.peso*.7,chao,imc))),Math.floor(p.peso*1.2)];
}
const _PARTIDA_DE={54:.04,107:.04,121:.08,139:.25,141:.25,145:.3,146:.35,147:.35,149:.2,150:.3,152:.3,153:.08,156:.3};
function cargaDePartida(ex){
  const p=lePerfil();if(!p||p.original||!p.peso||!PARTIDA[ex.eq])return 0;
  const f=_PARTIDA_DE[ex.id]||PARTIDA[ex.eq][ex.f]||0;
  const passo=Math.max(1,getLoadStep(ex)),bruto=pesoParaCarga(p)*f*({comecando:.8,voltando:1,treina:1.3})[p.nivel],lim=limiteDe(ex.eq);
  return Math.min(lim||1e9,Math.max(passo,Math.round(bruto/passo)*passo));
}

// ── A dose de cada objetivo ───────────────────────────────────────
// Repetições e esforço por bloco. Sem dose (recompor e os antigos), vale o que está escrito em cada exercício.
const PESADOS=[1,2,7,8,9,13,20,79,82,83,84,85,88,89,114,115,116,117,118,120,139,140,141,142,143,144,148];// aguentam poucas repetições com carga alta
const NO_LIMITE=[4,24,25,26,99,100];// o peso do corpo já define as repetições
const _BLOCOS4=["b1","b2","b3","dl"];
const comCuidado=p=>p.nivel==="comecando"||(p.dores||[]).length>0;
const DOSES={
  magro:{
    reps:x=>NO_LIMITE.includes(x.id)?null:PESADOS.includes(x.id)?["12-15","15-20","10-12","12-15"]:["12-15","15-20","15-20","12-15"],pse:["7-8","7-8","8-9","5-6"],
    plano:()=>["12-15 / 12-15","15-20 / 15-20","10-12 / 15-20","12-15 / 12-15"],
    foco:["Pegar ritmo, com pausas curtas","Mais repetições sem alongar o descanso","Um pouco mais de carga para segurar o músculo","Recuperação: uma série a menos e carga leve"],
    descanso:[["Exercícios principais",45,75],["Acessórios",30,60],["Abdômen",30,45]],resumo:"12 a 15"},
  definido:{
    reps:x=>NO_LIMITE.includes(x.id)?null:PESADOS.includes(x.id)?["10-12","10-12","8-10","10-12"]:["12-15","12-15","10-12","12-15"],pse:["7-8","8-9","8-9","5-6"],
    plano:()=>["10-12 / 12-15","10-12 / 12-15","8-10 / 10-12","10-12 / 12-15"],
    foco:["Aprender os movimentos em ritmo firme","Subir a carga sem alongar o descanso","Manter a carga alta para segurar o músculo","Recuperação: uma série a menos e carga leve"],
    descanso:[["Exercícios principais",60,90],["Acessórios",45,60],["Abdômen",45,60]],resumo:"10 a 15"},
  musculoso:{
    reps:x=>NO_LIMITE.includes(x.id)?null:PESADOS.includes(x.id)?["10-12","8-10","6-8","10-12"]:["12-15","10-12","8-10","12-15"],pse:p=>comCuidado(p)?["7-8","8-9","8-9","5-6"]:["8-9","8-9","8-9","5-6"],
    plano:()=>["10-12 / 12-15","8-10 / 10-12","6-8 / 8-10","10-12 / 12-15"],
    foco:["Bastante volume, com o movimento limpo","Subir a carga sempre que fechar as repetições","As cargas mais altas do ciclo","Recuperação: uma série a menos e carga leve"],
    descanso:[["Exercícios principais",90,150],["Acessórios",60,90],["Abdômen",60,60]],resumo:"10 a 12"},
  forca:{
    reps:(x,p)=>!PESADOS.includes(x.id)?null:comCuidado(p)?["10-12","8-10","6-8","10-12"]:["6-8","5-6","4-6","6-8"],pse:["7-8","8-9","8-9","5-6"],
    plano:p=>comCuidado(p)?["10-12 / 12-15","8-10 / 10-12","6-8 / 8-10","10-12 / 12-15"]:["6-8 / 12-15","5-6 / 10-12","4-6 / 8-10","6-8 / 12-15"],
    foco:["Acertar o movimento com carga já alta","Subir a carga e manter a execução limpa","As cargas mais altas do ciclo, com descanso longo","Recuperação: uma série a menos e carga leve"],
    descanso:[["Exercícios principais",120,180],["Acessórios",60,90],["Abdômen",60,60]],resumo:"6 a 8"},
  resistencia:{
    reps:x=>NO_LIMITE.includes(x.id)?null:["12-15","15-20","15-20","12-15"],pse:["7-8","7-8","8-9","5-6"],
    plano:()=>["12-15 / 12-15","15-20 / 15-20","15-20 / 15-20","12-15 / 12-15"],
    foco:["Acostumar o corpo a séries longas","Mais repetições com a mesma carga","Mais carga sem perder repetições","Recuperação: uma série a menos e carga leve"],
    descanso:[["Todos os exercícios",45,60]],resumo:"12 a 15"},
  voltar:{
    reps:x=>NO_LIMITE.includes(x.id)||!PESADOS.includes(x.id)?null:["10-12","10-12","8-10","10-12"],pse:["6-7","7-8","7-8","5-6"],
    plano:()=>["10-12 / 12-15","10-12 / 10-12","8-10 / 8-10","10-12 / 12-15"],
    foco:["Aprender os movimentos sem chegar perto do limite","Subir a carga aos poucos","Um pouco mais de carga, ainda com folga","Recuperação: uma série a menos e carga leve"],
    descanso:[["Exercícios principais",90,120],["Acessórios",60,90],["Abdômen",60,60]],resumo:"10 a 12"}
};
const doseDe=p=>DOSES[corpoDe(p)||p.objetivo];
const _DOSE_DE_FABRICA={ex:EX.map(x=>_BLOCOS4.map(b=>x[b])),blocos:COACH.blocos.map(b=>({reps:b.reps,pse:b.pse,foco:b.foco})),descanso:COACH.descanso.slice()};
const _DOSE_MINHA=["3x12-15 | PSE 7-8","3x10-12 | PSE 8-9","3x8-10 | PSE 8-9","2x12-15 | PSE 5-6"];// os que nasceram de uma foto
function aplicaDose(p){
  const d=p&&doseDe(p),de=_DOSE_DE_FABRICA,pse=d&&(typeof d.pse==="function"?d.pse(p):d.pse);
  EX.forEach((x,i)=>{
    if(x.eq==="cardio"){// o tempo sai do treino da pessoa; o esforço é o mesmo para todos
      const m=p?minutosDeCardio(p):0;_BLOCOS4.forEach((b,k)=>{x[b]=m?de.ex[i][k].replace(/^1x[\d-]+/,"1x"+(b==="dl"?Math.max(5,m-5)+"-"+m:m+"-"+(m+5))):de.ex[i][k];});return;
    }
    const r=d&&d.reps(x,p);
    _BLOCOS4.forEach((b,k)=>{
      const s=(de.ex[i]||_DOSE_MINHA)[k];if(s===undefined)return;
      x[b]=!d||!/PSE/.test(s)?s:s.replace(/(\d+[x×])\d+(-\d+)?/,(t,n)=>r?n+r[k]:t).replace(/PSE [\d-]+/,"PSE "+pse[k]);
    });
  });
  COACH.blocos.forEach((b,k)=>Object.assign(b,de.blocos[k],d?{reps:d.plano(p)[k],pse:pse[k],foco:d.foco[k]}:{}));
  COACH.descanso.splice(0,COACH.descanso.length,...(d?d.descanso.map(([tipo,a,b])=>({tipo,de:a,ate:b})):de.descanso));
}
const fimDaReguaDeReps=()=>_perfilAtivo&&(_perfilAtivo.objetivo==="resistencia"||corpoDe(_perfilAtivo)==="magro")?20:12;

// ── Aplicar ───────────────────────────────────────────────────────
const _DE_FABRICA={programas:Object.assign({},PROGRAMS),sessoes:SESSIONS.slice(),fichas:Object.assign({},FICHAS),desde:FICHAS_DESDE};
let _perfilAtivo=null,_original=null,_mudancas={},_antes={};
const quemTreina=()=>_perfilAtivo||_original;// quem usa a ficha original também tem lugares e aparelhos
const nomeNoLugar=(nome,local,p)=>nome+(p.locais.length>1?" ("+(LOCAIS[local].chave||LOCAIS[local].curto)+")":"");
// Troca o conteúdo de PROGRAMS, SESSIONS e FICHAS, que o app inteiro já lê
function aplicaPerfil(p){
  const troca=(o,n)=>{Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,n);};
  _perfilAtivo=p&&p.plano?p:null;
  _original=Object.assign({},_ORIGINAL,p&&!p.plano?{itens:Object.assign({},_ORIGINAL.itens,p.itens),maquinas:p.maquinas||[],cardio:p.cardio}:{});
  poeMeus(p);
  aplicaDose(_perfilAtivo);
  if(!_perfilAtivo){
    troca(PROGRAMS,_DE_FABRICA.programas);troca(FICHAS,_DE_FABRICA.fichas);SESSIONS.splice(0,SESSIONS.length,..._DE_FABRICA.sessoes);FICHAS_DESDE=_DE_FABRICA.desde;
  }else{
    const programas={},fichas={},sessoes=[],semana=SEMANAS[p.dias];
    p.locais.forEach(local=>{
      const treinos=p.plano[local].map((ids,i)=>treinoDoPlano(p,i,ids)),nomes=treinos.map(t=>nomeNoLugar(t.nome,local,p)),iguais={};
      treinos.forEach((t,i)=>{
        fichas[nomes[i]]=p.plano[local][i];sessoes.push({s:nomes[i],sub:t.titulo,titulares:t.titulares,area:t.area,capa:p.plano[local][i][0]});
        p.locais.forEach(l=>{iguais[nomeNoLugar(t.nome,l,p)]=nomes[i];});
      });
      let k=0;programas[local]={id:local,dias:diasMarcados(p),label:LOCAIS[local].curto,sessions:nomes,iguais,cycle:semana.map(m=>m?{type:"workout",session:nomes[k++]}:{type:"rest"})};
    });
    troca(PROGRAMS,programas);troca(FICHAS,fichas);FICHAS_DESDE=p.desde||p.ts||0;
    SESSIONS.splice(0,SESSIONS.length,...sessoes,..._DE_FABRICA.sessoes);// os nomes antigos continuam legíveis no histórico
  }
  // O que a pessoa mudou de vez entra por cima. A ficha de antes fica guardada: dá para voltar a ela
  _mudancas=p&&p.mudancas||{};_antes=Object.assign({},FICHAS);
  Object.keys(_mudancas).forEach(s=>{if(FICHAS[s])FICHAS[s]=comMudancas(FICHAS[s],_mudancas[s]);});
  Object.keys(_fichas).forEach(k=>delete _fichas[k]);
  EM_USO.clear();Object.values(FICHAS).forEach(l=>l.forEach(id=>EM_USO.add(id)));
}
const perfilPessoal=()=>_perfilAtivo;
// Trocar só o lugar: `mesmoLugar` diz se o lugar e os aparelhos são os de antes
const mesmoLugar=(a,b)=>{const q=p=>JSON.stringify(p.locais.map(l=>[l,((p.itens||{})[l]||[]).slice().sort(),(p.halterMax||{})[l]||0]));return q(a)===q(b);};
// O que a pessoa cadastrou em lugares onde não faz ficha continua dela
const guardaOutros=(novo,antes)=>{const itens=Object.assign({},novo.itens);Object.keys(antes.itens||{}).forEach(l=>{if(!antes.locais.includes(l)&&!novo.locais.includes(l))itens[l]=antes.itens[l];});return Object.assign({},novo,{itens});};
const programaInicial=()=>Object.keys(PROGRAMS)[0];
// O programa que manda no treino do dia, no calendário e no plano. Na ficha original é sempre o Split, a principal;
// na ficha montada pelo app, o lugar em que a pessoa treinou por último
const programaDoDia=ultimo=>PROGRAMS.split?"split":ultimo;
// O halter mais pesado do lugar em que a pessoa está
function limiteDe(eq){
  if(!_perfilAtivo)return CARGA_LIMITE[eq];
  if(eq!=="halter")return undefined;
  let l=null;try{l=localStorage.getItem("activeProgram");}catch(e){}
  return(_perfilAtivo.halterMax||{})[PROGRAMS[l]?l:_perfilAtivo.locais[0]];
}
// Quem usa a ficha original treina em casa, com o que está em CASA (conversa.js)
const _ORIGINAL={locais:["casa"],itens:{casa:["halter","banco","polia","barraFixa","paralelas","sandbag"]},nivel:"treina"};
const lugarDa=sessao=>{const p=quemTreina();return p.locais.find(l=>(PROGRAMS[l]||{sessions:[]}).sessions.includes(sessao))||p.locais[0];};
// Exercícios que não entram em ficha montada, mas podem estar na original
const _PARENTES={4:["peito","triceps"],14:["ombro"],17:["ombro","lateral"]};
const padroesDe=id=>_PARENTES[id]||Object.keys(PADROES).filter(k=>_doPadrao(k,id));
// Outros exercícios para o mesmo músculo que dá para fazer em `local`, do mais indicado ao mais simples
function alternativas(ex,sessao,local,ficha){
  const p=quemTreina();local=local||lugarDa(sessao);
  if(ex.eq==="cardio")return todoCardio(p,local).filter(x=>x.id!==ex.id&&!(ficha||FICHAS[sessao]||[]).includes(x.id));
  const pode=podeFazer(p,local),tem=itensDe(p,local),naFicha=ficha||FICHAS[sessao]||[];
  const padroes=padroesDe(ex.id),ids=[...new Set(padroes.flatMap(k=>EX.filter(x=>_padraoMeu[x.id]===k).map(x=>x.id).concat(PADROES[k].ids)))];
  // Com peso à mão, o que só usa o corpo ou o elástico vai para o fim
  const custo=x=>ids.indexOf(x.id)+(tem.length&&x.eq==="corporal"?20:0)+(temCabo(tem)&&x.eq==="elastico"?10:0);
  return ids.filter(id=>id!==ex.id&&pode.has(id)&&!naFicha.includes(id)).map(id=>EX.find(x=>x.id===id)).sort((a,b)=>custo(a)-custo(b));
}

// ── Mudar a ficha de vez ──────────────────────────────────────────
// {"Superiores 1":{ts,troca:{"1":83},mais:[121],menos:[54]}}: só a diferença para a ficha de antes, que não se perde.
// Quem propõe pode ser o Coach; quem muda é sempre o toque da pessoa.
const MAX_NA_FICHA=9;
function comMudancas(ids,m){
  const l=ids.filter(id=>!(m.menos||[]).includes(id)).map(id=>(m.troca||{})[id]||id).concat(m.mais||[]);
  const r=[...new Set(l)].filter(id=>EX.some(x=>x.id===id)),c=r.filter(id=>grupoDe(id)==="Cardio");// o cardio fica no fim, mesmo quando algo entra depois dele
  return r.length?r.filter(id=>!c.includes(id)).concat(c):ids;
}
const mudancaDa=sessao=>_mudancas[sessao]||null;
// Desde quando a ficha é esta: um treino mais velho não é cobrado por ela
const desdeDa=sessao=>Math.max(FICHAS_DESDE,(mudancaDa(sessao)||{}).ts||0);
// `de` e `para` são ids; 0 quando não há. Trocar tem os dois, incluir só `para`, tirar só `de`
function recusaMudanca(sessao,de,para,log,agora,bloco,encerrados){
  const naFicha=FICHAS[sessao]||[],x=id=>EX.find(e=>e.id===id),sai=x(de),entra=x(para);
  if(!naFicha.length)return"Essa ficha não existe mais.";
  if(de&&!naFicha.includes(de))return"Esse exercício não está mais na ficha.";
  if(para&&!entra)return"O app não tem esse exercício.";
  if(para&&naFicha.includes(para))return entra.n+" já está nesta ficha.";
  if(!de&&naFicha.length>=MAX_NA_FICHA)return"Esta ficha já tem "+MAX_NA_FICHA+" exercícios. Troque um deles.";
  if(!para&&naFicha.length<=2)return"A ficha ficaria curta demais.";
  const ativo=treinoAtivo(log,bloco,encerrados,agora);
  const hoje=de&&ativo&&ativo.sessao===sessao&&fichaDoDia(sessao,log,agora).find(x=>x.id===de||x.trocaDe===de);// o próprio, ou quem está no lugar dele
  if(hoje&&seriesHoje(hoje,sessao,log,agora).length)return"Você já começou "+hoje.n+" neste treino.";
  return"";
}
function mudaFicha(sessao,de,para,log,agora,bloco,encerrados){
  const p=lePerfil()||{original:true},todas=Object.assign({},p.mudancas),a=todas[sessao]||{},base=_antes[sessao]||[];
  const m={ts:agora,troca:Object.assign({},a.troca),mais:(a.mais||[]).slice(),menos:(a.menos||[]).slice()};
  const original=Number(Object.keys(m.troca).find(k=>m.troca[k]===de&&!m.menos.includes(Number(k))))||de,i=m.mais.indexOf(de);
  if(de&&i>=0)m.mais.splice(i,1,...(para?[para]:[]));
  else if(de){delete m.troca[original];if(!para)m.menos.push(original);else if(para!==original)m.troca[original]=para;}
  else if(m.menos.includes(para)&&!m.troca[para])m.menos=m.menos.filter(id=>id!==para);
  else m.mais.push(para);
  // O treino de hoje já acabou: ele fica como foi, e a ficha nova começa no próximo
  const hoje=diaKey(agora),ativo=treinoAtivo(log,bloco,encerrados,agora);
  if(a.antes&&a.antes.dia===hoje)m.antes=a.antes;
  else if(log.some(e=>e.session===sessao&&diaKey(e.ts)===hoje)&&!(ativo&&ativo.sessao===sessao))m.antes={dia:hoje,ids:FICHAS[sessao].slice()};
  const igual=JSON.stringify(comMudancas(base,m))===JSON.stringify(base);
  if(igual&&!m.antes)delete todas[sessao];else todas[sessao]=igual?{ts:agora,antes:m.antes}:m;
  const ok=guardaNoPerfil({mudancas:todas});
  if(ok&&de)esqueceTroca(sessao,de);
  return ok;
}
const fichaMudou=sessao=>{const a=_antes[sessao],n=FICHAS[sessao];return!!a&&!!n&&a.join()!==n.join();};
function voltaFicha(sessao){const p=lePerfil()||{},m=Object.assign({},p.mudancas);delete m[sessao];return guardaNoPerfil({mudancas:m});}

// ── Aparelhos cadastrados por foto ────────────────────────────────
// Exercício que o app não tem nasce da foto: {id,n,m,p,st,t,e,q}. `p` é o movimento (PADROES) e `q` o aparelho.
// O id é o segundo em que foi criado: nunca repete, nem depois de apagado, porque o histórico é por id.
// As fotos ficam só neste aparelho; o resto vai com o perfil. Ele viaja dentro do login, por isso o limite de tamanho.
const FOTOS_KEY="aparelhos_fotos",MAX_PERFIL=4500;
const _padraoMeu={};
const MUSCULOS_DO_PADRAO={peito:["peito","triceps"],peitoAlto:["peitoSuperior","ombroFrente"],peitoIso:["peito"],puxada:["dorsal","biceps"],remada:["dorsal","biceps"],dorsal:["dorsal"],agacha:["quadriceps","gluteo"],
  umaPerna:["quadriceps","gluteo"],coxaTras:["posterior","gluteo"],flexora:["posterior"],gluteo:["gluteo"],panturrilha:["panturrilha"],ombro:["ombroFrente","triceps"],lateral:["ombroLateral"],ombroTras:["ombroTras"],biceps:["biceps"],triceps:["triceps"],abdome:["abdomen"]};
const fotoDaMaquina=m=>(leJSON(FOTOS_KEY,null)||{})[m.id]||(m.k?figuraDaBase(m.k):"")||"videos/"+((m.itens||[])[0]?"aparelhos/"+m.itens[0]:"lugares/"+(m.local||"predio"))+"-1.jpg";
function poeMeus(p){
  while(EX.length&&EX[EX.length-1].meu)delete _padraoMeu[EX.pop().id];
  const maquinas=(p||{}).maquinas||[];
  ((p||{}).exercicios||[]).forEach(e=>{
    if(!PADROES[e.p]||EX.some(x=>x.id===e.id))return;
    const g=PADROES[e.p].g,q=maquinas.find(m=>m.id===e.q);_padraoMeu[e.id]=e.p;
    EX_IMGS[e.id]=fotoDaMaquina(q||{id:e.q});
    EX.push({id:e.id,n:e.n,m:e.m||g,f:({"Abdômen":"Core","Glúteos":"Pernas"})[g]||g,eq:"maquina",passo:5,st:e.st||[],t:e.t||"",e:e.e||"",meu:true,aparelho:q?q.nome:"",musculos:Object.fromEntries(MUSCULOS_DO_PADRAO[e.p].map((k,i)=>[k,i?.5:1])),
      b1:_DOSE_MINHA[0],b2:_DOSE_MINHA[1],b3:_DOSE_MINHA[2],dl:_DOSE_MINHA[3]});
  });
}
const _cabeNoPerfil=(p,o)=>new TextEncoder().encode(JSON.stringify(Object.assign({},p,o))).length<=MAX_PERFIL;
// `a`: {nome,local,itens,exercicios,novos,foto}. Devolve {id,novos:[ids]}, ou {erro}
function cadastraMaquina(a,agora){
  const p=lePerfil()||{original:true},id=Math.floor(agora/1000),novos=a.novos.map((n,i)=>({id:id+1+i,n:n.n,m:n.m,p:n.p,st:n.st,t:n.t,e:n.e,q:id}));
  const m={id,nome:a.nome,local:a.local,itens:a.itens,exercicios:a.exercicios.concat(novos.map(n=>n.id))};
  const o={maquinas:(p.maquinas||[]).concat(m),exercicios:(p.exercicios||[]).concat(novos)};
  if(!_cabeNoPerfil(p,o))return{erro:"cheio"};
  const fotos=leJSON(FOTOS_KEY,null)||{},semFoto=!a.foto||!gravaJSON(FOTOS_KEY,Object.assign({},fotos,{[id]:a.foto}));
  if(!guardaNoPerfil(o)){gravaJSON(FOTOS_KEY,fotos);return{erro:"espaco"};}
  return{id,novos:novos.map(n=>n.id),semFoto};
}
// O exercício que está numa ficha ou no histórico fica: sai só da lista do que dá para fazer
function tiraMaquina(id,log){
  const p=lePerfil();if(!p)return false;
  const usado=e=>log.some(s=>s.exerciseId===e.id)||Object.values(FICHAS).some(l=>l.includes(e.id));
  const ok=guardaNoPerfil({maquinas:(p.maquinas||[]).filter(m=>m.id!==id),exercicios:(p.exercicios||[]).filter(e=>e.q!==id||usado(e))});
  if(ok){const f=Object.assign({},leJSON(FOTOS_KEY,null));if(!(lePerfil().exercicios||[]).some(e=>e.q===id)){delete f[id];gravaJSON(FOTOS_KEY,f);}}
  return ok;
}
// Onde um exercício entra melhor: em cada ficha, o que trabalha o mesmo movimento, o último deles (o principal vem antes)
function ondeCabe(id,sessoes){
  const k=padroesDe(id),g=grupoDe(id),area=x=>EX.find(e=>e.id===x).f,cardio=x=>area(x)==="Cardio",l=sessoes.filter(s=>FICHAS[s]&&!FICHAS[s].includes(id)).map(s=>{
    const f=FICHAS[s],iguais=f.filter(x=>cardio(id)?cardio(x):padroesDe(x).some(y=>k.includes(y)));// um cardio por ficha
    // o mesmo grupo vale mais; sem ele, a mesma região (glúteo entra no treino de pernas)
    return{sessao:s,de:iguais[iguais.length-1]||0,grupo:f.filter(x=>grupoDe(x)===g).length*10+f.filter(x=>area(x)===area(id)).length};
  }),bons=l.filter(x=>x.de||x.grupo);
  return(bons.length?bons:l).sort((a,b)=>!!b.de-!!a.de||b.grupo-a.grupo);
}

// ── Guardar: no aparelho e, com conta, junto do login ─────────────
function lePerfil(){const p=leJSON(PERFIL_KEY,null);return p&&(p.original||p.plano&&p.locais&&SEMANAS[p.dias]&&p.locais.every(l=>LOCAIS[l]&&Array.isArray(p.plano[l])&&p.plano[l].length===p.dias)&&(!p.treinos||p.treinos.length===p.dias))?p:null;}
function gravaPerfil(p){if(!gravaJSON(PERFIL_KEY,p))return false;aplicaPerfil(p);avisaLogMudou();return true;}
function salvaPerfil(p){const ok=gravaPerfil(Object.assign({},p,{v:1,ts:Date.now(),pendente:true}));if(ok)enviaPerfil();return ok;}
// Quem mostra os exercícios. Não mexe na ficha nem na data em que ela começou
function guardaNoPerfil(o){const p=lePerfil()||{original:true};return salvaPerfil(Object.assign({},p,o,{desde:p.desde||p.ts}));}
const trocaDemonstrador=sexo=>guardaNoPerfil({sexo});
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
