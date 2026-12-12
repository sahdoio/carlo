# Regra 2 — Arquitetura da API

A API é um **monolito modular** com **Clean Architecture pragmática** (ports and adapters), no
mesmo desenho do Desenrola: cada módulo tem `domain`, `app` e `infra`, e um kernel compartilhado
fica em `shared/`. Os módulos não são bounded contexts estritos; algum acoplamento é aceito. O guia
completo, com exemplos, está em [architecture/api.md](../architecture/api.md).

```
apps/api/src/
├── main.ts                  único lugar que lê variáveis de ambiente e sobe o app
├── app.module.ts            composição: SharedModule + cada módulo
├── modules/<module>/        uma área de negócio: identity, depois garage, expenses, assistant…
│   ├── <module>.module.ts   facade + composition root: liga adapters → ports → use cases
│   ├── index.ts             face pública do módulo para os outros módulos
│   ├── domain/              entidades (tipos), regras puras, erros, ports (interfaces)
│   ├── app/                 use cases + index.ts (Deps, UseCases)
│   └── infra/               adapters: prisma-*.ts (repositórios), http/ (controllers, guards), outros
└── shared/                  kernel compartilhado, usado por todos os módulos
    ├── domain/              DomainError, ValidationError/Fields, Clock
    └── infra/               config, prisma, http (filtro de erros, RequireJson, ZodBody, health), i18n
```

## Camadas dentro de um módulo

- **MUST** — As dependências apontam para dentro: `infra` → `app` → `domain`.
  - `domain` é TypeScript puro: não importa pacote nenhum (nem Nest, nem Prisma, nem zod); só
    `shared/domain` e domínios de módulos.
  - `app` usa só domínios (o seu ou de outro módulo) e o próprio `app`. Nunca `infra`, um
    framework, um driver (`@nestjs/*`, `@prisma/*`, `express`, `langchain`) ou o `app` de outro
    módulo.
  - `infra` pode usar o próprio módulo, `shared` e o `domain` de outros módulos.
- **MUST** — Regra de negócio mora em **use cases** (`modules/<m>/app`):
  - um arquivo por ação, uma classe por use case, um método público: `execute`;
  - nome com verbo primeiro: `RegisterUser`, `LogIn`, `CreateExpense`;
  - classes sem decorators do Nest: recebem ports no construtor e são montadas pela facade;
  - um use case nunca chama outro use case. Orquestração fica no controller (ou na tool do agente);
    lógica compartilhada vai para o domínio.
- **MUST** — **Só use cases alcançam a persistência**, e só por **ports de repositório**
  declarados em `modules/<m>/domain/ports.ts` e implementados em `modules/<m>/infra/prisma-*.ts`.
  Controllers, guards e tools nunca tocam Prisma.
- **MUST** — Todo outro recurso externo também é um port no domínio com adapter em `infra`: hash de
  senha, tokens, relógio quando o tempo importa, storage, fila, provedores de LLM (LangChain).
- **SHOULD** — Domínio **anêmico, mas real**: entidades são tipos simples; regras puras e pequenas
  sem I/O ficam ali (`normalizeEmail`); erros de domínio carregam chaves de mensagem.
- **MUST** — Cálculo financeiro é **função pura de domínio**, determinística e testada. A LLM explica
  números, nunca os calcula.

## Módulos

- **MUST** — Um módulo se expõe pela **facade** (`<module>.module.ts` + `index.ts`), que também é o
  composition root:
  - `<module>Deps(...)` devolve os adapters de produção como `app.Deps`;
  - o provider `UseCases` é `new UseCases(deps)`; testes trocam um port (o relógio) e montam o
    mesmo `UseCases`;
  - controllers e o guard global (identity) são registrados ali.
- **MUST** — `infra` é **privado** do módulo: ninguém de fora importa `modules/<m>/infra/**`. O que
  outros módulos precisam (ex.: `@CurrentUser()`) é reexportado pelo `index.ts` do módulo.
- **MAY** — Acoplamento entre módulos onde compensa: um use case pode depender do **domínio** de
  outro módulo (entidades e ports); a facade liga o adapter do outro módulo; um controller pode
  chamar `UseCases` de outro módulo pela facade.
- **MUST NOT** — Usar o `app` de outro módulo a partir de um use case ou domínio.
- **MUST** — `shared/` nunca usa um módulo. Algo só vai para `shared/` quando dois ou mais módulos
  precisam, ou quando é encanamento HTTP/banco transversal.
- O schema Prisma é um só (`apps/api/prisma/schema.prisma`), com seções por módulo; migrations
  formam uma sequência única (`prisma/migrations/`). Chaves de mensagem ficam no catálogo
  compartilhado, prefixadas pelo módulo (`identity.*`, `expenses.*`).

`apps/api/test/architecture.test.ts` aplica essas regras; `pnpm --filter api test` falha numa
violação.

## Onde as coisas ficam

| Necessidade                                   | Lugar                                               |
| --------------------------------------------- | --------------------------------------------------- |
| Entidade, tipo de valor, erro, regra pura     | `modules/<m>/domain/`                               |
| Port (repositório ou outro recurso externo)   | `modules/<m>/domain/ports.ts`                       |
| Use case                                      | `modules/<m>/app/<verbo>-<nome>.ts`                 |
| `Deps` e `UseCases` do módulo                 | `modules/<m>/app/index.ts`                          |
| Repositório Prisma                            | `modules/<m>/infra/prisma-<nome>.ts`                |
| Controllers, guards, decorators HTTP          | `modules/<m>/infra/http/`                           |
| Outro adapter (hash, tokens, LLM)             | `modules/<m>/infra/<nome>.ts`                       |
| Ligar adapters aos use cases                  | `modules/<m>/<m>.module.ts` (facade)                |
| Tools do agente (LangChain)                   | `modules/assistant/infra/tools/` (chamam use cases) |
| Falha comum a todos (validação)               | `shared/domain/validation.ts`                       |
| Filtro de erros, RequireJson, ZodBody, health | `shared/infra/http/`                                |
| Config (env validada com zod)                 | `shared/infra/config.ts`                            |
| Catálogo de mensagens                         | `shared/infra/i18n/pt-BR.ts`                        |
| Contratos HTTP (request/response)             | `packages/contracts/src/<module>/`                  |
