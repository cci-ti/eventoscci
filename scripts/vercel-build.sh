#!/bin/sh
set -eu

# The public origin is fixed for production. Preview keeps its own environment.
if [ "${VERCEL_ENV:-}" = production ]; then
  export NEXT_PUBLIC_SITE_URL=https://eventosycursos.camaraica.org.pe
fi

node --import tsx scripts/production-check.ts --vercel
exec yarn build
