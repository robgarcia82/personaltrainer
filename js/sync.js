// Nuvem: a mesma conta com o mesmo histórico em todos os aparelhos.
// O aparelho é onde se grava; a nuvem concilia. Sem conta, nada sai daqui.
const TABELA="/rest/v1/series";
// Sem timeout, uma rede que aceita a conexão e não responde (wifi de academia)
// deixa a chamada pendurada para sempre.
const CLOUD_TIMEOUT_MS=12000;
function cloudFetch(url,opts){
  const ctrl=typeof AbortController!=="undefined"?new AbortController():null;
  const t=ctrl?setTimeout(()=>ctrl.abort(),CLOUD_TIMEOUT_MS):null;
  const o=Object.assign({},opts||{});
  if(ctrl)o.signal=ctrl.signal;
  return fetch(url,o).finally(()=>{if(t)clearTimeout(t);});
}
function nuvemLigada(){const c=getConta();return nuvemConfigurada()&&!!c&&!c.expirada;}
async function _api(metodo,filtro,corpo,prefer){
  const token=await tokenDeAcesso();
  if(!token)throw new Error("login");
  const headers={apikey:NUVEM_CHAVE,Authorization:"Bearer "+token,"Content-Type":"application/json"};
  if(prefer)headers.Prefer=prefer;
  const r=await cloudFetch(NUVEM_URL+TABELA+filtro,{method:metodo,headers,body:corpo?JSON.stringify(corpo):undefined});
  if(!r.ok)throw new Error("http_"+r.status);
  return r;
}

// Ids já confirmados na nuvem e sem mudança desde então.
const SYNCED_IDS_KEY="workout_synced_ids";
function getSyncedIds(){
  try{const a=JSON.parse(localStorage.getItem(SYNCED_IDS_KEY)||"[]");return new Set(Array.isArray(a)?a:[]);}
  catch(e){return new Set();}
}
function _gravaSyncedIds(set){try{localStorage.setItem(SYNCED_IDS_KEY,JSON.stringify(Array.from(set)));}catch(e){}}
function removeSyncedIds(ids){const s=getSyncedIds();ids.forEach(id=>s.delete(String(id)));_gravaSyncedIds(s);}
function clearSyncedIds(){try{localStorage.removeItem(SYNCED_IDS_KEY);}catch(e){}}

function entryToRow(e){return{id:String(e.id),ts:Math.round(Number(e.ts)||0),dados:e,apagada:false};}

// Regra de conciliação (sem efeitos, testada em tests/):
// - mudança daqui ainda não enviada vence; no resto, vale o que está na nuvem;
// - série apagada em outro aparelho sai daqui;
// - série que a nuvem não conhece nunca é descartada: ela só falta enviar.
function conciliar(local,remotas,synced,mortos,marca){
  const porId=new Map(local.map(e=>[String(e.id),e])),s=new Set(synced),m=Object.assign({},mortos);
  remotas.forEach(r=>{
    const id=String(r.id),aqui=porId.get(id),pendente=aqui&&!s.has(id);
    if(r.apagada){
      if(pendente)return;
      porId.delete(id);s.delete(id);m[id]=true;
    }else{
      if(m[id]===false||pendente)return;
      if(marca&&Number(r.ts)<=marca&&!aqui){m[id]=false;return;}// histórico apagado aqui sem internet: falta avisar a nuvem
      if(!r.dados)return;
      delete m[id];porId.set(id,r.dados);s.add(id);
    }
  });
  return{log:Array.from(porId.values()).sort((a,b)=>(a.ts||0)-(b.ts||0)),synced:s,mortos:m};
}

const PAGINA=1000;// o Supabase corta respostas em 1000 linhas por padrão
async function _baixaTudo(){
  const linhas=[];
  for(;;){
    const r=await(await _api("GET","?select=id,ts,dados,apagada&order=ts.asc,id.asc&limit="+PAGINA+"&offset="+linhas.length)).json();
    if(!r.length)return linhas;
    r.forEach(x=>linhas.push(x));
  }
}
async function _enviaPendentes(){
  const mortos=getDeletedIds(),apagar=Object.keys(mortos).filter(id=>!mortos[id]);
  for(let i=0;i<apagar.length;i+=500){
    const lote=apagar.slice(i,i+500);
    // Sobe a marca sem os dados: o conteúdo apagado não fica guardado
    await _api("POST","",lote.map(id=>({id,ts:0,dados:null,apagada:true})),"resolution=merge-duplicates,return=minimal");
    const atual=getDeletedIds();lote.forEach(id=>{if(atual[id]===false)atual[id]=true;});setDeletedIds(atual);
  }
  const s=getSyncedIds(),novas=getWorkoutLog().filter(e=>e.id&&!s.has(String(e.id)));
  for(let i=0;i<novas.length;i+=500){
    const lote=novas.slice(i,i+500);
    await _api("POST","",lote.map(entryToRow),"resolution=merge-duplicates,return=minimal");
    // Corrigida enquanto subia? Continua pendente, com o valor novo.
    const agora=new Map(getWorkoutLog().map(e=>[String(e.id),JSON.stringify(e)])),ok=getSyncedIds();
    lote.forEach(e=>{if(agora.get(String(e.id))===JSON.stringify(e))ok.add(String(e.id));});
    _gravaSyncedIds(ok);
  }
  return novas.length;
}
function temPendencias(){
  const s=getSyncedIds(),m=getDeletedIds();
  return Object.keys(m).some(id=>!m[id])||getWorkoutLog().some(e=>!s.has(String(e.id)));
}

// Uma conversa com a nuvem por vez: envio e leitura ao mesmo tempo fariam a
// resposta velha de um desfazer o outro.
let _fila=Promise.resolve();
function _naFila(fn){
  const p=_fila.then(async()=>{
    if(!nuvemLigada())return{ok:false,reason:getConta()?"login":"sem_conta"};
    try{const r=await fn();try{localStorage.setItem(LAST_CLOUD_OK_KEY,String(Date.now()));}catch(e){}return Object.assign({ok:true},r);}
    catch(e){
      const m=String(e&&e.message);console.warn("[Nuvem]",m);
      return{ok:false,reason:m==="login"||m.indexOf("http_")===0||m==="storage_full"?m:"network"};
    }
  });
  _fila=p.catch(()=>{});
  return p;
}
let _ultimaSync=0;
function sincroniza(){
  return _naFila(async()=>{
    _ultimaSync=Date.now();
    const remotas=await _baixaTudo();
    // Lê o aparelho só agora: uma série salva durante a espera precisa entrar na conta
    const marca=getDeletionWatermark(),antes=getWorkoutLog(),r=conciliar(antes,remotas,getSyncedIds(),getDeletedIds(),marca);
    const log=normalizeCloneIds(r.log).log,mudou=JSON.stringify(log)!==JSON.stringify(antes);
    setDeletedIds(r.mortos);
    if(marca)clearDeletionFlag();// já virou exclusão série a série em r.mortos
    if(mudou||marca||!localStorage.getItem(STORAGE_KEY)){
      try{gravaLogRestaurado(log);}catch(e){throw new Error("storage_full");}
      saveBackupIDB(log);
    }
    _gravaSyncedIds(r.synced);
    const ids=new Set(antes.map(e=>String(e.id)));
    const enviadas=await _enviaPendentes();
    await enviaPerfil();
    return{recebidas:log.filter(e=>!ids.has(String(e.id))).length,enviadas,total:log.length};
  }).then(r=>{avisaLogMudou();return r;});
}
// Depois de salvar uma série: espera um instante e envia só o que falta.
let _syncTimer=null;
function _scheduleSync(){
  if(!nuvemLigada())return;
  clearTimeout(_syncTimer);
  _syncTimer=setTimeout(()=>{_naFila(async()=>({enviadas:await _enviaPendentes()}));},800);
}
// Apaga a conta toda na nuvem (marca cada série como apagada e esvazia os dados).
function apagaNuvem(){
  return _naFila(async()=>{await _api("PATCH","?user_id=eq."+getConta().uid,{dados:null,apagada:true},"return=minimal");});
}

// Último contato bem-sucedido, para dizer na tela quando o backup parou.
const LAST_CLOUD_OK_KEY="workout_last_cloud_ok";
const BACKUP_ATRASADO_MS=3*86400000;
function situacaoNuvem(agora){
  agora=agora||Date.now();
  const num=k=>{try{return Number(localStorage.getItem(k)||0);}catch(e){return 0;}};
  const conta=getConta(),ultimo=num(LAST_CLOUD_OK_KEY),exportado=num(BACKUP_EXPORTED_KEY),ligada=nuvemLigada();
  const parada=ligada&&_ultimaSync>0&&agora-ultimo>BACKUP_ATRASADO_MS;
  return{conta,ligada,ultimo,exportado,parada,podeEntrar:nuvemConfigurada()||EM_DESENVOLVIMENTO,
    emRisco:getWorkoutLog().length>0&&(!ligada||parada)&&agora-exportado>14*86400000};
}
const MOTIVO_NUVEM={network:"sem resposta do servidor",login:"é preciso entrar de novo",sem_conta:"você não entrou em uma conta",storage_full:"o aparelho está sem espaço"};
function motivoNuvem(r){const m=String((r&&r.reason)||"");return MOTIVO_NUVEM[m]||(m.indexOf("http_")===0?"o servidor recusou (erro "+m.slice(5)+")":"falha desconhecida");}

// Abertura do app: corrige ids antigos, recupera do IndexedDB se o histórico
// local sumiu e concilia com a conta.
async function autoRestoreAndSync(){
  try{
    const norm=normalizeCloneIds(getWorkoutLog());
    if(norm.changed)setWorkoutLog(norm.log);
    if(getWorkoutLog().length===0){
      const backup=await getLastBackupIDB();
      const doBackup=dropApagados(normalizeCloneIds((backup&&backup.workout_log)||[]).log);
      if(doBackup.length&&getWorkoutLog().length===0){
        gravaLogRestaurado(doBackup);
        toast(doBackup.length+" séries recuperadas do backup do aparelho.");
      }
    }
    if(nuvemLigada())await sincroniza();
  }catch(e){console.error("autoRestoreAndSync",e);}
}
// Voltou para o app ou para a internet: busca o que o outro aparelho gravou.
function sincronizaAoVoltar(){
  const f=()=>{if(document.visibilityState==="visible"&&nuvemLigada()&&Date.now()-_ultimaSync>30000)sincroniza();};
  document.addEventListener("visibilitychange",f);
  window.addEventListener("online",()=>{_ultimaSync=0;f();});
}
