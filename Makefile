# Carlo — development commands.
#
# Hybrid setup: PostgreSQL and Redis run in Docker (docker-compose.yml); the NestJS API and the
# Next.js app run on the host with hot reload. Every target loads .env, so the API, the tools and
# the tests all see the same configuration.
#
#   make            list the targets
#   make go         first run / daily start: infra up, deps, migrations, then dev

-include .env
export

DC   := docker compose --file docker-compose.yml
API  := pnpm --filter api

# Positional arguments: `make db-migration create_garage`
ARGS := $(filter-out $(firstword $(MAKECMDGOALS)),$(MAKECMDGOALS))

.DEFAULT_GOAL := help
.PHONY: help go go-hard env up down restart ps logs setup contracts dev api web \
	db-migrate db-migration db-status db-reset db-shell redis-shell test lint typecheck build fmt clean

help: ## Show this help
	@printf "\nUsage: make <target> [args]\n\n"
	@grep -hE '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'
	@printf "\n"

# ---------------------------------------------------------------------------- lifecycle

go: env up setup db-migrate dev ## Start everything: infra, deps, migrations, API + web

go-hard: env ## Full reset: wipe the database and Redis volumes, then `make go`
	$(DC) down --volumes
	@$(MAKE) go

env: ## Create .env from .env.example when missing
	@test -f .env || (cp .env.example .env && echo "Created .env from .env.example")

up: env ## Start PostgreSQL and Redis (waits until healthy)
	$(DC) up -d --wait

down: ## Stop the containers (data is kept)
	$(DC) down

restart: down up ## Restart the containers

ps: ## Show the containers
	$(DC) ps

logs: ## Follow the container logs
	$(DC) logs -f --tail=20

setup: ## Install dependencies and build the shared packages
	pnpm install
	@$(MAKE) contracts

contracts: ## Build @carlo/contracts (the API runs its compiled output)
	pnpm --filter @carlo/contracts build

# ---------------------------------------------------------------------------- run

dev: db-migrate ## Run the API and the web app together (hot reload)
	pnpm dev

api: contracts ## Run only the API (nest start --watch)
	$(API) dev

web: contracts ## Run only the web app (next dev)
	pnpm --filter web dev

# ---------------------------------------------------------------------------- database

db-migrate: ## Apply pending migrations
	$(API) db:migrate

db-migration: ## Create a migration from schema.prisma without applying it: make db-migration create_garage
	$(API) db:migration $(ARGS)

db-status: ## Show the migrations and their state
	$(API) db:status

db-reset: ## Drop the development database and apply every migration again
	$(API) db:reset

db-shell: ## Open psql on the development database
	$(DC) exec postgres psql -U $(POSTGRES_USER) -d $(POSTGRES_DB)

redis-shell: ## Open redis-cli
	$(DC) exec redis redis-cli

# ---------------------------------------------------------------------------- quality

test: up ## Run every test (the API's against the real PostgreSQL)
	pnpm test

lint: ## Lint and type check every workspace
	pnpm lint
	pnpm typecheck

typecheck: ## Type check every workspace
	pnpm typecheck

build: ## Production build of every workspace
	pnpm build

fmt: ## Format the repository with Prettier
	pnpm format

clean: ## Remove build output
	rm -rf apps/api/dist apps/web/.next packages/contracts/dist

# Swallow positional arguments so `make db-migration create_garage` does not look for a target.
%:
	@:
