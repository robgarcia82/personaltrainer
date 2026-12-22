# Guia Treino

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
| `js/data.js` | Exercícios, imagens, programas, ciclos, dieta e plano de 12 semanas |
| `js/log.js` | Histórico no aparelho: salvar, corrigir, apagar, exportar, importar |
| `js/config.js` | Endereço e chave pública da nuvem |
| `js/conta.js` | Login com Google (Supabase Auth, PKCE), token, sair |
| `js/sync.js` | Concilia o aparelho com a conta |
| `js/entrada.js` | Tela de entrada |
| `supabase/esquema.sql` | Tabela e regras de acesso (RLS) |
| `js/regras.js` | Regras sem tela: sugestão de carga, progresso, ciclo, recordes, métricas |
| `js/ui.js` | Ícones, rotas, diálogos, campos, gráfico, alarme |
| `js/home.js`, `treino.js`, `coach.js`, `dia.js`, `dieta.js`, `ajustes.js` | Uma área do app em cada |
| `js/app.js` | Liga rota, tela e preferências |
| `css/app.css` | Tokens e componentes |
| `sw.js` | Uso offline |

## Regras que não podem quebrar

- **O histórico é do movimento, não do programa.** Um exercício repetido em outro programa
  tem `baseId`; `trackId(ex)` devolve o id que vai para o histórico. Nunca reutilize um id.
- **Formato da série salva** (`workout_log`): `id, ts, date, session, exerciseId, exerciseName,
  duration, reps, pse, carga, block, setNumber, restSeconds`.
- **Nada de chave secreta no frontend.** Só a chave anon do Supabase, com RLS.
- **Lima é ação e série feita.** Nenhum outro elemento usa essa cor.

## Como o app decide

- **Treino do dia:** segue o ciclo do programa a partir do último treino. Um descanso vale um
  dia; depois disso o próximo treino é liberado.
- **Em andamento:** até completar a ficha, tocar em encerrar ou passar 3 horas sem série.
- **Carga sugerida:** na primeira série do dia, usa a média do treino anterior; depois, a série
  que acabou de sair. Sobe, mantém ou reduz conforme repetições e PSE do bloco, e alivia
  depois de uma pausa longa.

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

## Publicar

1. Troque o número em `?v=`, em `APP_VERSION` (`index.html`) e em `V` (`sw.js`). O teste confere.
2. Rode os testes, abra o PR e faça squash merge em `main`.
3. Confira se o build do GitHub Pages terminou.
