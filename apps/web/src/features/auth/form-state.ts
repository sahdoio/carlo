import type { ApiError } from '@carlo/contracts';

/** What a sign-in or sign-up form shows after a submission. */
export type FormState = {
  /** Values to put back in the fields (React resets a form after its action). Never passwords. */
  values: Record<string, string>;
  /** API messages per field (`email`, `passwordConfirmation`…). */
  fieldErrors: Record<string, string[]>;
  /** A message that belongs to no single field. */
  formError: string | null;
  /** The request succeeded and the page is navigating away. */
  done: boolean;
};

export const emptyFormState: FormState = {
  values: {},
  fieldErrors: {},
  formError: null,
  done: false,
};

export const networkError =
  'Não conseguimos falar com o Carlo. Confira sua conexão e tente de novo.';

/** Field errors go next to their fields; anything else above the submit button. */
export function fromApiError(error: ApiError['error'], values: Record<string, string>): FormState {
  if (error.fields && Object.keys(error.fields).length > 0) {
    return { values, fieldErrors: error.fields, formError: null, done: false };
  }
  return { values, fieldErrors: {}, formError: error.message, done: false };
}

export function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}
