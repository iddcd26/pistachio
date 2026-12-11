# API

Copy `.env.example` to `.env` and configure its values:

```sh
cp .env.example .env
```

## Admin password

Authenticated admins can change their own password with `PATCH /auth/password`
using JSON `{ "currentPassword": "...", "newPassword": "..." }`. The new
password must be 8–128 characters. Existing sessions remain valid.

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
- `npm run customer:create -- 09123456789` — create an OTP-only customer.
  The command prints the new customer as JSON, or a JSON error and a nonzero
  exit code if the phone number is invalid, already in use, or creation fails.
- `npm run order:create -- '{"customerId":1,"note":"Deliver in the morning","status":"pending","items":[{"title":"Pistachios","unitPrice":1000000,"quantity":1}]}'`
  — create an order for an existing customer. Provide a nonempty note, a status
  (`pending`, `processing`, `completed`, or `cancelled`), and at least one item;
  prices must be nonnegative integers and quantities positive integers. The
  command prints the order and items as JSON, or a JSON error and a nonzero exit
  code.
