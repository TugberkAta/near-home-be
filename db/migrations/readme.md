# Database migrations

Each migration is numbered by its timestamp and runs once, in order. Its SQL is
in `sqls/`, as an `-up.sql` and a `-down.sql` file.

- Add one: `npm run migrate:new -- add-something` (or `xx new migration`)
- Apply all: `npm run migrate-up:all`
- Undo the last: `npm run migrate-down:once`

Don't edit a migration that others may have run; add a new one. If it changes a
table in `src/lib/database/schema.js`, update that file too.
