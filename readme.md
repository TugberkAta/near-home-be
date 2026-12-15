# NearHome API

The backend of NearHome, where customers find local tradespeople, request quotes
and book visits. The website is in
[near-home-fe](https://github.com/TugberkAta/near-home-fe).

Built with Express, Yup validation, Drizzle ORM and MySQL.

## Run it

Requires Node.js 20 or later and Docker.

1. Install the packages and create the settings file, then set `JWT_SECRET` in
   `.env` to any long random text:

   ```bash
   npm install
   cp .env.example .env
   ```

2. Start the database and file storage. Port 3306 must be free:

   ```bash
   docker compose -p near-home-be -f database/docker-compose.yml up -d
   ```

   On a Mac with Apple silicon, use `database/docker-compose.apple-silicon.yml`
   here and below.

3. Wait a few seconds for MySQL to start, then create the tables and add the
   sample data:

   ```bash
   npm run migrate-up:all
   npm run seed
   ```

   `npm run seed` can be run again at any time. It **deletes all data** first.

4. Start the API on http://localhost:3001:

   ```bash
   npm start
   ```

Then start the website by following the readme in `near-home-fe`. The sample
accounts are in `db/seed.sql`, one or more for each role.

### Start again from nothing

This **deletes the database**. Repeat steps 2 to 4 afterwards.

```bash
docker compose -p near-home-be -f database/docker-compose.yml down -v
```

### With the Xest CLI

After `npm install xest -g`, `xx run` does steps 2 to 4 in one go, and `xx fresh`
drops the database first. Xest expects `migrations/` and `database/seed-data.sql`,
so those are links to the files in `db/`.

## Structure

- `db/migrations/`, `db/seed.sql`: the tables and the sample data
- `src/app/controllers/`: one folder per endpoint, with its Yup schema
- `src/actions/`: what the app does, such as accepting a quote
- `src/lib/repositories/`: all ORM queries. Actions call these and never import
  Drizzle. Listings and quotes are here; other tables still use the SQL in
  each action's `queries/` folder
- `src/lib/database/`: the connection, transactions and the ORM's table schema
- `docs/bugs.md`: notes on bugs and how they were fixed

## Tests

With the database running and seeded:

```bash
npm run integration-test
```

The tests put the data back when they finish.

## File storage (Silo)

The compose files start Silo, an S3-compatible server, on port 9100 (console on 9101).

## CRUD operations convention

| Context            | Controller | Action | Query function |
| ------------------ | ---------- | ------ | -------------- |
| Creating something | post       | create | insert         |
| Reading some data  | get        | fetch  | select         |
| Updating some data | put        | modify | update         |
| Deleting some data | delete     | remove | delete         |
