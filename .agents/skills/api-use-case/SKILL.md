---
name: api-use-case
description: Add or change a module, entity, repository port, use case, migration or REST endpoint in apps/api (NestJS modular monolith, Clean Architecture in src/modules/<module>/{domain,app,infra} + shared kernel, Prisma). Use for any BE-* backend domain work or when unsure where backend code belongs.
---

# Módulo ou feature no `apps/api`

Leia antes:

- `.agents/rules/architecture.md` (as regras);
- `.agents/architecture/api.md` (o guia, com formatos de código).

Código em inglês; texto para a pessoa usuária vira chave no catálogo `shared/infra/i18n/pt-BR.ts`.

## 0. Spec primeiro, e escolha o módulo

- O comportamento precisa existir como issue no Project (skill `carlo-spec`):
  `gh issue view <n> -R sahdoio/carlo`. Trabalhe pelos critérios de aceite.
- Módulo = área de negócio: `identity`, `garage`, `expenses`, `fuel`, `maintenance`, `timeline`,
  `reports`, `assistant`… Só crie um módulo quando houver issue para ele. Nunca ponha regra de
  negócio em `shared/`.

## 1. Contrato — `packages/contracts/src/<module>/`

Schemas zod de request/response (`export const XSchema = z.object(...); export type X = ...`),
exportados em `src/index.ts` com import `.js`. Request só fixa o formato; regras ficam no use case.

## 2. Domínio — `apps/api/src/modules/<m>/domain/`

- Tipos simples (`Vehicle`, `NewVehicle`), regras puras, constantes. Dinheiro em centavos inteiros.
- `errors.ts`: classes que estendem `DomainError` com `kind` e chave `<m>.*`.
- `ports.ts`: uma interface por necessidade externa. Repositórios recebem `userId` e filtram por ele.
- Nenhum import de pacote (nem Nest, Prisma, zod). Só `shared/domain` e domínios de módulos.

## 3. Use cases — `apps/api/src/modules/<m>/app/`

- Um arquivo por use case, verbo primeiro (`create-vehicle.ts` → `CreateVehicle`), um `execute`.
- Construtor recebe ports. Sem decorators do Nest.
- Valide com `Fields`: `fields.add('plate', 'garage.plate_invalid'); fields.throwIfAny();`.
- Dados do usuário: `execute(input, { userId })` e posse verificada antes de qualquer coisa.
- `app/index.ts`: `export type Deps = {...}` e `export class UseCases { constructor(deps) }`.
- Nunca use `infra`, `@nestjs/*`, `@prisma/*`, `langchain` nem o `app` de outro módulo. Nunca chame
  outro use case.

## 4. Schema e migration

Edite a seção do módulo em `apps/api/prisma/schema.prisma` (tabelas `@@map` em snake_case, toda
tabela de domínio com `user_id`, dinheiro `BigInt` em centavos) e gere a migration:

```bash
make db-migration create_<module>   # = pnpm --filter api db:migration create_<module>
make db-migrate
```

Nunca edite uma migration que já rodou fora da sua máquina.

## 5. Adapters — `apps/api/src/modules/<m>/infra/` (privado do módulo)

- `prisma-<nome>.ts`: `class PrismaVehicles implements VehicleRepository`. Filtra por `userId` em
  **toda** query; `isUniqueViolation(error)` → erro de domínio.
- `http/<m>.controller.ts`: `@Body(new ZodBody(Schema))`, `@CurrentUser()` (de
  `modules/identity/index.js`), `@UseGuards(RequireJson)` nas escritas. Mapeie para o contrato.
- Chaves novas em `shared/infra/i18n/pt-BR.ts`.

## 6. Facade — `<m>.module.ts` + `index.ts`

- `export function <m>Deps(prisma, clock): Deps`, provider `UseCases` via `useFactory`,
  `controllers`, `exports: [UseCases]`.
- `index.ts` reexporta o que outros módulos podem usar (nunca `infra` direto, só o que a facade
  decide expor).
- Registre o módulo em `src/app.module.ts`.

## 7. Testes e checagens

- `test/<m>.use-cases.test.ts`: `new UseCases(<m>Deps(prisma, new FixedClock()))` contra o Postgres
  de teste, `resetDatabase(prisma)` no `beforeEach` (inclua as tabelas novas no `TRUNCATE` de
  `test/support/database.ts`).
- `test/<m>.http.test.ts`: `createTestApp()` + `supertest`; todos os status codes; **B recebe 404
  nos recursos de A**.
- `bruno/<m>/`: um request por endpoint com teste de status.
- `pnpm --filter api lint typecheck test` (inclui `test/architecture.test.ts`).

## Sinais de problema — pare e corrija

- Controller, guard ou tool chamando Prisma.
- `app/` ou `domain/` importando `infra`, `@nestjs/*`, `@prisma/*`, `express` ou `langchain`.
- Use case recebendo classe concreta em vez de port; use case chamando use case.
- Import de `modules/<outro>/infra/**`; `shared/` importando um módulo.
- Query sem filtro de `userId`; `number` com casas decimais para dinheiro.
- Texto em pt-BR hard-coded no código da API (fora do catálogo).
