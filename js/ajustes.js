// Ajustes: conta, backup, restauração e limpeza de dados.
const inicialDe=c=>(c.nome||c.email||"?")[0].toUpperCase();
// Canto do topo: a conta (inicial do nome) ao lado dos ajustes.
function AcoesTopo({agora}){
  const[aberta,setAberta]=useState(false),s=situacaoNuvem(agora),c=s.conta;
  const fecha=()=>setAberta(false);
  return h("div",{className:"acoes-topo"},
    s.podeEntrar&&h("button",{className:"btn-ic","aria-haspopup":"dialog","aria-label":c?"Conta de "+(c.nome||c.email)+(c.expirada?", entre de novo":""):"Entrar na conta",onClick:()=>setAberta(true)},
      h("span",{className:"avatar num"+(c&&c.expirada?" avatar--alerta":"")},c?inicialDe(c):h(Icone,{nome:"pessoa",t:20}))),
    h("button",{className:"btn-ic","aria-label":"Ajustes",onClick:()=>ir(["ajustes"])},h(Icone,{nome:"ajustes"})),
    aberta&&h(Folha,{titulo:"Conta",fechar:fecha},h("div",{style:{marginTop:12}},
      h(CartaoConta,{conta:c,antes:fecha}),
      s.ligada&&h("p",{className:"peq sec",style:{marginTop:12,textAlign:"center"}},s.ultimo?"Sincronizado "+haQuanto(s.ultimo,agora)+".":"Ainda não sincronizado."))));
}
// `antes` fecha a folha para a confirmação não abrir por cima dela.
function CartaoConta({conta,antes}){
  const[ocupado,setOcupado]=useState(false);
  const sai=async()=>{
    if(antes)antes();
    if(!await confirmar({titulo:"Sair da conta?",texto:"Os treinos saem deste aparelho e continuam na sua conta. É só entrar de novo para vê-los.",acao:"Sair"}))return;
    setOcupado(true);const r=await sairDaConta();setOcupado(false);
    if(!r.ok)toast("Ainda há treinos sem enviar: "+motivoNuvem(r)+". Tente de novo com internet.","erro");
    else ir(["treino"],true);
  };
  if(!conta)return h(Fragment,null,h("p",{className:"sec",style:{marginBottom:12}},"Entre para ver seus treinos em qualquer aparelho. O que já está aqui vai para a sua conta."),h(BotaoGoogle,null));
  return h(Fragment,null,
    h("div",{className:"lista"},h("div",{className:"item"},h("span",{className:"inicial num","aria-hidden":true},inicialDe(conta)),
      h("div",{className:"cresce"},h("h3",null,conta.nome||"Sua conta"),h("p",{className:"peq sec",style:{overflowWrap:"anywhere"}},conta.email)))),
    conta.expirada&&h("p",{className:"cor-ambar",style:{marginTop:12}},"Sua entrada venceu. Entre de novo para voltar a sincronizar. Nada foi perdido."),
    h("div",{style:{marginTop:12}},conta.expirada?h(BotaoGoogle,null):h("button",{className:"btn",disabled:ocupado,onClick:sai},"Sair")));
}
function Ajustes({log,agora}){
  const s=situacaoNuvem(agora),[ocupado,setOcupado]=useState(false),[resultado,setResultado]=useState("");
  const sincronizaJa=async()=>{
    setOcupado(true);setResultado("");
    const r=await sincroniza();
    setOcupado(false);
    setResultado(r.ok?"Pronto. "+plural(r.total,"série","séries")+" na sua conta.":"Não sincronizou: "+motivoNuvem(r)+". Seus treinos continuam no aparelho.");
  };
  const importa=async e=>{
    const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;
    try{const r=await importWorkoutData(f);toast(r.added?plural(r.added,"série recuperada.","séries recuperadas."):"Tudo que está nesse arquivo já estava no app.");}
    catch(err){toast("Não deu para importar: "+err.message+".","erro");}
  };
  const apaga=async()=>{
    if(!await confirmar({titulo:"Apagar o histórico?",texto:plural(log.length,"série salva será apagada","séries salvas serão apagadas")+(s.conta?" deste aparelho e da sua conta, em todos os aparelhos":" deste aparelho")+". Não dá para desfazer. Guarde uma cópia antes se tiver dúvida.",acao:"Apagar histórico",perigo:true}))return;
    const r=await clearWorkoutHistory();
    toast(!r.ok?"O aparelho não deixou apagar tudo. Tente de novo.":r.cloudResult&&!r.cloudResult.ok?"Histórico apagado aqui. Os outros aparelhos recebem quando houver internet.":"Histórico apagado.",r.ok?"":"erro");
  };
  const zera=async()=>{
    if(!await confirmar({titulo:"Zerar seus dados?",texto:"Apaga "+(s.conta?"os treinos, aqui e na sua conta, e também":"os treinos,")+" a conversa com o Coach, as trocas, a dieta marcada e as preferências deste aparelho. "+(s.conta?"Você continua com o login. ":"")+"Não dá para desfazer.",acao:"Zerar meus dados",digite:"ZERAR",perigo:true}))return;
    const r=await resetAppData();
    if(!r.ok){toast("Não deu para apagar da sua conta: "+motivoNuvem(r)+". Nada foi apagado.","erro");return;}
    location.hash="";location.reload();
  };
  return h("main",{className:"tela"},
    h(Topo,{pai:["treino"]}),h("h1",null,"Ajustes"),
    s.podeEntrar&&h("section",{className:"bloco"},h("h2",null,"Conta"),h(CartaoConta,{conta:s.conta})),
    h("section",{className:"bloco"},h("h2",null,"Seus dados"),
      h("div",{className:"lista"},
        h("div",{className:"item entre"},h("span",null,"Neste aparelho"),h("span",{className:"sec"},plural(log.length,"série","séries"))),
        s.ligada&&h("div",{className:"item entre"},h("span",null,"Sincronizado"),
          h("span",{className:s.parada?"cor-ambar":"sec"},s.ultimo?haQuanto(s.ultimo,agora):"Ainda não")),
        h("div",{className:"item entre"},h("span",null,"Última cópia guardada"),h("span",{className:"sec"},s.exportado?haQuanto(s.exportado,agora):"Nunca"))),
      s.parada&&h("p",{className:"sec",style:{marginTop:12}},"A nuvem não está respondendo. Seus treinos continuam salvos aqui e sobem quando ela voltar."),
      h("div",{className:"pilha",style:{marginTop:12,gap:8}},
        h("button",{className:"btn",disabled:!log.length,onClick:salvaCopia},"Guardar cópia"),
        h("label",{className:"btn",style:{cursor:"pointer"}},"Importar cópia",h("input",{type:"file",accept:"application/json,.json",className:"oculto",onChange:importa})),
        s.ligada&&h("button",{className:"btn",disabled:ocupado,onClick:sincronizaJa},ocupado?"Sincronizando…":"Sincronizar agora")),
      h("p",{className:"sec",role:"status",style:{marginTop:10}},resultado)),
    h("section",{className:"bloco"},h("h2",null,"Apagar"),
      h("div",{className:"pilha",style:{gap:8}},
        h("button",{className:"btn btn--perigo",disabled:!log.length,onClick:apaga},"Apagar histórico"),
        h("button",{className:"btn btn--perigo",onClick:zera},"Zerar meus dados"))),
    h("p",{className:"peq ter",style:{marginTop:28}},"Guia Treino "+APP_VERSION));
}
