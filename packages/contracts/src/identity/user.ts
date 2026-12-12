import { z } from 'zod';

/** The signed-in person, as the API returns them. */
export const UserSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.email(),
  createdAt: z.iso.datetime(),
});

export type User = z.infer<typeof UserSchema>;

export const UserEnvelopeSchema = z.object({ user: UserSchema });
export type UserEnvelope = z.infer<typeof UserEnvelopeSchema>;
