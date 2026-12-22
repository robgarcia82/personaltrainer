// Rodar: node --test tests/
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),vm=require("vm");
const raiz=path.join(__dirname,".."),ler=f=>fs.readFileSync(path.join(raiz,f),"utf8");

function abre(host,resposta){
  const m=new Map(),pedidos=[];
  const ls={getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{if(ls.cheio)throw new Error("quota");m.set(k,String(v));},removeItem:k=>m.delete(k)};
  const ctx={console:{log(){},warn(){},error(){}},localStorage:ls,location:{hostname:host||"localhost"},window:{},navigator:{},setTimeout,clearTimeout,AbortController,APP_VERSION:"t",avisos:[],
    fetch:async(u,o)=>{pedidos.push({u,m:(o&&o.method)||"GET",b:o&&o.body&&JSON.parse(o.body)});return resposta(u,o);}};
  ctx.toast=x=>ctx.avisos.push(x);
  vm.createContext(ctx);
  const nomes="EX,EX_IMGS,SESSIONS,PROGRAMS,trackId,getWorkoutLog,setWorkoutLog,addSet,updateSet,deleteSet,getDeletedIds,juntaImportadas,markWorkoutLogDeleted,rebuildSessionsFromLog,getSyncedIds,syncWorkoutLogToCloud,autoRestoreAndSync,entryToRow,isSupabaseConfigured,situacaoNuvem,parseBloco,fmtPrescricao,seriesPlanejadas,getSugestao,progressoSessao,treinoAtivo,recomendacao,semanasNoBloco,avisoDeBloco,metricasHome,agrupaTreinos,historicoMovimento,listaMovimentos,recordesDo,comentariosDo,seriesAnteriores,referencia,textoSeries,diaKey,duracaoEstimada,BLOCOS,exerciciosDa";
  vm.runInContext(["data","log","sync","regras"].map(f=>ler("js/"+f+".js")).join("\n")+"\nthis.A={"+nomes+"}",ctx);
  return Object.assign(ctx.A,{ls,pedidos,ctx});
}
const T=(d,h=10,mi=0)=>new Date(2026,11,d,h,mi).getTime();
let seq=0;
const serie=(ts,session,exerciseId,o)=>Object.assign({id:"s"+(++seq),ts,date:new Date(ts).toLocaleDateString("pt-BR"),session,exerciseId,exerciseName:"X"+exerciseId,duration:30,reps:10,pse:7,carga:20,block:"b1"},o);
const J=x=>JSON.parse(JSON.stringify(x));

test("dados: ids únicos, imagens, prescrições e movimentos ligados à base",()=>{
  const{EX,EX_IMGS,SESSIONS,PROGRAMS,parseBloco,BLOCOS,seriesPlanejadas,trackId,exerciciosDa}=abre();
  assert.equal(EX.length,75);assert.equal(new Set(EX.map(x=>x.id)).size,75);
  EX.forEach(x=>{assert.ok(EX_IMGS[x.id],x.n);assert.ok(x.st.length&&x.t);
    BLOCOS.forEach(b=>{assert.ok(seriesPlanejadas(x,b)>0,x.n+b);if(![25,26].includes(trackId(x)))assert.ok(parseBloco(x[b]),x.n+b);});
    if(x.baseId!=null)assert.equal(EX.find(y=>y.id===x.baseId).baseId,undefined);});
  Object.values(PROGRAMS).forEach(p=>p.sessions.forEach(s=>{assert.ok(SESSIONS.find(x=>x.s===s));
    const l=exerciciosDa(s);assert.ok(l.length);assert.equal(new Set(l.map(trackId)).size,l.length,"movimento repetido em "+s);}));
});
test("prescrição em texto",()=>{
  const{EX,fmtPrescricao}=abre(),e=id=>EX.find(x=>x.id===id);
  assert.deepEqual(J(fmtPrescricao(e(1),"b1")),{series:"3 × 10–12",pse:"PSE 6–7"});
  assert.equal(fmtPrescricao(e(19),"b2").series,"3–4 × 8 por perna");
  assert.equal(fmtPrescricao(e(25),"b1").series,"3 × máximo");
});
test("sugestão: sobe, desce, mantém e alivia depois de pausa longa",()=>{
  const{EX,getSugestao}=abre(),ex=EX.find(x=>x.id===1),dips=EX.find(x=>x.id===4),agora=T(22);
  const s=(o,b="b1",e=ex)=>getSugestao(e,Object.assign({ts:agora-3*864e5,carga:20,reps:10,pse:7},o),b,agora);
  assert.equal(s({pse:9}).carga,18);assert.equal(s({pse:5,reps:12}).carga,22);assert.equal(s({}).carga,20);
  assert.equal(s({pse:5,reps:12},"dl").carga,20);
  const v=s({ts:agora-40*864e5,carga:30});assert.equal(v.status,"retorno");assert.equal(v.carga,26);
  assert.equal(s({carga:0,pse:9},"b1",dips).carga,0);
  assert.equal(getSugestao(ex,null,"b1",agora).status,"first_time");
  assert.equal(s({ts:agora-40*864e5,carga:1}).carga,1,"pausa nunca sugere mais que a última carga");
});
test("primeira série do dia usa o treino anterior inteiro, não só a série mais cansada",()=>{
  const{EX,referencia,getSugestao,textoSeries}=abre(),ex=EX.find(x=>x.id===1),log=[[12,6],[11,7],[10,8]].map(([reps,pse],i)=>serie(T(10,10,i*3),"Superiores 1",1,{reps,pse}));
  assert.equal(getSugestao(ex,referencia(ex,log,T(12)),"b1",T(12)).carga,20);
  assert.equal(getSugestao(ex,referencia(ex,log,T(10,11)),"b1",T(10,11)).carga,18);
  assert.equal(textoSeries(log),"20 kg × 12, 11, 10");
});
test("uma série não conclui o treino: ele fica em andamento até completar, encerrar ou esfriar",()=>{
  const{treinoAtivo,recomendacao,progressoSessao}=abre(),agora=T(22,18),log=[serie(T(22,17,50),"Superiores 1",1)];
  const a=treinoAtivo(log,"b1",{},agora);
  assert.equal(a.sessao,"Superiores 1");assert.equal(a.feitas,1);assert.equal(a.proximo.id,1);
  assert.notEqual(recomendacao("split",log,agora,a).status,"feito");
  assert.equal(treinoAtivo(log,"b1",{},T(22,21,30)),null);
  assert.equal(treinoAtivo(log,"b1",{"2026-12-22|Superiores 1":agora},agora),null);
  const r=recomendacao("split",log,agora,null);assert.equal(r.status,"feito");assert.equal(r.sessao,"Superiores 2");
  assert.equal(progressoSessao("Superiores 1","b1",log,T(23)).feitas,0,"no dia seguinte a ficha começa vazia");
});
test("descanso do ciclo vale um dia e depois libera o treino",()=>{
  const{recomendacao}=abre(),log=[serie(T(10),"Superiores 2",7)];
  assert.equal(recomendacao("split",log,T(11),null).status,"descanso");
  const r=recomendacao("split",log,T(13),null);assert.equal(r.status,"treino");assert.equal(r.sessao,"Inferiores");
  assert.equal(recomendacao("fullbody",[],T(10),null).sessao,"Full Body A");
});
test("histórico é do movimento e atravessa os programas",()=>{
  const{EX,setWorkoutLog,getWorkoutLog,historicoMovimento,seriesAnteriores}=abre();
  const fb=EX.find(x=>x.s==="Full Body A"&&x.baseId===1)||EX.find(x=>x.baseId===1);
  setWorkoutLog([serie(T(1),"Superiores 1",1,{carga:30}),serie(T(3),fb.s,fb.id,{carga:32})]);
  const log=getWorkoutLog(),hi=historicoMovimento(1,log);
  assert.deepEqual(J(hi.pontos.map(p=>p.valor)),[30,32]);assert.equal(hi.recorde.valor,32);
  assert.equal(hi.dias[0].fim,T(3),"mais recente primeiro");
  assert.equal(seriesAnteriores(EX.find(x=>x.id===1),log,T(5))[0].carga,32);
});
test("recorde compara só com o que veio antes",()=>{
  const{agrupaTreinos,recordesDo}=abre(),log=[serie(T(1),"Superiores 1",1,{carga:30}),serie(T(5),"Superiores 1",1,{carga:34}),serie(T(5,11),"Superiores 1",2,{carga:10}),serie(T(9),"Superiores 1",1,{carga:40})];
  assert.deepEqual(J(recordesDo(agrupaTreinos(log)[1],log)),[{id:1,nome:"X1",de:30,para:34,comCarga:true}]);
});
test("aviso de bloco conta semanas e zera depois de uma parada",()=>{
  const{semanasNoBloco,avisoDeBloco}=abre(),d=n=>T(22)-n*864e5;
  const log=[30,23,16,9,2].map(n=>serie(d(n),"Superiores 1",1));
  assert.equal(semanasNoBloco(log,"b1",T(22)),5);assert.equal(avisoDeBloco(log,"b1",T(22)).proximo,"b2");
  assert.equal(avisoDeBloco(log.slice(2),"b1",T(22)),null);
  assert.equal(semanasNoBloco([serie(d(80),"S",1)].concat(log),"b1",T(22)),5);
  assert.equal(avisoDeBloco(log,"b2",T(22)),null);
});
test("volume compara janelas de 7 dias terminando hoje",()=>{
  const{metricasHome}=abre(),m=metricasHome("split",[serie(T(14),"Superiores 1",1,{carga:10}),serie(T(21),"Superiores 1",1)],T(22));
  assert.equal(m.volumes[7],200);assert.equal(m.volumes[6],100);assert.equal(m.variacaoVolume,100);assert.equal(m.treinos28,2);
});
test("salvar, corrigir e apagar uma série",()=>{
  const{addSet,updateSet,deleteSet,getWorkoutLog,ls}=abre(),s=serie(T(1),"Superiores 1",1);
  assert.equal(addSet(s),true);updateSet(s.id,{carga:25});assert.equal(getWorkoutLog()[0].carga,25);
  deleteSet(s.id);assert.equal(getWorkoutLog().length,0);
  ls.cheio=true;assert.equal(addSet(serie(T(2),"Superiores 1",1)),false,"aparelho cheio não finge que salvou");
});
test("importar devolve séries apagadas",()=>{
  const{juntaImportadas}=abre(),a=serie(1,"S",1),b=serie(2,"S",1);
  const r=juntaImportadas([b],[a,b,null,{id:"semts"}]);assert.deepEqual(J(r.novas.map(x=>x.id)),[a.id]);assert.equal(r.log[0].id,a.id);
});
const ok=c=>({ok:true,status:200,json:async()=>c||[],text:async()=>""});
test("nuvem: desligada em localhost; duração vai inteira",()=>{
  assert.equal(abre().isSupabaseConfigured(),false);
  assert.equal(abre("robgarcia82.github.io").entryToRow({id:1,duration:34.567}).duration,35);
});
test("nuvem: correção sobe de novo e apagada não volta",async()=>{
  const na=[],a=abre("app",async(u,o)=>{const m=(o&&o.method)||"GET";if(m==="POST")JSON.parse(o.body).forEach(r=>{const i=na.findIndex(x=>x.id===r.id);if(i<0)na.push(r);else na[i]=r;});return ok(m==="GET"?na:[]);});
  const s=serie(T(1),"Superiores 1",1);
  a.addSet(s);await a.syncWorkoutLogToCloud();assert.equal(a.getSyncedIds().size,1);
  a.updateSet(s.id,{carga:99});await a.syncWorkoutLogToCloud();assert.equal(na[0].carga,99);
  a.deleteSet(s.id);await a.autoRestoreAndSync();
  assert.equal(a.getWorkoutLog().length,0,"continua apagada mesmo com a linha ainda na nuvem");
  assert.ok(a.pedidos.some(p=>p.m==="DELETE"&&p.u.includes(s.id)));assert.equal(a.getDeletedIds()[s.id],true);
});
test("nuvem: série salva durante a busca não é sobrescrita",async()=>{
  let a;const nova=serie(T(3),"Superiores 1",1),remota=serie(T(1),"Superiores 1",2);
  a=abre("app",async(u,o)=>{if(!o||!o.method){a.addSet(nova);return ok([a.entryToRow(remota,"x")]);}return ok();});
  a.addSet(serie(T(2),"Superiores 1",1));await a.autoRestoreAndSync();
  assert.equal(a.getWorkoutLog().length,3);assert.ok(a.getWorkoutLog().some(e=>e.id===nova.id));
});
test("nuvem fora do ar: avisa que o histórico está só no aparelho",async()=>{
  const a=abre("app",async()=>{throw new Error("dns");});a.addSet(serie(T(1),"Superiores 1",1));
  assert.equal(a.situacaoNuvem().emRisco,false);await a.autoRestoreAndSync();assert.equal(a.situacaoNuvem().emRisco,true);
  a.ls.setItem("backup_exported_at",String(Date.now()));assert.equal(a.situacaoNuvem().emRisco,false);
});
test("versão igual em index.html e sw.js, e todo script está no cache offline",()=>{
  const i=ler("index.html"),sw=ler("sw.js"),v=i.match(/APP_VERSION="v(\d+)"/)[1];
  assert.equal(sw.match(/const V = '(\d+)'/)[1],v);
  [...i.matchAll(/\?v=(\d+)/g)].forEach(m=>assert.equal(m[1],v));
  const nos=[...i.matchAll(/js\/(\w+)\.js/g)].map(m=>m[1]),cache=JSON.parse(sw.match(/const JS = (\[.*?\])/)[1].replace(/'/g,'"'));
  assert.deepEqual(cache,nos);
});
