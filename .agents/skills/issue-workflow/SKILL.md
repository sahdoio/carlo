---
name: issue-workflow
description: Implement a Carlo backlog issue end to end (SH-*, BE-*, WEB-*, MOB-*): read the GitHub issue, branch, implement within scope, verify, open a PR and move the card in GitHub Project #6. Use when the user names an issue ID or number, or says "pega a próxima issue".
---

# Da issue ao PR

## 1. Entender

- Ache a issue: `gh issue list --repo sahdoio/carlo --search "<ID> in:title"`, depois `gh issue view <n> --repo sahdoio/carlo`.
- Para "próxima issue": `gh project item-list 6 --owner sahdoio --format json --limit 200` e escolha um item `Ready` de menor prioridade (P0 primeiro), cujas dependências (citadas no corpo, ex. "ver BE-14") já estejam fechadas.
- Leia `.agents/rules/`, o `.agents/architecture/<app>.md` relevante e o `docs/decisions.md`. Se a issue contradiz um ADR, pare e pergunte.
- Se o escopo estiver ambíguo, pergunte antes de codar. Os critérios de aceite são o contrato.

## 2. Branch

```bash
git switch main && git pull
git switch -c <feat|fix|chore>/<ID>-<slug-curto>
```

## 3. Implementar

- Só o escopo da issue. Se descobrir algo fora dele, anote para propor uma issue nova, sem implementar.
- Contratos novos vão primeiro em `packages/contracts`, depois na API e depois no cliente.
- Use as skills específicas: `carlo-spec`, `api-use-case`, `agent-tool`, `ui-component`.
- Escreva os testes junto com o código, não depois.

## 4. Verificar

```bash
make lint        # = pnpm lint (turbo, todos os workspaces)
make typecheck
make test        # sobe a infra; a API testa contra o Postgres real
```

Para UI, suba com `make dev` e confira em 360px e 1440px. Endpoint novo: request no `bruno/`. Marque cada critério de aceite como atendido ou não. Não marque o que não verificou.

## 5. PR

```bash
git add <arquivos> && git commit -m "feat(<escopo>): <resumo> (<ID>)"
git push -u origin HEAD
gh pr create --repo sahdoio/carlo --title "<ID> <título>" --body "<resumo, critérios de aceite com [x]/[ ], como testar>

Closes #<n>"
```

Mova o card para **In review**, ou para o status equivalente que existir. Liste as opções com `gh project field-list 6 --owner sahdoio`.

Só faça commit, push ou PR se o usuário pediu ou já autorizou esse fluxo nesta sessão. Sem `Co-Authored-By` nem atribuição a IA no commit ou no PR (`.agents/rules/workflow.md`).
