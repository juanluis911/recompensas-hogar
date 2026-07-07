# Recompensas Hogar

PWA familiar para dividir las tareas del hogar, ponerles precio, y calcular
al final de la semana cuánto le toca a cada quien.

Hecho con **React + TypeScript + Vite + Tailwind + Supabase**, instalable como
app (PWA) en el celular de cada integrante.

## 1. Crear el proyecto en Supabase

1. Entra a [supabase.com](https://supabase.com) y crea un proyecto nuevo (gratis).
2. Ve a **SQL Editor → New query**, pega todo el contenido de
   [`supabase/schema.sql`](./supabase/schema.sql) y ejecútalo.
   - Esto crea las tablas, la vista pública, la función de login por PIN,
     el catálogo inicial de tareas y 4 integrantes de ejemplo con PINs
     `0000` (admin), `1111`, `2222`, `3333`.
   - **Antes de usarla con tu familia**, entra a la tabla `family_members`
     y actualiza los nombres reales y los PINs (usa la consola SQL con
     `update family_members set nombre = 'Nombre real', pin_hash = crypt('nuevo_pin', gen_salt('bf')) where nombre = 'Mamá';`).
3. Ve a **Project Settings → API** y copia:
   - `Project URL` → será tu `VITE_SUPABASE_URL`
   - `anon public key` → será tu `VITE_SUPABASE_ANON_KEY`

## 2. Correr el proyecto localmente

```bash
npm install
cp .env.example .env.local
# pega tus valores de Supabase en .env.local
npm run dev
```

## 3. Desplegar en Vercel

1. Importa este repositorio en [vercel.com](https://vercel.com/new).
2. En **Environment Variables**, agrega:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Deploy. Framework preset: **Vite** (Vercel lo detecta solo).

## Nota sobre seguridad (importante, léela)

Este proyecto usa un modelo de seguridad **ligero**, pensado para el uso de
una familia de confianza — no para un producto público multi-usuario:

- El PIN evita registros accidentales o confusiones entre integrantes, pero
  **no es una barrera criptográfica fuerte a nivel de base de datos**, porque
  no usamos Supabase Auth (para mantener el login simple para las niñas).
- La tabla `family_members` sí está bloqueada (nadie puede leer los PINs
  desde el cliente), pero `task_catalog`, `task_logs` y
  `weekly_settlements` son de lectura/escritura abiertas para quien tenga
  la URL de la app.
- Si más adelante quieres subir el nivel de seguridad (por ejemplo, si vas a
  compartir la app fuera de la familia), la recomendación es migrar a
  **Supabase Auth** con una cuenta por integrante y políticas RLS basadas en
  `auth.uid()`.

## Estructura

```
src/
  components/     Piezas de UI reutilizables (TaskCard, ReceiptCard, Modal...)
  pages/          LoginPage, MemberHome, AdminDashboard
  lib/            Supabase client, AuthContext, tipos, utilidades de semana
supabase/
  schema.sql      Tablas, RLS, función de login, catálogo inicial de tareas
```

## Funcionalidades

**Integrantes (esposa e hijas):**
- Registran tareas del catálogo con un toque (especificando área cuando aplica).
- Ven su semana en formato de "recibo" con el total acumulado.

**Admin (tú):**
- Aprueba o rechaza tareas reportadas.
- Administra el catálogo de tareas y sus precios.
- Ve el resumen semanal de todos y cierra la semana marcando los pagos.

## Próximos pasos sugeridos

- Subir foto de evidencia al registrar una tarea (Supabase Storage).
- Notificaciones push cuando hay tareas por aprobar.
- Historial de semanas pasadas con gráficas.
- Migrar a Supabase Auth si se necesita más seguridad.
