/**
 * Carlo's visual values, the single source for web and mobile (identity from the Notion page).
 * `theme.css` mirrors them for Tailwind v4 on the web; keep both in sync.
 */
export const colors = {
  primary: '#0866F5', // vibrant blue: brand, primary button
  accent: '#FF641C', // orange: actions and highlights
  warning: '#FFBC32', // yellow: details and attention
  background: '#F4F8FC', // neutral white: page background
  surface: '#FFFFFF', // cards and inputs
  ink: '#0B1B3B', // navy: text and contrast
  inkMuted: '#52607A', // secondary text (AA on surface and background)
  line: '#D9E2EE', // borders
  success: '#16C55E', // confirmations
  danger: '#C62828', // errors (AA on surface)
} as const;

export const fonts = {
  heading: 'Plus Jakarta Sans',
  body: 'Inter',
} as const;

export const radius = {
  control: '0.75rem',
  card: '1.25rem',
  pill: '9999px',
} as const;

export type ColorToken = keyof typeof colors;
