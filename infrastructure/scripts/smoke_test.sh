#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-http://127.0.0.1}"

check_status() {
  local path="$1"
  local expected="${2:-200}"
  local code
  code="$(curl -sS -o /dev/null -w "%{http_code}" "${BASE_URL}${path}")"
  if [ "${code}" != "${expected}" ]; then
    echo "FAIL ${path}: expected ${expected}, got ${code}" >&2
    exit 1
  fi
  echo "OK ${path} -> ${code}"
}

check_status "/api/v1/health/live" 200
check_status "/api/v1/health/ready" 200
check_status "/api/v1/jobs" 200
check_status "/api/v1/results" 200
check_status "/api/v1/admit-cards" 200
check_status "/api/v1/answer-keys" 200
check_status "/api/v1/seo/sitemap-feed" 200
check_status "/api/v1/ads/config" 200
check_status "/api/v1/admin/dashboard" 401
check_status "/hi" 200
check_status "/en" 200
check_status "/robots.txt" 200
check_status "/sitemap.xml" 200
check_status "/admin/login" 200
echo "All production smoke checks passed."
