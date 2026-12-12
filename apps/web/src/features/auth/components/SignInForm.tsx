'use client';

import { useRouter } from 'next/navigation';
import { useActionState, useId } from 'react';
import { signIn } from '@/lib/api-client';
import { emptyFormState, type FormState, fromApiError, networkError, text } from '../form-state';
import { Field } from './Field';
import { FormError } from './FormError';
import { SubmitButton } from './SubmitButton';

/** POST /api/session through the rewrite; the API sets the session cookie. */
export function SignInForm() {
  const router = useRouter();
  const id = useId();

  async function submit(_previous: FormState, formData: FormData): Promise<FormState> {
    const values = { email: text(formData, 'email') };
    try {
      const result = await signIn({ email: values.email, password: text(formData, 'password') });
      if (!result.ok) return fromApiError(result.error, values);
    } catch {
      return { ...emptyFormState, values, formError: networkError };
    }

    router.replace('/');
    router.refresh();
    return { ...emptyFormState, values, done: true };
  }

  const [state, action, pending] = useActionState(submit, emptyFormState);

  return (
    <form action={action} noValidate className="flex flex-col gap-5">
      <Field
        id={`${id}-email`}
        name="email"
        type="email"
        label="E-mail"
        autoComplete="email"
        defaultValue={state.values.email}
        errors={state.fieldErrors.email}
      />
      <Field
        id={`${id}-password`}
        name="password"
        type="password"
        label="Senha"
        autoComplete="current-password"
        errors={state.fieldErrors.password}
      />
      <FormError message={state.formError} />
      <SubmitButton busy={pending || state.done} label="Entrar" busyLabel="Entrando…" />
    </form>
  );
}
