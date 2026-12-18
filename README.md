# Ulan Wrapped

Explore a Philippine place's weather through a shareable recap.

## Run the web app

Use Node 24 and pnpm 10.34.9. Run `pnpm install --frozen-lockfile` and point
`DATABASE_URL` at a PostgreSQL database containing the imported 2026 edition.
Check for overrides described below. For an empty database, follow the import
steps first. A populated database is enough to serve the app without local
snapshot files, a Vercel connection or a map key.

```sh
pnpm dev --hostname 127.0.0.1 --port 3000
```

Open [Ulan Wrapped](http://127.0.0.1:3000/) and search for a place or explore the map.
The app remembers the language on this browser. Commute hours and birthday
selections stay in the current story and are omitted from shared images and links.
Use `pnpm build` and `pnpm start` for a local production build.

## Import the 2026 snapshot

Use Node 24 and pnpm 10.34.9. Run commands at the repository root. Keep
`ulan-wrapped-data` alongside `ulan-wrapped`, outside Git. The default input
is `../ulan-wrapped-data/2026`. It needs the complete `frozen/` directory,
`manifest.json`, `coverage.json`, `sources.json` and `checksums.sha256`.
Raw research files are unnecessary.

```sh
pnpm install --frozen-lockfile
pnpm db:import --dry-run
```

The dry run checks local files without database access. To use another
snapshot directory, pass `--dir /path/to/2026` on the dry run and import.

### Choose the database

For a Vercel project connected to Prisma Postgres, use the Vercel CLI to
link this checkout to the existing **Ulan Wrapped** project. Check the
selected scope and project before pulling its development settings.

```sh
vercel link
vercel env pull .env.local --environment=development
```

Pulling environment variables gives the local command a connection to the
configured database. It does **not** copy any data locally. Check that the
development connection points to the intended database before writing. To
use a separate local Postgres instance, set its URL in a local env file
using `.env.example` as a guide. Keep credentials and `.vercel/` out of Git.

For each variable the shell takes precedence over `.env.local`, then `.env`.
Both migration and import prefer `DIRECT_DATABASE_URL`, then `DATABASE_URL`,
then `DATABASE_URL_POOLED`. Clear stale overrides. Use a native
`postgresql://` or `postgres://` connection. Prefer a direct connection
that can keep a transaction open for the full import.

### Apply and verify

```sh
pnpm db:deploy
pnpm db:import
```

Both import modes check the 2026 national totals and the four documented
weather gaps, and reject negative rainfall before any database write.

Run migrations once for a new database and when the schema changes.
The import validates first, then writes the edition in a single transaction.
Running it again for the same snapshot checks the existing row counts and
skips duplicate writes. A conflicting edition or incomplete existing import
fails without replacing data. Neither command runs during deployment.
Check `pnpm db:import --help` for flags.

## Data boundaries

- The edition covers January 1 through December 17, 2026 in Asia/Manila.
  Place codes are ten-digit strings. The City of Isabela and eight Special
  Geographic Area municipalities link to their region. Their original
  intermediate codes remain in the source data.
- City and town weather uses Best Match. Barangay estimates use ECMWF IFS
  with shared rainfall grids. Fields labeled in tenths require division by
  ten. Keep temperature comparisons within a model. Four barangays have
  no standard boundary. Their weather gaps remain in the coverage record.
- Flood records group dated observations by reported location. Coverage
  is partial. A missing report cannot establish that a place stayed dry.
  Original sources, site details and the limits of each match are retained.

## Project layout

`scripts/` contains command entry points. `src/modules/snapshot/` reads and
validates the frozen files. `src/modules/database/` owns PostgreSQL access.
`src/app/` contains Next.js entry points. Within `src/modules/`, `places/`
handles search and map geometry, `weather/` calculates recaps and matches,
and `journey/`, `story/` and `share/` implement the interactive experience.
`src/modules/_shared/` holds connection settings shared with Prisma.
`prisma/` contains the schema and migrations. Run `pnpm test` for the
tests in `src/tests/` and `pnpm typecheck` for TypeScript verification.

See the [documentation index](docs/index.md) and
[contributor instructions](AGENTS.md).

If the connection URL includes `?schema=...`, both migration and import use
that schema. Otherwise they use `public`. The importer stops if the selected
schema is unavailable.
