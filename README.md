# Segment Reference

A Segment-inspired customer data platform workspace for local exploration. It includes a source and destination catalog, event debugger, tracking-plan schema catalog, routing and property-mapping rules, connection health, deterministic usage metrics, and workspace configuration.

This is a reference implementation, not a Segment integration. Events are synthetic local fixtures; no event is sent to an external API. The project includes no authentication, real analytics credentials, or personal data.

## Run locally

Requirements: Node.js 20.9+ and MongoDB running on the same machine.

```bash
npm install
cp .env.example .env.local
npm run seed
npm run dev
```

Open [http://127.0.0.1:4018](http://127.0.0.1:4018). The app binds to loopback only. The default MongoDB URI is `mongodb://127.0.0.1:27017/segment_ref`; override it in `.env.local` with `MONGODB_URI` if needed.

The seed command uses `$setOnInsert` for deterministic records, so re-running it does not overwrite workspace changes or drop collections.

## Workspace pages

- `/` — event volume, pipeline health, source activity, and recent fixture events
- `/sources` — create, rename, enable/disable, search, and delete sources
- `/destinations` — create, rename, enable/disable, map sources, and delete destinations
- `/events` — search and filter the local event stream, inspect properties, and view raw JSON
- `/tracking-plans` — define event/property schemas, toggle plans, and validate sample payloads
- `/routing` — create, edit, enable/disable, and delete event filters and destination mappings
- `/connections` — source and destination health with deterministic delivery metrics
- `/settings` — persist workspace region, retention, sampling, and timezone configuration

## Architecture

- `models/` — Mongoose models for sources, destinations, tracking plans, routing rules, and workspace config
- `lib/db.ts` — cached Mongoose connection
- `lib/validation.ts` — Zod request schemas and bounds
- `lib/services/` — persistence and workflow rules
- `app/api/` — thin App Router API handlers
- `lib/fixtures.ts` — code-local synthetic events and usage series; events are never stored or transmitted
- `scripts/seed.ts` — idempotent demo data seeding

## Verification

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run seed
```

For browser smoke coverage, start a production server in one terminal and run the smoke test in another:

```bash
npm start
npm run smoke
```

The smoke test uses local Chrome (`/usr/bin/google-chrome` by default), checks all routes, and exercises event search, schema validation, CRUD, and Mongo-backed persistence. Override `CHROME_BIN` or `SMOKE_BASE_URL` when using a different local setup.
