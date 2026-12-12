# Arquitetura — `apps/api` (NestJS)

**Monolito modular com Clean Architecture pragmática**, no mesmo desenho do Desenrola (lá em Rust,
aqui em TypeScript):

- o código é dividido em **módulos**, cada um com `domain`, `app` e `infra`;
- regras de negócio ficam em **use cases**;
- o domínio é **anêmico**, exceto motores de cálculo puros;
- dependências invertidas para todo recurso externo (ports no domínio, adapters na infra);
- um **kernel compartilhado** (`shared/`) guarda o que todos usam.

As regras estão em [rules/architecture.md](../rules/architecture.md); esta página as explica.

```
                    ┌──────────────── modules/<m> ─────────────────┐
 HTTP ─► Nest (guard global, filtro) ─► infra/http ─► app (use case)│
                    │                                  │ ports        │
                    │      infra/prisma-*, outros  ◄───┘ adapters     │
                    │      domain: tipos, regras, erros, ports        │
                    └─────────────────────────────────────────────────┘
        shared/domain (erros, validação, clock) · shared/infra (config, prisma, http, i18n)
```

```
apps/api/
├── prisma/
│   ├── schema.prisma             # um schema, seções por módulo
│   └── migrations/               # sequência única (prisma migrate)
├── prisma.config.ts              # CLI do Prisma; lê o .env da raiz
├── src/
│   ├── main.ts                   # lê o env (configFromEnv) e sobe o app
│   ├── app.module.ts             # AppModule.register(config): SharedModule + módulos
│   ├── modules/
│   │   └── identity/             # cadastro, login, sessões (BE-03)
│   │       ├── identity.module.ts  # facade + composition root: identityDeps, UseCases, guard
│   │       ├── index.ts            # face pública: IdentityModule, identityDeps, CurrentUser, User
│   │       ├── domain/             # user.ts, session.ts, errors.ts, ports.ts
│   │       ├── app/                # index.ts (Deps, UseCases), register-user.ts, log-in.ts, …
│   │       └── infra/              # prisma-users.ts, prisma-sessions.ts, argon2-hasher.ts,
│   │                               # random-tokens.ts, http/ (controller, guard, decorator)
│   └── shared/
│       ├── domain/               # errors.ts (DomainError), validation.ts (Fields), clock.ts
│       └── infra/
│           ├── config.ts         # env validada com zod → AppConfig
│           ├── clock.ts          # SystemClock
│           ├── prisma/           # PrismaService (+ generated/, fora do git)
│           ├── http/             # SharedModule, ErrorFilter, RequireJson, ZodBody, Public,
│           │                     # HealthController, configureApp
│           └── i18n/pt-BR.ts     # catálogo de mensagens por chave
└── test/                         # architecture, http-server, <module>.use-cases, <module>.http
```

## `domain` — tipos, regras, erros, ports

- **Anêmico**: tipos simples (`User`, `Session`, `NewUser`). Regras puras e pequenas sem I/O moram
  aqui (`normalizeEmail`, `sessionExpiry`); orquestração não.
- **Erros** estendem `DomainError`, com uma chave de mensagem e um `kind` semântico
  (`invalid | conflict | unauthenticated | forbidden | not_found`). O domínio não sabe de HTTP: o
  filtro compartilhado traduz `kind` → status e chave → texto.

  ```ts
  export class EmailTakenError extends DomainError {
    readonly kind = 'conflict';
    constructor() {
      super('identity.email_taken');
    }
  }
  ```

- **Ports** ficam em `domain/ports.ts`: as interfaces de que os use cases precisam. Repositórios
  (`UserRepository`) e todo outro recurso externo (`PasswordHasher`, `TokenGenerator`, `Clock`,
  depois storage e LLM). Ports falam tipos de domínio, nunca linhas do Prisma ou tipos HTTP.

## `app` — use cases

- **Um use case por arquivo, uma classe, um método público: `execute`.** Verbo primeiro.

  ```ts
  export class RegisterUser {
    constructor(
      private readonly users: UserRepository,   // ports, não classes concretas
      private readonly hasher: PasswordHasher,
    ) {}

    async execute(input: RegisterUserInput): Promise<User> { … }
  }
  ```

- Sem decorators do Nest: o use case é TypeScript puro e serve igual a um controller, a uma tool
  do agente, ao MCP Server ou ao WhatsApp.
- `app/index.ts` tem `Deps` (todos os ports + o relógio) e `UseCases`, que monta todos.
- Validação e regras moram aqui (`Fields` → `ValidationError` com chave por campo). Use case não
  sabe de HTTP: nada de cookies, status ou texto para o usuário.
- Use cases de dados do usuário recebem o `userId` do contexto autenticado e filtram por ele.

## `infra` — adapters do módulo (privados)

- **Driven adapters** implementam ports: `prisma-<nome>.ts` (o único lugar com Prisma do módulo;
  violação de unique P2002 vira erro de domínio aqui), `argon2-hasher.ts`, `random-tokens.ts`,
  depois o adapter de LLM (LangChain).
- **Driving adapter**: `infra/http/`. Controllers finos: fazem o parse do corpo com o schema de
  `@carlo/contracts` (`ZodBody`), pegam o usuário com `@CurrentUser()`, chamam um ou mais use cases
  e mapeiam o resultado para o contrato. Escritas usam `@UseGuards(RequireJson)`; rotas sensíveis,
  `ThrottlerGuard` + `@Throttle`.

## A facade — `<module>.module.ts` + `index.ts`

```ts
export function identityDeps(prisma: PrismaService, clock: Clock): Deps { … }  // adapters de produção

@Module({
  controllers: [IdentityController],
  providers: [
    { provide: UseCases, inject: [PrismaService, CLOCK],
      useFactory: (prisma, clock) => new UseCases(identityDeps(prisma, clock)) },
    { provide: APP_GUARD, useClass: SessionGuard },
  ],
  exports: [UseCases],
})
export class IdentityModule {}
```

`app.module.ts` importa cada módulo. Testes trocam o `CLOCK` (`overrideProvider`) ou montam
`new UseCases(identityDeps(prisma, clock))` direto.

## `shared` — o kernel compartilhado

- `shared/domain`: `DomainError`, `ValidationError`/`Fields`, port `Clock`.
- `shared/infra/http/SharedModule` (global): `APP_CONFIG`, `PrismaService`, `CLOCK`, logger pino
  com `x-request-id` (gerado ou ecoado), rate limiting (`@nestjs/throttler`, em memória por ora),
  `ErrorFilter` e `HealthController` (`GET /api/health`).
- `configureApp(app, config)`: prefixo `/api`, `trust proxy`, logger. Usado por `main.ts` e pelos
  testes HTTP, para os dois servirem a mesma API.
- `shared` nunca usa um módulo.

## Adicionando um módulo (ex.: garage)

1. `packages/contracts/src/garage/`: schemas de request/response.
2. `modules/garage/domain/`: tipos, erros com chaves `garage.*`, `ports.ts` com `VehicleRepository`.
3. `modules/garage/app/`: um arquivo por use case + `index.ts` com `Deps` e `UseCases`.
4. Schema Prisma (seção garage, toda tabela com `user_id`) e migration:
   `make db-migration create_garage` (ou `pnpm --filter api db:migration create_garage`).
5. `modules/garage/infra/prisma-vehicles.ts`: o repositório, filtrando por `userId` em toda query.
6. `modules/garage/infra/http/garage.controller.ts`; chaves novas no catálogo `pt-BR.ts`.
7. `modules/garage/garage.module.ts` + `index.ts`; registre em `app.module.ts`.
8. Testes: `test/garage.use-cases.test.ts`, `test/garage.http.test.ts` (com isolamento A/B) e
   requests em `bruno/garage/`.

## Assistente (fase 2) — LangChain.js + LangGraph

```
modules/assistant/
├── domain/        Conversation, PendingOperation, ports (ChatModel, ConversationRepository)
├── app/           chat.ts (monta contexto, chama o grafo, persiste), confirm-operation.ts
└── infra/
    ├── langgraph/ o grafo do agente (StateGraph), checkpointer, prompts/system.pt-BR.md
    ├── tools/     uma tool LangChain por arquivo: schema zod de contracts + chamada a um use case
    └── http/      endpoint de streaming do chat
```

- Cada tool recebe o `userId` do contexto da conversa, nunca da LLM, e chama um use case de outro
  módulo pela facade dele. As mesmas tools servem ao MCP Server (BE-18) e ao WhatsApp (BE-19).
- Escrita: `preview_*` cria uma `PendingOperation` e devolve uma UI part; `confirm_*` com
  idempotency key executa o use case.
- Provedor do modelo (Anthropic/OpenAI) escolhido por env, atrás do port.

## Convenções

- IDs: UUID v7 (`@default(uuid(7))`). Datas em UTC (`timestamptz`).
- Dinheiro: `BIGINT` em centavos + moeda; nunca float.
- Sem `any`; erros inesperados sobem até o filtro, que loga e responde 500 genérico.
- A biblioteca não lê `process.env`; só `main.ts`, `prisma.config.ts` e o suporte de testes.
