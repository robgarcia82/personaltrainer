// Demonstração em vídeo, com uma pessoa. Quem aparece vem do perfil (homem ou mulher).
// Aqui ficam os exercícios que já têm vídeo, com a versão do arquivo: videos/homem/9-1.mp4 e o
// primeiro quadro em videos/homem/9-1.jpg. O que não está na lista continua com o boneco 3D.
const VIDEOS={homem:{1:1,2:2,3:1,4:2,5:1,6:1,7:1,8:1,9:1,10:2,11:1,12:1,13:1,14:1,15:1,16:1,17:1,18:1,19:2,20:1,21:1,22:1,23:1,24:1,25:1,26:1,27:1,36:1,42:1,44:1,51:2,52:1,53:1,54:1,76:2,77:1,78:1,79:2,80:1,81:1,82:4,83:1,84:1,85:1,86:1,87:1,88:1,89:1,90:1,91:1,92:1,93:1,94:1,95:1,96:1,97:1,98:1,99:1,100:1,101:1,102:1,103:1,104:1,105:1,106:1,107:1,108:1,109:1,110:1,111:1,112:1,113:1,114:1,115:1,116:2,117:1,118:1,119:1,120:1,121:1},mulher:{}};
// Enquanto não há vídeo com a mulher, o homem mostra para todos e o app nem pergunta. O primeiro vídeo dela
// na lista traz de volta a pergunta do começo e a troca no Perfil; o que faltar para ela continua com ele.
const escolhePessoa=()=>Object.keys(VIDEOS.mulher).length>0;
const demonstrador=()=>escolhePessoa()&&(lePerfil()||{}).sexo==="mulher"?"mulher":"homem";
const videoDe=ex=>{if(!ex)return null;const q=VIDEOS[demonstrador()][ex.id]?demonstrador():"homem",v=VIDEOS[q][ex.id];return v?"videos/"+q+"/"+ex.id+"-"+v:null;};
// O arquivo inteiro vem de uma vez: o iPhone pede vídeo em pedaços, e pedaço não fica guardado para usar sem internet
const _videos=new Map();
function abreVideo(url){
  if(!_videos.has(url))_videos.set(url,pega(url+".mp4").then(r=>r.blob()).then(b=>URL.createObjectURL(b.type?b:new Blob([b],{type:"video/mp4"}))).catch(e=>{_videos.delete(url);throw e;}));
  return _videos.get(url);
}
// Deixa os vídeos do treino no aparelho antes de precisar deles, um por vez
async function adiantaVideos(exs){
  if(navigator.connection&&navigator.connection.saveData)return;
  for(const x of exs){const u=videoDe(x);if(u)try{await abreVideo(u);}catch(e){return;}}
}
// A foto do primeiro quadro, com um esqueleto enquanto não chega. Ela fica sempre embaixo do vídeo:
// o vídeo só aparece quando já está tocando, e a troca não pisca
const _capas=new Set();
function Capa({url,falhou}){
  const[ok,setOk]=useState(()=>_capas.has(url));
  return h(Fragment,null,!ok&&h("i",{className:"esqueleto","aria-hidden":true}),
    h("img",{src:url+".jpg",alt:"",className:"capa"+(ok?" on":""),onLoad:()=>{_capas.add(url);setOk(true);},onError:falhou}));
}
const adiantaCapas=exs=>exs.forEach(x=>{const u=videoDe(x);if(u&&!_capas.has(u)){const i=new Image();i.onload=()=>_capas.add(u);i.src=u+".jpg";}});
// `some` apaga o vídeo aos poucos e deixa a foto; ele fica pronto para voltar do começo
function VideoEx({ex,url,controles,parado,some,falhou}){
  const ref=useRef(null),[src,setSrc]=useState(null),[pausa,setPausa]=useState(_calmo),[tocou,setTocou]=useState(false);
  useEffect(()=>{let vivo=true;abreVideo(url).then(s=>{if(vivo)setSrc(s);},()=>{if(vivo)falhou();});return()=>{vivo=false;};},[url]);
  useEffect(()=>{
    const v=ref.current;if(!v||!src)return;
    v.muted=true;// o React não escreve este atributo, e sem ele o iPhone não toca sozinho
    if(some){v.pause();const t=setTimeout(()=>{setTocou(false);v.currentTime=0;},260);return()=>clearTimeout(t);}
    if(pausa||parado){v.pause();return;}
    const toca=()=>{if(!document.hidden){const p=v.play();if(p)p.catch(e=>{if(e.name==="NotAllowedError")setPausa(true);});}};// economia de bateria: espera o toque
    toca();document.addEventListener("visibilitychange",toca);return()=>document.removeEventListener("visibilitychange",toca);
  },[src,pausa,parado,some]);
  // `timeupdate` com o tempo andando: já há um quadro na tela
  const andou=e=>{if(!tocou&&!some&&e.currentTarget.currentTime>0)setTocou(true);};
  return h(Fragment,null,
    h("video",{ref,src:src||undefined,className:tocou&&!some?"on":"",loop:true,muted:true,playsInline:true,preload:"auto",disablePictureInPicture:true,onTimeUpdate:andou,onError:()=>{if(src)falhou();},
      role:controles?"img":null,"aria-label":controles?"Demonstração em vídeo de "+ex.n:null,"aria-hidden":controles?null:true}),
    controles&&h("button",{className:"btn-ic boneco__pausa","aria-label":pausa?"Tocar a demonstração":"Pausar a demonstração",onClick:()=>setPausa(!pausa)},h(Icone,{nome:pausa?"tocar":"pausa",t:20})));
}
// O exercício em miniatura, nas listas e nos cartões: a foto da pessoa, que se mexe quando está em destaque
function Cena({ex,vivo}){
  const[erro,setErro]=useState(false),[foi,setFoi]=useState(false),url=erro?null:videoDe(ex),falhou=()=>setErro(true);
  useEffect(()=>{if(vivo)setFoi(true);},[vivo]);
  if(!url)return h(Boneco,{ex,vivo});
  return h(Fragment,null,h(Capa,{key:url,url,falhou}),(vivo||foi)&&h(VideoEx,{key:"v"+url,ex,url,some:!vivo,falhou}));
}
// O vídeo, quando existe, ou o boneco. Na tela do exercício dá para trocar de um para o outro:
// o 3D gira e acende o músculo, e a escolha vale para os próximos
function Demonstracao({ex,controles,parado}){
  const[modo,setModo]=useTexto("demonstracao","video",["video","3d"]),[erro,setErro]=useState(false);
  const url=erro?null:videoDe(ex),video=url&&!(controles&&modo==="3d");
  return h(Fragment,null,
    url&&controles&&h("button",{className:"demo-troca peq",onClick:()=>{vibra(10);setModo(video?"3d":"video");}},video?"Ver em 3D":"Ver vídeo"),
    video?h(Fragment,{key:url},h(Capa,{url,falhou:()=>setErro(true)}),h(VideoEx,{ex,url,controles,parado,falhou:()=>setErro(true)})):h(Boneco,{ex,vivo:true,clima:true,controles,parado}));
}
// Na Home, os exercícios do treino passam um a um, em ordem sorteada. O próximo só entra com o vídeo já no
// aparelho, por cima do atual: a tela nunca fica vazia, e sem internet o que está passando continua
const _PASSA=4000,_FUNDE=900;
function sorteia(l){const r=[...l];for(let i=r.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[r[i],r[k]]=[r[k],r[i]];}return r;}
function Rodizio({exs}){
  const lista=exs.filter(videoDe),ref=useRef(null),fila=useRef([]);
  const proximo=atual=>{
    if(!fila.current.length){fila.current=sorteia(lista);if(atual&&fila.current[0].id===atual.id)fila.current.push(fila.current.shift());}
    return fila.current.shift();
  };
  const[cenas,setCenas]=useState(()=>lista.length?[proximo(null)]:[]),atual=cenas[cenas.length-1];
  useEffect(()=>{
    if(lista.length<2||_calmo()||(navigator.connection&&navigator.connection.saveData))return;
    let vivo=true,relogio;const espera=ms=>new Promise(ok=>{relogio=setTimeout(ok,ms);});
    const aVista=()=>!document.hidden&&ref.current&&ref.current.getBoundingClientRect().bottom>80;
    (async()=>{
      const minimo=espera(_PASSA);let x=null;
      await abreVideo(videoDe(atual)).catch(()=>{});
      for(let i=0;vivo&&!x&&i<lista.length;i++){const c=proximo(atual);if(c.id===atual.id)continue;adiantaCapas([c]);if(await abreVideo(videoDe(c)).then(()=>true,()=>false))x=c;}
      await minimo;
      while(vivo&&!aVista())await espera(500);
      if(vivo&&x)setCenas([atual,x]);
    })();
    return()=>{vivo=false;clearTimeout(relogio);};
  },[atual&&atual.id]);
  // Terminada a passagem, o de baixo sai
  useEffect(()=>{if(cenas.length<2)return;const t=setTimeout(()=>setCenas(c=>c.slice(-1)),_FUNDE+100);return()=>clearTimeout(t);},[cenas]);
  if(!atual)return h(Boneco,{ex:exs[0],vivo:true,clima:true});
  return h("div",{ref,className:"rodizio"},cenas.map(ex=>{const url=videoDe(ex),nada=()=>{};
    return h("div",{key:ex.id,className:"rodizio__cena"},h(Capa,{url,falhou:nada}),h(VideoEx,{ex,url,falhou:nada}));}));
}
