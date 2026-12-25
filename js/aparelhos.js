// Aparelhos: cadastrar uma máquina por foto, em qualquer momento, e a lista do que há em cada lugar.
// O Claude diz o que é (função `coach`, no servidor); a pessoa confere, confirma e escolhe o que vai para a ficha.
// As regras e o que é guardado estão em perfil.js.
const _LUGARES_MEUS=["casa","predio","parque"];// na academia completa já há de tudo

// ── O que vai e o que volta ───────────────────────────────────────
function listaParaFoto(sessoes){
  const l=[],diz=t=>l.push(t),eu=quemTreina();
  diz("Aparelhos do app (chave: nome): "+Object.keys(ITENS).map(k=>k+": "+ITENS[k]).join("; ")+".");
  if((eu.dores||[]).length)diz("A pessoa evita forçar: "+_junta(eu.dores.map(d=>DORES[d].toLowerCase()))+".");
  diz("Experiência: "+NIVEIS[eu.nivel].nome+".");
  diz("\nFichas da pessoa (id, exercício, músculo):");
  sessoes.forEach(s=>{diz("Ficha \""+s+"\" ("+sessaoInfo(s).sub+"):");exerciciosDa(s).forEach(x=>diz("  "+x.id+" "+x.n+", "+x.m.replace(/ — /g,", ")));});
  diz("\nCatálogo (id, exercício, músculo, equipamento):");
  EX.filter(x=>!x.meu).forEach(x=>diz("  "+x.id+" "+x.n+", "+x.m.replace(/ — /g,", ")+", "+equipamentoGeral(x)));
  return l.join("\n");
}
// Só passa o que o app sabe usar. Em `propostas`, `ex` é um id do catálogo ou a posição do novo: -1, -2…
function confereFoto(r,sessoes){
  const txt=(t,n)=>String(t||"").replace(/\s+/g," ").trim().slice(0,n),lista=x=>Array.isArray(x)?x:[];
  const novos=lista(r.novos).filter(n=>n&&txt(n.nome,40)&&PADROES[n.movimento]&&lista(n.passos).length).slice(0,4)
    .map(n=>({n:txt(n.nome,40),m:txt(n.musculo,45),p:n.movimento,st:n.passos.slice(0,4).map(t=>txt(t,110)).filter(Boolean),t:txt(n.dica,110),e:txt(n.evitar,110)}));
  const itens=[...new Set(lista(r.itens))].filter(i=>ITENS[i]);
  // Tudo o que ela libera: o que o Claude viu e o que o aparelho equivalente do app faz. Dor e nível continuam valendo
  const tenta=(i,e)=>podeFazer(Object.assign({},quemTreina(),{itens:{},maquinas:[{local:"predio",itens:i,exercicios:e}]}),"predio");
  const nada=tenta([],[]),vistos=lista(r.exercicios).filter(id=>EX.some(x=>x.id===id&&!x.meu)),libera=tenta(itens,vistos);
  const exercicios=[...new Set(vistos.concat([...libera].filter(id=>!nada.has(id))))].filter(id=>libera.has(id));
  const tipo=r.tipo==="cardio"?"cardio":r.tipo==="forca"&&(exercicios.length||novos.length)?"forca":"nenhum",usados=new Set();
  const propostas=lista(r.propostas).map(q=>q&&({sessao:fichaCitada(q.sessao),de:Number(q.de)||0,ex:q.exercicio,motivo:txt(q.motivo,120)})).filter(q=>{
    if(!q||!sessoes.includes(q.sessao)||usados.has(q.ex))return false;
    if(q.ex<0?!novos[-q.ex-1]:!exercicios.includes(q.ex)||FICHAS[q.sessao].includes(q.ex))return false;
    if(q.de&&(!FICHAS[q.sessao].includes(q.de)||usados.has(q.sessao+q.de)))return false;
    usados.add(q.ex);usados.add(q.sessao+q.de);return true;
  }).slice(0,3);
  return{tipo,nome:txt(r.nome,40)||"Aparelho",certo:r.certeza!=="baixa",itens,exercicios,novos,propostas,resposta:txt(r.resposta,400)};
}
const ERROS_FOTO={
  offline:"Você está sem internet. Tente quando ela voltar.",login:"Sua entrada venceu. Entre de novo na conta e mande a foto.",
  limite:"Você já mandou muitas fotos hoje. Tente amanhã, ou marque o aparelho na lista do Perfil.",
  ocupado:"O Coach está ocupado agora. Tente em um minuto.",creditos:ERROS_COACH.creditos,chave:ERROS_COACH.chave,desligado:ERROS_COACH.desligado,
  foto:"Não consegui abrir essa foto. Tente outra.",falhou:"A foto não foi lida. Tente de novo, ou marque o aparelho na lista do Perfil."
};
const abreFotoDoAparelho=arquivo=>new Promise((ok,nao)=>{const i=new Image(),u=URL.createObjectURL(arquivo);i.onload=()=>{URL.revokeObjectURL(u);ok(i);};i.onerror=()=>{URL.revokeObjectURL(u);nao(new Error("foto"));};i.src=u;});
// Redesenhar deixa a foto leve e tira o que vem escondido nela, como o lugar em que foi tirada
function reduzFoto(img,lado,q){
  const k=Math.min(1,lado/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);return c.toDataURL("image/jpeg",q);
}

// ── Uma mudança que fica na ficha ─────────────────────────────────
// `de` e `para` são ids; 0 quando não há (incluir ou tirar). `daFicha`: a escolha é entre fichas, e o nome dela vem em destaque
function CartaoMudanca({sessao,de,para,motivo,daFicha,fixo,log,agora,bloco,encerrados}){
  const x=id=>EX.find(e=>e.id===id),ex=x(para||de),f=FICHAS[sessao]||[],feita=para?f.includes(para):!f.includes(de);
  const recusa=feita?"":recusaMudanca(sessao,de,para,log,agora,bloco,encerrados),volta=feita&&!fixo&&!recusaMudanca(sessao,para,de,log,agora,bloco,encerrados);
  const muda=(a,b,t)=>{vibra(12);if(mudaFicha(sessao,a,b,log,Date.now(),bloco,encerrados))toast(t);else toast("A mudança não foi salva: o aparelho está sem espaço.","erro");};
  if(!ex)return null;
  return h("div",{className:"troca"},
    h("div",{className:"linha"},h("div",{className:"ficha__foto"},h(Cena,{ex:daFicha&&de&&!feita?x(de):ex})),
      daFicha?h("div",{className:"cresce"},h("h3",null,nomeSessao(sessao).titulo),h("p",{className:"peq sec",style:{marginTop:3}},fixo?ex.n:de?"No lugar de "+x(de).n:"Mais um exercício"))
        :h("div",{className:"cresce"},h("p",{className:"peq ter"},!para?"Sai da ficha":de?"No lugar de "+x(de).n:"Entra na ficha"),h("h3",{style:{marginTop:2}},ex.n),h("p",{className:"peq sec",style:{marginTop:3}},nomeSessao(sessao).titulo))),
    motivo&&h("p",{className:"peq sec",style:{marginTop:10}},motivo),
    feita?h("div",{className:"entre",style:{marginTop:8}},h("span",{className:"linha",style:{gap:6,fontWeight:600}},h(Icone,{nome:"certo",t:18}),para?"Está na ficha":"Saiu da ficha"),
        volta&&h("button",{className:"btn btn--texto",style:{width:"auto",padding:"0 4px"},onClick:()=>muda(para,de,"A ficha voltou como estava.")},"Desfazer"))
      :recusa?h("p",{className:"peq ter",style:{marginTop:10}},recusa)
      :h("button",{className:"btn",style:{marginTop:12,minHeight:48},onClick:()=>muda(de,para,"A ficha de "+nomeSessao(sessao).titulo.toLowerCase()+" mudou.")},!para?"Tirar da ficha":de?"Mudar na ficha":"Incluir na ficha"));
}

// ── Cadastrar por foto ────────────────────────────────────────────
let _abreCadastro=null;
const abreCadastro=()=>{vibra(10);if(_abreCadastro)_abreCadastro();};
function HostAparelho(p){
  const[aberto,setAberto]=useState(false);_abreCadastro=()=>setAberto(true);
  return aberto?h(CadastroPorFoto,Object.assign({},p,{fechar:()=>setAberto(false)})):null;
}
const _Fala=({humor,children})=>h("div",{className:"fala fala--coach troca-fala"},h(Bichinho,{humor,tam:56}),h("div",{className:"balao",role:"status"},children));
function BotaoFoto({texto,classe,pega}){
  return h("label",{className:"btn "+(classe||""),style:{cursor:"pointer"}},h(Icone,{nome:"camera",t:22}),texto,
    h("input",{type:"file",accept:"image/*",className:"oculto",onChange:e=>{const f=e.target.files&&e.target.files[0];e.target.value="";if(f)pega(f);}}));
}
function CadastroPorFoto({log,agora,bloco,encerrados,programa,fechar}){
  const sessoes=PROGRAMS[programa].sessions,eu=quemTreina(),conta=getConta(),fora=!conta||conta.expirada;
  const[etapa,setEtapa]=useState("foto"),[foto,setFoto]=useState(null),[erro,setErro]=useState(""),[r,setR]=useState(null),[nome,setNome]=useState("");
  const[local,setLocal]=useState(()=>perfilPessoal()&&!lugaresDe(eu).includes("predio")&&eu.locais.find(l=>_LUGARES_MEUS.includes(l))||"predio");
  const[fora_,setFora]=useState([]),[salvo,setSalvo]=useState(null),[escolhe,setEscolhe]=useState(null),vez=useRef(0),topo=useRef(null);
  useEffect(()=>()=>{vez.current=-1;},[]);// fechou no meio: a resposta não mexe em nada
  useEffect(()=>{const f=topo.current&&topo.current.closest(".folha");if(f)f.scrollTop=0;},[etapa,escolhe]);
  const entra=()=>{fechar();ir(["treino"],true);abreEntrada();entrarComGoogle().catch(e=>toast(e.message,"erro"));};
  const le=async arquivo=>{
    const n=++vez.current;setErro("");
    try{
      const img=await abreFotoDoAparelho(arquivo),pequena=reduzFoto(img,640,.72);if(n!==vez.current)return;
      setFoto(pequena);setEtapa("lendo");
      const resp=await chamaCoach({foto:reduzFoto(img,1400,.8).split(",")[1],lista:listaParaFoto(sessoes)});if(n!==vez.current)return;
      const c=confereFoto(resp,sessoes);setR(c);setNome(c.nome);setFora([]);setEtapa("achou");vibra(20);
    }catch(e){if(n===vez.current){setErro(ERROS_FOTO[e.message]||ERROS_FOTO.falhou);setEtapa("foto");}}
  };
  const marca=k=>{vibra(10);setFora(fora_.includes(k)?fora_.filter(x=>x!==k):fora_.concat(k));};
  const salva=()=>{
    const ids=r.exercicios.filter(id=>!fora_.includes(id)),novos=r.novos.filter((_,i)=>!fora_.includes(-i-1));
    // Tirou algum do catálogo: a máquina não faz tudo o que o aparelho do app faz
    const c=cadastraMaquina({nome:nome.trim()||r.nome,local,itens:ids.length===r.exercicios.length?r.itens:[],exercicios:ids,novos,foto},Date.now());
    if(c.erro){toast(c.erro==="cheio"?"Você chegou ao limite de aparelhos. Tire um no Perfil para pôr outro.":"O aparelho não deixou salvar. Libere espaço e tente de novo.","erro");return;}
    const id=k=>k>0?k:c.novos[novos.indexOf(r.novos[-k-1])];
    setSalvo({props:r.propostas.filter(q=>!fora_.includes(q.ex)).map(q=>Object.assign({},q,{id:id(q.ex)})),ids:c.novos.concat(ids)});
    vibra([30,50,60]);if(c.semFoto&&foto)toast("Cadastrado, mas sem a foto: falta espaço no aparelho.");setEtapa("pronto");
  };
  const linhas=etapa==="achou"&&r.tipo==="forca"?r.novos.map((n,i)=>({k:-i-1,n:n.n,sub:n.m,novo:true})).concat(r.exercicios.map(id=>{const x=EX.find(e=>e.id===id);return{k:id,n:x.n,sub:x.m.replace(/ — /g,", "),ex:x};})).map(l=>Object.assign(l,{q:r.propostas.find(q=>q.ex===l.k)})).sort((a,b)=>!!b.q-!!a.q):[];// o que ele poria na ficha vem primeiro
  const comum={log,agora:Math.max(agora,Date.now()),bloco,encerrados},x=escolhe&&EX.find(e=>e.id===escolhe.id);
  return h(Folha,{titulo:x?x.n:etapa==="achou"?r.tipo==="forca"?"É este aparelho?":"Não deu para cadastrar":etapa==="pronto"?"Aparelho cadastrado":"Novo aparelho",classe:"folha--foto",fechar},h("div",{ref:topo}),
    etapa==="foto"&&h(Fragment,null,
      h(_Fala,{humor:erro?"triste":"calmo"},h("p",null,erro||"Mande uma foto do aparelho inteiro, de frente. Eu digo o que é e o que dá para treinar nele.")),
      fora?h(Fragment,null,h("p",{className:"sec",style:{marginBottom:14}},"Para ler a foto, preciso que você entre na sua conta."),h("button",{className:"btn btn--acao",onClick:entra},"Entrar com Google"))
        :h(BotaoFoto,{texto:"Tirar ou escolher foto",classe:"btn--acao",pega:le}),
      h("p",{className:"peq ter",style:{marginTop:14}},"A foto vai para o Claude só para ser lida. Depois ela fica guardada neste aparelho.")),
    etapa==="lendo"&&h(Fragment,null,h("div",{className:"foto-ap foto-ap--lendo"},h("img",{src:foto,alt:"Foto do aparelho"})),
      h("div",{className:"fala fala--coach troca-fala"},h(Bichinho,{humor:"pensa",tam:56}),h("div",{className:"balao",role:"status"},h("p",null,"Olhando as polias, os bancos e os apoios. Leva alguns segundos.")))),
    etapa==="achou"&&h(Fragment,null,h("div",{className:"foto-ap"},h("img",{src:foto,alt:"Foto do aparelho"})),
      h(_Fala,{humor:r.tipo==="forca"?"calmo":"triste"},h("p",null,r.resposta||"Não reconheci um aparelho de treino nesta foto.")),
      r.tipo==="forca"?h(Fragment,null,
          h("label",{className:"campo campo--nome"},h("span",{className:"peq sec"},"Nome"),h("input",{value:nome,maxLength:40,onChange:e=>setNome(e.target.value),autoComplete:"off",enterKeyHint:"done"})),
          h("p",{className:"peq sec",style:{margin:"18px 0 8px"}},"Onde ele fica?"),
          h(Segmentado,{rotulo:"Onde ele fica",opcoes:_LUGARES_MEUS.map(k=>[k,LOCAIS[k].curto]),valor:local,mudar:setLocal}),
          h("h3",{style:{margin:"24px 0 4px"}},"O que dá para fazer nele"),h("p",{className:"peq sec",style:{marginBottom:12}},"Desmarque o que não servir."),
          h("div",{className:"pilha troca-lista"},linhas.map((l,i)=>{const on=!fora_.includes(l.k);
            return h("button",{key:l.k,className:"card troca-op ap-op"+(on?" on":""),"aria-pressed":on,style:{"--i":i},onClick:()=>marca(l.k)},
              h("div",{className:"troca-op__cena"},l.ex?h(Cena,{ex:l.ex}):h("img",{src:foto,alt:""})),
              h("div",{className:"cresce"},h("h3",null,l.n),h("p",{className:"peq sec"},l.sub),l.q?h("p",{className:"peq ter"},(l.q.de?"No lugar de "+EX.find(e=>e.id===l.q.de).n:"Mais um exercício")+", em "+nomeSessao(l.q.sessao).titulo):l.novo&&h("p",{className:"peq ter"},"Novo no app")),h(Marca,{on}));})),
          h("div",{className:"folha__pe"},h("button",{className:"btn btn--acao",disabled:!linhas.some(l=>!fora_.includes(l.k)),onClick:salva},"Cadastrar aparelho"),h(BotaoFoto,{texto:"Não é isso, mandar outra foto",classe:"btn--texto",pega:le})))
        :h(BotaoFoto,{texto:"Mandar outra foto",classe:"btn--acao",pega:le})),
    etapa==="pronto"&&!x&&h(Fragment,null,
      h(_Fala,{humor:"calmo"},h("p",null,salvo.props.length?"Pronto. Eu mudaria isto na sua ficha. Só muda o que você tocar.":"Pronto. Sua ficha já está boa sem ele, mas você pode incluir o que quiser.")),
      salvo.props.map(q=>h(CartaoMudanca,Object.assign({key:q.sessao+q.id,sessao:q.sessao,de:q.de,para:q.id,motivo:q.motivo},comum))),
      h("h3",{style:{margin:"26px 0 0"}},salvo.props.length?"Os outros exercícios dele":"Exercícios dele"),
      h("div",{className:"pilha troca-lista"},salvo.ids.filter(id=>!salvo.props.some(q=>q.id===id)).map((id,i)=>{const e=EX.find(y=>y.id===id),tem=sessoes.filter(s=>FICHAS[s].includes(id));
        return h("button",{key:id,className:"card troca-op",style:{"--i":i},onClick:()=>{vibra(10);setEscolhe({id,onde:ondeCabe(id,sessoes),ja:tem});}},h("div",{className:"troca-op__cena"},h(Cena,{ex:e})),
          h("div",{className:"cresce"},h("h3",null,e.n),h("p",{className:"peq sec"},tem.length?"Já está em "+_junta(tem.map(s=>nomeSessao(s).titulo)):"Escolher a ficha")),h(Icone,{nome:"avancar",t:18}));})),
      h("div",{className:"folha__pe"},h("button",{className:"btn btn--acao",onClick:fechar},"Concluir"))),
    x&&h(Fragment,null,h("p",{className:"sec",style:{margin:"4px 0 6px"}},"Em qual ficha ele entra?"),
      escolhe.onde.map(o=>h(CartaoMudanca,Object.assign({key:o.sessao,sessao:o.sessao,de:o.de,para:x.id,daFicha:true},comum))),
      escolhe.ja.map(s=>h(CartaoMudanca,Object.assign({key:s,sessao:s,de:0,para:x.id,daFicha:true,fixo:true},comum))),
      h("div",{className:"folha__pe"},h("button",{className:"btn",onClick:()=>setEscolhe(null)},"Voltar"))));
}

// ── O que há em cada lugar ────────────────────────────────────────
const _resumoDoLugar=(eu,k)=>{const l=maquinasDe(eu,k).map(m=>m.nome).concat(((eu.itens||{})[k]||[]).map(i=>ITENS[i]));return!l.length?"Nada cadastrado":l.length>3?l.slice(0,3).join(", ")+" e mais "+(l.length-3):_junta(l);};
function MeusAparelhos({log}){
  const[lugar,setLugar]=useState(null),eu=quemTreina();
  return h("section",{className:"bloco"},h("h2",null,"Meus aparelhos"),
    h("div",{className:"lista"},_LUGARES_MEUS.map(k=>h("button",{key:k,className:"item entre",onClick:()=>{vibra(10);setLugar(k);}},
      h("span",{className:"cresce",style:{textAlign:"left"}},LOCAIS[k].nome,h("span",{className:"peq sec",style:{display:"block",marginTop:2}},_resumoDoLugar(eu,k))),h(Icone,{nome:"avancar",t:18})))),
    h("button",{className:"btn",style:{marginTop:12},onClick:abreCadastro},h(Icone,{nome:"camera",t:22}),"Adicionar por foto"),
    lugar&&h(AparelhosDoLugar,{k:lugar,log,fechar:()=>setLugar(null)}));
}
function AparelhosDoLugar({k,log,fechar}){
  const eu=quemTreina(),dela=!!perfilPessoal(),[r,setR]=useState(()=>({itens:Object.assign({},eu.itens),halterMax:Object.assign({},eu.halterMax)})),maquinas=maquinasDe(eu,k);
  const tira=async m=>{if(await confirmar({titulo:"Tirar este aparelho?",texto:m.nome+" sai da sua lista. O que já está na ficha e no histórico continua.",acao:"Tirar",perigo:true}))toast(tiraMaquina(m.id,log)?"Aparelho retirado.":"O aparelho não deixou salvar. Tente de novo.");};
  const salva=()=>{if(guardaNoPerfil(dela?r:{itens:r.itens})){vibra(12);toast("Aparelhos salvos. O Coach já sabe.");fechar();}else toast("O aparelho não deixou salvar. Libere espaço e tente de novo.","erro");};
  return h(Folha,{titulo:LOCAIS[k].nome,classe:"folha--foto",fechar},
    maquinas.length>0&&h("div",{className:"pilha troca-lista",style:{marginBottom:24}},maquinas.map((m,i)=>h("div",{key:m.id,className:"card troca-op",style:{"--i":i}},
      h("div",{className:"troca-op__cena"},h("img",{src:fotoDaMaquina(m),alt:""})),h("div",{className:"cresce"},h("h3",null,m.nome),h("p",{className:"peq sec"},plural((m.exercicios||[]).length,"exercício","exercícios"))),
      h("button",{className:"btn-ic","aria-label":"Tirar "+m.nome,onClick:()=>tira(m)},h(Icone,{nome:"fechar",t:20}))))),
    h("p",{className:"sec",style:{margin:"4px 0 14px"}},"Marque o que tem lá. O Coach usa isso nas trocas."),
    h(ObItens,{r,muda:o=>setR(a=>Object.assign({},a,o)),local:k,semPeso:!dela}),
    h("div",{className:"folha__pe"},h("button",{className:"btn btn--acao",onClick:salva},"Salvar")));
}
