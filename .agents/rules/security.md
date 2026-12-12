# Regra 3 — Segurança

- **MUST** — Senhas com argon2id (atrás do port `PasswordHasher`), nunca armazenadas, devolvidas ou
  logadas em texto. Parâmetros com segredo nunca vão para log (o logger redige `cookie`,
  `authorization` e `set-cookie`).
- **MUST** — Falha de credencial é uniforme: mesma mensagem e mesmo tempo exista ou não o e-mail
  (verificação contra um hash isca).
- **MUST** — Sessão: token aleatório de 256 bits; o banco guarda só o SHA-256. No web, cookie
  `carlo_session` HttpOnly, SameSite=Lax (Secure sob HTTPS); no mobile, `Authorization: Bearer`
  (pedido com o header `x-session-transport: bearer`). Sessão nova a cada login; logout revoga.
- **MUST** — Toda rota exige sessão (guard global do `identity`), exceto as marcadas `@Public()`.
- **MUST** — Rotas de escrita aceitam só `application/json` (`RequireJson`): é a defesa de CSRF de
  uma API same-origin sem CORS. O browser chega na API só pelo rewrite `/api/*` do Next.
- **MUST** — Rotas sensíveis (cadastro, login) têm rate limit (`@Throttle`).
- **MUST** — Erros da API seguem `{ error: { code, message, fields? } }` e nunca expõem detalhes
  internos: erro inesperado é logado no servidor e respondido com um 500 genérico.
- **MUST** — Isolamento por usuário: toda query de domínio filtra pelo `userId` da pessoa
  autenticada, que vem da sessão (`@CurrentUser()`), nunca do corpo da requisição nem de um
  argumento preenchido pela LLM. Todo módulo tem teste provando que A não lê nem altera dados de B.
- **MUST** — Escrita pelo assistente sempre exige prévia e confirmação (`preview_*` → confirmação
  da pessoa → `confirm_*` com idempotency key).
- **MUST** — Páginas autenticadas nunca entram em cache compartilhado (Next ou CDN).
- **MUST** — Nada de credencial no código além das credenciais locais de container em
  `.env.example`; `.env` nunca é commitado; a configuração vem de variáveis de ambiente lidas só em
  `main.ts` (e `TEST_DATABASE_URL` no suporte de testes). Chaves de LLM existem só na API.
