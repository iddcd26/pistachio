## Database

- SQLite uses Drizzle ORM with the libSQL client. The schema is in `src/db/schema.ts`, the connection is in `src/db/index.ts`, and Drizzle Kit is configured in `drizzle.config.ts`.
- Set `DB_FILE_NAME` as shown in `.env.example`. Database scripts are listed in `package.json`.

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
