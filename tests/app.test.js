// Rodar: node --test tests/
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),vm=require("vm");
const raiz=path.join(__dirname,".."),ler=f=>fs.readFileSync(path.join(raiz,f),"utf8");

const CONTA={uid:"u1",email:"a@x.com",nome:"Ana",acesso:"t1",renova:"r1",expira:9e15};
function abre(nuvem,conta){
  const m=new Map();
  const ls={getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{if(ls.cheio)throw new Error("quota");m.set(k,String(v));},removeItem:k=>m.delete(k)};
  if(conta){m.set("conta",JSON.stringify(conta));m.set("conta_dono",JSON.stringify({uid:conta.uid,email:conta.email}));}
  const ctx={console:{log(){},warn(){},error(){}},localStorage:ls,window:{addEventListener(){},dispatchEvent(){}},Event:class{},document:{addEventListener(){}},navigator:{},
    location:{hostname:"app",origin:"https://app",pathname:"/g/",search:"",assign(u){ctx.foi=u;}},history:{replaceState(){ctx.location.search="";}},
    setTimeout,clearTimeout,AbortController,URLSearchParams,TextEncoder,crypto:globalThis.crypto,btoa,APP_VERSION:"t",toast(){},
    fetch:async(u,o)=>nuvem(u,Object.assign({method:"GET"},o))};
  vm.createContext(ctx);
  const nomes="APARELHOS,_BASE,_daBase,figuraDaBase,procuraNaBase,cardioPeloNome,cadastraDaBase,jaTem,fotoDaMaquina,maquinasDe,PRECISA,CARDIOS,temCardio,cardiosNoLugar,cardiosDaFicha,minutosDeCardio,vezesDeCardio,cardioDaFolga,todoCardio,foraDoCardio,poeCardio,preferidosDe,segundosDaLinha,mudaCardioDeHoje,cardioPendente,textoSerie,unidade,quantoFazer,minutosQueFaltam,mesmoLugar,guardaOutros,nomeNoLugar,semMovimento,distancia,partesQueFaltam,errosDaSerie,_curvaSuave,resumeExecucao,EX,abreRitmo,CAMERA_EX,_melhorVoz,abreFrontal,MODOS_SERIE,cameraDe,enquadra,abreLeitor,comentaExecucao,CAMERA_EX,TIPOS_CAMERA,_corpo,mudaFicha,recusaMudanca,voltaFicha,fichaMudou,mudancasValidas,cadastraMaquina,tiraMaquina,fotoDaMaquina,ondeCabe,confereFoto,listaParaFoto,quemTreina,lugaresDe,grupoDe,FOTOS_KEY,MUSCULOS_DO_PADRAO,PADROES,pedidoDaFicha,confereFicha,montaComClaude,treinoDoPlano,programaDoDia,destaqueDaFicha,mostraVoltar,diasComTreino,previsaoDoDia,fotosDaCarga,VIDEOS,tituloDoTreino,faixaDeTempo,MODELOS,sessaoInfo,descansoDe,diasMarcados,diasColados,SEMANA_PADRAO,montaPlano,montaFicha,podeFazer,motivosDoPlano,valeComprar,seriesDaSemana,metaDePeso,limitesDaMeta,imcDe,pesoParaCarga,TECNICOS,DOSES,CORPOS,aplicaPerfil,perfilPessoal,lePerfil,salvaPerfil,enviaPerfil,reconheceQuemJaUsa,alternativas,limiteDe,cargaDePartida,PADROES,PRECISA,EVITA,ITENS,ITENS_DO_LUGAR,LOCAIS,OBJETIVOS,NIVEIS,GRUPOS_FOCO,treinosDe,marcaBatida,medalhasDe,medalhasNovas,proximaMedalha,FAMILIAS,ESPECIAIS,linhaDoTempo,marcosDe,semanasDoMovimento,luzDoTreino,placarDosTreinos,calendarioDoMes,mesDe,amostra,ganhoDo,evolucaoPorGrupo,calorDosMusculos,nivelPse,progressaoDaFicha,passoMola,sentidoDaTela,fichaDoDia,trocaExercicio,recusaTroca,trocasValidas,valoresIniciais,guardaDigitado,contextoDoCoach,falasParaEnviar,perguntaAoCoach,mandaAoCoach,_papo,_papoMsgs,fioDe,apagaFio,limpaConversa,FIOS_KEY,EX,EX_IMGS,SESSIONS,PROGRAMS,trackId,getWorkoutLog,setWorkoutLog,addSet,updateSet,deleteSet,getDeletedIds,juntaImportadas,clearWorkoutHistory,resetAppData,getSyncedIds,sincroniza,conciliar,temPendencias,situacaoNuvem,entrarComGoogle,concluiLogin,tokenDeAcesso,getConta,getDono,sairDaConta,mostraEntrada,ficaSemConta,markWorkoutLogDeleted,parseBloco,fmtPrescricao,seriesPlanejadas,getSugestao,progressoSessao,treinoAtivo,recomendacao,semanasNoBloco,avisoDeBloco,metricasHome,agrupaTreinos,historicoMovimento,listaMovimentos,recordesDo,comentariosDo,seriesAnteriores,referencia,textoSeries,diaKey,duracaoEstimada,BLOCOS,exerciciosDa,analisaTreino,tresSemanas,fmtGanho,FICHAS,CLONE_TO_BASE,COACH";
  const js=["data","config","log","conta","sync","regras","perfil","maquinas","conquistas","video","carga","execucao","camera","conversa","montador","aparelhos"].map(f=>ler("js/"+f+".js")).join("\n")
    .replace(/NUVEM_URL="[^"]*"/,'NUVEM_URL="'+(nuvem?"https://n":"")+'"').replace(/NUVEM_CHAVE="[^"]*"/,'NUVEM_CHAVE="'+(nuvem?"pub":"")+'"');
  vm.runInContext(js+"\nthis.A={"+nomes+"}",ctx);
  return Object.assign(ctx.A,{ls,ctx});
}
// Supabase de mentira: guarda por usuário, como o RLS, e corta em 1000 linhas.
function servidor(){
  const S={linhas:new Map(),tokens:{t1:"u1",t2:"u2"},pedidos:[],caiu:false,antes:null};
  const resp=(status,c)=>({ok:status<300,status,json:async()=>JSON.parse(JSON.stringify(c)),text:async()=>""});
  S.fetch=async(u,o)=>{
    S.pedidos.push({u,m:o.method});
    if(S.caiu)throw new Error("rede");
    const url=new URL(u),corpo=o.body&&JSON.parse(o.body);
    if(url.pathname==="/auth/v1/token"){
      S.token=corpo;if(S.recusa)return resp(S.recusa,{});
      const uid=S.entraComo||"u1";S.tokens.novo=uid;
      return resp(200,{access_token:"novo",refresh_token:"r2",expires_in:3600,user:{id:uid,email:uid+"@x.com",user_metadata:Object.assign({full_name:"Ana Lima"},(S.meta=S.meta||{})[uid])}});
    }
    if(url.pathname==="/auth/v1/logout")return resp(204);
    const uid=S.tokens[(o.headers.Authorization||"").slice(7)];
    if(!uid)return resp(401);
    if(url.pathname==="/auth/v1/user"){S.meta=S.meta||{};S.meta[uid]=Object.assign({},S.meta[uid],corpo.data);return resp(200,{});}
    const minhas=()=>[...S.linhas.values()].filter(r=>r.user_id===uid);
    if(o.method==="POST"){corpo.forEach(r=>S.linhas.set(uid+r.id,Object.assign({user_id:uid},r)));if(S.antes)S.antes();return resp(201);}
    if(o.method==="PATCH"){minhas().forEach(r=>Object.assign(r,corpo));return resp(204);}
    const q=url.searchParams,l=minhas().sort((a,b)=>a.ts-b.ts||(a.id<b.id?-1:1)).slice(+q.get("offset")).slice(0,Math.min(1000,+q.get("limit")));
    if(S.antes)S.antes();
    return resp(200,l);
  };
  S.vivas=()=>[...S.linhas.values()].filter(r=>!r.apagada);
  return S;
}
const T=(d,h=10,mi=0)=>new Date(2026,11,d,h,mi).getTime();
let seq=0;
const serie=(ts,session,exerciseId,o)=>Object.assign({id:"s"+(++seq),ts,date:new Date(ts).toLocaleDateString("pt-BR"),session,exerciseId,exerciseName:"X"+exerciseId,duration:30,reps:10,pse:7,carga:20,block:"b1"},o);
const J=x=>JSON.parse(JSON.stringify(x));

test("dados: ids únicos, imagens, prescrições e movimentos ligados à base",()=>{
  const{EX,EX_IMGS,SESSIONS,PROGRAMS,parseBloco,BLOCOS,seriesPlanejadas,trackId,exerciciosDa}=abre();
  assert.equal(new Set(EX.map(x=>x.id)).size,EX.length);
  EX.forEach(x=>{assert.ok(EX_IMGS[x.id],x.n);assert.ok(x.st.length&&x.t);
    BLOCOS.forEach(b=>{assert.ok(seriesPlanejadas(x,b)>0,x.n+b);if(![25,26].includes(trackId(x)))assert.ok(parseBloco(x[b]),x.n+b);});});
  Object.values(PROGRAMS).forEach(p=>p.sessions.forEach(s=>{assert.ok(SESSIONS.find(x=>x.s===s));
    const l=exerciciosDa(s);assert.ok(l.length);l.forEach(x=>assert.ok(x&&x.n,s));assert.equal(new Set(l.map(trackId)).size,l.length,"movimento repetido em "+s);}));
});
test("boneco 3D: todo exercício tem o seu, dentro do que o corpo alcança",()=>{
  const ctx={console};vm.createContext(ctx);
  vm.runInContext(["data","regras","boneco","movimentos"].map(f=>ler("js/"+f+".js")).join("\n")+"\nthis.A={EX,SESSIONS,Motor3D,MOVIMENTOS,exerciciosDa}",ctx);
  const{EX,SESSIONS,Motor3D,MOVIMENTOS,exerciciosDa}=ctx.A;
  EX.forEach(x=>{
    const m=MOVIMENTOS[x.id];assert.ok(m,"Falta o boneco 3D de "+x.id+" "+x.n+": crie em js/movimentos.js (PROJETO.md explica como)");
    assert.ok(m.camera.length===2&&m.musculos.length&&m.musculos.every(n=>Motor3D.MUSCULOS[n].length),x.n);
    let antes=null,andou=0;
    const N=m.ciclo?60:20;// no cardio a volta inteira cabe em k: mais quadros
    for(let i=0;i<=N;i++){
      const r=Motor3D.monta(m,i/N),onde=x.n+" em "+i/N;
      assert.ok(r.falta<.002,"mão ou pé fora do alcance: "+onde);
      assert.ok(r.barras.length<=16&&r.caixas.length<=6,"peças demais: "+onde);
      const p=[...r.cap,...r.dedos].flatMap(c=>[[...c[0],c[2]],[...c[1],c[3]]]).concat([[...r.cab,.1]]);
      p.forEach(q=>{assert.ok(q.every(Number.isFinite),onde);assert.ok(q[1]-q[3]>-.02,"atravessa o chão: "+onde);});
      if(antes)p.forEach((q,j)=>{const d=Math.hypot(q[0]-antes[j][0],q[1]-antes[j][1],q[2]-antes[j][2]);assert.ok(d<.13,"salto: "+onde);andou=Math.max(andou,d);});
      antes=p;
    }
    assert.ok(andou>.005,"parado: "+x.n);
    assert.equal(!!m.ciclo,x.eq==="cardio",x.n);
    if(m.ciclo){const a=Motor3D.monta(m,0),b=Motor3D.monta(m,1),l=r=>[...r.cap.flatMap(c=>[c[0],c[1]]),...r.barras.flatMap(c=>[c[0],c[1]])];// a volta emenda
      l(a).forEach((q,j)=>assert.ok(Math.hypot(...q.map((v,n)=>v-l(b)[j][n]))<.02,"a volta não fecha: "+x.n));}
  });
  Object.keys(MOVIMENTOS).forEach(id=>assert.ok(EX.some(x=>x.id===+id),"boneco sem exercício: "+id));
  SESSIONS.forEach(s=>assert.ok(exerciciosDa(s.s).some(x=>x.id===s.capa),"capa fora da ficha: "+s.s));
});
test("corpo 3D: o arquivo abre, veste todo exercício e a coluna fica neutra",async()=>{
  const ctx={console,DecompressionStream,Response,TextDecoder,setTimeout,document:{},fetch:async u=>new Response(fs.readFileSync(path.join(raiz,u)))};vm.createContext(ctx);
  vm.runInContext(["data","regras","boneco","corpo","movimentos"].map(f=>ler("js/"+f+".js")).join("\n")+"\nthis.A={EX,Motor3D,MOVIMENTOS}",ctx);
  const{EX,Motor3D,MOVIMENTOS}=ctx.A,V=Motor3D.V,graus=(a,b)=>Math.acos(Math.min(1,V.p(a,b)))*180/Math.PI;await Motor3D.abre();
  const curva=[42,98,101,154];// nestes, dobrar a coluna é o movimento
  EX.forEach(x=>[0,.25,.5,.75,1].forEach(k=>{
    const R=Motor3D.ossos(MOVIMENTOS[x.id],k),onde=x.n+" em "+k;
    Object.keys(R).forEach(n=>assert.ok([...R[n].o,...R[n].x,...R[n].y,...R[n].z].every(Number.isFinite),n+": "+onde));
    // bacia para trás do tronco: menos que isso a lombar cava, mais que isso ela enrola
    const g=graus(R.pelve.y,R.peito.y);if(!curva.includes(x.id))assert.ok(g>4&&g<20,"coluna em "+g.toFixed(0)+"°: "+onde);
  }));
  assert.ok(ler("sw.js").includes("modelos/corpo-1.bin")&&ler("js/corpo.js").includes("modelos/corpo-1.bin"),"o corpo precisa estar no cache offline");
});
test("PSE: abaixo, dentro e acima da faixa da ficha",()=>{
  const A=abre();
  assert.deepEqual([6,7,8,9].map(n=>A.nivelPse(n,[7,8])),["baixo","dentro","dentro","alto"]);
  assert.deepEqual([A.nivelPse(null,[7,8]),A.nivelPse(7,undefined),A.nivelPse(7,[0,0])],["","",""]);
});
test("boneco 3D: nenhum exercício entorta o punho",()=>{
  const c=vm.createContext({console});vm.runInContext(["data","regras","boneco","movimentos"].map(f=>ler("js/"+f+".js")).join("\n")+"\nthis.A={EX,Motor3D,MOVIMENTOS}",c);
  const{EX,Motor3D,MOVIMENTOS}=c.A,V=Motor3D.V,G=180/Math.PI;
  for(const x of EX){const mv=MOVIMENTOS[x.id];for(const k of[0,.25,.5,.75,1]){const P=mv.pose(k),M=Motor3D.monta(mv,k);[-1,1].forEach((s,l)=>{
    if(P.mao(s,M.m).palma)return;// mão espalmada, apoiada ou solta
    const m=M.m[s],d=M.dedos.slice(l*17),onde=x.n+" em "+k,pol=V.n(m.pol),f=V.n(V.d(m.punho,m.cotovelo)),dedos=V.n(V.perp(V.d(V.mix(d[0][1],d[2][1],.5),m.punho),pol)),palma=V.m(V.x(dedos,pol),s);
    const lado=Math.asin(V.p(f,pol))*G,dobra=Math.atan2(-V.p(f,palma),V.p(f,dedos))*G;// de lado; para a frente (+) ou para trás (-). 27 e 51 seguram a cabeça do halter na palma
    assert.ok(Math.abs(lado)<38,onde+": punho torto de lado, "+lado.toFixed(0)+"°");
    assert.ok(dobra>(x.id===51||x.id===27?-50:-35)&&dobra<15,onde+": punho dobrado, "+dobra.toFixed(0)+"°");
    if(mv.empurra&&(!mv.lado||mv.lado===s)){const e=V.d(m.mao,m.punho),fora=V.p(V.d(e,V.m(f,V.p(e,f))),palma);assert.ok(Math.abs(fora)<.006,onde+": o peso saiu de cima do antebraço, "+(fora*100).toFixed(1)+" cm");}
  });}}
});
test("boneco 3D: a execução respeita a técnica",()=>{
  const ctx={console};vm.createContext(ctx);
  vm.runInContext(["data","regras","boneco","movimentos"].map(f=>ler("js/"+f+".js")).join("\n")+"\nthis.A={EX,Motor3D,MOVIMENTOS}",ctx);
  const{EX,Motor3D:{V,monta},MOVIMENTOS}=ctx.A;
  const entre=(a,b)=>Math.acos(Math.max(-1,Math.min(1,V.p(V.n(a),V.n(b)))))*180/Math.PI;
  // Ângulos por dentro da junta (180 = reta), do lado que trabalha
  const mede=(id,k)=>{const M=monta(MOVIMENTOS[id],k),a=M.m[1],br=V.d(a.cotovelo,a.ombro),an=V.d(a.punho,a.cotovelo),co=V.d(a.joelho,a.quadril),ca=V.d(a.pe,a.joelho);
    return{M,mao:a.mao,cotovelo:180-entre(br,an),braco:entre(br,V.m(M.B.u,-1)),vertical:entre(an,[0,1,0]),quadril:180-entre(co,V.m(M.A.u,-1)),joelho:180-entre(co,ca),tornozelo:180-entre(ca,V.d(a.ponta,a.pe))};};
  const passos=[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1],nome=id=>EX.find(x=>x.id===id).n;
  const faixa=(ids,ks,junta,min,max)=>ids.forEach(id=>ks.forEach(k=>{const v=mede(id,k)[junta];assert.ok(v>=min&&v<=max,nome(id)+" em "+k+": "+junta+" a "+Math.round(v)+"°, esperado de "+min+" a "+max);}));
  const fixo=(ids,junta)=>ids.forEach(id=>{const v=passos.map(k=>mede(id,k)[junta]);assert.ok(Math.max(...v)-Math.min(...v)<4,nome(id)+": "+junta+" deveria ficar parado");});
  faixa([7,8,9,16,24,25,26,76,77,84,85,140,141,142],[0],"cotovelo",150,178);// puxar começa de braço esticado
  faixa([19,20,21,23,44],passos,"cotovelo",145,178);                       // braço só segura o peso
  faixa([1,2,4,13,14,82,83,88],[1],"cotovelo",145,170);                    // empurrar termina quase esticado, sem travar
  faixa([1,2,13,82],passos,"vertical",0,25);                               // peso em cima do cotovelo
  faixa([1,2,82],[0],"braco",40,70);                                       // cotovelo nem colado nem a 90° do tronco
  faixa([4],[0],"cotovelo",85,100);                                        // paralelas: não descer além de 90°
  fixo([3,10,15,17,18,51,54,86,87,121],"cotovelo");                            // crucifixos, elevações e pullover: só o ombro gira
  faixa([3,10,15,17,18,51,54,86,87,121],[0],"cotovelo",140,175);
  fixo([5,6,11,12,52,53],"braco");                                         // roscas e tríceps: só o cotovelo gira
  faixa([10],[1],"braco",0,15);faixa([10],[0],"braco",125,150);            // pulldown: de cima da cabeça até as coxas
  faixa([10],passos,"cotovelo",150,168);                                   // cotovelo levemente flexionado, nunca travado
  {const M=monta(MOVIMENTOS[10],1),a=M.m[1],t=(a.mao[1]-a.quadril[1])/(a.joelho[1]-a.quadril[1]);
   assert.ok(a.mao[2]-V.mix(a.quadril,a.joelho,t)[2]<.12,"pulldown: a barra para longe das coxas");}
  // Pegada: a mão que trabalha fecha no meio da barra ou da alça, no sentido dela e longe da ponta
  EX.forEach(x=>passos.forEach(k=>{const m=MOVIMENTOS[x.id],M=monta(m,k);(m.lado?[1]:[-1,1]).forEach(s=>{const a=M.m[s];
    const l=M.barras.filter(b=>b[2]<.03).map(b=>{const d=V.d(b[1],b[0]),L=Math.hypot(...d),h=Math.max(0,Math.min(1,V.p(V.d(a.mao,b[0]),d)/(L*L)));
      return{longe:Math.hypot(...V.d(a.mao,V.mix(b[0],b[1],h))),ponta:Math.min(h,1-h)*L,giro:Math.abs(V.p(V.n(d),a.pol))};}).sort((p,q)=>p.longe-q.longe)[0];
    if(!l||l.longe>.12||[27,51].includes(x.id))return;// goblet e pullover: as mãos abraçam a cabeça do halter
    assert.ok(l.longe<.01&&l.ponta>.035&&l.giro>.97,x.n+" em "+k+": a mão "+(s<0?"direita":"esquerda")+" não segura direito");});}));
  {const a=monta(MOVIMENTOS[16],1).m[1];assert.ok(entre(V.d(a.punho,a.cotovelo),V.d(a.mao,a.punho))<35,"face pull: punho dobrado");}
  faixa([22,36],[1],"quadril",165,180);faixa([78],passos,"quadril",165,180); // corpo reto, sem hiperestender a lombar
  faixa([23,90],passos,"joelho",165,178);                                  // panturrilha: joelho quase esticado
  faixa([79],[0],"quadril",45,75);                                         // leg press: quadril não desencosta
  faixa([19,27,44,89],[0],"joelho",55,95);faixa([27,44,89],[1],"joelho",155,178);
  EX.forEach(x=>{
    passos.forEach(k=>{const v=mede(x.id,k);assert.ok(v.tornozelo>60&&v.tornozelo<168,x.n+" em "+k+": tornozelo a "+Math.round(v.tornozelo)+"°");});
    // A carga puxa sempre contra a subida: halter e barra para baixo, cabo na direção da polia
    passos.slice(1).forEach((k,i)=>{const a=mede(x.id,passos[i]),d=V.d(mede(x.id,k).mao,a.mao);if(Math.hypot(...d)<.004)return;
      const cabo=a.M.barras.filter(b=>b.fora&&b[2]<.0065).pop(),f=cabo?V.d(cabo[1],a.mao):["halter","barra"].includes(x.eq)?[0,-1,0]:null;
      if(f)assert.ok(V.p(V.n(d),V.n(f))<0,x.n+" em "+k+": a carga ajuda em vez de resistir");});
  });
});
test("tela do exercício: marcas batidas e treinos por semana",()=>{
  const{marcosDe,semanasDoMovimento}=abre(),dia=(m,d)=>+new Date(2026,m-1,d,10);
  const p=[[1,20],[2,20],[3,22.5],[4,20],[5,22.5],[6,25]].map(([d,valor])=>({ts:dia(12,d),valor,dia:"2026-12-0"+d}));
  assert.deepEqual(JSON.parse(JSON.stringify(marcosDe(p))).map(m=>[m.valor,m.dia]),[[20,"2026-12-01"],[22.5,"2026-12-03"],[25,"2026-12-06"]]);
  assert.equal(marcosDe([]).length,0);
  // Quinta, 24/12/2026: a semana atual vai de segunda, 21, a domingo, 27
  const dias=[24,21,20,14,13].map(d=>({ini:dia(12,d)})).concat({ini:dia(9,1)});
  assert.deepEqual([...semanasDoMovimento(dias,dia(12,24),3)],[1,2,2]);
});
test("medalhas: cada família conta o que diz, e o treino em andamento só vale depois",()=>{
  const{medalhasDe,medalhasNovas,proximaMedalha,agrupaTreinos}=abre(),S="Superiores 1",H=36e5,D=24*H,mus=id=>id===7?["dorsal"]:["peito"];
  const seg=+new Date(2026,8,7,18),log=[];// uma segunda-feira
  // 5 semanas de 4 dias; a carga sobe 2,5 kg por semana
  for(let s=0;s<5;s++)[0,1,3,4].forEach(d=>[1,1,1,7,7,7].forEach((id,k)=>log.push({id:s+"."+d+"."+k,ts:+new Date(2026,8,7+7*s+d,18,k*3),session:S,exerciseId:id,exerciseName:"Ex "+id,carga:20+2.5*s,reps:10,pse:8,block:"b1"})));
  const fim=log[log.length-1].ts,l=medalhasDe(log,mus,"",fim),tem=id=>!!l.find(m=>m.id===id).ts,de=id=>l.find(m=>m.id===id);
  assert.equal(l.length,42);assert.equal(new Set(l.map(m=>m.id)).size,42);
  assert.ok(tem("constancia-2")&&tem("constancia-4")&&!tem("constancia-8"));assert.equal(de("constancia-8").atual,5);
  assert.ok(tem("estrada-1")&&tem("estrada-10")&&!tem("estrada-25"));assert.equal(de("estrada-25").atual,20);
  assert.ok(tem("forca-10")&&!tem("forca-15"));assert.match(de("forca-10").frase,/20 para 30 kg/);
  assert.equal(de("recordes-10").atual,8);assert.ok(tem("recordes-5"));
  assert.ok(tem("dorsais-50"));assert.equal(de("dorsais-100").atual,60);assert.ok(tem("mes-1"),"16 dias em setembro");
  assert.ok(!tem("corpo")&&!tem("volta")&&!tem("barra")&&!tem("leve"));
  // a série que cruza a linha é a que dá a medalha
  assert.equal(de("dorsais-50").ts,log.filter(e=>e.exerciseId===7)[49].ts);
  // uma semana sem treino zera a sequência em curso, mas não tira a medalha
  const tarde=medalhasDe(log,mus,"",fim+15*D);assert.equal(tarde.find(m=>m.id==="constancia-8").atual,0);assert.ok(tarde.find(m=>m.id==="constancia-4").ts);
  // em andamento: não conta como treino; menos de 4 séries: também não
  const ult=agrupaTreinos(log)[0].key;assert.equal(medalhasDe(log,mus,ult,fim).find(m=>m.id==="estrada-25").atual,19);
  assert.ok(!medalhasDe(log.slice(0,3),mus,"",fim).some(m=>m.ts));
  // Full Body fecha a semana com 3 dias
  const fb=log.filter(e=>!/\.4\./.test(e.id)).map(e=>Object.assign({},e,{session:"Full Body A"}));assert.ok(medalhasDe(fb,mus,"",fim).find(m=>m.id==="constancia-4").ts);
  assert.ok(!medalhasDe(fb.map(e=>Object.assign({},e,{session:S})),mus,"",fim).some(m=>m.fam==="constancia"&&m.ts));
  // volta e barra fixa
  const v=log.concat([25,25,25,25].map((id,k)=>({id:"b"+k,ts:fim+20*D+k*6e4,session:"Bônus",exerciseId:id,carga:0,reps:3,pse:8,block:"b1"}))),lv=medalhasDe(v,mus,"",fim+21*D);
  assert.ok(lv.find(m=>m.id==="volta").ts&&lv.find(m=>m.id==="barra").ts);
  // o que aparece na tela: estreia uma vez, depois só o que é novo e recente, e nunca duas vezes
  const a=medalhasNovas(l,null,fim);assert.ok(a.estreia&&!a.novas.length);assert.ok(!medalhasNovas(l,a.vistas,fim).mudou);
  const antes=medalhasNovas(medalhasDe(log.slice(0,-12),mus,"",fim),null,fim).vistas,n=medalhasNovas(l,antes,fim);
  assert.ok(!n.estreia);n.novas.forEach(m=>assert.ok(!antes[m.id]&&fim-m.ts<3*D));
  assert.equal(medalhasNovas(l,{},fim+30*D).novas.length,0,"histórico antigo que chega da nuvem entra calado");
  assert.ok(!medalhasNovas(medalhasDe([],mus,"",fim),null,fim).estreia,"sem treino não há festa");
  assert.ok(proximaMedalha(l).alvo);assert.equal(proximaMedalha(medalhasDe([],mus,"",fim)).nivel,0);
});
test("tela do dia: a linha do tempo começa em 0, termina em 1 e segue a ordem das séries",()=>{
  const{linhaDoTempo}=abre(),e=(min,duration)=>({ts:min*6e4,duration});
  const l=linhaDoTempo({movimentos:[{series:[e(1,60),e(4,60)]},{series:[e(10,60)]}]});
  assert.deepEqual([...l].map(x=>x.i),[0,0,1]);assert.equal(l[0].x,0);assert.ok(Math.abs(l[2].x+l[2].w-1)<1e-9);assert.ok(Math.abs(l[1].x-.3)<1e-9);
  assert.equal(linhaDoTempo({movimentos:[{series:[e(1,60)]}]}).length,0);
});
test("boneco 3D: o cabo da polia cai no ângulo da máquina de verdade",()=>{
  const ctx={console};vm.createContext(ctx);
  vm.runInContext(["data","regras","boneco","movimentos"].map(f=>ler("js/"+f+".js")).join("\n")+"\nthis.A={EX,Motor3D,MOVIMENTOS}",ctx);
  const{EX,Motor3D:{V,monta},MOVIMENTOS}=ctx.A,passos=[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1];
  // Graus entre o cabo e a vertical: 0 = polia bem em cima da mão, 90 = na mesma altura, 180 = embaixo dela
  const faixas={7:[0,12],76:[0,22],5:[0,18],10:[0,30],42:[0,25],52:[60,90],18:[50,80],3:[80,100],16:[70,100],8:[85,115],77:[85,115],15:[115,140],17:[115,140],121:[30,75]};
  EX.forEach(x=>passos.forEach(k=>{
    const M=monta(MOVIMENTOS[x.id],k),cabo=M.barras.filter(b=>b.fora&&b[2]<.0065).pop();if(!cabo)return;
    const d=V.n(V.d(cabo[1],cabo[0])),g=Math.round(Math.acos(Math.max(-1,Math.min(1,d[1])))*180/Math.PI),f=faixas[x.id];
    assert.ok(f,x.n+": exercício com cabo precisa do ângulo esperado aqui");
    assert.ok(g>=f[0]&&g<=f[1],x.n+" em "+k+": cabo a "+g+"° da vertical, esperado de "+f[0]+" a "+f[1]);
    const h=Math.max(0,Math.min(1,V.p(V.d(M.cab,cabo[0]),V.d(cabo[1],cabo[0]))/V.p(V.d(cabo[1],cabo[0]),V.d(cabo[1],cabo[0]))));
    assert.ok(Math.hypot(...V.d(M.cab,V.mix(cabo[0],cabo[1],h)))>.105,x.n+" em "+k+": o cabo atravessa a cabeça");
    // Puxadas: a polia fica em cima da cabeça, não na frente da pessoa
    if([7,76].includes(x.id))assert.ok(Math.abs(cabo[1][2]-M.cab[2])<.3&&cabo[1][1]>M.cab[1]+.5,x.n+": a polia saiu de cima da cabeça");
  }));
});
test("card inteiro tocável: o alvo não encolhe durante o toque",()=>{
  const css=ler("css/app.css"),usa=["home","dia","coach","treino","conversa"].map(f=>ler("js/"+f+".js")).join("");
  assert.match(css,/\.toca \.toca__alvo:active\{[^}]*transform:none/);// sem isto o clique se perde: o .btn encolhe e a área vai junto
  assert.ok((usa.match(/[" ]toca["\s]/g)||[]).length>=5);
  assert.doesNotMatch(usa,/h\("(div|section)",\{className:"hoje-card"\}/);
});
test("os scripts convivem no mesmo escopo, sem nome repetido",()=>{
  const l=[...ler("index.html").matchAll(/js\/(\w+)\.js/g)].map(m=>ler("js/"+m[1]+".js"));
  assert.doesNotThrow(()=>new vm.Script(l.join("\n")));
});
test("cópias antigas apontam para movimentos que existem e nenhum id foi reaproveitado",()=>{
  const{EX,CLONE_TO_BASE}=abre(),ids=new Set(EX.map(x=>x.id));
  assert.equal(Object.keys(CLONE_TO_BASE).length,41);
  Object.entries(CLONE_TO_BASE).forEach(([de,para])=>{assert.ok(ids.has(para));assert.ok(!ids.has(Number(de)),de);});
});
test("dorsais: volume alto, dividido em pelo menos dois treinos por ciclo",()=>{
  const{PROGRAMS,exerciciosDa,seriesPlanejadas}=abre(),DORSAIS=[7,8,9,10,25,26,76,77];
  Object.values(PROGRAMS).forEach(p=>{
    const n=p.cycle.filter(c=>c.session).map(c=>exerciciosDa(c.session).filter(x=>DORSAIS.includes(x.id)).reduce((a,x)=>a+seriesPlanejadas(x,"b1"),0));
    assert.ok(n.filter(Boolean).length>=2,p.id);assert.ok(n.reduce((a,b)=>a+b)>=16,p.id+" "+n);assert.ok(Math.max(...n)<=12,p.id+" "+n);
  });
});
test("nenhum exercício passa de 3 séries, em nenhum bloco, ficha ou texto do plano",()=>{
  const{EX,FICHAS,BLOCOS,COACH,exerciciosDa,seriesPlanejadas,parseBloco,contextoDoCoach}=abre();
  const confere=(x,onde)=>BLOCOS.forEach(b=>{const n=Math.max(seriesPlanejadas(x,b),(parseBloco(x[b])||{seriesMax:0}).seriesMax);assert.ok(n>=1&&n<=3,onde+" #"+x.id+" "+b+": "+x[b]);});
  EX.forEach(x=>confere(x,"catálogo"));
  Object.keys(FICHAS).forEach(s=>{assert.equal(exerciciosDa(s).length,FICHAS[s].length);exerciciosDa(s).forEach(x=>confere(x,s));});
  COACH.blocos.forEach(b=>assert.ok(Number(b.series)<=3,b.nome));
  assert.match(contextoDoCoach({programa:"split",bloco:"b3",log:[],encerrados:{},agora:T(22)}),/no máximo 3 séries/);
});
test("sugestão respeita o halter mais pesado de casa",()=>{
  const{EX,getSugestao}=abre(),ex=EX.find(x=>x.id===1),s=c=>getSugestao(ex,{ts:T(20),carga:c,reps:12,pse:5},"b1",T(22));
  assert.equal(s(23).carga,24);assert.equal(s(24).carga,24);assert.match(s(24).motivo,/24 kg é o máximo/);
  assert.equal(s(40).carga,42,"quem anota a soma dos dois halteres continua subindo");
  assert.equal(getSugestao(EX.find(x=>x.id===7),{ts:T(20),carga:40,reps:12,pse:5},"b1",T(22)).carga,42.5);
});
test("treino feito com a ficha antiga não é cobrado pela nova",()=>{
  const{agrupaTreinos,analisaTreino}=abre(),ts=agrupaTreinos([serie(T(8),"Superiores 3",14),serie(T(8,10,5),"Superiores 3",17)]);
  const a=analisaTreino(ts[0],ts,"b1",false);assert.equal(a.faltou.length,0);assert.equal(a.planejadas,0);assert.equal(a.movimentos[0].proxima,null);
});
test("prescrição em texto",()=>{
  const{EX,fmtPrescricao}=abre(),e=id=>EX.find(x=>x.id===id);
  assert.deepEqual(J(fmtPrescricao(e(1),"b1")),{series:"3 × 10–12",texto:"3 séries de 10 a 12",pse:"PSE 7–8"});
  assert.equal(fmtPrescricao(e(19),"b2").series,"3 × 8–10 por perna");assert.equal(fmtPrescricao(e(76),"b2").series,"3 × 10–12 por braço");
  assert.equal(fmtPrescricao(e(25),"b2").series,"3 × máximo");
  assert.equal(fmtPrescricao(e(1),"b2").texto,"3 séries de 8 a 10");assert.equal(fmtPrescricao({b2:"2-3x8-10 | PSE 8-9"},"b2").texto,"2 a 3 séries de 8 a 10");
  assert.equal(fmtPrescricao(e(19),"dl").texto,"2 séries de 10");assert.equal(fmtPrescricao(e(25),"b1").texto,"3 séries, parando 2 antes do máximo");assert.equal(fmtPrescricao(e(25),"b2").texto,"3 séries até o máximo");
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
  const{EX,referencia,getSugestao,textoSeries}=abre(),ex=EX.find(x=>x.id===1),log=[[12,7],[11,8],[10,9]].map(([reps,pse],i)=>serie(T(10,10,i*3),"Superiores 1",1,{reps,pse}));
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
test("grupos: o card pula o músculo já treinado na semana, em qualquer programa",()=>{
  const{recomendacao}=abre(),r=(log,ag,at)=>recomendacao("grupos",log,ag,at||null);
  const n=(ts,s,id,q)=>Array.from({length:q},(_,i)=>serie(ts+i*60000,s,id));
  assert.equal(r([],T(22)).sessao,"Foco Peito");
  assert.equal(r(n(T(22,8),"Superiores 1",1,3),T(22,18)).sessao,"Foco Peito","3 séries ainda não são um treino de peito");
  const peito=n(T(21),"Superiores 1",1,6);
  let x=r(peito,T(22));assert.equal(x.sessao,"Foco Costas");assert.deepEqual([...x.pulou],["Foco Peito"]);
  assert.equal(r(peito.concat(n(T(22,8),"Superiores 2",7,6)),T(23)).sessao,"Foco Pernas");
  assert.equal(r(n(T(20),"Superiores 1",1,6),T(21)).sessao,"Foco Costas","domingo ainda conta na segunda");
  assert.equal(r(n(T(19),"Superiores 1",1,6),T(22)).sessao,"Foco Peito","semana passada não conta");
  x=r(n(T(21),"Foco Costas",76,3).concat(n(T(21,14),"Superiores 1",1,6)),T(24));assert.equal(x.sessao,"Foco Pernas");
  const todos=["Foco Peito","Foco Costas","Foco Pernas","Foco Ombros","Foco Braços"].flatMap((s,i)=>n(T(21+i),s,[2,25,19,13,52][i],1));
  assert.equal(r(todos,T(27)).sessao,"Foco Peito","com tudo feito, recomeça");
  assert.equal(recomendacao("split",peito,T(22),null).sessao,"Superiores 2","split segue o próprio ciclo");
});
test("histórico é do movimento e atravessa os programas",()=>{
  const{EX,setWorkoutLog,getWorkoutLog,historicoMovimento,seriesAnteriores}=abre();
  // 29 era a cópia do supino no Full Body antigo
  setWorkoutLog([serie(T(1),"Superiores 1",1,{carga:30}),serie(T(3),"Full Body A",29,{carga:32})]);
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
test("a carga da semana compara cada exercício com a última vez dele antes dela",()=>{
  const{metricasHome}=abre(),S="Superiores 1",carga=(l,dia)=>J(metricasHome(l,T(dia)).carga);// 21/12/2026 é segunda
  const l=[serie(T(14),S,1,{carga:10}),serie(T(14),S,2,{carga:30,reps:12}),serie(T(21),S,1,{carga:14}),serie(T(21),S,2,{carga:30,reps:6}),serie(T(21),S,3)];
  assert.deepEqual(carga(l,22),{passada:false,delta:2},"menos repetições não derrubam a carga, e exercício novo não entra");
  assert.deepEqual(carga(l,28),{passada:true,delta:2},"semana ainda sem treino mostra a passada");
  assert.deepEqual(carga(l.slice(0,2),15),{passada:false,delta:null});assert.equal(carga([],22),null);
  assert.deepEqual(carga(l.concat(serie(T(22),S,1,{carga:6,block:"dl"})),22),{passada:false,delta:2},"semana leve não entra");
  assert.deepEqual(carga([serie(T(15),"Full Body A",1,{carga:18}),serie(T(21),S,1)],22),{passada:false,delta:2},"a régua é o movimento, não o programa");
  assert.equal(metricasHome(l,T(22)).treinos28,2);
});
test("o dia compara cada exercício com a última vez dele",()=>{
  const{agrupaTreinos,analisaTreino}=abre(),S="Superiores 1",d=(n,id,x,m)=>serie(T(n)+(m||0)*6e4,S,id,Object.assign({block:"b1"},x));
  const log=[
    d(1,1,{carga:30,reps:10}),d(1,2,{carga:10,reps:10},5),d(1,3,{carga:20,reps:10},10),d(1,4,{carga:20,reps:10,pse:9},15),
    serie(T(4),"Full Body A",1,{carga:32,reps:10,block:"b1"}),// a régua é o movimento, não o programa
    d(6,1,{carga:20,reps:10,block:"dl"}),// semana leve não vira régua
    d(8,1,{carga:34,reps:8}),d(8,2,{carga:10,reps:12},5),d(8,3,{carga:18,reps:12},10),d(8,4,{carga:20,reps:10,pse:7},15),d(8,5,{carga:5},20)];
  const ts=agrupaTreinos(log),a=analisaTreino(ts[0],ts,"b1",false);
  assert.deepEqual(J(a.movimentos.map(m=>[m.status,m.texto])),[["subiu","+2 kg"],["subiu","+2 reps"],["desceu","−2 kg"],["subiu","Mais fácil"],["novo","Primeira vez"]]);
  assert.equal(a.veredito,"3 de 4 exercícios evoluíram.");assert.equal(a.anterior.ini,ts[3].ini);
  assert.equal(a.dCarga,0,"+2, 0, −2 e 0 kg");assert.equal(analisaTreino(ts[1],ts,"b1",false).dCarga,null,"semana leve não se compara");
  assert.ok(a.movimentos[0].proxima.reps);assert.equal(analisaTreino(ts[3],ts,"b1",false).movimentos[0].proxima,null,"sem sugestão para treino já superado");
  assert.match(analisaTreino(ts[1],ts,"b1",false).veredito,/^Semana leve/);
});
test("o dia mede descanso, cansaço e o que faltou",()=>{
  const{agrupaTreinos,analisaTreino,exerciciosDa}=abre(),S="Superiores 1";
  const log=[0,1,2,3].map(i=>serie(T(28)+i*200e3,S,1,{carga:20,reps:[12,11,9,7][i],duration:40,restSeconds:90,block:"b1"}));
  const ts=agrupaTreinos(log),a=analisaTreino(ts[0],ts,"b1",false),tit=J(a.leituras.map(l=>l.titulo));
  assert.equal(a.descanso,160);assert.equal(a.emSerie,3);
  assert.ok(tit.includes("As repetições caíram"));assert.ok(!tit.includes("Descanso maior que o plano"),"não manda descansar menos a quem cansou");
  assert.doesNotMatch(a.leituras.map(l=>l.texto).join(" "),/descanse mais/i);
  const firme=agrupaTreinos(log.map(e=>Object.assign({},e,{reps:10})));
  assert.ok(analisaTreino(firme[0],firme,"b1",false).leituras.some(l=>l.titulo==="Descanso maior que o plano"));
  assert.equal(a.faltou.length,exerciciosDa(S).length-1);
  assert.equal(analisaTreino(ts[0],ts,"b1",true).faltou.length,0,"no meio do treino nada faltou ainda");
  const dois=agrupaTreinos(log.concat(log.map(e=>Object.assign({},e,{id:e.id+"b",ts:e.ts-7*864e5}))));
  assert.equal(analisaTreino(dois[0],dois,"b1",false).dCarga,0);assert.equal(analisaTreino(ts[0],ts,"b1",false).dCarga,null,"primeira vez não tem régua");
});
test("o app nunca mostra a soma da carga em toneladas",()=>{
  const{fmtGanho}=abre();assert.deepEqual([6.25,-3.6,.01].map(v=>fmtGanho(v,true)),["+6,3 kg","−3,6 kg","Igual"]);assert.equal(fmtGanho(2,false),"+2 reps");
  fs.readdirSync(path.join(raiz,"js")).forEach(f=>assert.doesNotMatch(ler("js/"+f),/fmtVolume|\+" t"/,f));
});
test("os dias da faixa: três semanas cheias, a de hoje no meio, com treino de qualquer programa",()=>{
  const{tresSemanas}=abre(),log=[serie(T(21),"Full Body A",1)],s=tresSemanas(T(22),log,T(22)),chaves=q=>J(q.map(d=>d.key));
  assert.equal(s.length,21);[0,7,14].forEach(i=>assert.equal(new Date(s[i].ts).getDay(),1));assert.deepEqual([s[0].num,s[7].num,s[20].key],[14,21,"2027-01-03"]);
  // Abrir um dia da faixa não a troca; um mais longe traz a semana dele para o meio
  [14,31].forEach(d=>assert.deepEqual(chaves(tresSemanas(T(d),log,T(22))),chaves(s)));
  const longe=tresSemanas(T(12),log,T(22));assert.equal(longe[7].num,7);assert.equal(longe.some(d=>d.hoje),false);
  assert.deepEqual(J(s.filter(d=>d.feito).map(d=>d.num)),[21]);assert.equal(s.filter(d=>d.hoje)[0].num,22);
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
const par=()=>{const S=servidor();return[S,abre(S.fetch,CONTA),abre(S.fetch,CONTA)];};
test("dois aparelhos: treino, correção e exclusão chegam no outro",async()=>{
  const[S,cel,ipad]=par(),a=serie(T(1),"Superiores 1",1),b=serie(T(2),"Superiores 1",2);
  cel.addSet(a);cel.addSet(b);assert.equal((await cel.sincroniza()).ok,true);
  assert.equal((await ipad.sincroniza()).recebidas,2);
  ipad.updateSet(a.id,{carga:99});await ipad.sincroniza();await cel.sincroniza();
  assert.equal(cel.getWorkoutLog()[0].carga,99);
  cel.deleteSet(b.id);await cel.sincroniza();await ipad.sincroniza();await ipad.sincroniza();
  assert.equal(ipad.getWorkoutLog().length,1);assert.equal(S.vivas().length,1);
  assert.equal(S.linhas.get("u1"+b.id).dados,null,"conteúdo apagado não fica na nuvem");
  assert.equal(cel.temPendencias(),false);
});
test("sem internet: guarda, e sobe depois",async()=>{
  const[S,cel,ipad]=par();S.caiu=true;cel.addSet(serie(T(1),"Superiores 1",1));
  const r=await cel.sincroniza();assert.equal(r.ok,false);assert.equal(r.reason,"network");assert.equal(cel.getWorkoutLog().length,1);assert.equal(cel.temPendencias(),true);
  S.caiu=false;await cel.sincroniza();await ipad.sincroniza();assert.equal(ipad.getWorkoutLog().length,1);
});
test("nuvem vazia nunca apaga o que está no aparelho",async()=>{
  const[S,cel]=par();cel.addSet(serie(T(1),"Superiores 1",1));await cel.sincroniza();
  S.linhas.clear();await cel.sincroniza();assert.equal(cel.getWorkoutLog().length,1);
});
test("série salva durante a leitura e correção durante o envio não se perdem",async()=>{
  const[S,cel]=par(),a=serie(T(1),"Superiores 1",1),nova=serie(T(3),"Superiores 1",1);
  cel.addSet(a);let vez=0;
  S.antes=()=>{vez++;if(vez===1)cel.addSet(nova);if(vez===2)cel.updateSet(a.id,{carga:77});};
  await cel.sincroniza();S.antes=null;assert.equal(cel.getWorkoutLog().length,2);
  await cel.sincroniza();assert.equal(cel.getWorkoutLog()[0].carga,77);assert.equal(S.linhas.get("u1"+a.id).dados.carga,77);assert.equal(S.vivas().length,2);
});
test("mais de 1000 séries chegam inteiras",async()=>{
  const[S,cel,ipad]=par();cel.setWorkoutLog(Array.from({length:2300},(_,i)=>serie(T(1)+i,"Superiores 1",1)));
  await cel.sincroniza();await ipad.sincroniza();assert.equal(ipad.getWorkoutLog().length,2300);
});
test("apagar o histórico sem internet vale para todos quando ela volta",async()=>{
  const[S,cel,ipad]=par(),a=serie(T(1),"Superiores 1",1);cel.addSet(a);await cel.sincroniza();await ipad.sincroniza();
  S.caiu=true;await cel.clearWorkoutHistory();S.caiu=false;
  cel.addSet(serie(Date.now()+1000,"Superiores 1",1));await cel.sincroniza();await ipad.sincroniza();
  assert.equal(cel.getWorkoutLog().length,1);assert.deepEqual(J(ipad.getWorkoutLog()),J(cel.getWorkoutLog()));
});
test("zerar o app não apaga nada se a nuvem não confirmar",async()=>{
  const[S,cel]=par();cel.addSet(serie(T(1),"Superiores 1",1));await cel.sincroniza();S.caiu=true;
  assert.equal((await cel.resetAppData()).ok,false);assert.equal(cel.getWorkoutLog().length,1);
});
test("zerar apaga os dados aqui e na conta, mas mantém o login",async()=>{
  const[S,cel,ipad]=par();cel.addSet(serie(T(1),"Superiores 1",1));await cel.sincroniza();await ipad.sincroniza();
  ["trocas","coach_conversa","diet_checks","activeProgram"].forEach(k=>cel.ls.setItem(k,"{}"));
  assert.equal((await cel.resetAppData()).ok,true);
  assert.equal(cel.getWorkoutLog().length,0);assert.equal(S.vivas().length,0);
  ["trocas","coach_conversa","diet_checks","activeProgram"].forEach(k=>assert.equal(cel.ls.getItem(k),null,k));
  assert.equal(cel.getConta().uid,"u1");assert.equal(cel.getDono().uid,"u1");assert.equal(cel.mostraEntrada(),false);
  await ipad.sincroniza();assert.equal(ipad.getWorkoutLog().length,0,"some do outro aparelho");
  cel.addSet(serie(Date.now()+1000,"Superiores 1",1));await cel.sincroniza();assert.equal(S.vivas().length,1,"treino novo volta a subir");
});
test("login: vai ao Google com PKCE, volta e leva o histórico do aparelho",async()=>{
  const S=servidor(),a=abre(S.fetch);assert.equal(a.mostraEntrada(),true);
  a.addSet(serie(T(1),"Superiores 1",1));await a.entrarComGoogle();
  const q=new URL(a.ctx.foi).searchParams;assert.equal(q.get("provider"),"google");assert.equal(q.get("redirect_to"),"https://app/g/");assert.equal(q.get("code_challenge_method"),"s256");
  a.ctx.location.search="?code=abc";const c=await a.concluiLogin();assert.equal(c.nome,"Ana Lima");assert.equal(S.token.auth_code,"abc");
  const dig=require("crypto").createHash("sha256").update(S.token.code_verifier).digest("base64url");assert.equal(dig,q.get("code_challenge"));
  assert.equal(a.mostraEntrada(),false);await a.sincroniza();assert.equal(S.vivas()[0].user_id,"u1");
});
test("login: apagar antigo deste aparelho não apaga o que já está na conta",async()=>{
  const[S,cel]=par();cel.addSet(serie(T(1),"Superiores 1",1));await cel.sincroniza();
  const ipad=abre(S.fetch);ipad.markWorkoutLogDeleted();await ipad.entrarComGoogle();ipad.ctx.location.search="?code=x";await ipad.concluiLogin();await ipad.sincroniza();
  assert.equal(ipad.getWorkoutLog().length,1);assert.equal(S.vivas().length,1);
});
test("login: treinos de uma pessoa não sobem para a conta de outra",async()=>{
  const S=servidor(),a=abre(S.fetch,Object.assign({},CONTA,{expirada:true}));a.addSet(serie(T(1),"Superiores 1",1));
  S.entraComo="u2";await a.entrarComGoogle();a.ctx.location.search="?code=x";
  await assert.rejects(a.concluiLogin(),/a@x\.com/);await a.sincroniza();assert.equal(S.linhas.size,0);
});
test("login cancelado ou recusado explica e não prende",async()=>{
  const S=servidor(),a=abre(S.fetch);a.ctx.location.search="?error=access_denied";await assert.rejects(a.concluiLogin(),/cancelou/);
  await a.entrarComGoogle();S.recusa=400;a.ctx.location.search="?code=x";await assert.rejects(a.concluiLogin(),/não aceitou/);
  a.ficaSemConta();assert.equal(a.mostraEntrada(),false);
});
test("token vencido renova uma vez só; recusa pede nova entrada sem perder treino",async()=>{
  const S=servidor(),a=abre(S.fetch,Object.assign({},CONTA,{expira:1}));
  const[x,y]=await Promise.all([a.tokenDeAcesso(),a.tokenDeAcesso()]);assert.equal(x,"novo");assert.equal(y,"novo");assert.equal(S.pedidos.length,1);
  const b=abre(S.fetch,Object.assign({},CONTA,{expira:1}));b.addSet(serie(T(1),"Superiores 1",1));
  S.recusa=500;assert.equal((await b.sincroniza()).ok,false);assert.equal(!!b.getConta().expirada,false,"servidor instável não derruba a entrada");
  S.recusa=400;assert.equal((await b.sincroniza()).reason,"login");assert.equal(b.getConta().expirada,true);assert.equal(b.getWorkoutLog().length,1);assert.equal(b.mostraEntrada(),false);
});
test("sair só limpa o aparelho depois de tudo subir",async()=>{
  const[S,cel]=par();cel.addSet(serie(T(1),"Superiores 1",1));S.caiu=true;
  assert.equal((await cel.sairDaConta()).ok,false);assert.equal(cel.getWorkoutLog().length,1);
  S.caiu=false;assert.equal((await cel.sairDaConta()).ok,true);assert.equal(cel.getWorkoutLog().length,0);assert.equal(S.vivas().length,1);assert.equal(cel.mostraEntrada(),true);
});
test("app sem nuvem configurada abre direto, sem oferecer login",()=>{
  const a=abre();assert.equal(a.mostraEntrada(),false);a.addSet(serie(T(1),"Superiores 1",1));assert.equal(a.situacaoNuvem().emRisco,true);
});
test("troca vale só no próximo treino da ficha e não mexe no histórico de ninguém",()=>{
  const a=abre(),S="Superiores 1",ids=l=>J(l.map(x=>x.id)),base=ids(a.exerciciosDa(S)),de=base[0],feito=t=>serie(t,S,83,{trocaDe:de});
  assert.equal(a.recusaTroca(S,de,83,[],T(10),"b1",{}),"");assert.equal(a.trocaExercicio(S,de,83,[],T(10)),true);
  const f=a.fichaDoDia(S,[],T(10));assert.deepEqual(ids(f),[83,...base.slice(1)]);assert.equal(f[0].trocaDe,de);
  assert.equal(a.seriesPlanejadas(f[0],"b1"),a.seriesPlanejadas(a.exerciciosDa(S)[0],"b1"),"mantém o número de séries");
  assert.deepEqual(ids(a.fichaDoDia("Inferiores 1",[],T(10))),ids(a.exerciciosDa("Inferiores 1")),"as outras fichas não mudam");
  assert.deepEqual(ids(a.fichaDoDia(S,[],T(18))),base,"vence em 7 dias");
  const log=[feito(T(11))];
  assert.equal(a.fichaDoDia(S,log,T(11,12))[0].id,83);assert.deepEqual(ids(a.fichaDoDia(S,log,T(12))),base,"depois do treino a ficha volta");
  const b=abre();assert.equal(b.fichaDoDia(S,log,T(11,12))[0].id,83,"outro aparelho entende pela série");
  const t=b.agrupaTreinos(log)[0];assert.ok(!b.analisaTreino(t,[t],"b1",false).faltou.some(x=>x.id===de),"o trocado não conta como faltou");
});
test("troca: recusa o que não dá, desfaz, e aceita trocar de novo",()=>{
  const a=abre(),S="Superiores 1",base=J(a.exerciciosDa(S).map(x=>x.id)),de=base[0],n=T(10);
  assert.match(a.recusaTroca(S,999,83,[],n,"b1",{}),/não está mais/);assert.match(a.recusaTroca(S,de,999,[],n,"b1",{}),/não tem/);assert.match(a.recusaTroca(S,de,base[1],[],n,"b1",{}),/já está/);
  assert.match(a.recusaTroca(S,de,83,[serie(n-60e3,S,de)],n,"b1",{}),/já começou/);
  a.trocaExercicio(S,de,83,[],n);a.trocaExercicio(S,83,82,[],n);
  const f=a.fichaDoDia(S,[],n);assert.equal(f[0].id,82);assert.equal(f[0].trocaDe,de,"lembra do original, não do meio");
  a.trocaExercicio(S,82,de,[],n);assert.deepEqual(J(a.fichaDoDia(S,[],n).map(x=>x.id)),base);assert.equal(a.fichaDoDia(S,[],n)[0].trocaDe,undefined);
  const v=a.trocasValidas([{sessao:S,de,para:83},{sessao:S,de:base[1],para:83},{sessao:"X",de,para:84},{sessao:S,de,para:"83"},null],[],n,"b1",{});
  assert.deepEqual(J(v),[{sessao:S,de,para:83,motivo:""}]);
});
test("troca na tela do exercício: todo exercício da ficha original tem opção, em casa e na academia",()=>{
  const a=abre(),casa=["mc1000","halter","sandbag","corporal"];
  Object.keys(a.FICHAS).forEach(S=>a.exerciciosDa(S).forEach(x=>["casa","academia"].forEach(l=>{
    const o=a.alternativas(x,S,l),onde=S+", "+x.n+", "+l;
    assert.ok(o.length||a.alternativas(x,S,l,[]).length,"sem opção: "+onde);
    o.forEach(y=>{assert.equal(a.recusaTroca(S,x.id,y.id,[],T(10),"b1",{}),"",onde+": "+y.n);if(l==="casa")assert.ok(casa.includes(y.eq),onde+": "+y.n);});
  })));
});
test("troca com o nome da ficha escrito por extenso ainda vira botão",()=>{
  const a=abre(),v=s=>J(a.trocasValidas([{sessao:s,de:8,para:9}],[],T(10),"b1",{}).map(t=>t.sessao));
  assert.deepEqual(v("Superiores 2, Dorsais + Bíceps"),["Superiores 2"]);assert.deepEqual(v('"Superiores 2"'),["Superiores 2"]);
  assert.deepEqual(v("Superiores 22"),[]);assert.deepEqual(v("Outra"),[]);assert.deepEqual(v(null),[]);
});
test("mudar a ficha de vez: troca, inclui, tira, desfaz e volta à original",()=>{
  const a=abre(),S="Superiores 1",n=T(10),ids=s=>J(a.exerciciosDa(s).map(x=>x.id)),base=ids(S),muda=(d,p)=>a.mudaFicha(S,d,p,[],n,"b1",{}),razao=(d,p)=>a.recusaMudanca(S,d,p,[],n,"b1",{});
  assert.ok(!a.fichaMudou(S));assert.ok(muda(1,83));assert.deepEqual(ids(S),[83,...base.slice(1)]);assert.ok(a.fichaMudou(S));
  assert.ok(muda(83,82));assert.equal(ids(S)[0],82);assert.ok(muda(82,1));assert.deepEqual(ids(S),base);assert.deepEqual(J(a.lePerfil().mudancas),{},"voltou ao começo: não sobra nada");
  muda(0,121);assert.deepEqual(ids(S),[...base,121]);muda(121,86);assert.deepEqual(ids(S),[...base,86]);muda(86,0);assert.deepEqual(ids(S),base);
  muda(2,0);assert.ok(!ids(S).includes(2));muda(0,2);assert.deepEqual(ids(S),base,"volta para o lugar em que estava");
  muda(1,83);muda(83,0);assert.deepEqual(ids(S),base.slice(1));muda(0,83);assert.deepEqual(ids(S),[...base.slice(1),83]);
  assert.ok(a.voltaFicha(S));assert.deepEqual(ids(S),base);assert.deepEqual(ids("Superiores 2"),J(abre().exerciciosDa("Superiores 2").map(x=>x.id)));
  assert.match(razao(999,1),/não está mais/);assert.match(razao(1,2),/já está/);assert.match(razao(0,9999),/não tem/);[121,86,83].forEach(x=>muda(0,x));assert.match(razao(0,82),/já tem 9/);assert.equal(razao(1,82),"");
  // o app reaberto lê a mesma ficha, e o Coach sabe qual era a original
  const b=abre();b.ls.setItem("perfil",a.ls.getItem("perfil"));b.aplicaPerfil(b.lePerfil());assert.deepEqual(J(b.exerciciosDa(S).map(x=>x.id)),ids(S));assert.ok(b.perfilPessoal()===null);
  assert.match(b.contextoDoCoach({programa:"split",bloco:"b1",log:[],encerrados:{},agora:n}),/já mudada pela pessoa; a original tinha 1 /);
});
test("mudar a ficha de vez: não mexe no que já foi feito, nem no treino de hoje depois de pronto",()=>{
  const a=abre(),S="Superiores 1",n=T(10),ontem=T(8),ids=l=>J(l.map(x=>x.id)),base=ids(a.exerciciosDa(S));
  const velho=base.flatMap(id=>[1,2,3].map(k=>serie(ontem+k*6e4+id*1e3,S,id))),hoje=base.flatMap(id=>[1,2,3].map(k=>serie(n-36e5+k*6e4+id*1e3,S,id))),log=velho.concat(hoje);
  assert.match(a.recusaMudanca(S,1,83,[serie(n-6e4,S,1)],n,"b1",{}),/já começou/);
  a.trocaExercicio(S,1,82,[],n-1e3);assert.match(a.recusaMudanca(S,1,83,[serie(n-6e4,S,82,{trocaDe:1})],n,"b1",{}),/já começou/,"quem está no lugar dele também conta");
  assert.ok(a.mudaFicha(S,1,83,log,n,"b1",{}));
  assert.deepEqual(ids(a.fichaDoDia(S,log,n)),base,"o treino pronto continua pronto");assert.ok(a.progressoSessao(S,"b1",log,n).completo);
  assert.equal(a.fichaDoDia(S,log,n+864e5)[0].id,83,"no próximo, a ficha nova");
  const t=a.agrupaTreinos(log);t.forEach(x=>assert.equal(a.analisaTreino(x,t,"b1",false).faltou.length,0));
  // no meio do treino, o que ainda não começou muda na hora
  const b=abre(),meio=[serie(n-6e4,S,1)];assert.ok(b.mudaFicha(S,2,83,meio,n,"b1",{}));assert.deepEqual(ids(b.fichaDoDia(S,meio,n)),[1,83,...base.slice(2)]);
  // a mudança de vez vence a troca de um treino só
  const c=abre();c.trocaExercicio(S,1,82,[],n);c.mudaFicha(S,1,83,[],n,"b1",{});assert.equal(c.fichaDoDia(S,[],n)[0].id,83);c.mudaFicha(S,83,1,[],n,"b1",{});assert.equal(c.fichaDoDia(S,[],n)[0].id,1);
});
test("Coach: incluir e tirar viram cartão só quando cabem, e a troca lembra se é de vez",()=>{
  const a=abre(),v=l=>J(a.mudancasValidas(l,[],T(10),"b1",{}));
  assert.deepEqual(v([{sessao:"Superiores 1",tipo:"incluir",exercicio:121,motivo:"m"},{sessao:"Superiores 1",tipo:"incluir",exercicio:121},{sessao:"Superiores 1",tipo:"tirar",exercicio:4},{sessao:"Superiores 1",tipo:"tirar",exercicio:121},{sessao:"X",tipo:"tirar",exercicio:1},{sessao:"Superiores 1",tipo:"incluir",exercicio:1},null]),
    [{sessao:"Superiores 1",de:0,para:121,motivo:"m"},{sessao:"Superiores 1",de:4,para:0,motivo:""}]);
  assert.deepEqual(v(undefined),[],"o servidor antigo não manda");
  const t=s=>J(a.trocasValidas([{sessao:"Superiores 1",de:1,para:83,motivo:"",sempre:s}],[],T(10),"b1",{}))[0].sempre;assert.equal(t(true),true);assert.equal(t(false),undefined);
});
const FOTO_R=o=>Object.assign({tipo:"forca",nome:"Estação do prédio",certeza:"alta",itens:["peckdeck","nada"],exercicios:[83,9999,80],novos:[{nome:"Abdução na Máquina",musculo:"Glúteo médio",movimento:"gluteo",passos:["Ajuste o banco.","Abra os joelhos.","Volte devagar."],dica:"Segure 1 segundo.",evitar:"Não solte o peso."},{nome:"X",movimento:"voar",passos:["a"]}],
  propostas:[{sessao:"Superiores 1",de:1,exercicio:83,motivo:"mais estável"},{sessao:"Inferiores",de:0,exercicio:-1,motivo:"m"},{sessao:"Inferiores",de:1,exercicio:80},{sessao:"Superiores 1",de:0,exercicio:7}],resposta:"É uma estação."},o);
test("aparelho por foto: o app confere o que o Claude viu, cadastra e libera os exercícios",()=>{
  const a=abre(null,CONTA),ss=a.PROGRAMS.split.sessions,c=J(a.confereFoto(FOTO_R(),ss));
  assert.equal(c.tipo,"forca");assert.deepEqual(c.itens,["peckdeck"]);assert.deepEqual(c.exercicios,[83,80,86,87],"o que ele viu mais o que o voador faz");assert.equal(c.novos.length,1);
  assert.deepEqual(c.propostas.map(q=>[q.sessao,q.de,q.ex]),[["Superiores 1",1,83],["Inferiores",0,-1]]);
  assert.equal(a.confereFoto({tipo:"forca",exercicios:[],novos:[]},ss).tipo,"nenhum");assert.equal(a.confereFoto(FOTO_R({tipo:"cardio"}),ss).tipo,"cardio");assert.doesNotThrow(()=>a.confereFoto({},ss));
  assert.ok(a.recusaMudanca("Superiores 1",1,83,[],T(10),"b1",{})==="");
  const total=a.EX.length,r=a.cadastraMaquina({nome:"Estação",local:"predio",itens:c.itens,exercicios:c.exercicios,novos:c.novos,foto:"data:image/jpeg;base64,AA"},T(10)),id=r.novos[0];
  assert.ok(id>1e9&&id<2**31);assert.equal(a.EX.length,total+1);assert.deepEqual(J(a.lugaresDe(a.quemTreina())),["casa","predio"]);
  const pode=a.podeFazer(a.quemTreina(),"predio");[83,80,86,87,id].forEach(x=>assert.ok(pode.has(x),x));assert.ok(!pode.has(79)&&!a.podeFazer(a.quemTreina(),"casa").has(83));
  // o que nasceu da foto é um exercício como os outros
  const x=a.EX.find(e=>e.id===id);assert.equal(a.grupoDe(id),"Glúteos");assert.equal(x.f,"Pernas");assert.equal(a.EX_IMGS[id],"data:image/jpeg;base64,AA");a.BLOCOS.forEach(b=>assert.ok(a.parseBloco(x[b])&&a.seriesPlanejadas(x,b)<=3));
  assert.ok(a.mudaFicha("Inferiores",0,id,[],T(10),"b1",{}));assert.ok(a.alternativas(a.EX.find(e=>e.id===22),"Superiores 1","predio",[]).some(e=>e.id===id));
  assert.equal(a.ondeCabe(83,ss)[0].sessao,"Superiores 1");assert.ok(a.getSugestao(x,null,"b1",T(10)));
  const ctx=a.contextoDoCoach({programa:"split",bloco:"b1",log:[],encerrados:{},agora:T(10)});
  assert.match(ctx,/cadastrou no condomínio: Estação, para Supino/);assert.match(ctx,/83 .*no condomínio ou em academia/);assert.match(ctx,/79 Leg Press.*só em academia/);assert.match(ctx,/Abdução na Máquina.*, no condomínio\n/);assert.doesNotMatch(ctx,/undefined|NaN|base64/);
  assert.ok(ctx.length<45000);
  // em outro aparelho não há foto, e nada quebra; a foto nunca vai com o perfil
  const b=abre();b.ls.setItem("perfil",a.ls.getItem("perfil"));b.aplicaPerfil(b.lePerfil());assert.match(b.EX_IMGS[id],/^videos\/aparelhos\/peckdeck-1\.jpg$/);assert.doesNotMatch(a.ls.getItem("perfil"),/base64/);
  // tirar a máquina: o que está na ficha ou no histórico fica
  const m=a.lePerfil().maquinas[0].id;assert.ok(a.tiraMaquina(m,[]));assert.ok(a.EX.some(e=>e.id===id));assert.ok(!a.podeFazer(a.quemTreina(),"predio").has(83));
  a.voltaFicha("Inferiores");const r2=a.cadastraMaquina({nome:"Y",local:"predio",itens:[],exercicios:[],novos:c.novos,foto:null},T(11));a.tiraMaquina(r2.id,[]);assert.ok(!a.EX.some(e=>e.id===r2.novos[0]));
  a.aplicaPerfil(null);assert.equal(a.EX.length,total);
});
test("base de aparelhos: chaves, exercícios e fotos existem, e a busca acha pelo nome que a pessoa usa",()=>{
  const a=abre(),ks=Object.keys(a._BASE);assert.equal(ks.length,a.APARELHOS.reduce((n,g)=>n+Object.keys(g[1]).length,0),"chave repetida");assert.ok(ks.length>=45);
  ks.forEach(k=>{const b=a._BASE[k],d=a._daBase(k);assert.ok(b.n&&b.s&&b.q,k);assert.ok(d.itens.length+d.exercicios.length,k);d.itens.forEach(i=>assert.ok(a.ITENS[i],i));d.exercicios.forEach(id=>assert.ok(a.EX.some(x=>x.id===id),k+id));
    const f=a.figuraDaBase(k);assert.match(f,/^videos\//,k);assert.ok(fs.existsSync(path.join(raiz,f)),k+" sem figura "+f);});
  Object.keys(a.ITENS).forEach(i=>assert.ok(ks.some(k=>a._daBase(k).itens.includes(i)),i+" fora da base"));
  for(let id=139;id<=156;id++)assert.ok(ks.some(k=>a._daBase(k).exercicios.includes(id)),id+" sem aparelho");
  [["abdutora","abdutora"],["Hack","hack"],["leg press horizontal","legpress"],["lat pulldown","puxadaPolia"],["hip thrust","pelvica"],["VOADOR","voador"],["triceps","triceps"],["Tríceps máquina","triceps"],["esteira","esteira"],["gravi","graviton"],["bicicleta de","bicicleta"],["cadeira","extensora"],["flexora","mesaFlexora"]].forEach(([t,k])=>assert.equal(a.procuraNaBase(t)[0],k,t));
  assert.deepEqual(J(a.procuraNaBase("  ")),[]);assert.deepEqual(J(a.procuraNaBase("xyz")),[]);assert.ok(a.procuraNaBase("cadeira").includes("cadeiraFlexora"));
  [["Esteira elétrica","esteira"],["Bicicleta ergométrica horizontal","horizontal"],["Bike de spinning","spinning"],["Elíptico","eliptico"],["Remo ergômetro","remo"],["Air bike","airbike"],["Bicicleta ergométrica","bicicleta"],["Escada","escada"],["Coisa",null]].forEach(([n,k])=>assert.equal(a.cardioPeloNome(n),k,n));
});
test("base de aparelhos: cadastra vários de uma vez, marca o que a tela já oferece e libera os exercícios",()=>{
  const a=abre(null,CONTA),agora=T(10),r=a.cadastraDaBase(["abdutora","legpress","esteira","hack"],"predio",agora),p=a.lePerfil();
  assert.deepEqual(J(r.itens),["legpress"]);assert.deepEqual(J(p.maquinas.map(m=>m.k)),["abdutora","esteira","hack"]);assert.equal(new Set(p.maquinas.map(m=>m.id)).size,3);assert.ok(p.original,"a ficha original continua");
  assert.deepEqual(J(r.ids),[146,79,122,123,144]);const pode=a.podeFazer(a.quemTreina(),"predio");[146,79,144].forEach(id=>assert.ok(pode.has(id),id));assert.ok(!pode.has(122),"cardio tem a lista dele");
  assert.deepEqual(J(a.todoCardio(a.quemTreina(),"predio").slice(0,2).map(x=>x.id)),[122,123]);assert.ok(!a.podeFazer(a.quemTreina(),"casa").has(146));assert.ok(a.podeFazer(a.quemTreina(),"academia").has(146));
  assert.ok(["abdutora","legpress"].every(k=>a.jaTem(k,a.quemTreina(),"predio")));assert.ok(!a.jaTem("abdutora",a.quemTreina(),"casa"));
  assert.deepEqual(J(a.cadastraDaBase(["abdutora"],"predio",agora)),{itens:[],ids:[]});assert.equal(a.lePerfil().maquinas.length,3,"não repete");
  // o que aquele lugar não oferece para marcar vira máquina, e mesmo assim libera
  const o=a.cadastraDaBase(["ombro","estacao"],"predio",agora);assert.deepEqual(J(o.itens),[]);assert.ok(o.ids.includes(88)&&o.ids.includes(83));assert.equal(new Set(a.lePerfil().maquinas.map(m=>m.id)).size,5);
  a.lePerfil().maquinas.forEach(m=>assert.match(a.fotoDaMaquina(m),/^videos\//));
  const c=a.contextoDoCoach({programa:"split",bloco:"b1",log:[],encerrados:{},agora});assert.match(c,/cadastrou no condomínio: Cadeira abdutora, para Cadeira Abdutora/);assert.doesNotMatch(c,/undefined|NaN/);assert.ok(c.length<45000);
  const m=a.lePerfil().maquinas[0].id;assert.ok(a.tiraMaquina(m,[]));assert.ok(!a.podeFazer(a.quemTreina(),"predio").has(146));
  // a ficha sugerida é a da mesma região do corpo
  assert.deepEqual(J(a.ondeCabe(146,a.PROGRAMS.split.sessions).map(o=>a.sessaoInfo(o.sessao).sub)).slice(0,1),J([a.sessaoInfo(a.PROGRAMS.split.sessions.find(s=>a.FICHAS[s].some(id=>a.EX.find(x=>x.id===id).f==="Pernas"))).sub]));
  assert.deepEqual(J(a.cadastraDaBase(["remo","bracos"],"casa",agora).ids),[130,132]);
  const cheio=abre();let n=0,e;while(!(e=cheio.cadastraDaBase(["hack"],"casa",T(10)+n*1e4)).erro&&n<200){n++;const q=cheio.lePerfil();q.maquinas[q.maquinas.length-1].k="x"+n;q.maquinas[q.maquinas.length-1].nome="n".repeat(40);cheio.ls.setItem("perfil",JSON.stringify(q));cheio.aplicaPerfil(q);}
  assert.equal(e.erro,"cheio");assert.ok(n>20,"cabem muitos: "+n);
});
test("foto de cardio vira aparelho cadastrado",()=>{
  const a=abre(null,CONTA),c=J(a.confereFoto({tipo:"cardio",nome:"Bicicleta de spinning",itens:["polia"],exercicios:[1],novos:[],resposta:"não registro cardio"},[]));
  assert.deepEqual([c.tipo,c.exercicios,c.itens],["cardio",[126],[]]);assert.doesNotMatch(c.resposta,/não registro/);
  const r=a.cadastraMaquina({nome:c.nome,local:"predio",itens:[],exercicios:c.exercicios,novos:[],foto:null},T(10));assert.ok(r.id);assert.equal(a.todoCardio(a.quemTreina(),"predio")[0].id,126);
  assert.deepEqual(J(a.confereFoto({tipo:"cardio",nome:"Patins"},[]).exercicios),[]);
});
test("aparelho por foto: o perfil não cresce além do que cabe no login, e a lista cabe no servidor",()=>{
  const a=abre(),novo=J(a.confereFoto(FOTO_R(),["Inferiores"])).novos,N=Array(4).fill(Object.assign({},novo[0],{st:["x".repeat(110),"y".repeat(110),"z".repeat(110)]}));let r,n=0;
  while(!(r=a.cadastraMaquina({nome:"M",local:"predio",itens:[],exercicios:[],novos:N,foto:null},T(10)+n*1e4)).erro&&n<50)n++;
  assert.equal(r.erro,"cheio");assert.ok(n>=1);assert.ok(a.ls.getItem("perfil").length<=4600);
  assert.ok(a.listaParaFoto(Object.keys(a.FICHAS)).length<20000);assert.doesNotMatch(a.listaParaFoto(a.PROGRAMS.split.sessions),/undefined|NaN/);
  Object.keys(a.PADROES).forEach(k=>assert.ok(a.MUSCULOS_DO_PADRAO[k],k));
  assert.deepEqual([...ler("supabase/functions/coach/index.ts").match(/const MOVIMENTOS = \[(.*?)\]/)[1].matchAll(/"(\w+)"/g)].map(m=>m[1]).sort(),Object.keys(a.PADROES).sort());
});
test("o Coach sabe o que há em casa e o que só existe em academia",()=>{
  const c=abre().contextoDoCoach({programa:"split",bloco:"b1",log:[],encerrados:{},agora:T(10)});
  [/em casa, salvo/,/MC-1000/,/halteres de 2,5 a 24 kg/,/banco regulável/,/sandbags de 10 e 20 kg/,/79 Leg Press.*só em academia/,/82 Supino Reto.*só em academia/,/  9 Remada.*em casa ou academia/].forEach(r=>assert.match(c,r));
});
test("conversa do treino: um fio por ficha, sabe de qual treino se fala e não toca na conversa principal",()=>{
  const a=abre(null,CONTA),fio=a.fioDe("Superiores 1"),agora=Date.now();
  a._papo.msgs=[{p:"eu",t:"oi",ts:agora}];
  a.ls.setItem(a.FIOS_KEY,JSON.stringify({"Superiores 1":[{p:"eu",t:"de ontem",ts:agora-20*36e5}],"Inferiores 1":[{p:"eu",t:"de agora",ts:agora-6e4}]}));
  assert.equal(a._papoMsgs(fio).length,0,"treino de ontem não volta");assert.equal(a._papoMsgs(a.fioDe("Inferiores 1"))[0].t,"de agora");
  assert.equal(a.fioDe("Superiores 1"),fio);assert.equal(a.fioDe(),a._papo);assert.equal(a._papoMsgs().length,1);
  a.apagaFio(a.fioDe("Inferiores 1"));assert.deepEqual(JSON.parse(a.ls.getItem(a.FIOS_KEY)),{});assert.equal(a._papoMsgs().length,1);
  a.limpaConversa();assert.equal(a.ls.getItem(a.FIOS_KEY),null);
  const base={programa:"split",bloco:"b1",log:[],encerrados:{},agora:T(10)},c=a.contextoDoCoach(Object.assign({foco:"Superiores 1"},base));
  assert.match(c,/dentro da ficha "Superiores 1"/);a.exerciciosDa("Superiores 1").forEach(x=>assert.ok(c.includes(x.n+": "+x.st[0])));
  assert.doesNotMatch(c,/undefined|NaN/);assert.doesNotMatch(a.contextoDoCoach(base),/dentro da ficha/);assert.ok(c.length<40000);
  // Ficha de outro programa entra na lista mesmo assim
  const outra=a.SESSIONS.map(s=>s.s).find(s=>!a.PROGRAMS.split.sessions.includes(s));assert.ok(a.contextoDoCoach(Object.assign({foco:outra},base)).includes('Ficha "'+outra+'"'));
});
test("crossover: duas polias só com ele; o monocrossover faz todos os outros da MC-1000",()=>{
  const A=abre(),com=itens=>A.podeFazer(RESP({locais:["casa"],itens:{casa:itens},nivel:"treina"}),"casa");
  const mono=com(["mono"]),cross=com(["cross"]),polia=com(["polia"]);
  assert.ok(cross.has(121)&&!mono.has(121)&&!polia.has(121));[mono,cross,polia].forEach(p=>[3,5,7,8,10,15,16,17,18,42,52,76,77].forEach(id=>assert.ok(p.has(id),id)));
  assert.ok(A.podeFazer(RESP({locais:["academia"],nivel:"treina"}),"academia").has(121));
  ["casa","predio"].forEach(l=>["cross","mono"].forEach(i=>assert.ok(A.ITENS_DO_LUGAR[l].includes(i))));
  const nome=id=>A.EX.find(x=>x.id===id).n;assert.equal(nome(3),"Crucifixo no Monocross");assert.equal(nome(121),"Crucifixo no Cross");
});
test("o Coach recebe ficha, catálogo e cargas, sem nome nem e-mail",()=>{
  const a=abre(null,CONTA),log=[serie(T(9),"Superiores 1",1,{carga:42.5})],c=a.contextoDoCoach({programa:"split",bloco:"b1",log,encerrados:{},agora:T(10)});
  a.EX.forEach(x=>assert.ok(c.includes("  "+x.id+" "+x.n)));assert.match(c,/42,5 kg/);assert.doesNotMatch(c,/undefined|NaN|\[object|Ana|a@x\.com/);
  const cheio=[];for(let d=0;d<120;d++)a.exerciciosDa("Superiores 1").forEach((x,i)=>[0,1,2].forEach(k=>cheio.push(serie(T(10)-d*864e5+i*6e5+k*6e4,"Superiores 1",x.id))));
  assert.ok(a.contextoDoCoach({programa:"split",bloco:"b1",log:cheio,encerrados:{},agora:T(10,20)}).length<30000,"cabe no limite do servidor");
  const l=J(a.falasParaEnviar(Array.from({length:40},(_,i)=>({p:i%2?"coach":"eu",t:"m"+i,ts:i}))));assert.equal(l[0].p,"eu");assert.ok(l.length<=16);
  // O pedido de resposta curta vai só na última pergunta, e o total cabe nos 2000 do servidor
  const q=J(a.falasParaEnviar([{p:"eu",t:"antes",ts:1},{p:"coach",t:"ok",ts:2},{p:"eu",t:"x".repeat(3000),ts:3}]));
  assert.equal(q[0].t,"antes");assert.match(q[2].t,/^x+\n\n\[Do app: responda em 1 ou 2 frases/);assert.ok(q[2].t.length<=2000);assert.match(q[2].t,/que não está na ficha.*\]$/);
});
test("voz: envia uma vez só, e avisa quando o microfone não responde",()=>{
  const roda=(acoes,iphone)=>{
    const feito=[];let rec,frase,t=0,fila=[];const saida=[];
    const ctx=vm.createContext({navigator:{onLine:true,userAgent:iphone?"iPhone":"X"},window:{speechSynthesis:{speak:u=>{frase=u;feito.push("frase");},cancel(){}},SpeechSynthesisUtterance:function(){},webkitSpeechRecognition:function(){rec=this;this.start=()=>{feito.push("abre");};this.stop=()=>{feito.push("corta");};this.abort=()=>{feito.push("corta");};}},
      setTimeout:(f,ms)=>{fila.push({f,em:t+ms});return fila[fila.length-1];},clearTimeout:x=>{fila=fila.filter(y=>y!==x);}});
    vm.runInContext(ler("js/voz.js")+"\nthis.A={escutaVoz};",ctx);
    const nova=()=>ctx.A.escutaVoz({aoOuvir:x=>saida.push("ouve:"+x),aoFim:x=>saida.push("fim:"+x),aoErro:x=>saida.push("erro:"+x)});
    const v=nova();
    const passa=ms=>{const ate=t+ms;for(;;){const p=fila.filter(x=>x.em<=ate).sort((a,b)=>a.em-b.em)[0];if(!p)break;fila=fila.filter(x=>x!==p);t=p.em;p.f();}t=ate;};
    const diz=(...p)=>rec.onresult({results:p.map(x=>[{transcript:x}])});
    acoes({rec,v,passa,diz,nova,feito,rec2:()=>rec,falou:()=>frase.onend()});passa(60000);return saida;
  };
  assert.deepEqual(roda(({rec,diz})=>{rec.onstart();rec.onaudiostart();diz("quanto");diz("quanto peso"," uso");rec.onend();}),["ouve:","ouve:quanto","ouve:quanto peso uso","fim:quanto peso uso"]);
  assert.deepEqual(roda(({rec,diz})=>{rec.onstart();diz("oi");}),["ouve:","ouve:oi","fim:oi"],"navegador que não avisa o fim");
  assert.deepEqual(roda(()=>{}),["erro:mudo"],"iPhone instalado que não responde");
  assert.deepEqual(roda(({rec})=>{rec.onerror({error:"not-allowed"});rec.onend();}),["erro:bloqueado"]);
  assert.deepEqual(roda(({rec})=>{rec.onstart();rec.onerror({error:"no-speech"});rec.onend();}),["ouve:","erro:silencio"]);
  assert.deepEqual(roda(({rec,diz,v})=>{rec.onstart();diz("oi");v.cancela();rec.onend();}),["ouve:","ouve:oi"],"cancelar não envia");
  // iPhone: frase antes de cada escuta, envio sem cortar, e a segunda espera a primeira terminar
  assert.deepEqual(roda(({rec,diz,passa,falou,nova,feito,rec2})=>{
    assert.deepEqual(feito,["frase"]);falou();assert.deepEqual(feito,["frase","abre"]);
    rec.onstart();diz("um");passa(2300);assert.deepEqual(feito,["frase","abre"],"enviou sem cortar");
    nova();falou();assert.equal(feito.filter(x=>x==="abre").length,1);
    rec.onend();assert.equal(feito.filter(x=>x==="abre").length,2);
    const r2=rec2();r2.onstart();r2.onresult({results:[[{transcript:"dois"}]]});r2.onend();assert.ok(!feito.includes("corta"));
  },true),["ouve:","ouve:um","fim:um","ouve:","ouve:dois","fim:dois"]);
  assert.deepEqual(roda(({rec,passa,feito})=>{passa(3600);assert.deepEqual(feito,["frase","abre"],"a frase que não avisa o fim não prende");rec.onstart();},true),["ouve:","erro:silencio"]);
});
test("Coach: função que falta não se passa por queda de rede",async()=>{
  const pede=async f=>{const a=abre(f,CONTA);try{await a.perguntaAoCoach([],"c");return"ok";}catch(e){return e.message;}},cai=()=>{const e=new Error("Failed to fetch");e.name="TypeError";throw e;};
  assert.equal(await pede(async(u,o)=>o.method==="POST"?cai():{}),"desligado");
  assert.equal(await pede(async()=>cai()),"falhou");
  assert.equal(await pede(async()=>({ok:false,status:402,json:async()=>({erro:"creditos"})})),"creditos");
});
// A função do servidor, com o Supabase e o Claude de mentira
function funcao(env,claude){
  class APIError extends Error{}
  const E={};["AuthenticationError","PermissionDeniedError","RateLimitError","InternalServerError","APIConnectionError"].forEach(n=>E[n]=class extends APIError{});
  const F={pedidos:[],contas:[]};class Anthropic{constructor(){this.beta={messages:{create:async p=>{F.pedidos.push(p);return claude(E);}}};}}
  Object.assign(Anthropic,E,{APIError});let atende;
  const Deno={env:{get:k=>env[k]},serve:f=>{atende=f;}},src=ler("supabase/functions/coach/index.ts").replace(/^import .*$/m,"");
  new Function("Anthropic","Deno","fetch","console",src)(Anthropic,Deno,async(u,o)=>u.includes("/admin/")?(F.contas.push(JSON.parse(o.body)),{ok:!F.semConta,status:500}):({ok:/Bearer t/.test(o.headers.Authorization),json:async()=>({id:"i",app_metadata:{fichas:F.feitas},email:o.headers.Authorization.slice(7)==="t1"?"Dono@x.com":"outro@x.com",email_confirmed_at:"2026"})}),{log(){},error(){}});
  F.pede=async(token,corpo,metodo)=>{const r=await atende(new Request("https://n/coach",{method:metodo||"POST",headers:{Authorization:"Bearer "+token,Origin:"https://robgarcia82.github.io"},body:metodo?undefined:JSON.stringify(corpo)}));return[r.status,r.status===204?null:await r.json(),r];};
  return F;
}
const AMB={ANTHROPIC_API_KEY:"k",COACH_EMAILS:"dono@x.com",SUPABASE_URL:"https://n"},PERG={contexto:"c",falas:[{p:"eu",t:"oi"}]};
const fala=(o,stop)=>()=>({stop_reason:stop||"end_turn",model:"m",usage:{},content:[{type:"thinking",thinking:""},{type:"text",text:JSON.stringify(o)}]});
test("função do Coach: só o dono usa, e cada falha tem nome",async()=>{
  const ok=funcao(AMB,fala({resposta:"Oi",trocas:[]})),erro=async f=>{const[s,j]=await f;return[s,j.erro];};
  const[s,j,r]=await ok.pede("t1",PERG);assert.equal(s,200);assert.deepEqual(j,{resposta:"Oi",trocas:[],mudancas:[]});assert.equal(r.headers.get("Access-Control-Allow-Origin"),"https://robgarcia82.github.io");
  assert.equal((await ok.pede("t1",null,"OPTIONS"))[0],204);
  assert.deepEqual(await erro(ok.pede("x",PERG)),[401,"login"]);assert.deepEqual(await erro(ok.pede("t2",PERG)),[403,"acesso"]);
  for(const p of[null,{},{contexto:"c",falas:[]},{contexto:"c",falas:[{p:"coach",t:"a"}]},{contexto:"x".repeat(60001),falas:PERG.falas},{contexto:"c",falas:[{p:"eu",t:"x".repeat(2001)}]}])assert.equal((await ok.pede("t1",p))[0],400);
  assert.equal(ok.pedidos.length,1,"recusa antes de gastar");
  assert.deepEqual(await erro(funcao({...AMB,COACH_EMAILS:""},fala({})).pede("t1",PERG)),[503,"desligado"]);
  assert.equal((await funcao(AMB,fala({},"refusal")).pede("t1",PERG))[0],200);
  assert.deepEqual(await erro(funcao(AMB,fala({},"schema_enforcement_failed")).pede("t1",PERG)),[502,"falhou"]);
  assert.deepEqual(await erro(funcao(AMB,E=>{throw new E.AuthenticationError("x");}).pede("t1",PERG)),[503,"chave"]);
  assert.deepEqual(await erro(funcao(AMB,E=>{throw new E.RateLimitError("x");}).pede("t1",PERG)),[429,"ocupado"]);
  assert.deepEqual(await erro(funcao(AMB,E=>{throw new (Object.getPrototypeOf(E.RateLimitError))("Your credit balance is too low");}).pede("t1",PERG)),[402,"creditos"]);
});
test("função da foto: só JPEG, serve a quem entrou, conta à parte e não passa do limite",async()=>{
  const amb={...AMB,SUPABASE_SERVICE_ROLE_KEY:"s"},R={tipo:"forca",nome:"Estação",certeza:"alta",itens:[],exercicios:[7],novos:[],propostas:[],resposta:"Oi"},foto="/9j/"+"A".repeat(400),ok=funcao(amb,fala(R));
  const[s,j]=await ok.pede("t2",{foto,lista:"l"});assert.equal(s,200);assert.deepEqual(j,R);
  assert.equal(ok.contas[0].app_metadata.fotos.n,1);assert.equal(ok.contas[0].app_metadata.fichas,undefined,"não gasta o limite das fichas");
  const c=ok.pedidos[0].messages[0].content;assert.equal(c[0].source.data,foto);assert.equal(c[0].source.media_type,"image/jpeg");
  for(const p of[{foto:"iVBORw0KGgo",lista:"l"},{foto:5,lista:"l"},{foto,lista:""},{foto},{foto:"/9j/"+"A".repeat(1500000),lista:"l"},{foto,lista:"x".repeat(40001)}])assert.equal((await ok.pede("t2",p))[0],400);
  assert.equal((await ok.pede("x",{foto,lista:"l"}))[0],401);assert.equal(ok.pedidos.length,1,"recusa antes de gastar");
  assert.equal((await funcao(amb,fala(R,"refusal")).pede("t2",{foto,lista:"l"}))[0],502);assert.equal((await funcao(AMB,fala(R)).pede("t2",{foto,lista:"l"}))[0],503);
});
// A resposta do Claude de mentira: a semana das regras, escrita no formato dele
const FICHA_P=o=>Object.assign({sexo:"homem",objetivo:"recompor",corpo:"atletico",prioridade:["Peito","Braços"],locais:["casa"],itens:{casa:["halter","banco","polia"]},halterMax:{casa:24},dias:4,semana:[0,1,3,4],minutos:45,nivel:"voltando",dores:[],peso:79,altura:175,gordura:null,meta:null},o);
const FICHA_R=()=>({porque:"Peito e braços vêm primeiro.",treinos:[[["Peito","Tríceps"],[1,2,3,5,6]],[["Costas","Bíceps"],[7,8,9,11,53]],[["Pernas"],[27,21,19,23]],[["Peito","Braços"],[2,3,12,52,15]]].map(([musculos,exercicios])=>({musculos,corpo_inteiro:false,fichas:[{lugar:"casa",exercicios}]}))});
test("função da ficha: serve a quem entrou, conta por dia e não passa do limite",async()=>{
  const amb={...AMB,SUPABASE_SERVICE_ROLE_KEY:"s"},R=FICHA_R(),erro=async f=>{const[s,j]=await f;return[s,j.erro];},ok=funcao(amb,fala(R));
  const[s,j]=await ok.pede("t2",{ficha:"respostas"});assert.equal(s,200,"não precisa estar em COACH_EMAILS");assert.deepEqual(j,{treinos:R.treinos,porque:R.porque});
  assert.equal(ok.contas.length,1);assert.equal(ok.contas[0].app_metadata.fichas.n,1);
  assert.deepEqual(await erro(ok.pede("x",{ficha:"a"})),[401,"login"]);
  for(const ficha of["",5,null,"x".repeat(30001)])assert.equal((await ok.pede("t2",{ficha}))[0],400);
  ok.feitas={dia:new Date().toISOString().slice(0,10),n:10};assert.deepEqual(await erro(ok.pede("t2",{ficha:"a"})),[429,"limite"]);
  ok.feitas={dia:"2020-01-01",n:10};assert.equal((await ok.pede("t2",{ficha:"a"}))[0],200,"no outro dia começa de novo");
  assert.equal(ok.pedidos.length,2);ok.semConta=true;assert.equal((await ok.pede("t2",{ficha:"a"}))[0],502,"sem contar, não gasta");assert.equal(ok.pedidos.length,2);
  assert.deepEqual(await erro(funcao(AMB,fala(R)).pede("t2",{ficha:"a"})),[503,"desligado"]);
  for(const fim of["refusal","max_tokens","schema_enforcement_failed"])assert.equal((await funcao(amb,fala(R,fim)).pede("t2",{ficha:"a"}))[0],502,fim);
});
test("ficha do Claude: o pedido leva todas as respostas e só o que a pessoa pode fazer",()=>{
  const A=abre(),t=A.pedidoDaFicha(FICHA_P({dores:["ombro"],meta:74,gordura:20}));
  for(const x of[/homem/,/perder gordura/,/atlético/i,/Peito e Braços/,/voltando/i,/segunda, terça, quinta e sexta/,/45 minutos/,/Dores: ombro/,/79 kg/,/175 cm/,/20%/,/74 kg/,/halteres até 24 kg/])assert.match(t,x);
  assert.doesNotMatch(t,/undefined|NaN|null|@/);assert.doesNotMatch(t,/^(82|14|79) \|/m,"sem barra, com dor no ombro e sem leg press");assert.match(t,/^7 \| /m);
  // a maior lista possível cabe no limite do servidor
  const tudo={};Object.keys(A.ITENS_DO_LUGAR).forEach(l=>{tudo[l]=A.ITENS_DO_LUGAR[l];});
  const todos=FICHA_P({nivel:"treina",locais:["casa","predio","academia","parque"],itens:tudo}),grande=A.pedidoDaFicha(todos);assert.ok(grande.length<23500);
  // cada exercício é descrito uma vez; nos outros lugares vai o id, e nenhum some
  todos.locais.forEach(k=>{const parte=grande.split('\nExercícios que dá para fazer em "'+k+'"')[1].split("\nExercícios que dá")[0],ids=new Set([...parte.matchAll(/^(\d+) \|/gm)].map(m=>+m[1]).concat(((parte.match(/\(ids\): (.*)/)||[])[1]||"").split(", ").filter(Boolean).map(Number)));A.podeFazer(todos,k).forEach(id=>assert.ok(ids.has(id),k+" "+id));});
  assert.equal((grande.match(/^1 \| /gm)||[]).length,1);
});
test("ficha do Claude: o app confere e recusa o que a pessoa não pode fazer",()=>{
  const A=abre(),p=FICHA_P(),c=f=>{const r=FICHA_R();f&&f(r);return A.confereFicha(p,r);},ids=(r,i)=>r.treinos[i].fichas[0].exercicios;
  assert.deepEqual(J([c().grave,c().leve]),[[],[]]);
  for(const[f,x]of[[r=>r.treinos.pop(),/São 4 treinos/],[r=>ids(r,2).push(79),/não está na lista/],[r=>ids(r,2).push(9999),/id 9999/],[r=>ids(r,0).push(1),/repetido/],[r=>ids(r,0).splice(0,3),/2 exercícios/],
    [r=>{r.treinos[3].musculos=["Peito","Tríceps"];},/Dois treinos/],[r=>{r.treinos[0].fichas=[];},/0 exercícios/],[r=>{r.treinos[0].musculos=[];},/sem músculos/],[r=>ids(r,0).push(7,8,9),/segundos/]])assert.match(c(f).grave.join(),x);
  assert.match(c(r=>{r.treinos[2].musculos=["Pernas","Glúteos"];}).leve.join(),/glúteos/);
  assert.match(c(r=>{ids(r,0).splice(1,2,15,16);ids(r,3).splice(0,2,17,18);}).leve.join(),/peito é prioridade/);
  assert.ok(A.confereFicha(p,null).grave.length&&A.confereFicha(p,{}).grave.length);
});
test("ficha do Claude: erro volta para ele uma vez, e sem resposta não há ficha",async()=>{
  const roda=async lista=>{const pedidos=[],a=abre(async(u,o)=>{pedidos.push(JSON.parse(o.body).ficha);const r=lista.shift();return r.erro?{ok:false,status:r.status||503,json:async()=>r}:{ok:true,status:200,json:async()=>r};},CONTA);
    try{return[await a.montaComClaude(FICHA_P()),pedidos,a];}catch(e){return[e.message,pedidos,a];}};
  const ruim=FICHA_R();ruim.treinos[2].fichas[0].exercicios.push(79);const leve=FICHA_R();leve.treinos[2].musculos=["Pernas","Glúteos"];
  let[x,l,a]=await roda([FICHA_R()]);assert.equal(l.length,1);assert.deepEqual(J(x.plano.casa[0]),[1,2,3,5,6]);
  assert.ok(a.salvaPerfil(x));assert.deepEqual(J(a.PROGRAMS.casa.sessions),["Peito e tríceps","Costas e bíceps","Pernas","Peito e braços"]);assert.equal(a.sessaoInfo("Pernas").area,"Inferiores");assert.equal(a.motivosDoPlano(x).quer,x.porque);
  [x,l]=await roda([ruim,FICHA_R()]);assert.equal(l.length,2);assert.match(l[1],/não está na lista/);assert.ok(x.plano);
  [x,l]=await roda([ruim,ruim]);assert.equal(x,"falhou");assert.equal(l.length,2);
  [x,l]=await roda([leve,{erro:"ocupado"}]);assert.ok(x.plano,"a primeira já servia");
  for(const e of["limite","ocupado","desligado"]){[x,l]=await roda([{erro:e}]);assert.equal(x,e);assert.equal(l.length,1);}
});
test("a tela chega do lado certo",()=>{
  const{sentidoDaTela:s}=abre(),r=(d,...rota)=>({d,rota}),o=["1","2","3"];
  assert.equal(s(null,r(0)),"entra");assert.equal(s(r(0),r(1,"coach")),"dir");assert.equal(s(r(1,"ajustes"),r(2,"coach")),"esq");assert.equal(s(r(1,"ajustes"),r(2,"treino")),"esq");
  assert.equal(s(r(0,"treino"),r(1,"treino","S")),"entra");assert.equal(s(r(1,"treino","S"),r(0,"treino")),"volta");assert.equal(s(r(0),r(1,"ajustes")),"dir");assert.equal(s(r(0),r(1,"dia","2026-12-21")),"entra");
  assert.equal(s(r(1,"coach"),r(1,"coach","treinos")),"aba");assert.equal(s(r(1,"coach","movimentos"),r(2,"coach","movimento","7")),"entra");
  assert.equal(s(r(2,"treino","S","1"),r(2,"treino","S","2"),o),"dir");assert.equal(s(r(2,"treino","S","3"),r(2,"treino","S","2"),o),"esq");assert.equal(s(r(2,"treino","S","3"),r(2,"treino","S","resumo"),o),"entra");
});
test("o cartão da ficha fala de um exercício só",()=>{
  const A=abre(),[a,b,c]=A.exerciciosDa("Superiores 1"),s=(ex,n,carga,reps)=>({id:ex.id+"-"+n,ts:Date.now()-n*864e5,session:"Superiores 1",exerciseId:ex.id,carga,reps:reps||10,pse:8}),d=l=>{const r=A.destaqueDaFicha([a,b,c],l);return r&&[r.ex.id,r.ganho];};
  assert.equal(d([]),null);assert.equal(d([s(a,5,20),s(b,4,10)]),null,"um treino só não tem com o que comparar");
  assert.deepEqual(d([s(a,9,20),s(a,2,22),s(b,9,10),s(b,2,16)]),[b.id,6],"o que mais subiu");
  assert.deepEqual(d([s(a,9,20),s(a,2,16),s(b,9,0,8),s(b,2,0,11)]),[b.id,3],"subir em repetições vale mais que cair em quilos");
  assert.deepEqual(d([s(a,9,20),s(a,2,16),s(b,9,30),s(b,5,30),s(b,2,24)]),[b.id,-6],"ninguém subiu: o que tem mais treinos");
});
test("o treino do dia é sempre do Split, mesmo depois de um treino de outro programa",()=>{
  const A=abre(),log=[{id:"a",ts:T(20),session:"Superiores 1",exerciseId:1,carga:20,reps:10,pse:8},{id:"b",ts:T(21),session:"Foco Peito",exerciseId:1,carga:20,reps:10,pse:8}];
  ["grupos","fullbody","split"].forEach(u=>assert.equal(A.programaDoDia(u),"split"));
  assert.equal(A.recomendacao(A.programaDoDia("grupos"),log,T(22),null).sessao,"Superiores 2","segue o ciclo do Split, a partir do último Split");
  assert.equal(A.metricasHome(log,T(22)).treinos28,2,"o ritmo conta os dois");
});
test("os cinzas dos cards são neutros",()=>{
  const css=fs.readFileSync(path.join(__dirname,"../css/app.css"),"utf8");
  for(const v of ["fundo","card","card-2","linha","texto","texto-2","texto-3"])assert.match(css.match(new RegExp("--"+v+":#(\\w{6})"))[1],/^(\w\w)\1\1$/,v);
});
test("o voltar aparece para quem chegou por um atalho",()=>{
  const{mostraVoltar:v}=abre();
  assert.ok(v("coach","treino/Foco Costas")&&v("coach","treino")&&v("dia","coach/treinos")&&v("dia","coach/movimento/7"));
  assert.ok(!v("coach","")&&!v("coach")&&!v("dia","treino")&&!v("dia",""));
});
test("carga da ficha: média do aumento em kg desde o primeiro registro de cada exercício",()=>{
  const A=abre(),[a,b]=A.exerciciosDa("Superiores 1"),dia=n=>Date.now()-n*864e5,s=(ex,n,carga,reps)=>({id:ex.id+"-"+n+"-"+carga,ts:dia(n),exerciseId:A.trackId(ex),carga,reps:reps||10,pse:8});
  const p=l=>{const r=A.progressaoDaFicha([a,b],l);return[r.comCarga,[...r.pontos].map(x=>x.valor)];};
  assert.deepEqual(p([]),[true,[]]);
  // o maior do dia vale; quem entra depois começa do zero; série antiga fora de ordem não atrapalha
  assert.deepEqual(p([s(a,5,24),s(a,9,20),s(a,9,18),s(b,5,10),s(b,2,11)]),[true,[0,2,2.5]]);
  assert.deepEqual(p([s(a,9,0,8),s(a,5,0,11)]),[false,[0,3]]);
});
test("a mola da rolagem passa do ponto, volta e para",()=>{
  const{passoMola}=abre();let m={o:22,v:0},menor=0;
  for(let i=0;i<90;i++){m=passoMola(m,0,16);menor=Math.min(menor,m.o);}
  assert.ok(menor<-1&&menor>-8,"quique de "+menor);assert.ok(Math.abs(m.o)<.2&&Math.abs(m.v)<4);
  m=passoMola({o:22,v:0},0,5000);assert.ok(Math.abs(m.o)<30,"quadro atrasado não pode estourar");
});
test("a série abre com o último número digitado, salvo ou não",async()=>{
  const A=abre(),ex=A.EX.find(e=>e.id===19),sug={carga:16,rMin:10},ini=()=>{const r=A.valoresIniciais(ex,A.getWorkoutLog(),sug);return[r.carga,r.reps];};
  assert.deepEqual(ini(),[16,10]);
  A.guardaDigitado(ex,{carga:17.5,reps:9});assert.deepEqual(ini(),[17.5,9]);
  A.addSet({id:"d1",ts:Date.now()+5,exerciseId:19,carga:20,reps:8,pse:8});assert.deepEqual(ini(),[20,8]);
  const outro=A.EX.find(e=>e.id===27),r=A.valoresIniciais(outro,A.getWorkoutLog(),{carga:0,rMin:12});
  assert.deepEqual([r.carga,r.reps],[0,12]);
  await A.clearWorkoutHistory();assert.deepEqual(ini(),[16,10]);
});
test("nenhuma chave secreta no frontend",()=>{
  fs.readdirSync(path.join(raiz,"js")).forEach(f=>assert.doesNotMatch(ler("js/"+f),/sb_secret_|sk-ant-|"eyJ[\w-]+\./));
  assert.doesNotMatch(ler("supabase/functions/coach/index.ts"),/sk-ant-|@gmail/);
});
test("todo ícone citado existe",()=>{
  const l=["index.html","manifest.json","sw.js"].flatMap(f=>ler(f).match(/icons\/[\w.-]+/g));
  assert.ok(l.length>=5);l.forEach(f=>assert.ok(fs.existsSync(path.join(raiz,f)),f));
});
test("versão igual em index.html e sw.js, e todo script está no cache offline",()=>{
  const i=ler("index.html"),sw=ler("sw.js"),v=i.match(/APP_VERSION="v(\d+)"/)[1];
  assert.equal(sw.match(/const V = '(\d+)'/)[1],v);
  [...i.matchAll(/\?v=(\d+)/g)].forEach(m=>assert.equal(m[1],v));
  const nos=[...i.matchAll(/js\/(\w+)\.js/g)].map(m=>m[1]),cache=JSON.parse(sw.match(/const JS = (\[.*?\])/)[1].replace(/'/g,'"'));
  assert.deepEqual(cache,nos);
  assert.match(i,/fonts\.googleapis\.com\/css2\?family=Poppins/);["fonts.googleapis.com","fonts.gstatic.com"].forEach(d=>assert.ok(sw.includes(d),d+" fora do uso offline"));
});

test("Evolução: ganho por grupo, brilho dos músculos e exercício feito uma vez só",()=>{
  const A=abre(),D=864e5,t0=Date.UTC(2026,9,1,15);
  const s=(id,dia,carga,reps)=>({id:id+"-"+dia,ts:t0+dia*D,session:"X",exerciseId:id,carga,reps,pse:8});
  // Costas 7: +10 kg; ombro 15: +4 kg; peito 1: um treino só; core 24: sem peso, +5 reps
  const log=[s(7,0,30,8),s(7,7,40,8),s(15,0,5,10),s(15,7,9,10),s(1,7,20,8),s(24,0,0,8),s(24,7,0,13)];
  const movs=A.listaMovimentos(log),g=A.evolucaoPorGrupo(movs,log),de=n=>g.find(x=>x.nome===n);
  assert.equal([...g].map(x=>x.nome).join(),"Todos,Costas,Peito,Ombro,Core");
  assert.equal(de("Todos").ganho,7);assert.equal(de("Costas").ganho,10);assert.equal(de("Peito").ganho,null);
  assert.equal(de("Core").ganho,5);assert.equal(de("Core").comCarga,false);
  assert.equal([...de("Todos").movs].map(m=>m.id).join(),"7,15,1,24");
  const luz=A.calorDosMusculos(movs,id=>({7:["dorsal"],15:["ombroLateral"],1:["peito"],24:["abdomen"]})[id]);
  assert.equal(luz.dorsal,1);assert.ok(Math.abs(luz.ombroLateral-.52)<1e-9);assert.equal(luz.peito,.2);assert.equal(luz.abdomen,.2);
  assert.equal(A.evolucaoPorGrupo([],[])[0].ganho,null);
  assert.equal(A.calorDosMusculos([movs.find(m=>m.id===1)],()=>["peito"]).peito,.5);
  assert.equal([...A.amostra([0,1,2,3,4,5,6,7,8,9,10],3)].join(),"0,5,10");
});

test("Treinos: placar de cada treino, músculos acesos e calendário do mês",()=>{
  const A=abre(),em=(m,d)=>+new Date(2026,m-1,d,18),s=(id,ts,carga,reps,block)=>({id:id+"-"+ts,ts,session:"X",exerciseId:id,carga,reps,pse:8,block});
  const d1=em(11,30),d2=em(12,7),d3=em(12,14),d4=em(12,21);
  const log=[s(7,d1,30,8),s(8,d1+1,30,8),s(7,d2,35,8),s(8,d2+1,30,8),s(1,d2+2,20,8),s(7,d3,20,8,"dl"),s(7,d4,35,7),s(8,d4+1,32,8)];
  const tr=A.agrupaTreinos(log),p=A.placarDosTreinos(tr),de=i=>[...p[tr[i].key].status].join();
  // Do mais novo ao mais antigo. A semana leve não vira régua para o treino seguinte
  assert.equal(de(3),"novo,novo");assert.equal(de(2),"subiu,igual,novo");assert.equal(de(1),"leve");assert.equal(de(0),"desceu,subiu");
  assert.equal(p[tr[2].key].subiu,1);assert.equal(p[tr[2].key].comparados,2);assert.equal(p[tr[1].key].comparados,0);
  tr.forEach(t=>assert.equal([...p[t.key].status].join(),[...A.analisaTreino(t,tr,"b1").movimentos.map(m=>m.status)].join(),"igual à tela do dia"));
  const luz=A.luzDoTreino(tr[2],id=>({7:["dorsal"],8:["dorsal"],1:["peito"]})[id]);
  assert.equal(luz.dorsal,1);assert.ok(Math.abs(luz.peito-.7)<1e-9);
  const m=A.calendarioDoMes(A.mesDe(d4),tr,em(12,24));
  assert.equal(m.mes,11);assert.equal(m.vazios,1);assert.equal(m.dias.length,31);assert.equal(m.treinos.length,3);
  assert.equal(m.dias[6].treinos.length,1);assert.ok(m.dias[23].hoje&&m.dias[24].futuro&&!m.dias[22].futuro);
  assert.equal(A.calendarioDoMes(A.mesDe(em(12,1))+1,tr,d4).ano,2027);
});

test("marca nova: compara as séries de hoje com os treinos anteriores",()=>{
  const{marcaBatida}=abre(),s=(id,d,carga,reps=10)=>({id,exerciseId:1,session:"Superiores 1",ts:+new Date(2026,11,d,10),carga,reps,setNumber:1});
  const antes=[s("a",1,20),s("b",8,22)],puro=x=>JSON.parse(JSON.stringify(x));
  // A primeira série de hoje já bateu: continua valendo no fim, mesmo que a última tenha sido mais leve
  const hoje=[s("c",15,24),s("d",15,22)];
  assert.deepEqual(puro(marcaBatida(1,hoje,antes.concat(hoje[0]))),{de:22,para:24,comCarga:true});
  assert.equal(marcaBatida(1,[s("e",15,22)],antes),null,"repetir a carga não é marca");
  assert.equal(marcaBatida(1,hoje,[]),null,"a primeira vez não tem com o que comparar");
  const corpo=[s("f",1,0,10)];
  assert.deepEqual(puro(marcaBatida(1,[s("g",8,0,12)],corpo)),{de:10,para:12,comCarga:false});
});

// ── Onboarding e ficha própria ────────────────────────────────────
const RESP=(o)=>Object.assign({objetivo:"massa",prioridade:[],locais:["casa"],itens:{casa:[]},halterMax:{},dias:3,minutos:45,nivel:"voltando",dores:[],peso:null,gordura:null,meta:null},o);
test("objetivo: muda repetições e esforço da ficha, e a ficha original volta intacta",()=>{
  const A=abre(),{EX,BLOCOS,COACH,parseBloco,aplicaPerfil,montaPlano,OBJETIVOS,DOSES,CORPOS}=A,foto=tudo=>JSON.stringify([EX.filter(x=>tudo||x.eq!=="cardio").map(x=>BLOCOS.map(b=>x[b])),COACH.blocos,COACH.descanso]),antes=foto(),fabrica=foto(true);// os minutos de cardio seguem o tempo da pessoa
  const usa=o=>{const p=RESP(Object.assign({locais:["academia"],itens:{}},o));p.plano=montaPlano(p);aplicaPerfil(p);return p;},puxada=()=>parseBloco(EX.find(x=>x.id===7).b1);
  Object.keys(DOSES).forEach(k=>assert.ok(CORPOS[k]||OBJETIVOS[k]&&!OBJETIVOS[k].antigo,k));
  assert.equal(Object.values(OBJETIVOS).filter(o=>!o.antigo).length,4);
  usa({objetivo:"forca"});assert.equal(puxada().rMax,8);
  usa({objetivo:"forca",nivel:"comecando"});assert.equal(puxada().rMin,10);
  for(const objetivo of Object.keys(DOSES)){usa(CORPOS[objetivo]?{objetivo:"recompor",corpo:objetivo}:{objetivo});
    EX.forEach(x=>BLOCOS.forEach(b=>{const p=parseBloco(x[b]);if(!p||p.min)return;assert.ok(p.seriesMax<=3&&p.rMin>=4&&p.rMax<=25&&p.rMin<=p.rMax&&p.pMin<=p.pMax,objetivo+" "+x.n+" "+x[b]);}));
    EX.filter(x=>x.id===19||x.id===76).forEach(x=>assert.match(x.b1,/\/(perna|braço)/));}
  usa({objetivo:"resistencia"});assert.equal(puxada().rMin,12);assert.equal(parseBloco(EX.find(x=>x.id===7).b2).rMax,20);
  usa({objetivo:"voltar"});assert.equal(puxada().pMax,7);
  usa({objetivo:"recompor",corpo:"musculoso"});assert.equal(puxada().pMin,8);assert.equal(puxada().rMax,12);
  usa({objetivo:"recompor",corpo:"musculoso",nivel:"comecando"});assert.equal(puxada().pMin,7);
  usa({objetivo:"recompor",corpo:"definido"});assert.equal(puxada().rMax,12);
  usa({objetivo:"forca",corpo:"musculoso"});assert.equal(puxada().rMax,8,"o corpo só vale para quem quer músculo e menos gordura");
  usa({objetivo:"recompor",corpo:"atletico"});assert.equal(foto(),antes);
  ["recompor","massa","definir"].forEach(objetivo=>{usa({objetivo});assert.equal(foto(),antes,objetivo);});
  usa({objetivo:"forca"});aplicaPerfil(null);assert.equal(foto(true),fabrica);
});
test("mais disposição: ficha sem exercício técnico nem difícil, em qualquer nível",()=>{
  const A=abre(),{TECNICOS}=A;
  for(const nivel of["comecando","voltando","treina"])for(const local of["casa","academia"])for(let dias=2;dias<=6;dias++){
    const p=RESP({objetivo:"voltar",nivel,dias,locais:[local],itens:{casa:["halter","banco","elastico"]},halterMax:{casa:20}}),l=A.montaPlano(p)[local];
    assert.equal(l.length,dias);l.forEach(f=>{assert.ok(f.length>=3,f.join());f.forEach(id=>assert.ok(![100,99,4,26].includes(id)&&!TECNICOS.includes(id),nivel+" "+local+" "+id));});}
});
test("meta de peso: prazo, percentual de chegada e limites",()=>{
  const{metaDePeso,limitesDaMeta,pesoParaCarga}=abre(),m=metaDePeso({peso:80,meta:72,gordura:25});
  assert.equal(m.falta,8);assert.ok(m.perde);assert.equal(m.gordura,17);assert.equal(m.tempo,"2 a 5 meses");
  assert.equal(metaDePeso({peso:80,meta:84,gordura:15}).gordura,null);// quem ganha peso não ganha só músculo
  [null,{},{peso:80},{peso:80,meta:null},{peso:80,meta:80}].forEach(p=>assert.equal(metaDePeso(p),null));
  for(const sexo of["homem","mulher","neutro"])for(let peso=35;peso<=160;peso++)for(let g=6;g<=48;g++){const[a,b]=limitesDaMeta({peso,gordura:g,sexo});assert.ok(a<=peso&&b>=peso&&a>=peso*.5,[sexo,peso,g,a,b].join());}
  assert.equal(pesoParaCarga({peso:80,gordura:null}),80);const c=sexo=>pesoParaCarga({peso:80,gordura:30,sexo});assert.ok(c("homem")<c("neutro")&&c("neutro")<c("mulher"));assert.ok(pesoParaCarga({peso:80,gordura:35})<80);
});
test("ficha montada: só o que a pessoa tem, sem o que dói, sem repetir, até 3 séries",()=>{
  const A=abre(),{EX,PRECISA,EVITA,ITENS_DO_LUGAR,montaPlano,seriesPlanejadas,BLOCOS}=A,porId={};EX.forEach(x=>{porId[x.id]=x;});
  Object.values(A.PADROES).forEach(p=>p.ids.forEach(id=>assert.ok(porId[id],"padrão pede "+id)));
  Object.keys(PRECISA).forEach(id=>{assert.ok(porId[id],id);PRECISA[id].forEach(i=>assert.ok(A.ITENS[i]||i==="cabo"||i==="academia",i));});
  EX.forEach(x=>{if(!["corporal","cardio"].includes(x.eq))assert.ok((PRECISA[x.id]||[]).length||x.id===3||x.trackAs,x.n+" não diz do que precisa");});
  for(const local of["casa","predio","parque"])for(let b=0;b<1<<ITENS_DO_LUGAR[local].length;b+=local==="predio"?37:local==="casa"?5:1)
    for(const[dias,nivel,dores,foco,minutos]of[[2,"comecando",["ombro","lombar","joelho"],[],20],[3,"voltando",[],["Glúteos","Costas"],45],[4,"treina",["joelho"],["Braços"],60],[5,"voltando",["ombro"],["Abdômen","Peito"],30],[6,"comecando",["lombar"],["Pernas"],90]]){
      const itens=ITENS_DO_LUGAR[local].filter((_,i)=>b>>i&1),p=RESP({locais:[local],itens:{[local]:itens},dias,nivel,dores,prioridade:foco,minutos}),onde=JSON.stringify([itens,dias,nivel]);
      const l=montaPlano(p)[local],fora=new Set(dores.flatMap(d=>EVITA[d]));assert.equal(l.length,dias);
      l.forEach(ids=>{
        assert.ok(ids.length>=3&&ids.length<=9,onde+ids);assert.equal(new Set(ids).size,ids.length,onde);
        ids.forEach(id=>{assert.ok((PRECISA[id]||[]).every(i=>itens.includes(i)||i==="cabo"&&["polia","cross","mono"].some(c=>itens.includes(c))),porId[id].n+" sem equipamento "+onde);assert.ok(!fora.has(id),porId[id].n+" força a dor");BLOCOS.forEach(k=>assert.ok(seriesPlanejadas(porId[id],k)<=3));});
      });
    }
});
test("ficha montada: a prioridade ganha séries e o começo do treino",()=>{
  const A=abre();
  for(const g of A.GRUPOS_FOCO)for(const dias of[3,4,5]){
    const conta=f=>{const p=RESP({locais:["academia"],dias,minutos:60,prioridade:f});p.plano=A.montaPlano(p);return A.seriesDaSemana(p)[g];};
    assert.ok(conta([g])>conta([]),g+" em "+dias+" dias: "+conta([g])+" contra "+conta([]));assert.ok(conta([g])>=6,g+" "+dias+": "+conta([g]));
  }
});
test("trocar só o lugar: sabe se mudou, guarda o que há nos outros lugares e não muda a chave do histórico",()=>{
  const{mesmoLugar,guardaOutros,nomeNoLugar}=abre(),p=o=>Object.assign({locais:["predio"],itens:{predio:["halter","polia"]},halterMax:{predio:20}},o);
  assert.ok(mesmoLugar(p(),p({itens:{predio:["polia","halter"]}})),"a ordem não conta");
  assert.ok(!mesmoLugar(p(),p({locais:["academia"],itens:{},halterMax:{}})));assert.ok(!mesmoLugar(p(),p({itens:{predio:["halter"]}})));assert.ok(!mesmoLugar(p(),p({halterMax:{predio:30}})));
  // Da academia para o condomínio, com aparelhos de casa já cadastrados
  const antes={locais:["academia"],itens:{casa:["elastico"]}},x=guardaOutros(p(),antes);
  assert.deepEqual(J(x.itens),{predio:["halter","polia"],casa:["elastico"]});
  assert.deepEqual(J(guardaOutros(p({locais:["academia"],itens:{}}),p()).itens),{},"o lugar que saiu da ficha sai de vez");
  assert.equal(nomeNoLugar("Pernas A","predio",{locais:["casa","predio"]}),"Pernas A (Prédio)","é o nome que está no histórico");
});
test("perfil: a ficha entra no app, e quem já usava não muda em nada",()=>{
  const A=abre(),foto=()=>JSON.stringify([A.PROGRAMS,A.SESSIONS,A.ctx.A.exerciciosDa("Superiores 1").map(x=>x.id)]),antes=foto();
  A.addSet(serie(T(1),"Superiores 1",1));A.reconheceQuemJaUsa();
  assert.equal(A.lePerfil().original,true);assert.equal(foto(),antes);assert.equal(A.perfilPessoal(),null);assert.equal(A.limiteDe("halter"),24);
  // Conta aberta por uma versão antiga, com o aparelho ainda vazio
  const c=abre(servidor().fetch,CONTA);c.reconheceQuemJaUsa();assert.equal(c.lePerfil().original,true);
  const nova=abre(servidor().fetch,Object.assign({comPerfil:true},CONTA));assert.equal(nova.reconheceQuemJaUsa(),null,"conta nova responde às perguntas");
  // Pessoa nova, dois lugares: o treino feito no prédio faz o ciclo andar em casa
  const N=abre(),p=RESP({locais:["casa","predio"],itens:{casa:["halter","elastico"],predio:["halter","banco","polia"]},halterMax:{casa:8,predio:20},peso:60});p.plano=A.montaPlano(p);
  assert.ok(N.salvaPerfil(p));assert.deepEqual(J(Object.keys(N.PROGRAMS)),["casa","predio"]);
  const[a]=N.PROGRAMS.predio.sessions,[ca,cb]=N.PROGRAMS.casa.sessions;assert.notEqual(a,ca);
  assert.equal(N.recomendacao("casa",[],T(20),null).sessao,ca);
  const log=N.exerciciosDa(a).map((x,i)=>serie(T(20)+i*60000,a,x.id));
  assert.equal(N.recomendacao("casa",log,T(22),null).sessao,cb);
  N.ls.setItem("activeProgram","casa");assert.equal(N.limiteDe("halter"),8);N.ls.setItem("activeProgram","predio");assert.equal(N.limiteDe("halter"),20);
  N.exerciciosDa(ca).forEach(x=>{if(x.eq!=="halter")return;N.ls.setItem("activeProgram","casa");const k=N.cargaDePartida(x);assert.ok(k>0&&k<=8,x.n+" "+k);});
  N.exerciciosDa(ca).forEach(x=>N.alternativas(x,ca).forEach(o=>assert.ok(N.podeFazer(p,"casa").has(o.id)&&o.id!==x.id)));
  N.aplicaPerfil(null);assert.equal(JSON.stringify([N.PROGRAMS,N.SESSIONS]),JSON.stringify([A.PROGRAMS,A.SESSIONS]),"volta às fichas de fábrica");
});
test("perfil: vai para a conta e chega em outro aparelho",async()=>{
  const S=servidor(),a=abre(S.fetch,Object.assign({comPerfil:true},CONTA)),p=RESP();p.plano=a.montaPlano(p);
  S.caiu=true;a.salvaPerfil(p);await a.enviaPerfil();assert.equal(a.lePerfil().pendente,true,"sem internet, espera");
  S.caiu=false;await a.sincroniza();assert.equal(a.lePerfil().pendente,undefined);assert.equal(S.meta.u1.perfil.dias,3);
  const b=abre(S.fetch);await b.entrarComGoogle();b.ctx.location.search="?code=x";await b.concluiLogin();
  assert.deepEqual(J(b.lePerfil().plano),J(p.plano));assert.ok(b.perfilPessoal());
  await b.sairDaConta();assert.equal(b.lePerfil(),null);assert.equal(b.perfilPessoal(),null);assert.ok(b.PROGRAMS.split);
  // Uma ficha que esta versão não entende não derruba o app
  S.meta.u1.perfil={plano:{lua:[]},locais:["lua"],dias:9};const c=abre(S.fetch);await c.entrarComGoogle();c.ctx.location.search="?code=x";await c.concluiLogin();assert.equal(c.lePerfil(),null);
});
test("elástico: sem carga em kg, e no topo pede um mais forte",()=>{
  const A=abre(),x=A.EX.find(e=>e.id===103);
  assert.match(A.getSugestao(x,null,"b1",T(22)).motivo,/elástico/);
  const g=A.getSugestao(x,{ts:T(20),carga:0,reps:15,pse:6},"b1",T(22));assert.equal(g.carga,0);assert.match(g.motivo,/mais forte/);
});
test("elástico no 3D: sempre mais esticado no fim da força",()=>{
  const ctx=vm.createContext({console});vm.runInContext(["data","regras","boneco","movimentos"].map(f=>ler("js/"+f+".js")).join("\n").replace("limiteDe(","((q)=>CARGA_LIMITE[q])(")+"\nthis.A={EX,Motor3D,MOVIMENTOS}",ctx);
  const{EX,Motor3D,MOVIMENTOS}=ctx.A;
  EX.filter(x=>x.eq==="elastico").forEach(x=>{const c=k=>Motor3D.monta(MOVIMENTOS[x.id],k).barras.filter(b=>b.lima).reduce((a,b)=>a+Math.hypot(...Motor3D.V.d(b[0],b[1])),0);assert.ok(c(1)>c(0)*1.05,x.n+" "+c(0).toFixed(2)+" → "+c(1).toFixed(2));});
});

test("onboarding: todo aparelho, nível e lugar tem a sua foto, leve",()=>{
  const{ITENS,LOCAIS,CORPOS}=abre(),raiz=path.join(__dirname,"..","videos");
  const fotos=Object.keys(ITENS).concat("nivel1","nivel2","nivel3").map(n=>"aparelhos/"+n).concat(Object.keys(LOCAIS).map(n=>"lugares/"+n),Object.keys(CORPOS).flatMap(n=>["corpos/homem-"+n,"corpos/mulher-"+n]));
  fotos.forEach(n=>{const f=path.join(raiz,n+"-1.jpg");assert.ok(fs.existsSync(f),n);assert.ok(fs.statSync(f).size<90000,n+" pesada");});
});
test("vídeos: cada um da lista está no projeto, é leve e tem o primeiro quadro",()=>{
  const c=vm.createContext({console,localStorage:{getItem:()=>null}});vm.runInContext("const leJSON=()=>null,lePerfil=()=>null;"+["data","video"].map(f=>ler("js/"+f+".js")).join("\n")+"\nthis.A={VIDEOS,EX}",c);
  const raiz=path.join(__dirname,"..","videos");
  for(const q of["homem","mulher"]){assert.ok(fs.existsSync(path.join(raiz,"pessoas",q+"-1.jpg")),"foto do onboarding: "+q);assert.ok(fs.statSync(path.join(raiz,"pessoas",q+"-1.mp4")).size<400000,"braços cruzados: "+q);
    for(const[id,v]of Object.entries(c.A.VIDEOS[q])){assert.ok(c.A.EX.some(x=>x.id===Number(id)),"exercício "+id);
      const f=path.join(raiz,q,id+"-"+v);assert.ok(fs.existsSync(f+".jpg"),f+".jpg");assert.ok(fs.statSync(f+".mp4").size<600000,f+".mp4 pesado demais");}}
});

test("dias da semana: o que a pessoa marcou decide treino ou descanso; sem marca, vale o ciclo",()=>{
  const N=abre(),{SEMANA_PADRAO,treinosDe,diasMarcados,diasColados,montaPlano,aplicaPerfil,recomendacao,PROGRAMS}=N;
  for(const d of[2,3,4,5,6]){assert.equal(SEMANA_PADRAO[d].length,treinosDe(d).length);assert.equal(diasColados({dias:d,semana:SEMANA_PADRAO[d]}),false,d+" dias");}
  for(const semana of[undefined,[0,2],[0,0,2],[0,2,7],"0,2,4"])assert.equal(diasMarcados({dias:3,semana}),null);
  assert.deepEqual([...diasMarcados({dias:3,semana:[5,0,3]})],[0,3,5]);
  assert.equal(diasColados({dias:2,semana:[0,6]}),true,"domingo encosta na segunda");assert.equal(diasColados({dias:4,semana:[0,1,2,3]}),false);
  const usa=semana=>{const p={sexo:"homem",objetivo:"forca",prioridade:[],locais:["academia"],itens:{},halterMax:{},dias:3,semana,minutos:45,nivel:"voltando",dores:[]};p.plano=montaPlano(p);aplicaPerfil(p);return PROGRAMS.academia.sessions;};
  // 21/12/2026 é segunda. Treinou na segunda; os dias são segunda, quinta e sábado
  let s=usa([0,3,5]);const log=[serie(T(21),s[0],1)],r=d=>recomendacao("academia",log,T(d),null);
  assert.equal(r(21).status,"feito");for(const[d,st]of[[22,"descanso"],[23,"descanso"],[24,"treino"],[25,"descanso"],[26,"treino"],[27,"descanso"]]){assert.equal(r(d).status,st,"dia "+d);assert.equal(r(d).sessao,s[1]);}
  s=usa(undefined);assert.equal(r(22).status,"descanso");assert.equal(r(23).status,"treino","perfil antigo segue pelo ciclo");
});

test("coach: quem tem perfil é descrito pelo seu perfil, não pela ficha original",()=>{
  const{montaPlano,aplicaPerfil,contextoDoCoach}=abre(),p={sexo:"mulher",objetivo:"forca",prioridade:["Glúteos"],locais:["casa"],itens:{casa:["halter","elastico"]},halterMax:{casa:12},dias:3,semana:[1,3,5],minutos:30,nivel:"comecando",dores:["joelho"]};
  p.plano=montaPlano(p);aplicaPerfil(p);const c=contextoDoCoach({programa:"casa",bloco:"b1",log:[],encerrados:{},agora:T(22)});
  assert.doesNotMatch(c,/prioridade para os dorsais|MC-1000/);for(const x of[/Prioridade: Glúteos/,/terça, quinta e sábado/,/halteres até 12 kg/,/Evita forçar: Joelho/,/no máximo 3 séries/,/em nenhum dos lugares/])assert.match(c,x);
  assert.ok(c.length<30000);
  aplicaPerfil(null);assert.match(contextoDoCoach({programa:"split",bloco:"b1",log:[],encerrados:{},agora:T(22)}),/dorsais[\s\S]*MC-1000/);
});

test("nomes dos treinos: dizem os músculos, sem letra, e não se repetem no mesmo lugar",()=>{
  const{montaPlano,aplicaPerfil,treinosDe,tituloDoTreino,faixaDeTempo,descansoDe,sessaoInfo,PROGRAMS,GRUPOS_FOCO}=abre();
  for(const dias of[2,3,4,5,6])for(const locais of[["academia"],["casa"]])for(const itens of[["halter","banco","polia"],["halter"],[]])for(const foco of[[],...GRUPOS_FOCO.map(g=>[g])])for(const minutos of[30,45,60]){
    const p={sexo:"homem",objetivo:"forca",prioridade:foco,locais,itens:{casa:itens},halterMax:{casa:20},dias,minutos,nivel:"voltando",dores:[]};p.plano=montaPlano(p);
    const onde=[dias,locais,itens,foco,minutos].join(" "),l=treinosDe(dias).map((m,i)=>tituloDoTreino(m,p.plano[locais[0]][i]));
    l.forEach(x=>assert.doesNotMatch(x,/ [ABC]$|undefined|Parte de/,onde+": "+x));
    if(itens.length>1&&minutos>30)assert.equal(new Set(l).size,l.length,onde+": "+l.join(" | "));
    p.plano[locais[0]].forEach(ids=>{const[a,b]=faixaDeTempo(ids,descansoDe(p));assert.ok(a>=5&&b===a+10&&b<=minutos+15,onde+" "+a+"-"+b);});
    aplicaPerfil(p);PROGRAMS[locais[0]].sessions.forEach((s,i)=>assert.equal(sessaoInfo(s).sub,l[i]));
  }
});

test("carga inicial: toda foto da lista existe, e toda foto numerada do app está na lista",()=>{
  const l=abre().fotosDaCarga().map(u=>u+".jpg"),pasta=d=>fs.readdirSync(path.join(raiz,d),{withFileTypes:true}).flatMap(x=>x.isDirectory()?pasta(d+"/"+x.name):[d+"/"+x.name]);
  assert.equal(new Set(l).size,l.length);
  l.forEach(u=>assert.ok(fs.existsSync(path.join(raiz,u)),u));
  pasta("videos").filter(u=>/-\d+\.jpg$/.test(u)).forEach(u=>assert.ok(l.includes(u),"fora da carga: "+u));
  assert.match(ler("sw.js"),/CACHE_IMAGENS = 'guia-treino-imagens'/);
});

test("IMC: faixas da OMS, músculo não vira aviso e a meta não passa do mínimo saudável",()=>{
  const{imcDe,limitesDaMeta}=abre(),i=(peso,altura,o)=>imcDe(Object.assign({peso,altura,sexo:"homem"},o));
  assert.equal(imcDe({peso:78}),null);assert.equal(imcDe({altura:175}),null);
  assert.equal(i(50,175).faixa,"baixo");assert.equal(i(70,175).faixa,"bom");assert.equal(i(78,175).valor,25.5);assert.equal(i(78,175).faixa,"alto");assert.equal(i(100,175).faixa,"muitoAlto");
  assert.equal(i(85,175,{gordura:14}).nivel,"bom");assert.equal(i(85,175,{gordura:28}).nivel,"alto");assert.equal(i(70,175,{gordura:32}).nivel,"alto");
  for(let a=140;a<=210;a++){const{min,max}=i(70,a);assert.equal(i(min,a).faixa,"bom",a);assert.equal(i(max,a).faixa,"bom",a);}
  assert.equal(i(80,175,{meta:72}).meta,23.5);
  assert.ok(limitesDaMeta({peso:62,altura:180})[0]>=18.5*1.8**2);assert.equal(limitesDaMeta({peso:50,altura:180})[0],50);
});

test("agenda: o dia que vem mostra o treino certo, com dias marcados ou pelo ciclo",()=>{
  const {A,agora}={A:abre(),agora:+new Date(2026,11,24,10)},chave=d=>"2026-12-"+d;// quinta
  const p={sexo:"homem",objetivo:"voltar",prioridade:[],locais:["academia"],itens:{},halterMax:{},dias:3,semana:[1,5,6],minutos:45,nivel:"treina",dores:[]};
  p.plano=A.montaPlano(p);A.aplicaPerfil(p);
  const ses=A.PROGRAMS.academia.sessions,v=(d,log)=>A.previsaoDoDia("academia",log||[],agora,chave(d),null);
  assert.equal(v(25).descanso,true);assert.equal(v(25).proximo,ses[0]);assert.equal(v(25).quando,chave(26));
  assert.equal(v(26).sessao,ses[0]);assert.equal(v(27).sessao,ses[1]);assert.equal(v(29).sessao,ses[2]);
  const feito=[{session:ses[0],ts:+new Date(2026,11,22,9),exerciseId:1,reps:10}];
  assert.equal(v(26,feito).sessao,ses[1]);assert.equal(v(27,feito).sessao,ses[2]);
  const B=abre(),hoje=[{session:"Superiores 2",ts:agora-1000,exerciseId:1,reps:10}],w=d=>B.previsaoDoDia("split",hoje,agora,chave(d),null);
  assert.equal(w(25).descanso,true);assert.equal(w(25).proximo,"Inferiores");assert.equal(w(26).sessao,"Inferiores");assert.equal(w(27).sessao,"Superiores 3");assert.equal(w(28).descanso,true);
  const ontem=[{session:"Superiores 1",ts:agora-864e5,exerciseId:1,reps:10}],z=d=>B.previsaoDoDia("split",ontem,agora,chave(d),null).sessao;
  assert.equal(z(24),"Superiores 2");assert.equal(z(25),undefined);assert.equal(z(26),"Inferiores");
});
test("por que ficou assim: cada texto segue a resposta que o gerou",()=>{
  const A=abre(),faz=x=>{const p=Object.assign({sexo:"homem",objetivo:"recompor",corpo:"definido",prioridade:[],locais:["academia"],itens:{},halterMax:{},dias:4,minutos:45,nivel:"treina",dores:[]},x);p.plano=A.montaPlano(p);return A.motivosDoPlano(p);};
  assert.match(faz({corpo:"musculoso",peso:80,meta:74}).certo,/corte pouco/);assert.match(faz({corpo:"definido",peso:70,meta:75}).certo,/coma um pouco mais/);
  assert.doesNotMatch(faz({corpo:"magro"}).certo,/pesado/);assert.match(faz({corpo:"magro"}).quer,/magro/);
  assert.match(faz({nivel:"comecando",prioridade:["Ombro"],locais:["casa"],itens:{casa:[]}}).prioridade.series[0].texto,/^Sem exercício/);
  assert.match(faz({minutos:30}).blocos[1].texto,/30 minutos/);
});

test("agenda: treinar num dia livre puxa o próximo treino marcado e libera o dia dele",()=>{
  const A=abre(),em=(d,h)=>+new Date(2026,11,d,h||9),chave=d=>"2026-12-"+d;
  const p={sexo:"homem",objetivo:"voltar",prioridade:[],locais:["academia","casa"],itens:{casa:["halter"]},halterMax:{},dias:4,semana:[0,2,5,6],minutos:45,nivel:"treina",dores:[]};
  p.plano=A.montaPlano(p);A.aplicaPerfil(p);
  const ses=A.PROGRAMS.academia.sessions,fez=(s,d)=>({session:s,ts:em(d),exerciseId:1,reps:10});
  const pontos=(log,agora,prog)=>A.diasComTreino(prog||"academia",log,agora,A.tresSemanas(agora,log,agora),null).filter(k=>k<=chave(27)).map(k=>+k.slice(-2));
  assert.deepEqual([...pontos([],em(24))],[26,27]);
  assert.equal(A.recomendacao("academia",[],em(24),null).status,"descanso");assert.equal(A.recomendacao("academia",[],em(26),null).status,"treino");
  // primeira semana de uso: fez na sexta o de sábado
  const sexta=[fez(ses[0],25)];
  assert.deepEqual([...pontos(sexta,em(25,12))],[27]);assert.deepEqual([...pontos(sexta,em(25,12),"casa")],[27]);
  const sab=A.previsaoDoDia("academia",sexta,em(25,12),chave(26),null);assert.equal(sab.descanso,true);assert.equal(sab.adiantado,chave(25));assert.equal(sab.proximo,ses[1]);
  assert.equal(A.recomendacao("academia",sexta,em(26),null).status,"descanso");
  assert.equal(A.previsaoDoDia("academia",sexta,em(25,12),chave(28),null).sessao,ses[2]);// a semana seguinte volta ao normal
  // já usava o app e perdeu a quarta: quinta repõe, e o fim de semana fica
  const repos=[fez(ses[0],21),fez(ses[1],24)];assert.deepEqual([...pontos(repos,em(24,12))],[26,27]);
  // treinou no sábado mesmo assim: o adiantado passa a ser o de domingo
  assert.deepEqual([...pontos(sexta.concat(fez(ses[1],26)),em(26,12))],[]);
});

test("As fases Volume, Intensidade e Carga nunca se repetem",()=>{
  const{EX:todos,fmtPrescricao,DOSES,CORPOS,aplicaPerfil,montaPlano}=abre(),EX=todos.filter(x=>x.eq!=="cardio"),par=[["b1","b2"],["b2","b3"],["b1","b3"]];
  // A ficha escrita em cada exercício: o número de repetições muda em toda fase. Na barra, a Carga pede peso extra
  EX.forEach(x=>par.forEach(([a,b])=>assert.notEqual(fmtPrescricao(x,a).series,fmtPrescricao(x,b).series,x.id+" "+x.n+" "+a+"/"+b)));
  // As doses do questionário: muda a repetição ou o esforço
  for(const objetivo of Object.keys(DOSES))for(const nivel of ["comecando","treina"]){
    const p=RESP(Object.assign({locais:["academia"],itens:{},nivel},CORPOS[objetivo]?{objetivo:"recompor",corpo:objetivo}:{objetivo}));p.plano=montaPlano(p);aplicaPerfil(p);
    EX.forEach(x=>par.slice(0,2).forEach(([a,b])=>assert.notEqual(x[a],x[b],objetivo+" "+nivel+" "+x.id+" "+x.n+" "+a+"/"+b)));
  }
});

// ── Câmera ──
// tests/poses.json: o corpo lido em meia repetição dos vídeos do app (13 pontos: x, y, visibilidade; depois do ";", metros)
const POSES=JSON.parse(ler("tests/poses.json")),_PTS=[0,11,12,13,14,15,16,23,24,25,26,27,28];
function naCamera(A,id,reps,{dt=50,treme=.006,depois}={}){
  const c=A.cameraDe({id}),mistura=(a,b,f)=>a.map((x,i)=>Object.fromEntries(Object.keys(x).map(k=>[k,x[k]*(1-f)+b[i][k]*f])));
  const poses=POSES[id].map(l=>{const[a,b]=l.split(";").map(x=>x.split(",").map(Number)),p=Array.from({length:33},()=>({x:0,y:0,visibility:0})),w=b&&Array.from({length:33},()=>({x:0,y:0,z:0}));
    _PTS.forEach((k,i)=>{p[k]={x:a[i*3]/1000,y:a[i*3+1]/1000,visibility:a[i*3+2]/10};if(b)w[k]={x:b[i*3]/100,y:b[i*3+1]/100,z:b[i*3+2]/100};});
    const q=A._corpo(p,w,480,480),s=l=>((l==null?q.media(c.junta,c.fundo):q.junta(c.junta,l,c.fundo))-c.de)/(c.ate-c.de);return{p,w,s:c.um?Math.max(s(0),s(1)):s(null)};}).sort((a,b)=>a.s-b.s);
  const T=[poses[0]];poses.forEach(f=>{if(f.s>T[T.length-1].s+.04)T.push(f);});
  const L=A.abreLeitor(c),dicas=[];let t=1000,r=7,quase=0;const al=()=>(r=r*16807%2147483647)/2147483647-.5;
  const quadro=(s,sem)=>{const v=T[0].s+(T[T.length-1].s-T[0].s)*Math.max(0,Math.min(1,s));let i=0;while(i<T.length-2&&T[i+1].s<v)i++;const f=(v-T[i].s)/(T[i+1].s-T[i].s);
    const p=mistura(T[i].p,T[i+1].p,f);p.forEach(x=>{x.x+=al()*treme;x.y+=al()*treme;});
    const k=L.quadro(t,sem?null:p,T[i].w&&mistura(T[i].w,T[i+1].w,f),480,480);t+=dt;if(k.quase)quase++;if(k.rep&&k.rep.dica)dicas.push(k.rep.dica.texto);};
  const vai=(a,b,ms)=>{for(let i=0;i<ms/dt;i++)quadro(a+(b-a)*(1-Math.cos(Math.PI*i*dt/ms))/2);};
  vai(0,0,1000);reps.forEach(([ida,volta,topo=1])=>{vai(0,topo,ida);vai(topo,topo,200);vai(topo,0,volta);vai(0,0,300);});if(depois)depois(quadro,al);
  return{c,n:L.n(),dicas,quase,resumo:L.resumo()};
}
const _BOA=c=>c.exc==="ida"?[1700,1000]:[1000,1700];
test("câmera: conta certo, mesmo com imagem tremida ou celular lento, e não conta quem está parado",()=>{
  const A=abre();
  Object.keys(POSES).map(Number).forEach(id=>{
    const boa=_BOA(A.cameraDe({id})),oito=Array(8).fill(boa);
    [{},{dt:85},{treme:.02}].forEach(o=>assert.equal(naCamera(A,id,oito,o).n,8,id+" "+JSON.stringify(o)));
    const s=naCamera(A,id,oito);assert.equal(s.resumo.reps,8);assert.equal(s.resumo.limpas,8,"série boa, sem correção: "+id);assert.deepEqual([...s.dicas],["Boa execução"]);
    assert.match(A.comentaExecucao(s.c,s.resumo),/^Boa execução/);
    const parado=naCamera(A,id,[],{depois:(q,al)=>{for(let i=0;i<600;i++)q(.03+al()*.12);}});assert.equal(parado.n,0);assert.equal(parado.resumo,null);
    // sumiu no meio e voltou: a conta continua de onde estava
    assert.equal(naCamera(A,id,oito.slice(0,3),{depois:q=>{for(let i=0;i<60;i++)q(0,true);for(let i=0;i<60;i++)q(0);}}).n,3);
  });
});
test("câmera: corrige repetição curta e rápida, uma vez, e avisa quando a pessoa acerta",()=>{
  const A=abre();
  Object.keys(POSES).map(Number).forEach(id=>{
    const c=A.cameraDe({id}),b=_BOA(c);
    assert.deepEqual([...naCamera(A,id,[b,b,b,[...b,.6],[...b,.6],b]).dicas],[c.curta,"Isso, assim"]);
    const r=naCamera(A,id,[b,b,[420,420],[420,420],[420,420],b]);assert.deepEqual([...r.dicas],[c.rapida,"Isso, assim"]);assert.deepEqual([...r.resumo.falhas],["rapida"]);
    const q=naCamera(A,id,[b,b,[...b,.36]]);assert.equal(q.n,2);assert.equal(q.quase,1,"meia repetição não conta, mas avisa: "+id);
  });
});
test("câmera: na remada de um braço, vale o braço que puxa, mesmo com o cotovelo escondido, e cada braço tem a sua conta",()=>{
  const A=abre();
  // Tronco deitado, visto de lado. `pende` é o quanto cada braço está abaixo das costas; `cot`, o ângulo do cotovelo; `ve`, o quanto a câmera o vê
  const corpo=l=>{const p=Array.from({length:33},()=>({x:.5,y:.5,visibility:.9})),w=Array.from({length:33},()=>({x:0,y:0,z:0})),R=Math.PI/180;
    l.forEach(({pende,cot,ve},i)=>{const o=[-.4,-.05],e=[o[0]+.28*Math.cos(pende*R),o[1]+.28*Math.sin(pende*R)],g=(pende+180-cot)*R,m=[e[0]+.26*Math.cos(g),e[1]+.26*Math.sin(g)];
      [[11,o],[13,e],[15,m],[23,[.1,-.05]],[25,[.15,.35]],[27,[.15,.75]]].forEach(([k,[x,y]])=>{w[k+i]={x,y,z:i?.15:-.15};p[k+i]={x:.5+x*.5,y:.45+y*.5,visibility:k===13||k===15?ve:.9};});});return[p,w];};
  const solto={pende:80,cot:170,ve:.95},puxa=(k,ve)=>({pende:80-85*k,cot:170-85*k,ve});
  const faz=(id,partes)=>{const L=A.abreLeitor(A.cameraDe({id})),reps=[];let t=1000,z;partes.forEach(([n,monta])=>{for(let i=0;i<n*60;i++){const k=.5-.5*Math.cos(i/30*Math.PI);z=L.quadro(t,...corpo(monta(k)),480,480);t+=50;if(z.rep)reps.push(z.rep);}});return{L,reps,z};};
  [9,114].forEach(id=>{
    // O braço que puxa está do outro lado: a câmera quase não vê o cotovelo dele, e o apoiado aparece bem
    let r=faz(id,[[4,k=>[solto,puxa(k,.4)]]]);assert.equal(r.L.n(),4,id);assert.equal(r.z.lado,1);
    // O apoiado na coxa fica dobrado a 90 graus: parado, não pode mandar na bolinha
    r=faz(id,[[3,k=>[puxa(k,.95),{pende:20,cot:90,ve:.95}]]]);assert.equal(r.L.n(),3,id);assert.equal(r.z.lado,0);assert.ok(r.z.s<.2,"no fim da repetição a bolinha volta");
    // O escondido copia o visível: conta uma vez só
    r=faz(id,[[4,k=>[puxa(k,.95),puxa(k*.9,.4)]]]);assert.equal(r.L.n(),4,id);assert.equal(r.reps.length,4);
    // Trocou de braço: a conta recomeça, e a série guarda a maior
    r=faz(id,[[5,k=>[puxa(k,.95),solto]],[2,()=>[solto,solto]],[3,k=>[solto,puxa(k,.95)]]]);assert.deepEqual(r.reps.map(x=>x.n),[1,2,3,4,5,1,2,3]);assert.deepEqual(r.reps.map(x=>+!!x.trocou),[0,0,0,0,0,1,0,0]);assert.equal(r.L.n(),5);
    // Vê a pessoa e nada se mexe: não conta, e a tela pede outra posição
    r=faz(id,[[3,()=>[solto,solto]]]);assert.equal(r.L.n(),0);assert.ok(r.z.visivel&&r.z.parado>7000);assert.match(A.semMovimento(A.cameraDe({id})),/braço que trabalha/);
  });
});
test("câmera: exercício de um lado por vez tem conta por lado, e agachamento é medido em profundidade",()=>{
  const A=abre();
  A.EX.filter(e=>A.cameraDe(e)).forEach(e=>{const c=A.cameraDe(e);
    if(/troque(?! de)|cada lado|\/braço|\/lado|uma mão/i.test(e.st.join(" ")+e.b1))assert.ok(c.um,e.id+" "+e.n);
    // Na imagem, o joelho de quem está mais de frente parece dobrar menos, e o app pedia para descer mais
    if(c.tipo==="agacha")assert.ok(c.fundo,e.id+" "+e.n);});
});
test("câmera: diz como se posicionar e só vale para exercício do catálogo",()=>{
  const A=abre(),c=A.cameraDe({id:27}),l=POSES[27][8].split(";")[0].split(",").map(Number),p=Array.from({length:33},()=>({x:0,y:0,visibility:0}));
  _PTS.forEach((k,i)=>{p[k]={x:l[i*3]/1000,y:l[i*3+1]/1000,visibility:l[i*3+2]/10};});
  assert.equal(A.enquadra(c,p,480,480),"");assert.match(A.enquadra(c,[],480,480),/frente da câmera/);
  assert.match(A.enquadra(c,p.map((x,i)=>i>26?{...x,y:1.1}:x),480,480),/não vejo seus pés/);
  assert.match(A.enquadra(c,p.map(x=>({...x,x:.45+x.x*.15,y:.4+x.y*.15})),480,480),/mais perto/);
  // O aviso durante a série: só a distância. Um pé escondido atrás do outro não é falta; os dois fora da imagem são
  assert.equal(A.distancia(c,p,480,480),"");const longe=p.map(x=>({...x,x:.45+x.x*.15,y:.4+x.y*.15}));assert.match(A.distancia(c,longe,480,480),/mais perto/);assert.equal(A.distancia(c,longe,480,480,120),"");
 assert.equal(A.partesQueFaltam(c,p).length,0);
  assert.equal(A.partesQueFaltam(c,p.map((x,i)=>i===27?{...x,visibility:.1}:x)).length,0);
  assert.deepEqual([...A.partesQueFaltam(c,p.map((x,i)=>i===27||i===28?{...x,y:1.1}:x))],["pe"]);
  Object.entries(A.CAMERA_EX).forEach(([id,x])=>{assert.ok(A.EX.some(e=>e.id===+id),id);assert.ok(A.TIPOS_CAMERA[x[0]],id);assert.ok(Math.abs(x[2]-x[3])>=30,id);});
  assert.equal(A.cameraDe({id:1}),null);
});
test("câmera: o Coach recebe os números da execução, e nada sai do aparelho sozinho",()=>{
  const A=abre(),n=T(10),e={id:"a",ts:n,date:"x",session:A.PROGRAMS.split.sessions[0],exerciseId:27,exerciseName:"Agachamento Goblet",duration:30,reps:8,pse:8,carga:20,block:"b1",setNumber:1,exec:{reps:8,limpas:6,desce:1.2,perda:10,falhas:["curta"]}};
  const ctx=log=>A.contextoDoCoach({programa:"split",bloco:"b1",log,encerrados:{},agora:n+1000});
  assert.match(ctx([e]),/vista pela câmera, série 1: 6 de 8 bem feitas, 1,2 s na descida, a corrigir: desça um pouco mais/);
  assert.doesNotMatch(ctx([{...e,exec:undefined}]),/pela câmera/);
  // A biblioteca do Google mandava estatística de uso: na nossa cópia isso foi retirado
  const b=ler("visao/1.5.0/vision_bundle.mjs");assert.ok(!/odml|v1\/log|\/\/[\w.-]*googleapis/.test(b),"a biblioteca voltou a ter o endereço de envio");assert.ok(!/googleapis/.test(ler("visao/1.5.0/vision_wasm_internal.js")));
  assert.doesNotMatch(ler("js/camera.js"),/MediaRecorder|toDataURL|toBlob|fetch\(|nuvem/i);
  ["LICENSE","vision_wasm_internal.wasm","pose_landmarker_lite.task"].forEach(f=>assert.ok(fs.existsSync(path.join(raiz,"visao/1.5.0",f)),f));
  assert.match(ler("sw.js"),/'\/visao\/'/);
});
test("câmera: só a da frente, na lente mais aberta que ela tiver",async()=>{
  // Cada câmera: id, nome, lado e, nas que juntam lentes, o zoom mínimo
  const cel=(cams,{recusa}={})=>{
    const A=abre(),R={pedidos:[],abertas:0};
    A.ctx.navigator.mediaDevices={
      enumerateDevices:async()=>cams.map(c=>({kind:"videoinput",deviceId:c.id,label:c.nome})),
      getUserMedia:async({video:v})=>{
        assert.equal(R.abertas,0,"o iPhone só abre uma câmera por vez");
        const c=v.deviceId?cams.find(x=>x.id===v.deviceId.exact):cams.find(x=>x.lado===v.facingMode);R.pedidos.push(c.id);
        if(recusa===c.id)throw new Error("ocupada");
        let zoom=1;R.abertas++;
        const t={stop(){R.abertas--;},getSettings:()=>({deviceId:c.id,zoom:c.min?zoom:undefined}),getCapabilities:()=>c.min?{zoom:{min:c.min,max:10}}:{},applyConstraints:async k=>{const z=k.zoom||(k.advanced&&k.advanced[0].zoom);if(z)zoom=z;R.zoom=zoom;}};
        return{getTracks:()=>[t],getVideoTracks:()=>[t]};
      }};
    return{R,abre:()=>A.abreFrontal()};
  };
  const frente={id:"f",nome:"Câmera Frontal",lado:"user"},tripla={id:"t",nome:"Câmera Tripla Traseira",lado:"environment",min:.5},ultra={id:"u",nome:"Câmera Ultra-angular Traseira"},comum={id:"c",nome:"Câmera Traseira",lado:"environment"},selfieLarga={id:"fu",nome:"Front Ultra Wide Camera"};
  const abertaPorZoom={id:"fz",nome:"Câmera Frontal",lado:"user",min:.5};
  let c=cel([frente,tripla,ultra]);assert.equal((await c.abre()).larga,false,"a ultra de trás não serve");assert.deepEqual(c.R.pedidos,["f"]);
  c=cel([frente,tripla,ultra,selfieLarga]);assert.equal((await c.abre()).larga,true);assert.deepEqual(c.R.pedidos,["f","fu"]);assert.equal(c.R.abertas,1);
  c=cel([abertaPorZoom,comum]);assert.equal((await c.abre()).larga,true);assert.equal(c.R.zoom,.5);assert.deepEqual(c.R.pedidos,["fz"]);
  c=cel([frente,selfieLarga],{recusa:"fu"});assert.equal((await c.abre()).larga,false);assert.deepEqual(c.R.pedidos,["f","fu","f"]);assert.equal(c.R.abertas,1);
  assert.doesNotMatch(ler("js/camera.js"),/environment/);
});
test("câmera: a voz nunca é uma das sintéticas antigas do iPhone",()=>{
  const A=abre(),v=(name,lang="pt-BR",voiceURI="")=>({name,lang,voiceURI});
  const velhas=["Eddy (Português (Brasil))","Flo (Portuguese (Brazil))","Vovó (Português (Brasil))","Rocko","Shelley"].map(n=>v(n));
  assert.equal(A._melhorVoz([...velhas,v("Luciana")]).name,"Luciana");
  assert.equal(A._melhorVoz([...velhas,v("Luciana"),v("Felipe (Premium)")]).name,"Felipe (Premium)");
  assert.equal(A._melhorVoz([...velhas,v("Samantha","en-US")]),null);
  assert.equal(A._melhorVoz([v("Qualquer","pt-BR","com.apple.eloquence.pt-BR.X"),v("Luciana","pt_BR")]).name,"Luciana");
});
test("pista: cada exercício tem ritmo, ela espera nas pontas e avisa quem sai dela",()=>{
  const A=abre(),ids=Object.keys(A.CAMERA_EX).map(Number),texto=id=>{const e=A.EX.find(x=>x.id===id);return[...(e.st||[]),e.m,e.t].join(" ");};
  ids.forEach(id=>{const c=A.cameraDe({id}),desce=c.exc==="ida"?0:2,soma=c.ritmo.reduce((a,b)=>a+b,0);assert.equal(c.ritmo.length,4,id);assert.equal(c.passos.length,3,id);
    if(id===112)return;// o swing é de embalo
    assert.ok(c.ritmo[desce]>c.ritmo[2-desce],"descida lenta no "+id);assert.ok(soma<=4.5,id+" lento demais: "+soma);
    // a bolinha faz o que a instrução diz
    if(/(desça|volte|desce)[^.]{0,60}?\bem 3( segundos|\.|$)/i.test(texto(id)))assert.equal(c.ritmo[desce],3,"o texto do "+id+" pede 3 segundos");else assert.equal(c.ritmo[desce],2,id);
    // a pausa também: o que a curva já demora perto da ponta entra na conta
    const pausa=/(aperte|segure|pause|contraia)[^.]{0,40}?\b([12]) ?s(egundos?)?\b/i.exec(texto(id));assert.equal(c.ritmo[1],pausa?Math.round(pausa[2]*10-7)/10:.1,id+" pausa");});
  // Uma pessoa que segue a bolinha com atraso de reação: cada volta dura a soma do ritmo e nada fica vermelho
  const segue=(id,atraso)=>{const c=A.cameraDe({id}),r=A.abreRitmo(c),hist=[];let voltas=[],ant=-1,fora=0;
    for(let t=0;t<40000;t+=50){const s=hist[hist.length-1-Math.round(atraso/50)]||0,x=r.anda(t,s,true,false);hist.push(x.p);if(x.parte===0&&ant!==0)voltas.push(t);ant=x.parte;if(x.fora)fora++;assert.ok(x.p>=0&&x.p<=1);}
    return{ciclo:(voltas[4]-voltas[1])/3000,fora,soma:c.ritmo.reduce((a,b)=>a+b,0)};};
  ids.filter(id=>id!==112).forEach(id=>{const r=segue(id,300);assert.ok(Math.abs(r.ciclo-r.soma)<.5,id+": "+r.ciclo+" de "+r.soma);assert.equal(r.fora,0,"vermelho à toa no "+id);});
  // Parado, ela espera no fundo antes de voltar e avisa; fora da imagem, ela congela e o aviso some
  const c=A.cameraDe({id:27}),r=A.abreRitmo(c);let t=0,x,noFundo=0,fora=0;for(;t<6000;t+=50){x=r.anda(t,0,true,false);if(x.p===1)noFundo+=50;if(x.fora)fora+=50;}
  assert.ok(noFundo>=500);assert.ok(fora>1000);const p=x.x;for(;t<9000;t+=50)x=r.anda(t,0,false,false);assert.equal(x.x,p);assert.equal(x.fora||x.junto,false);
  // Cansado, subindo devagar mas subindo: a pista espera e não fica vermelha à toa
  const w=A.abreRitmo(c);let s=0,ver=0;t=0;for(;t<12000;t+=50){const y=w.anda(t,s,true,false);s=y.parte===0||y.parte===1?Math.min(1,y.p):Math.max(0,s-.05/1.7);if(y.fora)ver+=50;}assert.ok(ver<=600,"vermelho de cansaço: "+ver);
  // Fechou a repetição antes dela: a pista corre até o próximo começo, sem voltar atrás nem pular a onda seguinte
  const q=A.abreRitmo(c);t=0;while(q.anda(t,.9,true,false).x<1.4)t+=50;let ant=q.anda(t+=50,.1,true,true).x,n=0,y;
  do{y=q.anda(t+=50,0,true,false);assert.ok(y.x>=ant);assert.equal(y.fora,false);ant=y.x;n+=50;}while(y.x<c.ritmo[0]+c.ritmo[1]+c.ritmo[2]);assert.ok(n<1200,"demorou "+n);assert.ok(y.x<4.2);
  // Nada de tranco: de um quadro para o outro a velocidade da pista muda pouco, mesmo quando ela para, espera ou corre
  const l=A.abreRitmo(c);let xa=null,va=null;for(let i=0;i<900;i++){const x=l.anda(i*16,i<400?0:.5-.5*Math.cos(i/28),true,i%180===0).x,v=xa==null?null:(x-xa)/.016;if(va!=null)assert.ok(Math.abs(v-va)<.35,"tranco de "+(v-va)+" em "+i);xa=x;va=v;}
  // A onda desenhada é contínua
  for(let k=0;k<14;k+=.02)assert.ok(Math.abs(q.onda(k+.02)-q.onda(k))<.05);
  assert.equal(A.cameraDe({id:79}).exc,"ida");
});
test("série: o cronômetro vem primeiro e já escolhido",()=>{
  const A=abre();assert.equal(A.MODOS_SERIE[0][0],"cronometro");assert.match(ler("js/camera.js"),/useTexto\("modo_serie","cronometro"/);
  assert.doesNotMatch(ler("js/treino.js"),/camera_na_serie|camera_lente/);
});
test("gráfico da execução: um valor por repetição, com o que corrigir, e os dois lados juntos",()=>{
  const A=abre(),c=A.cameraDe({id:27}),r=(topo,ida,volta,falhas=[],lado=null)=>({topo,ida,volta,falhas,lado,amp:topo});
  const e=A.resumeExecucao(c,[r(1.04,1.4,.7),r(.58,.5,.7,["curta"]),r(.96,1.2,.7)],3);
  assert.deepEqual(JSON.parse(JSON.stringify(e.porRep)),[[100,2.1,""],[58,.8,"curta"],[96,1.8,""]]);
  const u=A.cameraDe({id:9}),d=A.resumeExecucao(u,[r(.9,.6,1.4,[],0),r(.8,.6,1.2,["rapida"],1),r(.95,.6,1.4,[],0),r(.97,.6,1.4,[],1)],2);
  assert.deepEqual(JSON.parse(JSON.stringify(d.porRep)),[[80,1.8,"rapida"],[95,2.1,""]]);
  assert.ok(JSON.stringify(e.porRep).length<80,"poucos números por série");
  assert.deepEqual([...A.errosDaSerie(c,{porRep:[[97,2,""],[58,1,"curta"],[55,1,"curta"],[90,.3,"rapida"]]})],["Repetições 2 e 3: desça um pouco mais.","Repetição 4: desça mais devagar."]);
  const v=[10,50,50,20],p=A._curvaSuave(v);assert.equal(p.length,3);
  p.forEach((n,i)=>[1,3].forEach(k=>assert.ok(n[k]>=Math.min(v[i],v[i+1])-.01&&n[k]<=Math.max(v[i],v[i+1])+.01,"pico inventado")));
  // A linha da série: vai ao fundo e volta em cada repetição, no lugar certo, e a curta não chega lá
  const g=naCamera(A,27,[[1700,1000],[1700,1000],[1700,1000,.6],[1700,1000]]).resumo,n=[...g.linha].map(x=>parseInt(x,36)/35);
  assert.equal(g.porRep.length,4);assert.equal(g.porRep[2][2],"curta");assert.ok(g.linha.length<=200&&JSON.stringify(g).length<400,"pesado demais");
  g.porRep.forEach((x,i)=>{assert.ok(x[4]>x[3]&&(!i||x[3]>=g.porRep[i-1][4]-1),"ordem");const alto=Math.max(...n.slice(x[3],x[4]+1));assert.ok(Math.abs(alto-x[0]/100)<.12,i+": "+alto+" de "+x[0]);});
  const comPausa=naCamera(A,27,[[1700,1000],[1700,1000]],{depois:q=>{for(let i=0;i<200;i++)q(0);}}).resumo;assert.ok(/[w-z]/.test(comPausa.linha.slice(comPausa.porRep[1][3],comPausa.porRep[1][4]+1)));
  const grande=naCamera(A,27,Array(30).fill([1700,1000])).resumo;assert.equal(grande.linha.length,200);assert.ok(JSON.stringify(grande).length<1000);
});

// ── Cardio ──
test("cardio: a preferência vira exercício em cada lugar, sem o que dói e sem aparelho no parque",()=>{
  const{CARDIOS,cardiosNoLugar,foraDoCardio,EX,cardioDaFolga,todoCardio}=abre(),ks=Object.keys(CARDIOS),livres=[133,134,135,136,137,138];
  ks.forEach(k=>assert.equal(EX.find(x=>x.id===CARDIOS[k].ex).eq,"cardio",k));
  for(const local of["casa","predio","parque","academia"])for(const dores of[[],["joelho"],["lombar"],["ombro"],["joelho","lombar","ombro"]])for(const k of ks){
    const p={cardio:[k],dores,nivel:"voltando",objetivo:"recompor",locais:[local]},l=cardiosNoLugar(p,local),fora=foraDoCardio(p);
    if(k==="esporte"){assert.equal(l.length,0);assert.equal(cardioDaFolga(p).id,138);continue;}
    assert.ok(l.length,k+" "+local+" "+dores);l.forEach(id=>{assert.equal(EX.find(x=>x.id===id).eq,"cardio");assert.ok(!fora.has(id),k+" "+id);if(local==="parque")assert.ok(livres.includes(id),k+" "+id);});
    assert.equal(todoCardio(p,local)[0].id,l[0],"o preferido vem primeiro");
  }
  assert.equal(cardioDaFolga({cardio:[],locais:["casa"]}),null);assert.equal(cardioDaFolga({original:true}),null);
});
test("cardio: entra na ficha no fim, um por treino, sem passar do tempo nem tirar músculo do nome",()=>{
  const A=abre(),{EX,OBJETIVOS,CORPOS}=A,eh=id=>EX.find(x=>x.id===id).eq==="cardio";
  for(const local of["casa","academia"])for(const[objetivo,corpo]of[["recompor","magro"],["recompor","definido"],["recompor","musculoso"],["resistencia"],["voltar"],["forca"]])for(const minutos of[20,30,45,60,90])for(let dias=2;dias<=6;dias++){
    const p=RESP({objetivo,corpo,minutos,dias,cardio:["bicicleta","corrida"],locais:[local],itens:{casa:["halter","banco","elastico"]},halterMax:{casa:20}}),t=[objetivo,corpo,minutos,dias,local].join(),ts=A.treinosDe(dias).map(x=>x.titulares||[]);
    const f=A.poeCardio(p,local,A.montaPlano(p)[local],ts),com=f.filter(ids=>ids.some(eh)),vezes=A.vezesDeCardio(p);
    if(objetivo==="forca"||minutos<30){assert.equal(com.length,0,t);assert.equal(vezes,0,t);continue;}
    assert.equal(com.length,vezes,t);assert.ok(vezes>=2,t);
    f.forEach(ids=>{assert.ok(ids.filter(eh).length<=1,t);assert.ok(ids.slice(0,-1).every(id=>!eh(id)),t+" no fim");assert.ok(ids.filter(id=>!eh(id)).length>=3,t);assert.equal(new Set(ids).size,ids.length,t);});
    p.plano={[local]:f};A.aplicaPerfil(p);
    com.forEach(ids=>{const s=ids.reduce((a,id)=>a+A.segundosDaLinha(EX.find(x=>x.id===id),"b1",A.descansoDe(p)),0);assert.ok(ids.length===4||s<=minutos*60*1.2+120,t+": "+Math.round(s/60)+" min");});
    const b=EX.find(x=>x.id===com[0][com[0].length-1]),m=A.minutosDeCardio(p);assert.equal(A.quantoFazer(b,"b1"),m+" a "+(m+5)+" min",t);
    assert.ok(A.motivosDoPlano(p).blocos.some(x=>x.rotulo==="Cardio"),t);
  }
  assert.ok(A.minutosDeCardio({minutos:60,objetivo:"recompor",corpo:"magro"})>A.minutosDeCardio({minutos:60,objetivo:"recompor",corpo:"musculoso"}));
  // Quem respondeu antes de o cardio existir, ou disse que não quer, não ganha nada
  [undefined,[]].forEach(cardio=>{const p=RESP({cardio,locais:["academia"]}),f=A.montaPlano(p).academia;assert.equal(A.vezesDeCardio(p),0);assert.deepEqual(J(A.poeCardio(p,"academia",f,[])),J(f));});
});
test("cardio: o Claude recebe a preferência, e o app garante o que faltar",async()=>{
  const A=abre(),p=RESP({objetivo:"recompor",corpo:"magro",dias:3,minutos:60,cardio:["spinning","esporte"],locais:["academia"],itens:{}}),t=A.pedidoDaFicha(p);
  assert.match(t,/spinning/);assert.match(t,/^126 \|/m);assert.doesNotMatch(t,/^138 \|/m,"o esporte não entra na ficha de musculação");assert.match(t,/todos os treinos/);
  assert.match(A.pedidoDaFicha(RESP({objetivo:"forca",cardio:["corrida"],locais:["academia"]})),/Cardio: nenhum/);
});
test("cardio: guarda minutos e distância, mede em minutos e não atrapalha a ordem dos treinos",()=>{
  const A=abre(),c=(d,h,o)=>serie(T(d,h),"Cardio",123,Object.assign({carga:0,reps:0,minutos:20,pse:6,block:"b1"},o));
  assert.equal(A.textoSerie({minutos:22,km:3.4}),"22 min, 3,4 km");
  const log=[c(20,9),c(22,9,{minutos:25,km:4})];
  const h=A.historicoMovimento(123,log);assert.equal(h.comCarga,"min");assert.deepEqual(J(h.pontos.map(x=>x.valor)),[20,25]);assert.equal(A.unidade(h.comCarga),"min");
  assert.equal(A.marcaBatida(123,[log[1]],log).para,25);
  const t=A.agrupaTreinos(log)[0];assert.equal(t.cardio,25);assert.equal(t.km,4);
  assert.equal(A.recomendacao("split",log,T(23),null).sessao,A.recomendacao("split",[],T(23),null).sessao);
  // Só hoje: entra no fim da ficha, sai quando a pessoa tira e fica quando foi feito
  const ids=l=>J(A.fichaDoDia("Superiores 1",l,T(23)).map(x=>x.id)),antes=ids([]);
  assert.ok(A.mudaCardioDeHoje("Superiores 1",0,130,[],T(23)));assert.deepEqual(ids([]),antes.concat(130));
  assert.ok(A.mudaCardioDeHoje("Superiores 1",130,0,[],T(23)));assert.deepEqual(ids([]),antes);
  assert.deepEqual(ids([serie(T(23),"Superiores 1",128,{carga:0,reps:0,minutos:15})]),antes.concat(128));
});
test("cardio: cada um tem a própria figura de reserva, e o arquivo existe",()=>{
  const{EX,EX_IMGS}=abre(),l=EX.filter(x=>x.eq==="cardio").map(x=>EX_IMGS[x.id]);
  assert.equal(l.length,17);assert.equal(new Set(l).size,l.length);l.forEach(f=>assert.ok(fs.existsSync(path.join(raiz,f)),f));
});
