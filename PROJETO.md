# Meu Personal

PWA de treino pessoal: ficha, registro de séries, evolução de carga e dieta.
No ar em https://robgarcia82.github.io/personaltrainer/ (GitHub Pages, branch `main`).

Sem build e sem dependências para instalar. React 18 vem do cdnjs e os arquivos de `js/`
são scripts comuns, carregados na ordem de `index.html`, no mesmo escopo global.

## Rodar e testar

```bash
python3 -m http.server 3344
```

```bash
node --test tests/
```

Sem entrar em uma conta, nada sai do aparelho. Em `localhost` a tela de entrada aparece mesmo
sem nuvem configurada, para dar para trabalhar nela.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `js/data.js` | Exercícios, fotos de reserva, programas, ciclos, dieta e plano de 12 semanas |
| `js/log.js` | Histórico no aparelho: salvar, corrigir, apagar, exportar, importar |
| `js/config.js` | Endereço e chave pública da nuvem |
| `js/conta.js` | Login com Google (Supabase Auth, PKCE), token, sair |
| `js/sync.js` | Concilia o aparelho com a conta |
| `js/entrada.js` | Tela de entrada |
| `js/onboarding.js` | As perguntas do começo, uma por tela |
| `js/cardio.js` | O cardio: cronômetro com meta em minutos, registro (tempo, distância, esforço), a folha de pôr ou trocar e a sugestão da folga |
| `js/bichinho.js` | O Coach em desenho: kettlebell com olhos, humores e o balão de fala |
| `js/voz.js` | Fala com o Coach: transcrição do próprio navegador, com aviso quando o microfone não abre |
| `js/execucao.js` | O que a câmera entende de cada exercício: contagem, correções e enquadramento. Só contas, sem tela |
| `js/camera.js` | A série com a câmera: abre a câmera, desenha o esqueleto, conta em voz alta e corrige |
| `visao/1.5.0/` | Reconhecedor de pose (MediaPipe, licença Apache 2.0), baixado no primeiro uso |
| `js/conversa.js` | Conversa com o Coach: o que ele recebe, o envio e o cartão de troca |
| `supabase/functions/coach/index.ts` | Função do servidor que fala com o Claude |
| `supabase/esquema.sql` | Tabela e regras de acesso (RLS) |
| `js/regras.js` | Regras sem tela: sugestão de carga, progresso, ciclo, recordes, métricas |
| `js/aparelhos.js` | Cadastro de aparelho, por foto ou pela lista, e "Meus aparelhos" do Perfil |
| `js/maquinas.js` | A base de aparelhos: nomes, apelidos e o que cada um permite treinar (`APARELHOS`) |
| `js/perfil.js` | Ficha de cada pessoa: respostas, escolha dos exercícios e envio para a conta |
| `js/video.js` | Demonstração em vídeo com uma pessoa (homem ou mulher, conforme o perfil) e a troca para o 3D. A lista `VIDEOS` diz quais exercícios já têm vídeo. `Cena` é a mesma pessoa em miniatura (foto nas listas, vídeo no que está em destaque) |
| `js/boneco.js` | Boneco 3D: articulações, mãos, câmera e ritmo |
| `js/corpo.js` | O corpo do boneco: malha, ossos, músculos acesos e desenho |
| `js/movimentos.js` | O movimento de cada exercício para o boneco |
| `js/ui.js` | Ícones, rotas, diálogos, campos, gráfico, alarme |
| `js/home.js`, `treino.js`, `coach.js`, `dia.js`, `dieta.js`, `ajustes.js` | Uma área do app em cada |
| `js/evolucao.js` | Aba Evolução do Coach: mapa do corpo em 3D, curva, pódio e lista |
| `js/calendario.js` | Aba Treinos do Coach: calendário do mês e placar de cada treino |
| `js/plano.js` | Aba Plano do Coach: 12 semanas, ciclo, regras de carga e descanso |
| `js/app.js` | Liga rota, tela e preferências |
| `css/app.css` | Tokens e componentes |
| `sw.js` | Uso offline |

## Regras que não podem quebrar

- **O histórico é do movimento, não do programa.** `EX` é o catálogo de movimentos e `FICHAS` diz
  quais entram em cada treino. Nunca reutilize um id, nem os antigos listados em `CLONE_TO_BASE`.
- **Formato da série salva** (`workout_log`): `id, ts, date, session, exerciseId, exerciseName,
  duration, reps, pse, carga, block, setNumber, restSeconds`, e `trocaDe` quando o exercício
  entrou no lugar de outro.
- **Nada de chave secreta no frontend.** Só a chave anon do Supabase, com RLS. A chave do Claude vive
  nos segredos da função `coach`.
- **Uma fonte só, Poppins**, em letras e números (`--fonte`, em `css/app.css`). Vem do Google Fonts e o `sw.js` a guarda para o uso offline. Os algarismos dela têm larguras diferentes: relógio usa `Relogio`, que dá uma casa fixa a cada um.
- **Lima é ação, o que já foi feito, o dia de hoje, a opção escolhida e o esforço (PSE).** Nenhum outro elemento usa essa cor.
- **Nenhum card tem contorno.** O que está na vez se destaca pelo fundo mais claro.

## Como o app decide

- **Treino do dia:** segue o ciclo do programa a partir do último treino. Um descanso vale um
  dia; depois disso o próximo treino é liberado. Não há menu de programa: na ficha original
  o treino do dia, o calendário e o plano são sempre do Split, a ficha principal (`programaDoDia`); na ficha montada pelo app, do lugar do
  último treino começado. Os treinos de todos os programas ficam numa fila só na Home, com o Split primeiro.
  O nome do programa vai num chip (o mesmo do PSE) no alto da foto e o nome do treino na base dela, sobre um degradê preto, os dois a 16 px das bordas (a capa não pode ter rosto no canto de cima à esquerda); os números do treino, em caixinhas na base do card.
- **Grupos:** pula o músculo que já recebeu na semana ao menos metade das séries da ficha dele,
  em qualquer programa. Com os cinco feitos, o ciclo recomeça.
- **Em andamento:** até completar a ficha, tocar em encerrar ou passar 3 horas sem série.
- **Carga sugerida:** na primeira série do dia, usa a média do treino anterior; depois, a série
  que acabou de sair. Sobe, mantém ou reduz conforme repetições e PSE do bloco, e alivia
  depois de uma pausa longa.

- **Dias no alto** (`Semana`, em `js/home.js`): três semanas cheias (`tresSemanas`), uma à vista; o arrasto para sempre numa semana inteira. Home e tela do dia dividem a posição.
- **Vídeo da home** (`Rodizio`, em `js/video.js`): passa pelos exercícios do treino do dia, em ordem sorteada, um a cada 4 s.
- **Tela do treino** (`Ficha`): sem foto no topo, porque repetia a da home. Atrás do título passam as ondas cinza (`FundoDoTreino`).
- **Troca de exercício:** vale só no próximo treino daquela ficha, ou por 7 dias (`trocas`, no
  aparelho). O substituto usa as próprias repetições e o número de séries do original, e cada um
  mantém o seu histórico. `fichaDoDia` devolve a ficha com as trocas; `exerciciosDa`, a original.
- **Aparelhos de academia** (ids 79 a 90) e o Crucifixo no Cross (121) estão no catálogo para trocas e para as fichas montadas, fora da ficha original.
- **Cabos:** `polia` (estação com assento), `cross` (duas polias) e `mono` (uma polia ajustável). Em `PRECISA`, "cabo" vale para qualquer um dos três:
  todos os exercícios de cabo da MC-1000 saem em qualquer um. `cross` sozinho é só para o Crucifixo no Cross. O Crucifixo no Monocross é o id 3, antigo "Voador na Polia".

## Como as fichas foram montadas

Revisão de dezembro de 2026. Objetivo: hipertrofia, com prioridade para os dorsais.

**Equipamento:** MC-1000 (polia ajustável, barra fixa, paralelas), halteres até 24 kg, banco
regulável, sandbag de 10 e 20 kg. Não há extensora nem flexora.

**Palco** (`Palco`, em `js/ui.js`): o boneco com luz cinza no alto da Home, da ficha, do exercício e do cronômetro da série, com a barra por cima. No exercício e no cronômetro, arrastar gira o boneco. Não use máscara nem desfoque por cima dele: o celular refaz esses efeitos a cada quadro.

**Descanso** (`Descanso` e `Ondas`, em `js/treino.js`): sem boneco. Ondas de luz verde passam devagar atrás do anel e sobem e descem numa respiração de 10 s, com "Inspire" e "Expire" no mesmo compasso (CSS). Cada onda é uma imagem pequena, calculada uma vez. No play ou no fim do tempo, volta para a tela do exercício da vez, sem começar a série; no fim o alarme toca até o próximo toque na tela.

**Séries** (`TabelaSeries`, em `js/treino.js`): uma linha por série, com carga, repetições e PSE. Tocar numa feita abre a correção; na da vez, anota sem o cronômetro. Na ficha, um traço por série (`Riscos`).

**Carga da ficha** (`progressaoDaFicha`): média, em kg, de quanto cada exercício subiu desde o primeiro registro dele. Ficha só com peso do corpo mostra repetições.

**Menu:** Treino, Coach e Perfil (rota `ajustes`: conta, sair, cópia e limpeza). A Dieta saiu do menu; a tela continua em `#/dieta`.

**Carga e repetições** (`CampoNumero`): número de digitar em cima e régua de arrastar embaixo (`Regua`), um traço a cada 0,5 kg ou 1 repetição, até 120 kg e 12 repetições. Digitando passa disso. A tela abre com o último número digitado naquele movimento (`valoresIniciais`), mesmo que a série não tenha sido salva; a sugestão só entra quando não há histórico.

**Limite:** no máximo 3 séries por exercício, em todos os blocos, por escolha do dono do app. A
intensidade sobe pelas repetições e pelo PSE, não por mais séries. Um teste confere.

**Fases:** Volume, Intensidade e Carga nunca pedem a mesma repetição. Intensidade e Carga têm o mesmo PSE de propósito: o esforço
é igual, mas com menos repetições o peso sobe. Onde o peso não tem como subir (24 kg, peso do corpo), sobem as repetições. Um teste confere.

**Voltar:** quem chega ao Coach ou a um dia por um atalho (gráfico da ficha, cartões da home, marca de um exercício) vê o voltar no
topo; pela barra de baixo, não. `ir()` em `js/ui.js` guarda no histórico de onde se veio, a rolagem e o que estava escolhido.
O botão de voltar anima a saída no sentido contrário da chegada (`trocaDeVolta`); no gesto da borda quem anima é o iOS.

| Critério | Aplicação | Fonte |
|---|---|---|
| Mais séries semanais, mais crescimento, com retorno decrescente | 18 séries de dorsais por ciclo (eram 12) | [Pelland](https://sportrxiv.org/index.php/server/preprint/view/460), [ACSM 2026](https://acsm.org/resistance-training-guidelines-update-2026/) |
| Acima de umas 11 séries por músculo no mesmo treino, o ganho extra fica difícil de detectar | Dorsais divididos em 2 ou 3 treinos | [Remmert, preprint](https://sportrxiv.org/index.php/server/preprint/view/537) |
| Perto da falha cresce mais; 1 ou 2 repetições na reserva já bastam | PSE 7-8 no Bloco 1 e 8-9 nos Blocos 2 e 3 | [Robinson](https://link.springer.com/article/10.1007/s40279-024-02006-3), [Refalo](https://pubmed.ncbi.nlm.nih.gov/38393985/) |
| Cargas leves e pesadas crescem parecido, se o esforço for alto | Repetições mais altas onde 24 kg é pouco | [Lopez](https://pubmed.ncbi.nlm.nih.gov/33433148/), [Currier](https://pmc.ncbi.nlm.nih.gov/articles/PMC10579494/) |
| O alongamento importa | Volta completa e lenta | [Wolf](https://peerj.com/articles/18904) |
| Tríceps cresce mais com o braço acima da cabeça | Tríceps Overhead no lugar do Francês | [Maeo](https://pubmed.ncbi.nlm.nih.gov/35819335/) |
| Panturrilha cresce mais em pé | Mantida em pé | [Kinoshita](https://www.frontiersin.org/articles/10.3389/fphys.2023.1272106/full) |
| Descansar mais de 60 s ajuda um pouco | 90 s como padrão | [Singer](https://pubmed.ncbi.nlm.nih.gov/39205815/) |

**Limites:** a largura da pegada na puxada muda pouco a ativação dos dorsais
([Buonsenso](https://www.mdpi.com/2411-5142/10/3/345)). Não há estudo de crescimento que mostre a
puxada unilateral como superior: ela entrou por variar o estímulo e trabalhar um lado por vez.

## Onboarding e ficha própria

- Quem já tinha treinos, ou já estava na conta antes da v156, recebe `perfil = {original:true}` e continua
  com as fichas de `data.js`. Quem chega novo responde às perguntas e ganha um `plano` só seu.
- **Toda ficha nova é pensada pelo Claude** (`js/montador.js` e a parte `ficha` da função `coach`), para qualquer pessoa que entrar.
  Não há ficha de reserva: sem internet, sem conta ou com erro, as respostas ficam guardadas e a tela oferece tentar de novo.
  `pedidoDaFicha` manda as respostas e só os exercícios que a pessoa pode fazer; `confereFicha` confere a volta (lista, tempo, nomes,
  prioridade) e devolve os erros ao Claude uma vez. O perfil guarda `treinos` (músculos de cada dia), `plano` e `porque`.
  Séries, repetições e descanso continuam vindo de `DOSES`. Limite: `MAX_FICHAS` por pessoa e por dia, no `app_metadata`.
- As regras antigas (`montaPlano`, `MODELOS`) servem só para conferir a prioridade e para ler fichas anteriores à v183.
- O plano é guardado pronto (ids por lugar e por treino). Mudar o gerador não muda a ficha de ninguém:
  só refazer as perguntas, no Perfil. "Trocar lugar ou aparelhos" (`refazPerfil("lugar")`) volta só a essas telas, mantém as
  outras respostas e o bloco do plano, e pede a ficha nova ao Claude do mesmo jeito.
- `LOCAIS.predio` aparece como "Condomínio", mas a `chave` "Prédio" faz parte do nome das fichas no histórico e não muda.
- `aplicaPerfil` troca o conteúdo de `PROGRAMS`, `SESSIONS` e `FICHAS`. Cada lugar é um programa, e
  `iguais` liga o mesmo treino entre lugares para o ciclo andar junto.
- Objetivo e corpo mudam a dose (repetições, PSE, descanso): `DOSES`, `CORPOS` e `aplicaDose`, em `perfil.js`. A pergunta do
  corpo só aparece para "Ganhar músculos e perder gordura". Sem corpo escolhido, vale a dose de fábrica.
- A prioridade tem que render mais séries do músculo escolhido: `garantePrioridade` troca um exercício do grupo com mais séries.
- Fotos (Higgsfield, sem marcação verde): `videos/aparelhos`, `videos/lugares` e `videos/corpos/{homem,mulher}-…`. Foto refeita
  ganha número novo no nome, senão o celular guarda a antiga.
- `sexo` pode ser `neutro` ("Prefiro não dizer"): os números ficam no meio dos dois (`porSexo`) e as fotos mostram os dois.
- IMC (`imcDe`): faixas da OMS para adultos. Com o percentual de gordura, músculo não vira aviso. A meta de peso não desce de 18,5.
- Exercício novo entra em três listas de `perfil.js`: `PRECISA` (equipamento), `PADROES` (movimento, do
  melhor ao mais simples) e `EVITA` (região que ele força).
- O perfil fica no aparelho e em `user_metadata.perfil` do login. A conversa do Coach aparece para
  todos e recebe o perfil da pessoa, mas a função só responde aos e-mails de `COACH_EMAILS`.
- O nome que a pessoa lê vem de `tituloDoTreino` ("Costas e bíceps"): só entram músculos que a ficha dela treina mesmo. O `nome`
  de `MODELOS` ("Parte de cima A") é a chave do histórico e não pode mudar. No cartão da ficha, a figura parada (`Retrato` com `lado`)
  acende os músculos do título, e o tempo vem de `faixaDeTempo`.
- `previsaoDoDia` (regras.js) diz o que está programado de hoje em diante: com dias marcados segue esses dias, sem eles segue o ciclo.
  `agendaDaSemana` corrige os dias pelo histórico: treinou num dia livre, o próximo marcado (ou um perdido antes) sai da agenda. As bolinhas saem daí.
  Em `js/dia.js`, treino previsto mostra a ficha; descanso mostra o Coach dormindo (`humor:"dorme"`), e um toque acorda.
- `PORQUES` e `motivosDoPlano` (perfil.js) ligam cada frase de "Por que ficou assim" a uma resposta. Mudou `DOSES`, confira as frases.
- `js/carga.js` baixa fotos, corpo 3D e vídeos do começo antes de abrir (só na primeira vez, ou quando entra foto nova) e guarda em
  `guia-treino-imagens`. Foto numerada nova precisa caber em `fotosDaCarga`; o teste confere. Os vídeos dos exercícios vêm depois, em silêncio.
  Com 30% aparece "Entrar sem esperar" (`entraSemEsperar`): abre o treino de quem já tem ficha, ou a primeira tela das perguntas.
- `semana` são os dias de treino (0 é segunda), na ordem das fichas. Nas perguntas a pessoa toca nos dias (`ObDias`, de 2 a 6, nada vem marcado);
  depois pode arrastar os treinos na tela da ficha (`SemanaTipo`), e
  a Home diz treino ou descanso por eles (`prog.dias`). Perfil sem `semana` segue o ciclo, como antes.
- **Máquinas** (ids 139 a 156) pedem `academia` em `PRECISA`: entram para quem treina em academia completa ou cadastrou o aparelho. Só têm
  o boneco 3D; as fotos de reserva (`videos/maquinas`) são o boneco desenhado uma vez.
- **Cardio** é exercício do catálogo (ids 122 a 138, `eq:"cardio"`), mas conta em minutos: a série salva leva `minutos` e, se a pessoa disser,
  `km`, com `reps` e `carga` em 0. `cardio` no perfil são as preferências, na ordem do toque (`CARDIOS`); lista vazia é "não quero".
  `poeCardio` põe um no fim de cada ficha dentro do tempo da pessoa e nunca deixa a ficha com menos de 3 exercícios de força. Quem só quer
  força não recebe cardio, e a ficha original não muda: lá ele só entra quando a pessoa toca em "Adicionar cardio".
  As fotos de reserva (`videos/cardio`) são o próprio boneco desenhado uma vez: mudou o movimento, gere de novo com outro número.
- Homem e mulher cruzam os braços ao serem escolhidos (`CruzaBracos`, `videos/pessoas`): o arquivo tem a ida e a volta, em
  partes iguais, com a pose de braços cruzados exatamente no meio.

## Boneco 3D

Todo exercício é demonstrado por um boneco 3D desenhado na hora (WebGL, sem biblioteca, funciona offline). Na tela do exercício ele se move e gira com o dedo; nas listas é uma imagem parada. O corpo é branco, a bermuda é grafite e o verde-limão marca o músculo principal. As fotos antigas (`EX_IMGS`) só aparecem se o aparelho não conseguir desenhar em 3D.

- **Pose** (`js/boneco.js`): calcula as articulações e as mãos a partir de `movimentos.js`. A mão segue a linha do antebraço. Nos exercícios de empurrar (`empurra`, no fim de `movimentos.js`) o peso fica na base da palma, em cima do antebraço; nos de puxar, no gancho dos dedos. Alças e elásticos (`gira`) se ajeitam na mão. Um teste limita o ângulo do punho em todos os exercícios.
- **Corpo** (`js/corpo.js`): uma malha com esqueleto, em `modelos/corpo-1.bin` (380 KB, baixada uma vez e guardada no aparelho). `ossos` transforma a pose na posição de cada osso, então exercício novo já sai com o corpo certo. Quanto mais o quadril dobra, mais a bacia fica para trás do tronco (`BACIA`): é o que mantém a lombar neutra nos exercícios inclinados.
- **Músculos**: cada ponto do corpo tem um número de músculo no arquivo; `MUSCULOS` liga o nome ao número e a placa de vídeo acende só os que o exercício pede.
- **Vídeos e fotos**: `Capa` (js/video.js) fica embaixo com o esqueleto até a foto chegar, e o vídeo só aparece quando já está tocando; é o que evita a piscada. Refazer um vídeo pede número novo em `VIDEOS`.
- **Animação de saída**: tudo que entra animado sai animado. `useSaida(classe, ms)` ou `saiDeCena(e, classe, ms)`, em js/ui.js.
- **Gordura no corpo 3D**: `gordo` no movimento (0 = 12% no homem, 1 = 38%) afasta e alisa a pele no próprio desenho (`engorda`, em js/corpo.js). Usado em "Seu ponto de partida".
- **Mudar o corpo**: os originais e o conversor estão em `ferramentas/corpo`. Rode `python3 ferramentas/corpo/converte.py modelos/corpo-2.bin` (precisa de numpy, scipy e Pillow) e troque o número em `js/corpo.js` e `sw.js`: o aparelho guarda o arquivo pelo nome.

**Exercício novo só entra com boneco.** Os testes falham se faltar um em `js/movimentos.js`. Para criar:

1. Em `MOVIMENTOS`, acrescente a entrada com o mesmo id do exercício: `musculos` (nomes em `MUSCULOS`, `boneco.js`), `camera: [giro, altura]` e `pose(k)`. Parta do movimento mais parecido.
2. `k=0` é o ponto de maior alongamento e `k=1` o de maior contração. O ritmo é igual para todos: 1 s de força, meio segundo parado, 2,2 s de volta.
3. Mãos e pés vão até o ponto que você der (`g`, `p`) e cotovelos e joelhos se ajeitam sozinhos, dobrando para o lado de `polo`. Em roscas e elevações é mais fácil dar os ângulos (`cima` e `ante`).
4. Há peças prontas: `banco`, `encosto`, `halteres`, `polia` com `puxador`, `corda` ou `barraReta`, `barraFixa`, `sandbag`.
5. Rode os testes (alcance, chão, saltos) e olhe o resultado em `tests/bonecos.html#ID`, com quatro ângulos. Compare cada ângulo com o passo a passo do exercício.
6. Inclua o id nas faixas do teste "a execução respeita a técnica" (cotovelo, quadril, joelho, o que fica parado). Nos de halter, barra e polia ele também confere se a carga puxa contra a subida. O teste só conhece as regras escritas nele: não substitui olhar o movimento.

## Cards

Card que leva a algum lugar é tocável por inteiro, não só no botão. Sem outro botão dentro, use `h("button",{className:"card"})`. Com outros botões dentro, ponha `toca` no card e `toca__alvo` no botão principal. Ficam só no botão os cards que mudam a ficha ou o plano (trocar exercício, mudar de bloco) e os avisos com mais de uma opção.

## Conta e sincronização

- O aparelho é onde se grava; a nuvem concilia (`conciliar`, em `js/sync.js`). Mudança ainda não
  enviada vence; no resto vale a nuvem. Série que a nuvem não conhece nunca é descartada.
- Apagar deixa uma marca sem conteúdo (`apagada`), para o outro aparelho apagar também.
- Os treinos de uma pessoa nunca sobem para a conta de outra (`conta_dono`).
- Sair só limpa o aparelho depois de tudo ter subido.

### Ligar o login (uma vez)

Com `js/config.js` vazio, o app publicado abre direto, sem oferecer login. Para ligar:

1. **Supabase:** crie um projeto pessoal e execute `supabase/esquema.sql` no SQL Editor.
2. **Google Cloud:** em Google Auth Platform, crie um cliente OAuth do tipo Web application.
   - Origem: `https://robgarcia82.github.io`
   - Redirecionamento: `https://<projeto>.supabase.co/auth/v1/callback`
3. **Supabase, Authentication > Providers > Google:** cole o Client ID e o Client Secret. O secret
   fica só ali, nunca neste repositório.
4. **Supabase, Authentication > URL Configuration:** em Site URL e em Redirect URLs, use
   `https://robgarcia82.github.io/personaltrainer/`.
5. Preencha `NUVEM_URL` e `NUVEM_CHAVE` (a chave *publishable*) em `js/config.js` e publique.

## Série com a câmera
Acima de "Começar série" a pessoa escolhe entre **Cronômetro** (vem marcado) e **Coach ao vivo**, que usa a câmera da frente. A última escolha fica guardada em `modo_serie`. Fora de `CAMERA_EX` (`js/execucao.js`) o seletor não aparece e a série usa o cronômetro.
- **Privacidade**: o vídeo é lido no aparelho, não é gravado nem enviado. Ficam só números, no campo `exec` da série (`reps, limpas, desce, perda, falhas, porRep, linha, ritmo`), que sobe para a conta junto com ela e entra no que o Coach recebe. A biblioteca original manda estatística de uso ao Google; na cópia em `visao/` isso foi retirado, e um teste confere.
- **Contagem**: cada exercício olha uma articulação, do ângulo `de` ao `ate`. Uma repetição conta quando o movimento passa de 45% do caminho e volta 75%. Os ângulos saíram dos vídeos do app.
- **Correções**: regras fixas, sem chamar o Claude. Uma por vez, e a mesma só volta depois de duas repetições. O app orienta; não garante execução perfeita nem evita lesão, então os textos não prometem isso.
- **Imagem**: aparece só para a pessoa se posicionar (com contagem de 3 segundos) e quando a câmera a perde de vista. Ela aparece inteira, sem corte, para a borda ser o limite real. Contando, ela fica transparente e a tela é da pista.
- **Quadrinho** (`_desenhaCorpo`, `distancia`): no alto da pista, o corpo como a câmera o vê. Os pontos que o exercício usa ficam verdes quando ela os vê e vermelhos quando não, e o texto ao lado diz se a distância está certa.
- **Pista** (`abreRitmo`, `_desenhaPista`): uma onda no ritmo do exercício corre da direita para a esquerda, e a bolinha é a pessoa. `ritmo` são os segundos para ir, segurar, voltar e respirar; `passos`, o que se lê no alto. Seguem o texto da ficha: mudou um, mude o outro. A subida é de 1 s; a descida, de 2 s, ou 3 s em `_DESCE_EM_3`. A onda é um cosseno e nunca passa de uns 60 graus; a pista freia e arranca aos poucos. Nas pontas a pista espera quem está atrasado (até 0,5 s). No caminho ela acelera ou freia um pouco para acompanhar a pessoa (`_segue`); atraso de reação não a freia. O rastro fica vermelho fora dela, e a parte do tempo dentro vira `ritmo` (%) no `exec`.
- **Sua execução** (`SuaExecucao`): fica na tela do exercício, abaixo da tabela, só com o Coach ao vivo escolhido. Soma as séries do dia nos números e mostra uma linha por série. `linha` é o caminho da série num texto de até 200 letras; `porRep` guarda, por repetição, quanto do movimento foi feito (%), os segundos na descida, o que corrigir e onde ela começa e acaba em `linha`.
- **Câmera** (`abreFrontal`): só a da frente, porque a pessoa precisa ver a pista. Se o celular tem uma frontal mais aberta, ela entra sozinha.
- **Ângulo da câmera**: agachamentos e swing usam a profundidade (`fundo`), porque na imagem o joelho de quem está mais de frente parece dobrar menos. Repetição curta e rápida ao mesmo tempo, com menos de 0,9 s, é tropeço da leitura e não conta.
- **Um braço por vez** (`um`): cada braço tem a sua conta, e a bolinha segue o que anda mais (`_escolhe`). O escondido é palpite e não conta quando copia o outro (`imita`). Nas remadas, `ou` lê também o braço em relação às costas (`pende`), porque o cotovelo some fácil. A leitura só é confiável com o braço que puxa virado para o celular, e a tela pede isso. Sem movimento por 7 s, a tela avisa (`semMovimento`).
- **Exercício novo**: só entra em `CAMERA_EX` se a leitura for confiável. Supinos, crucifixos e outros feitos deitado ficaram de fora porque o corpo se esconde atrás do banco ou da carga.
- **Trocar a versão do reconhecedor**: pasta nova (`visao/x.y.z/`), retirar de novo o envio de estatística e mudar `_VISAO` em `js/camera.js`.

## Coach

A pergunta vai com as fichas, o catálogo e as últimas cargas, sem nome nem e-mail. A função confere
o login, responde só aos e-mails autorizados e devolve texto e propostas de troca. Uma proposta só
vira botão se o app consegue cumpri-la, e a ficha só muda quando a pessoa toca no cartão. A conversa
fica no aparelho.

Na tela do treino, o kettlebell ao lado de Começar (`CoachDoTreino`, em `js/conversa.js`) abre uma conversa pequena sobre
aquela ficha. Cada ficha tem o seu fio (`fioDe`, chave `coach_treinos`), que vale 12 horas e não se mistura com a aba Coach.
O tamanho das respostas é pedido pelo app em `JEITO_DO_COACH` (1 ou 2 frases), que segue escondido na última pergunta.
O contexto ganha a ficha aberta e o passo a passo dos exercícios dela (`foco`). A função do servidor é a mesma.

Na tela do exercício, "Trocar este exercício" abre uma folha ali mesmo (`TrocaAqui`, em `js/treino.js`), com o Coach e
as opções para o mesmo músculo em casa ou em uma academia. Quem escolhe as opções são regras do app
(`alternativas`, em `js/perfil.js`), não a IA: aparecem na hora, sem internet, conta nem custo.

**Mudar a ficha de vez.** O cartão de troca oferece "Só no próximo treino" ou "Mudar na ficha"; o Coach também pode propor incluir
e tirar (`mudancas`). Nada muda sem o toque da pessoa. `data.js` continua intacto: a mudança é uma camada em `perfil.mudancas`,
aplicada por `aplicaPerfil`, com Desfazer no cartão e "Voltar à ficha original" no fim da ficha. `mudaFicha` guarda a ficha
anterior (`antes`) quando o treino de hoje já terminou, para ele continuar completo. Teto: `MAX_NA_FICHA` exercícios.

### Cadastro de aparelho

A câmera fica no Perfil ("Meus aparelhos") e ao lado da pergunta do Coach. O app reduz a foto no aparelho (isso também apaga o local
gravado nela), a função `coach` devolve o que é e o que dá para treinar, `confereFoto` só deixa passar o que o app sabe usar, e a
pessoa confirma antes de cadastrar. Exercício do catálogo mantém o vídeo e o 3D. O que não existe no catálogo nasce com a foto da
pessoa como imagem e o passo a passo do Claude: é a única exceção à regra do boneco 3D.

Sem foto, a pessoa procura na base (`js/maquinas.js`) e marca vários de uma vez. As duas entradas ficam em "Meus aparelhos" e dentro
da folha de cada lugar. Cada aparelho da base aponta para um item da grade (`item`) ou para exercícios do catálogo (`ex`). O perfil guarda só
a chave (`k`), e `maquinasDe` completa o resto na leitura: mudou a base, muda para todos, então **não troque uma chave já publicada**.
Foto de cardio vira o aparelho certo por `cardioPeloNome`, sem depender da função `coach`.

- A foto fica só no aparelho (`aparelhos_fotos`) e sai quando a pessoa sai da conta. Nos outros aparelhos dela aparece uma foto genérica.
- O cadastro vai em `user_metadata.perfil`, que entra no login: `MAX_PERFIL` limita o tamanho (cerca de 4 a 7 exercícios novos).
- Limite no servidor: `MAX_FOTOS` por pessoa e por dia. A foto não é guardada lá.

### Ligar o Coach (uma vez)

1. **Créditos:** em claude.ai, Settings > Billing > API credits, ligue os créditos do plano Max ou
   Ultra a uma organização do Claude Console.
2. **Chave:** no Claude Console, crie uma API key e ponha um limite de gasto no workspace.
3. **Supabase, Edge Functions:** crie a função `coach` com o conteúdo de
   `supabase/functions/coach/index.ts`. Deixe *Verify JWT* ligado: ele aceita o login do app.
4. **Supabase, Edge Functions > Secrets:** crie `ANTHROPIC_API_KEY` com a chave e `COACH_EMAILS` com
   os e-mails que podem conversar, separados por vírgula. A ficha não depende dessa lista: é para todo
   mundo que entra, então ponha um limite de gasto mensal no workspace do Claude Console.
5. **Mudou `index.ts`?** Cole o arquivo novo no painel do Supabase e publique a função antes de publicar o app.

## Publicar

1. Troque o número em `?v=`, em `APP_VERSION` (`index.html`) e em `V` (`sw.js`). O teste confere.
2. Rode os testes, abra o PR e faça squash merge em `main`.
3. Confira se o build do GitHub Pages terminou.
