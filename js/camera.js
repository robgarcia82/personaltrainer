// Série com a câmera: a pessoa apoia o celular, o app acha o corpo dela, conta as repetições em voz alta e
// corrige durante a série. Tudo é calculado no aparelho: o vídeo não é gravado nem enviado.
// O reconhecedor (MediaPipe, pasta visao/) só é baixado no primeiro uso e fica guardado como os vídeos.
const _VISAO="visao/1.5.0/",_PESO_VISAO=19.92e6;
const _temCamera=()=>!!(typeof navigator!=="undefined"&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.WebAssembly);
// Como fazer a série. O cronômetro vem escolhido até a pessoa preferir o Coach; depois vale a última escolha
const MODOS_SERIE=[["cronometro","Cronômetro"],["coach","Coach ao vivo"]];
const useModoSerie=()=>useTexto("modo_serie","cronometro",MODOS_SERIE.map(m=>m[0]));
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
const chamaCamera=c=>dizAlto("Apoie o celular e fique "+VISTAS_CAMERA[c.vista]+" para ele.");

// ── Câmera da frente ──
// Em alguns celulares ela tem uma lente mais aberta, que pega o corpo inteiro de mais perto. Quando existe, entra sozinha.
// 4:3 é o quadro inteiro do sensor: 16:9 cortaria os lados. O tamanho segura a imagem na tela cheia
const _TAMANHO={width:{ideal:960},height:{ideal:720},frameRate:{ideal:30}};
// Uma de cada vez: tentar de novo rápido não pode deixar duas câmeras disputando
let _filaCamera=Promise.resolve();
function abreFrontal(){const p=_filaCamera.then(_abreFrontal);_filaCamera=p.catch(()=>{});return p;}
async function _abreFrontal(){
  const m=navigator.mediaDevices,pede=v=>m.getUserMedia({audio:false,video:Object.assign({},_TAMANHO,v)}),normal={facingMode:"user"};
  const f=await pede(normal),t=f.getVideoTracks()[0],zoom=()=>(t.getSettings?t.getSettings().zoom:0)||1;
  let min=1;try{const z=t.getCapabilities().zoom;if(z&&z.min>0)min=z.min;}catch(_){}
  if(min<1)for(const z of[{advanced:[{zoom:min}]},{zoom:min}]){
    if(zoom()<1)break;
    try{await t.applyConstraints(Object.assign({},_TAMANHO,z));}catch(_){}
  }
  if(zoom()<1)return{fluxo:f,larga:true};
  // Nas outras, a lente aberta é uma câmera à parte. O nome vem no idioma do aparelho; "ultra" e "front" valem nos dois
  let id="";try{const l=(await m.enumerateDevices()).filter(d=>d.kind==="videoinput"&&/ultra/i.test(d.label)&&/front/i.test(d.label));id=l.length?l[0].deviceId:"";}catch(_){}
  if(!id)return{fluxo:f,larga:false};
  if(t.getSettings&&t.getSettings().deviceId===id)return{fluxo:f,larga:true};
  f.getTracks().forEach(x=>x.stop());// o iPhone só abre uma câmera por vez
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
function ligaCamera(video,{quadro,abriu,erro,lente}){
  let vivo=true,fluxo=null,olho=null,pedido=0,ultimo=0,relogio=0,vigia=0,t0=0;
  const para=()=>{if(fluxo)fluxo.getTracks().forEach(x=>{x.onended=null;x.stop();});fluxo=null;video.srcObject=null;};
  const falha=q=>{if(!vivo)return;vivo=false;clearTimeout(pedido);clearTimeout(vigia);para();erro(q);};
  const abre=async()=>{
    let f,larga;if(!vivo)return;
    try{({fluxo:f,larga}=await abreFrontal());}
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
// O corpo como a câmera o vê, por cima da imagem ou sozinho no quadrinho (`grosso`). Os pontos que o exercício usa ficam
// verdes quando ela os vê e vermelhos, presos na borda, quando não. Longe demais, todos ficam vermelhos. O membro que trabalha esverdeia até o ponto mais alto
function _desenhaCorpo(cv,pts,c,s,larg,alt,lado,longe,grosso){
  larg=Math.round(larg);alt=Math.round(alt);
  if(cv.width!==larg||cv.height!==alt){cv.width=larg;cv.height=alt;}
  const g=cv.getContext("2d");g.clearRect(0,0,larg,alt);if(!pts||!pts.length)return;
  const ve=i=>pts[i].visibility==null||pts[i].visibility>_VE,k=larg/480*(grosso||1),forte=new Set(_JUNTAS[c.junta].filter(p=>p!=="quadril"||c.junta!=="ombro").flatMap(p=>lado==null?_PONTOS_DE[p]:[_PONTOS_DE[p][lado]]));
  const cor=v=>"rgb("+Math.round(255-57*v)+",255,"+Math.round(255-255*v)+")",faltam=partesQueFaltam(c,pts);
  g.lineCap="round";
  if(grosso&&ve(0)){g.fillStyle="rgba(255,255,255,.6)";g.beginPath();g.arc(pts[0].x*larg,pts[0].y*alt,13*k,0,7);g.fill();}
  OSSOS.forEach(([a,b])=>{if(!ve(a)||!ve(b))return;const t=forte.has(a)&&forte.has(b)&&b-a>1;
    g.lineWidth=(t?6:3.5)*k;g.strokeStyle=t?cor(s):"rgba(255,255,255,.6)";g.beginPath();g.moveTo(pts[a].x*larg,pts[a].y*alt);g.lineTo(pts[b].x*larg,pts[b].y*alt);g.stroke();});
  const r=8*k,preso=(v,m)=>Math.max(r*1.4,Math.min(m-r*1.4,v*m));
  _precisa(c).forEach(p=>{const falta=faltam.includes(p);_PONTOS_DE[p].forEach(i=>{if(!falta&&!_dentro(pts[i]))return;
    g.fillStyle=falta||longe?"#FF6B61":"#C6FF00";g.beginPath();g.arc(preso(pts[i].x,larg),preso(pts[i].y,alt),falta?r*1.35:r,0,7);g.fill();});});
}

// A pista corre da direita para a esquerda. A bolinha é a pessoa, e o rastro mostra onde ela ficou dentro ou saiu.
// A altura da onda sai do trecho mais rápido do exercício: nenhuma subida passa de uns 60 graus, por mais alta que seja a tela
const _PISTA={larga:46,bola:21,onde:.32,ladeira:1.2};
const _corDaPista=m=>"rgb("+[[198,255],[255,107],[0,97]].map(([a,b])=>Math.round(a+(b-a)*m)).join()+")";// 0 verde, 1 vermelho
function _desenhaPista(cv,onda,r,s,rastro,c,visivel,cor){
  const L=cv.clientWidth,A=cv.clientHeight,k=Math.min(2.5,devicePixelRatio||1);if(!L||!A)return;
  if(cv.width!==Math.round(L*k)||cv.height!==Math.round(A*k)){cv.width=Math.round(L*k);cv.height=Math.round(A*k);}
  const g=cv.getContext("2d"),P=_PISTA,X=L*P.onde,passo=Math.max(110,Math.min(170,L*.34)),alto=Math.min(A-P.larga-6,P.ladeira*passo*Math.min(c.ritmo[0],c.ritmo[2])),topo=(A-alto)/2;
  const y=v=>topo+(c.desce?v:1-v)*alto;
  g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,L,A);g.lineCap=g.lineJoin="round";
  // A média da vizinhança arredonda a entrada e a saída das pausas
  const macia=t=>(onda(t-.24)+onda(t-.12)+onda(t)+onda(t+.12)+onda(t+.24))/5;
  g.beginPath();for(let x=-P.larga;x<=L+P.larga;x+=3)g.lineTo(x,y(macia(r.x+(x-X)/passo)));
  g.lineWidth=P.larga;g.strokeStyle="#2E2E2E";g.stroke();
  // O rastro passa pelo meio de cada par de pontos: curva, sem quinas
  const pt=rastro.map(q=>[X+(q[0]-r.x)*passo,y(q[1]),q[2]]).concat([[X,y(s),cor]]),meio=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  g.lineWidth=7;
  for(let i=1;i<pt.length;i++){const a=i>1?meio(pt[i-2],pt[i-1]):pt[0],b=i<pt.length-1?meio(pt[i-1],pt[i]):pt[i];g.strokeStyle=_corDaPista(pt[i][2]);g.beginPath();g.moveTo(...a);g.quadraticCurveTo(pt[i-1][0],pt[i-1][1],b[0],b[1]);g.stroke();}
  g.fillStyle=!visivel||r.x<=0?"#FFF":_corDaPista(cor);g.beginPath();g.arc(X,y(s),P.bola,0,7);g.fill();
}

// A tela da série com a câmera. A imagem só aparece para a pessoa se posicionar e quando a câmera a perde de vista:
// contando, a tela é da pista, e o quadrinho no alto mostra que a câmera continua vendo o corpo. `terminou(segundos, execucao)` como no cronômetro; `semCamera` volta para ele
function EmSerieCamera({ex,c,n,planejadas,sug,terminou,semCamera,cancela}){
  const video=useRef(null),tela=useRef(null),mini=useRef(null),pista=useRef(null),leitor=useRef(null),abriu=useRef(Date.now()),estado=useRef({bom:0,fase:"posicao"});
  const[fase,setFase]=useState("abrindo"),[falta,setFalta]=useState(""),[reps,setReps]=useState(0),[toque,setToque]=useState(null),[erro,setErro]=useState(""),[some,setSome]=useState(false),[vez,setVez]=useState(0),[voz,setVoz]=useState(_vozLigada),[pct,setPct]=useState(0),[larga,setLarga]=useState(null),[passo,setPasso]=useState("Prepare"),[seguidas,setSeguidas]=useState(0),[conta,setConta]=useState(0),[aviso,setAviso]=useState("");
  const alvo=sug.rMax||0;
  useEffect(()=>{
    setErro("");setFase("abrindo");const e=estado.current={bom:0,fase:"posicao",falta:"",disse:0,some:0,longe:"",mudou:0};setConta(0);setAviso("");leitor.current=null;
    const barraDaCarga=setInterval(()=>setPct(Math.floor(_olho.feito*100)),200);
    setLarga(null);
    const desliga=ligaCamera(video.current,{
      lente:setLarga,
      abriu:()=>{clearInterval(barraDaCarga);setFase("posicao");},
      erro:q=>{clearInterval(barraDaCarga);calaAlto();setErro(q);},
      quadro:(t,pts,mundo,larg,alt)=>{
        if(e.fase==="posicao"){
          const f=enquadra(c,pts,larg,alt);
          if(tela.current)_desenhaCorpo(tela.current,pts,c,0,larg,alt,null,f===_CHEGUE);
          // Um quadro mal lido no meio não derruba a contagem de 3 segundos
          if(f&&e.bom&&t-(e.ruim=e.ruim||t)<350)return;
          if(f){if(e.bom){e.bom=0;setConta(0);}if(f!==e.falta){e.falta=f;e.desde=t;setFalta(f);}else if(t-e.desde>2500&&t-e.disse>7000){e.disse=t;dizAlto(f,true);}return;}
          e.ruim=0;if(!e.bom){e.bom=t;dizAlto("Distância certa. Fique aí.",true);}if(e.falta){e.falta="";setFalta("");}
          setConta(Math.max(1,3-Math.floor((t-e.bom)/1000)));
          if(t-e.bom<3000)return;
          e.fase="contando";leitor.current=abreLeitor(c);setFase("contando");vibra(60);setPasso("Prepare");dizAlto("Pode começar. Fique dentro da pista.");return;
        }
        const r=leitor.current.quadro(t,pts,mundo,larg,alt);
        if(tela.current&&(e.some||e.avisou))_desenhaCorpo(tela.current,pts,c,r.s,larg,alt,r.lado,e.longe===_CHEGUE);
        if(mini.current)_desenhaCorpo(mini.current,pts,c,r.s,320,320*alt/larg,r.lado,e.longe===_CHEGUE,2.4);
        // O aviso só troca quando o problema dura: no meio de um movimento, um ponto some e volta
        // Quem ainda não fez nenhuma pode estar se ajeitando: 7 segundos sem movimento pedem outra posição
        const longe=distancia(c,pts,larg,alt,r.tronco)||(r.visivel&&!r.n&&r.parado>_PARADO?semMovimento(c):"");
        if(longe===e.longe)e.mudou=0;
        else if(t-(e.mudou=e.mudou||t)>(longe?800:400)){e.longe=longe;e.mudou=0;setAviso(longe);if(longe&&r.visivel&&t-e.disse>7000){e.disse=t;dizAlto(longe+".");}}
        e.s=r.s;e.visivel=r.visivel;e.fechou=e.fechou||!!(r.rep&&r.rep.nova);
        if(!r.visivel){e.some=e.some||t;if(t-e.some>1500&&!e.avisou){e.avisou=true;setSome(true);dizAlto("Não vejo você. A contagem parou.");}}else if(e.some){e.some=0;if(e.avisou){e.avisou=false;setSome(false);dizAlto("Voltei a ver você.");}}
        // Foi e voltou sem completar: não conta, e a pessoa precisa saber por quê
        if(r.quase){setToque({k:t,bom:false,texto:c.curta});dizAlto("Essa não contou. "+c.curta+".");}
        if(!r.rep)return;
        setReps(r.rep.n);if(r.rep.nova)vibra(20);
        e.seguidas=r.rep.falhas.length?0:(e.seguidas||0)+(r.rep.nova?1:0);setSeguidas(e.seguidas);
        const d=r.rep.dica,faltam=alvo-r.rep.n;
        if(d)setToque(Object.assign({k:t},d));
        if(r.rep.trocou)e.trocou=true;
        const fala=(r.rep.trocou?"Outro braço. ":"")+(r.rep.nova?String(r.rep.n)+". ":"")+(d?d.texto+".":r.rep.nova&&alvo&&faltam===2?"Faltam duas.":r.rep.nova&&alvo&&faltam===0?"Meta batida."+(c.um&&!e.trocou?" Agora o outro braço, virado para o celular.":""):"");
        if(fala)dizAlto(fala.trim());
      }
    });
    return()=>{clearInterval(barraDaCarga);desliga();};
  },[vez]);
  // A pista tem relógio próprio: anda lisa mesmo com a câmera lendo menos quadros
  useEffect(()=>{
    if(fase!=="contando")return;
    const ritmo=abreRitmo(c),e=estado.current,rastro=[];let q=0,dito="",antes=0,s=0,s1=0,cor=0;e.dentro=e.total=0;
    const anda=t=>{
      q=requestAnimationFrame(anda);const dt=antes?Math.min(100,t-antes):0;antes=t;
      // Dois filtros seguidos: a câmera entrega degraus, e a bolinha desliza
      const f=1-Math.exp(-dt/55);s1+=((e.s||0)-s1)*f;s+=(s1-s)*f;
      const r=ritmo.anda(t,s,!!e.visivel,e.fechou);e.fechou=false;
      if(e.visivel&&r.x>0){e.total+=dt;if(!r.fora)e.dentro+=dt;}
      cor+=((r.fora?1:0)-cor)*(1-Math.exp(-dt/110));
      const u=rastro[rastro.length-1];if(e.visivel&&(!u||r.x-u[0]>.04||Math.abs(s-u[1])>.03))rastro.push([r.x,s,cor]);
      while(rastro.length&&rastro[0][0]<r.x-5)rastro.shift();
      if(pista.current)_desenhaPista(pista.current,ritmo.onda,r,s,rastro,c,!!e.visivel,cor);
      if(r.texto!==dito){dito=r.texto;setPasso(dito);}
    };
    q=requestAnimationFrame(anda);return()=>cancelAnimationFrame(q);
  },[fase]);
  useEffect(()=>{if(!toque)return;const t=setTimeout(()=>setToque(null),toque.bom?2200:4200);return()=>clearTimeout(t);},[toque]);
  useEffect(()=>()=>calaAlto(),[]);
  const fim=()=>{
    const l=leitor.current,q=l&&l.reps,seg=q&&q.length?(q[q.length-1].fim-q[0].ini)/1000:(Date.now()-abriu.current)/1000;
    calaAlto();const r=l?l.resumo():null,{dentro,total}=estado.current;
    if(r&&total>3000)r.ritmo=Math.round(dentro/total*100);
    terminou(Math.max(1,Math.round(seg)),r);
  };
  const mudaVoz=()=>{const v=!voz;try{localStorage.setItem("camera_voz",v?"sim":"nao");}catch(_){}setVoz(v);if(v)dizAlto("Voz ligada.");else calaAlto();};
  const meta=sug.rMin?faixa(sug.rMin,sug.rMax):"",contando=fase==="contando"&&!erro;
  return h("div",{className:"fluxo__in olho"+(!contando?"":some?" olho--perdeu":" olho--pista")},
    h("div",{className:"olho__meio"},
      h("div",{key:vez,className:"olho__espelho"},h("video",{ref:video,muted:true,playsInline:true,autoPlay:true,"aria-hidden":true}),h("canvas",{ref:tela,"aria-hidden":true})),
      contando&&h("canvas",{ref:pista,className:"olho__pista","aria-hidden":true}),
      contando&&h("div",{className:"olho__guia"},
        h("div",null,h("div",{"aria-live":"polite"},some?h("p",{key:"some",className:"olho__fala"},(aviso||"Não vejo você inteiro")+". A contagem está parada.")
          :toque&&h("p",{key:toque.k,className:"olho__fala"+(toque.bom?" olho__fala--bom":"")},h(Icone,{nome:toque.bom?"certo":"dica",t:24}),toque.texto)),
          !some&&!toque&&h("b",{key:passo,"aria-hidden":true},passo),
          !some&&h("p",{className:"olho__ve"+(aviso?" olho__ve--ruim":""),role:"status"},aviso||"Distância certa")),
        h("canvas",{ref:mini,className:"olho__mini",role:"img","aria-label":"Seu corpo visto pela câmera"})),
      h("div",{className:"olho__barra"},
        h("button",{className:"vidro","aria-label":"Cancelar a série",onClick:async()=>{if(!reps||await confirmar({titulo:"Descartar a série?",texto:"Ela não será salva no histórico.",acao:"Descartar série",perigo:true})){calaAlto();cancela();}}},h(Icone,{nome:"fechar",t:20})),
        h("span",{className:"vidro vidro--texto"},(n<=planejadas?"Série "+n+" de "+planejadas:"Série extra")+(sug.carga>0?", "+fmtKg(sug.carga):"")),
        h("button",{className:"vidro",role:"switch","aria-checked":voz,"aria-label":"Voz do Coach",onClick:mudaVoz},h(Icone,{nome:voz?"som":"mudo",t:20})))),
    erro?h("div",{className:"olho__pe",role:"alert"},h("h1",null,ERROS_CAMERA[erro][0]),h("p",{className:"sec"},ERROS_CAMERA[erro][1]),
        h("button",{className:"btn btn--acao",onClick:()=>setVez(vez+1)},"Tentar de novo"),h("button",{className:"btn btn--texto",onClick:()=>semCamera(false)},"Usar o cronômetro nesta série"))
    :contando?h("div",{className:"olho__pe"},
        h("div",{className:"olho__conta"},h("div",{key:reps,className:"num"+(reps?" bate":""),role:"status","aria-label":reps+" repetições"},reps),
          h("div",null,seguidas>1&&h("span",{key:seguidas,className:"olho__seguidas","aria-hidden":true},seguidas+" seguidas"),
            meta&&h("p",null,h("span",null,"Meta"),meta))),
        // Um traço por repetição: cheio até onde foi, mais apagado depois do mínimo
        meta&&h("div",{className:"olho__passos","aria-hidden":true},Array.from({length:sug.rMax},(_,k)=>h("i",{key:k,className:k<reps?"feito":k>=sug.rMin?"extra":""}))),
        h("button",{className:"btn btn--acao btn--fim",onClick:fim},"Terminei a série"))
    :h("div",{className:"olho__pe"},
        h("h1",null,"Fique "+VISTAS_CAMERA[c.vista]+" para a câmera"),
        h("p",{className:"sec"},"Apoie o celular em pé, a uns "+(larga?"1 metro e meio":"2 metros")+". Com os pontos verdes, a série começa. O vídeo não sai do aparelho."),
        h("p",{className:"olho__status"+(conta?" olho__status--bom":falta?" olho__status--ruim":""),role:"status"},fase==="abrindo"?(pct<100&&pct>0?"Preparando a câmera, "+pct+"%. Só na primeira vez.":"Abrindo a câmera…"):falta||(conta?"Distância certa. Começa em "+conta:"Procurando você…")),
        h("button",{className:"btn btn--texto",onClick:()=>semCamera(true)},"Usar o cronômetro")));
}
// Depois da série: como ela saiu
function NotaExecucao({c,e}){
  if(!c||!e)return null;
  const fatos=[[e.reps,e.reps===1?"repetição":"repetições"],[e.limpas,"bem feitas"],e.ritmo==null?[fmtNum(e.desce)+" s","na descida"]:[e.ritmo+"%","no ritmo"]];
  return h("div",{className:"card nota-exec"},h("div",{className:"fato"},fatos.map(([v,l])=>h("div",{key:l},h("div",{className:"num"},v),h("span",{className:"peq sec"},l)))),
    h("p",{className:"sec"},comentaExecucao(c,e)));
}
// Curva que passa por todos os pontos sem inventar picos entre eles: devolve um trecho por intervalo
function _curvaSuave(v){
  const n=v.length,d=v.slice(1).map((y,i)=>y-v[i]),m=v.map((_,i)=>!i?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i])),f=x=>+x.toFixed(2);
  return d.map((_,i)=>[i+1/3,v[i]+m[i]/3,i+2/3,v[i+1]-m[i+1]/3,i+1,v[i+1]].map(f));
}
// Uma série desenhada, subindo e descendo como o corpo: verde onde foi bem, vermelha nas repetições a corrigir
function LinhaDaSerie({c,e}){
  const v=[...e.linha].map(x=>{const y=parseInt(x,36)/35*100;return c.desce?y:100-y;}),ruim=i=>e.porRep.some(x=>x[2]&&i>=x[3]-1&&i<=x[4]),partes=[];
  _curvaSuave(v).forEach((p,i)=>{const cor=ruim(i)?"ruim":"",u=partes[partes.length-1];if(u&&u.cor===cor)u.d+="C"+p.join(" ");else partes.push({cor,d:"M"+i+" "+v[i].toFixed(2)+"C"+p.join(" ")});});
  return h("svg",{viewBox:"0 0 "+(v.length-1)+" 100",preserveAspectRatio:"none","aria-hidden":true},partes.map((p,i)=>h("path",{key:i,className:p.cor,d:p.d})));
}
// "Repetições 6 e 9: desça um pouco mais"
function errosDaSerie(c,e){
  const por={};e.porRep.forEach((x,i)=>{if(x[2])(por[x[2]]=por[x[2]]||[]).push(i+1);});
  return Object.keys(por).map(f=>{const t=fraseDaFalha(c,f),l=por[f],u=l[l.length-1];return(l.length>1?"Repetições "+l.slice(0,-1).join(", ")+" e "+u:"Repetição "+u)+": "+t.charAt(0).toLowerCase()+t.slice(1)+".";});
}
// Na tela do exercício, para quem treina com o Coach ao vivo: as séries de hoje ou, antes da primeira, as da última vez.
// A média fica nos números; as linhas ficam separadas, porque juntas esconderiam em qual série a execução caiu
function SuaExecucao({c,feitas,antes}){
  const tem=l=>l.filter(e=>e.exec&&e.exec.linha&&e.exec.porRep),hoje=tem(feitas),l=hoje.length?hoje:tem(antes),[aberta,setAberta]=useState(null);
  if(!l.length)return null;
  const soma=f=>l.reduce((a,e)=>a+f(e.exec),0),reps=soma(e=>e.reps),desce=soma(e=>e.desce*e.reps)/reps,embalo=c.ritmo[c.exc==="ida"?0:2]<1.5;
  return h("section",{className:"execucao"},h("h2",null,"Sua execução"),
    h("div",{className:"card"},
      h("p",{className:"execucao__total"},h("b",{className:"num"},soma(e=>e.limpas)),"de "+reps+" bem feitas"),
      h("p",{className:"peq sec"},[!hoje.length&&"Na última vez, "+fmtDiaAno(l[0].ts),!embalo&&(hoje.length?"Média de ":"média de ")+fmtNum(Math.round(desce*10)/10)+" s na descida"].filter(Boolean).join(", ")),
      h("div",{className:"execucao__series"},l.map((e,i)=>{const x=e.exec,n=e.setNumber||i+1,sim=aberta===e.id,erros=errosDaSerie(c,x);
        return h("div",{key:e.id,className:"execucao__serie"+(sim?" aberta":"")},
          h("button",{type:"button","aria-expanded":sim,"aria-label":"Série "+n+": "+x.limpas+" de "+x.reps+" bem feitas",onClick:()=>{vibra(8);setAberta(sim?null:e.id);}},
            h("span",{className:"sec"},n),h(LinhaDaSerie,{c,e:x}),h("span",{className:"execucao__placar"},x.limpas,h("i",null," / "+x.reps))),
          h("div",{className:"execucao__mais","aria-hidden":!sim},h("div",null,(erros.length?erros:["Todas bem feitas."]).map(t=>h("p",{key:t,className:"sec"},t)))));})),
      h("p",{className:"sec"},comentaExecucao(c,l[l.length-1].exec))));
}
