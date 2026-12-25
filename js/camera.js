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
// A lista do iPhone começa pelas vozes sintéticas antigas (Eddy, Flo, Vovó…). A Luciana é a mais natural;
// sem ela, vale a que o aparelho escolher
const _melhorVoz=l=>{const br=l.filter(x=>/^pt[-_]BR/i.test(x.lang)),boa=br.filter(x=>!/^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|vov[óô])(?=\W|$)/i.test(x.name)&&!/eloquence/i.test(x.voiceURI||""));
  return boa.find(x=>/premium|enhanced|aprimorad|natural|google/i.test(x.name+" "+x.voiceURI))||boa.find(x=>/luciana/i.test(x.name))||boa[0]||null;};
function dizAlto(texto,espera){
  const s=window.speechSynthesis;if(!s||!window.SpeechSynthesisUtterance||!_vozLigada())return;
  try{
    if(s.speaking||s.pending){if(espera)return;s.cancel();}
    const u=_dita=new window.SpeechSynthesisUtterance(texto);u.lang="pt-BR";u.rate=1.05;
    const v=_melhorVoz(s.getVoices());if(v)u.voice=v;
    s.speak(u);
  }catch(_){}
}
const calaAlto=()=>{try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(_){}};
// Dentro do toque: já pede a posição, enquanto a câmera abre
const chamaCamera=(c,lente)=>dizAlto((lente==="tras"?"Vire a câmera de trás para você e fique ":"Apoie o celular e fique ")+VISTAS_CAMERA[c.vista]+".");

// ── Lentes ──
// A de trás tem a 0.5, que pega o corpo inteiro bem mais de perto, mas a tela fica virada para o outro lado.
// A da frente só é larga em alguns celulares: quando existe, entra sozinha.
const useLente=()=>useTexto("camera_lente","frente",["frente","tras"]);
// 4:3 é o quadro inteiro do sensor: 16:9 cortaria os lados. O tamanho segura a imagem na tela cheia
const _TAMANHO={width:{ideal:960},height:{ideal:720},frameRate:{ideal:30}};
// Uma de cada vez: trocar rápido não pode deixar duas câmeras disputando
let _filaCamera=Promise.resolve();
function abreLente(lente){const p=_filaCamera.then(()=>_abreLente(lente));_filaCamera=p.catch(()=>{});return p;}
async function _abreLente(lente){
  const m=navigator.mediaDevices,tras=lente==="tras",pede=v=>m.getUserMedia({audio:false,video:Object.assign({},_TAMANHO,v)}),solta=f=>f.getTracks().forEach(x=>x.stop());
  const normal={facingMode:tras?"environment":"user"},f=await pede(normal),t=f.getVideoTracks()[0];
  const zoom=()=>(t.getSettings?t.getSettings().zoom:0)||1;
  // As câmeras de trás que juntam várias lentes abrem em 1x e aceitam zoom até 0.5
  let min=1;try{const z=t.getCapabilities().zoom;if(z&&z.min>0)min=z.min;}catch(_){}
  if(min<1)for(const z of[{advanced:[{zoom:min}]},{zoom:min}]){
    if(zoom()<1)break;
    try{await t.applyConstraints(Object.assign({},_TAMANHO,z));}catch(_){}
  }
  if(zoom()<1)return{fluxo:f,larga:true};
  // Nas outras, a lente larga é uma câmera à parte. O nome vem no idioma do aparelho; "ultra" vale nos dois
  let id="";try{const l=(await m.enumerateDevices()).filter(d=>d.kind==="videoinput"&&/ultra/i.test(d.label)&&/front/i.test(d.label)!==tras);id=l.length?l[0].deviceId:"";}catch(_){}
  if(!id)return{fluxo:f,larga:false};
  if(t.getSettings&&t.getSettings().deviceId===id)return{fluxo:f,larga:true};
  solta(f);// o iPhone só abre uma câmera por vez
  try{return{fluxo:await pede({deviceId:{exact:id}}),larga:true};}catch(_){return{fluxo:await pede(normal),larga:false};}
}

const ERROS_CAMERA={
  negada:["A câmera está bloqueada","Libere a câmera para este app nos ajustes do celular e tente de novo."],
  sem:["Não encontrei a câmera","Ela pode estar em uso por outro app. Feche o outro app e tente de novo."],
  rede:["Falta baixar a câmera inteligente","Isso acontece só na primeira vez e precisa de internet."],
  parada:["A câmera não respondeu","Feche o app, abra de novo e tente outra vez."],
  falhou:["A câmera inteligente não abriu","Tente de novo, ou faça esta série sem ela."]
};
// Liga a câmera e entrega cada quadro lido. Devolve como desligar
function ligaCamera(video,qual,{quadro,abriu,erro,lente}){
  let vivo=true,fluxo=null,olho=null,pedido=0,ultimo=0,relogio=0,vigia=0,t0=0;
  const para=()=>{if(fluxo)fluxo.getTracks().forEach(x=>{x.onended=null;x.stop();});fluxo=null;video.srcObject=null;};
  const falha=q=>{if(!vivo)return;vivo=false;clearTimeout(pedido);clearTimeout(vigia);para();erro(q);};
  const abre=async()=>{
    let f,larga;if(!vivo)return;
    try{({fluxo:f,larga}=await abreLente(qual));}
    catch(e){return falha(e.name==="NotAllowedError"||e.name==="SecurityError"?"negada":"sem");}
    if(!vivo)return f.getTracks().forEach(x=>x.stop());
    lente(larga);fluxo=f;f.getVideoTracks()[0].onended=()=>{if(!document.hidden)falha("sem");};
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
  const video=useRef(null),tela=useRef(null),barra=useRef(null),leitor=useRef(null),bola=useRef(null),abriu=useRef(Date.now()),estado=useRef({bom:0,fase:"posicao"});
  const[fase,setFase]=useState("abrindo"),[falta,setFalta]=useState(""),[reps,setReps]=useState(0),[toque,setToque]=useState(null),[erro,setErro]=useState(""),[some,setSome]=useState(false),[vez,setVez]=useState(0),[voz,setVoz]=useState(_vozLigada),[pct,setPct]=useState(0),[lente,setLente]=useLente(),[larga,setLarga]=useState(null),[passo,setPasso]=useState("Prepare");
  const alvo=sug.rMax||0;
  useEffect(()=>{
    setErro("");setFase("abrindo");const e=estado.current={bom:0,fase:"posicao",falta:"",disse:0,some:0};leitor.current=null;
    const barraDaCarga=setInterval(()=>setPct(Math.floor(_olho.feito*100)),200);
    setLarga(null);
    const desliga=ligaCamera(video.current,lente,{
      lente:setLarga,
      abriu:()=>{clearInterval(barraDaCarga);setFase("posicao");},
      erro:q=>{clearInterval(barraDaCarga);calaAlto();setErro(q);},
      quadro:(t,pts,mundo,larg,alt)=>{
        if(e.fase==="posicao"){
          const f=enquadra(c,pts,larg,alt);
          if(tela.current)_desenhaCorpo(tela.current,pts,c,0,larg,alt);
          if(f){e.bom=0;if(f!==e.falta){e.falta=f;e.desde=t;setFalta(f);}else if(t-e.desde>2500&&t-e.disse>7000){e.disse=t;dizAlto(f,true);}return;}
          e.bom=e.bom||t;if(e.falta){e.falta="";setFalta("");}
          if(t-e.bom<1300)return;
          e.fase="contando";leitor.current=abreLeitor(c);setFase("contando");vibra(60);setPasso("Prepare");dizAlto(lente==="tras"?"Pode começar.":"Pode começar. Siga a bolinha.");return;
        }
        const r=leitor.current.quadro(t,pts,mundo,larg,alt);
        if(tela.current)_desenhaCorpo(tela.current,r.visivel?pts:null,c,r.s,larg,alt,r.lado);
        if(barra.current)barra.current.style.transform="scaleY("+r.s.toFixed(3)+")";
        e.s=r.s;e.visivel=r.visivel;e.fechou=e.fechou||!!(r.rep&&r.rep.nova);
        if(!r.visivel){e.some=e.some||t;if(t-e.some>1500&&!e.avisou){e.avisou=true;setSome(true);dizAlto("Não vejo você. A contagem parou.");}}else if(e.some){e.some=0;if(e.avisou){e.avisou=false;setSome(false);dizAlto("Voltei a ver você.");}}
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
  },[vez,lente]);
  // A bolinha tem relógio próprio: anda lisa mesmo com a câmera lendo menos quadros
  useEffect(()=>{
    if(fase!=="contando")return;
    const ritmo=abreRitmo(c),e=estado.current;let q=0,dito="";
    const anda=t=>{
      q=requestAnimationFrame(anda);const r=ritmo.anda(t,e.s||0,!!e.visivel,e.fechou);e.fechou=false;
      if(bola.current){bola.current.style.transform="translateY("+((c.desce?r.p:1-r.p)*100).toFixed(2)+"%)";bola.current.classList.toggle("junto",r.junto);}
      if(r.texto!==dito){dito=r.texto;setPasso(dito);}
    };
    q=requestAnimationFrame(anda);return()=>cancelAnimationFrame(q);
  },[fase]);
  useEffect(()=>{if(!toque)return;const t=setTimeout(()=>setToque(null),toque.bom?2200:4200);return()=>clearTimeout(t);},[toque]);
  useEffect(()=>()=>calaAlto(),[]);
  const fim=()=>{
    const l=leitor.current,q=l&&l.reps,seg=q&&q.length?(q[q.length-1].fim-q[0].ini)/1000:(Date.now()-abriu.current)/1000;
    calaAlto();terminou(Math.max(1,Math.round(seg)),l?l.resumo():null);
  };
  const mudaVoz=()=>{const v=!voz;try{localStorage.setItem("camera_voz",v?"sim":"nao");}catch(_){}setVoz(v);if(v)dizAlto("Voz ligada.");else calaAlto();};
  // Trocar de lente recomeça a posição. Com a tela virada, a voz é a única guia: ela liga junto
  const trocaLente=l=>{if(l===lente)return;vibra(10);if(l==="tras"&&!voz)mudaVoz();setLente(l);chamaCamera(c,l);};
  const tras=lente==="tras",meta=sug.rMin?faixa(sug.rMin,sug.rMax):"",contando=fase==="contando"&&!erro;
  return h("div",{className:"fluxo__in olho"},
    h("div",{className:"olho__cena"},
      h("div",{key:lente+vez,className:tras?"olho__espelho olho__espelho--tras":"olho__espelho"},h("video",{ref:video,muted:true,playsInline:true,autoPlay:true,"aria-hidden":true}),h("canvas",{ref:tela,"aria-hidden":true}))),
    h("div",{className:"olho__meio"},
      contando&&h("div",{className:"olho__regua"+(c.desce?" olho__regua--desce":""),"aria-hidden":true},h("i",{ref:barra}),
        h("div",{className:"olho__trilho",ref:bola},h("b",null),h("span",{key:passo},passo))),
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
          meta&&h("p",null,h("span",null,"Meta"),meta)),
        // Um traço por repetição: cheio até onde foi, mais apagado depois do mínimo
        meta&&h("div",{className:"olho__passos","aria-hidden":true},Array.from({length:sug.rMax},(_,k)=>h("i",{key:k,className:k<reps?"feito":k>=sug.rMin?"extra":""}))),
        h("button",{className:"btn btn--acao btn--fim",onClick:fim},"Terminei a série"))
    :h("div",{className:"olho__pe"},
        h("h1",null,"Fique "+VISTAS_CAMERA[c.vista]+" para a câmera"),
        h("p",{className:"sec"},tras?"Vire a tela para o outro lado, com o celular em pé"+(larga?", a cerca de 1 metro":", a uns 2 metros")+". A voz guia e conta.":"Apoie o celular em pé, a uns "+(larga?"1 metro e meio":"2 metros")+". Depois é só seguir a bolinha."),
        h("div",{className:"olho__lentes"},h(Segmentado,{rotulo:"Câmera",opcoes:[["frente","Da frente"],["tras",tras&&larga===false?"De trás":"De trás, 0.5×"]],valor:lente,mudar:trocaLente})),
        tras&&larga===false&&h("p",{className:"sec olho__obs"},"Este celular não liberou a lente 0.5. A de trás fica no zoom normal."),
        h("p",{className:"olho__status",role:"status"},fase==="abrindo"?(pct<100&&pct>0?"Preparando a câmera, "+pct+"%. Só na primeira vez.":"Abrindo a câmera…"):falta||"Achei você. Fique assim um instante."),
        h("button",{className:"btn btn--texto",onClick:()=>semCamera(true)},"Fazer sem a câmera")));
}
// Na tela do exercício: liga e desliga a câmera para as séries
function ChaveCamera({c,ligada,mudar}){
  return h("button",{className:"card chave",role:"switch","aria-checked":ligada,onClick:()=>{vibra(10);mudar(!ligada);}},
    h(Icone,{nome:"camera",t:24}),h("span",{className:"cresce"},h("b",null,"Câmera na série"),h("small",null,ligada?"Dá o ritmo, conta e corrige você. O vídeo não sai do aparelho.":"Desligada. A série usa o cronômetro.")),
    h("i",{className:"chave__bola","aria-hidden":true}));
}
// Depois da série: como ela saiu
function NotaExecucao({c,e}){
  if(!c||!e)return null;
  const fatos=[[e.reps,e.reps===1?"repetição":"repetições"],[e.limpas,"bem feitas"],[fmtNum(e.desce)+" s","na descida"]];
  return h("div",{className:"card nota-exec"},h("div",{className:"fato"},fatos.map(([v,l])=>h("div",{key:l},h("div",{className:"num"},v),h("span",{className:"peq sec"},l)))),
    h("p",{className:"sec"},comentaExecucao(c,e)));
}
