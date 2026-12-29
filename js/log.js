// Persistência local: workout_log em localStorage, com cópias no IndexedDB.
// workout_log é a fonte da verdade. workout_sessions é derivado dele.

// ── Persistência: workout_log + backup IndexedDB ───────────────
const STORAGE_KEY="workout_log";
const WORKOUT_LOG_DELETED_AT_KEY="workout_log_deleted_at";
// Chaves antigas de backup que precisam ser limpas defensivamente
const LEGACY_BACKUP_KEYS=["workout_log_deleted","workout_backup","guia_treino_backup","workout_log_backup"];
const DB_NAME="guia_treino_db";
const DB_STORE="backups";
const MAX_BACKUPS=20;
// Flag setada quando o usuário apaga histórico OU reseta app. Bloqueia
// TODA tentativa de restore (IDB, Cloud, leituras diretas via getWorkoutLog).
// Só é limpa ao importar um backup antigo, ao entrar numa conta pela primeira
// vez ou quando a nuvem já recebeu as exclusões.
function isWorkoutLogDeleted(){
  try{
    const at=Number(localStorage.getItem(WORKOUT_LOG_DELETED_AT_KEY)||0);
    if(at>0)return true;
    // backward compat: flag legada (v97-v105) "workout_log_deleted"="true"
    if(localStorage.getItem("workout_log_deleted")==="true")return true;
    return false;
  }catch(e){return false;}
}
function markWorkoutLogDeleted(){
  try{localStorage.setItem(WORKOUT_LOG_DELETED_AT_KEY,String(Date.now()));}catch(e){}
}
function clearDeletionFlag(){
  try{localStorage.removeItem(WORKOUT_LOG_DELETED_AT_KEY);}catch(e){}
  try{localStorage.removeItem("workout_log_deleted");}catch(e){}
}
// Marca d'água de deleção: em vez de bloquear TUDO até o próximo treino e
// depois liberar TUDO (que é como o histórico apagado ressuscitava quando o
// delete na nuvem falhava), guarda o instante da deleção e descarta pra
// sempre qualquer série anterior a ele — venha do localStorage, do IDB ou
// da nuvem. Séries novas (ts > marca) fluem normalmente.
function getDeletionWatermark(){
  try{
    const at=Number(localStorage.getItem(WORKOUT_LOG_DELETED_AT_KEY)||0);
    if(at>0)return at;
    // Flag legada (v97–v105) não tinha timestamp: migra pra agora.
    if(localStorage.getItem("workout_log_deleted")==="true"){
      const agora=Date.now();
      try{localStorage.setItem(WORKOUT_LOG_DELETED_AT_KEY,String(agora));}catch(e){}
      return agora;
    }
    return 0;
  }catch(e){return 0;}
}
// Séries apagadas uma a uma: {id: true quando a nuvem confirmou}. Sem esta
// lista, a próxima leitura da nuvem traria a série de volta.
const DELETED_IDS_KEY="workout_deleted_ids";
function getDeletedIds(){
  try{const o=JSON.parse(localStorage.getItem(DELETED_IDS_KEY)||"{}");return o&&typeof o==="object"?o:{};}catch(e){return{};}
}
function setDeletedIds(o){try{localStorage.setItem(DELETED_IDS_KEY,JSON.stringify(o));}catch(e){}}
function dropApagados(log){
  const wm=getDeletionWatermark(),mortos=getDeletedIds();
  return (Array.isArray(log)?log:[]).filter(e=>e&&(!wm||Number(e.ts)>wm)&&!(e.id in mortos));
}
function getWorkoutLog(){
  try{const r=localStorage.getItem(STORAGE_KEY);const p=r?JSON.parse(r):[];return dropApagados(p);}catch(e){return[];}
}
// Quem mostra o log na tela assina aqui (ver useLog em ui.js).
const _ouvintesLog=new Set();
function onLogChange(fn){_ouvintesLog.add(fn);return()=>_ouvintesLog.delete(fn);}
function avisaLogMudou(){_ouvintesLog.forEach(fn=>{try{fn();}catch(e){console.error("onLogChange",e);}});}
// Grava sem disparar push: usado quando o dado acabou de vir do backup.
function gravaLogRestaurado(log){
  localStorage.setItem(STORAGE_KEY,JSON.stringify(log));
  _syncSessionsCache(log);
  avisaLogMudou();
}
// As três escritas abaixo devolvem false quando o aparelho recusou gravar
// (armazenamento cheio), para a tela poder avisar em vez de fingir que salvou.
function addSet(entry){return setWorkoutLog(getWorkoutLog().concat(entry));}
function updateSet(id,patch){
  const ok=setWorkoutLog(getWorkoutLog().map(e=>e.id===id?Object.assign({},e,patch):e),[id]);
  return ok;
}
function deleteSet(id){
  const mortos=getDeletedIds();mortos[id]=false;setDeletedIds(mortos);
  removeSyncedIds([id]);
  return setWorkoutLog(getWorkoutLog().filter(e=>e.id!==id));
}
// Deriva os resumos de sessão (workout_sessions) a partir do log de séries.
// O log já é persistido em localStorage + IndexedDB e sincronizado com a conta. Como os resumos são 100% deriváveis do log, reconstruí-los aqui
// mantém a métrica mensal e o histórico consistentes E faz os treinos concluídos
// — inclusive os novos Full Body — sobreviverem e reaparecerem em qualquer
// dispositivo, sem exigir tabela extra no Supabase (respeita anon key + RLS).
function rebuildSessionsFromLog(log){
  const byKey={};
  (Array.isArray(log)?log:[]).forEach(e=>{
    if(!e||!e.session||!e.date)return;
    const key=e.date+"|"+e.session;
    let g=byKey[key];
    if(!g){g=byKey[key]={date:e.date,session:e.session,tsList:[],byEx:{}};}
    g.tsList.push(Number(e.ts)||0);
    let ex=g.byEx[e.exerciseId];
    if(!ex){ex=g.byEx[e.exerciseId]={id:e.exerciseId,name:e.exerciseName,sets:[]};}
    ex.sets.push({carga:e.carga,reps:e.reps||0,...(e.minutos?{minutos:e.minutos}:{}),pse:e.pse,duration:e.duration,block:e.block||""});
  });
  return Object.keys(byKey).map(k=>{
    const g=byKey[k];
    const minTs=Math.min.apply(null,g.tsList),maxTs=Math.max.apply(null,g.tsList);
    const durationMin=g.tsList.length>1?Math.round((maxTs-minTs)/60000):0;
    const sc=(typeof SC!=="undefined"&&SC[g.session])?SC[g.session]:null;
    return{id:String(minTs),ts:maxTs,date:g.date,session:g.session,sessionColor:sc?sc.t:"#C6FF00",exercises:Object.keys(g.byEx).map(id=>g.byEx[id]),totalSets:g.tsList.length,durationMin};
  }).sort((a,b)=>a.ts-b.ts);
}
function _syncSessionsCache(log){try{localStorage.setItem("workout_sessions",JSON.stringify(rebuildSessionsFromLog(log)));}catch(e){console.error("_syncSessionsCache",e);}}
function setWorkoutLog(log,idsEditados){
  try{
    log=normalizeCloneIds(log||[]).log;// tracking sempre sob o id do movimento base
    localStorage.setItem(STORAGE_KEY,JSON.stringify(log));
  }catch(e){console.error("setWorkoutLog",e);return false;}
  _syncSessionsCache(log);// mantém workout_sessions derivado do log (local + espelha a nuvem)
  saveBackupIDB(log);
  if(idsEditados)removeSyncedIds(idsEditados);// edição precisa subir de novo
  avisaLogMudou();
  _scheduleSync();
  return true;
}
function openIDB(){return new Promise((resolve,reject)=>{if(!window.indexedDB){reject(new Error("no indexedDB"));return;}const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(DB_STORE))db.createObjectStore(DB_STORE,{keyPath:"id",autoIncrement:true});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function saveBackupIDB(log){
  openIDB().then(db=>{
    const tx=db.transaction(DB_STORE,"readwrite");
    const store=tx.objectStore(DB_STORE);
    store.add({timestamp:Date.now(),version:(typeof APP_VERSION!=="undefined"?APP_VERSION:""),workout_log:log});
    store.getAll().onsuccess=function(){
      const all=this.result||[];
      if(all.length>MAX_BACKUPS){
        all.sort((a,b)=>a.timestamp-b.timestamp);
        all.slice(0,all.length-MAX_BACKUPS).forEach(b=>store.delete(b.id));
      }
    };
  }).catch(()=>{});
}
function getLastBackupIDB(){return new Promise(resolve=>{openIDB().then(db=>{const tx=db.transaction(DB_STORE,"readonly");const store=tx.objectStore(DB_STORE);store.getAll().onsuccess=function(){const all=this.result||[];if(!all.length){resolve(null);return;}all.sort((a,b)=>b.timestamp-a.timestamp);resolve(all[0]);};}).catch(()=>resolve(null));});}
function clearIDBBackups(){return new Promise(resolve=>{openIDB().then(db=>{const tx=db.transaction(DB_STORE,"readwrite");const store=tx.objectStore(DB_STORE);const req=store.clear();req.onsuccess=()=>resolve(true);req.onerror=()=>resolve(false);}).catch(()=>resolve(false));});}
async function clearWorkoutHistory(){
  console.log("[GuiaTreino] clearWorkoutHistory: iniciando apagamento definitivo");
  // 1. Marca flag de deleção com timestamp ANTES de qualquer remoção. Mesmo
  //    se etapas subsequentes falharem, a flag sozinha já bloqueia o restore.
  markWorkoutLogDeleted();
  console.log("[GuiaTreino] flag workout_log_deleted_at setada =",localStorage.getItem(WORKOUT_LOG_DELETED_AT_KEY));
  // 2. Remove log principal — rastreia se falhou para informar o usuário
  let localRemoveOk=true;
  try{localStorage.removeItem(STORAGE_KEY);}catch(e){console.error("clearWorkoutHistory STORAGE_KEY",e);localRemoveOk=false;}
  // workout_sessions é derivado do log — limpa junto pra não deixar a métrica mensal órfã
  try{localStorage.removeItem("workout_sessions");}catch(e){}
  // 3. Defesa: limpa qualquer chave de backup legada/desconhecida que possa
  //    existir em localStorage. Não apaga settings nem user_id_override —
  //    só backups e flags antigas.
  LEGACY_BACKUP_KEYS.forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});
  clearSyncedIds();
  ["workout_finished","ultimo_digitado"].forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});
  // 4. Limpa backups do IndexedDB (defesa contra restore via getLastBackupIDB)
  try{await clearIDBBackups();console.log("[GuiaTreino] IndexedDB backups limpos");}catch(e){console.warn("clearIDBBackups",e);}
  // 5. Apaga na conta. Sem internet, a marca d'água vira exclusão no próximo contato.
  let cloudResult=null;
  if(getConta()){
    cloudResult=await apagaNuvem();
    if(cloudResult.ok)setDeletedIds({});
  }else try{localStorage.removeItem("conta_dono");}catch(e){}// aparelho vazio e sem conta não é mais de ninguém
  avisaLogMudou();
  return{ok:localRemoveOk,cloudResult};
}
async function resetAppData(){
  console.log("[GuiaTreino] resetAppData: iniciando wipe completo");
  // 1. Conta primeiro: sem a confirmação da nuvem, zerar aqui não apagaria lá
  if(getConta()){const r=await apagaNuvem();if(!r.ok)return r;}
  // 2. Remove os dados do app de localStorage. O login fica ("conta", "conta_dono", "sem_conta"):
  //    para sair existe o botão Sair.
  const APP_KEYS=[
    "workout_log","workout_log_deleted_at","workout_log_deleted",
    "workout_sessions","workout_backup","guia_treino_backup","workout_log_backup",
    "currentBlock","training_cycle","activeProgram","guia_treino_settings",
    "guia_user_id","guia_user_id_override","workout_synced_ids","workout_deleted_ids",
    "workout_finished","restSeconds","diet_checks","backup_exported_at","backup_notice_until",
    "workout_last_cloud_ok","trocas","coach_conversa","coach_treinos","coach_rascunho","ultimo_digitado"
  ];
  APP_KEYS.forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});
  if(!getConta())try{localStorage.removeItem("conta_dono");}catch(e){}// aparelho vazio e sem conta não é mais de ninguém
  try{sessionStorage.removeItem("__guia_restored_session");}catch(e){}
  try{sessionStorage.removeItem("__guia_restore_msg");}catch(e){}
  // 3. Re-marca a deleção APÓS limpar tudo: vira a marca d'água que descarta
  //    pra sempre qualquer série anterior a este instante, mesmo que o delete
  //    na nuvem tenha falhado (policy anon delete ausente).
  markWorkoutLogDeleted();
  console.log("[GuiaTreino] reset: flag re-setada pra bloquear cloud restore");
  // 4. IndexedDB — apaga DB inteiro
  try{
    if(window.indexedDB){
      await new Promise(resolve=>{
        const req=indexedDB.deleteDatabase(DB_NAME);
        req.onsuccess=()=>resolve();req.onerror=()=>resolve();req.onblocked=()=>resolve();
      });
      console.log("[GuiaTreino] reset: IDB deletado");
    }
  }catch(e){}
  // 5. Cache API (PWA)
  try{
    if(window.caches){
      const keys=await caches.keys();
      await Promise.all(keys.filter(k=>k.startsWith("guia-treino")).map(k=>caches.delete(k)));
      console.log("[GuiaTreino] reset: Cache API limpa");
    }
  }catch(e){}
  // 6. Service Worker
  try{
    if(navigator.serviceWorker){
      const regs=await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r=>r.unregister()));
      console.log("[GuiaTreino] reset: SW unregistered");
    }
  }catch(e){}
  return{ok:true};
}
// Backup manual. No celular abre a folha de compartilhar (Arquivos, iCloud,
// WhatsApp); onde isso não existe, baixa o arquivo.
const BACKUP_EXPORTED_KEY="backup_exported_at";
async function exportWorkoutData(){
  const app_state={};
  ["workout_sessions","guia_user_id"].forEach(k=>{const v=localStorage.getItem(k);if(v!==null){try{app_state[k]=JSON.parse(v);}catch(e){app_state[k]=v;}}});
  const data={version:APP_VERSION,exportedAt:new Date().toISOString(),workout_log:getWorkoutLog(),app_state};
  const dt=new Date();
  const nome="guia-treino-backup-"+dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0")+"-"+String(dt.getDate()).padStart(2,"0")+".json";
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const marca=()=>{try{localStorage.setItem(BACKUP_EXPORTED_KEY,String(Date.now()));}catch(e){}avisaLogMudou();};
  const file=typeof File!=="undefined"?new File([blob],nome,{type:"application/json"}):null;
  if(file&&navigator.canShare&&navigator.maxTouchPoints>0&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file],title:nome});marca();return"compartilhado";}
    catch(e){if(e&&e.name==="AbortError")return"cancelado";}
  }
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;a.download=nome;
  document.body.appendChild(a);a.click();document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  marca();
  return"baixado";
}
// Junta as séries do arquivo ao que já existe. Importar é pedido explícito de
// restauração: libera a marca d'água e as exclusões que esconderiam essas séries.
function juntaImportadas(atuais,importadas){
  const seen=new Set(atuais.map(e=>e.id));
  const novas=[];
  importadas.forEach(e=>{if(e&&e.id&&Number(e.ts)>0&&!seen.has(e.id)){seen.add(e.id);novas.push(e);}});
  return{novas,log:atuais.concat(novas).sort((a,b)=>(a.ts||0)-(b.ts||0))};
}
function importWorkoutData(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>{
      try{
        const data=JSON.parse(reader.result);
        if(!data||!Array.isArray(data.workout_log))return reject(new Error("este arquivo não é um backup do app"));
        const r=juntaImportadas(getWorkoutLog(),data.workout_log);
        const wm=getDeletionWatermark();
        if(wm&&r.novas.some(e=>Number(e.ts)<=wm))clearDeletionFlag();
        const mortos=getDeletedIds();r.novas.forEach(e=>delete mortos[e.id]);setDeletedIds(mortos);
        removeSyncedIds(r.novas.map(e=>e.id));
        if(!setWorkoutLog(r.log))return reject(new Error("sem espaço no aparelho"));
        resolve({added:r.novas.length,total:r.log.length});
      }catch(err){reject(err);}
    };
    reader.onerror=()=>reject(reader.error);
    reader.readAsText(file);
  });
}

function leJSON(k,padrao){try{const v=JSON.parse(localStorage.getItem(k));return v==null?padrao:v;}catch(e){return padrao;}}
function gravaJSON(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}
