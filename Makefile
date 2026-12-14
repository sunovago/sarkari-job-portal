.PHONY: install dev build test lint format migrate migration docker-up docker-down logs

install:
	pnpm install
	cd apps/api && uv sync --extra dev

dev:
	@echo "Start backend: cd apps/api && uv run uvicorn app.main:app --reload --port 8000"
	@echo "Start frontend: pnpm dev:web"

build:
	pnpm build:web

test:
	cd apps/api && uv run pytest
	pnpm test:web

lint:
	cd apps/api && uv run ruff check .
	pnpm lint:web
	pnpm typecheck:web

format:
	cd apps/api && uv run ruff format .
	pnpm format

migrate:
	cd apps/api && uv run alembic upgrade head

migration:
	cd apps/api && uv run alembic revision --autogenerate -m "$(m)"

docker-up:
	docker compose up -d --build

docker-down:
	docker compose down

logs:
	docker compose logs -f --tail=100
