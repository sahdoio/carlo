---
name: carlo-spec
description: Read, create or update Carlo feature specs, which live as issues in the GitHub Project "Carlo MVP" (github.com/users/sahdoio/projects/6, repo sahdoio/carlo, IDs SH-*, BE-*, WEB-*, MOB-*), with labels by front and phase. Use before implementing a feature, when a spec is missing or outdated, when acceptance criteria change, or when the user asks to plan, split or reprioritize work.
---

# Specs no GitHub Project

A spec de cada feature é uma **issue** em `sahdoio/carlo`, no Project
[Carlo MVP](https://github.com/users/sahdoio/projects/6) (número `6`, owner `sahdoio`). O título
leva o ID (`[BE-03] Identity: autenticação e autorização`); labels marcam a frente (`shared`,
`backend`, `dashboard`, `mobile`, `ai`, `design-system`) e a fase (`phase-1`…`phase-5`). A página do
Notion (Side Projects → Carlo) guarda a visão de produto; `docs/backlog.md` foi a carga inicial.

## Ler

```bash
gh issue view <n> -R sahdoio/carlo
gh issue list -R sahdoio/carlo --search "BE-04 in:title"
gh project item-list 6 --owner sahdoio --format json --limit 200
```

Respeite dependências citadas no corpo: não comece uma issue cujas dependências estão abertas sem
avisar o usuário.

## Modelo do corpo

```markdown
### Contexto

<o que a pessoa consegue fazer, e por quê>

### Escopo

- <itens>

### Contrato

<endpoints (método, path, body, status), telas, modelo de dados — quando conhecidos>

### Critérios de aceite

- [ ] <comportamento observável e testável>

### Fora do escopo

- <o que fica de fora de propósito>
```

## Criar

```bash
gh issue create -R sahdoio/carlo --title "[BE-20] <título>" --body-file <arquivo> \
  --label backend,phase-2
gh project item-add 6 --owner sahdoio --url <url-da-issue>
```

## Atualizar

- `gh issue edit <n> -R sahdoio/carlo --body-file <arquivo>`, preservando o modelo e as caixas já
  marcadas.
- Quando o código revela uma mudança de comportamento necessária, atualize a issue **antes** do
  código e avise o usuário.
- Escreva o corpo num arquivo temporário do scratchpad, nunca no repositório.

## Regras

- Pergunte antes de criar, fechar ou repriorizar issues, a menos que o usuário tenha pedido;
  editar uma issue para refletir uma mudança combinada é ok.
- Não crie `specs/` nem arquivos de spec no repositório.
- Decisões de arquitetura vão para `docs/decisions.md`; decisões de produto também para o Notion.
