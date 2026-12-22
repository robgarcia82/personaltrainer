// Dados do app: exercícios, imagens, dieta, sessões e programas.
// Os ids e o baseId ligam o histórico salvo ao movimento: não renumere.

// ── EXERCÍCIOS ────────────────────────────────────────────────────
// Superiores 1 (Seg) — Peito + Tríceps
// Superiores 2 (Ter) — Costas + Bíceps
// Superiores 3 (Qui) — Ombros
// Inferiores  (Sáb) — Pernas + Core
// Bônus       (Progressão) — Pull-ups
const EX=[
// ── SUPERIORES 1 — PEITO + TRÍCEPS ──────────────────────────────
{id:1,n:"Supino com Halteres",m:"Peitoral maior",s:"Superiores 1",d:"Seg",f:"Peito",eq:"halter",imgPos:"center top",video:"assets/videos/supino-halteres.mp4",
st:["Deite no banco com um halter em cada mão, pés firmes no chão.","Braços estendidos acima do peito, halteres alinhados com os ombros.","Desça controlando por 2-3s até os cotovelos na altura do peito.","Empurre para cima de forma explosiva.","Mantenha as escápulas retraídas durante todo o movimento."],
t:"Imagine que está empurrando o corpo para dentro do banco. Isso ativa mais o peitoral.",
e:"Não arquear excessivamente as costas. Manter cotovelos em ~75°.",
b1:"3x10-12 | PSE 6-7",b2:"4x8-10 | PSE 7-8",b3:"4x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:2,n:"Supino Inclinado c/ Halteres",m:"Peitoral superior",s:"Superiores 1",d:"Seg",f:"Peito",eq:"halter",
st:["Ajuste o banco para 30-45 graus.","Deite com os halteres na altura dos ombros.","Empurre para cima seguindo linha inclinada.","Desça controlando até sentir o alongamento.","Escápulas retraídas no banco."],
t:"Prefira o banco a 30°. Quanto mais inclinado, mais o deltóide participa.",
e:"Não subir o banco acima de 45°.",
b1:"3x10-12 | PSE 6-7",b2:"3x8-10 | PSE 7-8",b3:"3x8-10 | PSE 8",dl:"2x10-12 | PSE 5-6",video:"assets/videos/supino-inclinado-halteres.mp4"},

{id:3,n:"Voador na Polia",m:"Peitoral — contração constante",s:"Superiores 1",d:"Seg",f:"Peito",eq:"mc1000",
st:["Polia na altura do peito ou levemente acima. Fique de lado para a MC-1000.","Segure o cabo com a mão mais afastada da máquina — cotovelo levemente flexionado e fixo.","Traga o cabo em arco na frente do peito até cruzar levemente a linha central.","Pause 1s na contração máxima — aperte o peitoral.","Retorne controlando em 2-3 segundos. Complete a série e troque o lado."],
t:"A polia mantém tensão no fim do movimento, onde o halter quase não pesa. Use carga leve e controle a volta.",
e:"Não deixar o cotovelo dobrar mais durante o movimento — ele fica fixo. Não usar impulso do tronco. Não subir o braço acima da altura do ombro.",
b1:"3x12-15 | PSE 6-7",b2:"3x10-12 | PSE 7-8",b3:"3x10-12 | PSE 8",dl:"2x12-15 | PSE 5-6"},

{id:4,n:"Dips nas Paralelas",m:"Peitoral inferior + Tríceps",s:"Superiores 1",d:"Seg",f:"Braços",eq:"mc1000",
st:["Segure as barras paralelas da MC-1000, braços estendidos, corpo suspenso.","Incline o tronco para frente (~30°) para ativar mais peitoral inferior.","Flexione os cotovelos descendo até 90°.","Empurre explosivamente até estender.","Controle todo o movimento — não deixe cair."],
t:"Inclinação para frente = mais peito. Tronco reto = mais tríceps. Neste treino, incline para frente. Para progredir: halter entre os pés.",
e:"Não descer abaixo de 90° (estresse excessivo no ombro). Não abrir os cotovelos.",
b1:"3x8-12 | PSE 6-7",b2:"3x8-10 | PSE 7-8",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:5,n:"Tríceps Pushdown na Polia",m:"Tríceps — 3 cabeças",s:"Superiores 1",d:"Seg",f:"Braços",eq:"mc1000",
st:["Polia no ponto mais alto da MC-1000.","Segure barra reta ou corda com pegada pronada.","Cotovelos colados ao corpo — não se movem.","Empurre para baixo estendendo completamente.","Retorne controlando até antebraços paralelos ao chão."],
t:"Com corda: gire as mãos para fora no ponto final para maximizar contração. Cotovelos fixos são a chave.",
e:"Cotovelos não saem da posição. Não inclinar o tronco para frente.",
b1:"3x12-15 | PSE 6-7",b2:"3x10-12 | PSE 7-8",b3:"3x8-10 | PSE 8",dl:"2x12-15 | PSE 5-6"},

{id:6,n:"Tríceps Francês c/ Halteres",m:"Tríceps — cabeça longa",s:"Superiores 1",d:"Seg",f:"Braços",eq:"halter",
st:["Deite no banco, halteres acima do peito com braços estendidos — palmas uma para a outra.","Cotovelos fixos apontando para o teto durante todo o movimento.","Dobre os cotovelos abaixando os halteres em direção às orelhas.","Desça até sentir alongamento profundo no tríceps.","Estenda completamente — sem travar os cotovelos."],
t:"Com o braço elevado, a cabeça longa do tríceps trabalha alongada. Use menos peso que no pushdown.",
e:"Não abrir os cotovelos para os lados — isso tira a tensão do tríceps. Não usar impulso do tronco.",
b1:"3x12-15 | PSE 6-7",b2:"3x10-12 | PSE 7-8",b3:"3x8-10 | PSE 8",dl:"2x12-15 | PSE 5-6"},

// ── SUPERIORES 2 — COSTAS + BÍCEPS ──────────────────────────────
{id:7,n:"Lat Pulldown na Polia",m:"Dorsais, redondo maior, bíceps",s:"Superiores 2",d:"Ter",f:"Costas",eq:"mc1000",
st:["Sente sob a polia alta da MC-1000. Use o pad de apoio de joelhos.","Segure a barra com pegada pronada, mais larga que os ombros.","Puxe a barra em direção ao peito — cotovelos para baixo e para trás.","Aperte as costas no ponto mais baixo por 1s.","Retorne controlando até estender completamente os braços."],
t:"Pense em puxar com os cotovelos, não com as mãos. Incline levemente o tronco para trás no puxão.",
e:"Não puxar atrás da cabeça — lesão de ombro. Não balançar o tronco.",
b1:"3x10-12 | PSE 6-7",b2:"4x8-10 | PSE 7-8",b3:"4x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:8,n:"Cable Row — Remada Polia Baixa",m:"Dorsais, romboides, trapézio",s:"Superiores 2",d:"Ter",f:"Costas",eq:"mc1000",
st:["Polia no ponto mais baixo. Sente com os pés no suporte da MC-1000.","Segure o puxador, braços completamente estendidos — sinta o alongamento.","Puxe em direção ao abdômen, cotovelos para trás.","Aperte as escápulas juntas por 1s.","Retorne controlando — permita leve inclinação do tronco à frente."],
t:"O cabo mantém tensão durante toda a puxada. Tronco reto, sem balançar.",
e:"Não inclinar excessivamente para trás. Não arredondar a lombar no retorno.",
b1:"3x10-12 | PSE 6-7",b2:"3-4x8-10 | PSE 7-8",b3:"4x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:9,n:"Remada c/ Halter (Unilateral)",m:"Dorsais, romboides, trapézio",s:"Superiores 2",d:"Ter",f:"Costas",eq:"halter",
st:["Apoie joelho e mão ipsilaterais no banco. Perna oposta firme no chão.","Segure o halter com braço completamente estendido — sinta o alongamento.","Puxe em direção ao quadril — cotovelo rente ao corpo.","Aperte as costas no topo por 1s.","Desça controlando até extensão total."],
t:"Pense em puxar com o cotovelo, não com a mão. Permite amplitude maior que a remada bilateral.",
e:"Não girar o tronco para subir o peso — isso usa o lombar, não as costas.",
b1:"3x10-12 | PSE 6-7",b2:"3-4x8-10 | PSE 7-8",b3:"4x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:10,n:"Straight Arm Pulldown",m:"Dorsais — isolamento sem bíceps",s:"Superiores 2",d:"Ter",f:"Costas",eq:"mc1000",
st:["Polia no ponto mais alto. Use a corda ou barra reta.","Fique em pé a ~60cm da máquina, inclinado levemente para frente — core contraído.","Segure o acessório com os braços quase totalmente estendidos — cotovelos levemente flexionados e fixos.","Puxe em arco para baixo até as mãos chegarem às coxas — sem dobrar os cotovelos.","Aperte as costas 1s no ponto mais baixo. Retorne controlando — braços voltam acima da cabeça."],
t:"Com o cotovelo fixo, o bíceps quase não participa e o foco fica nos dorsais. Aproveite o alongamento com os braços acima da cabeça.",
e:"Não dobrar os cotovelos durante o movimento — se estiver dobrando, o peso está alto demais. Não inclinar o tronco para dar impulso.",
b1:"3x12-15 | PSE 6-7",b2:"3x10-12 | PSE 7-8",b3:"3x10-12 | PSE 8",dl:"2x12-15 | PSE 5-6"},

{id:11,n:"Rosca Inclinada c/ Halter",m:"Bíceps braquial — cabeça longa",s:"Superiores 2",d:"Ter",f:"Braços",eq:"halter",
st:["Ajuste o banco a ~60°. Sente-se e deixe os braços caírem livremente ao lado do corpo — ombro em extensão completa.","Supine as palmas (viradas para cima). Essa é a posição inicial — sinta o alongamento na cabeça longa.","Flexione ambos os braços simultaneamente até os halteres chegarem aos ombros.","Aperte o bíceps por 1s no topo.","Desça lentamente até a extensão total — o alongamento profundo no fundo é onde está o ganho."],
t:"O segredo é o ombro atrás do tronco: isso alonga a cabeça longa do bíceps. Deixe o braço cair livre — não force o ombro para frente.",
e:"Não elevar os cotovelos durante a subida. Não encurtar a descida — a extensão total é obrigatória.",
b1:"3x12-15 | PSE 6-7",b2:"3x10-12 | PSE 7-8",b3:"3x8-10 | PSE 8",dl:"2x12-15 | PSE 5-6"},

{id:12,n:"Rosca Scott c/ Halter",m:"Bíceps braquial — cabeça curta",s:"Superiores 2",d:"Ter",f:"Braços",eq:"halter",
st:["Apoie o braço sobre a almofada inclinada do banco Scott — braço totalmente em contato do início ao fim.","Segure o halter com pegada supinada (palma para cima).","Flexione até o halter chegar próximo ao ombro.","Aperte o bíceps por 1s no topo.","Desça controlando até quase a extensão total — não trave o cotovelo no fundo."],
t:"O apoio trava o ombro à frente e tira o impulso. Complementa a Rosca Inclinada, que treina o bíceps mais alongado.",
e:"Não usar impulso — o apoio existe para eliminar isso. Não forçar até o bloqueio na descida (hiperextensão do cotovelo).",
b1:"3x12-15 | PSE 6-7",b2:"3x10-12 | PSE 7-8",b3:"3x8-10 | PSE 8",dl:"2x12-15 | PSE 5-6"},

// ── SUPERIORES 3 — OMBROS ────────────────────────────────────────
{id:13,n:"Desenvolvimento c/ Halteres",m:"Deltóide anterior e lateral",s:"Superiores 3",d:"Qui",f:"Ombro",eq:"halter",
st:["Sentado a 90° no banco, halteres na altura dos ombros.","Cotovelos levemente à frente — não completamente para os lados.","Empurre para cima até quase estender (sem travar).","Desça controlando até a altura das orelhas.","Core contraído durante todo o movimento."],
t:"Sentado elimina o impulso das pernas. Não trave os cotovelos no topo — mantém tensão constante.",
e:"Não inclinar para trás — sobrecarrega lombar. Não descer abaixo das orelhas.",
b1:"3x10-12 | PSE 6-7",b2:"3-4x8-10 | PSE 7-8",b3:"4x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:14,n:"Arnold Press",m:"Deltóide anterior e lateral",s:"Superiores 3",d:"Qui",f:"Ombro",eq:"halter",
st:["Sentado, halteres à frente do rosto — palmas voltadas para você.","Ao empurrar para cima, gire as palmas para frente progressivamente.","Estenda os braços completamente com palmas para fora.","Na descida, faça a rotação inversa voltando às palmas para você.","Movimento contínuo e fluido — não pare nas extremidades."],
t:"A rotação aumenta a amplitude do movimento. Use de 10 a 20% menos peso que no desenvolvimento.",
e:"Não apressar a rotação. Controle máximo na descida.",
b1:"3x10-12 | PSE 6-7",b2:"3x8-10 | PSE 7-8",b3:"3x8-10 | PSE 8",dl:"2x10-12 | PSE 5-6"},

{id:15,n:"Elevação Lateral na Polia",m:"Deltóide lateral — isolamento",s:"Superiores 3",d:"Qui",f:"Ombro",eq:"mc1000",
st:["Polia no ponto mais baixo. Fique de lado para a MC-1000.","Segure o cabo com a mão mais afastada da máquina — passe o cabo na frente do corpo se necessário.","Levante o braço em arco lateral até a altura dos ombros — cotovelo levemente flexionado e fixo.","Pause 1s no topo.","Desça controlando devagar — sinta a tensão constante em todo o arco. Complete todas as reps antes de trocar o lado."],
t:"O cabo mantém tensão na parte baixa, onde o halter quase não pesa. Suba até a altura do ombro, sem balançar.",
e:"Não usar impulso. Não subir acima dos ombros — após isso o trapézio assume o movimento.",
b1:"3x12-15 | PSE 6-7",b2:"4x10-12 | PSE 7-8",b3:"4x10-12 | PSE 8",dl:"2x12-15 | PSE 5-6"},

{id:16,n:"Face Pull na Polia",m:"Deltóide posterior, manguito rotador",s:"Superiores 3",d:"Qui",f:"Ombro",eq:"mc1000",
st:["Polia na altura do rosto ou levemente acima.","Segure a corda com pegada neutra (polegar para cima).","Puxe em direção ao rosto abrindo os cotovelos para os lados.","No ponto final, gire as mãos para fora — 'pose de bíceps duplo'.","Retorne controlando — não deixe a carga puxar bruscamente."],
t:"Ajuda a equilibrar o volume de empurrar do treino. Qualidade antes de carga.",
e:"Não usar peso pesado — o objetivo é ativação muscular, não força. A corda vai para o ROSTO, não para o peito.",
b1:"3x15-20 | PSE 6-7",b2:"3x12-15 | PSE 7-8",b3:"3x12-15 | PSE 8",dl:"2x15-20 | PSE 5-6"},

{id:17,n:"Elevação Frontal na Polia",m:"Deltóide anterior — tensão constante",s:"Superiores 3",d:"Qui",f:"Ombro",eq:"mc1000",
st:["Polia no ponto mais baixo. Fique de frente para a MC-1000.","Segure o cabo com uma mão — palma voltada para baixo. Pé contrário ligeiramente à frente para equilíbrio.","Levante o braço à frente em arco até a altura dos ombros — cotovelo levemente flexionado e fixo.","Pause 1s no topo com tensão no cabo.","Desça controlando em 2-3 segundos. Complete a série e troque o lado."],
t:"A polia mantém tensão desde o início do arco, onde o halter quase não pesa. Use menos peso que no halter.",
e:"Não usar impulso do tronco. Não subir o braço acima dos ombros. Manter o cotovelo fixo durante todo o movimento.",
b1:"3x12-15 | PSE 6-7",b2:"3x10-12 | PSE 7-8",b3:"3x10-12 | PSE 8",dl:"2x12-15 | PSE 5-6"},

{id:18,n:"Crucifixo Invertido na Polia",m:"Deltóide posterior — tensão constante",s:"Superiores 3",d:"Qui",f:"Ombro",eq:"mc1000",
st:["Polia na altura mais alta. Fique de lado ou de frente para a MC-1000.","Segure o cabo com a mão contrária ao lado da polia (cabo cruzado na frente do corpo).","Incline levemente o tronco à frente — core firme, joelhos levemente flexionados.","Puxe o cabo em arco para o lado e para trás até o braço ficar paralelo ao chão — cotovelo levemente flexionado e fixo.","Pause 1s no topo. Desça controlando em 2-3 segundos. Complete a série e troque o lado."],
t:"A polia alta mantém tensão no deltóide posterior durante todo o arco. Use carga leve e controle a volta.",
e:"Não puxar com o bíceps — o cotovelo deve estar fixo. Não levantar o tronco. Não usar impulso.",
b1:"3x12-15 | PSE 6-7",b2:"3x10-12 | PSE 7-8",b3:"3x10-12 | PSE 8",dl:"2x12-15 | PSE 5-6"},

// ── INFERIORES — PERNAS + CORE ───────────────────────────────────
{id:19,n:"Agachamento Búlgaro",m:"Quadríceps, glúteos, estabilizadores",s:"Inferiores",d:"Sáb",f:"Pernas",eq:"halter",
st:["De costas para o banco, apoie o peito do pé traseiro na borda — não o tornozelo.","Halter em cada mão ao lado do corpo.","Agache na perna da frente até a coxa ficar paralela ao chão.","Joelho da frente alinhado com o pé — não ultrapassa os artelhos.","Empurre com o calcanhar da perna da frente para subir."],
t:"Ajuste a distância do banco: perto = mais quad, longe = mais glúteo. Complete um lado antes de trocar.",
e:"Não empurrar com a perna de trás. Não deixar o joelho da frente colapsar para dentro.",
b1:"3x10/perna | PSE 6-7",b2:"3-4x8/perna | PSE 7-8",b3:"4x6/perna | PSE 8-9",dl:"2x10/perna | PSE 5-6"},

{id:20,n:"Terra Sumo c/ Halteres",m:"Isquiotibiais, glúteos, quadríceps, core",s:"Inferiores",d:"Sáb",f:"Pernas",eq:"halter",
st:["Pés mais largos que os ombros, pontas dos pés a 45°.","Halteres entre as pernas, segure por fora das coxas.","Agache empurrando os joelhos para fora — peito erguido, lombar neutra.","Empurre o chão para subir, estendendo quadril e joelhos ao mesmo tempo.","Aperte os glúteos no topo."],
t:"Pense em 'empurrar o chão', não em 'puxar o peso'. O sumo permite maior ativação de glúteos que o terra convencional.",
e:"Não arredondar a lombar. Não deixar os joelhos cederem para dentro.",
b1:"3x10-12 | PSE 6-7",b2:"3-4x8-10 | PSE 7-8",b3:"4x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:21,n:"Stiff com Halteres",m:"Isquiotibiais, glúteos",s:"Inferiores",d:"Sáb",f:"Pernas",eq:"halter",
st:["Em pé, halteres à frente das coxas — palmas para o corpo.","Joelhos levemente flexionados e FIXOS durante todo o movimento.","Empurre o quadril para trás enquanto o tronco inclina para frente.","Desça próximo às pernas até sentir forte alongamento nos isquiotibiais.","Contraia glúteos e isquiotibiais para retornar — não use as costas."],
t:"O movimento é no QUADRIL, não nas costas. Quanto mais você empurrar o quadril para trás, maior o alongamento dos isquiotibiais.",
e:"Não arredondar as costas — se acontecer, você foi longe demais. Não dobrar mais os joelhos durante a descida.",
b1:"3x10-12 | PSE 6-7",b2:"3x8-10 | PSE 7-8",b3:"3x8-10 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:22,n:"Glute Bridge c/ Sandbag",m:"Glúteos, isquiotibiais",s:"Inferiores",d:"Sáb",f:"Pernas",eq:"sandbag",
st:["Deite no chão, joelhos flexionados, pés apoiados na largura dos ombros.","Posicione o sandbag de 20kg sobre o quadril — use toalha para conforto.","Empurre o quadril para cima contraindo os glúteos ativamente.","Aperte os glúteos por 2s no topo — não hiperestenda a lombar.","Desça controlando até quase tocar o chão."],
t:"Pés mais perto do glúteo = mais ativação do glúteo. Pés mais longe = mais isquiotibiais. Experimente as duas posições.",
e:"Não hiperestender a lombar no topo — isso é lombar, não glúteo. Não deixar os joelhos cederem para dentro.",
b1:"3x12-15 | PSE 6-7",b2:"3x10-12 | PSE 7-8",b3:"3x10-12 | PSE 8",dl:"2x12-15 | PSE 5-6"},

{id:23,n:"Panturrilha em Pé c/ Halter",m:"Gastrocnêmio",s:"Inferiores",d:"Sáb",f:"Pernas",eq:"halter",
st:["Fique sobre um degrau com as pontas dos pés na borda — calcanhares no ar.","Segure um halter na mão ipsilateral (mesmo lado da perna de trabalho).","Desça o calcanhar o máximo possível — sinta o alongamento.","Empurre na ponta do pé até a contração máxima.","Aperte 1s no topo. Desça em 3 segundos."],
t:"Amplitude completa vale mais que peso. Mantenha o joelho estendido: com ele flexionado, o trabalho passa do gastrocnêmio para o sóleo.",
e:"Não usar impulso. Não dobrar o joelho durante o movimento.",
b1:"4x15-20 | PSE 6-7",b2:"4x12-15 | PSE 7-8",b3:"4x12-15 | PSE 8",dl:"2x15-20 | PSE 5-6"},

{id:24,n:"Hanging Leg Raise",m:"Core — reto abdominal inferior",s:"Inferiores",d:"Sáb",f:"Core",eq:"mc1000",
st:["Pendure na barra fixa da MC-1000 com braços estendidos — pegada pronada.","Contraia o core antes de iniciar — não balance.","Levante as pernas estendidas até 90° (ou joelhos ao peito se iniciante).","Contraia o abdômen por 1s no topo.","Desça controlando — não deixe as pernas cair."],
t:"Versão iniciante: Knee Raise (joelhos ao peito). Versão avançada: L-sit (segura 90° por tempo).",
e:"Não balançar o corpo para ganhar impulso. Não usar as pernas — o movimento vem do core.",
b1:"3x8-12 | PSE 6-7",b2:"3x10-15 | PSE 7-8",b3:"3x12-15 | PSE 8",dl:"2x8-12 | PSE 5-6"},

// ── BÔNUS — PROGRESSÃO ───────────────────────────────────────────
{id:25,n:"Pull-Up (Pegada Pronada)",m:"Dorsais, redondo maior, bíceps",s:"Bônus",d:"Progressão",f:"Costas",eq:"mc1000",
st:["Barra fixa da MC-1000, pegada pronada mais larga que os ombros.","Puxe até o queixo passar a barra — cotovelos para baixo e para trás.","Aperte as costas no topo por 1s.","Desça controlando completamente — braços estendidos.","Iniciante: faça somente a descida em 5s (negativas)."],
t:"O rei dos exercícios de costas. Substitui o Lat Pulldown quando conseguir 3×8 limpos. Progressão: negativas → assistido → completo → com peso.",
e:"Não usar impulso (kipping). Amplitude completa — braços totalmente estendidos na descida.",
b1:"3× máx (ou negativas 5s)",b2:"3× máx",b3:"3× máx (+peso)",dl:"2× máx (leve)"},

{id:26,n:"Chin-Up (Pegada Supinada)",m:"Dorsais, bíceps — foco em bíceps",s:"Bônus",d:"Progressão",f:"Costas",eq:"mc1000",
st:["Barra fixa, pegada supinada na largura dos ombros — palmas para você.","Puxe até o queixo passar a barra.","Aperte costas e bíceps no topo por 1s.","Desça controlando até extensão total.","Geralmente mais fácil que pull-up pelo maior envolvimento do bíceps."],
t:"Ótima transição para o pull-up. Alterne: Superiores 2 (semana par) = pull-up, Superiores 2 (semana ímpar) = chin-up.",
e:"Não usar impulso. Amplitude completa na descida.",
b1:"3× máx",b2:"3× máx",b3:"3× máx (+peso)",dl:"2× máx (leve)"}
];

const BASE="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";
const EX_IMGS={
  1:BASE+"Dumbbell_Bench_Press/0.jpg",
  2:BASE+"Incline_Dumbbell_Press/0.jpg",
  3:BASE+"Cable_Crossover/0.jpg",
  4:BASE+"Dips_-_Chest_Version/0.jpg",
  5:BASE+"Triceps_Pushdown/0.jpg",
  6:BASE+"Lying_Dumbbell_Tricep_Extension/0.jpg",
  7:BASE+"Wide-Grip_Lat_Pulldown/0.jpg",
  8:BASE+"Seated_Cable_Rows/0.jpg",
  9:BASE+"One-Arm_Dumbbell_Row/0.jpg",
  10:BASE+"Straight-Arm_Pulldown/0.jpg",
  11:BASE+"Incline_Dumbbell_Curl/0.jpg",
  12:BASE+"One_Arm_Dumbbell_Preacher_Curl/0.jpg",
  13:BASE+"Dumbbell_Shoulder_Press/0.jpg",
  14:BASE+"Arnold_Dumbbell_Press/0.jpg",
  15:BASE+"Cable_Seated_Lateral_Raise/0.jpg",
  16:BASE+"Face_Pull/0.jpg",
  17:BASE+"Front_Cable_Raise/0.jpg",
  18:BASE+"Cable_Rear_Delt_Fly/0.jpg",
  19:BASE+"Split_Squat_with_Dumbbells/0.jpg",
  20:BASE+"Sumo_Deadlift/0.jpg",
  21:BASE+"Stiff-Legged_Dumbbell_Deadlift/0.jpg",
  22:BASE+"Barbell_Glute_Bridge/0.jpg",
  23:BASE+"Standing_Dumbbell_Calf_Raise/0.jpg",
  24:BASE+"Hanging_Leg_Raise/0.jpg",
  25:BASE+"Pullups/0.jpg",
  26:BASE+"Chin-Up/0.jpg"
};

// ════════════════════════════════════════════════════════════════
//  PROGRAMA FULL BODY — 3 treinos (A/B/C), 8 exercícios cada.
//  Reaproveita os melhores movimentos já validados (via clone) e
//  adiciona 4 movimentos novos (Goblet, Hip Thrust, Passada, Crunch).
//  Cada exercício pertence a UMA sessão (campo s), então os full body
//  usam objetos próprios (ids 27-50) — os treinos existentes não mudam.
// ════════════════════════════════════════════════════════════════
// Clona um exercício existente por id, sobrescrevendo id/sessão/dia.
// baseId aponta para o movimento de origem: o tracking (carga/PSE/reps/histórico)
// pertence ao MOVIMENTO, então Split e Full Body compartilham o mesmo histórico.
const _fbClone=(srcId,ov)=>Object.assign({},EX.find(x=>x.id===srcId),{baseId:srcId},ov);
const _FB="Full Body",_D="Full Body";
// Movimentos NOVOS (não existiam no app)
const _fbGoblet={id:27,n:"Agachamento Goblet",m:"Quadríceps, glúteos, core",s:"Full Body A",d:_D,f:"Pernas",eq:"halter",
st:["Segure um halter na vertical contra o peito, as duas mãos apoiando a cabeça de cima do halter.","Pés na largura dos ombros, pontas levemente para fora. Cotovelos apontando para baixo, entre os joelhos.","Desça o quadril entre os calcanhares até as coxas passarem da paralela — tronco ereto e peito alto.","Os cotovelos deslizam por dentro dos joelhos, ajudando a manter o joelho alinhado com o pé.","Empurre o chão pelos calcanhares para subir, sem deixar o tronco cair para frente."],
t:"O halter à frente funciona como contrapeso e obriga o tronco a ficar ereto — facilita descer mais fundo. Priorize a amplitude completa.",
e:"Não deixar os calcanhares saírem do chão. Não arredondar a lombar no fundo. Não deixar os joelhos colapsarem para dentro.",
b1:"3x10-12 | PSE 6-7",b2:"3-4x8-10 | PSE 7-8",b3:"4x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"};
const _fbHipThrust={id:36,n:"Hip Thrust c/ Sandbag",m:"Glúteos, isquiotibiais",s:"Full Body B",d:_D,f:"Pernas",eq:"sandbag",
st:["Sente no chão com as costas apoiadas na borda do banco, na linha das escápulas.","Posicione o sandbag de 20kg sobre a dobra do quadril — use uma toalha para conforto.","Pés firmes no chão na largura dos ombros; joelhos a ~90° quando o quadril estiver no topo.","Empurre o chão pelos calcanhares e eleve o quadril até o tronco ficar paralelo ao chão.","Aperte os glúteos com força por 1-2s no topo — costelas para baixo, sem hiperestender a lombar. Desça controlando."],
t:"A tensão é máxima no topo, com o glúteo contraído. Segure 1 segundo em cima e desça sem balançar.",
e:"Não hiperestender a lombar no topo (o movimento é do quadril, não da coluna). Não apoiar o pescoço — o apoio é nas escápulas. Não deixar os joelhos abrirem ou fecharem.",
b1:"3x10-12 | PSE 6-7",b2:"3-4x8-10 | PSE 7-8",b3:"4x8-10 | PSE 8-9",dl:"2x10-12 | PSE 5-6"};
const _fbLunge={id:44,n:"Passada c/ Halteres",m:"Quadríceps, glúteos, estabilizadores",s:"Full Body C",d:_D,f:"Pernas",eq:"halter",
st:["Em pé, um halter em cada mão ao lado do corpo, tronco ereto e core firme.","Dê um passo amplo para TRÁS com uma perna, apoiando a ponta do pé no chão.","Desça o joelho de trás em direção ao chão até a coxa da frente ficar paralela — joelho da frente sobre o meio do pé.","Empurre com o calcanhar da perna da FRENTE para voltar à posição inicial.","Complete todas as repetições de uma perna (ou alterne) mantendo o tronco estável."],
t:"O afundo para trás (reverse lunge) carrega menos o joelho da frente que a passada para frente e é mais estável — ideal para focar quadríceps e glúteo com segurança. O passo para trás transfere a carga para a perna da frente sem estresse de desaceleração.",
e:"Não deixar o joelho da frente ultrapassar muito a ponta do pé nem colapsar para dentro. Não inclinar o tronco à frente. Não bater o joelho de trás no chão.",
b1:"3x10/perna | PSE 6-7",b2:"3x8/perna | PSE 7-8",b3:"3-4x8/perna | PSE 8-9",dl:"2x10/perna | PSE 5-6"};
const _fbCrunch={id:42,n:"Crunch na Polia",m:"Reto abdominal — sobrecarga progressiva",s:"Full Body B",d:_D,f:"Core",eq:"mc1000",
st:["Prenda a corda na polia alta da MC-1000. Ajoelhe-se de frente para a máquina, a ~60cm dela.","Segure a corda ao lado da cabeça, mãos próximas às têmporas — cotovelos apontando para baixo.","Mantendo o quadril fixo, flexione a coluna 'enrolando' o tronco — leve os cotovelos em direção às coxas.","A contração vem do abdômen encurtando (aproximar costelas da bacia), não do quadril dobrando.","Aperte 1s na contração máxima e retorne controlando até sentir o abdômen alongar."],
t:"O cable crunch é um dos poucos exercícios de abdômen que permite sobrecarga progressiva real — você adiciona peso como em qualquer músculo. O reto abdominal responde a carga e alongamento; treine-o com 8-15 reps, não só com peso corporal.",
e:"Não usar o quadril para puxar o peso (não é uma reverência). Não manter a lombar rígida — o movimento é enrolar a coluna. Não deixar a carga puxar o tronco de volta bruscamente.",
b1:"3x15-20 | PSE 6-7",b2:"3x12-15 | PSE 7-8",b3:"3x12-15 | PSE 8",dl:"2x15-20 | PSE 5-6"};
// Montagem das 3 sessões (ordem = ordem de exibição dentro da sessão)
const FULLBODY_EX=[
  // Full Body A — ênfase empurrar / quadríceps
  _fbGoblet,                                           // 27 Pernas (novo)
  _fbClone(21,{id:28,s:"Full Body A",d:_D}),           // Stiff
  _fbClone(1, {id:29,s:"Full Body A",d:_D}),           // Supino Halteres
  _fbClone(7, {id:30,s:"Full Body A",d:_D}),           // Lat Pulldown
  _fbClone(13,{id:31,s:"Full Body A",d:_D}),           // Desenvolvimento
  _fbClone(15,{id:32,s:"Full Body A",d:_D}),           // Elevação Lateral
  _fbClone(5, {id:33,s:"Full Body A",d:_D}),           // Tríceps Pushdown
  _fbClone(24,{id:34,s:"Full Body A",d:_D}),           // Hanging Leg Raise
  // Full Body B — ênfase puxar / posterior
  _fbClone(19,{id:35,s:"Full Body B",d:_D}),           // Búlgaro
  _fbHipThrust,                                         // 36 Glúteo (novo)
  _fbClone(2, {id:37,s:"Full Body B",d:_D}),           // Supino Inclinado
  _fbClone(8, {id:38,s:"Full Body B",d:_D}),           // Cable Row
  _fbClone(16,{id:39,s:"Full Body B",d:_D}),           // Face Pull
  _fbClone(11,{id:40,s:"Full Body B",d:_D}),           // Rosca Inclinada
  _fbClone(23,{id:41,s:"Full Body B",d:_D}),           // Panturrilha
  _fbCrunch,                                            // 42 Core (novo)
  // Full Body C — mix / força-hipertrofia
  _fbClone(20,{id:43,s:"Full Body C",d:_D}),           // Terra Sumo
  _fbLunge,                                             // 44 Pernas (novo)
  _fbClone(4, {id:45,s:"Full Body C",d:_D}),           // Dips
  _fbClone(26,{id:46,s:"Full Body C",d:_D}),           // Chin-Up
  _fbClone(14,{id:47,s:"Full Body C",d:_D}),           // Arnold Press
  _fbClone(18,{id:48,s:"Full Body C",d:_D}),           // Crucifixo Invertido
  _fbClone(12,{id:49,s:"Full Body C",d:_D}),           // Rosca Scott
  _fbClone(10,{id:50,s:"Full Body C",d:_D})            // Straight Arm Pulldown
];
EX.push(...FULLBODY_EX);
// ── Tracking pertence ao MOVIMENTO, não ao programa ──────────────
// carga/PSE/reps/histórico são gravados e lidos sob o baseId (id do movimento
// de origem). Exercícios do Split e seus clones Full Body compartilham o mesmo
// histórico. Os 4 movimentos novos do Full Body (sem baseId) usam o próprio id.
function trackId(ex){return ex&&ex.baseId!=null?ex.baseId:(ex?ex.id:null);}
// Mapa cloneId -> baseId de TODOS os programas derivados (Full Body, Grupos).
// Usado para migrar séries antigas gravadas sob o id de um clone.
const CLONE_TO_BASE={};
function registerClones(list){list.forEach(x=>{if(x.baseId!=null)CLONE_TO_BASE[x.id]=x.baseId;});}
registerClones(FULLBODY_EX);
// Reescreve entradas do log gravadas sob o id de um clone para o id do movimento
// base. Idempotente: só toca entradas cujo exerciseId é de um clone.
function normalizeCloneIds(log){
  if(!Array.isArray(log))return{log:log,changed:false};
  let changed=false;
  const out=log.map(e=>{
    if(e&&CLONE_TO_BASE[e.exerciseId]!=null){
      changed=true;return Object.assign({},e,{exerciseId:CLONE_TO_BASE[e.exerciseId]});
    }
    return e;
  });
  return{log:out,changed:changed};
}
// Imagens dos full body (clones reaproveitam a imagem de origem; novos usam pastas verificadas)
Object.assign(EX_IMGS,{
  27:BASE+"Goblet_Squat/0.jpg",28:EX_IMGS[21],29:EX_IMGS[1],30:EX_IMGS[7],31:EX_IMGS[13],32:EX_IMGS[15],33:EX_IMGS[5],34:EX_IMGS[24],
  35:EX_IMGS[19],36:BASE+"Barbell_Hip_Thrust/0.jpg",37:EX_IMGS[2],38:EX_IMGS[8],39:EX_IMGS[16],40:EX_IMGS[11],41:EX_IMGS[23],42:BASE+"Cable_Crunch/0.jpg",
  43:EX_IMGS[20],44:BASE+"Dumbbell_Rear_Lunge/0.jpg",45:EX_IMGS[4],46:EX_IMGS[26],47:EX_IMGS[14],48:EX_IMGS[18],49:EX_IMGS[12],50:EX_IMGS[10]
});

// ════════════════════════════════════════════════════════════════
//  PROGRAMA GRUPOS MUSCULARES — 5 treinos focados (ids 51-75).
//  Cada sessão tem 5 exercícios (~30-40 min) cobrindo todas as
//  porções do grupo: posição alongada, posição encurtada e ângulos
//  complementares. Seleção pensada para hipertrofia em treinado
//  intermediário de 44 anos — prioriza tensão constante (cabo),
//  amplitude completa e movimentos de baixo custo articular.
// ════════════════════════════════════════════════════════════════
// Clona resolvendo o baseId de forma transitiva: o tracking sempre aponta para
// o movimento RAIZ, então um exercício feito aqui puxa e alimenta o mesmo
// histórico de carga/PSE/reps do Split e do Full Body.
const _gmClone=(srcId,ov)=>{
  const src=EX.find(x=>x.id===srcId)||{};
  return Object.assign({},src,{baseId:(src.baseId!=null?src.baseId:src.id)},ov);
};
const _GD="Grupo";
// ── Movimentos NOVOS (preenchem lacunas do catálogo) ────────────
const _gmPullover={id:51,n:"Pullover com Halter",m:"Peitoral (fibras costais) + dorsais",s:"Foco Peito",d:_GD,f:"Peito",eq:"halter",
st:["Deite no banco reto, pés firmes no chão. Segure um halter com as duas mãos, as palmas apoiando a face interna do disco de cima.","Comece com o halter acima do peito, cotovelos levemente flexionados e FIXOS nesse ângulo.","Leve o halter para trás da cabeça em arco, descendo até sentir o alongamento profundo no peitoral e nas costelas.","Pare no ponto de maior alongamento confortável — sem forçar o ombro além disso.","Retorne pelo mesmo arco puxando com o peitoral, até o halter voltar sobre o peito."],
t:"O pullover carrega o peitoral na posição mais alongada — um vetor que nem o supino nem o voador cobrem. Amplitude confortável e controle valem mais que carga aqui.",
e:"Não dobrar mais os cotovelos durante o movimento. Não arquear a lombar para ganhar amplitude. Não descer além do que o ombro tolera sem desconforto.",
b1:"3x12-15 | PSE 6-7",b2:"3x10-12 | PSE 7-8",b3:"3x10-12 | PSE 8",dl:"2x12-15 | PSE 5-6"};
const _gmOverheadTri={id:52,n:"Tríceps Overhead na Polia",m:"Tríceps — cabeça longa (alongada)",s:"Foco Braços",d:_GD,f:"Braços",eq:"mc1000",
st:["Prenda a corda na polia alta da MC-1000. Fique de costas para a máquina e segure as duas pontas da corda.","Dê um passo à frente em afundo leve, tronco levemente inclinado. Suba os cotovelos ao lado da cabeça, apontando para frente.","Deixe as mãos descerem atrás da cabeça até sentir o alongamento profundo no tríceps — cotovelos fixos no lugar.","Estenda os braços à frente e para cima, afastando as pontas da corda no fim do movimento.","Retorne controlando em 2-3 segundos até o alongamento máximo."],
t:"Com o braço acima da cabeça a cabeça longa do tríceps — a maior das três — fica alongada, e é nessa posição que ela recebe o melhor estímulo. O cabo mantém tensão inclusive no fundo, onde o halter alivia. Comece leve: a posição alongada é exigente.",
e:"Não deixar os cotovelos abrirem para os lados nem caírem. Não empurrar com o tronco. Não encurtar o fundo — o alongamento é o ponto do exercício.",
b1:"4x12-15 | PSE 6-7",b2:"4x10-12 | PSE 7-8",b3:"4x10-12 | PSE 8",dl:"2x12-15 | PSE 5-6"};
const _gmHammer={id:53,n:"Rosca Martelo c/ Halteres",m:"Braquial e braquiorradial + bíceps",s:"Foco Braços",d:_GD,f:"Braços",eq:"halter",
st:["Em pé, um halter em cada mão, braços estendidos ao lado do corpo — pegada NEUTRA (palmas viradas uma para a outra).","Cotovelos colados ao tronco e fixos. Core firme, ombros para trás.","Flexione até o halter chegar próximo ao ombro, mantendo a pegada neutra o tempo todo.","Aperte por 1s no topo.","Desça controlando em 2-3 segundos até a extensão total. Pode alternar os braços ou fazer simultâneo."],
t:"A pegada neutra transfere carga para o braquial — músculo que fica EMBAIXO do bíceps e o empurra para cima, aumentando a espessura do braço. Também recruta o braquiorradial. É o complemento que faltava às roscas supinadas.",
e:"Não girar o punho durante o movimento — a pegada é neutra do início ao fim. Não balançar o tronco. Não deixar os cotovelos irem à frente.",
b1:"3x10-12 | PSE 6-7",b2:"3x10-12 | PSE 7-8",b3:"3x8-10 | PSE 8",dl:"2x12-15 | PSE 5-6"};
const _gmLatRaiseDb={id:54,n:"Elevação Lateral c/ Halteres",m:"Deltoide lateral — pico de carga no topo",s:"Foco Ombros",d:_GD,f:"Ombro",eq:"halter",
st:["Em pé, um halter em cada mão ao lado do corpo, cotovelos levemente flexionados e fixos.","Incline o tronco 5-10° à frente — isso alinha melhor a resistência com a fibra do deltoide lateral.","Eleve os braços pelos lados até a altura dos ombros, guiando pelo cotovelo (não pela mão).","Pause 1s no topo — mindinho levemente mais alto que o polegar.","Desça controlando em 2-3 segundos, resistindo à descida."],
t:"O halter exige mais exatamente no topo, enquanto a polia carrega mais o início do arco. Treinar as duas versões cobre o arco inteiro do deltoide lateral — o músculo que dá largura ao ombro e que responde bem a volume alto com carga moderada.",
e:"Não usar impulso das pernas ou do tronco. Não subir acima da linha dos ombros (aí o trapézio assume). Não deixar o peso cair na descida.",
b1:"3x12-15 | PSE 6-7",b2:"3x12-15 | PSE 7-8",b3:"3x10-12 | PSE 8",dl:"2x15-20 | PSE 5-6"};
// ── Montagem das 5 sessões (ordem = ordem de execução) ──────────
const GRUPOS_EX=[
  // FOCO PEITO — inclinado (clavicular) → reto (esternal) → dips (inferior) → isolamento → alongado
  _gmClone(2, {id:55,s:"Foco Peito",d:_GD}),            // Supino Inclinado
  _gmClone(1, {id:56,s:"Foco Peito",d:_GD}),            // Supino Halteres
  _gmClone(4, {id:57,s:"Foco Peito",d:_GD}),            // Dips
  _gmClone(3, {id:58,s:"Foco Peito",d:_GD}),            // Voador na Polia
  _gmPullover,                                          // 51 alongamento (novo)
  // FOCO COSTAS — vertical → horizontal (cabo) → horizontal (halter) → isolamento → alto
  _gmClone(25,{id:59,s:"Foco Costas",d:_GD}),           // Barra Fixa
  _gmClone(8, {id:60,s:"Foco Costas",d:_GD}),           // Cable Row
  _gmClone(9, {id:61,s:"Foco Costas",d:_GD}),           // Remada Unilateral
  _gmClone(10,{id:62,s:"Foco Costas",d:_GD}),           // Straight Arm Pulldown
  _gmClone(16,{id:63,s:"Foco Costas",d:_GD}),           // Face Pull
  // FOCO OMBROS — press → lateral (cabo) → posterior → lateral (halter) → posterior/manguito
  _gmClone(13,{id:64,s:"Foco Ombros",d:_GD}),           // Desenvolvimento
  _gmClone(15,{id:65,s:"Foco Ombros",d:_GD}),           // Elevação Lateral Polia
  _gmClone(18,{id:66,s:"Foco Ombros",d:_GD}),           // Crucifixo Invertido
  _gmLatRaiseDb,                                        // 54 lateral halter (novo)
  _gmClone(16,{id:67,s:"Foco Ombros",d:_GD}),           // Face Pull
  // FOCO BRAÇOS — alterna tríceps/bíceps; cobre as 3 cabeças do tríceps e as 2 do bíceps + braquial
  _gmOverheadTri,                                       // 52 tríceps cabeça longa (novo)
  _gmClone(11,{id:68,s:"Foco Braços",d:_GD}),           // Rosca Inclinada (bíceps cabeça longa)
  _gmClone(5, {id:69,s:"Foco Braços",d:_GD,             // Tríceps Pushdown (lateral/medial)
    b1:"4x12-15 | PSE 6-7",b2:"4x10-12 | PSE 7-8",b3:"4x8-10 | PSE 8",dl:"2x12-15 | PSE 5-6"}),
  _gmClone(12,{id:70,s:"Foco Braços",d:_GD}),           // Rosca Scott (bíceps cabeça curta)
  _gmHammer,                                            // 53 braquial (novo)
  // FOCO PERNAS — unilateral quad → dobradiça (posterior) → quad bilateral → glúteo → panturrilha
  _gmClone(19,{id:71,s:"Foco Pernas",d:_GD}),           // Búlgaro
  _gmClone(21,{id:72,s:"Foco Pernas",d:_GD}),           // Stiff
  _gmClone(27,{id:73,s:"Foco Pernas",d:_GD}),           // Goblet
  _gmClone(36,{id:74,s:"Foco Pernas",d:_GD}),           // Hip Thrust
  _gmClone(23,{id:75,s:"Foco Pernas",d:_GD})            // Panturrilha
];
EX.push(...GRUPOS_EX);
registerClones(GRUPOS_EX);
// Imagens: clones reaproveitam a imagem de origem; novos usam pastas verificadas
Object.assign(EX_IMGS,{
  51:BASE+"Bent-Arm_Dumbbell_Pullover/0.jpg",52:BASE+"Cable_Rope_Overhead_Triceps_Extension/0.jpg",
  53:BASE+"Hammer_Curls/0.jpg",54:BASE+"Side_Lateral_Raise/0.jpg",
  55:EX_IMGS[2],56:EX_IMGS[1],57:EX_IMGS[4],58:EX_IMGS[3],
  59:EX_IMGS[25],60:EX_IMGS[8],61:EX_IMGS[9],62:EX_IMGS[10],63:EX_IMGS[16],
  64:EX_IMGS[13],65:EX_IMGS[15],66:EX_IMGS[18],67:EX_IMGS[16],
  68:EX_IMGS[11],69:EX_IMGS[5],70:EX_IMGS[12],
  71:EX_IMGS[19],72:EX_IMGS[21],73:EX_IMGS[27],74:EX_IMGS[36],75:EX_IMGS[23]
});

const SC={
  "Superiores 1":{t:"#C6FF00",bg:"#1a2200"},
  "Superiores 2":{t:"#00E5FF",bg:"#001f24"},
  "Superiores 3":{t:"#A855F7",bg:"#1c0f2a"},
  "Inferiores":{t:"#F59E0B",bg:"#2a1a00"},
  "Bônus":{t:"#F43F5E",bg:"#2a0a13"},
  "Full Body A":{t:"#2DD4BF",bg:"#04211f"},
  "Full Body B":{t:"#FB7185",bg:"#2a0f14"},
  "Full Body C":{t:"#818CF8",bg:"#12142e"},
  "Foco Peito":{t:"#FB923C",bg:"#2a1405"},
  "Foco Costas":{t:"#4ADE80",bg:"#06251a"},
  "Foco Ombros":{t:"#E879F9",bg:"#2a0f2e"},
  "Foco Braços":{t:"#FDE047",bg:"#2a2505"},
  "Foco Pernas":{t:"#38BDF8",bg:"#062033"}
};
const FC={"Peito":"#C6FF00","Costas":"#00E5FF","Ombro":"#A855F7","Pernas":"#F59E0B","Braços":"#22C55E","Core":"#F43F5E"};
const EB={mc1000:{bg:"rgba(0,0,0,0.72)",c:"#60A5FA",l:"MC-1000"},halter:{bg:"rgba(0,0,0,0.72)",c:"#C6FF00",l:"HALTER"},sandbag:{bg:"rgba(0,0,0,0.72)",c:"#84CC16",l:"SANDBAG"},corporal:{bg:"rgba(0,0,0,0.72)",c:"#C084FC",l:"CORPORAL"}};
const BLOCO_NAMES={b1:"Bloco 1 · Volume",b2:"Bloco 2 · Intensidade",b3:"Bloco 3 · Carga",dl:"Deload · Recuperação"};
const BLOCO_BENEFITS={b1:"Constrói base, técnica e resistência muscular.",b2:"Aumenta o estímulo e aproxima da falha com controle.",b3:"Foca força, progressão de peso e séries mais pesadas.",dl:"Reduz fadiga e prepara o corpo para evoluir de novo."};

const DIET={
  kcal:2200,prot:154,carb:258,fat:62,
  mounjaro:"Com Mounjaro: priorize proteína mesmo sem fome (mín. 120g/dia). Beba 2,5L+ de água — o medicamento aumenta risco de desidratação.",
  dias:[
    {dia:"Segunda",treino:"Superiores 1 — Peito + Tríceps",tipo:"treino",cor:"#ef4444",refeicoes:[
      {nome:"Café da Manhã",hora:"07:00",itens:["3 ovos mexidos com azeite","2 fatias pão integral","1 mamão médio"],kcal:510,p:27,c:50,g:18},
      {nome:"Pré-Treino",hora:"10:30",itens:["1 banana","30g whey protein (200ml água)"],kcal:215,p:25,c:27,g:1},
      {nome:"Almoço — Pós-Treino",hora:"13:00",itens:["150g frango grelhado","6 col arroz branco","3 col feijão carioca","Salada verde + tomate à vontade"],kcal:620,p:48,c:82,g:8},
      {nome:"Lanche da Tarde",hora:"16:30",itens:["200g iogurte grego integral","4 castanhas-do-pará"],kcal:295,p:20,c:13,g:19},
      {nome:"Jantar",hora:"19:30",itens:["150g patinho grelhado","200g batata doce assada","Brócolis refogado à vontade"],kcal:560,p:34,c:86,g:14}
    ]},
    {dia:"Terça",treino:"Superiores 2 — Costas + Bíceps",tipo:"treino",cor:"#60a5fa",refeicoes:[
      {nome:"Café da Manhã",hora:"07:00",itens:["Omelete 3 ovos + 80g queijo cottage","1 laranja"],kcal:465,p:36,c:22,g:22},
      {nome:"Pré-Treino",hora:"10:30",itens:["150g batata doce cozida","100g frango desfiado"],kcal:295,p:26,c:33,g:3},
      {nome:"Almoço — Pós-Treino",hora:"13:00",itens:["150g tilápia grelhada","6 col arroz integral","Legumes refogados (abobrinha + cenoura)","Salada"],kcal:560,p:40,c:75,g:8},
      {nome:"Lanche da Tarde",hora:"16:30",itens:["30g whey protein","1 banana"],kcal:215,p:25,c:27,g:1},
      {nome:"Jantar",hora:"19:30",itens:["Omelete 2 ovos","100g grão-de-bico cozido","Salada com azeite"],kcal:665,p:27,c:101,g:28}
    ]},
    {dia:"Quarta",treino:"Descanso — Recuperação",tipo:"descanso",cor:"#555",refeicoes:[
      {nome:"Café da Manhã",hora:"07:30",itens:["3 ovos mexidos","50g aveia com leite desnatado","100g frutas vermelhas"],kcal:520,p:32,c:56,g:16},
      {nome:"Lanche da Manhã",hora:"10:00",itens:["200g iogurte grego integral"],kcal:180,p:17,c:9,g:8},
      {nome:"Almoço",hora:"13:00",itens:["150g frango grelhado","100g macarrão integral (cru)","Molho de tomate natural","Salada"],kcal:620,p:46,c:82,g:8},
      {nome:"Lanche da Tarde",hora:"16:30",itens:["30g whey protein","1 maçã"],kcal:200,p:25,c:25,g:1},
      {nome:"Jantar",hora:"19:30",itens:["120g salmão grelhado","200g batata doce","Salada verde com azeite"],kcal:680,p:34,c:86,g:29}
    ]},
    {dia:"Quinta",treino:"Superiores 3 — Ombros",tipo:"treino",cor:"#f59e0b",refeicoes:[
      {nome:"Café da Manhã",hora:"07:00",itens:["3 ovos mexidos com azeite","2 fatias pão integral","1 laranja"],kcal:495,p:26,c:49,g:18},
      {nome:"Pré-Treino",hora:"10:30",itens:["1 banana","30g whey protein"],kcal:215,p:25,c:27,g:1},
      {nome:"Almoço — Pós-Treino",hora:"13:00",itens:["150g carne moída (patinho)","6 col arroz branco","3 col feijão carioca","Salada"],kcal:645,p:48,c:82,g:15},
      {nome:"Lanche da Tarde",hora:"16:30",itens:["200g iogurte grego integral","30g granola low sugar"],kcal:320,p:19,c:30,g:12},
      {nome:"Jantar",hora:"19:30",itens:["150g frango grelhado","200g batata inglesa cozida","Legumes no vapor"],kcal:525,p:36,c:70,g:16}
    ]},
    {dia:"Sexta",treino:"Descanso — Recuperação",tipo:"descanso",cor:"#555",refeicoes:[
      {nome:"Café da Manhã",hora:"07:30",itens:["3 ovos mexidos","50g aveia com água","1 banana"],kcal:520,p:30,c:58,g:15},
      {nome:"Lanche da Manhã",hora:"10:00",itens:["200g iogurte grego","30g mix nuts"],kcal:360,p:19,c:14,g:26},
      {nome:"Almoço",hora:"13:00",itens:["150g frango grelhado","6 col arroz branco","100g lentilha cozida","Salada"],kcal:620,p:50,c:80,g:7},
      {nome:"Lanche da Tarde",hora:"16:30",itens:["30g whey protein","1 fruta"],kcal:195,p:25,c:22,g:1},
      {nome:"Jantar",hora:"19:30",itens:["2 ovos + 1 lata atum (120g)","Salada grande com azeite","2 fatias pão integral"],kcal:505,p:30,c:84,g:13}
    ]},
    {dia:"Sábado",treino:"Inferiores — Pernas + Core",tipo:"treino",cor:"#4ade80",refeicoes:[
      {nome:"Café da Manhã",hora:"07:00",itens:["3 ovos mexidos com azeite","2 fatias pão integral","1 mamão médio"],kcal:510,p:27,c:50,g:18},
      {nome:"Pré-Treino",hora:"09:30",itens:["150g batata doce cozida","100g frango"],kcal:295,p:26,c:33,g:3},
      {nome:"Almoço — Pós-Treino",hora:"12:30",itens:["150g contrafilé grelhado","6 col arroz branco","3 col feijão","Salada"],kcal:665,p:48,c:82,g:18},
      {nome:"Lanche da Tarde",hora:"15:30",itens:["200g iogurte grego integral","4 castanhas-do-pará"],kcal:295,p:20,c:13,g:19},
      {nome:"Jantar",hora:"19:00",itens:["150g tilápia grelhada","200g batata doce","Brócolis refogado"],kcal:435,p:33,c:56,g:10}
    ]},
    {dia:"Domingo",treino:"Descanso — Refeição Livre",tipo:"livre",cor:"#f472b6",refeicoes:[
      {nome:"Café da Manhã",hora:"08:00",itens:["3 ovos mexidos","50g aveia com frutas","Café com leite"],kcal:500,p:28,c:52,g:16},
      {nome:"Almoço Livre",hora:"13:00",itens:["Refeição livre, com proteína alta","Evite ultrapassar +400 kcal do target","Prefira proteína animal como base"],kcal:700,p:40,c:90,g:22},
      {nome:"Lanche",hora:"16:00",itens:["200g iogurte grego"],kcal:180,p:17,c:9,g:8},
      {nome:"Jantar",hora:"19:30",itens:["150g frango grelhado","200g batata doce","Salada verde"],kcal:820,p:69,c:107,g:16}
    ]}
  ],
  regras:[
    "Proteína primeiro — mesmo sem fome, coma a proteína antes de tudo",
    "2,5L+ de água/dia — Mounjaro aumenta risco de desidratação",
    "Se passar 4h sem comer, tome um shake de whey",
    "Pré e pós-treino são prioridade — nunca pule essas refeições",
    "Domingo pode flexibilizar no almoço — proteína alta preserva o músculo",
    "Se náusea (efeito do Mounjaro), priorize líquidos proteicos"
  ],
  suplementos:[
    {nome:"Whey Protein",quando:"Pré e/ou pós-treino",dose:"30g",cor:"#60a5fa"},
    {nome:"Creatina",quando:"Qualquer horário (consistente)",dose:"5g/dia",cor:"#c084fc"},
    {nome:"Vitamina D3",quando:"Manhã com refeição",dose:"2.000–5.000 UI",cor:"#fbbf24"},
    {nome:"Ômega 3",quando:"Refeição principal",dose:"2–3g/dia",cor:"#4ade80"}
  ]
};

const COACH={
  blocos:[
    {nome:"Bloco 1 — Volume",semanas:"1–4",series:"3",reps:"10-12 compostos / 12-15 acessórios",pse:"6-7",cor:"#1e40af",foco:"Aprender os padrões de movimento e calibrar pesos"},
    {nome:"Bloco 2 — Intensidade",semanas:"5–8",series:"3-4",reps:"8-10 / 10-12",pse:"7-8",cor:"#ef4444",foco:"Aumentar carga progressivamente a cada 2 sessões"},
    {nome:"Bloco 3 — Carga",semanas:"9–11",series:"4",reps:"6-8 / 10-12",pse:"8-9",cor:"#7c3aed",foco:"Máxima intensidade — pesos pesados, foco em força"},
    {nome:"Deload",semanas:"12",series:"2",reps:"10-12 / 12-15",pse:"5-6",cor:"#16a34a",foco:"Recuperação — metade das séries, peso do Bloco 2"}
  ],
  progressao:[
    "Atingiu o topo das reps no PSE alvo por 2 sessões consecutivas → +2,5 kg",
    "Acessórios: suba as reps primeiro, depois o peso",
    "Estagnação 2+ semanas: troque a variação do exercício ou ajuste volume",
    "Nunca pule o Deload — é onde o músculo consolida os ganhos",
    "Semana 1 = calibração — todos os pesos são estimativas iniciais"
  ],
  descanso:[
    {tipo:"Compostos — Bloco 1",tempo:"60–90s"},
    {tipo:"Compostos — Blocos 2 e 3",tempo:"90–120s"},
    {tipo:"Acessórios",tempo:"45–60s"},
    {tipo:"Core",tempo:"30–45s"}
  ],
  bonus:[
    {nome:"Pull-Up Pronada",passos:["Negativas: suba na caixa, desça em 5s","Assistido: band elástica ou polia","Completo: 3×5 limpos","Avançado: +peso no cinto"],obs:"Substitui Lat Pulldown quando conseguir 3×8"},
    {nome:"Chin-Up Supinada",passos:["Geralmente mais fácil que pull-up","Envolve mais bíceps — ótima transição","Alterne: semana par = pull-up, ímpar = chin-up"],obs:"Completa cobertura de costas + bíceps"}
  ]
};

const SESSIONS=[
  {s:"Superiores 1",dia:"Segunda",sub:"Peito + Tríceps",img:BASE+"Dumbbell_Bench_Press/0.jpg",cor:"#C6FF00"},
  {s:"Superiores 2",dia:"Terça",sub:"Costas + Bíceps",img:BASE+"Wide-Grip_Lat_Pulldown/0.jpg",cor:"#00E5FF"},
  {s:"Superiores 3",dia:"Quinta",sub:"Ombros",img:BASE+"Dumbbell_Shoulder_Press/0.jpg",cor:"#A855F7"},
  {s:"Inferiores",dia:"Sábado",sub:"Pernas + Core",img:BASE+"Split_Squat_with_Dumbbells/0.jpg",cor:"#F59E0B"},
  {s:"Bônus",dia:"Progressão",sub:"Pull-ups",img:BASE+"Pullups/0.jpg",cor:"#F43F5E"},
  // ── Programa FULL BODY (alternativo) ──────────────────────────
  {s:"Full Body A",dia:"Full Body",sub:"Corpo inteiro · Ênfase empurrar",img:BASE+"Goblet_Squat/0.jpg",cor:"#2DD4BF"},
  {s:"Full Body B",dia:"Full Body",sub:"Corpo inteiro · Ênfase puxar",img:BASE+"Barbell_Hip_Thrust/0.jpg",cor:"#FB7185"},
  {s:"Full Body C",dia:"Full Body",sub:"Corpo inteiro · Mix / força",img:BASE+"Dips_-_Chest_Version/0.jpg",cor:"#818CF8"},
  // ── Programa GRUPOS MUSCULARES (foco em um grupo por sessão) ──
  // sub curto de propósito: o título do hero usa fonte display e palavras longas
  // passam por baixo do CTA (mesmo padrão de "Superiores 3" → "Ombros").
  {s:"Foco Peito",dia:"Grupo",sub:"Peito",dur:"~35 min",img:BASE+"Incline_Dumbbell_Press/0.jpg",cor:"#FB923C"},
  {s:"Foco Costas",dia:"Grupo",sub:"Costas",dur:"~35 min",img:BASE+"Pullups/0.jpg",cor:"#4ADE80"},
  {s:"Foco Ombros",dia:"Grupo",sub:"Ombros",dur:"~35 min",img:BASE+"Side_Lateral_Raise/0.jpg",cor:"#E879F9"},
  {s:"Foco Braços",dia:"Grupo",sub:"Braços",dur:"~35 min",img:BASE+"Hammer_Curls/0.jpg",cor:"#FDE047"},
  {s:"Foco Pernas",dia:"Grupo",sub:"Pernas",dur:"~40 min",img:BASE+"Split_Squat_with_Dumbbells/0.jpg",cor:"#38BDF8"},
];

// Sequência principal do programa SPLIT (Bônus fica fora — opcional)
const TRAINING_CYCLE=[
  {type:"workout",session:"Superiores 1"},
  {type:"workout",session:"Superiores 2"},
  {type:"rest"},
  {type:"workout",session:"Inferiores"},
  {type:"workout",session:"Superiores 3"},
  {type:"rest"}
];
// Ciclo do programa FULL BODY — 3 treinos alternando com descanso (frequência ótima 3x/sem)
const FULLBODY_CYCLE=[
  {type:"workout",session:"Full Body A"},
  {type:"rest"},
  {type:"workout",session:"Full Body B"},
  {type:"rest"},
  {type:"workout",session:"Full Body C"},
  {type:"rest"}
];
// Ciclo do programa GRUPOS — 5 treinos focados + 2 descansos (≈ 1 semana).
// Ordem pensada para separar músculos que se sobrepõem: Peito (tríceps) fica
// longe de Braços, e Costas (bíceps) também. Ombros vem antes de Braços porque
// as elevações quase não usam tríceps.
const GRUPOS_CYCLE=[
  {type:"workout",session:"Foco Peito"},
  {type:"workout",session:"Foco Costas"},
  {type:"rest"},
  {type:"workout",session:"Foco Pernas"},
  {type:"workout",session:"Foco Ombros"},
  {type:"workout",session:"Foco Braços"},
  {type:"rest"}
];
// Programas selecionáveis (Split ⇄ Full Body ⇄ Grupos). Cada um tem seu próprio
// ciclo e sessões — mas todos compartilham o histórico por movimento (baseId).
const PROGRAMS={
  split:{id:"split",label:"Split",cycle:TRAINING_CYCLE,sessions:["Superiores 1","Superiores 2","Superiores 3","Inferiores","Bônus"]},
  fullbody:{id:"fullbody",label:"Full Body",cycle:FULLBODY_CYCLE,sessions:["Full Body A","Full Body B","Full Body C"]},
  grupos:{id:"grupos",label:"Grupos",cycle:GRUPOS_CYCLE,sessions:["Foco Peito","Foco Costas","Foco Ombros","Foco Braços","Foco Pernas"]}
};
