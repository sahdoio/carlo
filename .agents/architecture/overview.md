# Visão geral da arquitetura

```
browser ──► Next.js (apps/web, :3040)
               └──/api/* rewrite──► NestJS API (apps/api, :3333) ──► PostgreSQL (Prisma)
app mobile (Expo, fase 1) ──Bearer──────┘                       └──► Redis (fase 2: filas, rate limit)
WhatsApp · MCP (fase 4) ──► mesmas tools e use cases da API
```

- O browser só fala com a origem do web. `next.config.ts` reescreve `/api/*` para `API_URL`, então
  o cookie de sessão é first-party e a API não precisa de CORS (ADR-007).
- A API é REST/JSON. Erros: `{ error: { code, message, fields? } }`, com `code` estável e `message`
  em pt-BR. O chat fará streaming pela mesma API (fase 2).
- A API é um monolito modular com Clean Architecture pragmática (ports and adapters), no desenho do
  Desenrola: `src/modules/<m>/{domain,app,infra}` + `src/shared`. Ver [api.md](api.md) e
  [rules/architecture.md](../rules/architecture.md).
- **IA:** o agente do Carlo (módulo `assistant`, fase 2) é orquestrado com **LangChain.js +
  LangGraph** (ADR-010), atrás de ports em `infra`. O agente chama _tools_; as tools chamam _use
  cases_; os use cases chamam repositórios. A IA nunca acessa o banco e nunca calcula números.
- Contratos HTTP são schemas zod em `packages/contracts` (fonte única para API, web e mobile).
  Tokens visuais em `packages/design-tokens`.
- PostgreSQL é a fonte da verdade. Redis só guarda estado de vida curta; perder o Redis nunca perde
  dado do usuário.
- Desenvolvimento híbrido: PostgreSQL e Redis no Docker Compose; API e web no host com hot reload
  ([SETUP.md](../../SETUP.md)).
