// Aba Plano do Coach: as 12 semanas, o ciclo de treinos e as regras de carga e descanso.
// Uma coluna por semana, 10 luzes de altura: acesas até o PSE do bloco. Tocar escolhe o bloco.
function Equalizador({sel,semana,mudar}){
  const L=Math.min(600,(window.innerWidth||393)-40),A=196,base=30,vaoS=4,vaoB=12,topo=2,n=12,larg=(L-vaoB*3-vaoS*8)/n,alt=(A-base-topo)/10;
  const cols=[];let x=0;
  BLOCOS.forEach((b,i)=>{const p=COACH.blocos[i].pse.split("-").map(Number);for(let k=0;k<BLOCO_SEMANAS[b];k++){cols.push({x,b,i,num:cols.length+1,min:p[0],max:p[1]});x+=larg+vaoS;}x+=vaoB-vaoS;});
  const escolhe=e=>{const r=e.currentTarget.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*L;let m=cols[0];cols.forEach(c=>{if(Math.abs(c.x+larg/2-px)<Math.abs(m.x+larg/2-px))m=c;});if(m.i!==sel)mudar(m.i);};
  return h("div",{className:"equal",role:"slider",tabIndex:0,"aria-label":"Bloco do plano","aria-valuemin":1,"aria-valuemax":4,"aria-valuenow":sel+1,"aria-valuetext":COACH.blocos[sel].nome.replace(" — ",", "),
    onPointerDown:escolhe,onPointerMove:e=>{if(e.buttons)escolhe(e);},
    onKeyDown:e=>{const d=({ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1})[e.key];if(d){e.preventDefault();mudar(Math.max(0,Math.min(3,sel+d)));}}},
    h("svg",{viewBox:"0 0 "+L+" "+A,"aria-hidden":true},
      cols.map(c=>h("g",{key:c.num,style:{animationDelay:c.num*28+"ms"},className:(c.i===sel?"sel":"")+(c.num===semana?" agora":"")},Array.from({length:10},(_,k)=>
        h("rect",{key:k,x:c.x,y:topo+(9-k)*alt,width:larg,height:alt-4,rx:3.5,className:k>=c.max?"apagada":k>=c.min-1?"faixa":""})))),
      BLOCOS.map((b,i)=>{const l=cols.filter(c=>c.i===i),fim=b==="dl";return h("text",{key:b,className:i===sel?"sel":"",x:fim?L:l[0].x,textAnchor:fim?"end":"start",y:A-6},BLOCO_CURTO[b]);})));
}
function SeuCiclo({programa,log,agora}){
  const ref=useRef(null),ciclo=PROGRAMS[programa].cycle,rec=recomendacao(programa,log,agora,null);
  useLayoutEffect(()=>{const c=ref.current,p=c&&c.querySelector(".proximo");if(p)c.scrollLeft=p.offsetLeft-20;},[programa,rec.sessao]);
  return h("section",{className:"bloco"},h("h2",null,"Seu ciclo"),
    h("ol",{className:"ciclo",ref},ciclo.map((c,i)=>{
      if(c.type!=="workout")return h("li",{key:i,className:"ciclo__pausa"},h("small",null,"Dia "+(i+1)),h(Icone,{nome:"lua",t:26}),h("span",null,"Descanso"));
      const n=nomeSessao(c.session),prox=c.session===rec.sessao;
      return h("li",{key:i,className:prox?"proximo":""},h("button",{onClick:()=>ir(["treino",c.session])},
        h("div",{className:"ciclo__foto"},h(Cena,{ex:capaDa(c.session)})),
        h("div",{className:"ciclo__pe"},h("small",null,prox?"Próximo":"Dia "+(i+1)),h("h3",null,n.titulo))));})),
    h("p",{className:"peq ter",style:{marginTop:10}},"O ciclo anda conforme você treina, não pelo dia da semana."));
}
// Cada barra vai do menor ao maior descanso, numa régua de 0 a 3 minutos. Acesas, as do bloco escolhido
function Descansos({bloco}){
  return h("section",{className:"bloco"},h("h2",null,"Quanto descansar"),
    h("div",{className:"card pausas"},COACH.descanso.map(d=>{const vale=!d.blocos||d.blocos.includes(bloco);
      return h("div",{key:d.tipo,className:vale?"vale":""},
        h("div",{className:"entre"},h("span",null,d.tipo),h("strong",null,faixa(d.de,d.ate)+" s")),
        h("div",{className:"minutos","aria-hidden":true},h("i",{style:{left:d.de===d.ate?0:d.de/1.8+"%",right:100-d.ate/1.8+"%"}})));}),
      h("div",{className:"minutos__pe","aria-hidden":true},["0","1 min","2 min","3 min"].map(t=>h("span",{key:t},t)))));
}
function RumoABarra(){
  const[i,setI]=useState(0),b=COACH.bonus[i];
  return h("section",{className:"bloco"},h("h2",null,"Rumo à barra fixa"),
    h(Segmentado,{rotulo:"Pegada",opcoes:COACH.bonus.map((x,k)=>[k,x.nome]),valor:i,mudar:setI}),
    h("button",{className:"card barra-fixa",onClick:()=>ir(["treino","Bônus"])},
      h("div",{className:"barra-fixa__foto"},h(Cena,{key:b.id,ex:EX.find(x=>x.id===b.id),vivo:true})),
      h("ol",{className:"degraus"},b.passos.map((p,k)=>h("li",{key:p[0]},h("b",null,k+1),h("div",null,h("h3",null,p[0]),h("p",{className:"peq sec"},p[1]))))),
      h("p",{className:"peq sec"},b.obs)));
}
function AbaPlano({programa,bloco,log,agora}){
  const atual=BLOCOS.indexOf(bloco),[sel,setSel]=useState(atual),b=COACH.blocos[sel],k=BLOCOS[sel];
  const ini=i=>1+BLOCOS.slice(0,i).reduce((a,x)=>a+BLOCO_SEMANAS[x],0),nela=semanasNoBloco(log,bloco,agora);
  const semana=nela?ini(atual)+Math.min(nela,BLOCO_SEMANAS[bloco])-1:0,[reps,acess]=b.reps.replace(/[^\d/-]/g,"").replace(/-/g,"–").split("/");
  const de=ini(sel),ate=de+BLOCO_SEMANAS[k]-1;
  const fato=(l,v,nota)=>h("div",{className:"card"},h("p",{className:"peq sec"},l),h("div",{className:"num"},v),h("p",{className:"peq ter"},nota));
  return h(Fragment,null,
    h("section",{className:"plano"},
      h("div",{className:"plano__texto","aria-live":"polite"},
        h("p",{className:sel===atual?"voce":"sec"},sel===atual&&semana?"Você está na semana "+semana+" de 12":de===ate?"Semana "+de:"Semanas "+de+" a "+ate),
        h("h2",null,BLOCO_CURTO[k]),h("p",{className:"sec"},b.foco.replace(" — ",": ")+".")),
      h(Equalizador,{sel,semana,mudar:setSel}),
      h("div",{className:"trio"},fato("Séries",b.series,"por exercício"),fato("Repetições",reps,"acessórios "+acess),fato("PSE",b.pse.replace("-","–"),"de 10"))),
    h(SeuCiclo,{programa,log,agora}),
    h("section",{className:"bloco"},h("h2",null,"Quando subir a carga"),
      h("div",{className:"regras"},COACH.progressao.map((r,i)=>h("div",{key:r.marca,className:"card"+(i?"":" regra--1")},
        !i&&h("div",{className:"regra__vezes","aria-hidden":true},[1,2].map(x=>h("i",{key:x},h(Icone,{nome:"certo",t:20})))),
        h("div",{className:"num"},r.marca),h("p",{className:"peq"},r.texto))))),
    h(Descansos,{bloco:k}),
    !perfilPessoal()&&h(RumoABarra,null));
}
