# Ulan Wrapped first release

- **Status** — Draft
- **Created** — 2026-12-18T06:56Z
- **Task** — [UW-1](../../superpowers/specs/ulan-wrapped.md)

## Problem

Give a visitor a shareable account of a Philippine place’s weather over a year.
Make it easy to pick a familiar place without overstating how local the model is.

## Decisions

Charlie chose a free personal portfolio project, a clickable map, saved weather,
Next.js, React, Prisma and Prisma Postgres via Vercel Marketplace on Vercel Hobby.
The intended domain is ulan-wrapped.jcharlie.dev. These choices come from the
December 18 project discussion and research brief.

Charlie prefers a map without an API key. Plan for locally served boundaries
and place search, with no external tile requests. The proposed build step uses
[d3-geo](https://d3js.org/d3-geo/path) to generate SVG paths from pinned
[Philippine boundaries](https://github.com/faeldon/philippines-json-maps).
Retain source notices, credit and descriptions of modifications. Check polygon
orientation and islands. Use the same geographic codes for map, list and recap.
This supports a custom place selector. Free-form street navigation is outside
the proposed scope.

### Nationwide place selection

Charlie chose nationwide coverage for the first release on December 18.
Offer a recap at each level of province → city or municipality → barangay.
Omit the region step, including CALABARZON, while keeping Laguna and other
provinces in those regions selectable. Allow direct city selection where there
is no parent province. Map and search must reach the same places.

Target a local estimate for every barangay. Identify it as an estimate near
the named place. Adjacent places can legitimately match. Never present a
municipal fallback as barangay data. The Laguna study validates the approach
locally. Nationwide completeness still needs verification.

### First barangay visit (superseded by offline export)

Charlie chose on-demand retrieval and a labeled fallback on December 18.
When a visitor opens a barangay recap, reuse a validated saved result for that
place and edition. On a miss, fetch and validate the local estimate, then save
it for later visitors. Browsing the map must not trigger imports. Coalesce
simultaneous requests for the same missing result.

If the free quota runs out, offer the saved parent recap explicitly, for
example “Bayog’s estimate is unavailable. View weather for Los Baños instead.”
Keep the parent name on the recap, link and export. Never cache the fallback
as a barangay result. If neither is available, explain and allow retry.
Prepare city and town recaps ahead of demand to support this choice.

### Public edition

Charlie replaced the December 31 requirement with a fixed mid-December
cutoff. Charlie chose December 17, inclusive in Asia/Manila.
Validate 351 distinct consecutive local days and all required measurements.
Keep 2025 for tests. No New Year refresh. Label the range on results and share
cards. December 18–31 birthdays have no match in this edition. Avoid implying
a full calendar year in totals or rankings. Exclude partial December from
full-month rankings.

### Province heat and rain highlights

Charlie approved both the province-wide day and local place highlights for
heat and rain on December 18. Follow the research brief’s province method.
For each date, average the daily highs and separately average daily rainfall,
giving each city or municipality one equal vote. Identify the highest average
for each measure. Require complete coverage, compare before rounding and
retain ties. Show the hottest local daily high with the place and date.

Use precise labels for rainfall. Charlie approved all three rainfall highlights on December 18:
the rainiest day by province-wide average, the largest single-day rain total
at any city or town with its date, and the city or town with the largest
annual rainfall. Preserve ties in each. In the Laguna 2025 evidence, November 9 averaged 89.18 mm
across 30 places, Cavinti had 111 mm that day, and Paete had the highest
annual total at 4,188.5 mm. These are estimates for testing only.

Carry forward the December 18 research brief’s candidate sequence for design:
place and year, heat, rain, rainy Saturdays, commute, birthday and sharing.
The optional cards and final order are proposals.

## Evidence and open questions

The December 18 Laguna study covered 30 cities and municipalities and 14
Los Baños barangay samples for 2025. Nearby samples can share estimates.
Both sample files store codes as numbers. Restore leading zeroes to form
10-digit PSGC strings before matching shapes with weather records.

Resolve optional personalization, story sequence and visual direction.

The temporary d3-geo 3.1.1 test generated 44 nonempty SVG paths within
390 × 480 after normalizing ring winding for 47 polygon parts. Test all
other boundary files before publication.

## Applicable Impeccable UX baseline

User-facing component/state, the Lalakay barangay recap after selection.
Filipino phone users should recognize their place and grasp one weather
finding at a time. Compare a bold Taglish story with a compact rainfall
calendar. Keep the estimate, location, date range and attribution legible.
Use named keyboard controls, visible focus, 44px touch targets, manual
navigation and no required motion. No forms or error inputs in this preview.
No existing application shell. Place selection, personalization and export
are outside the frame. The requested 2026 preview uses available estimates
only through December 10. The public edition uses the cutoff above.

## UI / Visual review plan

Controller reviews the browser rendering and navigation at candidate widths
390 and 736, plus a 320px narrow check. Compare the eventual implementation
with the approved revision at matching dimensions. Approval pending.

## Approved artifacts

None.

## Expanded preview, revision 2

Charlie requested a continuous 2026 example from the national map through
Laguna and Los Baños to Lalakay. Build on the selected Kuwento direction.
The mapping prototype follows this one path. Other locations are geographic
context. This does not narrow the nationwide release.

Coverage is the full prototype route with no inherited shell. Include place
search, transitions between map levels, manual story navigation and the
share-card preview. External sharing, downloads, live imports and other
locations are outside the prototype. Keep the dates and source visible.
Offer keyboard equivalents and reduced motion for zoom. Use optional local
month and day selections and commute presets. Handle missing dates explicitly.
Review in Chromium at 320, 390 and 736 browser widths. These choices are
exploratory pending feedback and do not set the final release scope.

The same 2026 sample now includes 8,256 consecutive local hourly rain
estimates. Use the preceding-hour convention, count weekdays and show the
1 mm threshold. Compare daily streaks with that threshold and whole months
only. Keep personal selections off the final summary.

## Revision 3 · Search, language and typography

Charlie requested a typography change and direct city search to avoid hunting
through map shapes. Start with search and retain the interactive map as an
alternative. Search across levels, show parents to distinguish duplicate names,
accept missing accents, and provide keyboard operation and a useful empty state.
The prototype includes nationwide cities and municipalities and the 14
Los Baños barangays. Only Lalakay has a weather story in this preview.

Charlie chose English as the default, a first-visit language choice and a
browser-saved preference. Offer English preselected and Filipino, display
the chosen language immediately and allow changes without losing the place.
Store only the language preference locally. If storage is blocked keep the
current selection for the session. Test first visit, reload, both languages,
search, map fallback and the existing story. Avoid storing birthday inputs.
Use two exploratory type treatments. No selection is approved yet.

### Birthday weather twin proposal

Charlie suggested matching the selected birthday to another place with
similar weather. Compare the same calendar day in 2026 using month and day
only. The preview uses Lalakay against 29 Laguna cities and municipalities
outside Los Baños. All 29 returned the 344 requested dates from January 1
through December 10 with finite daily highs and nonnegative rain. Exclude
the same model grid centre. This preview found a candidate on all 344 dates,
including ties on 32 dates. These findings apply only to this sample.

Proposed rule: require both daily rain totals on the same side of 1 mm,
at most 2 °C apart in high temperature and 5 mm apart in rainfall.
Minimize the sum of squared differences divided by their respective squared
limits. Preserve ties and show the two measurements. Handle no match and
dates beyond the preview explicitly. For a public release consider all
validated cities and towns nationally. The candidate pool and thresholds
await feedback. Precompute by place and date to keep selections private.

Revision 3 compares Umaga and Takipsilim. Verified English preselection,
Filipino and English persistence after reload with ordinary browser storage,
Calamba disambiguation, Los Banos search without accents, Lalakay story and
birthday match in Chromium. Inline preview storage depends on its host.

## Revision 4 · Discovery and sharing

Charlie removed the birthday twin shortcut from the landing page. Discover
the feature inside the story and offer sharing at the end. A visitor can
skip the birthday and still finish. Show the local recap by default and
offer a separate twin card only after a valid match. Omit the birthday and
commute inputs from both images. Preview locally before any external action.
Check both languages, changing dates, tied matches, no selection and restart.

## Nationwide import and weather twin coverage

Charlie approved preloading all Philippine cities and municipalities for the
2026 edition and prefers batches to preserve free quota. The Q3 2026 index
has 149 cities and 1,493 municipalities. Validate and save each location
before using it. Derive province summaries and nationwide daily twin matches
from saved weather. Barangay export coverage remains open. A birthday selection requires
no provider request. Use a validated export for builds and public requests.

### Approved source strategy · December 18

Charlie approved both paths. Use the Open-Meteo Historical Weather API for
the city and municipality baseline. Use the AWS Open Data archive to investigate
and validate barangay estimates before scaling extraction. The source decision
does not establish that raw grid values are equivalent to API results.

For AWS, group reviewed points by model cell to reuse reads. Preserve point
elevation separately. Check coastal, island and upland examples against the API,
including local day boundaries, no-data values and rain versus total precipitation.
Record the model, grid cell, elevation adjustment, source version and attribution
with each export. Keep unverified results out of published recaps. If a barangay
estimate is unavailable, offer a labeled parent result. Never trigger an upstream
fetch from the deployed site. Neither nationwide import has run.

### Measured quota and source comparison · December 18

The prior seven-day estimate assumed ten fields and is superseded.
For 351 Manila dates and one model selection, Open-Meteo returned
`X-RateLimit-Cost` of 75.21429 for ten places with daily temperature highs,
daily rainfall and hourly rain, and 50.142857 when omitting daily rainfall.
The [query weight implementation](https://github.com/open-meteo/open-meteo/blob/929aefbba844e9e8cb9c369669d45b3982e08e37/Sources/App/Helper/Writer/ForecastApiResult.swift#L259-L279)
counts requested fields, duration and locations. In the ten-point test all
3,510 daily rain totals matched sums of the 24 hourly values indexed by local
date, computed in tenths of a millimetre. The temperature highs and hourly
arrays agreed across both responses. Keep that grouping for API-compatible
totals. Commute windows separately use the preceding-hour convention.

Use the [archive API](https://open-meteo.com/en/docs/historical-weather-api)
with daily temperature_2m_max and hourly rain. Estimated cost is 8,233.46
units for 1,642 places in 165 requests, including a final pair. At one batch
per minute allow about 2 h 45 min if [quota](https://open-meteo.com/en/pricing)
is available. Validate the reported cost and limit window as the job runs.
This estimate excludes barangays and retries.

[Open-Meteo AWS](https://github.com/open-meteo/open-data) alternative:
the ECMWF IFS archive spans 18 chunks (973–990) per variable for this
interval. The global files for temperature_2m, precipitation and
snowfall_water_equivalent total 51.37 GB. Targeted byte ranges work.
Reading chunk 990 at Lalakay’s returned grid cell 2345030 required 3,378
bytes of object payload. Precipitation minus snow water matched 352/352
overlapping hourly rain estimates. Raw highs differed by 0.55–0.75 °C over
14 complete days. Investigate elevation correction and land-cell selection
before considering raw data interchangeable. Do not mix sources silently.

Enforce shared minute, hour, day and month budgets including prior use,
retries and barangay imports. Pause when headroom is low or on throttling.
Checkpoint validated results and resume only missing or invalid points.

### Fixed export instead of a split import

The December 18 cutoff change supersedes the proposed January update.
Charlie chose a JSON-first workflow. Export Jan 1 through Dec 17 in full
for each batch. Validate and preserve the versioned JSON separately. Once
Prisma Postgres is initialized, load it from these files and verify coverage
before deployment. Re-running the database import must reuse the JSON without
fetching weather or duplicating records. Serve a small place
index and only the selected recap and supporting data. Keep attribution.
Track missing barangay points explicitly and review coverage before launch.
Do not trigger provider requests from a deployment or substitute zeroes.

Locally verified 351 daily highs, rain totals and 8,424 hourly rainfall
values near Lalakay by joining the existing two archive samples through
December 17. This establishes feasibility at one point only.

### Flood reporting feasibility

The [Lalakay evidence review](../../research/flood-evidence.md) found that
neither weather source can establish local flood dates. Keep incident
claims out of weather-derived results. A separate verified incident dataset
would be required for a future flood card. No flood feature is approved.

### Approved slide · When the rain wouldn't stop

Charlie approved this story separately from flooding. After the wettest day,
compare adjacent Manila calendar dates, retaining ties for the largest sum.
Use the same daily rain series as the recap. Do not bridge gaps, imply
continuous rain, or infer inundation. Compare with January only if the
complete January total is smaller. Use neutral copy otherwise.

For Lalakay, checking all 350 pairs through December 17 gives one maximum.
August 17–18 had an estimated 83.6 mm (42.2 + 41.4), compared with 51.1 mm
in January. Use the estimate label and source credit on the slide.
