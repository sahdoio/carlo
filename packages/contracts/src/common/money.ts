import { z } from 'zod';

/** Valor monetário em centavos (inteiro). Nunca use float para dinheiro. */
export const MoneySchema = z.object({
  amountCents: z.number().int(),
  currency: z.literal('BRL').default('BRL'),
});

export type Money = z.infer<typeof MoneySchema>;
