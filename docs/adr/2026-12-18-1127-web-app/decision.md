# Ulan Wrapped web application

Status — approved
Created 2026-12-18T11:27Z · [UW-1](../../superpowers/specs/ulan-wrapped.md)

## Problem and authority

Charlie requested the complete web app before Vercel setup and a local dev server using the already imported PostgreSQL snapshot. Use the existing feature branch, Next.js, React and the modular ODeL conventions. Preserve pnpm database commands. No Vercel pull, deployment, commit or push in this scope.

## Decisions

- Use server-only PostgreSQL queries against the imported 2026 edition. No raw snapshot dependency, provider traffic, analytics, or browser credentials. Search province, city, municipality and barangay names without accents. Include parent context, keyboard access and direct links by PSGC. Omit the region level. Support cities outside a province, the special areas, and the four explicit missing-weather cases with a labeled parent option.
- Keep nested maps interactive with searchable text alternatives. Country selection leads to provinces or directly to cities outside provinces. Permit recaps at each selectable level. Use saved geometry with D3 and no basemap key.
- English preselected on first visit. Save only language in the browser. Support Filipino, session fallback and in-place switching. No required motion or auto-advance. Let visitors restart.
- Use 351 Manila days, January 1 to December 17 inclusive. Preserve attribution and the estimate label. Use at least 1 mm for a rainy day. Show the calendar, rainfall total, wettest complete month, wettest day, wettest adjacent pair with January comparison, longest wet and dry spells, peak high, rainy Saturdays and optional weekday commute. Sum preceding-hour rain for two-hour morning and evening windows, including only weekdays with at least 1 mm in the selected window.
- For provinces, average each city's or municipality's highs, rain and hourly estimates with equal weights and complete membership. Compute before rounding. Keep ties, and include province-wide hottest and wettest dates, peak local high and rain with dates, and highest local period rainfall. Use consistent city model data.
- Reveal optional birthday twin only in the story. Keep month/day and commute choices on device. Precompute matches for all dates using the national city and municipality pool, excluding the own city or parent and the same grid center, retaining ties and distinguishing sources. Explain missing dates and no match. No birthdays after December 17 or February 29 in 2026. End with a recap and an optional separate matching twin image. Preview and download locally, use native share on explicit action if available, omit personal selections from images and links.

## Architecture contract

Material module-shape change. New web application. Thin Next App Router entry points delegate to domain modules under src/modules. The server database layer owns the configured schema and bounded read-only queries. The place service owns hierarchy, normalized search and map paths. The weather service owns unit conversions, provincial aggregation, statistics and private matching. The React shell owns navigation, language and selection. Story and share modules own cards and image output. Expose typed place and recap responses without raw SQL, connection info or regional weather dumps. No access through importer internals, duplicate storage or new migration. Use existing connection settings. Reuse geometry and daily data across requests where safe. Keep database reads at runtime so builds can run offline.

## Testing and verification

Use red-green tests for search and hierarchy, recap calculations, birthday and export privacy. Controller runs typecheck, full suite, production build, database checks and Chromium flows against real data on the local dev server. Check narrow and desktop layouts, keyboard, reload and blocked storage, both languages, province and barangay drilldown, alternate results, error and fallback, commute changes, birthday cutoff and skip, share image, restart and direct links. Verify server stays accessible locally. No external sharing in tests.

## Confirmed scope

Charlie approved Umaga revision 4, all three implementation tasks in order and verified reports only. For a selected place show dated, directly matched flood sites and source links only. Omit absent evidence and avoid claiming comprehensive coverage. Distinguish rain estimates from reported flooding. Birthday matches require the same side of 1 mm rainfall, a difference of at most 2 °C and 5 mm, and minimum sum of squared differences scaled to these limits. No account or other visitor data. No remaining questions.

## Applicable Impeccable UX baseline

Full route. Umaga's rounded display, Avenir Next body, royal blue sky, cream text, yellow accents, illustrated Philippine lakeshore, deep blue waves and progress segments support a mobile-first, manually advanced story. Retain its hierarchy, illustrations, palette, compact charts, generous focusable controls and prominent next action. Use the same visual language for new states. No dashboard or extra landing shortcuts. Support narrow screens, long names, translated copy, 44px controls, visible focus, keyboard navigation, reduced motion and explicit loading, empty, retry and unavailable states. No pre-existing shell or account forms.

## Approved Visual Contract

Normative Umaga only, full route / including language choice, landing, search, drilldown, story, optional inputs, summary and image previews. No inherited shell. Source [artifacts/umaga-v4.html](artifacts/umaga-v4.html) SHA-256 d12e0f6dba675bfb279e8c932b66a5891fb16962c5e7826379493e1c434387ab. The inline CSS, SVG and canvas recipes govern the design. Use the Umaga candidate only. Exclude comparison chrome, mock datasets and Takipsilim. Match the rendered composition 1:1 for corresponding states at 320, 390 and 736 pixels wide by 900 high. Reference screenshots and rendered content sizes in [artifacts/references.txt](artifacts/references.txt), SHA-256 6734503542e065a79a6250916687cdb45c6fc2f20ca14a56d854a67845b3b883. Each row records SHA-256, relative screenshot name, viewport, width and height. Adapt for real geography, live snapshot values and December 17 cutoff, additional approved slides, controls, error states and larger screens. No outer preview carousel. No other design changes.

## UI / Visual review plan

Controller owns Chromium comparisons to these files at all three widths and a desktop usability check, using actual records, both languages and local image creation. Preserve local test captures outside source control. Include browser checks from Testing and verification above. Leave a working local URL for Charlie to try.
