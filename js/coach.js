// Coach: as abas. Cada uma tem seu arquivo: conversa, calendario, evolucao e plano; a tela de um exercício é movimento.js.
function Vazio(){
  return h("div",{className:"card toca"},h("h3",null,"Nenhum treino salvo ainda"),h("p",{className:"sec",style:{margin:"6px 0 16px"}},"Salve uma série e ela aparece aqui, com a evolução de cada exercício."),
    h("button",{className:"btn toca__alvo",onClick:()=>ir(["treino"])},"Escolher treino"));
}
function Coach(p){
  const{aba,log,agora,programa,bloco}=p,pessoal=!!perfilPessoal(),a=["treinos","movimentos","guia"].includes(aba)?aba:pessoal?"treinos":"conversa";// a conversa só atende a conta do dono da chave
  return h("main",{className:"tela"+(a==="conversa"?" tela--papo":a==="movimentos"&&log.length?" tela--evo":" tela--luz")},
    h("h1",{style:{marginBottom:16}},"Coach"),
    h("div",{style:{marginBottom:16}},h(Segmentado,{rotulo:"Seção",opcoes:[...(pessoal?[]:[["conversa","Conversa"]]),["treinos","Treinos"],["movimentos","Evolução"],["guia","Plano"]],valor:a,mudar:x=>ir(["coach",x],true)})),
    a==="conversa"?h(Conversa,p):a==="treinos"?h(AbaTreinos,{log,agora}):a==="movimentos"?h(AbaMovimentos,{log,agora}):h(AbaPlano,{programa,bloco,log,agora}));
}
