// Série com a câmera: a pessoa apoia o celular, o app acha o corpo dela, conta as repetições em voz alta e
// corrige durante a série. Tudo é calculado no aparelho: o vídeo não é gravado nem enviado.
// O reconhecedor (MediaPipe, pasta visao/) só é baixado no primeiro uso e fica guardado como os vídeos.
const _VISAO="visao/1.5.0/",_PESO_VISAO=19.92e6;
const _temCamera=()=>!!(typeof navigator!=="undefined"&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.WebAssembly);
const useCameraLigada=()=>{const[v,setV]=useTexto("camera_na_serie","sim",["sim","nao"]);return[v==="sim",x=>setV(x?"sim":"nao")];};
const _olho={pronto:null,feito:0,solta:0};
async function _baixa(arq,anda){
  const r=await pega(_VISAO+arq);
  if(!r.body||!r.body.getReader){const b=await r.arrayBuffer();anda(b.byteLength);return new Uint8Array(b);}
  const l=r.body.getReader(),partes=[];let n=0;
  for(;;){const{done,value}=await l.read();if(done)break;partes.push(value);n+=value.length;anda(value.length);}
  const t=new Uint8Array(n);let p=0;partes.forEach(x=>{t.set(x,p);p+=x.length;});return t;
}
function abreOlho(){
  clearTimeout(_olho.solta);
  if(!_olho.pronto){
    _olho.feito=0;const anda=n=>{_olho.feito=Math.min(1,_olho.feito+n/_PESO_VISAO);};
    _olho.pronto=(async()=>{
      const[wasm,modelo]=await Promise.all([_baixa("vision_wasm_internal.wasm",anda),_baixa("pose_landmarker_lite.task",anda),pega(_VISAO+"vision_wasm_internal.js"),pega(_VISAO+"vision_bundle.mjs")]);
      const url=f=>new URL(_VISAO+f,document.baseURI).href,{PoseLandmarker}=await import(url("vision_bundle.mjs"));
      const binario=URL.createObjectURL(new Blob([wasm],{type:"application/wasm"}));
      try{return await PoseLandmarker.createFromOptions({wasmLoaderPath:url("vision_wasm_internal.js"),wasmBinaryPath:binario},{baseOptions:{modelAssetBuffer:modelo,delegate:"CPU"},runningMode:"VIDEO",numPoses:1});}
      finally{URL.revokeObjectURL(binario);}
    })();
    _olho.pronto.catch(()=>{_olho.pronto=null;});
  }
  return _olho.pronto;
}
// Ocupa memória: fica para as próximas séries e sai depois de um tempo sem uso
function largaOlho(){clearTimeout(_olho.solta);_olho.solta=setTimeout(()=>{const p=_olho.pronto;_olho.pronto=null;if(p)p.then(o=>o.close(),()=>{});},6*60000);}

// ── Voz ──
// O iPhone só deixa falar depois de um toque: a primeira frase sai no toque em "Começar série"
let _dita=null;
const _vozLigada=()=>{const v=_guarda.le("camera_voz");return v!=="nao";};
function dizAlto(texto,espera){
  const s=window.speechSynthesis;if(!s||!window.SpeechSynthesisUtterance||!_vozLigada())return;
  try{
    if(s.speaking||s.pending){if(espera)return;s.cancel();}
    const u=_dita=new window.SpeechSynthesisUtterance(texto);u.lang="pt-BR";u.rate=1.12;
    const v=s.getVoices().find(x=>/^pt[-_]BR/i.test(x.lang));if(v)u.voice=v;
    s.speak(u);
  }catch(_){}
}
const calaAlto=()=>{try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(_){}};
// Dentro do toque: já pede a posição, enquanto a câmera abre
const chamaCamera=c=>dizAlto("Apoie o celular e fique "+VISTAS_CAMERA[c.vista]+".");

const ERROS_CAMERA={
  negada:["A câmera está bloqueada","Libere a câmera para este app nos ajustes do celular e tente de novo."],
  sem:["Não encontrei a câmera","Ela pode estar em uso por outro app. Feche o outro app e tente de novo."],
  rede:["Falta baixar a câmera inteligente","Isso acontece só na primeira vez e precisa de internet."],
  parada:["A câmera não respondeu","Feche o app, abra de novo e tente outra vez."],
  falhou:["A câmera inteligente não abriu","Tente de novo, ou faça esta série sem ela."]
};
// Liga a câmera e entrega cada quadro lido. Devolve como desligar
function ligaCamera(video,{quadro,abriu,erro}){
  let vivo=true,fluxo=null,olho=null,pedido=0,ultimo=0,relogio=0,vigia=0,t0=0;
  const para=()=>{if(fluxo)fluxo.getTracks().forEach(x=>{x.onended=null;x.stop();});fluxo=null;video.srcObject=null;};
  const falha=q=>{if(!vivo)return;vivo=false;clearTimeout(pedido);clearTimeout(vigia);para();erro(q);};
  const abre=async()=>{
    let f;
    try{f=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:"user",width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}});}
    catch(e){return falha(e.name==="NotAllowedError"||e.name==="SecurityError"?"negada":"sem");}
    if(!vivo)return f.getTracks().forEach(x=>x.stop());
    fluxo=f;f.getVideoTracks()[0].onended=()=>{if(!document.hidden)falha("sem");};
    video.muted=true;video.srcObject=f;video.play().catch(()=>{});
    clearTimeout(vigia);vigia=setTimeout(()=>{if(!video.videoWidth)falha("parada");},9000);
  };
  const passo=()=>{
    if(!vivo)return;pedido=setTimeout(passo,12);
    const agora=performance.now();
    if(!olho||!fluxo||video.readyState<2||video.currentTime===ultimo||agora-relogio<45)return;
    ultimo=video.currentTime;relogio=agora;t0=Math.max(t0+1,agora);
    let r;try{r=olho.detectForVideo(video,t0);}catch(e){_olho.pronto=null;return falha("falhou");}
    quadro(agora,r.landmarks[0],r.worldLandmarks[0],video.videoWidth,video.videoHeight);
  };
  // Saiu do app: a câmera para. Voltou: abre de novo
  const volta=()=>{if(!vivo)return;if(document.hidden)para();else if(!fluxo)abre();};
  document.addEventListener("visibilitychange",volta);
  abre();
  abreOlho().then(o=>{olho=o;if(vivo)abriu();},e=>falha(navigator.onLine===false||/fetch|load failed|network|\d{3}$/i.test(String(e&&e.message))?"rede":"falhou"));
  pedido=setTimeout(passo,12);// relógio próprio: a animação da tela é desacelerada no modo de pouca energia
  return()=>{vivo=false;clearTimeout(pedido);clearTimeout(vigia);document.removeEventListener("visibilitychange",volta);para();largaOlho();};
}
// O esqueleto por cima da pessoa: branco, e o membro que trabalha vai ficando verde até o ponto mais alto
function _desenhaCorpo(cv,pts,c,s,larg,alt,lado){
  if(cv.width!==larg||cv.height!==alt){cv.width=larg;cv.height=alt;}
  const g=cv.getContext("2d");g.clearRect(0,0,larg,alt);if(!pts)return;
  const ve=i=>pts[i].visibility==null||pts[i].visibility>_VE,k=larg/480,forte=new Set(_JUNTAS[c.junta].filter(p=>p!=="quadril"||c.junta!=="ombro").flatMap(p=>lado==null?_PONTOS_DE[p]:[_PONTOS_DE[p][lado]]));
  const cor=v=>"rgb("+Math.round(255-57*v)+",255,"+Math.round(255-255*v)+")";
  g.lineCap="round";
  OSSOS.forEach(([a,b])=>{if(!ve(a)||!ve(b))return;const t=forte.has(a)&&forte.has(b)&&b-a>1;
    g.lineWidth=(t?6:3.5)*k;g.strokeStyle=t?cor(s):"rgba(255,255,255,.6)";g.beginPath();g.moveTo(pts[a].x*larg,pts[a].y*alt);g.lineTo(pts[b].x*larg,pts[b].y*alt);g.stroke();});
  forte.forEach(i=>{if(!ve(i))return;g.fillStyle="#fff";g.beginPath();g.arc(pts[i].x*larg,pts[i].y*alt,5*k,0,7);g.fill();});
}

// A tela da série com a câmera. `terminou(segundos, execucao)` como no cronômetro; `semCamera` volta para ele
function EmSerieCamera({ex,c,n,planejadas,sug,terminou,semCamera,cancela}){
  const video=useRef(null),tela=useRef(null),barra=useRef(null),leitor=useRef(null),abriu=useRef(Date.now()),estado=useRef({bom:0,fase:"posicao"});
  const[fase,setFase]=useState("abrindo"),[falta,setFalta]=useState(""),[reps,setReps]=useState(0),[toque,setToque]=useState(null),[erro,setErro]=useState(""),[some,setSome]=useState(false),[vez,setVez]=useState(0),[voz,setVoz]=useState(_vozLigada),[pct,setPct]=useState(0);
  const alvo=sug.rMax||0;
  useEffect(()=>{
    setErro("");setFase("abrindo");const e=estado.current={bom:0,fase:"posicao",falta:"",disse:0,some:0};leitor.current=null;
    const barraDaCarga=setInterval(()=>setPct(Math.floor(_olho.feito*100)),200);
    const desliga=ligaCamera(video.current,{
      abriu:()=>{clearInterval(barraDaCarga);setFase("posicao");},
      erro:q=>{clearInterval(barraDaCarga);calaAlto();setErro(q);},
      quadro:(t,pts,mundo,larg,alt)=>{
        if(e.fase==="posicao"){
          const f=enquadra(c,pts,larg,alt);
          if(tela.current)_desenhaCorpo(tela.current,pts,c,0,larg,alt);
          if(f){e.bom=0;if(f!==e.falta){e.falta=f;e.desde=t;setFalta(f);}else if(t-e.desde>2500&&t-e.disse>7000){e.disse=t;dizAlto(f,true);}return;}
          e.bom=e.bom||t;if(e.falta){e.falta="";setFalta("");}
          if(t-e.bom<1300)return;
          e.fase="contando";leitor.current=abreLeitor(c);setFase("contando");vibra(60);dizAlto("Pode começar.");return;
        }
        const r=leitor.current.quadro(t,pts,mundo,larg,alt);
        if(tela.current)_desenhaCorpo(tela.current,r.visivel?pts:null,c,r.s,larg,alt,r.lado);
        if(barra.current)barra.current.style.transform="scaleY("+r.s.toFixed(3)+")";
        if(!r.visivel){e.some=e.some||t;if(t-e.some>1500)setSome(true);}else if(e.some){e.some=0;setSome(false);}
        // Foi e voltou sem completar: não conta, e a pessoa precisa saber por quê
        if(r.quase){setToque({k:t,bom:false,texto:c.curta});dizAlto("Essa não contou. "+c.curta+".");}
        if(!r.rep)return;
        setReps(r.n);if(r.rep.nova)vibra(20);
        const d=r.rep.dica,faltam=alvo-r.n;
        if(d)setToque(Object.assign({k:t},d));
        const fala=(r.rep.nova?String(r.n)+". ":"")+(d?d.texto+".":r.rep.nova&&alvo&&faltam===2?"Faltam duas.":r.rep.nova&&alvo&&faltam===0?"Meta batida.":"");
        if(fala)dizAlto(fala.trim());
      }
    });
    return()=>{clearInterval(barraDaCarga);desliga();};
  },[vez]);
  useEffect(()=>{if(!toque)return;const t=setTimeout(()=>setToque(null),toque.bom?2200:4200);return()=>clearTimeout(t);},[toque]);
  useEffect(()=>()=>calaAlto(),[]);
  const fim=()=>{
    const l=leitor.current,q=l&&l.reps,seg=q&&q.length?(q[q.length-1].fim-q[0].ini)/1000:(Date.now()-abriu.current)/1000;
    calaAlto();terminou(Math.max(1,Math.round(seg)),l?l.resumo():null);
  };
  const mudaVoz=()=>{const v=!voz;try{localStorage.setItem("camera_voz",v?"sim":"nao");}catch(_){}setVoz(v);if(v)dizAlto("Voz ligada.");else calaAlto();};
  const meta=sug.rMin?faixa(sug.rMin,sug.rMax):"",contando=fase==="contando"&&!erro;
  return h("div",{className:"fluxo__in olho"},
    h("div",{className:"olho__cena"},
      h("div",{className:"olho__espelho"},h("video",{ref:video,muted:true,playsInline:true,autoPlay:true,"aria-hidden":true}),h("canvas",{ref:tela,"aria-hidden":true})),
      contando&&h("div",{className:"olho__regua","aria-hidden":true},h("i",{ref:barra})),
      h("div",{className:"olho__barra"},
        h("button",{className:"vidro","aria-label":"Cancelar a série",onClick:async()=>{if(!reps||await confirmar({titulo:"Descartar a série?",texto:"Ela não será salva no histórico.",acao:"Descartar série",perigo:true})){calaAlto();cancela();}}},h(Icone,{nome:"fechar",t:20})),
        h("span",{className:"vidro vidro--texto"},(n<=planejadas?"Série "+n+" de "+planejadas:"Série extra")+(sug.carga>0?", "+fmtKg(sug.carga):"")),
        h("button",{className:"vidro",role:"switch","aria-checked":voz,"aria-label":"Voz do Coach",onClick:mudaVoz},h(Icone,{nome:voz?"som":"mudo",t:20}))),
      h("div",{className:"olho__toque","aria-live":"polite"},
        contando&&some?h("p",{key:"some",className:"olho__fala olho__fala--fica"},"Não vejo você inteiro. A contagem está parada.")
          :contando&&toque&&h("p",{key:toque.k,className:"olho__fala"+(toque.bom?" olho__fala--bom":"")},h(Icone,{nome:toque.bom?"certo":"dica",t:22}),toque.texto))),
    erro?h("div",{className:"olho__pe",role:"alert"},h("h1",null,ERROS_CAMERA[erro][0]),h("p",{className:"sec"},ERROS_CAMERA[erro][1]),
        h("button",{className:"btn btn--acao",onClick:()=>setVez(vez+1)},"Tentar de novo"),h("button",{className:"btn btn--texto",onClick:()=>semCamera(false)},"Fazer esta série sem a câmera"))
    :contando?h("div",{className:"olho__pe"},
        h("div",{className:"olho__conta"},h("div",{key:reps,className:"num"+(reps?" bate":""),role:"status","aria-label":reps+" repetições"},reps),
          h("p",{className:"sec"},reps===1?"repetição":"repetições",meta&&h("span",null,"Meta: "+meta))),
        h("button",{className:"btn btn--acao btn--fim",onClick:fim},"Terminei a série"))
    :h("div",{className:"olho__pe"},
        h("h1",null,"Fique "+VISTAS_CAMERA[c.vista]+" para a câmera"),
        h("p",{className:"sec"},"Apoie o celular em pé, a uns 2 metros. A contagem começa sozinha quando eu te enxergar."),
        h("p",{className:"olho__status",role:"status"},fase==="abrindo"?(pct<100&&pct>0?"Preparando a câmera, "+pct+"%. Só na primeira vez.":"Abrindo a câmera…"):falta||"Achei você. Fique assim um instante."),
        h("button",{className:"btn btn--texto",onClick:()=>semCamera(true)},"Fazer sem a câmera")));
}
// Na tela do exercício: liga e desliga a câmera para as séries
function ChaveCamera({c,ligada,mudar}){
  return h("button",{className:"card chave",role:"switch","aria-checked":ligada,onClick:()=>{vibra(10);mudar(!ligada);}},
    h(Icone,{nome:"camera",t:24}),h("span",{className:"cresce"},h("b",null,"Câmera na série"),h("small",null,ligada?"Conta as repetições e corrige você. O vídeo não sai do aparelho.":"Desligada. A série usa o cronômetro.")),
    h("i",{className:"chave__bola","aria-hidden":true}));
}
// Depois da série: como ela saiu
function NotaExecucao({c,e}){
  if(!c||!e)return null;
  const fatos=[[e.reps,e.reps===1?"repetição":"repetições"],[e.limpas,"bem feitas"],[fmtNum(e.desce)+" s","na descida"]];
  return h("div",{className:"card nota-exec"},h("div",{className:"fato"},fatos.map(([v,l])=>h("div",{key:l},h("div",{className:"num"},v),h("span",{className:"peq sec"},l)))),
    h("p",{className:"sec"},comentaExecucao(c,e)));
}
