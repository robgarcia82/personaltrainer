// Perfil: conta, saída, cópia, restauração e limpeza de dados.
const inicialDe=c=>(c.nome||c.email||"?")[0].toUpperCase();
// Quem está usando o app e a saída, sem precisar rolar.
function CabecaPerfil({conta,podeEntrar}){
  const[ocupado,setOcupado]=useState(false);
  const sai=async()=>{
    if(!await confirmar({titulo:"Sair da conta?",texto:"Os treinos saem deste aparelho e continuam na sua conta. É só entrar de novo para vê-los.",acao:"Sair"}))return;
    setOcupado(true);const r=await sairDaConta();setOcupado(false);
    if(!r.ok)toast("Ainda há treinos sem enviar: "+motivoNuvem(r)+". Tente de novo com internet.","erro");
    else ir(["treino"],true);
  };
  return h("section",{className:"perfil"},
    h("span",{className:"perfil__foto num","aria-hidden":true},conta?inicialDe(conta):h(Icone,{nome:"pessoa",t:36})),
    h("h1",null,conta?conta.nome||"Sua conta":podeEntrar?"Sem conta":"Perfil"),
    h("p",{className:"sec",style:{overflowWrap:"anywhere"}},conta?conta.email:podeEntrar?"Entre para ver seus treinos em qualquer aparelho. O que já está aqui vai para a sua conta.":"Os treinos ficam neste aparelho."),
    conta&&conta.expirada&&h("p",{className:"cor-ambar",style:{marginTop:8}},"Sua entrada venceu. Entre de novo para voltar a sincronizar. Nada foi perdido."),
    conta&&!conta.expirada
      ?h("button",{className:"btn perfil__sair",disabled:ocupado,onClick:sai},h(Icone,{nome:"sair",t:20}),ocupado?"Saindo…":"Sair da conta")
      :podeEntrar&&h("div",{style:{marginTop:18,width:"100%"}},h(BotaoGoogle,null)));
}
// As respostas do começo, para quem tem ficha montada pelo app
function SuaFicha({p}){
  const linha=(l,v)=>h("div",{className:"item entre"},h("span",null,l),h("span",{className:"sec",style:{textAlign:"right"}},v));
  return h("section",{className:"bloco"},h("h2",null,"Sua ficha"),
    h("div",{className:"lista"},linha("Objetivo",OBJETIVOS[p.objetivo].nome),corpoDe(p)&&linha("Corpo",CORPOS[p.corpo].nome),linha("Prioridade",_junta(p.prioridade)||"Corpo todo"),linha("Onde treina",_junta(p.locais.map(l=>LOCAIS[l].curto))),
      linha("Rotina",(diasMarcados(p)?_junta(diasMarcados(p).map(d=>DIAS_CURTOS[d])):p.dias+" dias")+", "+p.minutos+" min"),Array.isArray(p.cardio)&&linha("Cardio",_junta(preferidosDe(p).map(k=>CARDIOS[k].nome))||"Não quer"),p.peso&&linha("Peso",fmtNum(p.peso)+" kg"),metaDePeso(p)&&linha("Meta",fmtNum(p.meta)+" kg"),p.altura&&linha("Altura",_metros(p.altura)),imcDe(p)&&linha("IMC",_imc(imcDe(p).valor)+", "+imcDe(p).titulo.toLowerCase()),p.gordura&&linha("Gordura",p.gordura+"%"),(p.dores||[]).length>0&&linha("Evita forçar",_junta(p.dores.map(d=>DORES[d])))),
    h("button",{className:"btn",style:{marginTop:12},onClick:()=>{vibra(10);refazPerfil("lugar");}},"Trocar lugar ou aparelhos"),
    h("button",{className:"btn",style:{marginTop:8},onClick:async()=>{if(await confirmar({titulo:"Refazer as perguntas?",texto:"A ficha muda conforme as novas respostas. Seus treinos e recordes continuam.",acao:"Refazer"}))refazPerfil();}},"Refazer todas as perguntas"));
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
    h(CabecaPerfil,{conta:s.conta,podeEntrar:s.podeEntrar}),
    perfilPessoal()&&h(SuaFicha,{p:perfilPessoal()}),
    h(MeusAparelhos,{log}),
    escolhePessoa()&&h("section",{className:"bloco"},h("h2",null,"Quem mostra os exercícios"),
      h(Segmentado,{rotulo:"Quem mostra os exercícios",opcoes:[["homem","Homem"],["mulher","Mulher"]],valor:demonstrador(),mudar:s=>{vibra(10);if(!trocaDemonstrador(s))toast("O aparelho não deixou salvar. Libere espaço e tente de novo.","erro");}})),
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
    h("p",{className:"peq ter",style:{marginTop:28}},"Meu Personal "+APP_VERSION));
}
