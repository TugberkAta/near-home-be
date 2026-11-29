## Setup

Requires Node.js, Docker and the Xest CLI:

```bash
npm install xest -g
npm install
```

### Environment

`cp .env.example .env`, then set `JWT_SECRET`.

## Start

`xx run`

Starts the Docker services and the API, and sets up the database if needed. Press Ctrl+C to stop everything.

## Start fresh

`xx fresh`

Same as `xx run`, but **drops the database first** and recreates it from the schema, migrations and seed data.

## File storage (Silo)

The compose files start Silo, an S3-compatible server, on port 9100 (console on 9101).

## CRUD operations convention

| Contex             | Controller | Action | Query Function |
| ------------------ | ---------- | ------ | -------------- |
| Creating Something | post       | create | insert         |
| Reading Some Data  | get        | fetch  | select         |
| Update Some Data   | put        | modify | update         |
| Deleting Some Data | delete     | remove | delete         |
