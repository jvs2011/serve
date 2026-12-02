# Serve · Lagoinha Franca

Web app (PWA) para gestão de escalas de voluntários dos ministérios da Lagoinha Franca, feito para uso exclusivo em celulares.

## Rodando

```bash
npm install
npm run dev        # abre em http://localhost:5173 (use --host para testar no celular na mesma rede)
npm test           # testes automáticos (agenda, escala, permissões, servidor, notificações)
npm run build      # roda os testes e gera /dist (se algum teste falhar, a publicação não acontece)
npm run build:single  # gera /dist-single/index.html, um arquivo único para prévia
```

No **desenvolvimento local** (`npm run dev`) e na prévia em arquivo único, a tela de entrada tem um perfil de
demonstração para cada função do Follow. **No app publicado a demonstração não existe** (nem na entrada, nem no
painel, nem nas configurações), para ninguém entrar num perfil de exemplo sem querer; perfis de exemplo guardados
em algum aparelho são descartados. Os perfis de desenvolvimento (a primeira equipe a usar o app):
**Líder do Follow** (Rafaela: rascunho da escala, pedidos e gravações), **Projeção** (Bruno: escala pendente, troca para
assumir e o quadro Para a projeção), **Transmissão** (Gustavo: escala pendente e troca), **Fotografia** (Carolina) e
**Filmmaker** (Vitor: material do último culto para enviar), **Stories** (Bianca: fotos de um culto pelo histórico),
**Edição de fotos** (Lara), **Edição de vídeos** (Téo) e **Edição de artes** (Júlia: pedido com prazo e o material que
chegou para editar) e as três funções do **Lagoinha News**: **Filmmaker** (Davi: convite e filmagens para enviar),
**Apresentação** (Léo: convite da gravação) e **Edição** (Nina: filmagens recebidas e o vídeo do News para entregar).
Cada perfil mostra sugestões do que experimentar.

## Funcionalidades

**Voluntário**
- Início com a próxima escala, confirmação/recusa em um toque e check-in no dia
- Pedido de troca: quem tem a mesma função vê o pedido e assume
- Disponibilidade: calendário para marcar os dias em que não pode servir
- Limite de 4 escalas por mês por pessoa na escala automática (o líder pode passar disso ao escalar à mão)
- Feedback com estrelas depois do culto
- Gamificação: pontos (check-in, confirmação, feedback, cobrir troca) e níveis
- Repertório do culto com tom e link para a cifra
- Avisos da igreja e do ministério

Todo mundo vê um guia rápido no primeiro acesso (como confirmar, avisar indisponibilidade, pedir troca,
ativar notificações e, para líderes, como publicar a escala). Dá para rever em **Perfil → Como usar o Serve**.

**Líder / Coordenação**
- Escala em **rascunho**: o que o líder escala (à mão, por grupo ou automática) só aparece para os líderes;
  ao tocar em **Publicar** a equipe vê e recebe a notificação. Dá para descartar o rascunho.
  Se faltar publicar algo dos próximos 3 dias, o líder recebe um lembrete às 18h
- Escala automática (por culto ou para os próximos 30 dias) respeitando indisponibilidade,
  conflito com outras escalas, limite mensal e rodízio justo
- Escalar manualmente com lista de candidatos ordenada e alertas de conflito
  (ex.: "Já escalado em Mídia"), indisponibilidade e limite do mês
- Painel com vagas preenchidas, pendências, recusas, presença, avaliação média
  e "Quem precisa de cuidado" (voluntários afastados)
- Ranking de dedicação, equipe com atalho para WhatsApp, avisos e repertório
- Criar eventos (coordenação)
- **Cultos da semana** (coordenação, em Perfil): a agenda fixa fica nos dados e é editável no app —
  dia, horário, local, ministérios e frequência (toda semana, semanas do mês, a cada 15 dias, meses).
  Ao salvar, os próximos eventos são atualizados sem perder as escalas; dias editados à mão ou cancelados ficam como estão
- **Editar evento** (lápis no evento): a coordenação edita qualquer evento (num culto fixo, muda só aquele dia);
  o líder edita os eventos do próprio ministério. Quem está escalado é avisado se mudar dia, horário ou local
- Repertório: botão **Avisar a equipe** manda as músicas para quem está escalado no Louvor
- Ao adicionar música: **Sem ideias? Veja as músicas que já tocamos** lista o repertório da igreja (`src/data/repertoire.ts`)
  e o que já foi colocado no app (com artista, tom e link); as mais tocadas aparecem primeiro e um toque adiciona

**Eventos do ministério**
- O líder cria eventos do próprio ministério (ex.: ações internas e externas do We Care) na aba Escalas:
  nome, interno/externo, dia, horário, local e quantas pessoas de cada função; depois escala à mão ou na automática
- O líder pode cancelar esses eventos

**Grupos de voz (Louvor)**
- O líder monta os grupos na aba **Grupos** do Louvor (nome + quem tem a função Voz)
- No culto, a vaga de Voz é ocupada por um grupo inteiro: "Escolher grupo" mostra quantos estão
  disponíveis em cada grupo e quantas vezes o grupo serviu nos últimos 45 dias
- Quem estiver indisponível ou já escalado em outro ministério fica de fora; cada pessoa confirma a sua parte
- A escala automática faz rodízio entre os grupos; dá para escalar uma pessoa avulsa na vaga de Voz

**Artes (Follow)**
- Líder do Follow (ou admin) pede uma arte na aba **Artes** do ministério: escolhe um dos próximos
  cultos/eventos da agenda (título e prazo se preenchem) ou "Outro evento ou arte", detalhes,
  responsável (quem é da edição do tipo de pedido aparece primeiro, ex.: Edição de fotos) e data de entrega
- O responsável vê a arte e o prazo (em X dias / amanhã / hoje / atrasada) na aba e na tela Início,
  e marca como entregue com o link (Drive, Canva…)
- Notificações: nova arte → responsável; entregue → líderes; véspera do prazo → responsável

**Material e destinos**
- Fotografia, Filmmaker e Filmmaker (News) enviam o link do material depois de servir (botão na própria escala; cartão
  "Envie as fotos" na tela Início; lembrete no dia seguinte). Os líderes recebem o aviso e acompanham em
  **Material dos últimos cultos** (aba Escalas do ministério). A edição daquele material também recebe
  (`RoleSlot.deliverTo`): Fotografia → **Edição de fotos**, Filmmaker → **Edição de vídeos**, Filmmaker (News) →
  **Edição do News**; na tela Início de quem edita aparece **Material para editar**
- Lagoinha News: **Filmmaker (News)** e **Apresentação (News)** recebem o convite da gravação; **Edição do News** recebe o pedido
  do vídeo editado
- **Novo pedido** tem quatro tipos: **Edição de arte**, **Edição de vídeo** (vídeos gerais), **Edição de fotos** e
  **Edição do News** (textos por tipo em `src/lib/requests.ts`). Arte, vídeo e fotos vão para a **Projeção** e/ou
  **Mídias sociais**; o News vai só para a projeção e é pedido por **domingo**
  (aparece na escala da Projeção dos cultos da manhã e da noite)

**Projeção**
- **Auxiliar de projeção** (Follow) é uma vaga **opcional** em cada culto, para quem está aprendendo a projeção:
  aparece na escala e na grade (coluna "opcional"), mas vazia não conta como vaga aberta, não gera alerta e não
  entra na escala automática (`RoleSlot.optional`). Quem é escalado como auxiliar vê o quadro Para a projeção e
  recebe os mesmos avisos da Projeção
- Dentro da escala do culto, a Projeção (e os líderes do Follow) vê o quadro **Para a projeção**: vídeo do News,
  artes com o botão Copiar link e as músicas do Louvor; na tela Início aparece o resumo ("4 músicas · 1 arte · vídeo do News")
- Avisos: entregue com link → a Projeção escalada naquele culto; repertório enviado pelo Louvor → Louvor e Projeção do culto

### Painel do líder no computador (/painel)

**serve.lagoinhafranca.com/painel** é uma área só para **líderes e coordenação**, feita para computador e tablet
(em tela menor que 760 px aparece o aviso para usar o app; voluntário que entra vê que o painel é da liderança).
Usa o mesmo login (celular + PIN) e os mesmos dados do app, e só é baixado por quem abre o /painel.
A entrada é própria para tela grande: à esquerda o que o painel faz, à direita o cartão de entrada (celular e PIN;
a demonstração com os perfis de líder e coordenação só aparece no desenvolvimento local).

- **Menu lateral**: troca de ministério (a coordenação vê todos), seções e números do que está pendente; no tablet
  o menu vira uma coluna de ícones
- **Visão geral**: vagas preenchidas, vagas abertas (14 dias), quem não respondeu, trocas pedidas, rascunho e
  presença; lista **Precisa da sua atenção** com a ação ali mesmo (publicar rascunho, escalar substituto,
  escalar na vaga aberta, chamar no WhatsApp, ver pedido atrasado); próximos cultos com o preenchimento;
  material dos últimos cultos (o link abre direto); quem precisa de cuidado; para a coordenação, o
  preenchimento de todos os ministérios
- **Escalas em grade**: cada linha é um culto/evento e cada coluna uma função (2, 4 ou 8 semanas, navegando
  semana a semana). Cores: confirmado, aguardando, rascunho e vaga aberta. **+ Escalar** abre os candidatos em
  ordem (disponibilidade, outras escalas, limite do mês, rodízio; grupos de voz no Louvor); clicar em um nome
  troca ou tira da escala. Preencher automático (tudo ou um culto), publicar/descartar o rascunho,
  **Copiar para o WhatsApp** (texto pronto da escala publicada) e **Imprimir** (paisagem)
- **Equipe**: tabela com busca, filtro por função e "só quem está sem escala"; escalas no mês × limite,
  próxima escala, última vez que serviu, quanto confirma e indisponibilidade; clique abre os detalhes da
  pessoa, onde o **líder ajusta as funções** de quem é da equipe dele (a pessoa recebe o aviso; as escalas já
  marcadas continuam; quem perde a função de Voz sai do grupo); **Baixar planilha** (CSV)
- **Pedidos** (Follow): tabela de arte, vídeo, fotos e News com prazo, destino e responsável; novo pedido,
  editar, marcar como entregue com o link, reabrir e excluir
- **Avisos**: escrever o aviso e escolher **até quando fica ativo** (1 semana, 2 semanas, 1 mês, um dia escolhido ou
  sem data); depois do último dia o aviso sai sozinho da tela da equipe. Na lista (Ativos / Encerrados e retirados):
  **mudar a data**, **retirar** (some para a equipe e fica no histórico), **reativar** e **excluir** de vez. A
  coordenação também manda para a igreja toda. No app, a aba Avisos do ministério tem o mesmo (data, retirar, excluir)
- **Eventos**: os cultos e encontros do ministério (próximos 30 dias, 3 meses ou os que passaram), com o tipo
  (culto fixo, evento do ministério, evento especial, gravação) e o preenchimento; criar evento do ministério,
  **agendar a gravação do News**, editar e cancelar (o líder, os eventos do ministério; a coordenação, qualquer um)
- **Repertório** (Louvor): os próximos cultos lado a lado com as músicas e se já foi enviado; montar, reordenar
  e avisar a equipe. Culto da semana sem repertório enviado aparece em "Precisa da sua atenção"
- **Grupos** (ministérios com vaga de grupo, como as vozes do Louvor): os grupos com as pessoas, a próxima
  escala e quantas vezes serviram; criar e editar
- **Coordenação** (só administradores), em um bloco separado no menu:
  - **Visão da igreja**: pessoas, cadastros novos, vagas abertas, rascunhos e trocas de todos os ministérios;
    tabela dos ministérios (líderes, pessoas, preenchimento) e quem precisa de ajuste (sem ministério ou função)
  - **Agenda da igreja**: o mês em calendário; clique no evento para abrir a escala de cada ministério, editar
    ou cancelar aquele dia; novo evento especial
  - **Cultos da semana**: a agenda fixa, um dia por coluna; criar e editar. Cada culto tem a chave **Ativo / Pausado**
    (também em Configurações › Cultos e encontros na agenda e no app, em Perfil › Cultos da semana): pausado sai da
    agenda da igreja para todo mundo e não gera escala, mas fica guardado para ativar de novo. Ao pausar, pergunta
    **"Desativar também os próximos eventos iguais a esse?"**: *Sim* tira as próximas datas comuns já na agenda
    (inclusive as ajustadas à mão; quem estava escalado é avisado); *Não* mantém essas datas e o culto só para de
    entrar depois delas (`pausedFrom`), com o aviso "Pausado, mas N eventos continuam até dd/mm" e o botão
    **Tirar agora**. Eventos especiais continuam de qualquer forma
  - **Pessoas**: todos os cadastros com busca e filtros (líderes, sem PIN, pelo formulário, sem função);
    cadastrar e editar lado a lado (dados, ministérios, funções, liderança, coordenação), redefinir PIN, remover
    e baixar a planilha
  - **Configurações**: liberar o app, **notificações** (quantas pessoas já entraram e ativaram; botão **Enviar
    notificação de teste para todos**, que também atualiza quem está com notificação ativa) e os links dos
    formulários de cadastro. Em Equipe, cada pessoa mostra se ativou as notificações (filtro "Só quem está sem
    notificação"), e ao publicar a escala a mensagem diz em quantos celulares chegou e quem está sem notificação.
    Desde a versão 26 dos dados o app está **liberado**: quem se inscreveu pelo formulário (e quem se inscrever
    depois) entra com o celular e cria o PIN no primeiro acesso. Com o app liberado, a tela de "obrigado" do
    formulário mostra os passos e o botão **Entrar no Serve** (que já leva o celular preenchido).
    A demonstração não existe no app publicado (só em `npm run dev`); por isso não há chave para ela em Configurações

Os formulários são os mesmos do app (mesmas regras); nada saiu do celular.

O código fica em `src/panel/` e as regras (grade, atenção, números da equipe, texto do WhatsApp) em
`src/lib/panel.ts`. No computador, a tela do app mostra o link para o painel.

## Estrutura

```
src/
  data/types.ts      modelo de dados (ministérios, membros, eventos, escalas, trocas, avisos)
  data/seed.ts       dados de demonstração: os 16 ministérios da Lagoinha Franca (funções sugeridas),
                     ~150 voluntários fictícios e agenda de exemplo
  data/actions.ts    todas as alterações de dados + permissões (usado no app e no servidor)
  data/store.tsx     estado do app: modo real (API) ou demonstração (localStorage)
  lib/people.ts      telefone e iniciais do login
  lib/schedule.ts    regras de escala: disponibilidade, ranking de candidatos, escala automática, pontos
  lib/selectors.ts   consultas derivadas
  screens/           telas (Início, Escalas, Evento, Trocas, Ministérios, Perfil, Painel…)
  panel/             painel do computador (/painel): ministério (visão geral, escalas, eventos, repertório, grupos,
                     equipe, pedidos, avisos) e coordenação (igreja, agenda, cultos da semana, pessoas, configurações)
  lib/panel.ts       regras do painel do computador
  components/        UI compartilhada
server/              servidor: armazenamento (Upstash/memória), login, sessões, regras
api/                 funções da Vercel (/api/login, /api/verify, /api/data, /api/action…)
```

## Dados reais e login

O app tem dois modos:

- **Dados reais**: guardados no servidor (funções da Vercel em `api/` + banco Upstash Redis).
  As pessoas entram com **celular + PIN de 4 números**. No primeiro acesso, a pessoa cria o PIN
  (sequências óbvias como 1234 ou 1111 não são aceitas). Errar o PIN 10 vezes bloqueia o número até
  o dia seguinte. Esqueceu o PIN? O administrador redefine em Pessoas e a pessoa cria outro.
  O PIN fica só no servidor, com hash (scrypt); nunca vai para o app.
- **Demonstração**: dados de exemplo só no aparelho; as alterações são desfeitas após 10 minutos.

Quem cadastra as pessoas é o **administrador** (Perfil → Pessoas): nome completo, celular,
ministérios, funções em cada ministério e se é líder.

### Configuração na Vercel (uma vez)

1. **Storage → Create Database → Upstash for Redis** (plano gratuito) e conecte ao projeto `serve`.
   A Vercel cria sozinha as variáveis `KV_REST_API_URL` e `KV_REST_API_TOKEN`.
2. **Settings → Environment Variables**:
   - `ADMIN_PHONE`: celular do primeiro administrador, com DDD
   - `ADMIN_NAME`: nome completo dele (as iniciais do login saem daqui)
   - `AUTH_SECRET` (opcional): um texto aleatório longo
3. **Deployments → Redeploy** para as variáveis valerem.

### Formulário público de cadastro

`/cadastro/<ministério>` (ex.: **serve.lagoinhafranca.com/cadastro/follow**) é uma página só de formulário,
para mandar no grupo do WhatsApp: nome completo, celular, equipes em que serve, equipes em que tem
interesse (opcional) e autorização de uso dos dados. As equipes aparecem em grupos, com uma linha sobre cada uma
(no Follow: Nos cultos, Lagoinha News e Edição e site; o layout fica em `src/lib/signupTeams.ts`). O usuário é criado na hora (marcado como
"formulário" em Pessoas). Um número já cadastrado nunca é alterado por ali. Limite de 15 envios
por hora por conexão e um campo invisível contra robôs.

### Notificações no celular

Cada pessoa ativa em **Perfil → Notificações** (ou no convite da tela Início). Ela recebe:

- nova escala (à mão ou automática) e lembrete na véspera, por volta das 18h (agendamento diário da Vercel em `vercel.json`);
- pedido de troca, se tiver a mesma função e estiver livre; troca resolvida, para quem pediu;
- escala recusada, para os líderes do ministério; avisos do ministério ou da igreja;
- mudança ou cancelamento de um evento em que está escalado; repertório enviado pelo Louvor;
- às 18h: lembrete de confirmar (escalas pendentes daqui a 3 dias) e, para os líderes, vagas abertas
  nos próximos 3 dias e escala ainda em rascunho.

O app confere a cada 30 segundos (só com ele aberto) se algo mudou e baixa os dados só quando mudaram.

As chaves de segurança das notificações (VAPID) são criadas sozinhas e guardadas no banco.
No iPhone (iOS 16.4 ou mais novo), as notificações só funcionam com o Serve instalado na tela inicial.
Opcional: `CRON_SECRET` na Vercel protege a rota do lembrete diário.

### Backup e planilha

Todo dia, junto com o lembrete das 18h, o servidor guarda uma cópia de todos os dados no banco
(`serve:backup:AAAA-MM-DD`, mantida por 15 dias). Em **Pessoas**, o administrador baixa a planilha
de pessoas (CSV que abre no Excel/Google Planilhas).

### Desenvolvimento local

`npm run dev` já atende as rotas `/api` com um banco em memória (apagado ao reiniciar).
O administrador de teste é **(16) 99999-0000** (cria o PIN no primeiro acesso).

## Próximos passos para produção

1. **Notificações por WhatsApp** (API oficial), além das notificações no celular.
2. **Cadastro de ministérios, funções e eventos** pela coordenação dentro do app.
3. **Privacidade (LGPD)**: termo de consentimento no primeiro acesso e página de política de privacidade.
