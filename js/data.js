// Dados do app: exercícios, imagens, dieta, sessões e programas.
// Os ids ligam o histórico salvo ao movimento: não renumere nem reutilize.

// ── CATÁLOGO DE MOVIMENTOS ────────────────────────────────────────
// Só o que o equipamento de casa permite: MC-1000 (polia, barra fixa,
// paralelas), halteres até 24 kg, banco regulável e sandbag. O que saiu das
// fichas continua aqui, porque o histórico salvo aponta para o id.
const EX=[
// ── SUPERIORES 1 — PEITO + TRÍCEPS ──────────────────────────────
{id:1,n:"Supino com Halteres",m:"Peitoral maior",f:"Peito",eq:"halter",imgPos:"center top",video:"assets/videos/supino-halteres.mp4",
st:["Deite no banco com um halter em cada mão, pés firmes no chão.","Braços estendidos acima do peito, halteres alinhados com os ombros.","Desça controlando por 2-3s até os cotovelos na altura do peito.","Empurre para cima de forma explosiva.","Mantenha as escápulas retraídas durante todo o movimento."],
t:"Imagine que está empurrando o corpo para dentro do banco. Isso ativa mais o peitoral.",
e:"Não arquear excessivamente as costas. Manter cotovelos em ~75°.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:2,n:"Supino Inclinado c/ Halteres",m:"Peitoral superior",f:"Peito",eq:"halter",
st:["Ajuste o banco para 30-45 graus.","Deite com os halteres na altura dos ombros.","Empurre para cima seguindo linha inclinada.","Desça controlando até sentir o alongamento.","Escápulas retraídas no banco."],
t:"Prefira o banco a 30°. Quanto mais inclinado, mais o deltóide participa.",
e:"Não subir o banco acima de 45°.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6",video:"assets/videos/supino-inclinado-halteres.mp4"},

{id:3,n:"Crucifixo no Monocross",m:"Peitoral — contração constante",f:"Peito",eq:"mc1000",
st:["Polia na altura do peito ou levemente acima. Fique de lado para a MC-1000.","Segure o cabo com a mão do lado da máquina, braço aberto — cotovelo levemente flexionado e fixo.","Traga o cabo em arco na frente do peito até cruzar levemente a linha central.","Pause 1s na contração máxima — aperte o peitoral.","Retorne controlando em 2-3 segundos. Complete a série e troque o lado."],
t:"A polia mantém tensão no fim do movimento, onde o halter quase não pesa. Use carga leve e controle a volta.",
e:"Não deixar o cotovelo dobrar mais durante o movimento — ele fica fixo. Não usar impulso do tronco. Não subir o braço acima da altura do ombro.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:4,n:"Dips nas Paralelas",m:"Peitoral inferior + Tríceps",f:"Braços",eq:"mc1000",
st:["Segure as barras paralelas da MC-1000, braços estendidos, corpo suspenso.","Incline o tronco para frente (~30°) para ativar mais peitoral inferior.","Flexione os cotovelos descendo até 90°.","Empurre explosivamente até estender.","Controle todo o movimento — não deixe cair."],
t:"Inclinação para frente = mais peito. Tronco reto = mais tríceps. Neste treino, incline para frente. Para progredir: halter entre os pés.",
e:"Não descer abaixo de 90° (estresse excessivo no ombro). Não abrir os cotovelos.",
b1:"3x8-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:5,n:"Tríceps Pushdown na Polia",m:"Tríceps — 3 cabeças",f:"Braços",eq:"mc1000",
st:["Polia no ponto mais alto da MC-1000.","Segure barra reta ou corda com pegada pronada.","Cotovelos colados ao corpo — não se movem.","Empurre para baixo estendendo completamente.","Retorne controlando até antebraços paralelos ao chão."],
t:"Com corda: gire as mãos para fora no ponto final para maximizar contração. Cotovelos fixos são a chave.",
e:"Cotovelos não saem da posição. Não inclinar o tronco para frente.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:6,n:"Tríceps Francês c/ Halteres",m:"Tríceps — cabeça longa",f:"Braços",eq:"halter",
st:["Deite no banco, halteres acima do peito com braços estendidos — palmas uma para a outra.","Cotovelos fixos apontando para o teto durante todo o movimento.","Dobre os cotovelos abaixando os halteres em direção às orelhas.","Desça até sentir alongamento profundo no tríceps.","Estenda completamente — sem travar os cotovelos."],
t:"Com o braço elevado, a cabeça longa do tríceps trabalha alongada. Use menos peso que no pushdown.",
e:"Não abrir os cotovelos para os lados — isso tira a tensão do tríceps. Não usar impulso do tronco.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

// ── SUPERIORES 2 — COSTAS + BÍCEPS ──────────────────────────────
{id:7,n:"Lat Pulldown na Polia",m:"Dorsais, redondo maior, bíceps",f:"Costas",eq:"mc1000",
st:["Sente sob a polia alta da MC-1000. Use o pad de apoio de joelhos. Se não houver assento, ajoelhe no chão.","Segure a barra com pegada pronada, mais larga que os ombros.","Puxe a barra em direção ao peito — cotovelos para baixo e para trás.","Aperte as costas no ponto mais baixo por 1s.","Retorne controlando até estender completamente os braços."],
t:"Pense em puxar com os cotovelos, não com as mãos. Pegada mais larga ou mais fechada muda pouco: vale mais esticar os braços por completo na volta.",
e:"Não puxar atrás da cabeça — lesão de ombro. Não balançar o tronco.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:8,n:"Cable Row — Remada Polia Baixa",m:"Dorsais, romboides, trapézio",f:"Costas",eq:"mc1000",
st:["Polia no ponto mais baixo. Sente com os pés no suporte da MC-1000. Se não houver suporte, sente no chão e firme os pés.","Segure o puxador, braços completamente estendidos — sinta o alongamento.","Puxe em direção ao abdômen, cotovelos para trás.","Aperte as escápulas juntas por 1s.","Retorne controlando — permita leve inclinação do tronco à frente."],
t:"Puxe para o umbigo com os cotovelos rentes ao corpo para dar prioridade aos dorsais. Tronco reto, sem balançar.",
e:"Não inclinar excessivamente para trás. Não arredondar a lombar no retorno.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:9,n:"Remada c/ Halter (Unilateral)",m:"Dorsais, romboides, trapézio",f:"Costas",eq:"halter",
st:["Apoie joelho e mão ipsilaterais no banco. Perna oposta firme no chão.","Segure o halter com braço completamente estendido — sinta o alongamento.","Puxe em direção ao quadril — cotovelo rente ao corpo.","Aperte as costas no topo por 1s.","Desça controlando até extensão total."],
t:"Pense em puxar com o cotovelo, não com a mão. Permite amplitude maior que a remada bilateral.",
e:"Não girar o tronco para subir o peso — isso usa o lombar, não as costas.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:10,n:"Straight Arm Pulldown",m:"Dorsais — isolamento sem bíceps",f:"Costas",eq:"mc1000",
st:["Polia no ponto mais alto. Use a corda ou barra reta.","Fique em pé a ~60cm da máquina, inclinado levemente para frente — core contraído.","Segure o acessório com os braços quase totalmente estendidos — cotovelos levemente flexionados e fixos.","Puxe em arco para baixo até as mãos chegarem às coxas — sem dobrar os cotovelos.","Aperte as costas 1s no ponto mais baixo. Retorne controlando — braços voltam acima da cabeça."],
t:"Com o cotovelo fixo, o bíceps quase não participa e o foco fica nos dorsais. Aproveite o alongamento com os braços acima da cabeça.",
e:"Não dobrar os cotovelos durante o movimento — se estiver dobrando, o peso está alto demais. Não inclinar o tronco para dar impulso.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:11,n:"Rosca Inclinada c/ Halter",m:"Bíceps braquial — cabeça longa",f:"Braços",eq:"halter",
st:["Ajuste o banco a ~60°. Sente-se e deixe os braços caírem livremente ao lado do corpo — ombro em extensão completa.","Supine as palmas (viradas para cima). Essa é a posição inicial — sinta o alongamento na cabeça longa.","Flexione ambos os braços simultaneamente até os halteres chegarem aos ombros.","Aperte o bíceps por 1s no topo.","Desça lentamente até a extensão total — o alongamento profundo no fundo é onde está o ganho."],
t:"O segredo é o ombro atrás do tronco: isso alonga a cabeça longa do bíceps. Deixe o braço cair livre — não force o ombro para frente.",
e:"Não elevar os cotovelos durante a subida. Não encurtar a descida — a extensão total é obrigatória.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:12,n:"Rosca Scott c/ Halter",m:"Bíceps braquial — cabeça curta",f:"Braços",eq:"halter",
st:["Apoie o braço sobre a almofada inclinada do banco Scott — braço totalmente em contato do início ao fim.","Segure o halter com pegada supinada (palma para cima).","Flexione até o halter chegar próximo ao ombro.","Aperte o bíceps por 1s no topo.","Desça controlando até quase a extensão total — não trave o cotovelo no fundo."],
t:"O apoio trava o ombro à frente e tira o impulso. Complementa a Rosca Inclinada, que treina o bíceps mais alongado.",
e:"Não usar impulso — o apoio existe para eliminar isso. Não forçar até o bloqueio na descida (hiperextensão do cotovelo).",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

// ── SUPERIORES 3 — OMBROS ────────────────────────────────────────
{id:13,n:"Desenvolvimento c/ Halteres",m:"Deltóide anterior e lateral",f:"Ombro",eq:"halter",
st:["Sentado a 90° no banco, halteres na altura dos ombros.","Cotovelos levemente à frente — não completamente para os lados.","Empurre para cima até quase estender (sem travar).","Desça controlando até a altura das orelhas.","Core contraído durante todo o movimento."],
t:"Sentado elimina o impulso das pernas. Não trave os cotovelos no topo — mantém tensão constante.",
e:"Não inclinar para trás — sobrecarrega lombar. Não descer abaixo das orelhas.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:14,n:"Arnold Press",m:"Deltóide anterior e lateral",f:"Ombro",eq:"halter",
st:["Sentado, halteres à frente do rosto — palmas voltadas para você.","Ao empurrar para cima, gire as palmas para frente progressivamente.","Estenda os braços completamente com palmas para fora.","Na descida, faça a rotação inversa voltando às palmas para você.","Movimento contínuo e fluido — não pare nas extremidades."],
t:"A rotação aumenta a amplitude do movimento. Use de 10 a 20% menos peso que no desenvolvimento.",
e:"Não apressar a rotação. Controle máximo na descida.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:15,n:"Elevação Lateral na Polia",m:"Deltóide lateral — isolamento",f:"Ombro",eq:"mc1000",
st:["Polia no ponto mais baixo. Fique de lado para a MC-1000.","Segure o cabo com a mão mais afastada da máquina — passe o cabo na frente do corpo se necessário.","Levante o braço em arco lateral até a altura dos ombros — cotovelo levemente flexionado e fixo.","Pause 1s no topo.","Desça controlando devagar — sinta a tensão constante em todo o arco. Complete todas as reps antes de trocar o lado."],
t:"O cabo mantém tensão na parte baixa, onde o halter quase não pesa. Suba até a altura do ombro, sem balançar.",
e:"Não usar impulso. Não subir acima dos ombros — após isso o trapézio assume o movimento.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:16,n:"Face Pull na Polia",m:"Deltóide posterior, manguito rotador",f:"Ombro",eq:"mc1000",
st:["Polia na altura do rosto ou levemente acima.","Segure a corda com pegada neutra (polegar para cima).","Puxe em direção ao rosto abrindo os cotovelos para os lados.","No ponto final, gire as mãos para fora — 'pose de bíceps duplo'.","Retorne controlando — não deixe a carga puxar bruscamente."],
t:"Ajuda a equilibrar o volume de empurrar do treino. Qualidade antes de carga.",
e:"Não usar peso pesado — o objetivo é ativação muscular, não força. A corda vai para o ROSTO, não para o peito.",
b1:"3x15-20 | PSE 7-8",b2:"3x12-15 | PSE 8-9",b3:"3x10-12 | PSE 8-9",dl:"2x15-20 | PSE 5-6"},

{id:17,n:"Elevação Frontal na Polia",m:"Deltóide anterior — tensão constante",f:"Ombro",eq:"mc1000",
st:["Polia no ponto mais baixo. Fique de costas para a MC-1000, com o cabo passando ao lado da perna.","Segure o cabo com uma mão — palma voltada para baixo. Pé contrário ligeiramente à frente para equilíbrio.","Levante o braço à frente em arco até a altura dos ombros — cotovelo levemente flexionado e fixo.","Pause 1s no topo com tensão no cabo.","Desça controlando em 2-3 segundos. Complete a série e troque o lado."],
t:"A polia mantém tensão desde o início do arco, onde o halter quase não pesa. Use menos peso que no halter.",
e:"Não usar impulso do tronco. Não subir o braço acima dos ombros. Manter o cotovelo fixo durante todo o movimento.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:18,n:"Crucifixo Invertido na Polia",m:"Deltóide posterior — tensão constante",f:"Ombro",eq:"mc1000",
st:["Polia na altura mais alta. Fique de lado ou de frente para a MC-1000.","Segure o cabo com a mão contrária ao lado da polia (cabo cruzado na frente do corpo).","Incline levemente o tronco à frente — core firme, joelhos levemente flexionados.","Puxe o cabo em arco para o lado e para trás até o braço ficar paralelo ao chão — cotovelo levemente flexionado e fixo.","Pause 1s no topo. Desça controlando em 2-3 segundos. Complete a série e troque o lado."],
t:"A polia alta mantém tensão no deltóide posterior durante todo o arco. Use carga leve e controle a volta.",
e:"Não puxar com o bíceps — o cotovelo deve estar fixo. Não levantar o tronco. Não usar impulso.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

// ── INFERIORES — PERNAS + CORE ───────────────────────────────────
{id:19,n:"Agachamento Búlgaro",m:"Quadríceps, glúteos, estabilizadores",f:"Pernas",eq:"halter",
st:["De costas para o banco, apoie o peito do pé traseiro na borda — não o tornozelo.","Halter em cada mão ao lado do corpo.","Agache na perna da frente até a coxa ficar paralela ao chão.","Joelho da frente alinhado com o pé — não ultrapassa os artelhos.","Empurre com o calcanhar da perna da frente para subir."],
t:"Ajuste a distância do banco: perto = mais quad, longe = mais glúteo. Complete um lado antes de trocar.",
e:"Não empurrar com a perna de trás. Não deixar o joelho da frente colapsar para dentro.",
b1:"3x10-12/perna | PSE 7-8",b2:"3x8-10/perna | PSE 8-9",b3:"3x6-8/perna | PSE 8-9",dl:"2x10/perna | PSE 5-6"},

{id:20,n:"Terra Sumo c/ Halteres",m:"Isquiotibiais, glúteos, quadríceps, core",f:"Pernas",eq:"halter",
st:["Pés mais largos que os ombros, pontas dos pés a 45°.","Halteres entre as pernas, segure por fora das coxas.","Agache empurrando os joelhos para fora — peito erguido, lombar neutra.","Empurre o chão para subir, estendendo quadril e joelhos ao mesmo tempo.","Aperte os glúteos no topo."],
t:"Pense em 'empurrar o chão', não em 'puxar o peso'. O sumo permite maior ativação de glúteos que o terra convencional.",
e:"Não arredondar a lombar. Não deixar os joelhos cederem para dentro.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:21,n:"Stiff com Halteres",m:"Isquiotibiais, glúteos",f:"Pernas",eq:"halter",
st:["Em pé, halteres à frente das coxas — palmas para o corpo.","Joelhos levemente flexionados e FIXOS durante todo o movimento.","Empurre o quadril para trás enquanto o tronco inclina para frente.","Desça próximo às pernas até sentir forte alongamento nos isquiotibiais.","Contraia glúteos e isquiotibiais para retornar — não use as costas."],
t:"O movimento é no QUADRIL, não nas costas. Quanto mais você empurrar o quadril para trás, maior o alongamento dos isquiotibiais.",
e:"Não arredondar as costas — se acontecer, você foi longe demais. Não dobrar mais os joelhos durante a descida.",
b1:"3x10-12 | PSE 7-8",b2:"3x12-15 | PSE 8-9",b3:"3x15-20 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:22,n:"Glute Bridge c/ Sandbag",m:"Glúteos, isquiotibiais",f:"Pernas",eq:"sandbag",
st:["Deite no chão, joelhos flexionados, pés apoiados na largura dos ombros.","Posicione o sandbag de 20kg sobre o quadril — use toalha para conforto.","Empurre o quadril para cima contraindo os glúteos ativamente.","Aperte os glúteos por 2s no topo — não hiperestenda a lombar.","Desça controlando até quase tocar o chão."],
t:"Pés mais perto do glúteo = mais ativação do glúteo. Pés mais longe = mais isquiotibiais. Experimente as duas posições.",
e:"Não hiperestender a lombar no topo — isso é lombar, não glúteo. Não deixar os joelhos cederem para dentro.",
b1:"3x10-12 | PSE 7-8",b2:"3x12-15 | PSE 8-9",b3:"3x15-20 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:23,n:"Panturrilha em Pé c/ Halter",m:"Gastrocnêmio",f:"Pernas",eq:"halter",
st:["Fique sobre um degrau com as pontas dos pés na borda — calcanhares no ar.","Segure um halter na mão ipsilateral (mesmo lado da perna de trabalho).","Desça o calcanhar o máximo possível — sinta o alongamento.","Empurre na ponta do pé até a contração máxima.","Aperte 1s no topo. Desça em 3 segundos."],
t:"Amplitude completa vale mais que peso. Mantenha o joelho estendido: com ele flexionado, o trabalho passa do gastrocnêmio para o sóleo.",
e:"Não usar impulso. Não dobrar o joelho durante o movimento.",
b1:"3x12-15 | PSE 7-8",b2:"3x15-20 | PSE 8-9",b3:"3x20-25 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:24,n:"Hanging Leg Raise",m:"Core — reto abdominal inferior",f:"Core",eq:"mc1000",
st:["Pendure na barra fixa da MC-1000 com braços estendidos — pegada pronada.","Contraia o core antes de iniciar — não balance.","Levante as pernas estendidas até 90° (ou joelhos ao peito se iniciante).","Contraia o abdômen por 1s no topo.","Desça controlando — não deixe as pernas cair."],
t:"Versão iniciante: Knee Raise (joelhos ao peito). Versão avançada: L-sit (segura 90° por tempo).",
e:"Não balançar o corpo para ganhar impulso. Não usar as pernas — o movimento vem do core.",
b1:"3x8-12 | PSE 7-8",b2:"3x10-15 | PSE 8-9",b3:"3x12-15 | PSE 8-9",dl:"2x8-12 | PSE 5-6"},

// ── BÔNUS — PROGRESSÃO ───────────────────────────────────────────
{id:25,n:"Pull-Up (Pegada Pronada)",m:"Dorsais, redondo maior, bíceps",f:"Costas",eq:"mc1000",
st:["Barra fixa da MC-1000, pegada pronada mais larga que os ombros.","Puxe até o queixo passar a barra — cotovelos para baixo e para trás.","Aperte as costas no topo por 1s.","Desça controlando completamente — braços estendidos.","Iniciante: faça somente a descida em 5s (negativas)."],
t:"O rei dos exercícios de costas. Substitui o Lat Pulldown quando conseguir 3×8 limpos. Progressão: negativas → assistido → completo → com peso.",
e:"Não usar impulso (kipping). Amplitude completa — braços totalmente estendidos na descida.",
b1:"3× máx, guarda 2",b2:"3× máx",b3:"3× máx (+peso)",dl:"2× máx (leve)"},

{id:26,n:"Chin-Up (Pegada Supinada)",m:"Dorsais, bíceps — foco em bíceps",f:"Costas",eq:"mc1000",
st:["Barra fixa, pegada supinada na largura dos ombros — palmas para você.","Puxe até o queixo passar a barra.","Aperte costas e bíceps no topo por 1s.","Desça controlando até extensão total.","Geralmente mais fácil que pull-up pelo maior envolvimento do bíceps."],
t:"Ótima transição para o pull-up. Ainda não sai? Faça só a descida, em 5 segundos.",
e:"Não usar impulso. Amplitude completa na descida.",
b1:"3× máx, guarda 2",b2:"3× máx",b3:"3× máx (+peso)",dl:"2× máx (leve)"},

// ── OUTROS MOVIMENTOS ───────────────────────────────────────────
{id:27,n:"Agachamento Goblet",m:"Quadríceps, glúteos, core",f:"Pernas",eq:"halter",
st:["Segure um halter na vertical contra o peito, as duas mãos apoiando a cabeça de cima do halter.","Pés na largura dos ombros, pontas levemente para fora. Cotovelos apontando para baixo, entre os joelhos.","Desça o quadril entre os calcanhares até as coxas passarem da paralela — tronco ereto e peito alto.","Os cotovelos deslizam por dentro dos joelhos, ajudando a manter o joelho alinhado com o pé.","Empurre o chão pelos calcanhares para subir, sem deixar o tronco cair para frente."],
t:"O halter à frente funciona como contrapeso e obriga o tronco a ficar ereto — facilita descer mais fundo. Priorize a amplitude completa.",
e:"Não deixar os calcanhares saírem do chão. Não arredondar a lombar no fundo. Não deixar os joelhos colapsarem para dentro.",
b1:"3x10-12 | PSE 7-8",b2:"3x12-15 | PSE 8-9",b3:"3x15-20 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:36,n:"Hip Thrust c/ Sandbag",m:"Glúteos, isquiotibiais",f:"Pernas",eq:"sandbag",
st:["Sente no chão com as costas apoiadas na borda do banco, na linha das escápulas.","Posicione o sandbag de 20kg sobre a dobra do quadril — use uma toalha para conforto.","Pés firmes no chão na largura dos ombros; joelhos a ~90° quando o quadril estiver no topo.","Empurre o chão pelos calcanhares e eleve o quadril até o tronco ficar paralelo ao chão.","Aperte os glúteos com força por 1-2s no topo — costelas para baixo, sem hiperestender a lombar. Desça controlando."],
t:"A tensão é máxima no topo, com o glúteo contraído. Segure 1 segundo em cima e desça sem balançar.",
e:"Não hiperestender a lombar no topo (o movimento é do quadril, não da coluna). Não apoiar o pescoço — o apoio é nas escápulas. Não deixar os joelhos abrirem ou fecharem.",
b1:"3x10-12 | PSE 7-8",b2:"3x12-15 | PSE 8-9",b3:"3x15-20 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:120,n:"Hip Thrust com Barra",m:"Glúteos, parte de trás da coxa",f:"Pernas",eq:"barra",passo:5,
st:["Sente no chão com as costas apoiadas na borda do banco, na linha das escápulas.","Role a barra até a dobra do quadril, com uma almofada ou toalha dobrada entre ela e o corpo.","Pés firmes na largura dos ombros. Empurre o chão e suba o quadril até o tronco ficar paralelo ao chão.","Aperte o glúteo por 1 segundo em cima e desça em 3 segundos."],
t:"No alto, a canela fica na vertical. Se sentir mais a coxa do que o glúteo, aproxime ou afaste os pés.",
e:"Não arquear a lombar em cima. Não apoiar o pescoço no banco.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:42,n:"Crunch na Polia",m:"Reto abdominal — sobrecarga progressiva",f:"Core",eq:"mc1000",
st:["Prenda a corda na polia alta da MC-1000. Ajoelhe-se de frente para a máquina, a ~60cm dela.","Segure a corda ao lado da cabeça, mãos próximas às têmporas — cotovelos apontando para baixo.","Mantendo o quadril fixo, flexione a coluna 'enrolando' o tronco — leve os cotovelos em direção às coxas.","A contração vem do abdômen encurtando (aproximar costelas da bacia), não do quadril dobrando.","Aperte 1s na contração máxima e retorne controlando até sentir o abdômen alongar."],
t:"O cable crunch é um dos poucos exercícios de abdômen que permite sobrecarga progressiva real — você adiciona peso como em qualquer músculo. O reto abdominal responde a carga e alongamento; treine-o com 8-15 reps, não só com peso corporal.",
e:"Não usar o quadril para puxar o peso (não é uma reverência). Não manter a lombar rígida — o movimento é enrolar a coluna. Não deixar a carga puxar o tronco de volta bruscamente.",
b1:"3x15-20 | PSE 7-8",b2:"3x12-15 | PSE 8-9",b3:"3x10-12 | PSE 8-9",dl:"2x15-20 | PSE 5-6"},

{id:44,n:"Passada c/ Halteres",m:"Quadríceps, glúteos, estabilizadores",f:"Pernas",eq:"halter",
st:["Em pé, um halter em cada mão ao lado do corpo, tronco ereto e core firme.","Dê um passo amplo para TRÁS com uma perna, apoiando a ponta do pé no chão.","Desça o joelho de trás em direção ao chão até a coxa da frente ficar paralela — joelho da frente sobre o meio do pé.","Empurre com o calcanhar da perna da FRENTE para voltar à posição inicial.","Complete todas as repetições de uma perna (ou alterne) mantendo o tronco estável."],
t:"O afundo para trás (reverse lunge) carrega menos o joelho da frente que a passada para frente e é mais estável — ideal para focar quadríceps e glúteo com segurança. O passo para trás transfere a carga para a perna da frente sem estresse de desaceleração.",
e:"Não deixar o joelho da frente ultrapassar muito a ponta do pé nem colapsar para dentro. Não inclinar o tronco à frente. Não bater o joelho de trás no chão.",
b1:"3x12-15/perna | PSE 7-8",b2:"3x10-12/perna | PSE 8-9",b3:"3x8-10/perna | PSE 8-9",dl:"2x10/perna | PSE 5-6"},

{id:51,n:"Pullover com Halter",m:"Peitoral (fibras costais) + dorsais",f:"Peito",eq:"halter",
st:["Deite no banco reto, pés firmes no chão. Segure um halter com as duas mãos, as palmas apoiando a face interna do disco de cima.","Comece com o halter acima do peito, cotovelos levemente flexionados e FIXOS nesse ângulo.","Leve o halter para trás da cabeça em arco, descendo até sentir o alongamento profundo no peitoral e nas costelas.","Pare no ponto de maior alongamento confortável — sem forçar o ombro além disso.","Retorne pelo mesmo arco puxando com o peitoral, até o halter voltar sobre o peito."],
t:"O pullover carrega o peitoral na posição mais alongada — um vetor que nem o supino nem o voador cobrem. Amplitude confortável e controle valem mais que carga aqui.",
e:"Não dobrar mais os cotovelos durante o movimento. Não arquear a lombar para ganhar amplitude. Não descer além do que o ombro tolera sem desconforto.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:52,n:"Tríceps Overhead na Polia",m:"Tríceps — cabeça longa (alongada)",f:"Braços",eq:"mc1000",
st:["Prenda a corda na polia alta da MC-1000. Fique de costas para a máquina e segure as duas pontas da corda.","Dê um passo à frente em afundo leve, tronco levemente inclinado. Suba os cotovelos ao lado da cabeça, apontando para frente.","Deixe as mãos descerem atrás da cabeça até sentir o alongamento profundo no tríceps — cotovelos fixos no lugar.","Estenda os braços à frente e para cima, afastando as pontas da corda no fim do movimento.","Retorne controlando em 2-3 segundos até o alongamento máximo."],
t:"Com o braço acima da cabeça a cabeça longa do tríceps — a maior das três — fica alongada, e é nessa posição que ela recebe o melhor estímulo. O cabo mantém tensão inclusive no fundo, onde o halter alivia. Comece leve: a posição alongada é exigente.",
e:"Não deixar os cotovelos abrirem para os lados nem caírem. Não empurrar com o tronco. Não encurtar o fundo — o alongamento é o ponto do exercício.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:53,n:"Rosca Martelo c/ Halteres",m:"Braquial e braquiorradial + bíceps",f:"Braços",eq:"halter",
st:["Em pé, um halter em cada mão, braços estendidos ao lado do corpo — pegada NEUTRA (palmas viradas uma para a outra).","Cotovelos colados ao tronco e fixos. Core firme, ombros para trás.","Flexione até o halter chegar próximo ao ombro, mantendo a pegada neutra o tempo todo.","Aperte por 1s no topo.","Desça controlando em 2-3 segundos até a extensão total. Pode alternar os braços ou fazer simultâneo."],
t:"A pegada neutra transfere carga para o braquial — músculo que fica EMBAIXO do bíceps e o empurra para cima, aumentando a espessura do braço. Também recruta o braquiorradial. É o complemento que faltava às roscas supinadas.",
e:"Não girar o punho durante o movimento — a pegada é neutra do início ao fim. Não balançar o tronco. Não deixar os cotovelos irem à frente.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:54,n:"Elevação Lateral c/ Halteres",m:"Deltoide lateral — pico de carga no topo",f:"Ombro",eq:"halter",
st:["Em pé, um halter em cada mão ao lado do corpo, cotovelos levemente flexionados e fixos.","Incline o tronco 5-10° à frente — isso alinha melhor a resistência com a fibra do deltoide lateral.","Eleve os braços pelos lados até a altura dos ombros, guiando pelo cotovelo (não pela mão).","Pause 1s no topo — mindinho levemente mais alto que o polegar.","Desça controlando em 2-3 segundos, resistindo à descida."],
t:"O halter exige mais exatamente no topo, enquanto a polia carrega mais o início do arco. Treinar as duas versões cobre o arco inteiro do deltoide lateral — o músculo que dá largura ao ombro e que responde bem a volume alto com carga moderada.",
e:"Não usar impulso das pernas ou do tronco. Não subir acima da linha dos ombros (aí o trapézio assume). Não deixar o peso cair na descida.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

// ── DORSAIS E POSTERIOR (revisão de dez/2026) ───────────────────
{id:76,n:"Puxada Unilateral na Polia",m:"Dorsais, um lado de cada vez",f:"Costas",eq:"mc1000",
st:["Polia no ponto mais alto, com o puxador de uma mão. Sente no banco ou ajoelhe de frente para a MC-1000.","Comece com o braço estendido acima da cabeça e deixe o ombro subir. Sinta a lateral das costas alongar.","Puxe o cotovelo para baixo, em direção ao bolso de trás da calça.","Pare quando o cotovelo chegar ao lado do corpo e aperte por 1 segundo.","Volte em 2 a 3 segundos até o braço esticar por completo. Termine um lado e troque."],
t:"Comece pelo lado mais fraco e repita o mesmo número de repetições no outro. A volta lenta, com o braço bem esticado, é a parte mais importante.",
e:"Não girar o tronco para ajudar. Não puxar com a mão: pense no cotovelo descendo. Não encurtar a volta.",
b1:"3x12-15/braço | PSE 7-8",b2:"3x10-12/braço | PSE 8-9",b3:"3x8-10/braço | PSE 8-9",dl:"2x12-15/braço | PSE 5-6"},

{id:77,n:"Remada Unilateral na Polia",m:"Dorsais, com o cotovelo rente ao corpo",f:"Costas",eq:"mc1000",
st:["Polia baixa, com o puxador de uma mão. Sente de frente para a MC-1000 com os pés no apoio.","Estenda o braço e deixe o ombro ir à frente. Sinta o alongamento embaixo do braço.","Puxe em direção ao quadril, com o cotovelo raspando no corpo.","Aperte por 1 segundo quando o cotovelo passar da linha das costas.","Volte em 2 a 3 segundos até esticar o braço. Termine um lado e troque."],
t:"Puxar baixo, para o quadril, com o cotovelo rente, dá prioridade aos dorsais. Cotovelo aberto e puxada alta levam o trabalho para o meio das costas.",
e:"Não abrir o cotovelo. Não jogar o tronco para trás. Não subir o ombro em direção à orelha.",
b1:"3x12-15/braço | PSE 7-8",b2:"3x10-12/braço | PSE 8-9",b3:"3x8-10/braço | PSE 8-9",dl:"2x12-15/braço | PSE 5-6"},

{id:78,n:"Flexora Deslizante com Toalha",m:"Isquiotibiais, dobrando o joelho",f:"Pernas",eq:"corporal",
st:["Deite de costas em piso liso, com os calcanhares sobre uma toalha e as pernas estendidas.","Eleve o quadril e mantenha o corpo reto dos ombros aos calcanhares.","Puxe os calcanhares em direção ao glúteo, sem deixar o quadril cair.","Volte em 3 segundos até quase esticar as pernas.","Ficou difícil? Faça só a volta: suba com as pernas dobradas e deslize devagar."],
t:"O stiff treina o posterior pelo quadril. Este treina pelo joelho, que é o que faltava sem a máquina flexora. Quando passar de 15 repetições, faça com uma perna.",
e:"Não deixar o quadril cair na volta. Não prender a respiração. Se der cãibra, diminua a distância.",
b1:"3x8-12 | PSE 7-8",b2:"3x10-15 | PSE 8-9",b3:"3x12-15 | PSE 8-9",dl:"2x8-10 | PSE 5-6"},

// Aparelhos de academia. Não entram em nenhuma ficha: aparecem quando o Coach troca um exercício.
// `passo` é de quantos em quantos quilos a carga sobe.
{id:79,n:"Leg Press 45°",m:"Quadríceps e glúteo",f:"Pernas",eq:"maquina",passo:10,
st:["Encoste as costas e o quadril inteiros no banco. Pés no meio da plataforma, na largura dos ombros.","Empurre um pouco e solte as travas de segurança.","Desça em 3 segundos, com os joelhos indo na direção dos pés.","Pare antes de o quadril desencostar do banco.","Empurre com o pé inteiro, sem travar os joelhos no final. Recoloque as travas ao terminar."],
t:"Desça até onde o quadril continua encostado. Pés mais altos na plataforma puxam mais o glúteo; mais baixos, o quadríceps.",
e:"Não deixar o quadril enrolar embaixo. Não travar os joelhos. Não deixar os joelhos caírem para dentro.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:80,n:"Cadeira Extensora",m:"Quadríceps, isolado",f:"Pernas",eq:"maquina",passo:5,
st:["Ajuste o encosto para o joelho ficar alinhado com o eixo da máquina.","Apoie o rolo logo acima do peito do pé e segure nas alças.","Estenda os joelhos até quase esticar e aperte por 1 segundo.","Volte em 3 segundos até dobrar bem os joelhos."],
t:"A parte de baixo, com o joelho bem dobrado, é a que mais estimula. Não encurte a volta.",
e:"Não tirar o quadril do banco. Não chutar com impulso. Não deixar o peso bater embaixo.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:81,n:"Mesa Flexora",m:"Isquiotibiais, dobrando o joelho",f:"Pernas",eq:"maquina",passo:5,
st:["Deite de bruços com os joelhos logo depois da borda do banco, alinhados com o eixo da máquina.","Apoie o rolo acima do calcanhar e segure nas alças.","Dobre os joelhos trazendo os calcanhares em direção ao glúteo.","Aperte por 1 segundo e volte em 3 segundos até quase esticar."],
t:"Mantenha o quadril colado no banco. Se ele sobe, a carga está alta demais.",
e:"Não levantar o quadril. Não soltar o peso na volta. Não usar impulso.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:82,n:"Supino Reto com Barra",m:"Peito, com ombro e tríceps",f:"Peito",eq:"barra",
st:["Deite com os olhos embaixo da barra e os pés firmes no chão.","Segure um pouco além da largura dos ombros, com o polegar em volta da barra.","Junte as escápulas, tire a barra do suporte e alinhe com os ombros.","Desça em 2 a 3 segundos até tocar de leve no meio do peito.","Empurre de volta até esticar os braços e só então guarde a barra."],
t:"Use as travas de segurança do suporte ou peça ajuda a alguém. Cotovelos a uns 45 graus do corpo poupam os ombros.",
e:"Não quicar a barra no peito. Não abrir os cotovelos em 90 graus. Não treinar pesado sem trava nem ajuda.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:83,n:"Supino na Máquina",m:"Peito, com ombro e tríceps",f:"Peito",eq:"maquina",passo:5,
st:["Ajuste o banco para as alças ficarem na altura do meio do peito.","Encoste as costas e junte as escápulas.","Empurre para a frente até quase esticar os braços.","Volte em 3 segundos, até sentir o peito alongar."],
t:"A máquina dá estabilidade, então dá para chegar perto da falha com segurança.",
e:"Não tirar os ombros do encosto. Não travar os cotovelos com força. Não encurtar a volta.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:84,n:"Remada na Máquina",m:"Dorsais e meio das costas, com o peito apoiado",f:"Costas",eq:"maquina",passo:5,
st:["Ajuste o apoio para o peito ficar firme e os braços esticarem por completo.","Segure nas alças neutras e deixe os ombros irem um pouco à frente.","Puxe os cotovelos para trás, rentes ao corpo.","Aperte por 1 segundo e volte em 3 segundos até esticar os braços."],
t:"Com o peito apoiado, a lombar descansa e o trabalho fica nas costas. Cotovelo rente ao corpo dá prioridade aos dorsais.",
e:"Não desencostar o peito do apoio. Não subir os ombros. Não puxar com as mãos.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:85,n:"Remada Curvada com Barra",m:"Dorsais e meio das costas",f:"Costas",eq:"barra",
st:["Segure a barra na largura dos ombros, com as palmas viradas para o corpo.","Leve o quadril para trás e incline o tronco, com as costas retas e os joelhos levemente dobrados.","Puxe a barra em direção ao umbigo, com os cotovelos rentes.","Aperte por 1 segundo e desça em 2 a 3 segundos até esticar os braços."],
t:"O tronco fica parado do começo ao fim. Se a lombar cansar antes das costas, prefira a remada na máquina.",
e:"Não arredondar as costas. Não levantar o tronco para ajudar. Não puxar em direção ao peito.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:86,n:"Crucifixo na Máquina",m:"Peito, isolado",f:"Peito",eq:"maquina",passo:5,
st:["Ajuste o banco para as alças ficarem na altura do peito.","Encoste as costas e segure as alças com os cotovelos levemente dobrados.","Feche os braços à frente, como num abraço, e aperte por 1 segundo.","Volte em 3 segundos até sentir o peito alongar."],
t:"O ângulo do cotovelo não muda: quem se move é o ombro.",
e:"Não dobrar os cotovelos para empurrar. Não deixar o peso puxar o ombro para trás de uma vez.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:121,n:"Crucifixo no Cross",m:"Peito, isolado",f:"Peito",eq:"maquina",passo:2.5,
st:["Ponha as duas polias um pouco acima dos ombros, com o mesmo peso de cada lado, e segure uma alça em cada mão.","Dê um passo à frente do aparelho, um pé adiante do outro, e incline o tronco de leve, com a coluna reta.","Abra os braços com os cotovelos levemente dobrados, até sentir o peito alongar.","Junte as mãos à frente do peito, como num abraço, e aperte por 1 segundo.","Volte em 3 segundos, sem deixar o peso puxar os braços."],
t:"O cotovelo fica no mesmo ângulo do começo ao fim. Com as polias mais altas, o esforço vai para a parte de baixo do peito; com elas embaixo, para a de cima.",
e:"Não empurrar como num supino. Não balançar o tronco para ajudar. Não deixar as mãos passarem para trás dos ombros.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:87,n:"Crucifixo Inverso na Máquina",m:"Ombro posterior e meio das costas",f:"Ombro",eq:"maquina",passo:5,
st:["Sente de frente para o encosto, com o peito apoiado.","Segure as alças na altura dos ombros, com os braços à frente.","Abra os braços para trás, com os cotovelos levemente dobrados.","Pare na linha do corpo e volte em 3 segundos."],
t:"Use pouca carga e controle a volta. O ombro posterior é pequeno e cansa rápido.",
e:"Não encolher os ombros. Não afastar o peito do apoio. Não jogar o peso.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

{id:88,n:"Desenvolvimento na Máquina",m:"Ombro anterior e lateral, com tríceps",f:"Ombro",eq:"maquina",passo:5,
st:["Ajuste o banco para as alças ficarem na altura das orelhas.","Encoste as costas e firme os pés no chão.","Empurre para cima até quase esticar os braços.","Desça em 3 segundos até as mãos chegarem à altura do queixo."],
t:"Se o ombro incomodar, use a pegada neutra ou desça um pouco menos.",
e:"Não arquear a lombar. Não travar os cotovelos. Não encolher os ombros.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:89,n:"Agachamento no Smith",m:"Quadríceps e glúteo",f:"Pernas",eq:"barra",passo:5,
st:["Apoie a barra no trapézio, nunca no pescoço, e deixe os pés um pouco à frente do corpo.","Gire a barra para soltar das travas.","Desça em 3 segundos, com o peito aberto e os joelhos na direção dos pés.","Vá até a coxa ficar paralela ao chão, ou até onde as costas continuam retas.","Suba empurrando com o pé inteiro. Gire a barra para travar ao terminar."],
t:"Ajuste os limitadores de segurança logo abaixo do ponto mais baixo do movimento.",
e:"Não arredondar as costas embaixo. Não deixar os joelhos caírem para dentro. Não tirar os calcanhares do chão.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

{id:90,n:"Panturrilha em Pé na Máquina",m:"Panturrilha",f:"Pernas",eq:"maquina",passo:5,
st:["Apoie os ombros embaixo das almofadas e a ponta dos pés no degrau.","Desça os calcanhares em 3 segundos, até sentir alongar.","Suba o máximo que conseguir e aperte por 1 segundo.","Mantenha os joelhos quase esticados o tempo todo."],
t:"O alongamento embaixo conta tanto quanto a subida. Faça uma pausa curta no ponto mais baixo.",
e:"Não quicar embaixo. Não dobrar os joelhos para ajudar. Não encurtar o movimento.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

// ── PESO DO CORPO: não precisa de nada ──
{id:91,n:"Flexão de Braço",m:"Peito, com ombro e tríceps",f:"Peito",eq:"corporal",
st:["Mãos no chão, um pouco mais abertas que os ombros. Corpo reto da cabeça aos calcanhares.","Contraia a barriga e o glúteo antes de descer.","Desça em 2 segundos, com os cotovelos a uns 45° do corpo, até o peito quase tocar o chão.","Empurre o chão até quase esticar os braços."],
t:"Ficou fácil? Desça em 4 segundos ou ponha os pés em um degrau.",
e:"Não deixar o quadril cair. Não abrir os cotovelos na linha dos ombros. Não esticar só o pescoço.",
b1:"3x10-12 | PSE 7-8",b2:"3x12-15 | PSE 8-9",b3:"3x15-20 | PSE 8-9",dl:"2x8-12 | PSE 5-6"},
{id:92,n:"Flexão Inclinada",m:"Peito, com ombro e tríceps",f:"Peito",eq:"corporal",
st:["Apoie as mãos em um banco firme, na beira da cama ou em uma mesa que não escorregue.","Ande com os pés para trás até o corpo ficar reto.","Desça em 2 segundos, até o peito chegar perto do apoio.","Empurre até quase esticar os braços."],
t:"Quanto mais alto o apoio, mais leve. Quando fizer 15 com folga, procure um apoio mais baixo.",
e:"Não deixar o quadril cair. Não usar um apoio que desliza.",
b1:"3x10-12 | PSE 7-8",b2:"3x12-15 | PSE 8-9",b3:"3x15-20 | PSE 8-9",dl:"2x8-12 | PSE 5-6"},
{id:93,n:"Agachamento Livre",m:"Quadríceps e glúteo",f:"Pernas",eq:"corporal",
st:["Pés na largura dos ombros, pontas um pouco para fora.","Leve os braços à frente para equilibrar e sente para trás e para baixo.","Desça em 3 segundos, até a coxa ficar paralela ao chão ou até onde as costas continuam retas.","Suba empurrando com o pé inteiro."],
t:"Ficou fácil? Pare 2 segundos embaixo antes de subir.",
e:"Não deixar os joelhos caírem para dentro. Não tirar os calcanhares do chão. Não arredondar as costas.",
b1:"3x12-15 | PSE 7-8",b2:"3x15-20 | PSE 8-9",b3:"3x20-25 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:94,n:"Passada sem Peso",m:"Quadríceps, glúteo e equilíbrio",f:"Pernas",eq:"corporal",
st:["Em pé, dê um passo para trás.","Desça até o joelho de trás quase tocar o chão. O da frente fica na linha do pé.","Empurre com o pé da frente para voltar.","Faça todas de um lado e depois troque."],
t:"Olhe para um ponto fixo à frente. Se precisar, encoste a mão na parede.",
e:"Não bater o joelho no chão. Não deixar o joelho da frente cair para dentro.",
b1:"3x10-12/perna | PSE 7-8",b2:"3x12-15/perna | PSE 8-9",b3:"3x15-20/perna | PSE 8-9",dl:"2x10/perna | PSE 5-6"},
{id:95,n:"Ponte de Glúteo",m:"Glúteo e parte de trás da coxa",f:"Pernas",eq:"corporal",
st:["Deite de costas, joelhos dobrados e pés no chão, perto do quadril.","Contraia o glúteo e suba o quadril até ombro, quadril e joelho ficarem em linha.","Aperte o glúteo por 2 segundos em cima.","Desça devagar, sem encostar de vez no chão."],
t:"Ficou fácil? Faça com uma perna de cada vez.",
e:"Não arquear a lombar em cima. Não empurrar com a ponta do pé.",
b1:"3x12-15 | PSE 7-8",b2:"3x15-20 | PSE 8-9",b3:"3x20-25 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:96,n:"Panturrilha no Degrau",m:"Panturrilha",f:"Pernas",eq:"corporal",
st:["Ponta de um pé no degrau, com a mão na parede ou no corrimão.","Desça o calcanhar em 3 segundos, até sentir alongar.","Suba o máximo que conseguir e aperte por 1 segundo.","Faça todas de um lado e depois troque."],
t:"Uma perna de cada vez já dá bastante carga.",
e:"Não quicar embaixo. Não dobrar o joelho para ajudar.",
b1:"3x12-15/perna | PSE 7-8",b2:"3x15-20/perna | PSE 8-9",b3:"3x20-25/perna | PSE 8-9",dl:"2x12/perna | PSE 5-6"},
{id:97,n:"Elevação de Pernas Deitado",m:"Abdome, parte de baixo",f:"Core",eq:"corporal",
st:["Deite de costas, braços ao lado do corpo e palmas no chão.","Aperte a lombar contra o chão.","Suba as pernas quase esticadas até ficarem na vertical.","Desça em 3 segundos e pare antes de a lombar descolar."],
t:"Se a lombar descolar, dobre os joelhos. Fica mais leve e protege as costas.",
e:"Não descer com embalo. Não prender a respiração.",
b1:"3x8-12 | PSE 7-8",b2:"3x10-15 | PSE 8-9",b3:"3x12-15 | PSE 8-9",dl:"2x8-12 | PSE 5-6"},
{id:98,n:"Abdominal no Chão",m:"Abdome",f:"Core",eq:"corporal",
st:["Deite de costas, joelhos dobrados e pés no chão.","Solte o ar e enrole o tronco, levando as mãos na direção dos joelhos.","Suba até as escápulas saírem do chão e segure 1 segundo.","Desça devagar, uma parte das costas de cada vez."],
t:"Pense em levar as costelas para perto do quadril, não a cabeça para a frente.",
e:"Não puxar o pescoço. Não usar embalo.",
b1:"3x12-15 | PSE 7-8",b2:"3x15-20 | PSE 8-9",b3:"3x20-25 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:99,n:"Flexão Pike",m:"Ombro, com tríceps",f:"Ombro",eq:"corporal",
st:["Mãos e pés no chão, quadril alto, corpo em V invertido.","Olhe para os pés e deixe a cabeça entre os braços.","Dobre os cotovelos e leve a cabeça na direção do chão, um pouco à frente das mãos.","Empurre até quase esticar os braços."],
t:"Quanto mais perto os pés das mãos, mais o ombro trabalha.",
e:"Não bater a cabeça no chão. Não baixar o quadril.",
b1:"3x6-8 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x10-12 | PSE 8-9",dl:"2x6-8 | PSE 5-6"},
{id:100,n:"Flexão Fechada",m:"Tríceps, com peito",f:"Braços",eq:"corporal",
st:["Mãos no chão na largura dos ombros, corpo reto.","Desça em 2 segundos, com os cotovelos raspando nas costelas.","Pare perto do chão e empurre até quase esticar os braços."],
t:"Se for difícil, apoie os joelhos no chão ou as mãos em um banco.",
e:"Não abrir os cotovelos. Não deixar o quadril cair.",
b1:"3x8-12 | PSE 7-8",b2:"3x10-15 | PSE 8-9",b3:"3x12-15 | PSE 8-9",dl:"2x8-10 | PSE 5-6"},
{id:101,n:"Superman com Puxada",m:"Costas e parte de trás do ombro",f:"Costas",eq:"corporal",
st:["Deite de barriga para baixo, com os braços esticados à frente.","Tire o peito e as pernas do chão, pouca altura.","Puxe os cotovelos para trás, como se fechasse uma puxada, e aperte as costas por 2 segundos.","Estique os braços de novo sem encostar no chão."],
t:"Sem elástico nem barra, é o que mais ativa as costas. Com um elástico, a evolução é bem maior.",
e:"Não jogar a cabeça para trás. Não subir com embalo.",
b1:"3x10-15 | PSE 7-8",b2:"3x12-15 | PSE 8-9",b3:"3x15-20 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},

// ── ELÁSTICO: com puxadores e âncora de porta ──
{id:102,n:"Puxada Alta com Elástico",m:"Dorsais, com bíceps",f:"Costas",eq:"elastico",
st:["Prenda o elástico no alto da porta fechada, do lado em que ela não abre para você.","Ajoelhe de frente para a porta, braços esticados para cima.","Puxe os cotovelos para baixo e para trás, até as mãos chegarem ao lado dos ombros.","Volte em 3 segundos, até esticar os braços."],
t:"Para pesar mais, ajoelhe um pouco mais longe da porta ou use um elástico mais forte.",
e:"Não puxar com o tronco. Não usar uma porta que pode abrir.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:103,n:"Remada Sentada com Elástico",m:"Dorsais e meio das costas",f:"Costas",eq:"elastico",
st:["Sente no chão, pernas quase esticadas, elástico passado pela sola dos dois pés.","Tronco reto, braços esticados à frente.","Puxe os cotovelos rente ao corpo até as mãos chegarem à cintura.","Aperte as costas por 1 segundo e volte em 3."],
t:"Para pesar mais, dê uma volta do elástico em cada pé.",
e:"Não arredondar as costas. Confira se o elástico está no meio do pé, para não escapar.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:104,n:"Supino em Pé com Elástico",m:"Peito, com ombro e tríceps",f:"Peito",eq:"elastico",
st:["Prenda o elástico na porta fechada, na altura do peito, e fique de costas para ela.","Um pé à frente, mãos ao lado do peito.","Empurre para a frente até quase esticar os braços, juntando as mãos.","Volte em 3 segundos, até sentir o peito alongar."],
t:"Dê um passo à frente para pesar mais.",
e:"Não arquear a lombar. Não deixar o elástico puxar você de volta.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:105,n:"Agachamento com Elástico",m:"Quadríceps e glúteo",f:"Pernas",eq:"elastico",
st:["Pise no elástico com os dois pés, na largura dos ombros.","Leve os puxadores até a altura dos ombros.","Desça em 3 segundos, com o peito aberto, até a coxa ficar paralela ao chão.","Suba empurrando com o pé inteiro."],
t:"Pés mais abertos deixam o elástico mais curto e mais pesado.",
e:"Não deixar os joelhos caírem para dentro. Não tirar os calcanhares do chão.",
b1:"3x10-12 | PSE 7-8",b2:"3x12-15 | PSE 8-9",b3:"3x15-20 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},
{id:106,n:"Desenvolvimento com Elástico",m:"Ombro, com tríceps",f:"Ombro",eq:"elastico",
st:["Pise no elástico e leve os puxadores até a altura dos ombros.","Contraia a barriga e o glúteo.","Empurre para cima até quase esticar os braços.","Desça em 3 segundos até os ombros."],
t:"Se ficar pesado demais, pise com um pé só.",
e:"Não arquear a lombar. Não empurrar para a frente.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:107,n:"Elevação Lateral com Elástico",m:"Ombro, parte do lado",f:"Ombro",eq:"elastico",
st:["Pise no meio do elástico, com um puxador em cada mão.","Suba os braços para os lados, cotovelos levemente dobrados, até a altura dos ombros.","Segure 1 segundo.","Desça em 3 segundos."],
t:"O elástico pesa mais em cima, que é onde o ombro trabalha mais.",
e:"Não encolher os ombros. Não passar da altura dos ombros.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:108,n:"Rosca com Elástico",m:"Bíceps",f:"Braços",eq:"elastico",
st:["Pise no elástico, palmas viradas para a frente.","Dobre os cotovelos e suba as mãos até os ombros, sem mexer o braço.","Aperte 1 segundo em cima.","Desça em 3 segundos."],
t:"Cotovelos parados ao lado do corpo do começo ao fim.",
e:"Não balançar o tronco. Não levar os cotovelos à frente.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:109,n:"Tríceps na Porta com Elástico",m:"Tríceps",f:"Braços",eq:"elastico",
st:["Prenda o elástico no alto da porta fechada e fique de frente para ela.","Cotovelos colados ao corpo, antebraços na altura da cintura.","Empurre para baixo até esticar os braços.","Volte em 3 segundos, sem mexer os cotovelos."],
t:"Abra um pouco as mãos no fim do movimento para apertar mais.",
e:"Não abrir os cotovelos. Não usar o peso do corpo.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:110,n:"Abertura com Elástico",m:"Parte de trás do ombro e meio das costas",f:"Ombro",eq:"elastico",
st:["Segure o elástico à frente do peito, braços quase esticados.","Abra os braços para os lados até o elástico chegar perto do peito.","Aperte as escápulas por 1 segundo.","Volte em 3 segundos."],
t:"Mãos mais próximas deixam o elástico mais pesado.",
e:"Não encolher os ombros. Não dobrar os cotovelos.",
b1:"3x15-20 | PSE 7-8",b2:"3x12-15 | PSE 8-9",b3:"3x10-12 | PSE 8-9",dl:"2x15-20 | PSE 5-6"},
{id:111,n:"Stiff com Elástico",m:"Parte de trás da coxa e glúteo",f:"Pernas",eq:"elastico",
st:["Pise no elástico, pés na largura do quadril, puxadores ao lado das pernas.","Leve o quadril para trás, costas retas e joelhos quase esticados.","Desça até sentir a parte de trás da coxa alongar.","Suba empurrando o quadril para a frente e aperte o glúteo."],
t:"Para pesar mais, segure o elástico mais perto dos pés.",
e:"Não arredondar as costas. Não transformar em agachamento.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},

// ── KETTLEBELL ──
{id:112,n:"Swing com Kettlebell",m:"Glúteo e parte de trás da coxa",f:"Pernas",eq:"kettlebell",passo:4,
st:["Pés um pouco além da largura dos ombros, kettlebell nas duas mãos.","Leve o quadril para trás e deixe o peso passar entre as pernas, com as costas retas.","Empurre o quadril para a frente com força. O peso sobe sozinho até a altura do peito.","Deixe descer e emende a próxima."],
t:"A força vem do quadril. Os braços só seguram.",
e:"Não agachar. Não puxar com os braços. Não arredondar as costas.",
b1:"3x12-15 | PSE 7-8",b2:"3x15-20 | PSE 8-9",b3:"3x20-25 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},
{id:113,n:"Agachamento Goblet com Kettlebell",m:"Quadríceps e glúteo",f:"Pernas",eq:"kettlebell",passo:4,
st:["Segure o kettlebell pelas laterais da alça, junto do peito.","Pés na largura dos ombros, pontas um pouco para fora.","Desça em 3 segundos, com os cotovelos por dentro dos joelhos.","Suba empurrando com o pé inteiro."],
t:"O peso à frente ajuda a manter o peito aberto.",
e:"Não deixar os joelhos caírem para dentro. Não arredondar as costas.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:114,n:"Remada com Kettlebell",m:"Dorsais e meio das costas",f:"Costas",eq:"kettlebell",passo:4,
st:["Um pé à frente, a mão do mesmo lado apoiada na coxa, costas retas.","Kettlebell na outra mão, braço esticado.","Puxe o cotovelo para trás, rente ao corpo, até a altura do quadril.","Desça em 3 segundos. Troque de lado ao terminar."],
t:"Pense em levar o cotovelo ao bolso de trás.",
e:"Não girar o tronco. Não puxar com o bíceps.",
b1:"3x12-15/braço | PSE 7-8",b2:"3x10-12/braço | PSE 8-9",b3:"3x8-10/braço | PSE 8-9",dl:"2x12-15/braço | PSE 5-6"},
{id:115,n:"Desenvolvimento com Kettlebell",m:"Ombro, com tríceps",f:"Ombro",eq:"kettlebell",passo:4,
st:["Kettlebell na altura do ombro, apoiado no antebraço, punho reto.","Contraia a barriga e o glúteo.","Empurre para cima até quase esticar o braço.","Desça em 3 segundos. Troque de lado ao terminar."],
t:"Feche a outra mão com força. Ajuda a firmar o corpo.",
e:"Não dobrar o punho para trás. Não inclinar o tronco para o lado.",
b1:"3x8-12/braço | PSE 7-8",b2:"3x8-10/braço | PSE 8-9",b3:"3x6-8/braço | PSE 8-9",dl:"2x8-12/braço | PSE 5-6"},

// ── HALTERES SEM BANCO ──
{id:116,n:"Supino no Chão com Halteres",m:"Peito e tríceps",f:"Peito",eq:"halter",
st:["Deite no chão, joelhos dobrados, um halter em cada mão.","Braços para cima, halteres na linha do peito.","Desça em 3 segundos, até os cotovelos encostarem de leve no chão.","Empurre para cima até quase esticar os braços."],
t:"O chão limita a descida e protege o ombro.",
e:"Não bater os cotovelos no chão. Não abrir os cotovelos na linha dos ombros.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},
{id:117,n:"Remada Curvada com Halteres",m:"Dorsais e meio das costas",f:"Costas",eq:"halter",
st:["Um halter em cada mão, joelhos um pouco dobrados.","Incline o tronco levando o quadril para trás, costas retas.","Puxe os cotovelos para trás, rente ao corpo, até os halteres chegarem à cintura.","Desça em 3 segundos até esticar os braços."],
t:"Mantenha o tronco parado. Se ele sobe, a carga está alta.",
e:"Não arredondar as costas. Não puxar com embalo.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},
{id:118,n:"Desenvolvimento em Pé",m:"Ombro, com tríceps",f:"Ombro",eq:"halter",passo:2,
st:["Em pé, halteres na altura dos ombros.","Contraia a barriga e o glúteo.","Empurre para cima até quase esticar os braços.","Desça em 3 segundos até os ombros."],
t:"Um pé um pouco à frente do outro dá mais firmeza.",
e:"Não arquear a lombar. Não usar as pernas para dar impulso.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},
{id:119,n:"Tríceps Francês em Pé",m:"Tríceps, cabeça longa",f:"Braços",eq:"halter",
st:["Um halter em uma mão, braço esticado acima da cabeça.","Dobre só o cotovelo e desça o halter atrás da cabeça em 3 segundos.","Estique o braço sem mexer o cotovelo.","Troque de lado ao terminar."],
t:"Com a outra mão, segure o cotovelo que trabalha para ele não abrir.",
e:"Não arquear a lombar. Não deixar o cotovelo cair para o lado.",
b1:"3x12-15/braço | PSE 7-8",b2:"3x10-12/braço | PSE 8-9",b3:"3x8-10/braço | PSE 8-9",dl:"2x12-15/braço | PSE 5-6"},

// ── CARDIO ────────────────────────────────────────────────────────
// Uma vez só, pelo tempo: "1x20-25 min". A série guarda `minutos` e, quando faz sentido, `km`; `reps` e `carga` ficam em 0.
// O tempo de cada pessoa sai de `minutosDeCardio`, em perfil.js. `km:false`: não há distância para anotar.
{id:122,n:"Caminhada na Esteira",m:"Cardio leve, glúteos e panturrilhas",f:"Cardio",eq:"cardio",
st:["Prenda a chave de segurança na roupa e comece devagar.","Suba a inclinação para 5 a 10% e ajuste a velocidade até o esforço da ficha.","Tronco alto, ombros soltos e olhar à frente. Solte o corrimão.","Passos curtos, pisando com o pé embaixo do corpo.","Nos últimos 3 minutos, zere a inclinação e diminua o ritmo."],
t:"Inclinação vale mais que velocidade: o coração acelera e o joelho quase não sente.",
e:"Não se pendurar no corrimão: ele tira o esforço das pernas. Não descer com a esteira andando.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:123,n:"Corrida na Esteira",m:"Cardio forte, pernas inteiras",f:"Cardio",eq:"cardio",
st:["Caminhe por 3 a 5 minutos antes de correr.","Deixe a inclinação em 1% e suba a velocidade aos poucos.","Tronco alto, levemente à frente, com os cotovelos dobrados a 90°.","Passos curtos e rápidos, com o pé caindo embaixo do quadril.","Termine com 3 minutos de caminhada."],
t:"Se não consegue falar uma frase curta, diminua: o treino rende mais no ritmo que dura.",
e:"Não aterrissar com o pé muito à frente do corpo. Pare se sentir dor no peito, tontura ou falta de ar fora do normal.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:124,n:"Bicicleta Ergométrica",m:"Cardio sem impacto, coxas",f:"Cardio",eq:"cardio",
st:["Ajuste o banco na altura do quadril, em pé ao lado da bicicleta.","Com o pedal embaixo, o joelho fica quase esticado.","Coluna reta, ombros soltos e mãos leves no guidão.","Pedale redondo e ajuste a carga até o esforço da ficha.","Termine com 2 minutos sem carga."],
t:"Suba a carga até sentir as pernas empurrando, sem o quadril balançar no banco.",
e:"Não pedalar com o banco baixo: ele aperta o joelho. Não curvar as costas sobre o guidão.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:125,n:"Bicicleta Horizontal",m:"Cardio sem impacto, com apoio nas costas",f:"Cardio",eq:"cardio",
st:["Ajuste o banco até o joelho ficar quase esticado no ponto mais longe.","Encoste as costas inteiras no encosto.","Segure as alças ao lado do banco, sem apertar.","Empurre o pedal com o meio do pé, em ritmo constante.","Ajuste a carga até o esforço da ficha."],
t:"É a bicicleta mais confortável para a lombar: as costas ficam apoiadas o tempo todo.",
e:"Não travar o joelho quando a perna estica. Não escorregar o quadril para a frente.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:126,n:"Bicicleta de Spinning",m:"Cardio forte, coxas e glúteos",f:"Cardio",eq:"cardio",
st:["Banco na altura do quadril e guidão na mesma altura ou um pouco acima.","Prenda bem os pés e comece com pouca carga.","Incline o tronco a partir do quadril, com a coluna reta.","Gire a carga até o esforço da ficha, sem perder o ritmo.","Para parar, diminua o ritmo antes: a roda não para sozinha."],
t:"Com pouca carga o pedal corre sozinho. Ponha carga suficiente para sentir a perna empurrar.",
e:"Não tirar o pé com a roda girando. Não arredondar as costas nem apoiar o peso nas mãos.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:127,n:"Bicicleta de Ar",m:"Cardio forte, corpo inteiro",f:"Cardio",eq:"cardio",km:false,
st:["Ajuste o banco na altura do quadril.","Pés no meio dos pedais e mãos nas alavancas, com a palma para dentro.","Empurre com um braço enquanto puxa com o outro, junto com as pernas.","Tronco alto e barriga firme, sem balançar.","Quanto mais rápido, mais pesada ela fica: ache o seu ritmo."],
t:"Comece mais devagar do que parece certo. O ar pesa cada vez mais.",
e:"Não jogar o tronco de um lado para o outro. Não prender a respiração.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:128,n:"Elíptico",m:"Cardio sem impacto, corpo inteiro",f:"Cardio",eq:"cardio",km:false,
st:["Suba segurando nas alças fixas e comece a pedalar para a frente.","Pés inteiros apoiados nos pedais.","Segure as alavancas e empurre e puxe junto com as pernas.","Tronco alto, sem se apoiar no painel.","Ajuste a carga até o esforço da ficha."],
t:"Empurre pelo calcanhar para usar mais o glúteo e poupar o joelho.",
e:"Não ficar na ponta dos pés. Não se debruçar sobre o painel.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:129,n:"Simulador de Escada",m:"Cardio forte, glúteos e coxas",f:"Cardio",eq:"cardio",km:false,
st:["Comece na velocidade mais baixa, com as mãos leves no corrimão.","Pise com o pé inteiro no degrau.","Suba empurrando o degrau para baixo, com o tronco alto.","Mantenha passos completos, sem pular degraus.","Aumente a velocidade até o esforço da ficha."],
t:"Solte o corrimão quando se sentir firme: o esforço volta para as pernas.",
e:"Não se pendurar no corrimão nem subir só na ponta dos pés.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:130,n:"Remo Ergômetro",m:"Cardio forte, costas e pernas",f:"Cardio",eq:"cardio",
st:["Prenda os pés com a fita no peito do pé e segure a barra com os braços esticados.","Comece empurrando com as pernas, com as costas retas.","Com as pernas quase esticadas, incline o tronco um pouco para trás.","Só então puxe a barra até embaixo do peito.","Volte na ordem contrária: braços, tronco e pernas."],
t:"A força vem das pernas. A volta dura o dobro da puxada.",
e:"Não arredondar a lombar na frente. Não puxar com os braços antes de esticar as pernas.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:131,n:"Ski Ergômetro",m:"Cardio forte, dorsais e abdômen",f:"Cardio",eq:"cardio",km:false,
st:["De pé, pés na largura do quadril, segure as alças acima da cabeça.","Puxe as alças para baixo com os braços quase esticados.","Dobre um pouco os joelhos e leve o quadril para trás, com a coluna reta.","Termine com as mãos ao lado das coxas.","Suba de volta com calma até esticar o corpo."],
t:"Comece a puxada pela barriga e pelas costas; os braços só acompanham.",
e:"Não arredondar as costas na descida. Não transformar a puxada em agachamento.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:132,n:"Bicicleta de Braço",m:"Cardio sem usar as pernas, costas e ombros",f:"Cardio",eq:"cardio",km:false,
st:["Sente com o eixo dos pedais na altura do ombro.","Ajuste a distância até o cotovelo ficar quase esticado no ponto mais longe.","Segure as manoplas sem apertar, com os pés no chão.","Gire em ritmo constante, empurrando e puxando.","Na metade do tempo, gire para o outro lado."],
t:"É a melhor saída quando o joelho ou o pé não podem trabalhar.",
e:"Não encolher os ombros nem balançar o tronco.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:133,n:"Pular Corda",m:"Cardio forte, panturrilhas",f:"Cardio",eq:"cardio",km:false,
st:["Pise no meio da corda: os cabos devem chegar perto das axilas.","Cotovelos junto do corpo; quem gira a corda são os punhos.","Salte baixo, 2 a 3 cm, com os joelhos soltos.","Caia na frente do pé, sem barulho.","Alterne 1 minuto pulando e 30 segundos parado, até fechar o tempo."],
t:"Conte o tempo todo, com as pausas. Elas fazem parte do treino.",
e:"Não saltar alto nem cair com o joelho travado. Prefira piso de madeira ou borracha.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:134,n:"Caminhada ao Ar Livre",m:"Cardio leve, pernas inteiras",f:"Cardio",eq:"cardio",
st:["Use tênis firme e comece devagar por 3 minutos.","Aperte o passo até a respiração acelerar.","Tronco alto, olhar à frente e braços balançando.","Se houver subida no caminho, use: ela troca velocidade por força.","Diminua o ritmo nos últimos 3 minutos."],
t:"O ritmo certo é aquele em que dá para conversar, mas não para cantar.",
e:"Não caminhar arrastando os pés nem olhando para o celular.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:135,n:"Corrida ao Ar Livre",m:"Cardio forte, pernas inteiras",f:"Cardio",eq:"cardio",
st:["Caminhe por 5 minutos antes de correr.","Comece num ritmo em que dá para falar frases curtas.","Tronco alto, levemente à frente, com os ombros soltos.","Passos curtos, com o pé caindo embaixo do quadril.","Termine com 5 minutos de caminhada."],
t:"Se cansar cedo, alterne: 2 minutos correndo e 1 caminhando. Conta do mesmo jeito.",
e:"Não aumentar o tempo e o ritmo na mesma semana. Pare se sentir dor no peito, tontura ou falta de ar fora do normal.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:136,n:"Pedalada ao Ar Livre",m:"Cardio sem impacto, coxas",f:"Cardio",eq:"cardio",
st:["Banco na altura do quadril e capacete preso.","Comece leve por 5 minutos.","Coluna reta, cotovelos soltos e mãos firmes no guidão.","Troque a marcha para manter o pedal girando no mesmo ritmo.","Volte à marcha leve nos últimos minutos."],
t:"Marcha leve e pedal rápido cansam menos o joelho que marcha pesada.",
e:"Não pedalar com o banco baixo. Não travar os cotovelos.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:137,n:"Polichinelo",m:"Cardio sem aparelho, corpo inteiro",f:"Cardio",eq:"cardio",km:false,
st:["De pé, pés juntos e braços ao lado do corpo.","Salte abrindo as pernas e subindo os braços pelos lados.","Volte à posição inicial em outro salto baixo.","Joelhos sempre um pouco dobrados.","Alterne 40 segundos de salto e 20 de marcha no lugar, até fechar o tempo."],
t:"Sem poder saltar, abra uma perna de cada vez, dando um passo para o lado.",
e:"Não cair com o joelho para dentro nem com o calcanhar batendo no chão.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

{id:138,n:"Esporte",m:"Futebol, natação, luta ou dança",f:"Cardio",eq:"cardio",km:false,
st:["Escolha o que você gosta: futebol, natação, tênis, luta, dança.","Aqueça 5 minutos no ritmo de uma caminhada rápida.","Comece leve e suba o ritmo aos poucos.","Descanse um pouco quando não conseguir mais falar.","Anote só o tempo em que você se mexeu, sem as pausas longas."],
t:"O melhor cardio é o que você não falta. Marque com alguém e o dia fica garantido.",
e:"Não entrar frio nem dar o máximo no começo. Evite na véspera do treino de pernas.",
b1:"1x20-25 min | PSE 5-6",b2:"1x20-25 min | PSE 6-7",b3:"1x20-25 min | PSE 5-6",dl:"1x15-20 min | PSE 3-4"},

// ── MÁQUINAS DA BASE: só entram para quem cadastrou a máquina (js/maquinas.js) ou treina em academia completa ──
{id:139,n:"Supino Inclinado na Máquina",m:"Peito, parte de cima, com ombro e tríceps",f:"Peito",eq:"maquina",passo:5,
st:["Ajuste o banco para as alças ficarem na altura da parte de cima do peito.","Encoste as costas, junte as escápulas e firme os pés.","Empurre para cima e à frente até quase esticar os braços.","Volte em 3 segundos, até sentir o peito alongar."],
t:"Cotovelos um pouco abaixo da linha dos ombros deixam o trabalho no peito e poupam o ombro.",
e:"Não tirar os ombros do encosto. Não arquear a lombar. Não travar os cotovelos.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},
{id:140,n:"Puxada na Máquina",m:"Dorsais, com bíceps",f:"Costas",eq:"maquina",passo:5,
st:["Ajuste o apoio para as coxas ficarem presas e sente com o tronco reto.","Segure as alças com os braços esticados acima da cabeça.","Puxe os cotovelos para baixo, em direção às costelas.","Aperte por 1 segundo e volte em 3 segundos até esticar os braços."],
t:"Pense em levar o cotovelo para baixo, não a mão. É isso que põe o trabalho nos dorsais.",
e:"Não jogar o tronco para trás. Não encolher os ombros embaixo. Não encurtar a volta.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},
{id:141,n:"Remada Cavalinho",m:"Dorsais e meio das costas",f:"Costas",eq:"maquina",passo:5,
st:["Fique com a barra entre os pés e segure o puxador com os braços esticados.","Leve o quadril para trás e incline o tronco, com as costas retas e os joelhos levemente dobrados.","Puxe o puxador em direção à barriga, com os cotovelos rentes ao corpo.","Aperte por 1 segundo e desça em 3 segundos até esticar os braços."],
t:"Se a sua máquina tem apoio para o peito, use: a lombar descansa e o tronco não balança.",
e:"Não arredondar as costas. Não levantar o tronco para ajudar. Não puxar com impulso.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},
{id:142,n:"Barra Fixa Assistida",m:"Dorsais, com bíceps",f:"Costas",eq:"corporal",
st:["Escolha a ajuda: quanto mais peso na máquina, mais leve fica.","Segure a barra um pouco além dos ombros e apoie os joelhos na almofada.","Puxe os cotovelos para baixo até o queixo passar da barra.","Desça em 3 segundos, até esticar os braços."],
t:"Quando passar de 12 repetições, diminua a ajuda. É o melhor caminho até a barra fixa sem apoio.",
e:"Não balançar o quadril. Não soltar o corpo na descida. Não encolher os ombros.",
b1:"3x8-12 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x6-10 | PSE 8-9",dl:"2x8-10 | PSE 5-6"},
{id:143,n:"Paralelas Assistidas",m:"Peito e tríceps",f:"Peito",eq:"corporal",
st:["Escolha a ajuda: quanto mais peso na máquina, mais leve fica.","Segure as barras, apoie os joelhos na almofada e estique os braços.","Incline o tronco um pouco à frente e desça em 3 segundos.","Pare com os cotovelos a 90 graus e empurre até quase esticar os braços."],
t:"Tronco inclinado trabalha mais o peito; tronco reto, mais o tríceps.",
e:"Não descer além de 90 graus. Não abrir os cotovelos. Não encolher os ombros.",
b1:"3x8-12 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x6-10 | PSE 8-9",dl:"2x8-10 | PSE 5-6"},
{id:144,n:"Agachamento no Hack",m:"Quadríceps e glúteo",f:"Pernas",eq:"maquina",passo:10,
st:["Encoste as costas e o quadril no apoio, com os ombros embaixo das almofadas.","Pés no meio da plataforma, na largura dos ombros. Solte as travas.","Desça em 3 segundos, com os joelhos na direção dos pés.","Pare antes de o quadril desencostar e suba empurrando com o pé inteiro."],
t:"Pés mais baixos na plataforma puxam o quadríceps; mais altos, o glúteo.",
e:"Não tirar o quadril do apoio. Não deixar os joelhos caírem para dentro. Não travar os joelhos em cima.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},
{id:145,n:"Cadeira Flexora",m:"Isquiotibiais, dobrando o joelho",f:"Pernas",eq:"maquina",passo:5,
st:["Ajuste o encosto para o joelho ficar alinhado com o eixo da máquina.","Ponha os tornozelos em cima do rolo e prenda as coxas com a almofada.","Dobre os joelhos, levando os calcanhares para baixo do banco.","Aperte por 1 segundo e volte em 3 segundos até quase esticar."],
t:"Sentado, o posterior trabalha mais alongado do que na mesa. Aproveite a volta inteira.",
e:"Não tirar o quadril do banco. Não soltar o peso na volta. Não travar os joelhos.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:146,n:"Cadeira Abdutora",m:"Glúteo, na lateral do quadril",f:"Pernas",eq:"maquina",passo:5,
st:["Sente com as costas apoiadas e os joelhos encostados por dentro das almofadas.","Segure nas alças e deixe os pés relaxados nos apoios.","Abra as pernas empurrando com os joelhos, até onde der sem balançar.","Segure 1 segundo e feche em 3 segundos, sem deixar o peso bater."],
t:"Incline o tronco um pouco à frente para sentir mais o glúteo.",
e:"Não abrir com impulso. Não empurrar com os pés. Não soltar o peso na volta.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:147,n:"Cadeira Adutora",m:"Parte de dentro das coxas",f:"Pernas",eq:"maquina",passo:5,
st:["Ajuste a abertura até sentir um alongamento leve, sem dor.","Sente com as costas apoiadas e os joelhos encostados nas almofadas.","Feche as pernas até as almofadas quase se tocarem.","Aperte por 1 segundo e abra em 3 segundos."],
t:"Comece com pouca abertura e aumente aos poucos: essa região estira fácil.",
e:"Não abrir de uma vez. Não usar carga alta no começo. Não tirar as costas do encosto.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:148,n:"Elevação Pélvica na Máquina",m:"Glúteos, com o posterior da coxa",f:"Pernas",eq:"maquina",passo:10,
st:["Apoie as costas na almofada, na altura das escápulas, e ponha o cinto ou o rolo na dobra do quadril.","Pés na largura dos ombros, com as canelas retas quando o quadril estiver em cima.","Empurre o chão com o pé inteiro e suba até o corpo ficar reto dos ombros aos joelhos.","Aperte o glúteo por 1 segundo e desça em 3 segundos."],
t:"Queixo perto do peito durante a subida ajuda a não cavar a lombar.",
e:"Não passar da linha reta em cima. Não empurrar com a ponta dos pés. Não soltar o quadril na descida.",
b1:"3x10-12 | PSE 7-8",b2:"3x8-10 | PSE 8-9",b3:"3x6-8 | PSE 8-9",dl:"2x10-12 | PSE 5-6"},
{id:149,n:"Coice na Máquina",m:"Glúteo, uma perna de cada vez",f:"Pernas",eq:"maquina",passo:5,
st:["Apoie o peito na almofada, segure as alças e ponha um pé na plataforma.","Mantenha as costas retas e o quadril de frente para a máquina.","Empurre a plataforma para trás com o calcanhar, até a perna quase esticar.","Aperte o glúteo por 1 segundo e volte em 3 segundos. Depois troque de perna."],
t:"Quem se move é o quadril. Se a lombar cava no fim, diminua a carga e a amplitude.",
e:"Não arquear a lombar. Não girar o quadril. Não chutar com impulso.",
b1:"3x12-15/perna | PSE 7-8",b2:"3x10-12/perna | PSE 8-9",b3:"3x8-10/perna | PSE 8-9",dl:"2x12-15/perna | PSE 5-6"},
{id:150,n:"Panturrilha Sentado na Máquina",m:"Panturrilha, a parte de baixo",f:"Pernas",eq:"maquina",passo:5,
st:["Sente, ponha a ponta dos pés no degrau e a almofada em cima das coxas, perto dos joelhos.","Solte a trava e desça os calcanhares em 3 segundos, até sentir alongar.","Suba o máximo que conseguir.","Aperte por 1 segundo em cima."],
t:"Com o joelho dobrado, o trabalho vai para o sóleo, que fica embaixo da panturrilha. Completa a versão em pé.",
e:"Não quicar embaixo. Não encurtar a subida. Não puxar a almofada com as mãos.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:151,n:"Rosca Scott na Máquina",m:"Bíceps",f:"Braços",eq:"maquina",passo:2.5,
st:["Ajuste o banco para os braços apoiarem inteiros na almofada, com as axilas na borda.","Segure as alças com as palmas para cima.","Dobre os cotovelos até as mãos chegarem perto dos ombros.","Aperte por 1 segundo e volte em 3 segundos até quase esticar."],
t:"Não solte embaixo: com o braço quase esticado é que o bíceps mais trabalha aqui.",
e:"Não tirar os braços da almofada. Não esticar de uma vez. Não jogar o tronco para trás.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:152,n:"Tríceps na Máquina",m:"Tríceps, com ajuda do peito",f:"Braços",eq:"maquina",passo:5,
st:["Ajuste o banco para as alças ficarem ao lado do corpo, com os cotovelos dobrados.","Encoste as costas e deixe os ombros baixos.","Empurre as alças para baixo até quase esticar os braços.","Aperte por 1 segundo e volte em 3 segundos."],
t:"Cotovelos apontando para trás, rentes ao corpo, deixam o esforço no tríceps.",
e:"Não encolher os ombros. Não abrir os cotovelos. Não subir além de 90 graus.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:153,n:"Elevação Lateral na Máquina",m:"Ombro lateral",f:"Ombro",eq:"maquina",passo:2.5,
st:["Ajuste o banco para os ombros ficarem alinhados com o eixo da máquina.","Encoste os braços nas almofadas, com os cotovelos dobrados.","Suba os cotovelos para os lados até a altura dos ombros.","Segure 1 segundo e desça em 3 segundos."],
t:"Empurre com o cotovelo, não com a mão. O ombro lateral trabalha mais assim.",
e:"Não encolher os ombros. Não passar da altura dos ombros. Não balançar o tronco.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:154,n:"Abdominal na Máquina",m:"Abdômen",f:"Core",eq:"maquina",passo:5,
st:["Sente com as costas apoiadas e segure as alças ao lado da cabeça.","Solte o ar e enrole o tronco para a frente, levando as costelas em direção ao quadril.","Aperte a barriga por 1 segundo.","Volte em 3 segundos, sem deixar o peso bater."],
t:"O movimento é curto: enrole a coluna em vez de dobrar o quadril.",
e:"Não puxar com os braços. Não prender a respiração. Não usar impulso.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:155,n:"Extensão Lombar no Banco 45°",m:"Lombar, glúteo e posterior da coxa",f:"Pernas",eq:"corporal",
st:["Ajuste a almofada para ficar logo abaixo da dobra do quadril e prenda os calcanhares.","Cruze os braços no peito e deixe o corpo reto.","Desça o tronco em 3 segundos, dobrando só o quadril, com as costas retas.","Suba apertando o glúteo, até o corpo ficar reto de novo."],
t:"Ficou fácil? Segure uma anilha junto ao peito.",
e:"Não passar da linha reta em cima. Não arredondar as costas. Não subir com impulso.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"},
{id:156,n:"Pullover na Máquina",m:"Dorsais, isolado",f:"Costas",eq:"maquina",passo:5,
st:["Ajuste o banco para os ombros ficarem alinhados com o eixo da máquina.","Prenda o cinto, segure a barra e deixe os braços subirem acima da cabeça.","Leve os cotovelos para baixo e à frente, num arco, até a barra chegar perto da barriga.","Aperte por 1 segundo e volte em 3 segundos, até sentir as costas alongarem."],
t:"É dos poucos exercícios que trabalham os dorsais sem cansar o bíceps. Empurre com os cotovelos.",
e:"Não tirar as costas do encosto. Não dobrar mais os cotovelos para ajudar. Não soltar o peso em cima.",
b1:"3x12-15 | PSE 7-8",b2:"3x10-12 | PSE 8-9",b3:"3x8-10 | PSE 8-9",dl:"2x12-15 | PSE 5-6"}
];

const BASE="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";
const EX_IMGS={
  79:BASE+"Leg_Press/0.jpg",
  80:BASE+"Leg_Extensions/0.jpg",
  81:BASE+"Lying_Leg_Curls/0.jpg",
  82:BASE+"Barbell_Bench_Press_-_Medium_Grip/0.jpg",
  83:BASE+"Machine_Bench_Press/0.jpg",
  84:BASE+"Leverage_Iso_Row/0.jpg",
  85:BASE+"Bent_Over_Barbell_Row/0.jpg",
  86:BASE+"Butterfly/0.jpg",
  87:BASE+"Reverse_Machine_Flyes/0.jpg",
  88:BASE+"Machine_Shoulder_Military_Press/0.jpg",
  89:BASE+"Smith_Machine_Squat/0.jpg",
  90:BASE+"Standing_Calf_Raises/0.jpg",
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

Object.assign(EX_IMGS,{
  120:BASE+"Barbell_Hip_Thrust/0.jpg",121:BASE+"Cable_Crossover/0.jpg",
  // Cardio: a figura parada, só para quem não consegue ver o 3D. É o próprio boneco, desenhado uma vez
  139:"videos/maquinas/139-1.webp",140:"videos/maquinas/140-1.webp",141:"videos/maquinas/141-1.webp",142:"videos/maquinas/142-1.webp",143:"videos/maquinas/143-1.webp",144:"videos/maquinas/144-1.webp",145:"videos/maquinas/145-1.webp",146:"videos/maquinas/146-1.webp",147:"videos/maquinas/147-1.webp",148:"videos/maquinas/148-1.webp",149:"videos/maquinas/149-1.webp",150:"videos/maquinas/150-1.webp",151:"videos/maquinas/151-1.webp",152:"videos/maquinas/152-1.webp",153:"videos/maquinas/153-1.webp",154:"videos/maquinas/154-1.webp",155:"videos/maquinas/155-1.webp",156:"videos/maquinas/156-1.webp",// o próprio boneco, desenhado uma vez
  122:"videos/cardio/122-1.webp",123:"videos/cardio/123-1.webp",124:"videos/cardio/124-1.webp",125:"videos/cardio/125-1.webp",126:"videos/cardio/126-1.webp",127:"videos/cardio/127-1.webp",128:"videos/cardio/128-1.webp",129:"videos/cardio/129-1.webp",130:"videos/cardio/130-1.webp",131:"videos/cardio/131-1.webp",132:"videos/cardio/132-1.webp",133:"videos/cardio/133-1.webp",134:"videos/cardio/134-1.webp",135:"videos/cardio/135-1.webp",136:"videos/cardio/136-1.webp",137:"videos/cardio/137-1.webp",138:"videos/cardio/138-1.webp",
  27:BASE+"Goblet_Squat/0.jpg",36:BASE+"Barbell_Hip_Thrust/0.jpg",42:BASE+"Cable_Crunch/0.jpg",44:BASE+"Dumbbell_Rear_Lunge/0.jpg",
  51:BASE+"Bent-Arm_Dumbbell_Pullover/0.jpg",52:BASE+"Cable_Rope_Overhead_Triceps_Extension/0.jpg",53:BASE+"Hammer_Curls/0.jpg",54:BASE+"Side_Lateral_Raise/0.jpg",
  76:BASE+"One_Arm_Lat_Pulldown/0.jpg",77:BASE+"Seated_One-arm_Cable_Pulley_Rows/0.jpg",78:BASE+"Platform_Hamstring_Slides/1.jpg"
});

Object.assign(EX_IMGS,{
  91:BASE+"Pushups/0.jpg",92:BASE+"Incline_Push-Up/0.jpg",93:BASE+"Bodyweight_Squat/0.jpg",
  94:BASE+"Bodyweight_Walking_Lunge/0.jpg",95:BASE+"Butt_Lift_Bridge/0.jpg",96:BASE+"Standing_Calf_Raises/0.jpg",
  97:BASE+"Flat_Bench_Lying_Leg_Raise/0.jpg",98:BASE+"Crunches/0.jpg",99:BASE+"Handstand_Push-Ups/0.jpg",
  100:BASE+"Push-Ups_-_Close_Triceps_Position/0.jpg",101:BASE+"Superman/0.jpg",102:BASE+"Kneeling_High_Pulley_Row/0.jpg",
  103:BASE+"Seated_Cable_Rows/0.jpg",104:BASE+"Standing_Cable_Chest_Press/0.jpg",105:BASE+"Squats_-_With_Bands/0.jpg",
  106:BASE+"Shoulder_Press_-_With_Bands/0.jpg",107:BASE+"Lateral_Raise_-_With_Bands/0.jpg",108:BASE+"Standing_Biceps_Cable_Curl/0.jpg",
  109:BASE+"Triceps_Pushdown/0.jpg",110:BASE+"Band_Pull_Apart/0.jpg",111:BASE+"Band_Good_Morning/0.jpg",
  112:BASE+"One-Arm_Kettlebell_Swings/0.jpg",113:BASE+"Goblet_Squat/0.jpg",114:BASE+"One-Arm_Kettlebell_Row/0.jpg",
  115:BASE+"One-Arm_Kettlebell_Push_Press/0.jpg",116:BASE+"Dumbbell_Floor_Press/0.jpg",117:BASE+"Bent_Over_Two-Dumbbell_Row/0.jpg",
  118:BASE+"Standing_Dumbbell_Press/0.jpg",119:BASE+"Standing_One-Arm_Dumbbell_Triceps_Extension/0.jpg"
});

// ── FICHAS ────────────────────────────────────────────────────────
// Ids na ordem de execução. O mesmo movimento pode entrar em várias fichas, e o
// histórico é um só. Nenhum exercício passa de 3 séries, em nenhum bloco.
// Critérios e fontes em PROJETO.md, seção "Como as fichas foram montadas".
const FICHAS={
  "Superiores 1":[1,2,4,3,52,15],
  "Superiores 2":[7,76,8,10,11,12],
  "Superiores 3":[7,13,77,15,18,5],
  "Inferiores":[19,27,21,78,23,24],
  "Bônus":[25,26],
  "Full Body A":[27,7,1,21,77,15,52,24],
  "Full Body B":[19,76,2,8,78,18,11,23],
  "Full Body C":[44,26,4,10,13,15,53,42],
  "Foco Peito":[2,1,4,3,15],
  "Foco Costas":[25,76,8,10,16],
  "Foco Pernas":[19,27,21,78,23],
  "Foco Ombros":[7,13,77,15,18],
  "Foco Braços":[52,11,5,12,53]
};
// Treino anterior a esta data seguiu outra ficha: não se cobra dele a atual.
let FICHAS_DESDE=new Date(2026,11,23).getTime();
// Até 2026 cada ficha tinha cópias com id próprio. Séries antigas gravadas com
// esses ids são levadas para o movimento de origem. Não reutilize nenhum deles.
const CLONE_TO_BASE={28:21,29:1,30:7,31:13,32:15,33:5,34:24,35:19,37:2,38:8,39:16,40:11,41:23,43:20,45:4,46:26,47:14,48:18,49:12,50:10,
  55:2,56:1,57:4,58:3,59:25,60:8,61:9,62:10,63:16,64:13,65:15,66:18,67:16,68:11,69:5,70:12,71:19,72:21,73:27,74:36,75:23};
// O id que vai para o histórico
function trackId(ex){return ex?ex.id:null;}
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
    {dia:"Terça",treino:"Superiores 2 — Dorsais + Bíceps",tipo:"treino",cor:"#60a5fa",refeicoes:[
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
    {dia:"Quinta",treino:"Superiores 3 — Ombros + Dorsais",tipo:"treino",cor:"#f59e0b",refeicoes:[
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
    {nome:"Bloco 1 — Volume",semanas:"1–4",series:"3",reps:"10-12 compostos / 12-15 acessórios",pse:"7-8",cor:"#1e40af",foco:"Aprender os padrões de movimento e calibrar pesos"},
    {nome:"Bloco 2 — Intensidade",semanas:"5–8",series:"3",reps:"8-10 / 10-12",pse:"8-9",cor:"#ef4444",foco:"Aumentar carga progressivamente a cada 2 sessões"},
    {nome:"Bloco 3 — Carga",semanas:"9–11",series:"3",reps:"6-8 / 8-10",pse:"8-9",cor:"#7c3aed",foco:"O mesmo esforço da Intensidade, com mais peso e menos repetições"},
    {nome:"Deload",semanas:"12",series:"2",reps:"10-12 / 12-15",pse:"5-6",cor:"#16a34a",foco:"Recuperação — uma série a menos, peso do Bloco 2"}
  ],
  // A primeira é a regra principal
  progressao:[
    {marca:"+2,5 kg",texto:"Quando você chega ao topo das repetições em 2 treinos seguidos, com o PSE no alvo."},
    {marca:"Reps",texto:"Nos acessórios, suba as repetições primeiro e o peso depois."},
    {marca:"24 kg",texto:"No limite do halter, passe do topo das repetições e desça em 3 segundos."},
    {marca:"2 semanas",texto:"Parado por mais que isso? Troque a variação do exercício ou ajuste o volume."},
    {marca:"Semana 1",texto:"É calibração: todos os pesos são estimativas iniciais."},
    {marca:"Semana 12",texto:"Não pule o deload. É nele que o músculo consolida os ganhos."}
  ],
  // Em segundos. Sem `blocos`, vale para o plano todo
  descanso:[
    {tipo:"Compostos, bloco 1",de:90,ate:120,blocos:["b1"]},
    {tipo:"Compostos, blocos 2 e 3",de:120,ate:180,blocos:["b2","b3"]},
    {tipo:"Acessórios",de:60,ate:90},
    {tipo:"Core",de:60,ate:60}
  ],
  bonus:[
    {id:25,nome:"Pull-up pronada",passos:[["Negativas","Suba na caixa e desça em 5 segundos"],["Assistido","Com band elástica ou polia"],["Completo","3 séries de 5 limpas"],["Avançado","Com peso no cinto"]],obs:"Substitui o Lat Pulldown quando você conseguir 3 séries de 8."},
    {id:26,nome:"Chin-up supinada",passos:[["Comece por ela","Geralmente é mais fácil que o pull-up"],["Mais bíceps","Uma ótima transição para a pronada"],["Alterne","Semana par, pull-up. Semana ímpar, chin-up"]],obs:"Completa a cobertura de costas e bíceps."}
  ]
};

const SESSIONS=[
  {s:"Superiores 1",dia:"Segunda",sub:"Peito + Tríceps",capa:1,cor:"#C6FF00"},
  {s:"Superiores 2",dia:"Terça",sub:"Dorsais + Bíceps",capa:7,cor:"#00E5FF"},
  {s:"Superiores 3",dia:"Quinta",sub:"Ombros + Dorsais",capa:13,cor:"#A855F7"},
  {s:"Inferiores",dia:"Sábado",sub:"Pernas + Core",capa:19,cor:"#F59E0B"},
  {s:"Bônus",dia:"Progressão",sub:"Pull-ups",capa:25,cor:"#F43F5E"},
  // ── Programa FULL BODY (alternativo) ──────────────────────────
  {s:"Full Body A",dia:"Full Body",sub:"Corpo inteiro · Ênfase empurrar",capa:27,cor:"#2DD4BF"},
  {s:"Full Body B",dia:"Full Body",sub:"Corpo inteiro · Ênfase puxar",capa:8,cor:"#FB7185"},
  {s:"Full Body C",dia:"Full Body",sub:"Corpo inteiro · Mix / força",capa:4,cor:"#818CF8"},
  // ── Programa GRUPOS MUSCULARES (foco em um grupo por sessão) ──
  // sub curto de propósito: o título do hero usa fonte display e palavras longas
  // passam por baixo do CTA (mesmo padrão de "Superiores 3" → "Ombros").
  {s:"Foco Peito",dia:"Grupo",sub:"Peito",dur:"~35 min",capa:2,cor:"#FB923C"},
  {s:"Foco Costas",dia:"Grupo",sub:"Costas",dur:"~35 min",capa:76,cor:"#4ADE80"},
  {s:"Foco Ombros",dia:"Grupo",sub:"Ombros + Dorsais",dur:"~35 min",capa:7,cor:"#E879F9"},
  {s:"Foco Braços",dia:"Grupo",sub:"Braços",dur:"~35 min",capa:11,cor:"#FDE047"},
  {s:"Foco Pernas",dia:"Grupo",sub:"Pernas",dur:"~40 min",capa:21,cor:"#38BDF8"},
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
// Ciclo do programa FULL BODY — 3 treinos alternando com descanso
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
// O músculo de cada treino do GRUPOS, pelo começo do campo `m` do exercício. Serve para saber
// se ele já foi treinado na semana, mesmo por outro programa.
const GRUPO_ALVO={
  "Foco Peito":{nome:"peito",m:/^Peit/},"Foco Costas":{nome:"costas",m:/^Dorsa/},"Foco Pernas":{nome:"pernas",m:/^(Quadr|Isqui|Glút)/},
  "Foco Ombros":{nome:"ombros",m:/^(Delt|Ombro)/},"Foco Braços":{nome:"braços",m:/^(Trí|Bí|Braqu)/}
};
// Programas selecionáveis (Split ⇄ Full Body ⇄ Grupos). Cada um tem seu próprio
// ciclo e sessões — mas todos compartilham o histórico por movimento.
const PROGRAMS={
  split:{id:"split",label:"Split",cycle:TRAINING_CYCLE,sessions:["Superiores 1","Superiores 2","Superiores 3","Inferiores","Bônus"]},
  fullbody:{id:"fullbody",label:"Full Body",cycle:FULLBODY_CYCLE,sessions:["Full Body A","Full Body B","Full Body C"]},
  grupos:{id:"grupos",label:"Grupos musculares",cycle:GRUPOS_CYCLE,sessions:["Foco Peito","Foco Costas","Foco Ombros","Foco Braços","Foco Pernas"]}
};
