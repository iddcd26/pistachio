# API

Copy `.env.example` to `.env` and configure its values:

```sh
cp .env.example .env
```

## Scripts

Run from `apps/api`:

- `npm run dev` — start the development server with automatic reload.
- `npm run build` — compile TypeScript into `dist`.
- `npm run start` — start the compiled server.
- `npm run db:generate` — generate database migrations from the schema.
- `npm run db:migrate` — apply database migrations.
- `npm run db:push` — apply the schema directly to the database.
- `npm run db:seed` — seed the database with initial data.
- `npm run db:studio` — open Drizzle Studio.
