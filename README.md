# Eventos CCI

Fundación técnica de la Plataforma Digital de Eventos, Capacitaciones y Cursos de la Cámara de Comercio de Ica.

## Requisitos

- Node.js compatible con Next.js 16
- Yarn 1.x
- Supabase CLI
- Docker Desktop para el entorno local de Supabase

## Configuración local

1. Instalar dependencias:

   ```bash
   yarn install
   ```

2. Iniciar Supabase:

   ```bash
   yarn db:start
   ```

3. Copiar `.env.example` como `.env.local` y reemplazar sus valores con la salida de `supabase status`.

4. Reconstruir la base de datos y ejecutar el seed:

   ```bash
   yarn db:reset
   ```

5. Generar los tipos desde el esquema local:

   ```bash
   yarn types:db
   ```

6. Iniciar Next.js:

   ```bash
   yarn dev
   ```

## Validaciones

```bash
yarn lint
yarn typecheck
yarn build
yarn db:test
yarn release:check
yarn production:check
yarn smoke:production https://dominio-productivo
```

`yarn release:check` necesita Docker, Supabase CLI y los puertos locales de Supabase y 3101 libres. Usa una base efímera con todas las migraciones, datos de prueba y la suite SQL. Ejecuta también las pruebas de aplicación, compilación, SEO y acceso por rol. `yarn production:check` lee solo variables inyectadas por el entorno de destino.

## Activación en Supabase alojado

Cuando exista el proyecto remoto:

```bash
supabase login
supabase link --project-ref <project-ref>
supabase db push --dry-run
supabase db push --linked
supabase gen types typescript --linked > src/lib/supabase/database.types.ts
```

El seed local contiene fixtures demostrativos y no debe aplicarse en remoto.
Para datos iniciales reales existe `supabase/seed.production.sql`.

Después, configurar `NEXT_PUBLIC_SUPABASE_URL` y
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en `.env.local`.

La aplicación consulta categorías, expositores y actividades directamente mediante `supabase-js`. Las tablas con datos personales permanecen cerradas por RLS y las mutaciones administrativas requieren una cuenta interna autorizada.

La inscripción pública se realiza exclusivamente mediante `register_activity()`. Esta RPC valida periodo, duplicidad y cupos, calcula el precio y estado inicial, crea la asistencia pendiente y registra el evento de notificación en una sola transacción. No se conceden permisos anónimos directos sobre personas, inscripciones o asistencias.

## Acceso administrativo

El panel se encuentra en `/admin/login`. Para habilitar una cuenta interna:

1. Crear el usuario en Supabase Auth.
2. Vincular su `auth.users.id` con una persona existente mediante `user_accounts`.
3. Asignar el rol `operator` o `administrator` y mantener la cuenta activa.

No se incluyen contraseñas ni usuarios administrativos predeterminados en seeds.

## Producción

El hosting previsto es Vercel. La guía operativa, variables, smoke test y plan
de reversión están en `docs/produccion/despliegue-vercel.md`; el cierre se
registra con `docs/produccion/checklist-salida.md`.
