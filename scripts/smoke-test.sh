#!/usr/bin/env bash
# End-to-end CRUD check. Usage: bash scripts/smoke-test.sh [BASE_URL]
# Creates a temporary student and deletes it again.
set -euo pipefail

BASE_URL="${1:-http://localhost:8080}"
BASE_URL="${BASE_URL%/}"
ID="SMOKE-$(date +%s)"
EMAIL="smoke.$(date +%s)@example.com"
FAILED=0

# check <label> <expected status> <method> <path> [json body]
check() {
  local label="$1" expected="$2" method="$3" path="$4" body="${5:-}"
  local args=(-s -o /dev/null -w '%{http_code}' -X "$method" "$BASE_URL$path")
  if [[ -n "$body" ]]; then
    args+=(-H 'Content-Type: application/json' -d "$body")
  fi
  local actual
  actual="$(curl "${args[@]}")" || actual="000"
  if [[ "$actual" == "$expected" ]]; then
    echo "PASS  $label ($actual)"
  else
    echo "FAIL  $label (expected $expected, got $actual)"
    FAILED=1
  fi
}

STUDENT="{\"studentId\":\"$ID\",\"name\":\"Test Student\",\"email\":\"$EMAIL\",\"course\":\"Computer Science\",\"marks\":80}"
REPLACEMENT="{\"name\":\"Updated Student\",\"email\":\"$EMAIL\",\"course\":\"Data Science\",\"marks\":90}"

check "health"                 200 GET    /health
check "create"                 201 POST   /api/students "$STUDENT"
check "duplicate rejected"     409 POST   /api/students "$STUDENT"
check "invalid input rejected" 400 POST   /api/students '{"studentId":"x","marks":500}'
check "malformed JSON"         400 POST   /api/students '{bad'
check "list"                   200 GET    /api/students
check "read one"               200 GET    "/api/students/$ID"
check "replace (PUT)"          200 PUT    "/api/students/$ID" "$REPLACEMENT"
check "partial update (PATCH)" 200 PATCH  "/api/students/$ID" '{"marks":95}'
check "delete"                 200 DELETE "/api/students/$ID"
check "gone after delete"      404 GET    "/api/students/$ID"

if [[ "$FAILED" -eq 0 ]]; then echo "All checks passed"; else echo "Some checks failed"; exit 1; fi
