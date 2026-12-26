// O que a câmera entende de um exercício: conta as repetições e vê como cada uma saiu. Só contas, sem tela.
// O corpo chega como 33 pontos (MediaPipe). Cada exercício olha para uma articulação, que vai do ângulo
// `de` (começo da repetição) ao `ate` (o ponto mais longe) e volta. Os números saíram dos vídeos do app.
const _PONTOS_DE={ombro:[11,12],cotovelo:[13,14],punho:[15,16],quadril:[23,24],joelho:[25,26],pe:[27,28]};
const _JUNTAS={cotovelo:["ombro","cotovelo","punho"],ombro:["quadril","ombro","cotovelo"],quadril:["ombro","quadril","joelho"],joelho:["quadril","joelho","pe"]};
const OSSOS=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
// exc: em que metade a carga desce, a que se faz devagar. As frases são ditas em voz alta: curtas.
// ritmo: segundos para ir, segurar, voltar e respirar, como na instrução de cada exercício:
// 1 na subida e 2 na descida, ou 3 nos de `_DESCE_EM_3`. A curva já vai parando perto das pontas, e isso conta como
// pausa: "aperte por 1 segundo" vira .3 aqui, "por 2 segundos" vira 1.3 e, sem pausa na instrução, .1. passos: o que se
// lê ao lado da bolinha em cada parte. desce: a ida é para baixo, e a bolinha desce junto com o corpo
const TIPOS_CAMERA={
  agacha:{junta:"joelho",exc:"ida",curta:"Desça um pouco mais",rapida:"Desça mais devagar",regras:["valgo"],ritmo:[2,.1,1,.2],passos:["Desça","Segure","Suba"],desce:1},
  dobra:{junta:"quadril",exc:"ida",curta:"Quadril mais para trás",rapida:"Desça mais devagar",regras:["joelho"],ritmo:[2,.1,1,.2],passos:["Desça","Segure","Suba"],desce:1},
  eleva:{junta:"ombro",exc:"volta",curta:"Suba até a altura do ombro",rapida:"Segure a descida",regras:["alto","balanco","desigual"],ritmo:[1,.3,2,.1],passos:["Suba","Segure","Desça"]},
  rosca:{junta:"cotovelo",exc:"volta",curta:"Suba até o fim",rapida:"Segure a descida",regras:["cotovelo","balanco"],ritmo:[1,.3,2,.1],passos:["Suba","Segure","Desça"]},
  triceps:{junta:"cotovelo",exc:"volta",curta:"Estique o braço até o fim",rapida:"Volte mais devagar",regras:["cotovelo","balanco"],ritmo:[1,.1,2,.1],passos:["Estique","Segure","Volte"],desce:1},
  empurra:{junta:"ombro",exc:"volta",curta:"Estique os braços lá em cima",rapida:"Desça mais devagar",regras:["balanco"],ritmo:[1,.1,2,.1],passos:["Suba","Segure","Desça"]},
  puxa:{junta:"ombro",exc:"volta",curta:"Puxe até o peito",rapida:"Volte mais devagar",regras:["balanco"],ritmo:[1,.3,2,.1],passos:["Puxe","Segure","Volte"],desce:1},
  rema:{junta:"cotovelo",exc:"volta",curta:"Leve o cotovelo mais para trás",rapida:"Volte mais devagar",regras:["balanco"],ritmo:[1,.3,2,.1],passos:["Puxe","Segure","Volte"]},
  ponte:{junta:"quadril",exc:"volta",curta:"Suba mais o quadril",rapida:"Desça mais devagar",regras:[],ritmo:[1,.3,2,.1],passos:["Suba","Segure","Desça"]},
  estende:{junta:"joelho",exc:"volta",curta:"Estique até o fim",rapida:"Volte mais devagar",regras:[],ritmo:[1,.3,2,.1],passos:["Estique","Segure","Volte"]},
  abdominal:{junta:"quadril",exc:"volta",curta:"Suba um pouco mais",rapida:"Desça mais devagar",regras:[],ritmo:[1,.3,2,.1],passos:["Suba","Segure","Desça"]}
};
const FALHAS={
  valgo:"Joelhos para fora",joelho:"Dobre menos os joelhos",alto:"Pare na altura do ombro",balanco:"Tronco parado, sem embalo",
  desigual:"Suba os dois lados juntos",cotovelo:"Cotovelos parados"
};
const VISTAS_CAMERA={frente:"de frente",lado:"de lado",diagonal:"na diagonal",braco:"de lado, com o braço que trabalha virado"};
const _NABARRA={curta:"Suba até o peito chegar na barra",rapida:"Desça mais devagar",passos:["Suba","Segure","Desça"],desce:0},_PUXA_DESCE=["Puxe","Segure","Desça"];
// tipo, vista, de, até. `junta` troca a do tipo; `um` é feito um lado por vez; `fundo` usa a profundidade.
// `ou`: quanto o braço está abaixo das costas (`pende`), em graus, no começo e no fim. Vale o que mostrar mais movimento: na remada de um braço,
// o cotovelo some quando o braço que puxa está do outro lado do corpo, e o ombro continua aparecendo
const CAMERA_EX={
  27:["agacha","diagonal",150,64,{fundo:1}],93:["agacha","diagonal",150,72,{fundo:1}],105:["agacha","diagonal",152,74,{fundo:1}],113:["agacha","diagonal",147,64,{fundo:1}],89:["agacha","diagonal",159,90,{fundo:1}],
  21:["dobra","lado",160,75,{fundo:1}],111:["dobra","lado",157,73,{fundo:1,regras:[],ritmo:[2,.1,1,.5]}],112:["dobra","diagonal",163,72,{fundo:1,regras:[],ritmo:[.8,0,.7,.1]}],
  54:["eleva","frente",21,94],107:["eleva","frente",22,95],15:["eleva","frente",14,99,{um:1}],17:["eleva","braco",3,79,{um:1}],
  11:["rosca","diagonal",172,54],53:["rosca","diagonal",166,50],108:["rosca","diagonal",174,42],12:["rosca","diagonal",163,98],
  5:["triceps","lado",95,168],109:["triceps","lado",106,171],
  13:["empurra","diagonal",72,152],14:["empurra","diagonal",32,150],88:["empurra","diagonal",58,155],106:["empurra","frente",32,165],118:["empurra","diagonal",58,168],
  7:["puxa","diagonal",145,46],102:["puxa","diagonal",145,42,{ritmo:[1,.1,2,.1]}],25:["puxa","diagonal",163,56,_NABARRA],26:["puxa","lado",162,40,_NABARRA],76:["puxa","braco",168,32,{um:1}],
  8:["rema","lado",73,6,{junta:"ombro"}],103:["rema","lado",79,6,{junta:"ombro"}],84:["rema","lado",162,88],
  9:["rema","braco",166,88,{um:1,ou:[74,25],passos:_PUXA_DESCE}],85:["rema","lado",168,88,{passos:_PUXA_DESCE}],114:["rema","braco",174,88,{um:1,ou:[56,5],passos:_PUXA_DESCE,ritmo:[1,.1,2,.1]}],
  95:["ponte","lado",129,161,{fundo:1,ritmo:[1,1.3,2,.1]}],120:["ponte","lado",94,158],
  80:["estende","lado",89,162],78:["estende","lado",174,78,{ritmo:[1,.1,2,.1],curta:"Dobre os joelhos até o fim",passos:["Puxe","Segure","Volte"]}],
  79:["estende","lado",150,75,{exc:"ida",curta:"Desça um pouco mais",rapida:"Desça mais devagar",ritmo:[2,.1,1,.2],passos:["Desça","Segure","Suba"],desce:1}],
  24:["abdominal","diagonal",172,98],42:["abdominal","lado",155,112,{fundo:1,curta:"Desça um pouco mais",rapida:"Volte mais devagar",passos:["Desça","Segure","Volte"],desce:1}]
};
// Nestes a instrução pede a descida em 3 segundos
const _DESCE_EM_3=new Set([93,105,113,89,107,108,109,88,106,118,102,103,84,114,120,80,78,79]);
function cameraDe(ex){
  const c=ex&&CAMERA_EX[ex.id];if(!c)return null;
  const o=c[4]||{},t=TIPOS_CAMERA[c[0]];
  const r=Object.assign({tipo:c[0],vista:c[1],de:c[2],ate:c[3]},t,o,{junta:o.junta||t.junta}),ritmo=[...r.ritmo];
  if(_DESCE_EM_3.has(ex.id))ritmo[r.exc==="ida"?0:2]=3;
  return Object.assign(r,{ritmo});
}

const _VE=.5;// abaixo disso o ponto é palpite
function _angulo(a,b,c){
  let e=0,m=0,n=0;for(let i=0;i<a.length;i++){const u=a[i]-b[i],v=c[i]-b[i];e+=u*v;m+=u*u;n+=v*v;}
  return m&&n?Math.acos(Math.max(-1,Math.min(1,e/Math.sqrt(m*n))))*180/Math.PI:0;
}
// Pontos da tela em pixels (a imagem não é quadrada) e, quando pedido, os de profundidade em metros
function _corpo(pts,mundo,larg,alt){
  const xy=i=>[pts[i].x*larg,pts[i].y*alt],xyz=i=>[mundo[i].x,mundo[i].y,mundo[i].z],ve=i=>pts[i].visibility==null?1:pts[i].visibility;
  const visto=(j,l)=>Math.min(..._JUNTAS[j].map(p=>ve(_PONTOS_DE[p][l])));
  const junta=(j,l,fundo)=>_angulo(..._JUNTAS[j].map(p=>(fundo&&mundo?xyz:xy)(_PONTOS_DE[p][l])));
  // A média dos dois lados, ou só o que a câmera vê
  const media=(j,fundo)=>{const v=[visto(j,0),visto(j,1)],m=Math.max(...v),bons=[0,1].filter(l=>v[l]>_VE&&v[l]>m-.25);return bons.length?bons.reduce((s,l)=>s+junta(j,l,fundo),0)/bons.length:null;};
  const meio=p=>{const[a,b]=_PONTOS_DE[p].map(xy);return[(a[0]+b[0])/2,(a[1]+b[1])/2];};
  const o=meio("ombro"),q=meio("quadril"),tronco=Math.hypot(o[0]-q[0],o[1]-q[1]);
  const abre=p=>{const[a,b]=_PONTOS_DE[p].map(xy);return Math.abs(a[0]-b[0]);};
  // Quanto o tronco está deitado, em graus, e quanto o braço pende abaixo dele: negativo quando o cotovelo passa das costas.
  // `tam` é o tamanho do corpo: de frente e inclinado, o tronco encurta e o ombro não
  const tira=(a,b)=>a.map((x,i)=>x-b[i]),vezes=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),eixo=()=>{const m=p=>{const[a,b]=_PONTOS_DE[p].map(xyz);return a.map((x,i)=>(x+b[i])/2);},v=tira(m("quadril"),m("ombro")),n=Math.hypot(...v)||1;return v.map(x=>x/n);};
  const deita=()=>Math.acos(Math.max(-1,Math.min(1,eixo()[1])))*180/Math.PI;
  const pende=l=>{const e=eixo(),v=tira(xyz(_PONTOS_DE.cotovelo[l]),xyz(_PONTOS_DE.ombro[l])),n=Math.sqrt(Math.max(1e-6,1-e[1]*e[1]));return Math.atan2((v[1]-vezes(v,e)*e[1])/n,vezes(v,e))*180/Math.PI;};
  return{ve,visto,junta,media,tronco,abre,deita,pende,tam:Math.max(tronco,abre("ombro")*1.3),inclina:Math.atan2(o[0]-q[0],q[1]-o[1])*180/Math.PI};
}
const _precisa=c=>[...new Set(_JUNTAS[c.junta].concat("ombro","quadril"))];
const _LONGE={pe:"Afaste o celular: não vejo seus pés",joelho:"Afaste o celular: não vejo suas pernas",punho:"Afaste o celular: não vejo suas mãos",cotovelo:"Afaste o celular: não vejo seus braços",quadril:"Afaste o celular: não vejo o quadril",ombro:"Afaste o celular: não vejo os ombros"};
const _dentro=p=>p.x>.01&&p.x<.99&&p.y>.01&&p.y<.99&&(p.visibility==null||p.visibility>_VE);
// As partes que o exercício usa e a câmera não está vendo. De lado, basta ver um dos dois lados
const partesQueFaltam=(c,pts)=>_precisa(c).reverse().filter(p=>!_PONTOS_DE[p].some(i=>_dentro(pts[i])));
const _CHEGUE="Chegue um pouco mais perto";
// O corpo cabe na imagem? "" quando a distância está certa, ou o que a pessoa precisa fazer.
// `tronco`: durante a série, o maior dos últimos segundos, porque inclinado ele parece menor
function distancia(c,pts,larg,alt,tronco){
  if(!pts||!pts.length)return"Fique na frente da câmera";
  const falta=partesQueFaltam(c,pts)[0];
  if(falta)return _LONGE[falta];
  return(tronco||_corpo(pts,null,larg,alt).tam)<alt*.09?_CHEGUE:"";
}
// A câmera vê a pessoa, mas nada do que o exercício mede se mexe
const _PARADO=7000,semMovimento=c=>c.um?"Não vejo o braço que trabalha. Vire esse braço para o celular":"Não vejo o movimento. Fique "+VISTAS_CAMERA[c.vista]+" para o celular";
// Antes da série: além da distância, o lado do corpo virado para a câmera
function enquadra(c,pts,larg,alt){
  const d=distancia(c,pts,larg,alt);if(d)return d;
  const b=_corpo(pts,null,larg,alt),largo=b.abre("ombro")/Math.max(1,b.tronco);
  if((c.vista==="lado"||(c.vista==="braco"&&!c.ou))&&largo>.85)return"Fique de lado para a câmera";
  if(c.vista==="frente"&&largo<.35)return"Fique de frente para a câmera";
  return"";
}

// Lê a série quadro a quadro. quadro() devolve onde o movimento está (0 a 1) e, quando uma repetição fecha, `rep`
const _IDA=.45,_VIROU=.2,_FALA_DE_NOVO=2;
function abreLeitor(c){
  const lados=c.um?[0,1].map(l=>_conta(l)):[_conta(null)];
  let quase=false,perdido=0,ultimoT=0,dono=lados[0],mexeu=0,falada="",falaRep=-9,boas=0;const reps=[],tamanhos=[],trilha=[];
  function _conta(lado){return{lado,s:null,min:null,max:null,subindo:true,trilho:[],n:0,visto:[],ve:0};}
  function medidas(b,lado){
    const m={inclina:b.inclina,ombro:lado==null?b.media("ombro"):b.junta("ombro",lado),joelho:b.media("joelho",true)};
    if(b.visto("ombro",0)>.7&&b.visto("ombro",1)>.7)m.dif=Math.abs(b.junta("ombro",0)-b.junta("ombro",1));
    if(b.visto("joelho",0)>.7&&b.visto("joelho",1)>.7&&b.abre("pe")>b.tronco*.3)m.valgo=b.abre("joelho")/b.abre("pe");
    return m;
  }
  const faixa=(tr,k)=>{const v=tr.map(x=>x.m[k]).filter(x=>x!=null).sort((a,b)=>a-b);if(v.length<4)return null;const i=Math.floor(v.length*.05);return[v[i],v[v.length-1-i]];};
  // Tempo de cada metade, medido entre 10% e 90% do caminho: a pausa em cima ou embaixo não conta
  function fecha(k,t){
    const amp=k.max-k.min,baixo=k.min+amp*.15,alto=k.max-amp*.1,tr=k.trilho;
    const chegou=tr.findIndex(x=>x.s>=alto);let saiu=0;for(let i=0;i<chegou;i++)if(tr[i].s<=baixo)saiu=i;
    let deixou=chegou;for(let i=chegou;i<tr.length;i++)if(tr[i].s>=alto)deixou=i;
    const r={amp,topo:k.max,ida:(tr[chegou].t-tr[saiu].t)/1000,volta:(t-tr[deixou].t)/1000,ini:tr[saiu].t,fim:t,lado:k.lado};
    const desde=tr.slice(saiu),naAlta=desde.filter(x=>x.s>=alto),f=[];
    const inc=faixa(desde,"inclina"),omb=faixa(desde,"ombro"),joe=faixa(desde,"joelho"),dif=naAlta.map(x=>x.m.dif).filter(x=>x!=null),val=naAlta.map(x=>x.m.valgo).filter(x=>x!=null);
    const meio=l=>[...l].sort((a,b)=>a-b)[l.length>>1];
    const viu={balanco:inc&&inc[1]-inc[0]>(c.tipo==="puxa"||c.tipo==="rema"?24:16),cotovelo:omb&&omb[1]-omb[0]>40,alto:omb&&omb[1]>116,joelho:joe&&joe[0]<118,
      desigual:!c.um&&c.vista==="frente"&&dif.length>2&&meio(dif)>24,valgo:val.length>2&&meio(val)<.7};
    c.regras.forEach(x=>{if(viu[x])f.push(x);});
    // A régua é a própria pessoa: as duas repetições mais completas da série
    const ref=reps.map(x=>x.amp).sort((a,b)=>b-a)[1]||0;
    if(r.topo<.62||amp<ref*.76)f.push("curta");
    if((c.exc==="ida"?r.ida:r.volta)<.4)f.push("rapida");
    r.falhas=f;return r;
  }
  function anda(k,s,t,m){
    k.s=k.s==null?s:k.s+(s-k.s)*(1-Math.exp(-(t-ultimoT)/70));s=k.s;
    if(k.min==null)k.min=k.max=s;
    k.trilho.push({t,s,m});if(k.trilho.length>900)k.trilho.splice(0,300);
    if(k.subindo){
      if(s<k.min&&k.max-k.min<_IDA){k.min=k.max=s;k.trilho=k.trilho.slice(-1);}// ainda no começo: espera a saída
      if(s>k.max)k.max=s;
      if(k.max-k.min>=_IDA&&s<=k.max-(k.max-k.min)*.75){
        const r=fecha(k,t);k.subindo=false;k.min=s;
        const dura=r.fim-r.ini;// curta e rápida demais ao mesmo tempo é tropeço da leitura
        if(dura>=(r.falhas.includes("curta")&&r.falhas.includes("rapida")?900:450)){k.n++;return r;}
      }else if(k.max-k.min<_IDA&&k.max-s>_VIROU){if(k.n&&k.max-k.min>.27)quase=true;k.min=k.max=s;k.trilho=k.trilho.slice(-1);}
    }else{
      if(s<k.min){k.min=s;k.trilho=k.trilho.slice(-1);}
      if(s-k.min>_VIROU*.6){k.subindo=true;k.max=s;}
    }
    return null;
  }
  const n=()=>Math.max(...lados.map(k=>k.n));
  // Quanto cada braço andou desde `de`: a bolinha é o braço que trabalha, não o que está apoiado
  const andou=(k,de)=>{let a=9,b=-9;k.visto.forEach(x=>{if(x[0]>=de){a=Math.min(a,x[1]);b=Math.max(b,x[1]);}});return Math.max(0,b-a);};
  // O braço apoiado balança um pouco com o corpo, e o escondido é um palpite que às vezes copia o outro
  const imita=(k,de)=>{const a=andou(k,de);return lados.some(o=>{if(o===k)return false;const b=andou(o,de);return b>a*1.5||(o.ve>k.ve+.15&&b>=_IDA&&b>a*.7);});};
  function _escolhe(vivos,t){
    if(!vivos.includes(dono))dono=vivos[0];
    vivos.forEach(k=>{if(k===dono)return;const a=andou(k,t-3000),b=andou(dono,t-3000);
      if(imita(dono,t-3000)||(!imita(k,t-3000)&&(a<.25&&b<.25?!dono.n&&!k.n&&k.s<dono.s-.15:a>b+.15)))dono=k;});
    return dono;
  }
  function quadro(t,pts,mundo,larg,alt){
    const nada=()=>{perdido=perdido||t;if(t-perdido>900)lados.forEach(k=>{k.s=k.min=k.max=null;k.subindo=true;k.trilho=[];});ultimoT=t;return{visivel:false,n:n(),s:0};};
    if(!pts||!pts.length)return nada();
    const b=_corpo(pts,mundo,larg,alt);
    // Chegando perto para tocar na tela, o corpo cresce: isso não é repetição
    const perto=tamanhos.length>5&&b.tam>_meio(tamanhos.map(x=>x[1]))*1.8;
    if(!tamanhos.length||t-tamanhos[tamanhos.length-1][0]>=200)tamanhos.push([t,b.tam]);if(tamanhos.length>20)tamanhos.shift();
    if(perto||!_precisa(c).every(p=>_PONTOS_DE[p].some(i=>pts[i].x>-.02&&pts[i].x<1.02&&pts[i].y>-.02&&pts[i].y<1.02)))return nada();
    const vivos=[],fecharam=[];mexeu=mexeu||t;quase=false;
    lados.forEach(k=>{
      const g=k.lado==null?b.media(c.junta,c.fundo):b.visto(c.junta,k.lado)>_VE?b.junta(c.junta,k.lado,c.fundo):null;
      // Em pé, o braço solto teria o mesmo ângulo do fim da remada: o ombro só vale com o tronco inclinado
      const o=c.ou&&mundo&&b.ve(_PONTOS_DE.ombro[k.lado])>_VE&&b.ve(_PONTOS_DE.cotovelo[k.lado])>.3&&b.deita()>25?(b.pende(k.lado)-c.ou[0])/(c.ou[1]-c.ou[0]):null;
      if(g==null&&o==null)return;vivos.push(k);
      const antes=n(),r=anda(k,Math.max(g==null?-9:(g-c.de)/(c.ate-c.de),o==null?-9:Math.min(1.1,o)),t,medidas(b,k.lado));
      k.visto.push([t,k.s]);while(k.visto[0][0]<t-9000)k.visto.shift();
      k.ve+=((k.lado==null?1:b.visto("cotovelo",k.lado))-k.ve)*.1;
      if(r)fecharam.push([k,r,antes]);
    });
    if(!vivos.length)return nada();
    _escolhe(vivos,t);const lado=dono.lado;let rep=null;
    // Cada braço tem a sua conta, e vale a do que está trabalhando
    fecharam.forEach(([k,r,antes])=>{if(imita(k,r.ini)){k.n--;return;}r.n=k.n;r.nova=true;r.trocou=k.n===1&&antes>2;reps.push(r);rep=r;});
    if(andou(dono,t-3000)>=_IDA)mexeu=t;
    perdido=0;ultimoT=t;
    if(rep)rep.dica=dica(rep);
    const s=Math.max(0,Math.min(1,dono.s));if(!trilha.length||t-trilha[trilha.length-1][0]>=60)trilha.push([t,s]);
    return{visivel:true,tronco:Math.max(...tamanhos.map(x=>x[1])),n:n(),s,lado,rep,parado:t-mexeu,quase:quase&&!rep};
  }
  // Um toque por vez: a mesma correção só volta depois de duas repetições, e quem corrigiu ouve que acertou
  function dica(r){
    const f=r.falhas[0]||"";
    if(!f){boas++;if(falada&&boas>=1){falada="";return{bom:true,texto:"Isso, assim"};}if(boas===4)return{bom:true,texto:"Boa execução"};return null;}
    boas=0;
    if(f===falada&&reps.length-falaRep<=_FALA_DE_NOVO)return null;
    falada=f;falaRep=reps.length;return{bom:false,qual:f,texto:fraseDaFalha(c,f)};
  }
  return{quadro,reps,n,resumo:()=>resumeExecucao(c,reps,n(),trilha)};
}
const fraseDaFalha=(c,f)=>f==="curta"?c.curta:f==="rapida"?c.rapida:FALHAS[f];
const _meio=l=>{const o=[...l].sort((a,b)=>a-b);return o.length?o[o.length>>1]:0;};
// A pista do Coach ao vivo: uma onda que se repete no ritmo do exercício (0 = início do movimento, 1 = fim dele).
// A bolinha é a pessoa; a pista corre por baixo dela. Nas pontas a pista espera um pouco quem está chegando, e quem
// fechou a repetição antes não fica esperando: ela corre até o próximo começo. A forma da onda nunca muda, e a
// velocidade muda aos poucos: a pista freia antes de parar e arranca devagar. Começou a voltar, a pausa acaba.
// `fora`: a bolinha saiu da pista. Um atraso natural, de reação, não conta; subir devagar enquanto a pista espera, também não.
const _ESPERA=.5,_FREIO=.25,_INERCIA=.16,_LARGURA=.2,_ATRASO=.45,_PACIENCIA=.2,_PRESSA=.4,_PREPARE=1.5;
// A pista vai um pouco no passo da pessoa: até 35% mais rápida com quem se adianta, até 45% mais lenta com quem
// vai devagar. Até .3 s de atraso é só reação, e não freia: senão a repetição toda ficaria lenta
const _segue=k=>k>0?Math.min(.35,Math.max(0,k-.1)):-Math.max(0,-k-.32)*3.5;
function abreRitmo(c){
  const[a,b,v,f]=c.ritmo,L=a+b+v+f,sobe=k=>.5-.5*Math.cos(Math.PI*k);
  const onda=x=>{if(x<=0)return 0;x%=L;return x<a?sobe(x/a):x<a+b?1:x<a+b+v?1-sobe((x-a-b)/v):0;};
  // Quanto a pessoa está adiantada (+) ou atrasada (-), em segundos, e quanto falta para a pista mesmo assim
  const onde=(x,s)=>{let k=0,perto=Math.abs(onda(x)-s);for(let i=.05;i<=_ATRASO+.01;i+=.05)[i,-i].forEach(j=>{const q=Math.abs(onda(x+j)-s);if(q<perto-.015){perto=q;k=j;}});return[k,perto];};
  let x=-_PREPARE,vel=1,pico=0,antes=null,parada=0,passou=-1,alvo=0,longe=0,ref=0,mexeu=0;
  function anda(t,s,visivel,rep){
    const dt=antes==null?0:Math.min(.6,(t-antes)/1000);antes=t;let espera=false;
    if(visivel){
      const n=Math.max(0,Math.floor(x/L)),d=x-n*L;
      if(rep&&x>0&&d>a*.5&&d<a+b+v)alvo=n*L+a+b+v;
      let quer=alvo>x?Math.max(1,Math.min(3.2,(alvo-x)/_PRESSA)):1+_segue(onde(x,s)[0]),fim=Infinity;
      pico=d<a*.5?s:Math.max(pico,s);const voltou=d>a*.8&&d<a+b&&pico-s>.12;
      if(alvo<=x&&x>=0){
        // As duas pontas em que ela espera: o fim da ida e o fim da volta
        const ponta=[[0,n*L+a,s>=.5],[1,n*L+a+b+v,s<=.35]].find(p=>x<=p[1]&&passou!==n*2+p[0]);
        if(ponta){
          if(ponta[2]||parada>=_ESPERA||(voltou&&!ponta[0])){if(x+dt*vel>=ponta[1]){passou=n*2+ponta[0];parada=0;}}
          else if(ponta[1]-x<_FREIO){
            fim=ponta[1];espera=true;quer=Math.max(.2,(fim-x)/_FREIO);if(x>=fim){parada+=dt;quer=0;}
            if((s-ref)*(ponta[0]?-1:1)>.02){ref=s;mexeu=t;}else if((s-ref)*(ponta[0]?-1:1)<0)ref=s;
          }
        }
      }
      if(!espera)ref=s;
      if(voltou&&!espera)quer=Math.max(quer,2);
      vel+=(quer-vel)*(1-Math.exp(-dt/_INERCIA));
      // Parada na ponta, ela não acumula velocidade: solta devagar
      if(x+dt*vel>=fim){x=fim;vel=0;}else x+=dt*vel;
    }
    const perto=onde(x,s)[1],conta=visivel&&x>0&&alvo<=x&&!(espera&&t-mexeu<400);
    longe=conta&&perto>_LARGURA?longe+dt:0;
    const d=x<0?-1:x%L,parte=d<0||d>=a+b+v?3:d<a?0:d<a+b?1:2;
    return{x,p:onda(x),parte,// pausa curta demais para ler: já mostra o que vem
      texto:x<0?"Prepare":c.passos[parte===3?0:b<.25?(d<a?0:2):d>a*.8&&d<a+b?1:parte],fora:longe>_PACIENCIA,junto:visivel&&x>0&&longe<=_PACIENCIA};
  }
  return{anda,onda};
}
// O que fica guardado na série: poucos números, nenhuma imagem. A descida é medida no miolo do movimento: ×1,5 dá ela inteira
function resumeExecucao(c,reps,n,trilha){
  if(!n||!reps.length)return null;
  const conta={};reps.forEach(r=>r.falhas.forEach(f=>{conta[f]=(conta[f]||0)+1;}));
  const forca=r=>c.exc==="ida"?r.volta:r.ida,desce=r=>c.exc==="ida"?r.ida:r.volta;
  const v=reps.map(forca).filter(x=>x>0),melhor=v.length?Math.min(...v.slice(0,Math.max(1,Math.ceil(v.length/2)))):0,fim=v.slice(-2);
  const perda=v.length>=4&&melhor?Math.round((1-melhor/(fim.reduce((a,b)=>a+b,0)/fim.length))*100):0;
  return{reps:n,limpas:reps.filter(r=>!r.falhas.length).length*n/reps.length+.5|0,desce:Math.round(_meio(reps.map(desce))*15)/10,perda:Math.max(0,perda),
    falhas:Object.keys(conta).filter(f=>conta[f]>=Math.max(2,reps.length*.25)||(reps.length<4&&conta[f])).sort((a,b)=>conta[b]-conta[a]).slice(0,2),
    ..._desenho(reps,_porRep(reps,desce),trilha)};
}
// O caminho da série inteira num texto curto: uma letra por ponto, de "0" (início do movimento) a "z" (fim dele).
// Cada repetição ganha onde começa e onde acaba nesse texto. São uns 10 pontos por repetição, 200 no máximo,
// e o ponto mais fundo de cada uma entra sempre: uma pausa longa no meio da série não pode encurtar o desenho
function _desenho(reps,porRep,trilha){
  if(!trilha||trilha.length<4)return{porRep};
  const ini=reps[0].ini-300,fim=reps[reps.length-1].fim+300,N=Math.min(200,Math.max(12,porRep.length*10,Math.round((fim-ini)/350))),passo=(fim-ini)/(N-1);
  let k=0;const v=[];
  for(let i=0;i<N;i++){
    const t=ini+i*passo;while(k<trilha.length-2&&trilha[k+1][0]<t)k++;
    const[a,b]=[trilha[k],trilha[k+1]],f=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));
    v.push(a[1]+(b[1]-a[1])*f);
  }
  const vez={},onde=t=>Math.max(0,Math.min(N-1,Math.round((t-ini)/passo)));
  reps.forEach(r=>{const l=r.lado==null?"":r.lado,i=(vez[l]=(vez[l]||0)+1)-1,p=porRep[i];if(!p)return;p[3]=p[3]==null?onde(r.ini):Math.min(p[3],onde(r.ini));p[4]=p[4]==null?onde(r.fim):Math.max(p[4],onde(r.fim));});
  reps.forEach(r=>{let p=null;trilha.forEach(x=>{if(x[0]>=r.ini&&x[0]<=r.fim&&(!p||x[1]>p[1]))p=x;});if(p)v[onde(p[0])]=p[1];});
  return{porRep,linha:v.map(x=>Math.round(x*35).toString(36)).join("")};
}
// Cada repetição em três valores, para o gráfico: quanto do movimento (%), segundos na descida e o que corrigir.
// Nos feitos um lado por vez, a repetição junta os dois lados e fica o menos completo
function _porRep(reps,desce){
  const soma=[],vez={};
  reps.forEach(r=>{
    const l=r.lado==null?"":r.lado,k=vez[l]=(vez[l]||0)+1,v=[Math.max(0,Math.min(100,Math.round(r.topo*100))),Math.round(desce(r)*15)/10,r.falhas[0]||""],a=soma[k-1];
    soma[k-1]=a?[Math.min(a[0],v[0]),Math.min(a[1],v[1]),a[2]||v[2]]:v;
  });
  return soma;
}
// Para o Coach: o que a câmera viu nas séries de um dia
function textoExecucao(id,series){
  const c=cameraDe({id});if(!c)return"";
  return series.map((e,i)=>e.exec&&e.exec.reps?"série "+(e.setNumber||i+1)+": "+e.exec.limpas+" de "+e.exec.reps+" bem feitas, "+fmtNum(e.exec.desce)+" s na descida"+((e.exec.falhas||[]).length?", a corrigir: "+e.exec.falhas.map(f=>fraseDaFalha(c,f)).filter(Boolean).join(" e ").toLowerCase():""):"").filter(Boolean).join("; ");
}
// Uma frase para a tela depois da série
function comentaExecucao(c,e){
  if(!e)return"";
  if(e.falhas.length)return"Na próxima: "+e.falhas.map(f=>{const t=fraseDaFalha(c,f);return t.charAt(0).toLowerCase()+t.slice(1);}).join(" e ")+".";
  if(e.perda>=35)return"Boa execução. Você perdeu velocidade no fim, sinal de série puxada.";
  return e.limpas<e.reps?"Boa execução na maior parte da série.":"Boa execução do começo ao fim.";
}
