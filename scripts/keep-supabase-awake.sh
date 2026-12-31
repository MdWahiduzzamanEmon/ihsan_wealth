#!/bin/sh
# A free Supabase project is paused after 7 days without activity. One real database read
# keeps it awake. Run by cron on the server (scripts/ihsan.cron).
set -eu
ENV_FILE=${1:-/opt/ihsan/.env}
value() { sed -n "s/^$1=//p" "$ENV_FILE" | tr -d "\"'\r"; }
URL=$(value NEXT_PUBLIC_SUPABASE_URL)
KEY=$(value NEXT_PUBLIC_SUPABASE_ANON_KEY)
CODE=$(curl -sS -o /dev/null -w '%{http_code}' -m 60 --retry 3 --retry-delay 60 --retry-all-errors \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" "$URL/rest/v1/site_views?select=total_count&limit=1") || true
echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) supabase $CODE"
[ "$CODE" = 200 ]
