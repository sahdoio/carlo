# Carlo — Backlog inicial

Fonte: página do projeto no Notion (visão, arquitetura, roadmap) + mockups do app.

Frentes:

- **shared** — monorepo, design tokens, contratos, CI (base para as três frentes)
- **backend** — NestJS (modular monolith, DDD, Clean Architecture)
- **dashboard** — Next.js, responsivo, mesmo design system do mobile
- **mobile** — Expo / React Native

Fases (do roadmap do Notion): `phase-1` Foundation · `phase-2` AI-first MVP · `phase-3` Multimodal · `phase-4` Integrations · `phase-5` Proactive Intelligence

Formato de cada ticket: `## [ID] Título`, linha `labels:` e corpo em markdown (vira o body da issue).

---

## [SH-01] Configurar monorepo Turborepo + pnpm

labels: shared, phase-1

### Contexto

Base única para `apps/api` (NestJS), `apps/web` (Next.js) e `apps/mobile` (Expo), com pacotes compartilhados.

### Escopo

- Turborepo + pnpm workspaces
- Estrutura: `apps/api`, `apps/web`, `apps/mobile`, `packages/design-tokens`, `packages/contracts`, `packages/config` (eslint, tsconfig, prettier)
- `tsconfig` base com strict mode
- ESLint + Prettier compartilhados
- Scripts `dev`, `build`, `lint`, `typecheck`, `test` no root
- `.nvmrc` / `engines` com versão do Node

### Critérios de aceite

- [ ] `pnpm install` e `pnpm dev` sobem os três apps
- [ ] `pnpm lint` e `pnpm typecheck` passam no repositório inteiro
- [ ] README com instruções de setup

---

## [SH-02] Ambiente local com Docker Compose

labels: shared, phase-1

### Escopo

- `docker-compose.yml` com PostgreSQL, Redis e MinIO (S3 local)
- `.env.example` documentado para cada app
- Script `pnpm infra:up` / `infra:down`

### Critérios de aceite

- [ ] Um dev novo sobe tudo com `pnpm infra:up && pnpm dev`
- [ ] Nenhum segredo real versionado

---

## [SH-03] Pacote de design tokens compartilhado (web + mobile)

labels: shared, design-system, phase-1

### Contexto

Dashboard e mobile precisam ter o mesmo padrão visual. Os tokens são a fonte única da verdade.

### Escopo

- `packages/design-tokens` com:
  - Cores: primária `#0866F5`, laranja `#FF641C` (ações/destaques), amarelo `#FFBC32`, background `#F4F8FC`, azul-marinho `#0B1B3B` (texto), verde `#16C55E` (sucesso), além de neutros e cores por categoria de gasto (para os gráficos)
  - Tipografia: Plus Jakarta Sans (títulos) e Inter (texto); escala de tamanhos e pesos
  - Spacing, radius (cards bem arredondados, como no mockup), sombras
- Export para preset do Tailwind (web) e config do NativeWind (mobile)
- Tema escuro previsto nos tokens, mesmo que não seja entregue no MVP

### Critérios de aceite

- [ ] Web e mobile consomem os mesmos tokens, sem hex hard-coded nos apps
- [ ] Uma mudança de cor no pacote reflete nos dois apps

---

## [SH-04] Pacote de contratos (tipos + schemas zod compartilhados)

labels: shared, phase-1

### Escopo

- `packages/contracts` com schemas zod e tipos das entidades públicas (Vehicle, Expense, Category, Maintenance, FuelEntry, TimelineEvent, ExpenseSummary)
- Schemas das "UI parts" do chat (ver BE-14), para web e mobile renderizarem os mesmos cards
- Client HTTP tipado (gerado a partir do OpenAPI da API ou escrito sobre os schemas)

### Critérios de aceite

- [ ] Web e mobile importam os tipos do pacote, sem duplicação
- [ ] Mudança incompatível de contrato quebra o typecheck dos clientes

---

## [SH-05] CI no GitHub Actions

labels: shared, phase-1

### Escopo

- Workflow em PRs: install com cache do pnpm, `lint`, `typecheck`, `test` e `build` só nos workspaces afetados (filtro do Turborepo)
- Testes de integração do backend com Postgres em service container
- Branch protection na `main` exigindo CI verde

### Critérios de aceite

- [ ] O PR mostra status de cada etapa
- [ ] O CI de um PR típico roda em menos de 10 min

---

## [BE-01] Bootstrap da API NestJS

labels: backend, phase-1

### Escopo

- App NestJS em `apps/api` estruturado como monolito modular: um módulo por bounded context (identity, garage, expenses, maintenance, fuel, timeline, assistant, insights, notifications)
- Camadas por módulo: `domain`, `application` (use cases), `infrastructure` (repositórios, providers) e `presentation` (controllers)
- Config tipada com validação das envs (zod)
- Logger estruturado (pino) com request id
- Filtro global de erros com formato padrão
- Swagger/OpenAPI em `/docs`
- Health check `/health` (db + redis)

### Critérios de aceite

- [ ] `pnpm --filter api dev` sobe a API
- [ ] OpenAPI publicado e consumível pelo SH-04
- [ ] Teste e2e do health check

---

## [BE-02] Prisma + PostgreSQL: schema inicial e migrations

labels: backend, phase-1

### Escopo

- Prisma configurado no `apps/api`
- Schema inicial: User, Vehicle, ExpenseCategory, ExpenseSubcategory, Expense, Attachment, MaintenanceRecord, MaintenanceItem, FuelEntry, OdometerReading
- Toda entidade de domínio com `userId` (isolamento por usuário)
- Valores monetários em centavos (inteiro) + moeda; nunca float
- Seed com as categorias iniciais: Combustível, Manutenção preventiva, Manutenção corretiva, Seguro, Documentação, Estacionamento, Pedágio, Estética, Acessórios, Financiamento, Outros
- Repositórios implementando interfaces definidas na camada de domínio

### Critérios de aceite

- [ ] `prisma migrate dev` cria o banco do zero
- [ ] O seed é idempotente
- [ ] Os use cases não dependem do Prisma diretamente (só das interfaces)

---

## [BE-03] Identity: autenticação e autorização

labels: backend, phase-1

### Escopo

- Cadastro e login (email + senha e/ou login social Google; decidir no ticket)
- JWT de acesso curto + refresh token rotativo, com suporte a web (cookie httpOnly) e mobile (bearer)
- Guard global e decorator `@CurrentUser()`
- Isolamento: todo repositório filtra por `userId`
- Rate limiting nas rotas de auth

### Critérios de aceite

- [ ] Testes garantem que o usuário A nunca lê ou altera dados do usuário B
- [ ] O refresh token é revogado no logout

---

## [BE-04] Garage: domínio de veículos

labels: backend, phase-1

### Escopo

- Entidade Vehicle: marca, modelo, ano, placa, apelido, foto, data e valor de aquisição, quilometragem atual, status (ativo/arquivado)
- Use cases: criar, editar, listar, detalhar, arquivar (vendido), atualizar quilometragem (gera OdometerReading)
- Regra: a quilometragem não pode regredir sem confirmação explícita
- Endpoints REST

### Critérios de aceite

- [ ] Testes unitários dos use cases e e2e dos endpoints
- [ ] Veículos arquivados ficam fora da listagem padrão

---

## [BE-05] Expenses: domínio de despesas

labels: backend, phase-1

### Escopo

- Entidade Expense: veículo, categoria/subcategoria, valor, data, descrição, quilometragem (opcional), estabelecimento, anexos, origem (`manual`, `assistant`, `whatsapp`, `mcp`)
- Use cases: criar, editar, excluir, listar com filtros (veículo, categoria, período) e paginação
- Despesas recorrentes (seguro, financiamento) e parceladas: modelar e gerar as ocorrências
- Idempotency key na criação (protege contra confirmação duplicada pelo agente)

### Critérios de aceite

- [ ] Filtros e paginação cobertos por testes
- [ ] Uma parcelada de 10x gera 10 ocorrências com valores que somam o total

---

## [BE-06] Fuel: abastecimentos e consumo

labels: backend, phase-2

### Escopo

- FuelEntry: litros, preço por litro, total, combustível, quilometragem, tanque cheio (sim/não)
- Gera uma Expense na categoria Combustível
- Cálculo determinístico de consumo médio (km/l) entre abastecimentos de tanque cheio

### Critérios de aceite

- [ ] O cálculo de km/l é testado com casos de tanque parcial

---

## [BE-07] Maintenance: manutenções, serviços e peças

labels: backend, phase-2

### Escopo

- MaintenanceRecord: veículo, data, quilometragem, oficina, tipo (preventiva/corretiva), itens (serviço/peça), valor total
- Gera Expense vinculada
- Consulta "última vez que troquei X" (por item normalizado: amortecedor, disco de freio, óleo…)
- Plano de revisões: próximos serviços por data ou quilometragem

### Critérios de aceite

- [ ] Responde "quando troquei os amortecedores pela última vez?" por consulta determinística
- [ ] O registro aparece na timeline (BE-08)

---

## [BE-08] Timeline do veículo

labels: backend, phase-2

### Escopo

- Endpoint paginado com os eventos cronológicos do veículo: despesas, abastecimentos, manutenções, quilometragem, documentos, lembretes
- Formato único de TimelineEvent (tipo, data, título, valor, referência)

### Critérios de aceite

- [ ] Paginação por cursor
- [ ] Os eventos de todos os tipos aparecem em ordem correta

---

## [BE-09] Relatórios e indicadores financeiros

labels: backend, phase-2

### Contexto

Alimenta a Home (gastos 12m, custo/km), a tela de Relatórios e o próprio assistente. Todo cálculo financeiro é determinístico, nunca gerado pela LLM.

### Escopo

- Resumo por período (3m, 6m, 12m, tudo): total, variação % vs. período anterior
- Distribuição por categoria (%)
- Evolução mensal
- Custo por km e variação
- Custo mensal de propriedade e custo total
- Comparação entre veículos

### Critérios de aceite

- [ ] Testes com dados fixos validam cada indicador
- [ ] Resposta em menos de 300 ms para um usuário com 5 anos de dados

---

## [BE-10] Upload de anexos (S3)

labels: backend, phase-2

### Escopo

- Presigned URL para upload direto (S3 em produção, MinIO local)
- Attachment vinculado a Expense/Maintenance
- Validação de tipo e tamanho; imagens e PDF

### Critérios de aceite

- [ ] Web e mobile fazem upload sem passar o arquivo pela API

---

## [BE-11] Assistant: núcleo do agente com streaming

labels: backend, ai, phase-2

### Escopo

- Módulo `assistant` com Vercel AI SDK
- Abstração de provedor (Anthropic / OpenAI) configurável por env
- Persistência de conversas e mensagens (incluindo tool calls)
- Endpoint de chat com streaming (protocolo de UI message stream do AI SDK), consumível pelo web (`useChat`) e pelo mobile
- System prompt com os princípios do Carlo: não inventar dados, sempre consultar via tools, pedir esclarecimento, diferenciar fato, estimativa e recomendação
- Contexto: veículo selecionado, data atual, preferências do usuário
- Limite de mensagens e tokens por usuário (base para os planos)

### Critérios de aceite

- [ ] Conversa com streaming funcionando ponta a ponta
- [ ] Troca de provedor sem mudar código de domínio

---

## [BE-12] Agent Tools de leitura

labels: backend, ai, phase-2

### Escopo

Tools que chamam os use cases (nunca o banco direto), sempre no escopo do usuário autenticado:

- `list_vehicles`, `get_vehicle`
- `get_expenses`, `get_expense_summary`
- `get_vehicle_history`, `get_maintenance_history`
- `get_fuel_consumption`

### Critérios de aceite

- [ ] Input e output de cada tool validados com zod
- [ ] "Quanto gastei nos últimos 6 meses?" responde com dados reais e gera o card de gráfico

---

## [BE-13] Fluxo de escrita: prévia e confirmação

labels: backend, ai, phase-2

### Contexto

Toda escrita pelo assistente exige prévia e confirmação do usuário (mockup: card do Etios com "Editar" / "Confirmar registro").

### Escopo

- `preview_expense`, `preview_maintenance`: extraem e normalizam os dados (veículo, categoria, valor, serviços, data) e criam uma operação pendente com TTL
- `confirm_expense`, `confirm_maintenance`: executam a operação pendente com idempotency key
- `update_odometer`, `create_reminder` seguindo o mesmo padrão
- Edição da prévia antes de confirmar
- Identificação contextual do veículo ("do Etios"); quando ambíguo, pergunta
- Categorização automática

### Critérios de aceite

- [ ] Nada é gravado sem confirmação explícita
- [ ] Confirmar duas vezes não duplica o registro
- [ ] O caso do Notion ("gastei R$ 2.000 no mecânico trocando amortecedores e discos de freio do Etios") gera a prévia correta

---

## [BE-14] Contrato de componentes visuais no chat (UI parts)

labels: backend, ai, shared, phase-2

### Escopo

- Definir em `packages/contracts` os tipos de parte renderizável: `expense_preview`, `maintenance_preview`, `record_confirmed`, `expense_summary_chart`, `category_breakdown`, `timeline_snippet`, `suggestions`
- A API emite essas partes como resultado das tools no stream
- Web e mobile renderizam a partir do mesmo contrato

### Critérios de aceite

- [ ] Os schemas estão versionados e validados nos dois clientes

---

## [BE-15] Observabilidade de IA e evals

labels: backend, ai, phase-2

### Escopo

- Langfuse: tracing de agente e tool calls, tokens, latência e custo por interação e por usuário
- Dataset de evals para extração e categorização de despesas (frases reais em PT-BR)
- Script de eval rodando no CI (manual ou noturno)

### Critérios de aceite

- [ ] Toda conversa tem trace navegável
- [ ] Os evals reportam acurácia de categoria, valor e veículo

---

## [BE-16] Lembretes e notificações

labels: backend, phase-5

### Escopo

- Lembretes por data ou por quilometragem (ex.: troca de óleo a cada 10.000 km)
- Jobs no BullMQ para avaliar lembretes e estimar a data com base na média de km rodados
- Envio de push via Expo Push API e registro de device tokens
- Insights proativos ("Troca de óleo em breve: faltam ~2.500 km, ≈30 dias")

### Critérios de aceite

- [ ] O lembrete por km dispara quando a estimativa cruza o limite
- [ ] O usuário pode desligar notificações

---

## [BE-17] Entrada multimodal: áudio e nota fiscal

labels: backend, ai, phase-3

### Escopo

- Transcrição de áudio (upload do cliente → transcrição → entra no fluxo do assistente)
- Extração de dados de foto de nota fiscal ou recibo (modelo com visão + output estruturado validado)
- O resultado sempre cai no fluxo de prévia e confirmação (BE-13)

### Critérios de aceite

- [ ] Foto de cupom de posto gera a prévia de abastecimento correta
- [ ] Áudio de 30 s é processado em menos de 10 s

---

## [BE-18] MCP Server

labels: backend, ai, phase-4

### Escopo

- Servidor MCP (TypeScript MCP SDK) expondo as mesmas Agent Tools
- Autenticação OAuth com escopos (leitura / escrita)
- Validar com Claude e ChatGPT

### Critérios de aceite

- [ ] O Claude registra uma despesa via MCP com prévia e confirmação

---

## [BE-19] Integração WhatsApp Cloud API

labels: backend, ai, phase-4

### Escopo

- Webhook da Meta, verificação de assinatura
- Vínculo do número de telefone à conta (código de verificação)
- Texto, áudio e imagem entram no mesmo assistente
- Prévia e confirmação via botões interativos do WhatsApp

### Critérios de aceite

- [ ] Despesa registrada pelo WhatsApp aparece no app

---

## [WEB-01] Bootstrap do dashboard Next.js

labels: dashboard, phase-1

### Escopo

- Next.js (App Router) + TypeScript em `apps/web`
- Tailwind com o preset do `packages/design-tokens`
- shadcn/ui tematizado com os tokens
- Fontes Plus Jakarta Sans e Inter (`next/font`)
- Client da API do `packages/contracts`, com TanStack Query

### Critérios de aceite

- [ ] Página de exemplo usa só tokens (sem cores soltas)
- [ ] Lighthouse mobile ≥ 90 em performance e acessibilidade

---

## [WEB-02] Biblioteca de componentes do design system (web)

labels: dashboard, design-system, phase-1

### Contexto

Mesmos componentes e nomes do mobile (MOB-02), para manter paridade visual.

### Escopo

- Button (primário azul, ação laranja, outline), Card, StatTile (valor + variação com seta verde/vermelha), Chip/SegmentedControl (3m/6m/12m/Tudo), ListItem com ícone e chevron, Input do assistente (com botão de microfone), Badge, Avatar do Carlo com estados (feliz, neutro, ouvindo, processando, confirmando, alerta), Empty state, Skeleton
- Storybook ou página `/dev/components` para revisão

### Critérios de aceite

- [ ] Todos os componentes responsivos e acessíveis (foco, contraste AA)

---

## [WEB-03] Autenticação no dashboard

labels: dashboard, phase-1

### Escopo

- Telas de login e cadastro
- Sessão via cookie httpOnly e refresh automático
- Proteção de rotas (middleware)

### Critérios de aceite

- [ ] Usuário não autenticado é redirecionado ao login
- [ ] Logout limpa a sessão

---

## [WEB-04] App shell responsivo e navegação

labels: dashboard, phase-1

### Escopo

- Mobile (< 768px): bottom tab bar igual ao app (Início, Chat, Garagem, Relatórios) + Insights
- Desktop: sidebar com as mesmas seções; chat pode ficar como painel lateral
- Header com marca, notificações e avatar do usuário
- Seletor de veículo global (contexto do veículo selecionado)

### Critérios de aceite

- [ ] Layout sem scroll horizontal de 360px a 1440px
- [ ] O veículo selecionado persiste entre as telas

---

## [WEB-05] Tela Início (Home)

labels: dashboard, phase-2

### Escopo (conforme mockup)

- Saudação personalizada com avatar do Carlo ("Olá, Lucas! O que você precisa hoje com o seu carro?")
- Campo principal "Registre um gasto, tire uma dúvida…" com microfone; abre o chat
- Ações rápidas: Nota fiscal, Áudio com gasto, WhatsApp, Mais ações
- Card do veículo selecionado (foto, modelo/ano, placa)
- StatTiles: Gastos (12m) com variação, Custo/km com variação, Próxima revisão
- Card de recomendação (ex.: "Troca de óleo em breve")

### Critérios de aceite

- [ ] Dados vêm do BE-09 / BE-16, com estados de loading e vazio
- [ ] Usuário sem veículo vê um onboarding para cadastrar o primeiro

---

## [WEB-06] Chat com o Carlo

labels: dashboard, ai, phase-2

### Escopo

- Conversa em tela cheia com streaming (`useChat` do AI SDK)
- Renderização das UI parts (BE-14): card de prévia com Editar / Confirmar registro, confirmação "Registrado!", gráficos, sugestões de próximas perguntas
- Edição inline da prévia
- Histórico de conversas
- Estados do avatar (processando, confirmando)

### Critérios de aceite

- [ ] O fluxo do mockup (mensagem → prévia → confirmar → registrado) funciona ponta a ponta
- [ ] Erros de rede e de tool aparecem de forma amigável

---

## [WEB-07] Garagem e timeline do veículo

labels: dashboard, phase-2

### Escopo

- Lista de veículos (ativos e arquivados)
- Cadastro e edição de veículo (formulário curto; o assistente também cadastra)
- Detalhe do veículo: dados, timeline (BE-08), histórico financeiro e de manutenção
- Arquivar veículo vendido

### Critérios de aceite

- [ ] Timeline com scroll infinito
- [ ] Upload de foto do veículo

---

## [WEB-08] Relatórios ("Desempenho do veículo")

labels: dashboard, phase-2

### Escopo (conforme mockup)

- Filtro de período: 3 meses, 6 meses, 12 meses, Tudo
- Total gasto com variação vs. período anterior
- Donut por categoria com legenda e %
- Barras de evolução mensal com destaque e tooltip do mês
- Card "Análise do Carlo" (texto gerado a partir dos números do BE-09)
- Comparação entre veículos

### Critérios de aceite

- [ ] Gráficos responsivos e com tooltip acessível
- [ ] Números batem com o endpoint de relatórios

---

## [WEB-09] Tela de Insights

labels: dashboard, phase-5

### Escopo (conforme mockup)

- Hero "Tudo sob controle!" com status geral e número de recomendações
- Recomendações: troca de óleo, pneus etc.
- Outros insights: variação de gasto, consumo médio
- CTA "Pergunte ao Carlo" com pergunta sugerida (abre o chat)

### Critérios de aceite

- [ ] Cada insight leva ao contexto certo (chat, relatório ou veículo)

---

## [WEB-10] Lista e edição manual de despesas

labels: dashboard, phase-2

### Escopo

- Lista filtrável (veículo, categoria, período)
- Editar e excluir despesa
- Formulário manual como alternativa ao assistente

### Critérios de aceite

- [ ] Edições refletem na timeline e nos relatórios

---

## [WEB-11] Entrada por áudio e imagem no chat (web)

labels: dashboard, ai, phase-3

### Escopo

- Gravação de áudio no navegador (MediaRecorder) com indicador de escuta
- Upload de imagem (nota fiscal) com prévia
- Envio para o BE-17 e exibição da prévia resultante

### Critérios de aceite

- [ ] Funciona em Chrome e Safari mobile

---

## [WEB-12] Testes E2E do dashboard

labels: dashboard, phase-2

### Escopo

- Playwright: login, cadastro de veículo, registro de despesa via chat (com LLM mockado), relatórios
- Rodar em viewport mobile e desktop no CI

### Critérios de aceite

- [ ] Suíte roda no CI do SH-05

---

## [MOB-01] Bootstrap do app Expo

labels: mobile, phase-1

### Escopo

- Expo (SDK atual) + TypeScript + expo-router em `apps/mobile`
- NativeWind com os tokens do `packages/design-tokens`
- Fontes Plus Jakarta Sans e Inter (expo-font)
- Client da API do `packages/contracts` + TanStack Query
- Config de ambientes (dev/staging/prod)

### Critérios de aceite

- [ ] Roda no iOS Simulator, no Android Emulator e no Expo Go/dev client

---

## [MOB-02] Biblioteca de componentes do design system (mobile)

labels: mobile, design-system, phase-1

### Escopo

- Mesmos componentes e API do WEB-02: Button, Card, StatTile, SegmentedControl, ListItem, Input do assistente, Badge, Avatar do Carlo com estados, Empty state, Skeleton
- Tela interna `/dev/components` para revisão visual

### Critérios de aceite

- [ ] Paridade visual com o web conferida lado a lado
- [ ] Suporte a Dynamic Type e leitores de tela

---

## [MOB-03] Autenticação no mobile

labels: mobile, phase-1

### Escopo

- Telas de login e cadastro
- Tokens no expo-secure-store e refresh automático
- Login social Google (se adotado no BE-03)

### Critérios de aceite

- [ ] Sessão persiste ao reabrir o app
- [ ] Logout limpa o secure store

---

## [MOB-04] Navegação por abas e app shell

labels: mobile, phase-1

### Escopo

- Tab bar: Início, Chat, Garagem, Relatórios (+ Insights)
- Header com marca, sino de notificações e avatar
- Seletor de veículo global

### Critérios de aceite

- [ ] Safe areas corretas em iPhone com Dynamic Island e em Android

---

## [MOB-05] Tela Início (Home)

labels: mobile, phase-2

### Escopo

Mesmo conteúdo do WEB-05: saudação com avatar, input com microfone, ações rápidas (Nota fiscal, Áudio, WhatsApp, Mais), card do veículo, StatTiles (Gastos 12m, Custo/km, Próxima revisão), recomendação.

### Critérios de aceite

- [ ] Pull-to-refresh
- [ ] Estados de loading, vazio e erro

---

## [MOB-06] Chat com o Carlo

labels: mobile, ai, phase-2

### Escopo

- Chat com streaming (AI SDK no React Native, com fetch/streaming compatível)
- Renderização das UI parts (BE-14): prévia com Editar / Confirmar registro, Registrado!, gráficos, sugestões
- Teclado e scroll bem resolvidos (keyboard avoiding, auto-scroll)

### Critérios de aceite

- [ ] O fluxo do mockup funciona ponta a ponta no iOS e no Android

---

## [MOB-07] Garagem e timeline

labels: mobile, phase-2

### Escopo

Mesmo escopo do WEB-07: lista de veículos, cadastro e edição, foto (câmera ou galeria), detalhe com timeline, arquivar.

### Critérios de aceite

- [ ] Timeline com scroll infinito performático (FlashList)

---

## [MOB-08] Relatórios

labels: mobile, phase-2

### Escopo

Mesmo escopo do WEB-08: filtro de período, total com variação, donut por categoria, barras de evolução mensal, Análise do Carlo. Gráficos com react-native-svg (ex.: victory-native ou gifted-charts).

### Critérios de aceite

- [ ] Gráficos fluidos a 60 fps no scroll

---

## [MOB-09] Tela de Insights

labels: mobile, phase-5

### Escopo

Mesmo escopo do WEB-09.

---

## [MOB-10] Captura de nota fiscal e áudio

labels: mobile, ai, phase-3

### Escopo

- Câmera (expo-camera) com enquadramento para nota ou cupom
- Gravação de áudio (expo-audio) com indicador de escuta
- Envio para o BE-17 e abertura do chat com a prévia

### Critérios de aceite

- [ ] Permissões pedidas no contexto, com fallback quando negadas

---

## [MOB-11] Push notifications

labels: mobile, phase-5

### Escopo

- expo-notifications, registro do push token na API (BE-16)
- Deep link da notificação para a tela certa (ex.: lembrete → chat com contexto)

### Critérios de aceite

- [ ] Notificação de lembrete chega e abre o contexto correto

---

## [MOB-12] Voice Mode com avatar animado

labels: mobile, ai, phase-3

### Escopo

- Tela de voz com avatar do Carlo animado (estados ouvindo, processando, falando)
- Transcrição exibida em tempo real
- Resposta por voz (TTS)
- Confirmação visual de operações de escrita

### Critérios de aceite

- [ ] Registrar uma despesa só por voz, com confirmação

---

## [MOB-13] Build e distribuição com EAS

labels: mobile, phase-1

### Escopo

- EAS Build com perfis development, preview e production
- Distribuição interna (TestFlight e Play Internal Testing)
- EAS Update para OTA

### Critérios de aceite

- [ ] O build de preview é gerado pelo CI em tag ou merge na main
