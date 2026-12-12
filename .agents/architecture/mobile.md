# Arquitetura — `apps/mobile` (Expo)

O mobile segue o web: mesmas features, mesmos nomes e mesmos contratos. Muda só a camada de UI (componentes nativos com NativeWind).

## Stack

Expo SDK 58 · expo-router · NativeWind · TanStack Query · AI SDK (`@ai-sdk/react` com `expo/fetch` para streaming) · expo-secure-store · FlashList · react-native-svg + lib de gráficos · expo-camera, expo-audio, expo-notifications · EAS Build/Update

## Estrutura

```txt
apps/mobile/
├── src/
│   ├── app/                        expo-router
│   │   ├── (auth)/login.tsx
│   │   ├── (tabs)/_layout.tsx      tab bar: Início, Chat, Garagem, Relatórios
│   │   ├── (tabs)/index.tsx
│   │   ├── (tabs)/chat.tsx
│   │   ├── (tabs)/garage/…
│   │   ├── (tabs)/reports.tsx
│   │   ├── insights.tsx
│   │   └── _layout.tsx             fontes, providers
│   ├── features/                   ← espelha apps/web/src/features
│   ├── components/carlo/           Button, Card, StatTile, CarloAvatar… (mesmas props do web)
│   ├── lib/                        api-client.ts, secure-storage.ts, format.ts
│   └── providers/
├── app.config.ts                   ambientes dev/staging/prod
├── eas.json
├── metro.config.js                 config de monorepo + NativeWind
└── tailwind.config.js              preset de @carlo/design-tokens
```

## Pontos de atenção no monorepo

- **Metro + pnpm:** use o `.npmrc` com `node-linker=hoisted` (o caminho mais simples com Expo) ou configure `watchFolders`/`nodeModulesPaths` no Metro. Decidir no MOB-01 e registrar em `docs/decisions.md`.
- **Uma versão de React no repo inteiro.** Alinhe a versão de React do web com a que o Expo SDK exige. Duas cópias de React quebram hooks em runtime.
- **Auth:** tokens em `expo-secure-store` (bearer). No web, a sessão fica em cookie.
- **Streaming:** use `fetch` de `expo/fetch` no transport do `useChat` para ter streaming de verdade.

## Paridade com o web

Antes de criar uma tela no mobile, abra a versão web da mesma feature e reaproveite:

- hooks de dados, formatadores e schemas: mesma lógica (copiar só o que não puder ir para um pacote)
- nomes de componentes e props: idênticos
- textos de UI: idênticos
