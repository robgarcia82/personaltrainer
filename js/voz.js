// Voz: a pessoa fala e o próprio navegador transcreve (SpeechRecognition). Nenhum áudio passa pelo nosso servidor.
// No iPhone com o app na tela de início há versões em que o microfone nunca responde, sem erro nenhum.
// Por isso o vigia: se nada acontece, avisa e indica o microfone do teclado.
const _Escuta=typeof window!=="undefined"&&(window.SpeechRecognition||window.webkitSpeechRecognition);
const temVoz=()=>!!_Escuta;
const ERROS_VOZ={
  bloqueado:"O microfone está bloqueado para este app. Libere nos ajustes do celular, ou use o microfone do teclado.",
  mudo:"O microfone não abriu aqui. Toque no campo e use o microfone do teclado.",
  silencio:"Não ouvi nada. Tente de novo, ou use o microfone do teclado.",
  rede:"A transcrição precisa de internet. Tente de novo quando ela voltar."
};
const _ERRO_VOZ={"not-allowed":"bloqueado","service-not-allowed":"mudo","audio-capture":"mudo","language-not-supported":"mudo","no-speech":"silencio",network:"rede"};
// aoOuvir(texto) a cada pedaço ("" quando o microfone abre), aoFim(texto) uma vez só, ou aoErro(qual)
function escutaVoz({aoOuvir,aoFim,aoErro}){
  let texto="",acabou=false,vigia=0;const r=new _Escuta();
  r.lang="pt-BR";r.interimResults=true;r.continuous=false;r.maxAlternatives=1;
  const fecha=(erro,calado)=>{
    if(acabou)return;acabou=true;clearTimeout(vigia);
    if(erro||calado)try{r.abort();}catch(_){}
    if(!calado)erro?aoErro(erro):aoFim(texto);
  };
  const espera=(ms,faz)=>{clearTimeout(vigia);vigia=setTimeout(faz,ms);};
  const para=()=>{if(acabou)return;try{r.stop();}catch(_){}espera(1500,()=>fecha(texto?"":"silencio"));};// há versões que não avisam o fim
  let abriu=false;const abre=()=>{if(acabou||abriu)return;abriu=true;aoOuvir("");espera(9000,()=>fecha("silencio"));};
  r.onstart=r.onaudiostart=abre;
  r.onresult=e=>{
    if(acabou)return;abriu=true;
    texto=Array.from(e.results).map(x=>x[0].transcript.trim()).filter(Boolean).join(" ");
    if(texto){aoOuvir(texto);espera(2200,para);}// parou de falar
  };
  // há navegador sem o serviço, que culpa a rede
  r.onerror=e=>{if(e.error!=="aborted"||!texto)fecha(texto?"":e.error==="network"&&navigator.onLine!==false?"mudo":_ERRO_VOZ[e.error]||"mudo");};
  r.onend=()=>fecha(texto?"":abriu?"silencio":"mudo");
  espera(10000,()=>fecha("mudo"));// dá tempo de responder ao pedido de permissão
  try{r.start();}catch(_){fecha("mudo");}
  return{para,cancela:()=>fecha("",true)};
}
