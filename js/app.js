// Casca do app: rota → tela, preferências e abertura.
const ABAS=[["treino","Treino"],["coach","Coach"],["dieta","Dieta"]];
function App(){
  const rota=useRota(),log=useLog(),agora=useAgora();
  const[programa,setPrograma]=useTexto("activeProgram","split",Object.keys(PROGRAMS));
  const[bloco,setBloco]=useTexto("currentBlock","b1",BLOCOS);
  const[desc,setDesc]=useTexto("restSeconds","90",DESCANSOS.map(String));
  const[encerrados,setEncerrados]=useState(()=>leJSON("workout_finished",{}));
  const encerrar=s=>{
    const hoje=diaKey(Date.now()),novo={};
    Object.keys(encerrados).filter(k=>k.indexOf(hoje)===0).forEach(k=>{novo[k]=encerrados[k];});// só o dia de hoje importa
    novo[hoje+"|"+s]=Date.now();setEncerrados(novo);gravaJSON("workout_finished",novo);
  };
  const[aba,b,c]=rota,sessao=aba==="treino"&&SESSIONS.some(s=>s.s===b)?b:null,ex=sessao&&EX.find(x=>x.s===sessao&&String(x.id)===c);
  const chave=rota.join("/");
  useEffect(()=>{window.scrollTo(0,0);},[chave]);
  const comum={log,agora,bloco,setBloco,programa,setPrograma,descanso:Number(desc),setDescanso:s=>setDesc(String(s)),encerrados,encerrar};
  let tela,nav=true;
  if(ex){tela=h(Exercicio,Object.assign({key:ex.id,sessao,ex},comum));nav=false;}
  else if(sessao&&c==="resumo"){tela=h(Resumo,Object.assign({sessao},comum));nav=false;}
  else if(sessao){tela=h(Ficha,Object.assign({key:sessao,sessao},comum));nav=false;}
  else if(aba==="coach"&&b==="movimento"&&c)tela=h(Movimento,Object.assign({key:c,id:isNaN(Number(c))?c:Number(c)},comum));
  else if(aba==="coach")tela=h(Coach,Object.assign({aba:b},comum));
  else if(aba==="dieta")tela=h(Dieta,comum);
  else if(aba==="ajustes")tela=h(Ajustes,comum);
  else tela=h(Home,comum);
  const ativa=aba==="coach"||aba==="dieta"?aba:aba==="ajustes"?"":"treino";
  return h(Fragment,null,tela,
    nav&&h("nav",{className:"nav","aria-label":"Principal"},ABAS.map(([id,l])=>
      h("button",{key:id,"aria-current":ativa===id?"page":undefined,onClick:()=>{if(chave!==id)ir([id]);}},h(Icone,{nome:id,t:24}),l))),
    h(Anfitriao,null));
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
ReactDOM.createRoot(document.getElementById("root")).render(h(Protecao,null,h(App)));
// Pede ao navegador para não limpar os dados quando faltar espaço
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
setTimeout(autoRestoreAndSync,0);
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
