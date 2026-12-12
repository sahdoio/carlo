/**
 * Every text the API sends to a person, by key. Keys are prefixed by owner: `http.*` and
 * `validation.*` (shared), `identity.*`, later `garage.*`, `expenses.*`… The product speaks
 * pt-BR only for now; a second catalog makes this a lookup by locale.
 */
export const messages = {
  'http.bad_request': 'Não entendemos a requisição. Confira os dados enviados.',
  'http.not_found': 'Não encontramos o que você procurou.',
  'http.unsupported_media_type': 'Envie os dados como JSON (Content-Type: application/json).',
  'http.too_many_requests': 'Muitas tentativas. Espere um pouco e tente de novo.',
  'http.internal_error': 'Algo deu errado do nosso lado. Tente de novo em instantes.',
  'validation.failed': 'Alguns campos precisam de atenção.',

  'identity.name_required': 'Informe seu nome.',
  'identity.name_too_long': 'Use no máximo 120 caracteres.',
  'identity.email_required': 'Informe seu e-mail.',
  'identity.email_invalid': 'Informe um e-mail válido.',
  'identity.email_taken': 'Já existe uma conta com esse e-mail.',
  'identity.password_required': 'Informe sua senha.',
  'identity.password_too_short': 'A senha precisa ter pelo menos 8 caracteres.',
  'identity.password_too_long': 'A senha pode ter no máximo 128 caracteres.',
  'identity.password_confirmation_mismatch': 'As senhas não conferem.',
  'identity.invalid_credentials': 'E-mail ou senha incorretos.',
  'identity.unauthenticated': 'Entre na sua conta para continuar.',
} as const satisfies Record<string, string>;

export type MessageKey = keyof typeof messages;

export function isMessageKey(key: string): key is MessageKey {
  return Object.hasOwn(messages, key);
}

/** The text for a key; an unknown key falls back to the generic error, never to the key. */
export function translate(key: string): string {
  return isMessageKey(key) ? messages[key] : messages['http.internal_error'];
}
