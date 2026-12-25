// Conta: login com Google pelo Supabase Auth (OAuth com PKCE), sem biblioteca.
// O app nunca vê a senha: ela é digitada na página do Google.
const CONTA_KEY="conta",VERIFICADOR_KEY="conta_pkce",SEM_CONTA_KEY="sem_conta",DONO_KEY="conta_dono";
const EM_DESENVOLVIMENTO=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const _guarda={
  le(k){try{return localStorage.getItem(k);}catch(e){return null;}},
  poe(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}},
  tira(k){try{localStorage.removeItem(k);}catch(e){}}
};
function nuvemConfigurada(){return !!(NUVEM_URL&&NUVEM_CHAVE);}
// {uid,email,nome,acesso,renova,expira,expirada}
function getConta(){try{return JSON.parse(_guarda.le(CONTA_KEY))||null;}catch(e){return null;}}
function _gravaConta(c){c?_guarda.poe(CONTA_KEY,JSON.stringify(c)):_guarda.tira(CONTA_KEY);avisaLogMudou();}
function getDono(){try{return JSON.parse(_guarda.le(DONO_KEY))||null;}catch(e){return null;}}
function usaSemConta(){return _guarda.le(SEM_CONTA_KEY)==="1";}
// Sem nuvem configurada não há login para oferecer: o app publicado abre direto.
function mostraEntrada(){return !getConta()&&!usaSemConta()&&(nuvemConfigurada()||EM_DESENVOLVIMENTO);}

const _b64url=b=>btoa(String.fromCharCode.apply(null,new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
async function entrarComGoogle(){
  if(!nuvemConfigurada())throw new Error("O login ainda não foi ligado neste app.");
  if(navigator.onLine===false)throw new Error("Você está sem internet. Conecte-se para entrar.");
  const verificador=_b64url(crypto.getRandomValues(new Uint8Array(42)));
  const desafio=_b64url(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verificador)));
  if(!_guarda.poe(VERIFICADOR_KEY,verificador))throw new Error("O navegador não deixou salvar o login. Saia da navegação privada e tente de novo.");
  const q=new URLSearchParams({provider:"google",redirect_to:location.origin+location.pathname,code_challenge:desafio,code_challenge_method:"s256",prompt:"select_account"});
  location.assign(NUVEM_URL+"/auth/v1/authorize?"+q);
}
function _pedeToken(tipo,corpo){
  return cloudFetch(NUVEM_URL+"/auth/v1/token?grant_type="+tipo,{method:"POST",headers:{apikey:NUVEM_CHAVE,"Content-Type":"application/json"},body:JSON.stringify(corpo)});
}
function _daResposta(j){
  const m=j.user.user_metadata||{};
  return{comPerfil:true,uid:j.user.id,email:j.user.email||"",nome:m.full_name||m.name||"",acesso:j.access_token,renova:j.refresh_token,expira:Date.now()+(Number(j.expires_in)||3600)*1000};
}
// Volta do Google? (?code=… ou ?error=…)
function voltandoDoLogin(){const q=new URLSearchParams(location.search);return q.has("code")||q.has("error");}
async function concluiLogin(){
  const q=new URLSearchParams(location.search),code=q.get("code"),verificador=_guarda.le(VERIFICADOR_KEY);
  history.replaceState(null,"",location.pathname+"#/");// o código não fica no endereço nem no histórico
  _guarda.tira(VERIFICADOR_KEY);
  if(!code)throw new Error(q.get("error")==="access_denied"?"Você cancelou a entrada.":"O Google não concluiu a entrada. Tente de novo.");
  if(!verificador)throw new Error("A entrada começou em outra janela. Tente de novo por aqui.");
  let r;
  try{r=await _pedeToken("pkce",{auth_code:code,code_verifier:verificador});}
  catch(e){throw new Error("A internet caiu durante a entrada. Tente de novo.");}
  if(!r.ok)throw new Error("O servidor não aceitou a entrada. Tente de novo.");
  const j=await r.json(),nova=_daResposta(j),perfil=(j.user.user_metadata||{}).perfil,dono=getDono();
  // Os treinos de uma pessoa nunca sobem para a conta de outra
  if(dono&&dono.uid!==nova.uid&&getWorkoutLog().length)
    throw new Error("Este aparelho guarda treinos de "+dono.email+". Entre com essa conta.");
  if(!dono||dono.uid!==nova.uid)_assumeDono(nova);
  _guarda.tira(SEM_CONTA_KEY);
  const veio=recebePerfil(perfil,true);
  _gravaConta(nova);
  return Object.assign({perfilDaConta:veio},nova);
}
// Primeira entrada neste aparelho: as marcas de exclusão antigas valiam só
// aqui e não podem apagar o que outro aparelho já guardou na conta.
function _assumeDono(c){
  const log=getWorkoutLog();
  clearDeletionFlag();setDeletedIds({});clearSyncedIds();
  if(log.length)gravaLogRestaurado(log);else _guarda.tira(STORAGE_KEY);
  _guarda.poe(DONO_KEY,JSON.stringify({uid:c.uid,email:c.email}));
}
// Token válido, renovado quando falta 1 minuto. null = precisa entrar de novo.
let _renovando=null;
async function tokenDeAcesso(){
  const c=getConta();
  if(!c||c.expirada)return null;
  if(c.expira-Date.now()>60000)return c.acesso;
  if(!_renovando)_renovando=(navigator.locks?navigator.locks.request("guia-conta",_renova):_renova()).finally(()=>{_renovando=null;});
  return _renovando;
}
async function _renova(){
  const c=getConta();// outra aba pode ter renovado enquanto esperávamos
  if(!c||c.expirada)return null;
  if(c.expira-Date.now()>60000)return c.acesso;
  const r=await _pedeToken("refresh_token",{refresh_token:c.renova});
  if(getConta()===null)return null;// saiu no meio
  if(r.status>=400&&r.status<500&&r.status!==408&&r.status!==429){
    // Recusa definitiva. O app segue aberto (pode ser no meio do treino) e Ajustes pede para entrar de novo.
    _gravaConta(Object.assign({},c,{expirada:true}));return null;
  }
  if(!r.ok)throw new Error("http_"+r.status);
  const j=await r.json(),nova=_daResposta(j);
  if(lePerfil())recebePerfil((j.user.user_metadata||{}).perfil,false);// refez as perguntas em outro aparelho
  _gravaConta(nova);
  return nova.acesso;
}
function ficaSemConta(){_guarda.poe(SEM_CONTA_KEY,"1");avisaLogMudou();}
function abreEntrada(){_guarda.tira(SEM_CONTA_KEY);avisaLogMudou();}
// Sair limpa o aparelho, mas só depois de a nuvem confirmar que tem tudo.
async function sairDaConta(){
  const r=await sincroniza();
  if(!r.ok||temPendencias()||perfilPendente())return{ok:false,reason:r.reason||"network"};
  const c=getConta();
  if(c)cloudFetch(NUVEM_URL+"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:NUVEM_CHAVE,Authorization:"Bearer "+c.acesso}}).catch(()=>{});
  await clearIDBBackups();
  [STORAGE_KEY,"workout_sessions","workout_finished",SYNCED_IDS_KEY,DELETED_IDS_KEY,WORKOUT_LOG_DELETED_AT_KEY,LAST_CLOUD_OK_KEY,DONO_KEY,SEM_CONTA_KEY,"trocas","aparelhos_fotos"].forEach(_guarda.tira);
  limpaConversa();tiraPerfil();
  _gravaConta(null);
  return{ok:true};
}
