#!/usr/bin/env sh
set -eu

cd apps/api
uv run alembic upgrade head
