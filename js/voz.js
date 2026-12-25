// Voz: a pessoa fala e o próprio navegador transcreve (SpeechRecognition). Nenhum áudio passa pelo nosso servidor.
// No iPhone com o app na tela de início há versões em que o microfone nunca responde, sem erro nenhum.
// Por isso o vigia: se nada acontece, avisa e indica o microfone do teclado.
const _Escuta=typeof window!=="undefined"&&(window.SpeechRecognition||window.webkitSpeechRecognition);
const temVoz=()=>!!_Escuta;
const _noIphone=/iP(hone|ad|od)/.test(navigator.userAgent||"")||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const ERROS_VOZ={
  bloqueado:"O microfone está bloqueado para este app. Libere nos ajustes do celular, ou use o microfone do teclado.",
  mudo:"O microfone não abriu aqui. Toque no campo e use o microfone do teclado.",
  silencio:_noIphone?"Não ouvi nada. Tente de novo. Se repetir, feche e abra o app, ou use o microfone do teclado.":"Não ouvi nada. Tente de novo, ou use o microfone do teclado.",
  rede:"A transcrição precisa de internet. Tente de novo quando ela voltar."
};
const _ERRO_VOZ={"not-allowed":"bloqueado","service-not-allowed":"mudo","audio-capture":"mudo","language-not-supported":"mudo","no-speech":"silencio",network:"rede"};
// Defeito do iOS (bugs.webkit.org 321436): depois de uma escuta cortada com stop() ou abort(), as próximas abrem
// e não ouvem nada. O que funcionou para quem relatou: uma frase falada antes de cada escuta, e nunca cortar.
// Por isso, no iPhone, o Coach diz "Pode falar" e a escuta antiga termina sozinha; o corte só vem se ela passar de 8 s.
let _aberta=null,_aoLiberar=null,_frase=null;// _frase fica guardada: solta, o iOS às vezes não avisa que terminou
const _libera=r=>{if(_aberta!==r)return;_aberta=null;const f=_aoLiberar;_aoLiberar=null;if(f)f();};
const _corta=r=>{if(_aberta!==r)return;try{r.abort();}catch(_){}setTimeout(()=>_libera(r),400);};
function _falaAntes(segue){
  const s=window.speechSynthesis;if(!_noIphone||!s||!window.SpeechSynthesisUtterance)return segue();
  let foi=false;const vai=()=>{if(foi)return;foi=true;clearTimeout(limite);segue();},limite=setTimeout(vai,3500);
  try{
    if(s.speaking||s.pending)s.cancel();
    _frase=new window.SpeechSynthesisUtterance("Pode falar");_frase.lang="pt-BR";_frase.onend=_frase.onerror=vai;s.speak(_frase);
  }catch(_){vai();}
}
// aoOuvir(texto) a cada pedaço ("" quando o microfone abre), aoFim(texto) uma vez só, ou aoErro(qual)
function escutaVoz({aoOuvir,aoFim,aoErro}){
  let texto="",acabou=false,abriu=false,vigia=0;const r=new _Escuta();
  r.lang="pt-BR";r.interimResults=true;r.continuous=false;r.maxAlternatives=1;
  const fecha=(erro,calado,ja)=>{
    if(acabou)return;acabou=true;clearTimeout(vigia);
    if(_noIphone&&!erro&&!ja)setTimeout(()=>_corta(r),8000);else _corta(r);
    if(!calado)erro?aoErro(erro):aoFim(texto);
  };
  const espera=(ms,faz)=>{clearTimeout(vigia);vigia=setTimeout(faz,ms);},fim=()=>fecha(texto?"":"silencio");
  const para=()=>{if(acabou)return;if(_noIphone)return fim();try{r.stop();}catch(_){}espera(1500,fim);};// há versões que não avisam o fim
  const abre=()=>{if(acabou||abriu)return;abriu=true;aoOuvir("");espera(9000,()=>fecha("silencio"));};
  r.onstart=r.onaudiostart=abre;
  r.onresult=e=>{
    if(acabou)return;abriu=true;
    texto=Array.from(e.results).map(x=>x[0].transcript.trim()).filter(Boolean).join(" ");
    if(texto){aoOuvir(texto);espera(2200,para);}// parou de falar
  };
  // há navegador sem o serviço, que culpa a rede
  r.onerror=e=>{if(e.error!=="aborted"||!texto)fecha(texto?"":e.error==="network"&&navigator.onLine!==false?"mudo":_ERRO_VOZ[e.error]||"mudo");};
  r.onend=()=>{_libera(r);fecha(texto?"":abriu?"silencio":"mudo");};
  const comeca=()=>{
    if(acabou)return;
    if(_aberta){_aoLiberar=comeca;return;}// a escuta anterior ainda está terminando
    _aberta=r;espera(10000,()=>fecha("mudo"));// dá tempo de responder ao pedido de permissão
    try{r.start();}catch(_){fecha("mudo");}
  };
  _falaAntes(comeca);
  return{para,cancela:ja=>{fecha("",true,ja);if(_noIphone&&window.speechSynthesis)window.speechSynthesis.cancel();}};
}
