# Carlo — guia para agentes

Carlo é um micro-SaaS **AI-first** de gestão de veículos pessoais: gastos, manutenções,
abastecimentos e histórico, com uma conversa como interface principal.

> **Princípio:** Carlo não é um CRUD com IA. É um assistente de IA com interfaces visuais
> complementares.

Monorepo pnpm + Turborepo: **API em NestJS** (monolito modular, Clean Architecture no desenho do
Desenrola, Prisma + PostgreSQL; agentes com **LangChain.js + LangGraph**) e **web em Next.js**
(App Router, Tailwind v4). O mobile (Expo) entra no MOB-01. As specs vivem no **GitHub Project**
[Carlo MVP](https://github.com/users/sahdoio/projects/6), uma issue por feature (`SH-*`, `BE-*`,
`WEB-*`, `MOB-*`); a página de produto está no Notion (Side Projects → Carlo).

## Layout

| Caminho                                          | O que mora ali                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------- |
| `apps/api/`                                      | API REST — ver [architecture/api.md](.agents/architecture/api.md)       |
| `apps/web/`                                      | App web — ver [architecture/web.md](.agents/architecture/web.md)        |
| `packages/contracts/`                            | Schemas zod + tipos compartilhados (fonte única dos contratos HTTP)     |
| `packages/design-tokens/`                        | Cores, fontes, raios (web + mobile)                                     |
| `packages/config/`                               | tsconfig base                                                           |
| `Makefile`, `docker-compose.yml`, `.env.example` | Comandos de dev e infraestrutura local — ver [SETUP.md](SETUP.md)       |
| `bruno/`                                         | Coleção [Bruno](https://www.usebruno.com) com todos os endpoints da API |
| `docs/`                                          | Decisões (`decisions.md`) e backlog inicial (`backlog.md`)              |
| `.agents/rules/`                                 | Regras que toda mudança segue                                           |
| `.agents/architecture/`                          | Como cada app é estruturado e por quê                                   |
| `.agents/skills/`                                | Skills do projeto (linkadas em `.claude/skills/`)                       |
| `.github/workflows/`                             | CI: lint, typecheck, testes da API em PostgreSQL real, build            |

## Rodando

Setup híbrido: PostgreSQL e Redis no Docker; API e web no host com hot reload. Requisitos: Node 24
(`.nvmrc`), pnpm via corepack e Docker. Guia completo: [SETUP.md](SETUP.md).

```bash
make                 # lista os alvos
make go              # .env, infra, deps, migrations, API (:3333) + web (http://localhost:3040)
make dev             # API + web
make test            # testes (sobe a infra; a API testa contra o Postgres real)
make lint            # lint + typecheck de todos os workspaces
make db-migration create_garage   # nova migration; depois make db-migrate
```

## Inegociáveis

- **Idioma:** código, commits e identificadores em inglês; texto de UI, mensagens da API, prompts
  do Carlo e docs de produto/agentes em pt-BR ([language.md](.agents/rules/language.md)).
- **API: monolito modular, Clean Architecture pragmática** (ports and adapters).
  - Código em `src/modules/<module>/{domain,app,infra}` + kernel em `src/shared/`.
  - Dentro do módulo, dependências apontam para dentro: `domain` ← `app` ← `infra`.
  - Regra de negócio mora em **use cases**: uma classe com um `execute` por arquivo, em `app/`.
  - Só use cases alcançam a persistência, e só por **ports de repositório** declarados no domínio
    e implementados em `infra`. Todo outro recurso externo (hash, relógio, LLM) é invertido igual.
  - Módulos podem usar o domínio de outro módulo, nunca seus use cases ou adapters.
  - Detalhes em [architecture.md](.agents/rules/architecture.md).
- **Contratos em `packages/contracts`.** Um tipo que cruza a fronteira API ↔ cliente nasce como
  schema zod ali; nunca duplique em um app.
- **Sem cor, fonte ou raio solto nos apps.** Tudo vem de `packages/design-tokens`.
- **Dinheiro em centavos (inteiro) + moeda.** Formatação (`R$ 1.234,56`) só na borda da UI.
- **Isolamento por usuário.** Toda query de domínio filtra por `userId`; um teste prova que A não
  acessa dados de B.
- **A IA não acessa o banco.** O agente chama _tools_, as tools chamam _use cases_.
- **Escrita pelo assistente exige prévia e confirmação** (`preview_*` → confirmação → `confirm_*`
  com idempotency key). **Cálculo financeiro é determinístico**: a LLM explica, não calcula.
- **Paridade web ↔ mobile:** mesma feature, mesmo nome de pasta, componente e props.
- **Spec primeiro** (issue no GitHub Project) e **testes em PostgreSQL real**.

Skills:

- `issue-workflow` — da issue ao PR.
- `carlo-spec` — lê, cria e atualiza specs (issues) no GitHub Project.
- `api-use-case` — módulo, use case, repositório, migration ou endpoint na API.
- `agent-tool` — tools do assistente (LangChain.js/LangGraph), prévia/confirmação, evals.
- `ui-component` — componentes do design system e telas (web/mobile).

## Regras (leia todas antes de mudar qualquer coisa)

@.agents/rules/language.md
@.agents/rules/architecture.md
@.agents/rules/workflow.md
@.agents/rules/security.md
@.agents/rules/testing.md

## Arquitetura

@.agents/architecture/overview.md
@.agents/architecture/api.md
@.agents/architecture/web.md
@.agents/architecture/monorepo.md

Decisões: [docs/decisions.md](docs/decisions.md). Leia antes de propor outra stack ou padrão.
