// A base de aparelhos: o que dá para procurar pelo nome e cadastrar sem foto.
// Só entra aqui o aparelho para o qual o app já tem o exercício certo, com a figura 3D. A lista completa do que existe está em EQUIPAMENTOS.md.
// `item`: é uma das opções que o app já tem para marcar. `itens`: vale por várias delas. `ex`: os exercícios que ele libera.
// `n` é o nome, `s` a linha de baixo, `q` os outros nomes que alguém pode digitar. A chave fica guardada no perfil: não muda.
const APARELHOS=[
  ["Peito",{
    supinoReto:{n:"Supino máquina",s:"Reto ou articulado",q:"chest press vertical sentado convergente hammer declinado",item:"maqPeito"},
    supinoInclinado:{n:"Supino inclinado máquina",s:"Parte de cima do peito",q:"incline chest press articulado hammer",ex:[139]},
    voador:{n:"Voador",s:"Crucifixo e crucifixo inverso",q:"peck deck pec fly crucifixo maquina borboleta",item:"peckdeck"}}],
  ["Costas",{
    remada:{n:"Remada máquina",s:"Sentada ou articulada",q:"seated row hammer convergente apoio peito",item:"maqRemada"},
    puxadaPolia:{n:"Puxada alta",s:"Pulley, com barra e cabo",q:"lat pulldown pulley frente costas puxador polia alta",ex:[7]},
    remadaBaixa:{n:"Remada baixa",s:"Sentada, com cabo",q:"cable row polia baixa triangulo pulley",ex:[8]},
    puxada:{n:"Puxada articulada",s:"Com alças e anilhas",q:"pulldown maquina hammer convergente iso lateral",ex:[140]},
    cavalinho:{n:"Remada cavalinho",s:"Barra T",q:"t bar row barra t remada curvada maquina",ex:[141]},
    graviton:{n:"Graviton",s:"Barra fixa e paralelas com ajuda",q:"gravitron barra fixa assistida paralela assistida assisted pull up dip",ex:[142,143]},
    pullover:{n:"Pullover máquina",s:"Dorsais",q:"nautilus pull over",ex:[156]}}],
  ["Ombros",{
    ombro:{n:"Desenvolvimento máquina",s:"Reto ou articulado",q:"shoulder press ombro militar hammer",item:"maqOmbro"},
    lateral:{n:"Elevação lateral máquina",s:"Ombro lateral",q:"lateral raise deltoide abducao ombro",ex:[153]}}],
  ["Braços",{
    scott:{n:"Rosca Scott máquina",s:"Bíceps",q:"biceps curl rosca direta maquina preacher",ex:[151]},
    bancoScott:{n:"Banco Scott",s:"Bíceps, com halter",q:"preacher bench rosca",ex:[12]},
    triceps:{n:"Tríceps máquina",s:"Mergulho sentado",q:"seated dip press extensao triceps paralela sentada",ex:[152]}}],
  ["Pernas",{
    legpress:{n:"Leg press",s:"45°, horizontal ou articulado",q:"pressao de pernas sentado vertical",item:"legpress"},
    hack:{n:"Hack",s:"Agachamento com encosto",q:"hack squat machine agachamento maquina",ex:[144]},
    smith:{n:"Smith",s:"Barra guiada",q:"smith machine multipower agachamento guiado",item:"smith"},
    extensora:{n:"Cadeira extensora",s:"Quadríceps",q:"leg extension",item:"extensora"},
    mesaFlexora:{n:"Mesa flexora",s:"Posterior, deitado",q:"lying leg curl isquiotibiais",item:"flexora"},
    cadeiraFlexora:{n:"Cadeira flexora",s:"Posterior, sentado",q:"seated leg curl isquiotibiais",ex:[145]},
    pantEmPe:{n:"Panturrilha em pé",s:"Com apoio nos ombros",q:"standing calf raise gemeos",ex:[90]},
    pantSentado:{n:"Panturrilha sentado",s:"Banco sóleo",q:"seated calf raise gemeos burrinho",ex:[150]}}],
  ["Glúteos e quadril",{
    abdutora:{n:"Cadeira abdutora",s:"Glúteo, abrindo as pernas",q:"hip abduction abducao",ex:[146]},
    adutora:{n:"Cadeira adutora",s:"Parte de dentro das coxas",q:"hip adduction aducao virilha",ex:[147]},
    pelvica:{n:"Elevação pélvica máquina",s:"Glúteo",q:"hip thrust glute bridge drive",ex:[148]},
    coice:{n:"Coice máquina",s:"Glúteo, uma perna de cada vez",q:"glute kickback gluteo maquina quatro apoios",ex:[149]}}],
  ["Abdômen e lombar",{
    abdominal:{n:"Abdominal máquina",s:"Sentado, com peso",q:"ab crunch machine supra",ex:[154]},
    lombar:{n:"Banco lombar 45°",s:"Lombar e glúteo",q:"cadeira romana hiperextensao back extension hyperextension banco romano",ex:[155]}}],
  ["Polias e estações",{
    polia:{n:"Polia",s:"Alta e baixa, com assento",q:"cabo cable pulley estacao de cabos",item:"polia"},
    cross:{n:"Crossover",s:"Duas torres de cabo",q:"cross over cabo functional trainer polia dupla",item:"cross"},
    mono:{n:"Monocrossover",s:"Uma torre de cabo",q:"mono cross polia regulavel cabo",item:"mono"},
    estacao:{n:"Estação de musculação",s:"Polia, supino, voador e extensora",q:"multi gym multiestacao 4 estacoes torre academia residencial",itens:["polia","maqPeito","peckdeck","extensora"]}}],
  ["Pesos e bancos",{
    halter:{n:"Halteres",s:"Fixos ou de montar",q:"dumbbell peso de mao",item:"halter"},
    banco:{n:"Banco",s:"Reto ou regulável",q:"bench supino inclinado",item:"banco"},
    barra:{n:"Barra e anilhas",s:"Barra reta ou olímpica",q:"barbell anilha discos rack gaiola",item:"barra"},
    kettlebell:{n:"Kettlebell",s:"Bola com alça",q:"girya peso russo",item:"kettlebell"},
    sandbag:{n:"Sandbag",s:"Saco de areia",q:"saco areia bulgarian bag",item:"sandbag"},
    elastico:{n:"Elástico",s:"Faixa ou tubo com alças",q:"band extensor mini band super band",item:"elastico"},
    barraFixa:{n:"Barra fixa",s:"De parede, porta ou torre",q:"pull up chin up",item:"barraFixa"},
    paralelas:{n:"Paralelas",s:"Barras para mergulho",q:"dips dip station",item:"paralelas"}}],
  ["Cardio",{
    esteira:{n:"Esteira",s:"Caminhada e corrida",q:"treadmill curva eletrica",ex:[122,123]},
    bicicleta:{n:"Bicicleta ergométrica",s:"Vertical",q:"bike upright",ex:[124]},
    horizontal:{n:"Bicicleta horizontal",s:"Com encosto",q:"bike recumbent",ex:[125]},
    spinning:{n:"Bicicleta de spinning",s:"Ciclismo indoor",q:"bike indoor rpm",ex:[126]},
    airbike:{n:"Bicicleta de ar",s:"Pernas e braços",q:"air bike assault echo",ex:[127]},
    eliptico:{n:"Elíptico",s:"Transport",q:"elliptical crosstrainer simulador de caminhada",ex:[128]},
    escada:{n:"Simulador de escada",s:"Degraus que descem",q:"stair climber stairmaster stepper",ex:[129]},
    remo:{n:"Remo ergômetro",s:"Corpo inteiro",q:"rower concept remada seca",ex:[130]},
    ski:{n:"Ski ergômetro",s:"Braços e tronco",q:"skierg esqui",ex:[131]},
    bracos:{n:"Bicicleta de braço",s:"Sem usar as pernas",q:"ube ergometro de braco arm bike handbike",ex:[132]},
    corda:{n:"Corda de pular",s:"Pouco espaço",q:"jump rope",ex:[133]}}]
];
const _BASE=Object.assign({},...APARELHOS.map(g=>g[1]));
const _daBase=k=>{const b=_BASE[k];return b?{itens:b.item?[b.item]:b.itens||[],exercicios:b.ex||[]}:{};};
// Foto do aparelho, quando o app tem uma; senão, a figura parada do exercício principal
const figuraDaBase=k=>{const b=_BASE[k];if(!b)return"";const i=b.item||(b.itens||[])[0],e=EX_IMGS[(b.ex||[])[0]]||"";return i?"videos/aparelhos/"+i+"-1.jpg":/^videos\//.test(e)?e:({puxadaPolia:"videos/aparelhos/polia-1.jpg",remadaBaixa:"videos/aparelhos/polia-1.jpg",bancoScott:"videos/aparelhos/banco-1.jpg",pantEmPe:"videos/aparelhos/smith-1.jpg"})[k]||"";};

// ── Procurar ──────────────────────────────────────────────────────
const _semAcento=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
// Todas as palavras têm que estar em algum nome do aparelho. Quem tem a palavra no próprio nome vem antes
function procuraNaBase(texto){
  const ps=_semAcento(texto).split(" ").filter(x=>x&&!["de","da","do","com","para","na","no","a","o","e"].includes(x));if(!ps.length)return[];
  return APARELHOS.flatMap(([g,l])=>Object.keys(l).map(k=>{
    const nome=" "+_semAcento(l[k].n),tudo=nome+" "+_semAcento([l[k].s,l[k].q,g].join(" "));
    return{k,vale:ps.every(p=>tudo.includes(" "+p)),peso:ps.filter(p=>nome.includes(" "+p)).length+(nome.startsWith(" "+ps.join(" "))?1:0)};
  })).filter(x=>x.vale).sort((a,b)=>b.peso-a.peso).map(x=>x.k);
}
// O nome que o Claude deu a uma foto de cardio vira os exercícios da base
function cardioPeloNome(nome){
  const cardio=APARELHOS.find(g=>g[0]==="Cardio")[1],ps=_semAcento(nome).split(" ").filter(x=>x.length>2);
  const conta=k=>{const t=" "+_semAcento([cardio[k].n,cardio[k].s,cardio[k].q].join(" "))+" ";return ps.reduce((a,p)=>a+(t.includes(" "+p+" ")?(["bicicleta","bike","simulador","ergometro","ergometrica"].includes(p)?.5:1):0),0);};
  const l=Object.keys(cardio).map(k=>[k,conta(k)]).sort((a,b)=>b[1]-a[1]);return l[0][1]>0?l[0][0]:null;
}

// ── Cadastrar ─────────────────────────────────────────────────────
// Um item que a tela daquele lugar já oferece fica marcado nela; o resto entra como máquina
const _soMarca=(k,local)=>!!_BASE[k].item&&ITENS_DO_LUGAR[local].includes(_BASE[k].item);
const jaTem=(k,p,local,marcados)=>_soMarca(k,local)?(marcados||(p.itens||{})[local]||[]).includes(_BASE[k].item):(p.maquinas||[]).some(m=>m.k===k&&m.local===local);
// Devolve {itens: os que foram marcados, ids: os exercícios que passaram a dar para fazer}, ou {erro}
function cadastraDaBase(ks,local,agora){
  const p=lePerfil()||{original:true},eu=quemTreina(),cardios=q=>maquinasDe(q,local).flatMap(m=>m.exercicios).filter(id=>EX.some(x=>x.id===id&&x.eq==="cardio")&&!foraDoCardio(q).has(id)),libera=q=>new Set([...podeFazer(q,local)].concat(cardios(q))),antes=libera(eu);
  const novos=ks.filter(k=>_BASE[k]&&!jaTem(k,eu,local)),itens=[...new Set(novos.filter(k=>_soMarca(k,local)).map(k=>_BASE[k].item))];
  const usados=new Set((p.maquinas||[]).map(m=>m.id).concat((p.exercicios||[]).map(e=>e.id)));let id=Math.floor(agora/1000);
  const maquinas=novos.filter(k=>!_soMarca(k,local)).map(k=>{while(usados.has(id))id++;usados.add(id);return{id,k,nome:_BASE[k].n,local};});
  const o={itens:Object.assign({},eu.itens,{[local]:((eu.itens||{})[local]||[]).concat(itens)}),maquinas:(p.maquinas||[]).concat(maquinas)};
  if(!_cabeNoPerfil(p,o))return{erro:"cheio"};
  if(!guardaNoPerfil(o))return{erro:"espaco"};
  const agoraDa=libera(quemTreina()),dele=novos.flatMap(k=>{const b=_daBase(k);return b.exercicios.concat(EX.filter(x=>(PRECISA[x.id]||[]).some(t=>b.itens.includes(t))).map(x=>x.id));});
  return{itens,ids:[...new Set(dele.concat([...agoraDa]))].filter(x=>agoraDa.has(x)&&!antes.has(x))};
}
