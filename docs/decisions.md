# Decisões de arquitetura (ADR leve)

Cada decisão tem status, contexto e consequência. Para mudar uma decisão, crie uma nova entrada que a substitua, e não apague a antiga.

Status: **Aceita** · **Proposta** (validar no ticket indicado) · **Substituída**

---

## ADR-001 — Monorepo com Turborepo + pnpm

**Aceita** · 2026-12

Três apps TypeScript (api, web, mobile) compartilham contratos e tokens. Usamos pnpm workspaces para o isolamento de dependências e o Turborepo para cache e para os filtros de tasks no CI.

Consequência: o Expo exige `node-linker=hoisted` **ou** a configuração do Metro para monorepo. Validar no MOB-01 (ver `docs/architecture/mobile.md`).

## ADR-002 — Mobile com Expo (React Native), não PWA

**Aceita** · 2026-12 · resolve a pendência "PWA ou React Native" do Notion

Os pontos decisivos foram: voice mode, câmera para nota fiscal, push e publicação nas lojas. O web vem primeiro e é responsivo/mobile-first. Ele serve de referência visual para o app.

## ADR-003 — Compartilhar tokens, contratos e lógica; não compartilhar componentes

**Aceita** · 2026-12

Web (shadcn/ui + Tailwind) e mobile (NativeWind) têm componentes **próprios**, com **mesmo nome e mesmas props**. Compartilhamos:

- `design-tokens`: valores visuais
- `contracts`: schemas zod, tipos e UI parts do chat
- funções puras (formatadores, cálculos de exibição), via `contracts` ou um futuro `packages/core`

Alternativas descartadas por ora: Tamagui ou react-native-web, porque teríamos uma camada universal com custo alto e conflito com shadcn/ui. Reavaliar se a duplicação de componentes doer de verdade.

## ADR-004 — Zod como fonte única dos contratos

**Aceita** · 2026-12

Os schemas ficam em `packages/contracts`. A API os usa para validação e OpenAPI (`nestjs-zod`). Os clientes os usam para tipos e para fazer parse das respostas. As Agent Tools usam os mesmos schemas como input/output.

Consequência: não geramos client a partir do OpenAPI. O OpenAPI fica como documentação e para integrações externas.

## ADR-005 — Tokens geram dois alvos: Tailwind v4 (web) e NativeWind (mobile)

**Proposta** · validar no SH-03

O Tailwind v4 é configurado por CSS (`@theme`). O NativeWind estável (4.x) ainda usa Tailwind v3, com config em JS. A v5 está em RC. Por isso o pacote `design-tokens` exporta:

1. `tokens.ts`: objeto TS com os valores brutos (fonte)
2. `theme.css`: variáveis CSS + bloco `@theme`, consumido pelo web
3. `nativewind-preset.js`: preset do Tailwind v3, consumido pelo mobile (ou o CSS, se adotarmos NativeWind 5)

Os issues SH-03 e WEB-01 falam em "preset do Tailwind". Atualizar o texto deles quando fechar este ADR.

## ADR-006 — Autenticação com Better Auth

**Substituída** pelo ADR-011 · 2026-12

O BE-03 foi estimado em L para implementar JWT, refresh rotativo, cookie + bearer e login social do zero. O Better Auth (TS, com adapter Prisma e plugin Expo) cobre isso tudo, e os dados ficam no nosso Postgres. Integrar como módulo `identity` do Nest, expondo `@CurrentUser()`.

Se a integração com o Nest se mostrar frágil, a alternativa é implementar JWT próprio seguindo o escopo original do BE-03.

## ADR-007 — Web conversa com a API pelo mesmo site

**Aceita** · 2026-12 · validada no WEB-03

- Dev: `rewrites` no Next (`/api/*` → `http://localhost:3333/api/*`; a API serve tudo sob o prefixo `/api`)
- Prod: `app.<domínio>` (web) e `api.<domínio>` (API), com cookie no domínio pai

Assim evitamos problemas de CORS e de cookie de terceiros, e o streaming do chat funciona direto contra a API.

## ADR-008 — Versões base

**Aceita** · 2026-12 · confira e fixe as versões no momento do scaffold

| Item          | Versão                                                                                                                 |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Node          | 24 LTS (`.nvmrc`). A 26 também é LTS; migrar quando Expo, Prisma e Nest estiverem confirmados nela                     |
| pnpm          | via `corepack`, fixado em `packageManager`                                                                             |
| Next.js       | 16.x                                                                                                                   |
| NestJS        | 12.x                                                                                                                   |
| Expo SDK      | 58                                                                                                                     |
| Prisma        | 7.x. Atenção: a tag `latest` do CLI `prisma` aponta para `8.0.0-rc`, então fixe `prisma@7` junto de `@prisma/client@7` |
| Tailwind      | 4.x (web)                                                                                                              |
| TypeScript    | 6.0.x via `catalog:` do pnpm. A 7.x (nativa em Go) ainda não é suportada pelo typescript-eslint (`<6.1`)               |
| Zod           | 4.x                                                                                                                    |
| AI SDK (`ai`) | 7.x — substituído no backend por LangChain.js + LangGraph (ADR-010)                                                    |

## ADR-009 — API no desenho modular do Desenrola: `modules/<m>/{domain,app,infra}` + `shared/`

**Aceita** · 2026-12 · substitui as camadas `domain/application/infrastructure/presentation` do BE-01

Usamos na API o mesmo desenho do projeto irmão Desenrola (lá em Rust): monolito modular com Clean
Architecture pragmática. Cada módulo tem `domain` (tipos, regras puras, erros, ports), `app` (use
cases, um `execute` por classe, sem decorators do Nest) e `infra` (adapters Prisma, HTTP, hash,
tokens, LLM), mais uma facade (`<m>.module.ts` + `index.ts`) que é o composition root. O kernel
compartilhado fica em `shared/{domain,infra}`. `presentation` vira `infra/http` (controllers são
adapters de entrada). Um teste (`test/architecture.test.ts`) trava as regras de import.

Consequência: use cases são TypeScript puro, reaproveitados por controllers, tools do agente, MCP
e WhatsApp sem mudança. A configuração agêntica também segue o Desenrola: `.agents/rules`,
`.agents/architecture`, `.agents/skills` (linkadas em `.claude/skills`), `Makefile`, `SETUP.md` e
coleção `bruno/`.

## ADR-010 — Agentes com LangChain.js + LangGraph

**Aceita** · 2026-12 · resolve a pendência "Escolher framework de agentes" do Notion

O módulo `assistant` (BE-11…15) orquestra o agente com **LangGraph** (grafo com estado,
checkpointer para memória de conversa, interrupções para a confirmação humana do fluxo
`preview_*`/`confirm_*`) e define as tools com **LangChain.js** (`tool()` + schemas zod de
`contracts`). O provedor (Anthropic/OpenAI) fica atrás de um port e é escolhido por env. Tudo isso
mora em `modules/assistant/infra`; os use cases não importam `langchain`.

Consequência: o protocolo de streaming do chat para web/mobile é decidido no BE-11 (stream do
LangGraph adaptado às UI parts de `contracts/chat`). O `useChat` do AI SDK no web só é usado se o
adaptador ficar simples; senão o web consome o stream direto.

## ADR-011 — Sessões opacas próprias em vez de JWT + refresh (e de Better Auth)

**Aceita** · 2026-12 · BE-03

Implementamos a autenticação no módulo `identity`, no mesmo modelo do Desenrola: token aleatório de
256 bits, banco guarda só o SHA-256 (`sessions.token_digest`), validade de 30 dias, sessão nova a
cada login e revogação no logout. Web usa cookie `carlo_session` HttpOnly + SameSite=Lax (Secure
sob HTTPS) pelo rewrite same-origin; mobile pede o token no corpo (`x-session-transport: bearer`) e
manda `Authorization: Bearer`. Senhas com argon2id; falha de credencial uniforme; rate limit em
cadastro e login; escrita só com `application/json` (defesa de CSRF).

Por quê: sessão opaca é revogável na hora (o critério "logout revoga" fica trivial), não exige
rotação de refresh token nem chave de assinatura, e cobre web e mobile com o mesmo use case. Better
Auth traria outra camada de rotas e tabelas fora do desenho de módulos. Login social (Google),
verificação de e-mail e recuperação de senha ficam para issues próprias.

## ADR-012 — Sem MinIO no compose por ora

**Aceita** · 2026-12 · SH-02

A imagem pública `minio/minio` deixou de ser publicada. Como nada usa S3 antes do BE-10 (anexos),
o `docker-compose.yml` sobe só PostgreSQL e Redis. O BE-10 escolhe o S3 local (ex.: SeaweedFS ou
outro compatível com S3) junto com o port de storage.
