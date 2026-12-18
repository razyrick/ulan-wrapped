# UW-1 · Approved web tasks

## Pre-launch audit fixes

Keep detailed birthday and commute cards as approved. Show rainfall below
the 1 mm threshold accurately even when it would round up. Give the flood
image a representative citation and indicate additional reports.

Keep browser history aligned with map levels and recap entry. Use only
public place metadata. Disable the previous recap while changing the query,
restore on Escape and include unavailable barangays in the text choices.

Cache successful public maps, code lookups and recaps for 24 hours in the
CDN. Exclude searches and errors. Respect HTTP 429 Retry-After with a
bilingual countdown and manual retry. Firewall limits and provider settings
remain separate deployment decisions.

## Landing map and slide sharing

After language choice, put the interactive Philippines map beside search on
wide screens and below search on phones. Map selection fills the editable
field. On hover, show the place name beside the pointer. Start with no selection. Choosing a province opens its cities and
municipalities immediately. Choosing a city or municipality opens its barangays,
including for independent cities on the national map. Highlight the selected
barangay. Offer a recap at each level and a Back button to return one map
level at a time. Support the same drilldown in the full map and keep direct
barangay search available.

Every story slide offers a bilingual image preview, local PNG download and
native file sharing where supported. Use the current place, metric, artwork
and attribution. Leave birthdays and selected hours off the image. For ties
ask which place to share. Keep flood coverage limits and report sources on
the image. No new upload route or authentication changes.

## Story transitions and birthday sharing

Charlie requested a clearer commute question, a layered flood background,
directional slide transitions, and a reveal and Share action for each birthday
twin. Keep the final sharing option too. Preview the selected pair locally
and offer PNG download or supported native sharing only on explicit action.
Omit the birthday. Use two abstract contours based on high and rain on the
twin recap and export. Keep all tied places available and respect reduced motion.

## Motion and flood reports

Charlie requested more graphical storytelling with distinct animated scenes,
a sticky flood summary, a count and the line “Let's not forget flood control!”
Keep the full-window Umaga layout, attribution and manual navigation. Replace
the repeated sun, rain and laundry drawings with original SVG scenes. Use
short, finite motion, and keep a complete still when reduced motion is on.
The [Meteocons project](https://github.com/basmilius/meteocons) is a motion
reference only. No external assets are required at runtime.

Use the clothesline as the visual reference. Pair the flood reports with
an original ImageGen riverside illustration and animated rain. This scene
is decorative and does not depict a particular report. Give the English
and Filipino stories local comparisons. Close with a radial chart of 351
daily estimates, a Three.js droplet and a matching recap card. Preserve
the static chart for reduced motion and the downloadable image.

For every province, include reports explicitly matched to the province and
its cities, municipalities and barangays. For cities and municipalities,
include their own reports and those of their barangays. Barangays use exact
matches only. Never assign a broader report to a specific child by inference.
On both the slide and share card show distinct reported dates and the count
of matching location records. Count each dated location group once even
when it cites multiple sources. Repeated sites can appear on different days.
Keep the partial-coverage note and source links.
Keep the summary in view as the site list scrolls on wide screens and
allow a single reading column on narrow screens. Omit the slide without
matching reports. Verify with the controller's browser checks for motion,
reduced motion, keyboard scrolling, dates and bilingual layouts.

## Follow-up to the local preview

Charlie requested a full-window Umaga layout in portrait and landscape, with
inset dropdown arrows and no presets. These changes supersede the fixed frame,
example shortcut and preselected values in the reference. Preserve the palette,
artwork, bilingual controls and data rules. Keep English as the first language
choice and respect saved preferences and intentional place links.

- Start each map without a highlighted location. Remove the Lalakay shortcut.
- Let visitors choose their commute hours and which tied match to share.
- Adapt the artwork, controls and stories to the available viewport. Keep
  dropdown arrows clear of the edge and the selected text.

Verify through browser interaction on portrait, short landscape and desktop
screens, including search, map selection, optional inputs, export and restart.
The controller owns visual review, TypeScript and the build.

## Original scope

Charlie approved this order and execution of all three tasks on feat/UW-1-ulan-wrapped at d26916de569f1a8debfeb728e676e3f8ddbd6619 from dev. [Mother specification](../specs/ulan-wrapped.md). All tasks are material module-shape changes and user-facing, governed by [docs/adr/2026-12-18-1127-web-app/decision.md](../../adr/2026-12-18-1127-web-app/decision.md) SHA-256 032523434d45e4fc99fb6a5f833a48c86d930f3ce580a4f66e0e182448bf58f3. The common visual contract and verification below apply to every task. Controller owns build, integration, full tests and browser review. Preserve the completed importer.

1. **UW-1.3 — Database-backed selection.** No blockers. Thin Next.js routes, server-only database and places service, bilingual shell, first visit, search, map, place links. Red-green via pnpm test src/tests/places.test.ts for accent folding, hierarchy and duplicate names. Controller smoke tests place APIs, browser keyboard, language storage, map selection and fallback.
2. **UW-1.4 — Weather story.** Requires 1.3. Server weather service and client story cards. Red-green via pnpm test src/tests/weather.test.ts for actual units, ties, province aggregates, streaks, commute, twins and date limits. Controller verifies full story with real places and source links.
3. **UW-1.5 — Share and serve.** Requires 1.4. Local image and native sharing module, preview, download and restart. Red-green via pnpm test src/tests/share.test.ts for export contents and privacy. Controller verifies images from the UI, pnpm typecheck, pnpm test, pnpm build, pnpm dev on loopback and route availability. Leave development server and database running.

Each focused test fails before the behavior exists and passes after implementation. Use only synthetic fixtures in tests.
## Applicable Impeccable UX baseline

Full route. Umaga's rounded display, Avenir Next body, royal blue sky, cream text, yellow accents, illustrated Philippine lakeshore, deep blue waves and progress segments support a mobile-first, manually advanced story. Retain its hierarchy, illustrations, palette, compact charts, generous focusable controls and prominent next action. Use the same visual language for new states. No dashboard or extra landing shortcuts. Support narrow screens, long names, translated copy, 44px controls, visible focus, keyboard navigation, reduced motion and explicit loading, empty, retry and unavailable states. No pre-existing shell or account forms.

## Approved Visual Contract

Normative Umaga only, full route / including language choice, landing, search, drilldown, story, optional inputs, summary and image previews. No inherited shell. Source [artifacts/umaga-v4.html](artifacts/umaga-v4.html) SHA-256 d12e0f6dba675bfb279e8c932b66a5891fb16962c5e7826379493e1c434387ab. The inline CSS, SVG and canvas recipes govern the design. Use the Umaga candidate only. Exclude comparison chrome, mock datasets and Takipsilim. Match the rendered composition 1:1 for corresponding states at 320, 390 and 736 pixels wide by 900 high. Reference screenshots and rendered content sizes in [artifacts/references.txt](artifacts/references.txt), SHA-256 6734503542e065a79a6250916687cdb45c6fc2f20ca14a56d854a67845b3b883. Each row records SHA-256, relative screenshot name, viewport, width and height. Adapt for real geography, live snapshot values and December 17 cutoff, additional approved slides, controls, error states and larger screens. No outer preview carousel. No other design changes.

## UI / Visual review plan

Controller owns Chromium comparisons to these files at all three widths and a desktop usability check, using actual records, both languages and local image creation. Preserve local test captures outside source control. Include browser checks from Testing and verification above. Leave a working local URL for Charlie to try.
