# API

Copy `.env.example` to `.env` and configure its values:

```sh
cp .env.example .env
```

## Push subscriptions

Run `npm run push:generate-keys` from `apps/api` once and add the printed
`VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` values to `.env`. Keep the private
key secret and retain the same key pair across restarts and deployments.
Set `VAPID_SUBJECT` to a contact address such as `mailto:admin@example.com`.
Apply the updated schema with `npm run db:push` (or your migration workflow),
then restart the API. The dashboard needs HTTPS or localhost.

After an order is committed, the API sends a push message to subscribed admins.
Expired subscriptions are removed. Delivery is best-effort: a server restart or
push service failure can prevent a notification, but cannot undo the order.
Only supported browser push services (Google, Mozilla, Apple, and Windows) are
accepted as subscription endpoints.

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
- `npm run push:generate-keys` — print a new VAPID key pair. Keep it private.
- `npm run customer:create -- 09123456789` — create an OTP-only customer.
  The command prints the new customer as JSON, or a JSON error and a nonzero
  exit code if the phone number is invalid, already in use, or creation fails.
- `npm run order:create -- '{"customerId":1,"note":"Deliver in the morning","status":"pending","items":[{"title":"Pistachios","unitPrice":1000000,"quantity":1}]}'`
  — create an order for an existing customer. Provide a nonempty note, a status
  (`pending`, `processing`, `completed`, or `cancelled`), and at least one item;
  prices must be nonnegative integers and quantities positive integers. The
  command prints the order and items as JSON, or a JSON error and a nonzero exit
  code.
