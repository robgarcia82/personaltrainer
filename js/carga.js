// Carga inicial: na primeira vez, baixa as fotos, o corpo 3D e os vídeos do começo antes de abrir o app, e guarda no aparelho.
// Os vídeos dos exercícios vêm depois, sem ninguém esperar: até lá a foto fica no lugar.
const _GUARDADAS="guia-treino-imagens";// o mesmo nome que o sw.js usa
async function pega(url){
  let c=null;try{c=await caches.open(_GUARDADAS);const r=await c.match(url);if(r)return r;}catch(_){c=null;}
  const r=await fetch(url);if(!r.ok)throw new Error(url+" "+r.status);
  if(c&&r.status===200)try{await c.put(url,r.clone());}catch(_){}// sem espaço: segue sem guardar
  return r;
}
const _daPasta=(de,nomes)=>nomes.map(n=>"videos/"+de+"/"+n+"-1");
function fotosDaCarga(){
  const pessoas=["homem","mulher"];
  return["videos/abertura-1"].concat(_daPasta("pessoas",pessoas),_daPasta("corpos",pessoas.flatMap(q=>Object.keys(CORPOS).map(c=>q+"-"+c))),
    _daPasta("lugares",Object.keys(LOCAIS)),_daPasta("aparelhos",Object.keys(ITENS).concat("nivel1","nivel2","nivel3")),
    pessoas.flatMap(q=>Object.keys(VIDEOS[q]).map(id=>"videos/"+q+"/"+id+"-"+VIDEOS[q][id])));
}
// Muda quando entra foto nova; sem mudança, o app abre direto
const _seloDaCarga=()=>{let s=7;fotosDaCarga().join().split("").forEach(c=>{s=(s*31+c.charCodeAt(0))>>>0;});return s;};
const _fotos=[];// presas aqui, o navegador não descarta e elas aparecem na hora
const _abreFoto=url=>new Promise((ok,nao)=>{const i=new Image();i.onload=()=>{_fotos.push(i);_capas.add(url);ok();};i.onerror=nao;i.src=url+".jpg";});
const CARGA={feito:0,pronta:false,comecou:false,ouve:new Set()};
const _avisaCarga=()=>CARGA.ouve.forEach(f=>f());
function abreCarga(){if(!CARGA.pronta){CARGA.pronta=true;_avisaCarga();setTimeout(_restoDosVideos,5000);}}
async function _emFila(l,n,faz){const f=l.slice();await Promise.all(Array.from({length:n},async()=>{while(f.length)await faz(f.shift());}));}
async function _restoDosVideos(){
  if(navigator.connection&&navigator.connection.saveData)return;
  for(const x of EX){const u=videoDe(x);if(u)try{await pega(u+".mp4");}catch(_){return;}}
}
function comecaCarga(){
  if(CARGA.comecou)return;CARGA.comecou=true;
  const selo=_seloDaCarga(),fotos=fotosDaCarga(),foto=async u=>{await pega(u+".jpg");await _abreFoto(u);};
  if(leJSON("carga",0)===selo){// já está no aparelho: abre, e deixa as fotos à mão sem segurar nada
    abreCarga();setTimeout(()=>_emFila(fotos,4,u=>foto(u).catch(()=>{})),1200);return;
  }
  const videos=lePerfil()?[]:_daPasta("pessoas",["homem","mulher"]).concat(Object.keys(_CENAS).map(k=>videoDe(_cena(k))).filter(Boolean));
  const letra=()=>document.fonts?Promise.race([Promise.all([400,500,600,700].map(p=>document.fonts.load(p+" 16px Poppins"))),new Promise(ok=>setTimeout(ok,4000))]):null;
  // O peso é o tamanho aproximado, em KB, para a barra andar no ritmo do que falta
  const partes=fotos.map(u=>[20,()=>foto(u)]);
  partes.splice(1,0,...videos.map(u=>[180,()=>abreVideo(u)]),[385,()=>Motor3D.abre()],[40,letra]);
  const total=partes.reduce((a,p)=>a+p[0],0);let soma=0,falhas=0;
  _emFila(partes,6,async([peso,faz])=>{
    try{await faz();}catch(_){await new Promise(ok=>setTimeout(ok,700));try{await faz();}catch(e){falhas++;}}
    soma+=peso;CARGA.feito=soma/total;_avisaCarga();
  }).then(()=>{if(!falhas)gravaJSON("carga",selo);setTimeout(abreCarga,450);});// a barra termina de encher
}
function useCarga(){const[,muda]=useState(0);useEffect(()=>{const f=()=>muda(x=>x+1);CARGA.ouve.add(f);return()=>CARGA.ouve.delete(f);},[]);return CARGA;}
// Quem não espera vai direto: para o treino, se já tem ficha, ou para a primeira pergunta (as respostas dadas ficam)
function entraSemEsperar(){
  if(mostraEntrada())ficaSemConta();// a conta continua oferecida na tela de treino
  if(!lePerfil()){const d=leJSON(RASCUNHO_KEY,null);if(d)gravaJSON(RASCUNHO_KEY,{passo:"abertura",r:d.r});}
  if(location.hash)history.replaceState(null,"",location.pathname+location.search);
  abreCarga();
}
// No lugar dos botões da entrada. Na internet ruim da academia, dá para entrar sem esperar
function Carregando(){
  const{feito}=useCarga(),[lento,setLento]=useState(false),pct=Math.round(feito*100);
  useEffect(()=>{const t=setTimeout(()=>setLento(true),12000);return()=>clearTimeout(t);},[]);
  return h("div",{className:"previa"},
    h("div",{className:"previa__linha"},h("span",null,"Carregando"),h("b",null,pct+"%")),
    h("div",{className:"previa__barra",role:"progressbar","aria-label":"Carregando o app","aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":pct},h("i",{style:{transform:"scaleX("+feito+")"}})),
    (feito>=.3||lento)&&feito<1&&h("button",{className:"btn previa__pula",onClick:entraSemEsperar},"Entrar sem esperar"));
}
