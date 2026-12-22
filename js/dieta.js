// Dieta: o dia de hoje aberto, com o que falta comer e a proteína somada.
function Dieta({agora}){
  const hojeI=(new Date(agora).getDay()+6)%7,k=diaKey(agora);
  const[dia,setDia]=useState(hojeI),[tudo,setTudo]=useState(()=>leJSON("diet_checks",{}));
  const d=DIET.dias[dia],ehHoje=dia===hojeI,feitas=ehHoje?(tudo[k]||[]):[];
  const alterna=i=>{
    const v=feitas.includes(i)?feitas.filter(x=>x!==i):feitas.concat(i);
    const novo=Object.assign({},tudo,{[k]:v});
    Object.keys(novo).sort().slice(0,-14).forEach(x=>delete novo[x]);// guarda duas semanas
    setTudo(novo);gravaJSON("diet_checks",novo);
  };
  const soma=c=>feitas.reduce((a,i)=>a+((d.refeicoes[i]||{})[c]||0),0);
  const prot=soma("p"),kcal=soma("kcal");
  return h("main",{className:"tela"},
    h("h1",{style:{marginBottom:16}},"Dieta"),
    h("div",{className:"dias-sel",role:"group","aria-label":"Dia da semana"},DIAS_CURTOS.map((x,i)=>
      h("button",{key:x,"aria-pressed":dia===i,"aria-label":DIAS_LONGOS[i]+(i===hojeI?", hoje":""),onClick:()=>setDia(i)},x))),
    ehHoje
      ?h("section",{className:"card",style:{marginTop:16}},
          h("div",{className:"entre",style:{alignItems:"baseline"}},h("p",{className:"sec"},"Proteína de hoje"),h("p",{className:"peq ter"},fmtNum(kcal)+" de "+DIET.kcal+" kcal")),
          h("div",{style:{margin:"8px 0 12px"}},h("span",{className:"num",style:{fontSize:44}},prot),h("span",{className:"sec",style:{fontSize:18}}," de "+DIET.prot+" g")),
          h("div",{className:"progresso",role:"progressbar","aria-label":"Proteína de hoje","aria-valuenow":prot,"aria-valuemin":0,"aria-valuemax":DIET.prot},h("i",{style:{width:Math.min(100,prot/DIET.prot*100)+"%"}})))
      :h("p",{className:"sec",style:{marginTop:16}},DIAS_LONGOS[dia]+", "+({treino:"dia de treino no plano",descanso:"dia de descanso no plano",livre:"almoço livre"})[d.tipo]+"."),
    h("div",{className:"lista",style:{marginTop:12}},d.refeicoes.map((r,i)=>{
      const ok=feitas.includes(i),corpo=[
        h("div",{key:"c",className:"cresce"},
          h("div",{className:"entre"},h("h3",null,r.nome.replace(" — ",", ")),h("span",{className:"peq sec"},r.hora)),
          h("p",{className:"sec",style:{marginTop:4}},r.itens.join(", ")+"."),
          h("p",{className:"peq ter",style:{marginTop:4}},r.p+" g de proteína, "+r.kcal+" kcal"))];
      return ehHoje?h("button",{key:i,className:"item",style:{alignItems:"flex-start"},role:"checkbox","aria-checked":ok,onClick:()=>alterna(i)},
          h("span",{className:"check",style:{color:"#050505"}},ok&&h(Icone,{nome:"certo",t:18})),corpo)
        :h("div",{key:i,className:"item"},corpo);})),
    h("section",{className:"bloco"},h("h2",null,"Metas do dia"),
      h("div",{className:"card fato"},[[DIET.prot+" g","proteína"],[DIET.carb+" g","carboidrato"],[DIET.fat+" g","gordura"]].map(([v,l])=>h("div",{key:l},h("div",{className:"num"},v),h("p",{className:"peq sec"},l)))),
      h("div",{className:"nota",style:{marginTop:12}},h("p",{className:"sec"},DIET.mounjaro.replace(" — ",": ")))),
    h("section",{className:"bloco"},h("h2",null,"Regras do plano"),h("ul",{className:"card pilha sec"},DIET.regras.map((r,i)=>h("li",{key:i},r.replace(" — ",": "))))),
    h("section",{className:"bloco"},h("h2",null,"Suplementos"),h("div",{className:"lista"},DIET.suplementos.map(s=>
      h("div",{key:s.nome,className:"item entre"},h("div",null,h("h3",null,s.nome),h("p",{className:"peq sec"},s.quando)),h("strong",{style:{fontWeight:600,whiteSpace:"nowrap"}},s.dose))))));
}
