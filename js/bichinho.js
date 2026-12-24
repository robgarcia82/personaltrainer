// O Coach em pessoa: um kettlebell de olhinhos pretos, sem boca. O humor está no olhar e no
// balanço: calmo, ouve, pensa, fala ou triste. `olha` (-1 a 1) leva os olhos de um lado a outro,
// junto com o que a pessoa digita. `parado` é o retrato das falas antigas, sem animação.
function Bichinho({humor,olha,parado,tam}){
  const y={ouve:7,pensa:-10,triste:8,dorme:9}[humor]||0,dorme=humor==="dorme",x=humor==="pensa"?8:(olha||0)*8;
  const tons=(l)=>l.map(([offset,stopColor])=>h("stop",{key:offset,offset,stopColor}));
  const alca="M31 56L28 30Q27 12 45 12H75Q93 12 92 30L89 56";
  // Triste: os olhos achatam e caem para os lados
  const olho=(cx,cai)=>dorme?h("path",{key:cx,d:"M"+(cx-9)+" 75Q"+cx+" 84 "+(cx+9)+" 75",stroke:"#0B0C08",strokeWidth:4.5,fill:"none",strokeLinecap:"round"}):h("g",{key:cx,className:"bicho__olho"},h("ellipse",{cx,cy:77,rx:humor==="triste"?8:6.5,ry:humor==="triste"?4.5:10,style:humor==="triste"?{transform:"rotate("+cai+"deg)",transformOrigin:"center"}:undefined,fill:"#0B0C08"}));
  return h("svg",{className:"bicho bicho--"+(humor||"calmo")+(parado?" bicho--parado":""),viewBox:"0 0 120 126",width:tam,height:tam*1.05,"aria-hidden":true},
    h("defs",null,
      h("radialGradient",{id:"bicho-corpo",cx:.36,cy:.24,r:.88},tons([[0,"#EEFFA8"],[.4,"#C6FF00"],[1,"#7FA900"]])),
      h("linearGradient",{id:"bicho-alca",gradientUnits:"userSpaceOnUse",x1:0,y1:6,x2:0,y2:56},tons([[0,"#D8FF5C"],[.5,"#B4E600"],[1,"#7A9F00"]]))),
    h("ellipse",{cx:60,cy:120,rx:36,ry:4,fill:"#000",opacity:.45}),
    h("g",{className:"bicho__todo"},
      h("path",{d:alca,stroke:"url(#bicho-alca)",strokeWidth:14,fill:"none",strokeLinejoin:"round"}),
      h("path",{d:"M36 13.5Q39 10 46 10H72",stroke:"#F2FFC4",strokeWidth:3,fill:"none",strokeLinecap:"round",opacity:.75}),
      // A bola com a base reta, como a de verdade
      h("path",{d:"M60 38C86 38 104 55 104 79C104 95 96 108 86 115Q82 118 77 118H43Q38 118 34 115C24 108 16 95 16 79C16 55 34 38 60 38Z",fill:"url(#bicho-corpo)"}),
      h("g",{className:"bicho__olhos",style:{transform:"translate("+x+"px,"+y+"px)"}},olho(45,-24),olho(75,24),dorme&&h("ellipse",{className:"bicho__boca",cx:60,cy:90,rx:4.5,ry:4,fill:"#0B0C08"}))));
}
// Fala do Coach: o rosto ao lado do balão. A resposta que acabou de chegar aparece palavra por
// palavra; o texto inteiro já ocupa o lugar dele, para a tela não pular. Tocar mostra tudo.
function FalaDoCoach({m,ultima,children}){
  const partes=useMemo(()=>String(m.t||"").match(/\s*\S+\s*/g)||[],[m.t]),nova=_papo.nova===m.ts&&!_calmo();
  const[n,setN]=useState(nova?0:partes.length),falando=n<partes.length;
  useEffect(()=>{if(_papo.nova===m.ts)_papo.nova=0;},[]);
  useEffect(()=>{
    if(!falando)return;
    const t=setTimeout(()=>setN(x=>x+Math.max(1,Math.ceil(partes.length/90))),45);
    return()=>clearTimeout(t);
  },[n]);
  return h("div",{className:"fala fala--coach",onClick:falando?()=>setN(partes.length):undefined},
    h(Bichinho,{humor:falando?"fala":"calmo",parado:!ultima,tam:46}),
    h("div",{className:"balao"},h("p",null,partes.slice(0,n).join(""),falando&&h("span",{style:{opacity:0}},partes.slice(n).join(""))),
      !falando&&children));
}
