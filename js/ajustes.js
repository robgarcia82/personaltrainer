// Ajustes: backup, restauração e limpeza de dados.
function Ajustes({log,agora}){
  const s=situacaoNuvem(agora),[ocupado,setOcupado]=useState(false),[resultado,setResultado]=useState("");
  const sincroniza=async()=>{
    setOcupado(true);setResultado("");
    const r=await syncBidirectional().catch(()=>({ok:false,reason:"network"}));
    setOcupado(false);
    setResultado(r.ok?"Pronto. "+plural(r.merged,"série","séries")+" no aparelho e na nuvem.":"Não sincronizou: "+motivoNuvem(r)+". Seus treinos continuam no aparelho.");
  };
  const importa=async e=>{
    const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;
    try{const r=await importWorkoutData(f);toast(r.added?plural(r.added,"série recuperada.","séries recuperadas."):"Tudo que está nesse arquivo já estava no app.");}
    catch(err){toast("Não deu para importar: "+err.message+".","erro");}
  };
  const apaga=async()=>{
    if(!await confirmar({titulo:"Apagar o histórico?",texto:plural(log.length,"série salva será apagada","séries salvas serão apagadas")+" deste aparelho e da nuvem. Não dá para desfazer. Guarde uma cópia antes se tiver dúvida.",acao:"Apagar histórico",perigo:true}))return;
    const r=await clearWorkoutHistory();
    toast(!r.ok?"O aparelho não deixou apagar tudo. Tente de novo.":r.cloudResult&&!r.cloudResult.ok?"Histórico apagado no aparelho. A nuvem não respondeu.":"Histórico apagado.",r.ok?"":"erro");
  };
  const zera=async()=>{
    if(!await confirmar({titulo:"Zerar o app?",texto:"Apaga treinos, preferências e marcações da dieta, no aparelho e na nuvem. Não dá para desfazer.",acao:"Zerar o app",digite:"ZERAR",perigo:true}))return;
    await resetAppData();location.hash="";location.reload();
  };
  return h("main",{className:"tela"},
    h(Topo,{pai:["treino"]}),h("h1",null,"Ajustes"),
    h("section",{className:"bloco"},h("h2",null,"Seus dados"),
      h("div",{className:"lista"},
        h("div",{className:"item entre"},h("span",null,"Neste aparelho"),h("span",{className:"sec"},plural(log.length,"série","séries"))),
        h("div",{className:"item entre"},h("span",null,"Backup na nuvem"),
          h("span",{className:s.parada?"cor-ambar":"sec"},!s.ligada?"Desligado aqui":s.parada?(s.ultimo?"Parado desde "+fmtDia(s.ultimo):"Sem resposta"):"Em dia, "+haQuanto(s.ultimo,agora))),
        h("div",{className:"item entre"},h("span",null,"Última cópia guardada"),h("span",{className:"sec"},s.exportado?haQuanto(s.exportado,agora):"Nunca"))),
      s.parada&&h("p",{className:"sec",style:{marginTop:12}},"A nuvem não está respondendo. Até ela voltar, guarde uma cópia de vez em quando. Para levar os treinos a outro aparelho, guarde a cópia aqui e importe lá."),
      h("div",{className:"pilha",style:{marginTop:12,gap:8}},
        h("button",{className:"btn",disabled:!log.length,onClick:salvaCopia},"Guardar cópia"),
        h("label",{className:"btn",style:{cursor:"pointer"}},"Importar cópia",h("input",{type:"file",accept:"application/json,.json",className:"oculto",onChange:importa})),
        s.ligada&&h("button",{className:"btn",disabled:ocupado,onClick:sincroniza},ocupado?"Sincronizando…":"Sincronizar agora")),
      h("p",{className:"sec",role:"status",style:{marginTop:10}},resultado)),
    s.ligada&&h(IdNuvem,null),
    h("section",{className:"bloco"},h("h2",null,"Apagar"),
      h("div",{className:"pilha",style:{gap:8}},
        h("button",{className:"btn btn--perigo",disabled:!log.length,onClick:apaga},"Apagar histórico"),
        h("button",{className:"btn btn--perigo",onClick:zera},"Zerar o app"))),
    h("p",{className:"peq ter",style:{marginTop:28}},"Guia Treino "+APP_VERSION));
}
// Recupera dados salvos sob outro identificador (versões antigas do app)
function IdNuvem(){
  const[r,setR]=useState(null),[id,setId]=useState(""),atual=getUserId();
  const troca=async novo=>{
    if(!await confirmar({titulo:"Usar outro identificador?",texto:"O app passa a buscar e salvar os treinos em “"+(novo||STABLE_USER_ID)+"”.",acao:"Usar este"}))return;
    setUserIdOverride(novo);location.reload();
  };
  return h("section",{style:{marginTop:12}},h(Dobra,{titulo:"Recuperar dados de outro identificador"},
    h("p",{className:"sec",style:{marginBottom:12}},"Identificador atual: "+atual),
    h("button",{className:"btn",onClick:async()=>{setR({carregando:true});setR(await listCloudUserIds());}},"Procurar na nuvem"),
    r&&h("div",{style:{marginTop:10}},r.carregando?h("p",{className:"sec"},"Procurando…"):!r.ok?h("p",{className:"sec"},"Não deu para procurar: "+motivoNuvem(r)+".")
      :!r.users.length?h("p",{className:"sec"},"Nenhuma série na nuvem.")
      :r.users.map(u=>h("button",{key:u.id,className:"item",onClick:()=>troca(u.id)},h("span",{className:"cresce"},u.id),h("span",{className:"sec"},plural(u.n,"série","séries"))))),
    h("label",{className:"campo",style:{display:"block",background:"var(--card-2)",margin:"10px 0"}},h("span",{className:"peq sec"},"Ou digite o identificador"),
      h("input",{value:id,onChange:e=>setId(e.target.value),autoCapitalize:"none",autoCorrect:"off",style:{fontSize:18,textAlign:"left"}})),
    h("button",{className:"btn",disabled:!id.trim(),onClick:()=>troca(id.trim())},"Usar identificador"),
    atual!==STABLE_USER_ID&&h("button",{className:"btn btn--texto",onClick:()=>troca(null)},"Voltar para o padrão")));
}
