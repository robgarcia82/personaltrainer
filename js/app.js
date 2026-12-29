// Casca do app: rota → tela, preferências e abertura.
const ABAS=[["treino","Treino"],["coach","Coach"],["medalhas","Medalhas"],["ajustes","Perfil","pessoa"]];
function App(){
  const rota=useRota(),log=useLog(),agora=useAgora();
  const[ultimo,setUltimo]=useTexto("activeProgram",programaInicial(),Object.keys(PROGRAMS)),programa=programaDoDia(ultimo);
  const[bloco,setBloco]=useTexto("currentBlock","b1",BLOCOS);
  const[desc,setDesc]=useTexto("restSeconds","90",DESCANSOS.map(String));
  const[encerrados,setEncerrados]=useState(()=>leJSON("workout_finished",{}));
  const encerrar=s=>{
    const hoje=diaKey(Date.now()),novo={};
    Object.keys(encerrados).filter(k=>k.indexOf(hoje)===0).forEach(k=>{novo[k]=encerrados[k];});// só o dia de hoje importa
    novo[hoje+"|"+s]=Date.now();setEncerrados(novo);gravaJSON("workout_finished",novo);
  };
  const[aba,b,c]=rota,sessao=aba==="treino"&&(SESSIONS.some(s=>s.s===b)||b===SO_CARDIO&&fichaDoDia(b,log,agora).length)?b:null,ex=sessao&&fichaDoDia(sessao,log,agora).find(x=>String(x.id)===c);
  const chave=rota.join("/");
  const vista=useRef(null);
  useLayoutEffect(()=>{
    const nova={rota,d:profundidade()};window.scrollTo(0,_passo().y||0);
    montaTela(document.querySelector("main.tela"),sentidoDaTela(vista.current,nova,sessao?fichaDoDia(sessao,log,agora).map(x=>String(x.id)):[]),vista.current&&sentidoDaTela(nova,vista.current));
    vista.current=nova;
  },[chave]);
  const comum={log,agora,bloco,setBloco,programa,descanso:Number(desc),setDescanso:s=>setDesc(String(s)),encerrados,encerrar};
  const correndo=treinoAtivo(log,bloco,encerrados,agora),emCurso=correndo?diaKey(agora)+"|"+correndo.sessao:"",hoje=diaKey(agora);
  // Sem menu de lugar: a ficha montada segue o do treino que a pessoa começou por último
  const seguir=correndo&&!PROGRAMS[ultimo].sessions.includes(correndo.sessao)?Object.keys(PROGRAMS).find(k=>PROGRAMS[k].sessions.includes(correndo.sessao)):null;
  useEffect(()=>{if(seguir)setUltimo(seguir);},[seguir]);
  const medalhas=useMemo(()=>medalhasDe(log,_musculosDe,emCurso,agora),[log,emCurso,hoje]);
  let tela,nav=true;
  if(ex){tela=h(Exercicio,Object.assign({key:ex.id,sessao,ex},comum));nav=false;}
  else if(sessao&&c==="resumo"){tela=h(Resumo,Object.assign({sessao},comum));nav=false;}
  else if(sessao){tela=h(Ficha,Object.assign({key:sessao,sessao},comum));nav=false;}
  else if(aba==="coach"&&b==="movimento"&&c)tela=h(Movimento,Object.assign({key:c,id:isNaN(Number(c))?c:Number(c)},comum));
  else if(aba==="coach")tela=h(Coach,Object.assign({key:c||"coach",aba:b,sobre:c},comum));
  else if(aba==="dia"&&/^\d{4}-\d\d-\d\d$/.test(b))tela=h(Dia,Object.assign({chave:b},comum));
  else if(aba==="medalhas")tela=h(Medalhas,{medalhas,agora});
  else if(aba==="dieta")tela=h(Dieta,comum);
  else if(aba==="ajustes")tela=h(Ajustes,comum);
  else tela=h(Home,comum);
  const ativa=ABAS.some(a=>a[0]===aba)?aba:aba==="dia"&&mostraVoltar("dia",_passo().de)?"coach":"treino";
  const conta=getConta(),venceu=!!conta&&!!conta.expirada;
  return h(Fragment,null,tela,
    nav&&h("nav",{className:"nav","aria-label":"Principal"},ABAS.map(([id,l,icone])=>
      h("button",{key:id,className:id==="ajustes"&&venceu?"alerta":"","aria-label":id==="ajustes"&&venceu?l+", entre de novo na conta":undefined,"aria-current":ativa===id?"page":undefined,onClick:()=>{if(chave!==id)ir([id],false,true);}},h(Icone,{nome:icone||id,t:24}),l))),
    h(HostAparelho,comum),h(Anfitriao,null),h(Festeiro,{medalhas}));
}
// Decide entre a entrada e o app. Voltando do Google, conclui o login antes.
function Raiz(){
  // Aparelho vazio e sem respostas: antes de perguntar, confere se a conta já tem treinos
  const[fase,setFase]=useState(()=>voltandoDoLogin()?"entrando":!reconheceQuemJaUsa()&&!mostraEntrada()?"buscando":"pronto"),[erro,setErro]=useState(""),[,muda]=useState(0);
  const carga=useCarga();if(!carga.comecou)comecaCarga();
  useEffect(()=>onLogChange(()=>muda(x=>x+1)),[]);
  useEffect(()=>{
    if(fase==="entrando")concluiLogin()
      .then(async c=>{
        const r=await sincroniza();// já abre com o histórico da conta na tela
        if(!r.ok&&!reconheceQuemJaUsa()){setFase("semRede");return;}
        reconheceQuemJaUsa();setFase("pronto");
        if(!lePerfil())return;
        setTimeout(()=>toast(r.ok?"Olá, "+(c.nome.split(" ")[0]||c.email)+". "+(r.total?plural(r.total,"série","séries")+" na sua conta.":"Sua conta está pronta."):"Você entrou. Os treinos sobem quando a nuvem responder."),50);
      },e=>{setErro(e.message);if(usaSemConta()||getConta())setTimeout(()=>toast(e.message,"erro"),50);setFase("pronto");});
    else Promise.resolve(autoRestoreAndSync()).catch(()=>{}).then(()=>{reconheceQuemJaUsa();setFase(f=>f==="buscando"?"pronto":f);});
    sincronizaAoVoltar();
  },[]);
  if(!carga.pronta||fase==="entrando"||mostraEntrada())return h(Fragment,null,h(Entrada,{entrando:fase==="entrando",erro,carregando:!carga.pronta}),h(Anfitriao,null));
  if(fase==="buscando")return h("main",{className:"entrada"});
  if(fase==="semRede")return h(Fragment,null,h("main",{className:"entrada"},h("div",{className:"entrada__painel",style:{marginTop:"auto"}},h("h1",null,"Sem resposta da nuvem"),
    h("p",{className:"sec",style:{marginBottom:20}},"Você entrou, mas não deu para buscar os treinos da sua conta. Confira a internet."),
    h("button",{className:"btn btn--acao",onClick:async()=>{setFase("buscando");const r=await sincroniza();setFase(!r.ok&&!reconheceQuemJaUsa()?"semRede":"pronto");}},"Tentar de novo"))),h(Anfitriao,null));
  const p=lePerfil();
  if(!p||querRefazer())return h(Fragment,null,h(Onboarding,{refaz:!!p&&(querRefazer()||true),pronto:()=>{location.hash="";muda(x=>x+1);},fechar:()=>{_refazendo=false;_guarda.tira(RASCUNHO_KEY);muda(x=>x+1);}}),h(Anfitriao,null));
  return h(App,{key:p.original?"original":"p"+(p.desde||p.ts)});// mudar a ficha ou os aparelhos não recomeça o app; ficha nova, sim
}
// Um erro de tela não pode parecer perda de treino: diz que está salvo e dá saída.
class Protecao extends React.Component{
  constructor(p){super(p);this.state={erro:null};}
  static getDerivedStateFromError(erro){return{erro};}
  componentDidCatch(e){console.error(e);}
  render(){
    if(!this.state.erro)return this.props.children;
    return h("main",{className:"tela"},h("h1",null,"Esta tela travou"),
      h("p",{className:"sec",style:{margin:"10px 0 20px"}},"Seus treinos estão salvos no aparelho. Reabra o app para continuar."),
      h("button",{className:"btn btn--acao",onClick:()=>{location.hash="";location.reload();}},"Reabrir"),
      h("button",{className:"btn btn--texto",onClick:()=>exportWorkoutData()},"Guardar cópia dos treinos"));
  }
}
ReactDOM.createRoot(document.getElementById("root")).render(h(Protecao,null,h(Raiz)));
// Pede ao navegador para não limpar os dados quando faltar espaço
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
