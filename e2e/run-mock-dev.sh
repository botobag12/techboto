#!/bin/sh
# Start the mock Supabase API, then the Next dev server against it.
# Used by playwright.mock.config.mjs only — the default e2e run
# keeps the honest no-data behaviour (no keys, empty states).
# The trap kills the mock server when Playwright stops this script.
set -e
node e2e/mock-supabase.mjs &
MOCK_PID=$!
trap "kill $MOCK_PID" EXIT INT TERM
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 \
  NEXT_PUBLIC_SUPABASE_ANON_KEY=mock-anon-key \
  SUPABASE_SERVICE_ROLE_KEY=mock-service-key \
  npm run dev
