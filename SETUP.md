# Setup local

Setup híbrido: **PostgreSQL e Redis no Docker** (`docker-compose.yml`); **API (NestJS) e web
(Next.js) no host**, com hot reload. Todo alvo do `Makefile` carrega o `.env` da raiz, que a API
(`main.ts`, `prisma.config.ts`, testes) e o `next.config.ts` também leem.

## Requisitos

- Node 24 LTS (`.nvmrc`): `nvm install && nvm use`
- pnpm via corepack: `corepack enable` (a versão vem de `packageManager` no `package.json`)
- Docker (Docker Desktop ou OrbStack)

## Primeira vez (e no dia a dia)

```bash
make go
```

Cria o `.env` a partir do `.env.example`, sobe PostgreSQL (`:5435`, bancos `carlo` e `carlo_test`)
e Redis (`:6382`), instala dependências, builda `@carlo/contracts`, aplica as migrations e sobe:

- API: http://localhost:3333/api/health
- Web: http://localhost:3040 (o `/api/*` do web é reescrito para a API)

## Comandos

| Comando                              | O que faz                                                    |
| ------------------------------------ | ------------------------------------------------------------ |
| `make up` / `make down`              | sobe / para os containers (os dados ficam)                   |
| `make dev`                           | migrations pendentes + API e web juntos                      |
| `make api` / `make web`              | só um dos apps                                               |
| `make test`                          | testes de todos os workspaces (a API usa o Postgres real)    |
| `make lint`                          | lint + typecheck                                             |
| `make build`                         | build de produção de tudo                                    |
| `make db-migrate`                    | aplica migrations pendentes                                  |
| `make db-migration create_garage`    | cria uma migration a partir do `schema.prisma` (sem aplicar) |
| `make db-status` / `make db-reset`   | estado das migrations / recria o banco de dev do zero        |
| `make db-shell` / `make redis-shell` | psql / redis-cli                                             |
| `make go-hard`                       | apaga os volumes e começa do zero                            |

Equivalentes com pnpm: `pnpm dev`, `pnpm test`, `pnpm --filter api <script>`,
`pnpm --filter web <script>` (carregue o `.env` antes, ou use o `make`).

## Testando a API na mão

Abra a pasta `bruno/` no [Bruno](https://www.usebruno.com), escolha o ambiente `Local` e rode a
pasta `Identity` em ordem. Os rate limits (cadastro 5 a cada 10 min, login 10 por minuto) ficam em
memória: reiniciar a API zera os contadores.

## Problemas comuns

- **Porta ocupada:** troque `POSTGRES_PORT`, `REDIS_PORT`, `API_PORT` ou `WEB_PORT` no `.env`
  (ajuste `DATABASE_URL`, `TEST_DATABASE_URL` e `API_URL` junto).
- **`Cannot find module '@carlo/contracts'`:** `pnpm --filter @carlo/contracts build` (o `make`
  e o Turborepo fazem isso antes de `dev`, `lint`, `typecheck` e `test`).
- **Cliente Prisma desatualizado:** `pnpm --filter api db:generate`.
