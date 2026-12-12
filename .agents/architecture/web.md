# Arquitetura — `apps/web` (Next.js)

O web é a **primeira** interface a ser construída e a referência visual do mobile. Ele é mobile-first: em telas < 768px deve parecer o app.

## Stack

Next.js 16 (App Router, `cacheComponents`) · React 19 · Tailwind v4 com `@carlo/design-tokens` · zod (`@carlo/contracts`). Entram com as issues que precisarem: shadcn/ui (WEB-02), TanStack Query, cliente de streaming do chat (WEB-06, conforme o protocolo do BE-11), Recharts, Vitest + Testing Library, Playwright.

Leia `apps/web/AGENTS.md` e os docs em `apps/web/node_modules/next/dist/docs/` antes de usar uma API do Next: esta versão difere do que os modelos conhecem.

## Estado atual (WEB-03)

```txt
apps/web/src/
├── proxy.ts                          sem cookie de sessão → /login (checagem otimista)
├── app/
│   ├── layout.tsx                    fontes (Inter, Plus Jakarta Sans), globals.css com os tokens
│   ├── (auth)/login/page.tsx         público; quem já entrou vai para /
│   ├── (auth)/signup/page.tsx
│   └── (app)/page.tsx                privado: saudação + sair (Home real no WEB-05)
├── features/auth/                    form-state.ts, components/ (SignInForm, SignUpForm, SignOutButton, Field…)
└── lib/
    ├── api-client.ts                 único módulo que chama a API do browser (/api/*, parse com contracts)
    └── session.ts                    server-only: getCurrentUser() repassa o cookie à API (API_URL)
```

- **Sessão:** a API é a única juíza. Páginas privadas leem `getCurrentUser()` dentro de um
  `<Suspense>` (exigência do `cacheComponents`) e redirecionam para `/login`. Nada de
  `use cache: private` na sessão: depois do logout a página não pode mostrar o usuário antigo.

## Estrutura alvo

```txt
apps/web/src/
├── app/                              rotas finas, só composição
│   ├── (auth)/login/page.tsx
│   ├── (auth)/signup/page.tsx
│   ├── (app)/layout.tsx              app shell: sidebar (desktop) / tab bar (mobile)
│   ├── (app)/page.tsx                Início
│   ├── (app)/chat/[[...id]]/page.tsx
│   ├── (app)/garage/page.tsx
│   ├── (app)/garage/[vehicleId]/page.tsx
│   ├── (app)/reports/page.tsx
│   ├── (app)/insights/page.tsx
│   ├── dev/components/page.tsx       vitrine do design system (só em dev)
│   └── layout.tsx                    fontes, providers, theme.css
├── features/                         ← mesmos nomes que apps/mobile/src/features
│   ├── home/        components/, hooks/
│   ├── chat/        components/ (MessageList, Composer, parts/ExpensePreviewCard…), hooks/
│   ├── garage/
│   ├── expenses/
│   ├── reports/
│   ├── insights/
│   └── auth/
├── components/
│   ├── ui/                           shadcn gerado (Button, Card, Input…)
│   └── carlo/                        design system do Carlo: StatTile, CarloAvatar, SegmentedControl…
├── lib/
│   ├── api-client.ts                 fetch tipado + parse com schemas de @carlo/contracts
│   ├── query-client.ts
│   └── format.ts                     BRL, km, datas (pt-BR)
├── providers/                        QueryProvider, SelectedVehicleProvider
└── proxy.ts                          proteção de rotas (antigo middleware.ts)
```

## Regras

- **`app/` só compõe.** A lógica e a UI de verdade ficam em `features/<feature>`.
- **Server vs Client Components:** layout, shell e páginas são Server Components por padrão. O chat, os formulários, os gráficos e qualquer coisa com estado são Client (`'use client'`) no menor nó possível.
- **Dados:** a API é o NestJS. O cliente usa TanStack Query com hooks por feature (`useExpenseSummary(period)`). Não criar route handlers no Next que dupliquem regra de negócio.
- **Chat:** `useChat` aponta para o endpoint de streaming da API. Cada UI part do stream é renderizada por um componente de `features/chat/components/parts/` validado pelo schema de `contracts/chat`.
- **Estilo:** só classes que vêm dos tokens (`bg-primary`, `text-ink`, `rounded-card`). Nada de `#0866F5` no código.
- **Responsivo:** testar em 360px, 768px e 1440px. Sem scroll horizontal.
- **Acessibilidade:** foco visível, contraste AA, `aria-label` em botões só com ícone.

## Começando sem a API pronta

Enquanto BE-01…05 não ficam prontos, o web roda contra **fixtures tipadas** com os schemas de `contracts`, por meio do MSW ou de um `api-client` mock trocado por env (`NEXT_PUBLIC_API_MOCK=1`). Assim as telas (WEB-04/05/08) avançam em paralelo ao backend, e o contrato é validado nos dois lados.
