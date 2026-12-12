# Carlo

Seu assistente automotivo inteligente. Toda a história do seu carro, a uma conversa de distância.

Micro-SaaS AI-first para gestão de veículos pessoais: gastos, manutenções, abastecimentos e
histórico, registrados e consultados por conversa.

- **API:** NestJS (monolito modular, Clean Architecture), Prisma + PostgreSQL, LangChain.js/LangGraph
- **Web:** Next.js 16 (App Router), Tailwind v4
- **Monorepo:** pnpm + Turborepo, contratos zod compartilhados

```bash
make go   # infra, dependências, migrations, API (:3333) e web (http://localhost:3040)
```

Setup completo em [SETUP.md](SETUP.md); guia para agentes e regras em [AGENTS.md](AGENTS.md);
specs no [GitHub Project](https://github.com/users/sahdoio/projects/6).
