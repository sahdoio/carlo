---
name: agent-tool
description: Create or change a Carlo AI assistant tool (read tools like get_expenses, or write tools following the preview_* / confirm_* pattern) built with LangChain.js/LangGraph, its UI part and its eval cases. Use for BE-11…BE-15, BE-18 (MCP) and any change to apps/api/src/modules/assistant.
---

# Agent Tool do Carlo (LangChain.js + LangGraph)

Arquitetura do assistente: `.agents/architecture/api.md` (seção Assistente) e ADR-010.

## Princípios (não negociáveis)

- A tool chama um **use case** (pela facade do módulo dono), nunca o Prisma direto.
- O `userId` vem do contexto autenticado da conversa (`config.configurable.userId` no LangGraph),
  **nunca** de um argumento que a LLM preenche.
- Input e output são schemas zod de `packages/contracts`.
- Os números saem de cálculo determinístico. A LLM só redige em cima deles.
- Escrita exige o fluxo de duas etapas abaixo.
- Tools ficam em `modules/assistant/infra/tools/` (são adapters: podem importar `@langchain/*`).

## Tool de leitura

```ts
import { tool } from '@langchain/core/tools';

export const getExpenseSummaryTool = (expenses: ExpensesUseCases) =>
  tool(
    async (input, config) =>
      expenses.getExpenseSummary.execute(input, { userId: userIdFrom(config) }),
    {
      name: 'get_expense_summary',
      description:
        'Resumo de gastos de um veículo em um período. Use para perguntas como "quanto gastei…".',
      schema: GetExpenseSummaryInputSchema, // de @carlo/contracts
    },
  );
```

A `description` diz **quando** usar a tool, em pt-BR e com exemplo de pergunta.

## Tool de escrita (prévia → confirmação)

1. `preview_<x>`: normaliza a entrada (veículo, categoria, valor em centavos, data), resolve o
   veículo ("do Etios") ou pergunta quando houver ambiguidade, e cria uma `PendingOperation` com
   TTL. Retorna a UI part `<x>_preview` com o `pendingId`. **Não grava nada no domínio.**
2. A pessoa confirma (ou edita) no cliente.
3. `confirm_<x>({ pendingId, idempotencyKey })`: executa o use case. Uma segunda chamada com a mesma
   chave devolve o mesmo resultado, sem duplicar. Retorna a UI part `record_confirmed`.

## UI part

- Schema em `packages/contracts/src/chat/ui-parts.ts` (union discriminada por `type`).
- Renderer em `apps/web/src/features/chat/components/parts/` e no equivalente do mobile.

## Evals

Casos em pt-BR no dataset de evals (BE-15): frase real → tool esperada + argumentos esperados.

> "Acabei de gastar R$ 2.000 no mecânico, trocando os amortecedores e os discos de freio do Etios."
> → `preview_maintenance` · veículo Etios · Manutenção corretiva · 200000 centavos · itens
> [amortecedores, discos de freio] · data de hoje

## Checklist

- [ ] Teste: a tool não acessa dado de outro usuário
- [ ] Teste: `confirm` duplicado não duplica o registro
- [ ] Teste: `preview` não persiste no domínio
- [ ] A tool também pode ser exposta via MCP sem alteração
