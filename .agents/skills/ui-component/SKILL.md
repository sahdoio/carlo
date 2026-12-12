---
name: ui-component
description: Create or change a Carlo design-system component (Button, Card, StatTile, CarloAvatar, SegmentedControl, ListItem, etc.) or a feature screen in apps/web or apps/mobile, keeping visual and API parity between web and mobile. Use for WEB-02, MOB-02 and any screen work.
---

# Componente do design system

## Onde fica

- Web: `apps/web/src/components/carlo/<Name>.tsx`, montado sobre `components/ui` (shadcn) quando houver base.
- Mobile: `apps/mobile/src/components/carlo/<Name>.tsx`, com NativeWind.
- O nome, as props e as variantes são **idênticos** nos dois. Se só um app existe ainda, escreva as props pensando no outro (nada de prop específica de DOM na API pública).

## Regras visuais (tokens)

- Cores: `primary` #0866F5 (marca, botão primário), `accent` #FF641C (ações e destaques), `warning` #FFBC32, `background` #F4F8FC, `ink` #0B1B3B (texto), `success` #16C55E.
- Use o nome do token, nunca o hex.
- Títulos em Plus Jakarta Sans, texto em Inter.
- Cards bem arredondados, sombra suave, muito respiro. Estilo clean, amigável e automotivo.
- Avatar do Carlo: estados `happy | neutral | listening | processing | confirming | alert`. Ele não compete com o logo.

## API de componente (padrão)

```ts
type StatTileProps = {
  label: string;
  value: string; // já formatado (formatBRL, formatKm)
  delta?: { value: number; direction: 'up' | 'down'; positiveIs: 'up' | 'down' };
  icon?: IconName;
  loading?: boolean;
};
```

- Variantes via `variant` (`'primary' | 'accent' | 'outline'`), não via booleans soltos.
- Estado `loading` com skeleton e estado vazio quando fizer sentido.

## Acessibilidade

- Contraste AA e foco visível (web).
- Botão só com ícone tem `aria-label` (web) ou `accessibilityLabel` (mobile).
- Respeitar Dynamic Type (mobile) e não quebrar em 360px (web).

## Entrega

- Adicione o componente à vitrine `/dev/components` com todas as variantes e estados.
- Teste de render básico (Testing Library) para variantes e estados.
- Em telas de feature: os dados vêm de hooks em `features/<feature>/hooks`, e o componente de tela só compõe.
