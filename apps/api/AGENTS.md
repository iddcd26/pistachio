## Database

- SQLite uses Drizzle ORM with the libSQL client. The schema is in `src/db/schema.ts`, the connection is in `src/db/index.ts`, and Drizzle Kit is configured in `drizzle.config.ts`.
- Set `DB_FILE_NAME` as shown in `.env.example`. Database scripts are listed in `package.json`.

## Routes

- Group related routes in a separate Hono router under `src/routes/`, export it as default, and mount it with `app.route()` in `src/app.ts`.
- Validate request parameters, query strings, and bodies with Zod and `zValidator` from `@hono/zod-validator`. Access validated values with `c.req.valid()` and return a JSON error with status 400 for invalid input.
- Return JSON responses and use the existing `{ error: "..." }` format for errors. Return 404 for missing resources and rely on the centralized error handler in `src/app.ts` for unexpected errors.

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
