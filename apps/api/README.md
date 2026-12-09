# API database

Copy `.env.example` to `.env` and set `DB_FILE_NAME` to a libSQL SQLite URL.
The example uses `file:local.db`, relative to the API directory. Keep database
files and environment secrets out of version control.

From `apps/api`, generate migrations with `npm run db:generate`, then apply
them with `npm run db:migrate`. `npm run db:push` and `npm run db:studio` are
also available for local development.
