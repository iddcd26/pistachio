## Database

- SQLite uses Drizzle ORM with the libSQL client. The schema is in `src/db/schema.ts`, the connection is in `src/db/index.ts`, and Drizzle Kit is configured in `drizzle.config.ts`.
- Set `DB_FILE_NAME` as shown in `.env.example`. Database scripts are listed in `package.json`.

## Scripts

- Place standalone CLI scripts in `scripts/` and expose them through `package.json`.
- `npm run customer:create -- 09123456789` creates an OTP-only customer. It validates the phone number with Zod and prints the customer or a JSON error.
- `npm run order:create -- '<json>'` creates an order and its items atomically. It validates the customer ID, note, status, and item snapshots with Zod and prints the order or a JSON error; see `README.md` for the input format.

## Routes

- Group related routes in a separate Hono router under `src/routes/`, export it as default, and mount it with `app.route()` in `src/app.ts`.
- Validate request parameters, query strings, and bodies with Zod and `zValidator` from `@hono/zod-validator`. Access validated values with `c.req.valid()` and return a JSON error with status 400 for invalid input.
- Return JSON responses and use the existing `{ error: "..." }` format for errors. Return 404 for missing resources and rely on the centralized error handler in `src/app.ts` for unexpected errors.

## File uploads

- Store files in a subdirectory of `storage/` relative to the server's working directory. Generate UUID filenames with an extension based on the MIME type, create the directory recursively, and write with `flag: "wx"`. Save the public URL in the database and remove the uploaded file if the insert fails.
- `src/app.ts` serves everything under `storage/` publicly at the URL root before matching routes: `storage/wholesale-products/example.webp` maps to `/wholesale-products/example.webp`. Do not put private files there. The storage directory must persist across restarts.

## Authentication

- Use `adminOnly` or `customerOnly` from `src/middleware/auth.ts` to protect routes by role. The middleware verifies the signed `session` cookie and validates its claims with Zod; invalid sessions return 401 and role mismatches return 403.

## Tests

- Do not add tests.

<!-- hono-cli:start -->

## Hono CLI

- Verify changes with Hono CLI instead of a browser or curl: `npx hono request <path>`, `npx hono batch -` for flows. Run `npx hono --help` first.
<!-- hono-cli:end -->

## Hono documentation

Every page is available as Markdown using the `Accept: text/markdown` header:

```sh
curl -H 'Accept: text/markdown' https://hono.dev/docs/api/routing
```

Start from https://hono.dev/llms.txt to find pages and their descriptions. https://hono.dev/llms-full.txt contains the full documentation, and https://hono.dev/llms-small.txt contains a shorter version.
