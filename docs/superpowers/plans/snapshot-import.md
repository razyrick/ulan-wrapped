# UW-1 database work

Charlie approved both tasks for local implementation in order. The [mother record](../specs/ulan-wrapped.md) and both tasks use
[docs/adr/2026-12-18-1102-snapshot-import/decision.md](../../adr/2026-12-18-1102-snapshot-import/decision.md)
SHA-256 `c9ec00e405bdf0c1115f1c31912d6c3425466d935c24ce23409a57436be4eeff`.
Branch feat/UW-1-ulan-wrapped off dev at dfee4948b083b31297291a3d90e390e9868fda3f.
Both are material module-shape changes, not user-facing because they are developer tooling with no rendered UI. No browser review. Controller owns all database, install, suite, review and final checks. No remote writes.

1. **UW-1.1 — Bootstrap the database.** No blockers. Establish pnpm and Prisma, private environment loading and migration for uniquely keyed snapshot, place, boundary, grid, weather and reported flood data. Keep connection selection in the shared module. Red-green TDD through pnpm test src/tests/database-env.test.ts, failing before the resolver exists and passing with URL precedence and missing settings handled. Controller checks clean migration on isolated PostgreSQL and generation without credentials.
2. **UW-1.2 — Import the frozen edition.** Requires UW-1.1. Thin CLI, checked snapshot reader, database transaction behind a typed batch contract. Preserve codes, units, weather models, source metadata and gaps. Red-green TDD via pnpm test src/tests/snapshot.test.ts through the offline validation interface, failing on the missing implementation then proving valid input and rejection of corrupt records. Controller verifies real pnpm db:import --dry-run, isolated pnpm db:import twice, conflicting edition refusal, failed-write rollback, counts, Lalakay rainfall and August flood, pnpm typecheck and pnpm test. Keep original snapshot external and leave hosted database untouched.

Controller verification also covers schema selection. Apply migrations to a named
schema alongside public, import with the same URL, verify public stays empty
and confirm missing schemas fail safely. Check a changed checksum before writes.
