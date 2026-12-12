# Regra 5 — Fluxo de trabalho

## Spec primeiro — o GitHub Project

- **MUST** — Toda mudança de comportamento parte de uma **issue no GitHub Project**
  [Carlo MVP](https://github.com/users/sahdoio/projects/6) (`sahdoio/carlo`, issues `SH-*`, `BE-*`,
  `WEB-*`, `MOB-*`). A issue é a spec: escopo, critérios de aceite e dependências. Leia antes de
  codar: `gh issue view <n> -R sahdoio/carlo`.
- **MUST** — O código segue a spec, nunca o contrário. Se a implementação precisa de outro
  comportamento, atualize a issue primeiro (skill `carlo-spec`) e depois o código.
- **MUST** — Spec que ainda não existe é criada no Project, não no repositório (não há pasta
  `specs/`). `docs/backlog.md` é só o histórico do backlog inicial.
- **SHOULD** — Uma issue por branch (`feat/BE-04-garage`), PR com `Closes #N`.
- **SHOULD** — Decisões de produto e arquitetura vão para `docs/decisions.md` (ADR leve) e, quando
  mudam o produto, para a página do Notion (Side Projects → Carlo).

## Dependências

- **MUST** — Prefira a stack escolhida (NestJS, Prisma, zod, Next.js, Tailwind, LangChain.js/
  LangGraph para agentes). Pacote novo precisa de justificativa na issue ou no PR: o que a stack
  atual não cobre e por que aquela biblioteca. Se mudar a stack, registre um ADR.

## Endpoints

- **MUST** — Endpoint novo ou alterado tem teste HTTP cobrindo seus status codes, contrato em
  `packages/contracts` e request na coleção `bruno/` (uma pasta por módulo, com teste de status).

## Commits

- **MUST** — Commit e push só quando o usuário pedir.
- **SHOULD** — Conventional Commits em inglês: `feat(identity): add session rotation (BE-03)`.
- **MUST** — Commits e PRs são assinados só pelo dono do repositório: sem `Co-Authored-By` nem
  outra atribuição a IA (Claude, Codex…) na mensagem de commit ou na descrição do PR.

## Definição de pronto

1. `pnpm lint`, `pnpm typecheck` e `pnpm test` passam (o CI roda os mesmos).
2. Os critérios de aceite da issue foram conferidos com `make dev`.
3. A issue, os docs de `.agents/`, a coleção `bruno/` e o `SETUP.md` refletem a mudança.
