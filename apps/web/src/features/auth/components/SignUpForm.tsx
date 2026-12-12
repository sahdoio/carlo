'use client';

import { useRouter } from 'next/navigation';
import { useActionState, useId } from 'react';
import { signUp } from '@/lib/api-client';
import { emptyFormState, type FormState, fromApiError, networkError, text } from '../form-state';
import { Field } from './Field';
import { FormError } from './FormError';
import { SubmitButton } from './SubmitButton';

/** POST /api/users through the rewrite: creates the account and signs in. */
export function SignUpForm() {
  const router = useRouter();
  const id = useId();

  async function submit(_previous: FormState, formData: FormData): Promise<FormState> {
    const values = { name: text(formData, 'name'), email: text(formData, 'email') };
    try {
      const result = await signUp({
        ...values,
        password: text(formData, 'password'),
        passwordConfirmation: text(formData, 'passwordConfirmation'),
      });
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
        id={`${id}-name`}
        name="name"
        label="Nome"
        autoComplete="name"
        defaultValue={state.values.name}
        errors={state.fieldErrors.name}
      />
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
        label="Senha (mínimo de 8 caracteres)"
        autoComplete="new-password"
        errors={state.fieldErrors.password}
      />
      <Field
        id={`${id}-password-confirmation`}
        name="passwordConfirmation"
        type="password"
        label="Confirme a senha"
        autoComplete="new-password"
        errors={state.fieldErrors.passwordConfirmation}
      />
      <FormError message={state.formError} />
      <SubmitButton busy={pending || state.done} label="Criar conta" busyLabel="Criando conta…" />
    </form>
  );
}
