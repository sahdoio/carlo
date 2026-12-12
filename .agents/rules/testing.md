# Regra 4 — Testes

- **MUST** — Todo use case tem teste contra **PostgreSQL real** (`TEST_DATABASE_URL`, banco
  `carlo_test`), montado com os adapters reais da facade:

  ```ts
  const prisma = new PrismaService(testConfig());
  const identity = new UseCases(identityDeps(prisma, new FixedClock()));
  // … await identity.registerUser.execute(input) …
  ```

  Troque um port (o relógio) quando o tempo importa. `resetDatabase(prisma)` antes de cada teste.

- **MUST** — Todo endpoint tem teste HTTP sobre o app inteiro (`createTestApp()` + `supertest`)
  cobrindo seus status codes e o formato de erro.
- **MUST** — Todo módulo tem teste de isolamento: a pessoa B nunca lê nem altera dados da pessoa A.
- **MUST** — `test/architecture.test.ts` fica verde: ele falha quando um import quebra as regras de
  módulos e camadas de [architecture.md](architecture.md).
- **MUST** — Domínio puro (cálculos financeiros) tem testes unitários ao lado do código
  (`*.test.ts`), com casos de referência.
- **SHOULD** — Teste o comportamento pela API pública (`execute`, a rota HTTP), não detalhes
  internos.
- **MUST** — `pnpm lint`, `pnpm typecheck` e `pnpm test` passam (o CI roda os mesmos).
- Nomes de teste e mensagens de falha em inglês.
