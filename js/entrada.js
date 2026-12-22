// Entrada: a primeira tela. A ficha do app vira uma escada, semana a semana.
const G_CORES=[["#EA4335","M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"],["#4285F4","M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"],["#FBBC05","M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"],["#34A853","M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"]];
function BotaoGoogle({entrando,aoErro}){
  const[indo,setIndo]=useState(false),ocupado=indo||entrando;
  useEffect(()=>{// voltar do Google pelo botão do navegador traz a tela congelada
    const f=e=>{if(e.persisted)setIndo(false);};window.addEventListener("pageshow",f);return()=>window.removeEventListener("pageshow",f);
  },[]);
  const vai=async()=>{
    setIndo(true);if(aoErro)aoErro("");
    try{await entrarComGoogle();setTimeout(()=>setIndo(false),8000);}
    catch(e){setIndo(false);aoErro?aoErro(e.message):toast(e.message,"erro");}
  };
  return h("button",{className:"btn btn--google",disabled:ocupado,onClick:vai},
    h("svg",{width:22,height:22,viewBox:"0 0 48 48","aria-hidden":true},G_CORES.map(([fill,d])=>h("path",{key:fill,fill,d}))),
    entrando?"Entrando…":indo?"Abrindo o Google…":"Continuar com o Google");
}
function abreConta(){abreEntrada();}
// Cinco semanas de uma carga subindo. A última casa espera por você.
const ESCADA=[["20","20"],["20","22","22"],["22","24","24","24"],["24","26","26","26","28"],["26","28","28","30","30"]];
function Escada(){
  let n=0;
  return h("div",{className:"escada","aria-hidden":true},ESCADA.map((col,c)=>
    h("div",{key:c,className:"escada__col escada__col--"+c},
      col.map((v,i)=>h("span",{key:i,style:{animationDelay:(120+(n++)*55)+"ms"}},v)),
      c===4&&h("span",{className:"escada__vez",style:{animationDelay:(260+n*55)+"ms"}},"32"))));
}
function Entrada({entrando,erro}){
  const[aviso,setAviso]=useState(erro||""),n=getWorkoutLog().length;
  useEffect(()=>{setAviso(erro||"");},[erro]);
  return h("main",{className:"entrada"},
    h("p",{className:"entrada__marca"},"Guia Treino"),
    h(Escada,null),
    h("div",{className:"entrada__painel"},
      h("h1",null,"Cada série conta."),
      h("p",{className:"sec"},n>0&&!entrando
        ?"Entre e "+(n===1?"a série salva":"as "+n+" séries salvas")+" neste aparelho vão para a sua conta."
        :"Entre para registrar no celular e continuar no iPad."),
      h("p",{className:"entrada__erro",role:"alert"},aviso),
      h(BotaoGoogle,{entrando,aoErro:setAviso}),
      h("button",{className:"btn btn--texto",disabled:entrando,onClick:ficaSemConta},"Usar sem conta"),
      h("p",{className:"peq ter"},"Sem conta, os treinos ficam só neste aparelho.")));
}
