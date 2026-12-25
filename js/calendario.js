// Aba Treinos do Coach: o calendário do mês, com o corpo treinado em cada dia, e o placar de cada treino.
const _retratos=new Map();
const _DE_COSTAS=["dorsal","triceps","posterior","gluteo","panturrilha","ombroTras"];
const _DE_PERNA=["quadriceps","posterior","gluteo","panturrilha"];
// O corpo parado com os músculos do treino acesos; `perto` mostra só a metade treinada, se for uma só.
// `lado` ("frente" ou "costas") fixa a vista; sem ele, vale onde há mais músculo aceso. Treinos iguais usam o mesmo desenho.
function Retrato({luz,perto,lado}){
  const ref=useRef(null),chave=Object.keys(luz).sort().map(m=>m+luz[m].toFixed(2)).join();
  useEffect(()=>{
    const c=ref.current;if(!c)return;
    return _naVez(()=>{
      const L=c.clientWidth,A=c.clientHeight;if(!L||!A)return;
      const escala=Math.min(2,window.devicePixelRatio||1),k=[chave,L,A,escala,!!perto,lado].join("|"),pronto=_retratos.get(k);
      if(pronto){c.width=pronto.width;c.height=pronto.height;c.getContext("2d").drawImage(pronto,0,0);return;}
      const soma=l=>l.reduce((a,m)=>a+(luz[m]||0),0),ms=Object.keys(luz),costas=lado?lado==="costas":soma(_DE_COSTAS)>soma(ms)/2;
      const pernas=ms.some(m=>_DE_PERNA.includes(m)),tronco=ms.some(m=>m!=="abdomen"&&!_DE_PERNA.includes(m));
      const foco=lado?(!pernas?{x:0,y:1.3,D:1.75}:!tronco?{x:0,y:.6,D:2.15}:{x:0,y:.92,D:3.3}):!perto?{x:0,y:.92,D:3.7}:!pernas?{x:.05,y:1.2,D:2.45}:!tronco?{x:.13,y:.58,D:2.7}:{x:0,y:.92,D:3.9};
      if(!_pinta(c,{pose:CORPO.pose,musculos:ms,luz,foco,camera:[0,.05]},0,costas?2.75:.4,escala,1,false,perto&&!lado?.16:0))return;
      const q=document.createElement("canvas");q.width=c.width;q.height=c.height;q.getContext("2d",{alpha:false}).drawImage(c,0,0);
      if(_retratos.size>60)_retratos.clear();
      _retratos.set(k,q);
    });
  },[chave,lado]);
  return h("canvas",{ref,className:"boneco","aria-hidden":true});
}
const _musculosDe=id=>(MOVIMENTOS[id]||EX.find(x=>x.id===id)||{}).musculos;
const MESES_LONGOS=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
function CartaoTreino({t,placar,agora,abre}){
  const n=nomeSessao(t.sessao),d=new Date(t.ini),comp=placar.comparados,semana=DIAS_CURTOS[(d.getDay()+6)%7];
  return h("button",{className:"peca feito-em",onClick:()=>abre(diaKey(t.ini))},
    h("div",{className:"peca__foto"},h(Retrato,{luz:luzDoTreino(t,_musculosDe)})),
    h("div",{className:"cresce"},h("h3",null,n.titulo),
      h("p",{className:"peq sec"},semana.replace(/^./,x=>x.toUpperCase())+", "+fmtDiaAno(t.ini,agora)+(t.minutos?", "+t.minutos+" min":"")),
      h("div",{className:"placar","aria-hidden":true},placar.status.map((s,i)=>h("i",{key:i,className:s}))),
      h("div",{className:"entre"},
        h("p",{className:"peq"},!comp?plural(t.series.length,"série","séries"):placar.subiu?placar.subiu+" de "+comp+(placar.subiu===1?" evoluiu":" evoluíram"):"Sem evolução"),
        t.pse>0&&h("span",{className:"chip"},"PSE "+fmtNum(t.pse)))));
}
let _mesAberto=0;// ao voltar de um dia, o calendário reabre no mês em que estava
function AbaTreinos({log,agora}){
  const treinos=useMemo(()=>agrupaTreinos(log),[log]),placares=useMemo(()=>placarDosTreinos(treinos),[treinos]);
  const[mes,setMes]=useState(()=>_mesAberto||(treinos.length?mesDe(treinos[0].ini):0));
  useEffect(()=>{_mesAberto=0;},[]);
  const abre=k=>{_mesAberto=mes;ir(["dia",k]);};
  if(!treinos.length)return h(Vazio,null);
  const m=calendarioDoMes(mes,treinos,agora),nome=MESES_LONGOS[m.mes],ano=m.ano!==new Date(agora).getFullYear()?" "+m.ano:"";
  const min=m.treinos.reduce((a,t)=>a+t.minutos,0),horas=min>=90?fmtNum(min/60)+" h":min+" min";
  const seta=(n,rotulo,icone,pode)=>h("button",{className:"vidro","aria-label":rotulo,disabled:!pode,onClick:()=>setMes(mes+n)},h(Icone,{nome:icone,t:20}));
  return h(Fragment,null,
    h("section",{className:"mes"},
      h("div",{className:"mes__topo"},
        h("div",{className:"cresce","aria-live":"polite"},h("h2",null,nome+ano),
          h("div",{className:"num"},m.treinos.length,h("small",null,m.treinos.length===1?"treino":"treinos"))),
        seta(-1,"Mês anterior","voltar",mes>mesDe(treinos[treinos.length-1].ini)),seta(1,"Próximo mês","avancar",mes<mesDe(agora))),
      h("div",{className:"mes__dias","aria-hidden":true},DIAS_CURTOS.map(d=>h("span",{key:d},d))),
      h("div",{key:mes,className:"mes__grade"},m.dias.map((d,i)=>{
        const t=d.treinos[0],col=i?undefined:{gridColumnStart:m.vazios+1};
        if(!t)return h("div",{key:d.key,style:col,className:"casa-dia"+(d.hoje?" hoje":d.futuro?" futuro":"")},d.num);
        return h("button",{key:d.key,style:col,className:"casa-dia feito"+(d.hoje?" hoje":""),onClick:()=>abre(d.key),"aria-label":d.num+" de "+nome.toLowerCase()+", "+d.treinos.map(x=>nomeSessao(x.sessao).titulo).join(" e ")},
          h(Retrato,{luz:luzDoTreino({movimentos:[].concat(...d.treinos.map(x=>x.movimentos))},_musculosDe),perto:true}),h("b",null,d.num));}))),
    h("section",{className:"bloco"},
      h("div",{className:"entre",style:{marginBottom:12,alignItems:"baseline"}},h("h2",null,"Treinos do mês"),min>0&&h("span",{className:"peq sec"},horas+" no total")),
      m.treinos.length?h("div",{className:"pecas"},m.treinos.map(t=>h(CartaoTreino,{key:t.key,t,placar:placares[t.key],agora,abre})))
        :h("p",{className:"sec"},"Nenhum treino em "+nome.toLowerCase()+".")));
}
