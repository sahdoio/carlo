# Regra 1 — Idioma

- **MUST** — Código, identificadores, comentários, mensagens de log, nomes de teste, SQL/migrations,
  commits e PRs ficam em **inglês**.
- **MUST** — Texto que a pessoa usuária lê fica em **português (pt-BR)**: telas, mensagens de erro
  da API, prompts do Carlo.
  - Na API, nunca escreva o texto no código do módulo: o erro carrega uma **chave**
    (`identity.email_taken`) e o texto mora no catálogo `apps/api/src/shared/infra/i18n/pt-BR.ts`.
  - No web, o texto fica nos componentes de `features/<feature>` (só há pt-BR por enquanto).
- **SHOULD** — Documentação de produto e de agentes (`AGENTS.md`, `.agents/`, `docs/`, `SETUP.md`)
  fica em pt-BR, como a página do Notion.
- Conversas com o usuário podem ser em português; o que entra no repositório segue esta regra.
