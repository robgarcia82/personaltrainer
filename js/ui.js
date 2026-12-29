// Peças de interface compartilhadas: rota, log reativo, folha, avisos, campos.
const h=React.createElement,{useState,useEffect,useLayoutEffect,useRef,useMemo,useCallback,Fragment}=React;

// ── Ícones (traço 2px, 24x24) ─────────────────────────────────────
const TRACOS={
  pausa:["M9 6v12M15 6v12"],tocar:["M8 5l11 7-11 7z"],voltar:["M15 5l-7 7 7 7"],avancar:["M9 5l7 7-7 7"],baixo:["M6 9l6 6 6-6"],fechar:["M6 6l12 12M18 6L6 18"],
  lua:["M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z"],
  relogio:["M12 4a8 8 0 100 16 8 8 0 000-16z","M12 8v4.500l3 1.800"],
  certo:["M5 12.5l4.5 4.5L19 7.5"],lapis:["M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z","M13.5 7l3.5 3.5"],mais:["M12 5v14M5 12h14"],menos:["M5 12h14"],
  pessoa:["M12 4.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z","M5 19.5c.8-3.200 3.500-5 7-5s6.200 1.800 7 5"],
  treino:["M4 9.5v5M7.5 6.5v11M16.5 6.5v11M20 9.5v5M7.5 12h9"],
  medalhas:["M12 3.500a5.750 5.750 0 100 11.500 5.750 5.750 0 000-11.500z","M8.500 14.200L7 20.500l5-2.500 5 2.500-1.500-6.300"],
  coach:["M4 19V5M4 19h16","M7.5 14.5l4-4.5 3 3L20 7"],
  sair:["M14 4.5H7a2 2 0 00-2 2v11a2 2 0 002 2h7","M10.5 12H20M16.500 8.500L20 12l-3.500 3.500"],
  microfone:["M12 3.500a3 3 0 00-3 3v5a3 3 0 006 0v-5a3 3 0 00-3-3z","M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"],
  busca:["M11 4a7 7 0 100 14 7 7 0 000-14z","M16 16l4.500 4.500"],
  camera:["M4.500 8h3l1.500-2.500h6L16.500 8h3a1.500 1.500 0 011.500 1.500v8a1.500 1.500 0 01-1.500 1.500h-15A1.500 1.500 0 013 17.500v-8A1.500 1.500 0 014.500 8z","M12 10a3.250 3.250 0 100 6.500 3.250 3.250 0 000-6.500z"],
  enviar:["M12 19V5M5.5 11.5L12 5l6.500 6.500"],
  som:["M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z","M15.500 9.200a4 4 0 010 5.600M18 6.800a7.400 7.400 0 010 10.400"],mudo:["M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z","M16 9.500l5 5M21 9.500l-5 5"],
  dica:["M12 7v6M12 16.800v.01","M12 3.500a8.500 8.500 0 100 17 8.500 8.500 0 000-17z"],
  dieta:["M7 4v7a2.5 2.5 0 005 0V4M9.5 13.5V20M9.5 4v5","M17 20v-6c-1.5 0-2.5-1-2.5-4.500S15.500 4 17 4z"]
};
function Icone({nome,t}){
  return h("svg",{width:t||22,height:t||22,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},
    TRACOS[nome].map((d,i)=>h("path",{key:i,d})));
}

// ── Rota (#/treino/Superiores 1/31). O voltar do celular funciona. ─
let _travaRota=null;// durante uma série, o voltar não pode descartar o que está em curso
function rotaAtual(){return location.hash.replace(/^#\/?/,"").split("/").filter(Boolean).map(p=>{try{return decodeURIComponent(p);}catch(e){return p;}});}
function caminho(partes){return"#/"+partes.map(encodeURIComponent).join("/");}
function profundidade(){return(history.state&&history.state.d)||0;}
let _rotaVista=location.hash;
function _mudouRota(){_rotaVista=location.hash;window.dispatchEvent(new Event("guia:rota"));}
// Cada passo do histórico guarda `de` (a tela do atalho que trouxe até aqui; vazio pela barra de baixo),
// `y` (a rolagem de quando se saiu) e `g` (o que estava escolhido): voltar devolve a tela como estava
const _passo=()=>history.state||{};
function ir(partes,trocar,pelaBarra){
  if(trocar)history.replaceState({d:profundidade(),de:_passo().de},"",caminho(partes));
  else{
    history.replaceState(Object.assign({},_passo(),{y:window.scrollY}),"");
    history.pushState({d:profundidade()+1,de:pelaBarra?"":rotaAtual().join("/")||"treino"},"",caminho(partes));
  }
  _mudouRota();
}
// Um estado que sobrevive a sair da tela e voltar
function useDoPasso(k,ini){
  const[v,setV]=useState(()=>{const g=_passo().g;return g&&k in g?g[k]:ini;});
  return[v,x=>{setV(x);history.replaceState(Object.assign({},_passo(),{g:Object.assign({},_passo().g,{[k]:x})}),"");}];
}
function voltar(pai){guardaTela();if(profundidade()>0)history.back();else ir(pai,true);}
window.addEventListener("popstate",()=>{
  if(_travaRota){_saindo=null;history.pushState({d:profundidade()+1},"",_rotaVista||"#/");return;}
  _mudouRota();
});
function useRota(){
  const[r,setR]=useState(rotaAtual);
  useEffect(()=>{const f=()=>setR(rotaAtual());window.addEventListener("guia:rota",f);return()=>window.removeEventListener("guia:rota",f);},[]);
  return r;
}

// ── Montagem da tela ──────────────────────────────────────────────
// Os blocos visíveis chegam um depois do outro, em menos de meio segundo. A animação roda por
// cima da tela pronta: tudo já pode ser tocado, e nada fica escondido se ela não rodar.
const _ABRE=".pecas,.ex,.ex>*,.papo,.papo__inicio,.pilha,.bloco,.fluxo__centro";
function _blocos(el){return[...el.children].flatMap(f=>f.matches(_ABRE)&&!f.matches(".card")?_blocos(f):[f]);}
// O botão de voltar desfaz a chegada: a tela sai por onde entrou (`ida`) e, quando já quase sumiu,
// a anterior chega no mesmo rumo. Ao mesmo tempo, os textos das duas se misturavam. No gesto da borda não: o iOS já anima, e ficaria dobrado.
let _saindo=null;
function guardaTela(){
  const tela=document.querySelector("main.tela");_saindo=null;
  if(!tela||!tela.animate||_calmo())return;
  const folha=document.createElement("div"),pagina=document.createElement("div"),fundo=document.querySelector(".ob-fundo--treino");
  folha.className="sai sai--tela";folha.setAttribute("aria-hidden","true");folha.inert=true;
  if(!document.querySelector(".nav"))folha.style.zIndex=60;// sai de uma tela sem a barra de baixo: ela chega junto com a tela anterior
  pagina.style.top=-scrollY+"px";pagina.append(...[fundo,tela].filter(Boolean).map(copiaParada));folha.append(pagina);
  const rola=[...tela.querySelectorAll("*:not(video,video *)")],copias=pagina.lastChild.querySelectorAll("*");
  _saindo={folha,quando:performance.now(),rola:rola.flatMap((e,i)=>e.scrollLeft?[[copias[i],e.scrollLeft]]:[])};
}
function trocaDeVolta(tela,ida){
  const s=_saindo;_saindo=null;if(!s||performance.now()-s.quando>900)return false;
  const lado=ida==="dir"?1:ida==="esq"?-1:0,curva=getComputedStyle(tela).getPropertyValue("--curva").trim()||"ease-out",move=(x,y)=>"translate("+x+"px,"+y+"px)";
  document.body.append(s.folha);s.rola.forEach(([e,x])=>{e.scrollLeft=x;});
  s.folha.animate([{opacity:1,transform:"none"},{opacity:0,transform:move(lado*48,lado?0:36)}],{duration:150,easing:"cubic-bezier(.3,0,.8,.7)",fill:"forwards"});
  setTimeout(()=>s.folha.remove(),160);
  const nav=document.querySelector(".nav");if(nav&&s.folha.style.zIndex){const q=nav.animate([{opacity:0},{opacity:1}],{duration:200,delay:95,fill:"backwards"});setTimeout(()=>q.finish(),800);}
  let n=0;
  _blocos(tela).forEach(e=>{
    if(e.matches(".veu,.papo__fim,.oculto"))return;
    const r=e.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0||!r.height)return;
    const q=e.animate([{opacity:0,transform:move(lado*-28,lado?0:-18)},{opacity:1,transform:"none"}],{duration:280,delay:95+(e.matches(".rodape,.papo__campo")?0:Math.min(n++,8)*18),easing:curva,fill:"backwards"});
    setTimeout(()=>q.finish(),800);
  });
  return true;
}
function montaTela(tela,sentido,ida){
  if(!tela||!tela.animate||_calmo())return;
  if(trocaDeVolta(tela,ida))return;
  const volta=sentido==="volta",longe=28,x=sentido==="dir"?longe:sentido==="esq"?-longe:0,y=x||volta?0:18;
  const base=getComputedStyle(tela).getPropertyValue("--curva").trim()||"ease-out",alto=innerHeight;
  const chega=(e,de,atraso,dura)=>{try{
    const q=e.animate([Object.assign({offset:0},de)],{duration:dura,delay:atraso,easing:base,fill:"backwards"});
    setTimeout(()=>q.finish(),atraso+dura+250);// app em segundo plano congela a animação: o bloco não pode ficar escondido
  }catch(_){}};
  let n=0;
  _blocos(tela).slice(sentido!=="aba"?0:tela.querySelector(".heroi")?1:2).forEach(e=>{
    if(e.matches(".rodape,.papo__campo"))return chega(e,{opacity:0,transform:"translateY(28px)"},volta?0:90,240);
    if(e.matches(".veu,.papo__fim,.oculto,.semana"))return;// os dias ficam no mesmo lugar na Home e no dia
    const r=e.getBoundingClientRect();if(r.top>alto||r.left>innerWidth+longe||!r.height)return;
    if(volta)return chega(e,{opacity:0},0,160);
    chega(e,{opacity:0,transform:"translate("+x+"px,"+y+"px)"},Math.min(n++,8)*26,260);
  });
}

// ── Rolagem elástica ──────────────────────────────────────────────
// Os blocos atrasam um pouco em relação ao dedo e voltam como mola; quanto mais longe do toque,
// maior o atraso. Usa `translate`, separado do `transform` da montagem, e limpa tudo ao parar.
let _rolou=-1e9;// hora da última rolagem
let _emFesta=false;// a tela da medalha cobre tudo: os bonecos de baixo param
const _rolando=()=>_emFesta||performance.now()-_rolou<140;
const _ELASTICO=22;// px, no bloco mais distante do dedo
(function(){
  let itens=[],m={o:0,v:0},y=0,antes=0,rodando=false,dedo=null;
  const solta=()=>{itens.forEach(i=>{i.e.style.translate=i.e.style.willChange="";});itens=[];m={o:0,v:0};rodando=false;};
  const quadro=agora=>{
    if(!rodando)return;
    const ms=Math.max(1,agora-antes),dy=scrollY-y;antes=agora;y=scrollY;
    if(Math.abs(dy)>innerHeight*.6)return solta();// salto de tela, não rolagem
    m=passoMola(m,Math.max(-_ELASTICO,Math.min(_ELASTICO,dy/ms*14)),ms);
    if(!dy&&Math.abs(m.o)<.2&&Math.abs(m.v)<4)return solta();
    const foco=dedo===null?innerHeight/2:dedo;
    itens.forEach(i=>{i.e.style.translate="0 "+(m.o*Math.min(1.2,Math.abs(i.meio-y-foco)/innerHeight*1.3)).toFixed(2)+"px";});
    requestAnimationFrame(quadro);
  };
  window.addEventListener("touchstart",e=>{dedo=e.touches[0].clientY;},{passive:true});
  window.addEventListener("scroll",()=>{
    _rolou=performance.now();
    if(rodando||_calmo())return;
    const tela=document.querySelector("main.tela");if(!tela)return;
    itens=_blocos(tela).filter(e=>!e.matches(".rodape,.papo__campo,.papo__fim,.veu"))
      .map(e=>{const r=e.getBoundingClientRect();return{e,meio:r.top+r.height/2+scrollY};});
    itens.forEach(i=>{i.e.style.willChange="translate";});// camada própria: mover não redesenha o conteúdo
    rodando=true;y=scrollY;antes=performance.now();requestAnimationFrame(quadro);
  },{passive:true});
})();

// ── Estado compartilhado ──────────────────────────────────────────
function useLog(){
  const[log,setLog]=useState(getWorkoutLog);
  useEffect(()=>onLogChange(()=>setLog(getWorkoutLog())),[]);
  return log;
}
// Relógio de minuto: o app fica dias aberto, e "hoje" precisa virar junto.
function useAgora(){
  const[t,setT]=useState(Date.now);
  useEffect(()=>{
    const f=()=>setT(Date.now()),id=setInterval(f,60000);
    document.addEventListener("visibilitychange",f);
    return()=>{clearInterval(id);document.removeEventListener("visibilitychange",f);};
  },[]);
  return t;
}
function useTexto(k,padrao,validos){
  const[v,setV]=useState(()=>{let x=null;try{x=localStorage.getItem(k);}catch(e){}return validos.includes(x)?x:padrao;});
  return[v,useCallback(n=>{try{localStorage.setItem(k,n);}catch(e){}setV(n);},[k])];
}

// ── Avisos e confirmação ──────────────────────────────────────────
let _mostraAviso=null,_pedeConfirmacao=null;
function toast(msg,tipo){if(_mostraAviso)_mostraAviso({msg,tipo,id:Date.now()});}
function confirmar(op){return new Promise(ok=>{_pedeConfirmacao?_pedeConfirmacao(Object.assign({ok},op)):ok(false);});}
function Anfitriao(){
  const[aviso,setAviso]=useState(null),[conf,setConf]=useState(null),[texto,setTexto]=useState("");
  _mostraAviso=setAviso;_pedeConfirmacao=c=>{setTexto("");setConf(c);};
  useEffect(()=>{if(!aviso)return;const id=setTimeout(()=>setAviso(null),aviso.tipo==="erro"?6000:3200);return()=>clearTimeout(id);},[aviso]);
  const fecha=r=>{conf.ok(r);setConf(null);};
  return h(Fragment,null,
    h("div",{className:"avisos",role:"status","aria-live":"polite"},aviso&&h(Aviso,{key:aviso.id,aviso})),
    conf&&h(Folha,{titulo:conf.titulo,fechar:()=>fecha(false)},
      h("p",{className:"sec",style:{margin:"6px 0 16px"}},conf.texto),
      conf.digite&&h("label",{className:"campo",style:{display:"block",marginBottom:12}},
        h("span",{className:"peq sec"},"Digite "+conf.digite+" para confirmar"),
        h("input",{value:texto,onChange:e=>setTexto(e.target.value),autoCapitalize:"characters",autoComplete:"off",style:{fontSize:20,textAlign:"left"}})),
      h("button",{className:"btn"+(conf.perigo?" btn--perigo":""),disabled:!!conf.digite&&texto.trim().toUpperCase()!==conf.digite,onClick:()=>fecha(true)},conf.acao),
      h("button",{className:"btn btn--texto",onClick:()=>fecha(false)},"Cancelar")));
}
// Tudo o que entra com animação também sai com uma. Quando a peça deixa a tela, uma cópia parada dela
// faz a saída e some: quem fecha não precisa esperar, e vale para qualquer jeito de fechar
function copiaParada(e){
  const c=e.cloneNode(true),de=e.querySelectorAll("canvas"),para=c.querySelectorAll("canvas");
  de.forEach((x,i)=>{try{para[i].getContext("2d").drawImage(x,0,0);}catch(err){}});
  const ondas=c.querySelectorAll(".onda,.onda__anda");e.querySelectorAll(".onda,.onda__anda").forEach((x,i)=>{ondas[i].style.transform=getComputedStyle(x).transform;});// a cópia para onde a onda estava
  c.querySelectorAll("video").forEach(x=>x.remove());
  return c;
}
function saiDeCena(e,classe,ms){
  if(_calmo()||!e.isConnected)return;
  const c=copiaParada(e),r=e.getBoundingClientRect();
  c.removeAttribute("role");c.removeAttribute("aria-modal");c.setAttribute("aria-hidden","true");c.inert=true;c.classList.add("sai",classe);
  if(getComputedStyle(e).position!=="fixed")Object.assign(c.style,{position:"fixed",left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px",margin:0,zIndex:90});
  const rola=[e,...e.querySelectorAll(".folha,.fluxo,.ob__meio")],rolaC=[c,...c.querySelectorAll(".folha,.fluxo,.ob__meio")];
  document.body.appendChild(c);rola.forEach((x,i)=>{if(x.scrollTop)rolaC[i].scrollTop=x.scrollTop;});
  setTimeout(()=>c.remove(),ms);
}
function useSaida(classe,ms){const ref=useRef(null);useLayoutEffect(()=>{const e=ref.current;return()=>{if(e)saiDeCena(e,classe,ms);};},[]);return ref;}
function Aviso({aviso}){return h("div",{ref:useSaida("sai--desce",180),className:"aviso"+(aviso.tipo==="erro"?" aviso--erro":"")},aviso.msg);}
function Folha({titulo,classe,fechar,children}){
  const veu=useSaida("sai--folha",220),ref=useRef(null),fecharRef=useRef(fechar);fecharRef.current=fechar;
  useEffect(()=>{
    const antes=document.activeElement;
    ref.current.focus();
    const tecla=e=>{
      if(ref.current!==[...document.querySelectorAll(".veu:not(.sai--folha)>.folha")].pop())return;// uma folha em cima da outra: só a de cima responde
      if(e.key==="Escape"){e.stopPropagation();fecharRef.current();}
      if(e.key!=="Tab")return;
      const f=ref.current.querySelectorAll("button:not(:disabled),input,textarea,a[href]");if(!f.length)return;
      const p=f[0],u=f[f.length-1];
      if(e.shiftKey&&(document.activeElement===p||document.activeElement===ref.current)){e.preventDefault();u.focus();}
      else if(!e.shiftKey&&document.activeElement===u){e.preventDefault();p.focus();}
    };
    document.addEventListener("keydown",tecla,true);
    const rolagem=document.body.style.overflow;document.body.style.overflow="hidden";
    return()=>{document.removeEventListener("keydown",tecla,true);document.body.style.overflow=rolagem;if(antes&&antes.focus)antes.focus();};
  },[]);
  return h("div",{ref:veu,className:"veu",onClick:e=>{if(e.target===e.currentTarget)fechar();}},
    h("div",{className:"folha"+(classe?" "+classe:""),role:"dialog","aria-modal":true,"aria-label":titulo,tabIndex:-1,ref,style:{outline:"none"}},
      h("div",{className:"entre"},h("h2",null,titulo),
        h("button",{className:"btn-ic","aria-label":"Fechar",onClick:fechar,style:{marginRight:-10}},h(Icone,{nome:"fechar"}))),
      children));
}

function Camada({rotulo,children}){return h("div",{ref:useSaida("sai--desce",200),className:"fluxo",role:"dialog","aria-modal":true,"aria-label":rotulo},children);}

// ── Peças ─────────────────────────────────────────────────────────
// Na Poppins cada algarismo tem uma largura: cada um ganha uma casa fixa para o relógio não tremer
const casas=t=>[...t].map((c,i)=>h("span",{key:i,className:/\d/.test(c)?"casa":null,"aria-hidden":true},c));
function Relogio({s,classe}){
  const t=fmtRelogio(s);
  return h("div",{className:"num "+(classe||""),role:"timer","aria-label":t},casas(t));
}
// O exercício em cena, com luz cinza, no alto da tela. A barra e o título ficam por cima.
function Palco({ex,barra,classe,controles,parado,children}){
  return h("div",{className:"palco "+(classe||"")},
    h("div",{className:"palco__cena"},ex&&h(Demonstracao,{key:ex.id,ex,controles,parado})),
    h("div",{className:"palco__barra"},barra),children&&h("div",{className:"palco__texto"},children));
}
// Um traço por série, aceso quando ela é feita
const Riscos=({n,on})=>h("div",{className:"riscos","aria-hidden":true},Array.from({length:n},(_,i)=>h("i",{key:i,className:i<on?"on":""})));
function Topo({pai,titulo,children}){
  return h("div",{className:"topo"},
    h("button",{className:"btn-ic","aria-label":"Voltar",onClick:()=>voltar(pai)},h(Icone,{nome:"voltar"})),
    h("div",{className:"cresce"},titulo),
    children||h("span",{style:{width:44}}));
}
function Segmentado({rotulo,opcoes,valor,mudar}){
  return h("div",{className:"seg",role:"group","aria-label":rotulo},opcoes.map(([id,l])=>
    h("button",{key:id,"aria-pressed":valor===id,onClick:()=>mudar(id)},l)));
}
function Dobra({titulo,aberta,children}){
  const[ab,setAb]=useState(!!aberta);
  return h("div",{className:"dobra"+(ab?" aberta":"")},
    h("button",{"aria-expanded":ab,onClick:()=>setAb(!ab)},h("span",null,titulo),h(Icone,{nome:"baixo",t:18})),
    h("div",{className:"dobra__corpo"},h("div",null,h("div",{className:"dobra__dentro"},children))));
}
// ── Boneco 3D ─────────────────────────────────────────────────────
// Um desenho por quadro, para abrir uma lista inteira sem travar a tela. A fila espera o corpo chegar
const _aPintar=[];let _pintando=false;
function _pintaProximo(){const f=_aPintar.shift();if(!f){_pintando=false;return;}f();requestAnimationFrame(_pintaProximo);}
function _naVez(f){_aPintar.push(f);if(!_pintando){_pintando=true;Motor3D.abre().then(()=>requestAnimationFrame(_pintaProximo));}return()=>{const i=_aPintar.indexOf(f);if(i>=0)_aPintar.splice(i,1);};}
function _pinta(c,mov,k,giro,escala,forca,clima,livre){
  const L=c.clientWidth,A=c.clientHeight;if(!L||!A)return true;
  const w=Math.round(L*escala),alt=Math.round(A*escala);if(c.width!==w||c.height!==alt){c.width=w;c.height=alt;}
  let r=null;try{r=Motor3D.desenha(mov,k,giro,mov.camera[1],w,alt,forca,clima,livre);}catch(e){console.warn(e);}
  if(r)c.getContext("2d").drawImage(r.tela,r.x,r.y,w,alt,0,0,w,alt);
  return!!r;
}
const _calmo=()=>!!window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
// `vivo` anima (com `controles`, dá para girar e pausar); sem ele é a imagem parada das listas.
function Boneco({ex,vivo,controles,parado,clima}){
  const ref=useRef(null),giro=useRef(0),tempo=useRef(0),refaz=useRef(null);
  const[semGl,setSemGl]=useState(false),[pausa,setPausa]=useState(_calmo),[dica,setDica]=useState(()=>!leJSON("boneco_girado",false));
  const mov=MOVIMENTOS[ex.id];
  useEffect(()=>{giro.current=0;tempo.current=0;},[ex.id]);
  useEffect(()=>{
    const c=ref.current;if(!c||!mov||semGl)return;
    const anima=vivo&&!pausa&&!parado,capa=mov.capa==null?1:mov.capa;
    let quadro=0,visivel=true,antes=0,lentos=0,livre=0,falhas=0,escala=Math.min(2,window.devicePixelRatio||1);
    // Tela cheia não precisa de nitidez de foto: limita os pontos desenhados
    escala=Math.min(escala,Math.sqrt((vivo?700000:400000)/Math.max(1,c.clientWidth*c.clientHeight)));
    // No palco, o respiro no alto da cena (CSS) é a faixa do relógio e do menu: o personagem começa abaixo
    const mede=()=>{if(clima)livre=Math.min(.4,parseFloat(getComputedStyle(c.parentNode).paddingTop)/Math.max(1,c.clientHeight)||0);};mede();
    const desenha=()=>{if(!_pinta(c,mov,vivo?Motor3D.fase(tempo.current,mov.ciclo):capa,mov.camera[0]+giro.current,escala,vivo&&!mov.ciclo?null:1,clima,livre))falhas++?setSemGl(true):setTimeout(()=>{if(ref.current===c)desenha();},600);else falhas=0;};// uma segunda chance antes de desistir do 3D
    const passo=t=>{
      quadro=requestAnimationFrame(passo);
      if(!visivel||document.hidden){antes=0;return;}
      const d=antes?t-antes:33;if(d<30)return;antes=t;
      if(_emFesta)return;// a festa da medalha fica com o aparelho só para ela
      // Aparelho lento: menos pontos em vez de movimento aos saltos
      lentos=d>55&&d<400?lentos+1:0;if(lentos>4&&escala>.7){escala*=.8;lentos=0;}
      tempo.current+=Math.min(d,100)/1000;desenha();
    };
    refaz.current=()=>{if(!anima)desenha();};
    const tira=_naVez(()=>{desenha();if(anima)quadro=requestAnimationFrame(passo);});
    const olho=window.IntersectionObserver&&new IntersectionObserver(l=>{visivel=l[l.length-1].isIntersecting;});if(olho)olho.observe(c);
    const medida=window.ResizeObserver&&new ResizeObserver(()=>{mede();if(c.width&&!anima&&Math.abs(c.clientWidth*escala-c.width)>1)desenha();});if(medida)medida.observe(c);
    return()=>{tira();cancelAnimationFrame(quadro);if(olho)olho.disconnect();if(medida)medida.disconnect();};
  },[ex.id,vivo,pausa,parado,semGl]);
  if(!mov||semGl)return h(Foto,{ex,movimento:vivo});
  const gira=d=>{giro.current+=d;if(refaz.current)refaz.current();if(dica){setDica(false);gravaJSON("boneco_girado",true);}};
  const arrasta=e=>{
    if(!controles)return;const c=e.currentTarget;let x=e.clientX;
    const move=v=>{if(Math.abs(v.clientX-x)<1)return;gira((x-v.clientX)*.011);x=v.clientX;},solta=()=>{c.removeEventListener("pointermove",move);["pointerup","pointercancel"].forEach(n=>c.removeEventListener(n,solta));};
    try{c.setPointerCapture(e.pointerId);}catch(_){}
    c.addEventListener("pointermove",move);["pointerup","pointercancel"].forEach(n=>c.addEventListener(n,solta));
  };
  const tela=h("canvas",Object.assign({ref,className:"boneco"+(controles?" boneco--gira":"")},vivo&&controles
    ?{role:"img","aria-label":"Demonstração em 3D de "+ex.n+". Use as setas para girar.",tabIndex:0,onPointerDown:arrasta,
      onKeyDown:e=>{const d=({ArrowLeft:-.25,ArrowRight:.25})[e.key];if(d){e.preventDefault();gira(d);}}}
    :{"aria-hidden":true}));
  if(!controles)return tela;
  return h(Fragment,null,tela,dica&&h("span",{className:"boneco__dica peq","aria-hidden":true},"Arraste para girar"),
    h("button",{className:"btn-ic boneco__pausa","aria-label":pausa?"Tocar a demonstração":"Pausar a demonstração",onClick:()=>setPausa(!pausa)},h(Icone,{nome:pausa?"tocar":"pausa",t:20})));
}
// Fotos: no aparelho que não consegue desenhar o boneco, e nos exercícios que nasceram da foto de uma máquina
const _some=e=>{e.target.style.display="none";};
function Foto({ex,movimento}){
  const url=EX_IMGS[ex.id];
  if(movimento&&ex.video)return h("video",{src:ex.video,poster:url,autoPlay:true,loop:true,muted:true,playsInline:true,onError:_some,"aria-label":"Demonstração de "+ex.n});
  if(!url)return null;
  return h(Fragment,null,
    h("img",{src:url,alt:movimento?"Demonstração de "+ex.n:"",loading:movimento?"eager":"lazy",onError:_some}),
    movimento&&h("img",{className:"fim",src:url.replace("/0.jpg","/1.jpg"),alt:"",onError:_some}));
}
// Régua de arrastar: um traço por passo, e os do meio crescem em lima. Desenhada em canvas,
// porque anda a cada quadro. `pos` é a posição em passos; o valor é o traço mais perto do meio.
const _VAO=12;
// Só o campo de digitar manda nela de fora, por `pega`: seguir `valor` a cada desenho a faria
// voltar para um número atrasado no meio do impulso.
function Regua({pega,rotulo,unidade,valor,mudar,passo,min,max}){
  const ref=useRef(null),muda=useRef(mudar);muda.current=mudar;
  const kMin=Math.ceil(min/passo),kMax=Math.floor(max/passo),marca=passo<1?4:5,longe=Math.max(4,(kMax-kMin)/6);
  useEffect(()=>{
    const c=ref.current,g=c.getContext("2d");let pos=Math.min(kMax,valor/passo),dito=valor,quadro=0,larg=0,alt=0;
    const letra=getComputedStyle(c).fontFamily;
    const desenha=()=>{
      const meio=larg/2,base=alt-20,n=Math.ceil(meio/_VAO)+1,k0=Math.round(pos);
      g.clearRect(0,0,larg,alt);g.lineCap="round";g.lineWidth=3.5;g.textAlign="center";g.font="500 11px "+letra;
      for(let k=Math.max(kMin,k0-n);k<=Math.min(kMax,k0+n);k++){
        const d=Math.abs(k-pos),x=meio+(k-pos)*_VAO,verde=Math.max(0,Math.min(1,2-d));
        const y=base-6-38/(1+(d/2.6)*(d/2.6));
        const traco=(cor,a)=>{g.globalAlpha=a;g.strokeStyle=cor;g.beginPath();g.moveTo(x,base);g.lineTo(x,y);g.stroke();};
        traco("#565656",1);if(verde)traco("#C6FF00",verde);
        if(k%marca===0){g.globalAlpha=1;g.fillStyle="#969696";g.fillText(fmtNum(k*passo),x,alt-3);}
      }
      g.globalAlpha=1;
    };
    const fala=()=>{const v=num1(Math.max(kMin,Math.min(kMax,Math.round(pos)))*passo);if(v!==dito){dito=v;vibra(8);muda.current(v);}};
    const para=()=>{cancelAnimationFrame(quadro);quadro=0;};
    // Desliza até `alvo`. Quem arrasta vê o número andar junto; quem digita, só a régua
    const vai=(alvo,avisa)=>{
      para();let antes=performance.now();
      if(_calmo()){pos=alvo;desenha();if(avisa)fala();return;}
      const anda=t=>{
        pos+=(alvo-pos)*(1-Math.exp(-Math.min(50,Math.max(0,t-antes))/90));antes=t;
        const chegou=Math.abs(alvo-pos)<.01;if(chegou)pos=alvo;
        desenha();if(avisa)fala();quadro=chegou?0:requestAnimationFrame(anda);
      };
      quadro=requestAnimationFrame(anda);
    };
    const solto=k=>Math.max(kMin,Math.min(kMax,Math.round(k)));
    const mede=()=>{
      const r=Math.min(3,window.devicePixelRatio||1);larg=c.clientWidth;alt=c.clientHeight;
      c.width=Math.round(larg*r);c.height=Math.round(alt*r);g.setTransform(r,0,0,r,0,0);desenha();
    };
    const ob=new ResizeObserver(mede);ob.observe(c);mede();
    pega.current={
      mostra:v=>{dito=v;vai(Math.min(kMax,v/passo),false);},
      tecla:d=>vai(solto(Math.round(pos)+d),true),
      arrasta:e=>{
        if(document.activeElement&&document.activeElement.tagName==="INPUT")document.activeElement.blur();
        para();let x=e.clientX,t=e.timeStamp,v=0,andou=0;
        const move=m=>{
          const dx=m.clientX-x,dt=Math.max(1,m.timeStamp-t);if(!dx)return;
          const fora=pos<kMin&&dx>0||pos>kMax&&dx<0;// nas pontas a régua cede pouco
          pos-=dx/_VAO*(fora?.25:1);v=v*.6-dx/_VAO/dt*.4;andou+=Math.abs(dx);x=m.clientX;t=m.timeStamp;desenha();fala();
        };
        const solta=s=>{
          c.removeEventListener("pointermove",move);["pointerup","pointercancel"].forEach(n=>c.removeEventListener(n,solta));
          if(s.type==="pointerup"&&andou<5){const q=c.getBoundingClientRect();vai(solto(pos+(s.clientX-q.left-q.width/2)/_VAO),true);}
          else vai(solto(pos+(s.timeStamp-t<80?Math.max(-longe,Math.min(longe,v*160)):0)),true);
        };
        try{c.setPointerCapture(e.pointerId);}catch(_){}
        c.addEventListener("pointermove",move);["pointerup","pointercancel"].forEach(n=>c.addEventListener(n,solta));
      }};
    return()=>{para();ob.disconnect();};
  },[passo,min,max]);
  return h("canvas",{ref,className:"regua",role:"slider",tabIndex:0,"aria-label":rotulo,"aria-valuemin":min,"aria-valuemax":Math.max(max,valor),"aria-valuenow":valor,"aria-valuetext":fmtNum(valor)+(unidade?" "+unidade:""),
    onPointerDown:e=>{if(e.button===0)pega.current.arrasta(e);},
    onKeyDown:e=>{const d=({ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-5,PageUp:5})[e.key];if(d){e.preventDefault();pega.current.tecla(d);}}});
}
// Número de digitar em cima, régua de arrastar embaixo
function CampoNumero({rotulo,unidade,valor,mudar,passo,min,max,ate}){
  const[txt,setTxt]=useState(null);// null = mostra o valor; string = digitando
  const mostra=txt!==null?txt:fmtNum(valor),regua=useRef(null);
  const digita=t=>{
    setTxt(t);const n=parseFloat(t.replace(",","."));if(isNaN(n))return;
    const v=num1(Math.min(max,Math.max(min,n)));mudar(v);regua.current.mostra(v);
  };
  return h("div",{className:"campo campo--regua"},
    h("label",null,h("span",{className:"campo__titulo"},rotulo),
      h("span",{className:"campo__valor"},
        h("input",{"aria-label":rotulo+(unidade?" em "+unidade:""),inputMode:unidade?"decimal":"numeric",value:mostra,style:{width:Math.max(1,mostra.length-(/[.,]/.test(mostra)?.5:0))+"ch"},
          onFocus:e=>e.target.select(),
          onChange:e=>digita(e.target.value.replace(/[^\d.,]/g,"")),
          onBlur:()=>setTxt(null),onKeyDown:e=>{if(e.key==="Enter")e.target.blur();}}),
        unidade&&h("span",null,unidade)),
      h("span",{className:"ter"},h(Icone,{nome:"lapis",t:18}))),
    h(Regua,{pega:regua,rotulo,unidade,valor,mudar,passo,min,max:ate}));
}
function CampoPse({valor,mudar,alvo,cardio}){
  const nivel=nivelPse(valor,alvo),TEXTO=cardio?PSE_CARDIO:PSE_TEXTO;
  return h("div",{className:"campo"},
    h("div",{className:"entre"},h("span",{className:"campo__titulo",id:"rot-pse"},"Esforço (PSE)"),alvo&&alvo[1]>0&&h("span",{className:"chip"},"Alvo "+faixa(alvo[0],alvo[1]))),
    h("div",{className:"pse",role:"radiogroup","aria-labelledby":"rot-pse"},[1,2,3,4,5,6,7,8,9,10].map(n=>
      h("button",{key:n,type:"button",role:"radio","aria-checked":valor===n,"aria-label":n+": "+TEXTO[n],
        className:(nivelPse(n,alvo)==="dentro"?"alvo-pse ":"")+(valor===n&&nivel?"pse--"+nivel:""),onClick:()=>mudar(n)},n))),
    h("p",{className:"peq sec",style:{marginTop:10,minHeight:19},"aria-live":"polite"},valor?TEXTO[valor]+(nivel==="baixo"?". Abaixo do alvo":nivel==="alto"?". Acima do alvo":""):cardio?"Dava para conversar?":"Quantas repetições ainda sairiam?"));
}
// Fim da régua. Digitando passa disso, porque há fichas de 12 a 15 repetições
const REGUA_CARGA=120,CARGA_MAX=300,REPS_MAX=100;
function CamposSerie({v,mudar,alvo}){
  return h("div",{className:"pilha"},
    h(CampoNumero,{rotulo:"Carga",unidade:"kg",valor:v.carga,mudar:x=>mudar({carga:x}),passo:.5,min:0,max:CARGA_MAX,ate:REGUA_CARGA}),
    h(CampoNumero,{rotulo:"Repetições",valor:v.reps,mudar:x=>mudar({reps:Math.round(x)}),passo:1,min:1,max:REPS_MAX,ate:fimDaReguaDeReps()}),
    h(CampoPse,{valor:v.pse,mudar:x=>mudar({pse:x}),alvo}));
}
// Corrigir ou apagar uma série já salva
function EditorSerie({serie,fechar,alvo}){
  const cardio=ehCardio(serie),[v,setV]=useState(cardio?{minutos:Number(serie.minutos),km:Number(serie.km)||0,pse:Number(serie.pse)||null}:{carga:Number(serie.carga)||0,reps:Number(serie.reps)||1,pse:Number(serie.pse)||null});
  const salva=()=>{
    if(updateSet(serie.id,v)){toast(cardio?"Cardio atualizado.":"Série atualizada.");fechar();}
    else toast("Não deu para salvar: o aparelho está sem espaço.","erro");
  };
  const apaga=async()=>{
    fechar();
    if(await confirmar({titulo:cardio?"Apagar este cardio?":"Apagar esta série?",texto:serie.exerciseName+", "+textoSerie(serie)+". "+(cardio?"Ele":"Ela")+" sai do histórico e dos gráficos.",acao:cardio?"Apagar cardio":"Apagar série",perigo:true})){
      if(deleteSet(serie.id))toast(cardio?"Cardio apagado.":"Série apagada.");
    }
  };
  return h(Folha,{titulo:cardio?"Corrigir cardio":"Corrigir série",fechar},
    h("p",{className:"sec",style:{marginBottom:14}},serie.exerciseName+", "+fmtDiaAno(serie.ts)),
    h(cardio?CamposCardio:CamposSerie,{ex:EX.find(x=>x.id===serie.exerciseId),v,mudar:p=>setV(a=>Object.assign({},a,p)),alvo}),
    h("button",{className:"btn btn--acao",style:{marginTop:16},disabled:!v.pse,onClick:salva},"Salvar correção"),
    h("button",{className:"btn btn--texto btn--perigo",onClick:apaga},cardio?"Apagar cardio":"Apagar série"));
}

// ── Som e tela acesa ──────────────────────────────────────────────
// O iOS só toca áudio criado num toque: o contexto nasce em "Começar série". Ligação, Siri ou troca
// de app o interrompem, por isso todo toque seguinte (e a volta ao app) o acorda de novo.
let _audio=null,_alarme=null;
function preparaAudio(){try{_audio=_audio||new(window.AudioContext||window.webkitAudioContext)();if(_audio.state!=="running")_audio.resume().catch(()=>{});}catch(e){}}
const _acordaAudio=()=>{if(_audio)preparaAudio();};
window.addEventListener("click",_acordaAudio,true);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")_acordaAudio();});
function vibra(p){try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}}
// "playback" é o que toca com a chave de silencioso ligada. Só durante o alarme: ele pausa a música.
function _sessaoDeAudio(tipo){try{if(navigator.audioSession)navigator.audioSession.type=tipo;}catch(e){}}
// Quatro bipes de despertador, agudos porque o alto-falante do celular quase não toca grave
function _bipes(a,saida){
  [0,.13,.26,.39].forEach(t=>{const o=a.createOscillator(),g=a.createGain(),q=a.currentTime+.02+t;
    o.type="square";o.frequency.value=2093;o.connect(g);g.connect(saida);
    g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(.55,q+.005);g.gain.setValueAtTime(.55,q+.08);g.gain.linearRampToValueAtTime(0,q+.095);
    o.start(q);o.stop(q+.1);});
}
// Toca por uns 20 s ou até o próximo toque na tela, em qualquer lugar
function tocaAlarme(){
  calaAlarme();
  const este=_alarme={n:0};
  _sessaoDeAudio("playback");
  const toca=()=>{
    if(_alarme!==este)return;
    if(++este.n>20)return calaAlarme();
    vibra([90,40,90,40,90,40,90]);
    try{
      if(!_audio)return;
      if(_audio.state==="running")_bipes(_audio,_audio.destination);
      else _audio.resume().catch(()=>{});// os próximos bipes já o encontram acordado
    }catch(e){}
  };
  este.id=setInterval(toca,1000);toca();
}
["pointerdown","keydown"].forEach(e=>window.addEventListener(e,()=>calaAlarme(),true));
function calaAlarme(){if(!_alarme)return;clearInterval(_alarme.id);_alarme=null;vibra(0);_sessaoDeAudio("auto");}
function useTelaAcesa(ligada){
  useEffect(()=>{
    if(!ligada||!navigator.wakeLock)return;
    let trava=null,vivo=true;
    const pede=()=>{if(document.visibilityState==="visible")navigator.wakeLock.request("screen").then(t=>{if(vivo)trava=t;else t.release();}).catch(()=>{});};
    pede();document.addEventListener("visibilitychange",pede);
    return()=>{vivo=false;document.removeEventListener("visibilitychange",pede);if(trava)trava.release().catch(()=>{});};
  },[ligada]);
}
