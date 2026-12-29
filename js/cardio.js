// Cardio: o relógio, o registro em minutos, a escolha do aparelho e a sugestão para a folga.
// As regras (quanto, quais e quando) ficam em regras.js e perfil.js; aqui só as telas.

// O relógio fica guardado: 20 minutos é tempo de sobra para o iPhone fechar o app em segundo plano
const CARDIO_KEY="cardio_em_curso";
function cardioEmCurso(sessao,id){const c=leJSON(CARDIO_KEY,null);return c&&c.sessao===sessao&&c.id===id&&Date.now()-c.ini<4*3600000?c:null;}
const tempoDoCardio=c=>c.soma+(c.parado?0:(Date.now()-c.desde)/1000);
function comecaCardio(sessao,id){const t=Date.now(),c={sessao,id,ini:t,desde:t,soma:0,parado:false};gravaJSON(CARDIO_KEY,c);return c;}
function esqueceCardio(){try{localStorage.removeItem(CARDIO_KEY);}catch(e){}}
function EmCardio({ex,sessao,sug,terminou}){
  const[c,setC]=useState(()=>cardioEmCurso(sessao,ex.id)||comecaCardio(sessao,ex.id)),[s,setS]=useState(()=>tempoDoCardio(c)),meta=sug.rMin*60,avisou=useRef(s>=meta);
  useEffect(()=>{const f=()=>setS(tempoDoCardio(c)),id=setInterval(f,250);f();document.addEventListener("visibilitychange",f);return()=>{clearInterval(id);document.removeEventListener("visibilitychange",f);};},[c]);
  useEffect(()=>{if(s>=meta&&!avisou.current){avisou.current=true;tocaAlarme();}},[s>=meta]);
  const pausa=()=>{vibra(12);const n=Object.assign({},c,c.parado?{parado:false,desde:Date.now()}:{parado:true,soma:tempoDoCardio(c)});gravaJSON(CARDIO_KEY,n);setC(n);};
  return h("div",{className:"fluxo__in"},
    h(Palco,{ex,classe:"palco--serie",controles:true,parado:c.parado}),
    h("h1",null,ex.n),h("p",{className:"sec",style:{marginTop:6}},s>=meta?"Meta batida. Pare quando quiser.":"Meta de "+sug.rMin+" a "+sug.rMax+" minutos"),
    h("div",{className:"serie__tempo"+(c.parado?" serie__tempo--pausa":"")},
      h(Relogio,{s,classe:"gigante"}),
      h("span",{className:"chip"},c.parado?"Pausado":"PSE "+faixa(sug.pMin,sug.pMax)+", "+PSE_CARDIO[sug.pMin].toLowerCase())),
    h("div",{className:"tubo tubo--cardio",role:"progressbar","aria-label":"Quanto já fez da meta","aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.min(100,Math.round(s/meta*100))},h("i",{style:{width:Math.min(100,s/meta*100)+"%"}})),
    h("div",{className:"cardio__pe"},
      h("button",{className:"btn",onClick:pausa},c.parado?"Continuar":"Pausar"),
      h("button",{className:"btn btn--acao",onClick:()=>terminou(Math.round(tempoDoCardio(c)))},"Terminei")));
}
// Minutos, distância (quando o aparelho mostra) e esforço
const MINUTOS_MAX=300,KM_MAX=200;
function CamposCardio({ex,v,mudar,alvo}){
  return h("div",{className:"pilha"},
    h(CampoNumero,{rotulo:"Tempo",unidade:"min",valor:v.minutos,mudar:x=>mudar({minutos:Math.max(1,Math.round(x))}),passo:1,min:1,max:MINUTOS_MAX,ate:90}),
    (!ex||ex.km!==false)&&h(CampoNumero,{rotulo:"Distância",unidade:"km",valor:v.km,mudar:x=>mudar({km:x}),passo:.5,min:0,max:KM_MAX,ate:50}),
    h(CampoPse,{valor:v.pse,mudar:x=>mudar({pse:x}),alvo,cardio:true}));
}
function RegistroCardio({ex,dur,sug,ultima,salva,descarta}){
  const[v,setV]=useState({minutos:dur?Math.max(1,Math.round(dur/60)):Number(ultima&&ultima.minutos)||sug.rMin,km:0,pse:null});
  const sai=async()=>{if(await confirmar({titulo:"Descartar o cardio?",texto:"Ele não será salvo no histórico.",acao:"Descartar cardio",perigo:true}))descarta();};
  return h("div",{className:"fluxo__in"},
    h("h1",null,"Como foi o cardio?"),
    h("p",{className:"sec",style:{margin:"6px 0 16px"}},ex.n+(dur?", "+fmtRelogio(dur):"")),
    h(CamposCardio,{ex,v,mudar:p=>setV(a=>Object.assign({},a,p)),alvo:[sug.pMin,sug.pMax]}),
    h("div",{style:{marginTop:"auto",paddingTop:16}},
      h("button",{className:"btn btn--acao",disabled:!v.pse,onClick:()=>salva(v)},v.pse?"Salvar cardio":"Escolha o esforço para salvar"),
      h("button",{className:"btn btn--texto",onClick:sai},"Descartar")));
}
// A mesma tabela das séries, com tempo e distância. Feito: toque para corrigir. A fazer: toque para anotar sem o relógio
function TabelaCardio({ex,linha,sug,novaId,editar,anota}){
  const km=ex.km!==false,tab="tab"+(km?"":" tab--corpo"),pse=faixa(sug.pMin,sug.pMax),min=x=>[x,h("small",{key:"u"},"min")];
  return h("div",null,
    h("div",{className:tab+" tab--cab","aria-hidden":true},h("span"),h("span",null,"Tempo"),km&&h("span",null,"Distância"),h("span",null,"PSE"),h("span")),
    Array.from({length:Math.max(1,linha.feitas.length)},(_,k)=>{const f=linha.feitas[k];
      return h("button",{key:k,className:"serie-l "+tab+(f?f.id===novaId?" nova":"":" vez"),onClick:()=>f?editar(f):anota(),"aria-label":f?"Feito: "+textoSerie(f)+", PSE "+f.pse+". Corrigir":"Meta: "+faixa(sug.rMin,sug.rMax)+" minutos, PSE "+pse+". Anotar sem o relógio"},
        h("b",null,k+1),h("span",{className:"pilula"},min(f?fmtNum(f.minutos):faixa(sug.rMin,sug.rMax))),km&&h("span",{className:"pilula"},f&&Number(f.km)>0?[fmtNum(f.km),h("small",{key:"u"},"km")]:"–"),
        h("span",{className:"pilula pilula--pse "+(f?"pilula--"+nivelPse(Number(f.pse),[sug.pMin,sug.pMax]):"")},f?f.pse:pse),h("span",{className:"marca"},h(Icone,{nome:"certo",t:20})));}));
}
// Pôr um cardio no treino (`ex` vazio) ou trocar o que está nele. As opções são regras do app, com as preferidas primeiro
function FolhaCardio({ex,sessao,log,agora,bloco,encerrados,fechar,vai}){
  const[sempre,setSempre]=useState(false),ficha=fichaDoDia(sessao,log,agora).map(x=>x.id),p=quemTreina(),fixo=ex&&!ex.extra;
  const l=useMemo(()=>todoCardio(p,lugarDa(sessao)).filter(x=>!ficha.includes(x.id)),[sessao,log]),podeSempre=(FICHAS[sessao]||[]).length>0;
  const erro=()=>toast("A mudança não foi salva: o aparelho está sem espaço.","erro");
  const escolhe=x=>{
    if(sempre){
      const de=fixo?ex.trocaDe||ex.id:0,recusa=recusaMudanca(sessao,de,x.id,log,agora,bloco,encerrados);
      if(recusa){toast(recusa,"erro");return;}
      if(ex&&ex.extra)mudaCardioDeHoje(sessao,ex.id,0,log,agora);
      if(!mudaFicha(sessao,de,x.id,log,agora,bloco,encerrados)){erro();return;}
      toast(x.n+" agora faz parte da ficha.");
    }else if(!(fixo?trocaExercicio(sessao,ex.id,x.id,log,agora):mudaCardioDeHoje(sessao,ex?ex.id:0,x.id,log,agora))){erro();return;}
    vibra(12);fechar();vai(x.id);
  };
  return h(Folha,{titulo:ex?"Trocar o cardio":"Adicionar cardio",fechar},
    podeSempre&&h("div",{className:"seg",role:"group","aria-label":"Por quanto tempo",style:{marginTop:10}},[[false,"Só um treino"],[true,"Toda vez"]].map(([k,t])=>h("button",{key:t,"aria-pressed":sempre===k,onClick:()=>{vibra(10);setSempre(k);}},t))),
    h("div",{className:"pilha troca-lista"},l.map((x,i)=>{const u=ultimaSerie(x,log);
      return h("button",{key:x.id,className:"card troca-op",style:{"--i":i},onClick:()=>escolhe(x)},
        h("div",{className:"troca-op__cena"},h(Cena,{ex:x})),
        h("div",{className:"cresce"},h("h3",null,x.n),h("p",{className:"peq sec"},fmtPrescricao(x,bloco).texto),u&&h("p",{className:"peq ter"},"Da última vez, "+textoSerie(u))),
        h(Icone,{nome:"avancar",t:18}));})),
    ex&&ex.extra&&h("button",{className:"btn btn--texto btn--perigo",onClick:()=>{mudaCardioDeHoje(sessao,ex.id,0,log,agora);fechar();ir(sessao===SO_CARDIO?["treino"]:["treino",sessao],true);}},"Tirar deste treino"));
}
// Na folga: o que a pessoa gosta de fazer, a um toque. Quem não respondeu nada não recebe sugestão
function SugestaoCardio({log,agora,bloco}){
  const p=quemTreina(),x=cardioDaFolga(p);if(!x)return null;
  return h("button",{className:"card troca-op cardio__dica",onClick:()=>{if(mudaCardioDeHoje(SO_CARDIO,0,x.id,log,agora)){vibra(10);ir(["treino",SO_CARDIO,String(x.id)]);}}},
    h("div",{className:"troca-op__cena"},h(Cena,{ex:x,vivo:true})),
    h("div",{className:"cresce"},h("p",{className:"peq sec"},"Sugestão do Coach"),h("h3",null,x.n),h("p",{className:"peq sec"},fmtPrescricao(x,bloco).texto+", sem forçar")),h(Icone,{nome:"avancar",t:18}));
}
