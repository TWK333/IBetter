#!/bin/sh
set -e

echo "[entrypoint] IBetter starting…"

# ---- Run Prisma migrations (if DATABASE_URL is set) -------------------------
if [ -n "$DATABASE_URL" ]; then
  echo "[entrypoint] Running Prisma migrations…"
  node ./node_modules/prisma/build/index.js migrate deploy --schema=./prisma/schema.prisma
  echo "[entrypoint] Migrations applied."
else
  echo "[entrypoint] WARNING: DATABASE_URL not set — skipping migrations."
fi

# ---- Hand off to CMD ---------------------------------------------------------
exec "$@"
