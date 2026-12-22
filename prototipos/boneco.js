// Boneco 3D sem rosto, desenhado por matemática (SDF em WebGL): sem biblioteca,
// sem arquivo de modelo, funciona offline. Um exercício é uma função que diz onde
// estão quadril, mãos e pés em cada momento; cotovelos e joelhos saem por IK.
const V={
  s:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],m:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],d:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  p:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],n:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];},mix:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)};
const mix=(a,b,t)=>a+(b-a)*t;
const OSSO={braco:.29,ante:.27,coxa:.44,canela:.43,tronco:.5};
// Articulação do meio (cotovelo ou joelho), dobrando para o lado de `polo`
function dobra(a,alvo,l1,l2,polo){
  let v=V.d(alvo,a),L=Math.hypot(...v);const max=(l1+l2)*.998;if(L>max){v=V.m(v,max/L);L=max;}
  const u=V.n(v),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),q=V.n(V.d(polo,V.m(u,V.p(polo,u))));
  return{meio:V.s(a,V.s(V.m(u,x),V.m(q,h))),fim:V.s(a,v)};
}
function monta(P){
  const u=[0,Math.cos(P.inclina),Math.sin(P.inclina)],f=[0,-Math.sin(P.inclina),Math.cos(P.inclina)];
  const T=(x,y,z)=>V.s(P.quadril,[x,u[1]*y+f[1]*z,u[2]*y+f[2]*z]);// ponto no tronco
  const cap=[],musc=[],c=(a,b,r1,r2)=>cap.push([a,b,r1,r2]);
  const nuca=T(0,.55,0),cab=V.s(T(0,.55,0),V.m(V.n(V.mix(u,[0,1,.05],P.cabeca==null?.6:P.cabeca)),.17));
  c(nuca,V.mix(nuca,cab,.6),.056,.05);
  const m={T};
  [-1,1].forEach(s=>{const k=s<0?"E":"D",o=T(s*.185,.47+(P.ombro||0),0),mao=s<0?P.maos[0]:P.maos[1],pe=s<0?P.pes[0]:P.pes[1];
    const b=dobra(o,mao,OSSO.braco,OSSO.ante,[P.cotovelo[0]*s,P.cotovelo[1],P.cotovelo[2]]);
    c(T(s*.06,.5,-.01),o,.062,.079);                       // trapézio e ombro
    c(o,b.meio,.066,.047);c(V.mix(o,b.meio,.45),V.mix(o,b.meio,.7),.055,.053);c(b.meio,b.fim,.051,.031);
    c(b.fim,V.s(b.fim,V.m(V.n(V.d(b.fim,b.meio)),.065)),.034,.03);
    const q=T(s*.095,-.02,0),j=dobra(q,pe,OSSO.coxa,OSSO.canela,[P.joelho[0]*s,P.joelho[1],P.joelho[2]]);
    c(q,j.meio,.096,.057);c(j.meio,j.fim,.052,.034);
    const tras=V.s(V.mix(j.meio,j.fim,.28),V.m(V.n(V.d(V.mix(q,j.fim,.5),j.meio)),.02));c(j.meio,V.mix(tras,j.fim,.25),.045,.046);// panturrilha
    c(j.fim,V.s(j.fim,[s*.03,-.045,.15]),.036,.03);
    c(T(s*.08,-.03,-.055),T(s*.08,-.05,-.05),.088,.086);   // glúteo
    m[k]={ombro:o,cotovelo:b.meio,mao:V.s(b.fim,V.m(V.n(V.d(b.fim,b.meio)),.05)),quadril:q,joelho:j.meio,pe:j.fim};
  });
  P.musculos(m,(a,b,r)=>musc.push([a,b,r,r]));
  return{cap,musc,cab,u,f,quadril:P.quadril,gear:P.aparelho(m)};
}
const N={cap:24,musc:4,barra:12,caixa:3};
const FRAG=`precision highp float;
uniform vec2 tela;uniform vec3 olho,alvo,uU,uF,uQ,uCab;uniform float forca;
uniform vec4 A[${N.cap}],B[${N.cap}],MA[${N.musc}],MB[${N.musc}],GA[${N.barra}],GB[${N.barra}],XC[${N.caixa}],XH[${N.caixa}];
float cap(vec3 p,vec4 a,vec4 b){vec3 q=p-a.xyz,d=b.xyz-a.xyz;float h=clamp(dot(q,d)/max(dot(d,d),1e-5),0.,1.);return length(q-d*h)-mix(a.w,b.w,h);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float eli(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),1e-4);}
float corpo(vec3 p){
  vec3 q=p-uQ;vec3 l=vec3(q.x,dot(q,uU),dot(q,uF));
  float d=eli(l-vec3(0.,.34,.0),vec3(.182,.205,.122));
  d=sm(d,eli(l-vec3(0.,.15,.0),vec3(.132,.19,.095)),.08);
  d=sm(d,eli(l-vec3(0.,-.01,-.005),vec3(.158,.12,.108)),.07);
  vec3 c=p-uCab;c.y*=.86;
  float hd=length(c)-.094;
  for(int i=0;i<${N.cap};i++)d=sm(d,cap(p,A[i],B[i]),.045);
  return sm(d,hd,.03);}
float caixa(vec3 p,vec4 c,vec4 h){vec3 q=p-c.xyz;float s=sin(c.w),k=cos(c.w);q=vec3(q.x,k*q.y+s*q.z,-s*q.y+k*q.z);vec3 d=abs(q)-h.xyz+h.w;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-h.w;}
float ferro(vec3 p){float d=9.;for(int i=0;i<${N.barra};i++)if(GA[i].w>0.)d=min(d,cap(p,GA[i],GB[i]));for(int i=0;i<${N.caixa};i++)if(XH[i].x>0.)d=min(d,caixa(p,XC[i],XH[i]));return d;}
float cena(vec3 p){return min(corpo(p),ferro(p));}
vec3 normal(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*cena(p+e.xyy)+e.yyx*cena(p+e.yyx)+e.yxy*cena(p+e.yxy)+e.xxx*cena(p+e.xxx));}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-tela)/tela.y;
  vec3 w=normalize(alvo-olho),r=normalize(cross(w,vec3(0.,1.,0.))),v=cross(r,w),rd=normalize(uv.x*r+uv.y*v+3.4*w);
  vec3 fundo=mix(vec3(.17),vec3(.1),smoothstep(.1,1.5,length(uv*vec2(.8,1.))));vec3 cor=fundo;
  float t=length(alvo-olho)-1.6,d=1.,perto=9.;bool bate=false;float px=2./(tela.y*3.4);
  for(int i=0;i<72;i++){vec3 p=olho+rd*t;d=cena(p);if(d<.0012){bate=true;break;}perto=min(perto,d/(t*px));t+=d*.88;if(t>9.)break;}
  float tc=rd.y<0.?-olho.y/rd.y:99.;
  if(bate&&t<tc+.05){
    vec3 p=olho+rd*t,n=normal(p);float dc=corpo(p),df=ferro(p);bool eCorpo=dc<df;
    vec3 L1=normalize(-w*.55+v*.9-r*.7),L2=normalize(w*.5+v*.3+r*.9);
    float dif=max(dot(n,L1),0.),con=max(dot(n,L2),0.),bor=pow(1.-max(dot(n,-rd),0.),3.);
    float ao=clamp(.35+cena(p+n*.07)/.07*.65,0.,1.);
    vec3 base=eCorpo?vec3(.74,.75,.77):vec3(.2,.2,.215);
    if(eCorpo){float m=9.;for(int i=0;i<${N.musc};i++)if(MA[i].w>0.)m=min(m,cap(p,MA[i],MB[i]));base=mix(base,vec3(1.,.33,.2),smoothstep(.014,-.016,m)*(.5+.5*forca));}
    cor=base*(.2+.85*dif+.25*con)*ao+vec3(1.)*bor*(eCorpo?.42:.14)*ao;
  }else if(tc<9.){
    vec3 p=olho+rd*tc;float s=clamp(cena(p+vec3(0.,.03,0.))/.28,0.,1.);cor=mix(fundo*.45,fundo,smoothstep(0.,1.,s));}
  if(!bate)cor=mix(vec3(.34),cor,smoothstep(0.,1.3,perto)*.75+.25);
  gl_FragColor=vec4(pow(cor,vec3(.92)),1.);}`;

function Boneco(tela,exercicio){
  const gl=tela.getContext("webgl",{antialias:false,alpha:false});if(!gl)return null;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x;};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,"attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,"p");gl.vertexAttribPointer(gl.getAttribLocation(pr,"p"),2,gl.FLOAT,false,0,0);
  const U={},loc=n=>U[n]||(U[n]=gl.getUniformLocation(pr,n)),v3=(n,a)=>gl.uniform3f(loc(n),a[0],a[1],a[2]);
  const lista=(n1,n2,l,max)=>{const a=new Float32Array(max*4),b=new Float32Array(max*4);l.slice(0,max).forEach((c,i)=>{a.set([...c[0],c[2]],i*4);b.set([...c[1],c[3]],i*4);});gl.uniform4fv(loc(n1),a);gl.uniform4fv(loc(n2),b);};
  const e={ex:exercicio,giro:exercicio.camera[0],alto:exercicio.camera[1],pausa:false,fase:null,t:0,ms:0};
  function desenha(){
    const r=Math.min(devicePixelRatio||1,1.6),w=Math.round(tela.clientWidth*r),h=Math.round(tela.clientHeight*r);
    if(tela.width!==w||tela.height!==h){tela.width=w;tela.height=h;}gl.viewport(0,0,w,h);
    // 1 s de força, meio segundo segurando, 2,2 s de volta, um respiro
    const c=e.t%4.1,s=x=>x*x*(3-2*x),k=e.fase!=null?e.fase:c<1?s(c):c<1.5?1:c<3.7?1-s((c-1.5)/2.2):0;
    const M=monta(e.ex.pose(e.ex.volta?1-k:k)),A=e.ex.alvo,D=e.ex.dist;
    v3("alvo",A);v3("olho",V.s(A,[Math.sin(e.giro)*Math.cos(e.alto)*D,Math.sin(e.alto)*D,Math.cos(e.giro)*Math.cos(e.alto)*D]));
    gl.uniform2f(loc("tela"),w,h);v3("uU",M.u);v3("uF",M.f);v3("uQ",M.quadril);v3("uCab",M.cab);gl.uniform1f(loc("forca"),k);
    lista("A[0]","B[0]",M.cap.concat(Array(N.cap).fill(M.cap[0])),N.cap);lista("MA[0]","MB[0]",M.musc,N.musc);lista("GA[0]","GB[0]",M.gear.barras,N.barra);
    const xc=new Float32Array(N.caixa*4),xh=new Float32Array(N.caixa*4);(M.gear.caixas||[]).forEach((x,i)=>{xc.set([...x[0],x[2]||0],i*4);xh.set([...x[1],.02],i*4);});gl.uniform4fv(loc("XC[0]"),xc);gl.uniform4fv(loc("XH[0]"),xh);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  let ult=0,id;const loop=ts=>{id=requestAnimationFrame(loop);if(ts-ult<31||document.hidden)return;const dt=Math.min(.1,(ts-ult)/1000);ult=ts;if(!e.pausa)e.t+=dt;desenha();};id=requestAnimationFrame(loop);
  let px=null;tela.style.touchAction="pan-y";
  tela.addEventListener("pointerdown",ev=>{px=[ev.clientX,ev.clientY];tela.setPointerCapture(ev.pointerId);});
  tela.addEventListener("pointermove",ev=>{if(!px)return;e.giro-=(ev.clientX-px[0])*.011;e.alto=Math.max(-.05,Math.min(1.1,e.alto+(ev.clientY-px[1])*.006));px=[ev.clientX,ev.clientY];});
  ["pointerup","pointercancel"].forEach(n=>tela.addEventListener(n,()=>{px=null;}));
  return Object.assign(e,{desenha,troca(x){e.ex=x;e.giro=x.camera[0];e.alto=x.camera[1];e.t=0;},fim(){cancelAnimationFrame(id);const l=gl.getExtension("WEBGL_lose_context");if(l)l.loseContext();}});
}

// ── Exercícios ────────────────────────────────────────────────────
const halter=(c,eixo)=>{const e=V.n(eixo),q=k=>V.s(c,V.m(e,k));return[[q(-.09),q(.09),.014,.014],[q(-.115),q(-.075),.052,.052],[q(.075),q(.115),.052,.052]];};
const EXERCICIOS={
  pulldown:{nome:"Lat Pulldown na Polia",musculo:"Dorsais",camera:[2.55,.22],alvo:[0,1.04,.12],dist:4.3,
    pose:k=>{const y=mix(1.6,1.04,k),z=mix(.1,.17,k),x=.36;return{quadril:[0,.56,0],inclina:mix(-.06,-.24,k),ombro:mix(.045,-.015,k),cabeca:.75,
      maos:[[-x,y-.05,z],[x,y-.05,z]],cotovelo:[.25,-1,-.35],pes:[[-.15,.09,.46],[.15,.09,.46]],joelho:[.1,1,.5],
      musculos:(m,p)=>[-1,1].forEach(s=>p(m.T(s*.145,.36,-.06),m.T(s*.075,.13,-.085),.075)),
      aparelho:()=>({barras:[[[-.4,y,z],[.4,y,z],.015,.015],[[-.4,y,z],[-.52,y-.07,z],.015,.015],[[.4,y,z],[.52,y-.07,z],.015,.015],[[0,y,z],[0,2.02,.22],.006,.006],
        [[-.2,.71,.36],[.2,.71,.36],.05,.05],[[0,.71,.36],[0,.71,.62],.018,.018],[[0,2.05,.22],[0,2.05,.66],.03,.03]],
        caixas:[[[0,.41,-.02],[.17,.04,.19]],[[0,1.03,.66],[.045,1.03,.04]],[[0,.2,-.02],[.03,.19,.03]]]})};}},
  goblet:{nome:"Agachamento Goblet",musculo:"Quadríceps",camera:[.75,.12],alvo:[0,.88,0],dist:3.9,volta:true,
    pose:k=>{const q=[0,mix(.94,.47,k),mix(-.01,-.2,k)],a=mix(.05,.42,k),C=[0,q[1]+Math.cos(a)*.36-Math.sin(a)*.24,q[2]+Math.sin(a)*.36+Math.cos(a)*.24];return{quadril:q,inclina:a,cabeca:.7,
      maos:[V.s(C,[-.065,.02,-.03]),V.s(C,[.065,.02,-.03])],cotovelo:[.35,-1,.1],pes:[[-.18,.08,0],[.18,.08,0]],joelho:[.35,.1,1],
      musculos:(m,p)=>["E","D"].forEach(l=>{const a=m[l].quadril,b=m[l].joelho,o=[0,.035,.05];p(V.s(V.mix(a,b,.25),o),V.s(V.mix(a,b,.88),V.m(o,.6)),.06);}),
      aparelho:()=>({barras:halter(V.s(C,[0,.0,.02]),[0,1,0])})};}},
  supino:{nome:"Supino com Halteres",musculo:"Peitoral",camera:[1.05,.42],alvo:[0,.62,-.16],dist:3.8,
    pose:k=>{const y=mix(.72,1.13,k),x=mix(.4,.17,k),z=mix(-.36,-.46,k);return{quadril:[0,.58,0],inclina:-Math.PI/2,cabeca:0,
      maos:[[-x,y,z],[x,y,z]],cotovelo:[1,-.75,.45],pes:[[-.25,.09,.42],[.25,.09,.42]],joelho:[.2,1,.4],
      musculos:(m,p)=>[-1,1].forEach(s=>p(m.T(s*.05,.36,.085),m.T(s*.13,.42,.07),.066)),
      aparelho:m=>({barras:[...halter(m.E.mao,[1,0,0]),...halter(m.D.mao,[1,0,0]),[[0,.36,.05],[0,.03,.05],.025,.025],[[0,.36,-.62],[0,.03,-.62],.025,.025],[[-.2,.03,-.62],[.2,.03,-.62],.022,.022]],
        caixas:[[[0,.41,-.3],[.14,.045,.52]]]})};}}
};
