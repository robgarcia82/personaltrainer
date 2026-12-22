// Backup na nuvem (Supabase, anon key + RLS). Opcional: o app funciona sem ele.

// ── Supabase Cloud Sync (opcional) ─────────────────────────────
// Preencha com seu projeto Supabase. A anon key é segura no
// frontend SE você ativar Row Level Security. Sem credenciais
// preenchidas, o app funciona 100% local (cache + IDB).
//
// SQL pra criar a tabela (execute no SQL Editor do Supabase):
// ─────────────────────────────────────────────────────────
// create table public.workout_logs (
//   id text primary key,
//   user_id text not null,
//   ts bigint not null,
//   date text, session text,
//   exercise_id text, exercise_name text,
//   duration integer, reps integer, pse integer,
//   carga numeric, block text,
//   set_number integer, rest_seconds integer,
//   created_at timestamptz default now()
// );
// create index workout_logs_user_ts on public.workout_logs (user_id, ts);
// alter table public.workout_logs enable row level security;
// create policy "anon read" on public.workout_logs for select using (true);
// create policy "anon insert" on public.workout_logs for insert with check (true);
// create policy "anon update" on public.workout_logs for update using (true);
// create policy "anon delete" on public.workout_logs for delete using (true);
// ─────────────────────────────────────────────────────────
const SUPABASE_URL="https://htfpzsxuoiwimnryrimc.supabase.co";
const SUPABASE_ANON_KEY="sb_publishable_ZZ-gvN6s-a03eR12vbUROA_FxF73jKZ";
// User ID base — fixo, sobrevive a limpeza de cache.
// Pode ser sobrescrito por localStorage["guia_user_id_override"]
// pra recuperar dados antigos salvos sob outro user_id.
const STABLE_USER_ID="roberto-garcia";
const USER_ID_OVERRIDE_KEY="guia_user_id_override";
// Fora do ar em localhost: o preview roda o app real, e uma série de teste
// não pode parar no histórico de verdade.
const EM_DESENVOLVIMENTO=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
function isSupabaseConfigured(){return !EM_DESENVOLVIMENTO&&!!(SUPABASE_URL&&SUPABASE_ANON_KEY);}
// Toda chamada à nuvem passa por aqui: sem timeout, uma rede que aceita a
// conexão e não responde (wifi de academia) deixa a promise pendurada.
const CLOUD_TIMEOUT_MS=12000;
function cloudFetch(url,opts){
  const ctrl=typeof AbortController!=="undefined"?new AbortController():null;
  const t=ctrl?setTimeout(()=>ctrl.abort(),CLOUD_TIMEOUT_MS):null;
  const o=Object.assign({},opts||{});
  if(ctrl)o.signal=ctrl.signal;
  return fetch(url,o).finally(()=>{if(t)clearTimeout(t);});
}
function getUserId(){
  try{const o=localStorage.getItem(USER_ID_OVERRIDE_KEY);if(o)return o;}catch(e){}
  return STABLE_USER_ID;
}
function setUserIdOverride(id){
  try{
    if(id&&id.trim()){
      localStorage.setItem(USER_ID_OVERRIDE_KEY,id.trim());
      // Mudar user_id manualmente = intenção explícita de restaurar dados
      // desse ID — libera a flag de deleção pra permitir o restore.
      clearDeletionFlag();
      clearSyncedIds();// os ids sincronizados eram do user_id anterior
      console.log("[GuiaTreino] setUserIdOverride: flag liberada (user trocou user_id)");
    }else{
      localStorage.removeItem(USER_ID_OVERRIDE_KEY);
    }
  }catch(e){}
}
// Lista user_ids distintos na nuvem (debug/diagnóstico)
async function listCloudUserIds(){
  if(!isSupabaseConfigured())return{ok:false,reason:"not_configured"};
  try{
    const res=await cloudFetch(SUPABASE_URL+"/rest/v1/workout_logs?select=user_id&limit=1000",{
      headers:{"apikey":SUPABASE_ANON_KEY,"Authorization":"Bearer "+SUPABASE_ANON_KEY}
    });
    if(!res.ok)return{ok:false,reason:"http_"+res.status,body:await res.text().catch(()=>"")};
    const rows=await res.json();
    const counts={};
    rows.forEach(r=>{if(r&&r.user_id){counts[r.user_id]=(counts[r.user_id]||0)+1;}});
    const sorted=Object.entries(counts).map(([id,n])=>({id,n})).sort((a,b)=>b.n-a.n);
    return{ok:true,users:sorted};
  }catch(e){return{ok:false,reason:"network",error:e.message};}
}
function entryToRow(e,userId){return{
  id:String(e.id),user_id:userId,ts:Number(e.ts)||0,
  date:e.date||null,session:e.session||null,
  exercise_id:e.exerciseId!=null?String(e.exerciseId):null,
  exercise_name:e.exerciseName||null,
  duration:Math.round(Number(e.duration)||0),reps:Number(e.reps)||0,// coluna integer: decimal faz o push inteiro falhar
  pse:Number(e.pse)||0,
  carga:Number(e.carga)||0,block:e.block||null,
  set_number:Number(e.setNumber)||0,rest_seconds:Number(e.restSeconds)||0
};}
function rowToEntry(r){
  const eid=r.exercise_id;
  const eidNum=eid!=null&&!isNaN(Number(eid))?Number(eid):eid;
  return{
    id:r.id,ts:Number(r.ts)||0,date:r.date,session:r.session,
    exerciseId:eidNum,exerciseName:r.exercise_name,
    duration:r.duration,reps:r.reps,pse:r.pse,
    carga:Number(r.carga)||0,block:r.block,
    setNumber:r.set_number,restSeconds:r.rest_seconds
  };
}
// Ids já confirmados na nuvem. Sem isto o push mandava o log INTEIRO a cada
// série salva: com um ano de treino são ~950KB por série, na rede da academia.
const SYNCED_IDS_KEY="workout_synced_ids";
function getSyncedIds(){
  try{const r=localStorage.getItem(SYNCED_IDS_KEY);const a=r?JSON.parse(r):[];return new Set(Array.isArray(a)?a:[]);}
  catch(e){return new Set();}
}
function addSyncedIds(ids){
  try{
    const set=getSyncedIds();
    ids.forEach(id=>set.add(id));
    localStorage.setItem(SYNCED_IDS_KEY,JSON.stringify(Array.from(set)));
  }catch(e){}
}
function removeSyncedIds(ids){
  try{const set=getSyncedIds();ids.forEach(id=>set.delete(id));localStorage.setItem(SYNCED_IDS_KEY,JSON.stringify(Array.from(set)));}catch(e){}
}
function clearSyncedIds(){try{localStorage.removeItem(SYNCED_IDS_KEY);}catch(e){}}
// full=true refaz o push completo (boot e "Sincronizar agora"), que é a rede
// de segurança caso a lista local de ids sincronizados se perca.
async function syncWorkoutLogToCloud(full){
  if(!isSupabaseConfigured())return{ok:false,reason:"not_configured"};
  await enviaExclusoes();
  const userId=getUserId();
  const log=getWorkoutLog();
  if(log.length===0)return{ok:true,pushed:0};
  const jaSincronizados=full?new Set():getSyncedIds();
  const pendentes=log.filter(e=>e&&e.id&&!jaSincronizados.has(String(e.id)));
  if(pendentes.length===0)return{ok:true,pushed:0,skipped:log.length};
  const rows=pendentes.map(e=>entryToRow(e,userId));
  try{
    const res=await cloudFetch(SUPABASE_URL+"/rest/v1/workout_logs",{
      method:"POST",
      headers:{"apikey":SUPABASE_ANON_KEY,"Authorization":"Bearer "+SUPABASE_ANON_KEY,
        "Content-Type":"application/json","Prefer":"resolution=merge-duplicates,return=minimal"},
      body:JSON.stringify(rows)
    });
    if(!res.ok)return{ok:false,reason:"http_"+res.status,body:await res.text().catch(()=>"")};
    addSyncedIds(rows.map(r=>r.id));// só marca depois do 200: falha reenvia
    marcaNuvemOk();
    return{ok:true,pushed:rows.length};
  }catch(e){return{ok:false,reason:"network",error:e.message};}
}
// Apaga na nuvem as séries excluídas no aparelho. O que falhar fica pendente e
// é tentado de novo no próximo envio.
async function enviaExclusoes(){
  const mortos=getDeletedIds();
  const pendentes=Object.keys(mortos).filter(id=>!mortos[id]);
  for(const id of pendentes){
    try{
      const res=await cloudFetch(SUPABASE_URL+"/rest/v1/workout_logs?id=eq."+encodeURIComponent(id)+"&user_id=eq."+encodeURIComponent(getUserId()),{
        method:"DELETE",
        headers:{"apikey":SUPABASE_ANON_KEY,"Authorization":"Bearer "+SUPABASE_ANON_KEY,"Prefer":"return=minimal"}
      });
      if(!res.ok)return;
      const atual=getDeletedIds();if(id in atual){atual[id]=true;setDeletedIds(atual);}
    }catch(e){return;}
  }
}
// Paginado: antes era um único limit=10000 com order=ts.asc, então passando
// de 10k séries (~2,7 anos no ritmo de 4x/semana) o corte descartava
// justamente as MAIS RECENTES, sem avisar.
const CLOUD_PAGE=2000,CLOUD_MAX_PAGES=25;
async function fetchWorkoutLogFromCloud(){
  if(!isSupabaseConfigured())return{ok:false,reason:"not_configured",entries:[]};
  const userId=getUserId();
  const base=SUPABASE_URL+"/rest/v1/workout_logs?user_id=eq."+encodeURIComponent(userId)+"&order=ts.asc";
  const entries=[];
  try{
    for(let page=0;page<CLOUD_MAX_PAGES;page++){
      const res=await cloudFetch(base+"&limit="+CLOUD_PAGE+"&offset="+(page*CLOUD_PAGE),{
        headers:{"apikey":SUPABASE_ANON_KEY,"Authorization":"Bearer "+SUPABASE_ANON_KEY}
      });
      if(!res.ok)return{ok:false,reason:"http_"+res.status,entries:[]};
      const rows=await res.json();
      rows.forEach(r=>entries.push(rowToEntry(r)));
      if(rows.length<CLOUD_PAGE){marcaNuvemOk();return{ok:true,entries:entries};}
    }
    // Chegou no teto de páginas: melhor avisar do que fingir que veio tudo.
    console.warn("[GuiaTreino] fetch parou em "+entries.length+" séries (teto de páginas)");
    return{ok:true,entries:entries,truncated:true};
  }catch(e){return{ok:false,reason:"network",error:e.message,entries:[]};}
}
// Apaga TODAS as linhas do usuário corrente no Supabase. Requer policy
// "anon delete" ativa no projeto:
//   create policy "anon delete" on public.workout_logs for delete using (true);
// Se a policy não existir, retorna http_401/403 — best-effort, não bloqueia
// a remoção local. A flag workout_log_deleted ainda impede restore.
async function deleteCloudUserLog(){
  if(!isSupabaseConfigured())return{ok:false,reason:"not_configured"};
  const userId=getUserId();
  try{
    const res=await cloudFetch(SUPABASE_URL+"/rest/v1/workout_logs?user_id=eq."+encodeURIComponent(userId),{
      method:"DELETE",
      headers:{"apikey":SUPABASE_ANON_KEY,"Authorization":"Bearer "+SUPABASE_ANON_KEY,"Prefer":"return=minimal"}
    });
    if(!res.ok)return{ok:false,reason:"http_"+res.status,body:await res.text().catch(()=>"")};
    return{ok:true};
  }catch(e){return{ok:false,reason:"network",error:e.message};}
}
function mergeWorkoutLogs(local,remote){
  const seen=new Set();const merged=[];
  local=dropApagados(local);remote=dropApagados(remote);// nada anterior à deleção volta
  (local||[]).forEach(e=>{if(e&&e.id&&!seen.has(e.id)){seen.add(e.id);merged.push(e);}});
  (remote||[]).forEach(e=>{if(e&&e.id&&!seen.has(e.id)){seen.add(e.id);merged.push(e);}});
  merged.sort((a,b)=>(a.ts||0)-(b.ts||0));
  return normalizeCloneIds(merged).log;// normaliza ids de clone vindos da nuvem/IDB
}
async function syncBidirectional(){
  if(!isSupabaseConfigured())return{ok:false,reason:"not_configured"};
  // Defesa #2: se flag setada, NÃO restaura da nuvem nem escreve em local.
  // Botão "Sincronizar agora" no Coach é o único trigger desta função.
  const remote=await fetchWorkoutLogFromCloud();
  if(!remote.ok)return remote;
  const local=getWorkoutLog();
  const merged=mergeWorkoutLogs(local,remote.entries);
  if(merged.length!==local.length){
    try{gravaLogRestaurado(merged);saveBackupIDB(merged);}catch(e){return{ok:false,reason:"storage_full"};}
  }
  const push=await syncWorkoutLogToCloud(true);// completo: é o botão de reconciliar
  if(!push.ok)return push;// antes dizia "Sincronizado" mesmo com o envio recusado
  return{ok:true,fetched:remote.entries.length,merged:merged.length,pushed:push.pushed||0};
}
// Debounce do push após salvar série; primeira chamada após boot
// é imediata pra garantir replicação rápida em caso de fechamento.
let _syncTimer=null;
let _syncedOnceThisSession=false;
window._lastSyncResult=null;
function _scheduleSync(){
  if(!isSupabaseConfigured())return;
  clearTimeout(_syncTimer);
  const delay=_syncedOnceThisSession?1200:0;
  _syncTimer=setTimeout(()=>{
    syncWorkoutLogToCloud().then(r=>{
      window._lastSyncResult=r;
      if(!r.ok)console.warn("Push Supabase:",r);
      else{console.log("Push Supabase OK ("+r.pushed+")");_syncedOnceThisSession=true;}
    });
  },delay);
}
// Último contato bem-sucedido com a nuvem. Sem isto, silenciar as falhas de
// rede esconderia um backup quebrado: o app fica meses sem replicar e nada
// na tela diz isso.
const LAST_CLOUD_OK_KEY="workout_last_cloud_ok";
function marcaNuvemOk(){try{localStorage.setItem(LAST_CLOUD_OK_KEY,String(Date.now()));}catch(e){}}
function getUltimoContatoNuvem(){
  try{return Number(localStorage.getItem(LAST_CLOUD_OK_KEY)||0);}catch(e){return 0;}
}
const BACKUP_ATRASADO_MS=3*86400000;
let _nuvemTentada=false;// antes da 1ª tentativa ainda não dá pra dizer que parou
// Situação do backup, para Ajustes e para o aviso da Home.
function situacaoNuvem(agora){
  agora=agora||Date.now();
  const temTreino=getWorkoutLog().length>0;
  const ultimo=getUltimoContatoNuvem();
  let exportado=0;try{exportado=Number(localStorage.getItem(BACKUP_EXPORTED_KEY)||0);}catch(e){}
  const parada=isSupabaseConfigured()&&(ultimo===0||agora-ultimo>BACKUP_ATRASADO_MS);
  return{ligada:isSupabaseConfigured(),ultimo,exportado,parada,
    emRisco:_nuvemTentada&&temTreino&&parada&&agora-exportado>14*86400000};
}
const MOTIVO_NUVEM={network:"sem resposta do servidor",not_configured:"desligada neste endereço",storage_full:"o aparelho está sem espaço"};
function motivoNuvem(r){const m=String((r&&r.reason)||"");return MOTIVO_NUVEM[m]||(m.indexOf("http_")===0?"o servidor recusou (erro "+m.slice(5)+")":"falha desconhecida");}

// Abertura do app: normaliza ids antigos, restaura do IndexedDB se o log local
// sumiu e concilia com a nuvem. A tela se atualiza sozinha (avisaLogMudou).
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
    if(!isSupabaseConfigured())return;
    const remote=await fetchWorkoutLogFromCloud();
    _nuvemTentada=true;
    if(!remote.ok){console.warn("[GuiaTreino] nuvem:",remote);avisaLogMudou();return;}
    // Relê o log depois da espera: uma série salva durante o fetch (até 12s)
    // era sobrescrita quando a mesclagem usava a leitura feita antes dele.
    const local=getWorkoutLog();
    const merged=mergeWorkoutLogs(local,remote.entries);
    if(merged.length>local.length){
      gravaLogRestaurado(merged);saveBackupIDB(merged);
      toast((merged.length-local.length)+" séries recuperadas da nuvem.");
    }
    window._lastSyncResult=await syncWorkoutLogToCloud(true);
    avisaLogMudou();
  }catch(e){console.error("autoRestoreAndSync",e);}
}
