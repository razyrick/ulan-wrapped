# Offline snapshot import

- Status — approved
- Created — 2026-12-18T11:02Z
- Mother — [UW-1](../../superpowers/specs/ulan-wrapped.md), database scope only
- Authority — Charlie requested a modular pnpm repo following ODeL using Vercel-supplied database credentials. He approved both tasks in order, local implementation, offline validation and isolated repeat testing. Hosted writes remain outside this run.

## Problem and decisions

Make the December 2026 frozen edition available to Postgres independently of site deployment. Use Node 24 and pnpm as in ODeL. Load ignored local environment files with shell precedence and prefer the direct Postgres URL for migration and import. Support the Vercel development environment workflow. Pulling credentials targets the database they describe. It does not synchronize data between servers.

Use Prisma migrations and a local pnpm db:import command with an offline --dry-run. Read the sibling ulan-wrapped-data/2026 by default and allow an explicit folder. Verify the checksummed frozen payload and metadata. Keep raw research, scripts and personal inputs out of the database and repository. Preserve the January 1–December 17 Manila window, geographic hierarchy, map files, model distinctions, original units, shared rainfall grids, explicit gaps and partial, attributed flood observations. Retain provenance and coverage. Avoid millions of repeated hourly rows. No provider calls or automatic build-time import.

Write one edition atomically. Identical reruns must verify stored coverage and avoid duplicates. Reject a different snapshot for an existing edition without modifying it. Keep credentials out of logs and commits. No UI, runtime weather fetching, public flood feature, database reset, remote deployment or publication.

## Architecture contract

Material module-shape change. No prior code to refactor. ODeL's scripts delegate to src/modules and tests live in src/tests. Keep the command responsible for flags and safe summaries, the snapshot module for checked filesystem reads, decoding and validation, and the database module for connection selection, parameterized batched writes and transaction semantics. Share a typed record contract. Prisma owns the schema and migration. The command must not reach into database or file format internals. A local filesystem and Postgres are the only adapters required. Check all input before database writes, bound memory by processing files in batches and ensure only checked bytes are imported.

## Verification and review

Red-green TDD for URL selection and offline validation via pnpm test, covering missing or malformed inputs, checksum failure and shape or reference errors. Controller smoke tests on isolated PostgreSQL for pnpm db:deploy, full pnpm db:import, repeat counts, failed write rollback and saved Lalakay values. Verify offline dry run, typecheck and combined code review. Not user-facing — developer tooling only, no rendered surface or visual review. No approved UI artifacts. No remaining decisions for this scope.
