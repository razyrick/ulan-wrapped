# UW-1 · Ulan Wrapped first release

**Status** — Planning. Nationwide geography is settled.

Build a free Philippine weather recap for a selected place and year. Let
visitors choose a place on a map. Reuse saved weather so repeat visits can
serve the same result without another provider request.

The December 18 research brief and Laguna 2025 sample inform the design.
Support province, city or municipality, and barangay recaps nationwide. Skip
regional selection. Preload all 1,642 cities and municipalities in paced batches
for nationwide weather twin comparisons and province summaries. Reuse saved
weather for birthday lookups. Export to JSON first, then load
the validated files into Prisma Postgres after initialization. Deploy without
calling the upstream providers. Use the Historical Weather API for cities and
towns and validate AWS Open Data for barangay estimates. Preserve provenance,
check elevation and grid selection, and label any parent fallback explicitly.
Use Jan 1–Dec 17, 2026 inclusive (351 Manila dates), with no January refresh.
Label the cutoff on recaps and exports. Keep 2025 for tests.
Include “When the rain wouldn’t stop” for the wettest two consecutive local
dates, with a January comparison when supported. Keep it separate from flood
reporting. Verify Lalakay against 83.6 mm on August 17–18 and 51.1 mm in January.
Show both province-wide days and local place highlights for heat and rain.
Include the rainiest day by provincial average, heaviest local day and highest
annual city or town total. Resolve personalization and visual direction before finalizing the specification.

[Documentation index](../../index.md)

[Draft decisions](../../adr/2026-12-18-0656-ulan-wrapped/decision.md) · Branch `feat/UW-1-ulan-wrapped` from `dev` at `dfee4948b083b31297291a3d90e390e9868fda3f`.

## Approved import scope

[docs/adr/2026-12-18-1102-snapshot-import/decision.md](../../adr/2026-12-18-1102-snapshot-import/decision.md)
SHA-256 `c9ec00e405bdf0c1115f1c31912d6c3425466d935c24ce23409a57436be4eeff`.

Use ODeL-style Node 24, pnpm, Prisma and ignored Vercel env files for a local,
atomic import of the frozen 2026 snapshot. Separate scripts, checked file
reading, domain validation and database persistence. Preserve the place
hierarchy, boundaries, weather sources, gaps and flood evidence with its
limitations. No provider requests, secrets, raw research or hosted writes.
Reject altered input and avoid duplicates on repeat. Verify with focused tests,
offline validation, isolated PostgreSQL import and repeat, rollback and Lalakay
checks. Developer tooling only. The [approved tasks](../plans/snapshot-import.md)
are independent of approval of the public app.

## Approved web scope

[docs/adr/2026-12-18-1127-web-app/decision.md](../../adr/2026-12-18-1127-web-app/decision.md) SHA-256 032523434d45e4fc99fb6a5f833a48c86d930f3ce580a4f66e0e182448bf58f3.
Charlie approved all three [web tasks](../plans/web-app.md). This supersedes
draft web choices above. Use the imported edition for nationwide place selection,
maps, full bilingual stories, conditional sourced flood reports, private birthday
matches, commute and local share images. Follow the complete architecture,
Applicable Impeccable UX baseline, Approved Visual Contract and controller
verification plan in the linked decision. No Vercel interaction or publishing.

## Creator credit and favicon

Charlie requested a link to jcharlie.dev inside the existing sources disclosure
and the header’s gold drop as the browser icon. Keep the bilingual credit
separate from all existing data credits and licenses. Use the header shape
and palette from `src/app/globals.css`. Continue on `feat/UW-1-ulan-wrapped`
from `dev` at `6dc2b98293a93f04bf3c76d28cdafb75e8978ea1`.
The controller checks both languages, the link and served icon in a browser
and runs type checks. The combined code reviewer checks the diff.

Charlie also requested Open Graph for Ulan Wrapped. Use one public landscape
card based on the existing welcome scene. Check the title, description,
absolute image URL and dimensions on both home and place links. Keep private
inputs out of the card and preserve shared place links.

## Share image address

Charlie requested the public domain in every shared image. On
`feat/UW-1-ulan-wrapped` from `dev` at `d08d4720996fe9a36c2b675c475e24c02b6c7fb2`,
draw ulan-wrapped.jcharlie.dev in the existing card header for slides, recaps
and weather twins. Retain the dated period, credits and privacy boundaries.
The controller checks generated PNGs and runs tests and type checks. The
combined code reviewer checks the focused diff.

## Flood share reminder

Charlie requested a visible “Let's not forget flood control!” on flood PNGs.
On `feat/UW-1-ulan-wrapped` from `dev` at `7f57a7dfeb82208c00381c52ae2b2acbb232ddda`,
give the existing reminder its own gold heading above the coverage note.
Keep both languages, report counts, source, period and domain. The controller
checks both PNGs and runs tests and type checks. Review the focused diff.

## Flood share count

Charlie requested the reported incident count instead of days as the main
figure on the flood share image. On `feat/UW-1-ulan-wrapped` from `dev` at
`85c90fa379dbb330771bb1a2d795e1f9b2054b22`, count the frozen site/date
records, not individual observations. Explain the unit and incomplete coverage
in both languages. Keep the reminder, citation and detailed slide intact.
The controller verifies tests and both images. Review the focused diff.
