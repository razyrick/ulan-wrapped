# Can Ulan Wrapped identify flood dates?

**Feasibility finding · December 18, 2026** — The weather export supports
rainfall highlights. A claim that a specific place flooded requires separate
evidence of inundation. Flood reporting remains a proposed feature.

## Lalakay example

For January 1–December 17, 2026 in Asia/Manila, the Open-Meteo Best Match
sample near Lalakay (14.15913, 121.19783) returned a maximum daily rain
estimate of 42.2 mm on August 17. August 18 had 41.4 mm. The highest sum
over two consecutive local calendar dates was 83.6 mm on August 17–18.
Reproduce with [daily rain estimates](https://archive-api.open-meteo.com/v1/archive?latitude=14.15913&longitude=121.19783&start_date=2026-01-01&end_date=2026-12-17&daily=rain_sum&timezone=Asia%2FManila).
These values describe modeled rainfall near the sample point. They cannot
tell us water depth on a road, affected households or when water receded.

The [Los Baños municipal update](https://losbanos.gov.ph/posts/1063) describes
an August 19 risk assessment including Dampalit Creek in Lalakay. It does
not establish that Lalakay flooded on August 17, 18 or 19.

## Philippine incident reports checked on December 18

[NDRRMC Situation Report 35, page 117](https://adinet.ahacentre.org/assets/uploads/supported_doc/20260907-Situational_Report_No._35_for_the_Combined_Effects_of_Enhanced_Southwest_Monsoon_and_TCs_LUIS_MAYMAY_NENENG_and_PILANDOK_2026.pdf#page=117)
records flooding at **Lalakay (Rest Area), Los Baños, on August 8, 2026**.
The reported depth was 1.5 feet (about 46 cm). The September 7 report
lists the water as subsided. The occurrence time is blank. The depth applies
only to that site. Keep this observation separate from the August 17–18 rain.

The downloaded PDF has 613 pages. Counting “Flooded Areas” in the incident
tables on pages 12–140 yielded 1,826 entries, matching the
[page 6 summary](https://adinet.ahacentre.org/assets/uploads/supported_doc/20260907-Situational_Report_No._35_for_the_Combined_Effects_of_Enhanced_Southwest_Monsoon_and_TCs_LUIS_MAYMAY_NENENG_and_PILANDOK_2026.pdf#page=6)
of 419 flooded, 1,337 subsided and 70 receding. This checks extraction for
one report. Multiple entries may describe the same site or date.

The [NCR section](https://adinet.ahacentre.org/assets/uploads/supported_doc/20260907-Situational_Report_No._35_for_the_Combined_Effects_of_Enhanced_Southwest_Monsoon_and_TCs_LUIS_MAYMAY_NENENG_and_PILANDOK_2026.pdf#page=111)
lists 62 entries across Malabon, Quezon City, Valenzuela, Caloocan and
Muntinlupa. It omits the City of Manila. Yet the
[Manila Bulletin quoting MMDA](https://mb.com.ph/2026/08/17/list-flooded-roads-across-metro-manila-amid-intense-rains)
reported 24 inches at España Boulevard and M. Dela Fuente Street on August 17.
Keep that observation at intersection level until its barangay is verified.

For a January 1–December 17 Philippine snapshot, use the local occurrence
date to filter reviewed records. Track report revisions and the snapshot date.
Use [DSWD DROMIC](https://dromic.dswd.gov.ph/flood-incident-reports/) and local
reports to fill gaps where they explicitly identify flooding. Keep
[PAGASA warnings](https://bagong.pagasa.dost.gov.ph/flood) separate. No complete
public bulk export of 2026 barangay incidents was verified.

## Evidence for a possible future card

[PAGASA](https://www.pagasa.dost.gov.ph/index.php/learning-tools/floods)
describes flooding from several causes, including drainage accumulation and
river or lake overflow. A rainfall threshold cannot confirm a flood.
[Open-Meteo Flood API](https://open-meteo.com/en/docs/flood-api) models
river discharge at roughly 5 km resolution. It cannot confirm barangay
inundation. Hazard maps, forecasts and preparedness visits also cannot
establish past occurrence.

Use a dated report from the local disaster office, municipality or NDRRMC
that explicitly names the affected barangay or a verified site within it.
For a reporting example, see the [2025 NDRRMC flooded-area tables](https://ndrrmc.gov.ph/attachments/article/4293/Situational_Report_No._33_for_the_Combined_Effects_of_Southwest_Monsoon_and_TCs_CRISING_DANTE_and_EMONG_2025.pdf#page=37).
This illustrates the format only. Nationwide 2026 coverage is unverified.

- Match the barangay, city or municipality, and province to the geographic code.
- Record the source link and page, the affected site, local event date and
  publication date separately. Preserve any uncertainty in timing.
- Merge repeated updates of the same event. Keep site-specific observations
  at that scope and never infer a whole barangay flooded from one street.
- Use neutral wording and cite the report. Omit the flood card when evidence
  is insufficient. Avoid claiming zero floods or offering live safety advice.
- If included, review and export incident records before deployment, separately
  from weather snapshots. Keep personal information out of the export.

Charlie approved the two-day rainfall highlight separately. January totaled
51.1 mm in the same sample.

## Other data sources checked

The [Open-Meteo public GloFAS folder](https://openmeteo.s3.us-west-2.amazonaws.com/?list-type=2&prefix=data/glofas_forecast_v4/&delimiter=/)
lists river discharge and forecast ensemble members. No barangay incident
register surfaced in the API or public archive review.

[Copernicus Global Flood Monitoring](https://global-flood.emergency.copernicus.eu/technical-information/glofas-gfm/)
separately maps observed flood extent from Sentinel-1 imagery. A future
research check could intersect valid detections with barangay boundaries,
checking observation times, uncertainty and excluded areas. Describe a
satellite observation separately from an official incident report. A missing
detection cannot establish that a barangay stayed dry. See the local test below.

## Lalakay satellite test · December 18, 2026

The [GFM catalog](https://stac.eodc.eu/api/v1/collections/GFM) and the linked
GeoTIFFs were readable without credentials. Follow the [CEMS terms](https://global-flood.emergency.copernicus.eu/terms-of-service/)
and credit derived results. Contains modified Copernicus Emergency Management
Service information 2026.

[Reproduce the catalog query](https://stac.eodc.eu/api/v1/search?collections=GFM&bbox=121.1818,14.1357,121.2144,14.1767&datetime=2026-08-09T16:00:00Z/2026-08-25T16:00:00Z&limit=100).
The query covers August 10–25 in Manila time. Of 20 tile records, 16 had
only no-data pixels inside the sample Lalakay boundary. Four returned flood
classifications. Neither August 17 nor August 18 had a local observation.
UTC August 18 at 21:46:01 is August 19 at 05:46:01 in the Philippines.

Clip each ensemble flood extent and its matching exclusion mask to the
Q3 2026 medium-resolution polygon for PSGC 0403411007 using pixel centers
in the raster projection. Per the [GFM manual, sections 3.1 and 3.4](https://extwiki.eodc.eu/gfm_assets/gfm4.0_pum_2025.pdf#page=12),
exclude no-data (255) and mask value 1 from negative evidence. At 20 m
resolution the polygon contained 16,138 pixels. GFM version 4.1.1 results:

| August 2026, Manila time | Pixels outside exclusion mask | Flood pixels |
| --- | ---: | ---: |
| 13, 05:46 | 609 | 0 |
| 14, 18:05 | 594 | 0 |
| 19, 05:46 | 609 | 0 |
| 25, 05:46 | 609 | 0 |

On August 19 the mask excluded 15,529 pixels (96.2%). The remaining 609
showed no detected inundation at observation time. The August 19 source tile
did contain detections elsewhere, so the product was not simply blank.
These findings cannot confirm or rule out local flooding. Do not publish
a flood date or a flood-free claim for Lalakay from these data. Use GFM to
prioritize checks against incident reports. No annual coverage claim follows
from this short window.

## National frozen catalog and City of Manila pilot

Scope is the Philippines, January 1 through December 17, 2026 in Manila time.
The [public search](https://stac.eodc.eu/api/v1/search?collections=GFM&bbox=114.2779,4.5873,126.6050,21.1218&datetime=2025-12-31T16:00:00Z/2026-12-17T15:59:59Z&limit=2)
used the combined bounding box of the 1,642 cities and municipalities.
Fourteen pages yielded 6,739 unique records across 330 local dates. Of these,
6,364 tile bounding boxes intersected a city or town polygon and 87 of those
lacked an exclusion mask link. A tile can cover ocean or neighboring countries.
Count a date for a place only after checking the actual valid pixels.

The local compressed catalog contains identifiers, timestamps, bounds, candidate
flags and asset links. SHA-256 is
`90608a185cb52e773aa692cda8e4ce4871befae86fcef483a07310c2c1659de6`.
This freezes the inventory alone. To freeze observations, download each needed
asset once, verify its checksum, clip against versioned boundaries, retain
valid and excluded counts, and save local-date summaries with source IDs.
Separate unknown coverage from negative observations. A missing mask requires
review. Do not fetch upstream imagery in response to visitors.

### Pilot results

The City of Manila polygon (1380600000) contains 111,461 pixel centers in
tile E057N114T3. Selected passes, in Philippine time, gave these results.

| Observation | Usable pixels | Flood-classified pixels |
| --- | ---: | ---: |
| [July 21, 18:05](https://stac.eodc.eu/api/v1/collections/GFM/items/ENSEMBLE_FLOOD_20260721T100558_VV_OC020M_E057N114T3) | 22,115 | 7 |
| [July 26, 05:46](https://stac.eodc.eu/api/v1/collections/GFM/items/ENSEMBLE_FLOOD_20260725T214600_VV_OC020M_E057N114T3) | 21,961 | 5 |
| August 14, 18:05 | 24,204 | 0 |
| August 19, 05:46 | 24,232 | 0 |
| August 31, 05:46 | 24,202 | 0 |

Three detected pixel centers repeat across the July passes, near 14.62974 N,
120.9456 E. These are small satellite signals requiring review. Their dates
cannot establish the number, duration or site of street flood incidents.
[Manila flooding reported on August 17](https://mb.com.ph/2026/08/17/heavy-rains-flood-parts-of-manila-stall-traffic-in-low-lying-areas)
had no corresponding local-date catalog entry for the city. The August 18
files checked returned only no-data over the city. This sample cannot support
a count of flooded days. Keep the separate rainfall feature.

Contains modified Copernicus Emergency Management Service information 2026.
