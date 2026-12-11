# EasyTrack

Field-sales and distribution tracking app (Next.js Pages Router + Supabase).

## Setup
```bash
npm ci
npm run dev
```

Required environment variables (`.env.local`): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`; for invoice email `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`.

## Database migrations
Migrations live in `migrations/` and are applied manually, not during `npm run build`:
```bash
SUPABASE_DB_PASSWORD=... npm run migrate
```

## Scripts
`npm run dev` · `npm run build` · `npm run lint` · `npm run migrate`
