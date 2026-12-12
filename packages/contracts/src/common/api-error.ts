import { z } from 'zod';

/**
 * Every API error: a stable `code` for clients (`identity.email_taken`), a `message` in pt-BR
 * for the person, and, for `validation.failed`, the messages per field.
 */
export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    fields: z.record(z.string(), z.array(z.string())).optional(),
  }),
});

export type ApiError = z.infer<typeof ApiErrorSchema>;
