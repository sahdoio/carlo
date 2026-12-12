# Arquitetura do monorepo

## Visão macro

```txt
 apps/web (Next.js)     apps/mobile (Expo)     WhatsApp · MCP (fase 4)
        │                      │                        │
        └──── HTTP + stream ───┴────────────────────────┘
                               │
                      apps/api (NestJS)
          presentation → application → domain ← infrastructure
                               │
                 PostgreSQL · Redis/BullMQ · S3 · LLM providers

 packages/contracts      ← importado por api, web e mobile
 packages/design-tokens  ← importado por web e mobile
 packages/config         ← importado por todos (devDependency)
```

## Árvore alvo

```txt
carlo/
├── apps/
│   ├── api/
│   ├── web/
│   └── mobile/
├── packages/
│   ├── contracts/          @carlo/contracts
│   ├── design-tokens/      @carlo/design-tokens
│   └── config/             @carlo/config  (tsconfig/, eslint/, prettier)
├── docs/
│   ├── decisions.md
│   └── backlog.md
├── .agents/                rules/, architecture/, skills/ (fonte; .claude/skills aponta para cá)
├── .github/workflows/ci.yml
├── bruno/                  coleção Bruno com todos os endpoints
├── docker-compose.yml      postgres, redis
├── Makefile                comandos de dev (make help)
├── SETUP.md
├── AGENTS.md / CLAUDE.md
├── turbo.json
├── pnpm-workspace.yaml
├── package.json            scripts do root + packageManager
├── .nvmrc                  24
└── .npmrc
```

## Regras de dependência

| Pacote          | Pode importar                          | Não pode importar                 |
| --------------- | -------------------------------------- | --------------------------------- |
| `contracts`     | `zod`                                  | qualquer app, React, Nest, Prisma |
| `design-tokens` | nada (só TS puro)                      | React, Tailwind em runtime        |
| `api`           | `contracts`, `config`                  | `web`, `mobile`, `design-tokens`  |
| `web`           | `contracts`, `design-tokens`, `config` | `api`, `mobile`                   |
| `mobile`        | `contracts`, `design-tokens`, `config` | `api`, `web`                      |

- `contracts` **tem build** (`tsc` → `dist/`, ESM): a API roda em Node (ESM, Nest 12) e o Node não executa `.ts` dentro de `node_modules`. O Turborepo builda o `contracts` antes de `dev`, `lint`, `typecheck` e `test` dos apps (`dependsOn: ["^build"]`); `pnpm --filter @carlo/contracts dev` recompila em watch.
- `design-tokens` é **Just-in-Time**: exporta `.ts` e `theme.css` direto, e o Next transpila (`transpilePackages`).

## `contracts` por dentro

```txt
packages/contracts/src/
├── common/          money.ts (cents + currency), pagination.ts, ids.ts
├── vehicles/        vehicle.schema.ts
├── expenses/        expense.schema.ts, category.ts (enum das 11 categorias)
├── maintenance/
├── fuel/
├── timeline/
├── reports/         expense-summary.schema.ts
├── chat/            ui-parts.ts (expense_preview, record_confirmed, …)
└── index.ts
```

Cada arquivo exporta o schema e o tipo inferido:
`export const VehicleSchema = z.object({...}); export type Vehicle = z.infer<typeof VehicleSchema>;`

## `turbo.json` (base)

```json
{
  "$schema": "https://turborepo.com/schema.json",
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": [".next/**", "!.next/cache/**", "dist/**"] },
    "dev": { "cache": false, "persistent": true },
    "lint": {},
    "typecheck": { "dependsOn": ["^typecheck"] },
    "test": { "outputs": ["coverage/**"] }
  }
}
```

## Ambientes e variáveis

- Um `.env.example` por app (`apps/api/.env.example`, `apps/web/.env.example`, `apps/mobile/.env.example`)
- A API valida as envs na inicialização com zod e falha cedo se faltar alguma
- Web: só `NEXT_PUBLIC_*` vai para o browser. Mobile: só `EXPO_PUBLIC_*` vai para o bundle
- Chaves de LLM existem **só** na API
