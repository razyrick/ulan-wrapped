import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { dirname, join } from "node:path";
import { expect, it, onTestFinished } from "vitest";
import { prepareRelease, prepareSnapshot, SnapshotError } from "../modules/snapshot/service";
import { validateReleaseCoverage } from "../modules/snapshot/validation";

async function collect<T>(source: AsyncIterable<T>) {
	const result: T[] = [];
	for await (const item of source) result.push(item);
	return result;
}

async function directory() {
	const dir = await mkdtemp(join(tmpdir(), "ulan-snapshot-"));
	onTestFinished(() => rm(dir, { recursive: true, force: true }));
	return dir;
}

it("requires a checksum list before accepting any data", async () => {
	await expect(prepareSnapshot(await directory())).rejects.toThrow(SnapshotError);
});

const villageMap = "frozen/boundaries/bgysubmuns-municity-102801000.0.01.json";
const region = "0100000000", province = "0102800000", city = "0102801000", barangay = "0102801001";
const first = "2026-01-01", last = "2026-12-17", timezone = "Asia/Manila";
const url = "https://example.org/weather";
const days = Array(351).fill(0), hours = Array(8424).fill(0);
const gridPath = "frozen/weather/grid/000.json.gz";
const cityPath = "frozen/weather/cities/001.json";
const barangayPath = `frozen/weather/barangays/${city}.json.gz`;

function fixture() {
	const adm1 = { adm1_psgc: region };
	const adm2 = { ...adm1, adm2_psgc: province };
	const adm3 = { ...adm2, adm3_psgc: city };
	const point = { latitude: 18, longitude: 120 };
	const boundary = (properties: Record<string, unknown>) => ({
		type: "FeatureCollection",
		features: [{ type: "Feature", properties, geometry: {
			type: "Polygon", coordinates: [[[120, 18], [121, 18], [121, 19], [120, 18]]],
		} }],
	});
	return {
		"manifest.json": { edition: 2026, timezone, first, last, days: 351, hours: 8424,
			status: "frozen_with_documented_gaps", coverage: "coverage.json", sources: "sources.json" },
		"coverage.json": {
			geography: { provinces: 1, cities: 0, municipalities: 1, barangays: 1, barangay_shapes: 1, missing_shapes: [] },
			cities: { expected: 1, verified: 1, batches: 1 },
			aws: { barangay_points: 1, packaged_barangays: 1, distinct_barangay_cells: 1, gaps: [], marine_points: 0 },
			floods: { coverage: "partial", groups: 1, observations: { dromic: 1 }, distinct_dates: 1, barangays: 1 },
		},
		"sources.json": { city_weather: { model: "Best Match", provider: "API", attribution: "City credit" },
			barangay_weather: { model: "ecmwf_ifs", provider: "AWS", attribution: "Grid credit" },
			geography: { attribution: "maps" }, reported_flooding: { scope: "Partial" } },
		"frozen/regions.json": [{ ...adm1, psgc: region, geo_level: "Reg", adm1_en: "Region" }],
		"frozen/districts.json": [],
		"frozen/provinces.json": [{ ...adm2, psgc: province, geo_level: "Prov", adm2_en: "Province" }],
		"frozen/cities.json": [{ ...adm3, ...point, psgc: city, geo_level: "Mun", adm3_en: "Town" }],
		"frozen/submunicipalities.json": [],
		"frozen/barangays.json": [{ ...adm3, ...point, adm4_psgc: barangay, psgc: barangay, geo_level: "Bgy", adm4_en: "Village" }],
		"frozen/boundaries/country.0.01.json": boundary({ ...adm1, geo_level: "Reg" }),
		"frozen/boundaries/islandgroups.0.01.json": boundary({ island_group: "Luzon" }),
		"frozen/boundaries/provdists-region-100000000.0.01.json": boundary({ ...adm2, geo_level: "Prov" }),
		"frozen/boundaries/municities-provdist-102800000.0.01.json": boundary({ ...adm3, geo_level: "Mun" }),
		[villageMap]: boundary({ ...adm3, adm4_psgc: barangay, geo_level: "Bgy" }),
		"frozen/weather/grid-index.json": { 42: "000.json.gz" },
		"frozen/weather/gaps.json": [],
		"frozen/weather/model-checks.json": [],
		"frozen/weather/city-model-comparison.json": {},
		"frozen/weather/city-high-differences.json": {},
		[gridPath]: [{ grid: 42, hourly_rain_tenths_mm: hours, daily_rain_tenths_mm: days,
			daily_interval_max_c: days, daily_hourly_max_c: days }],
		[cityPath]: { url, start: first, end: last, timezone, model: "best_match", places: [{
			psgc: city, requested: [18, 120], returned: [18, 120], elevation_m: 10,
			daily_max_c: days, hourly_rain_mm: hours, daily_rain_mm: days,
		}] },
		[barangayPath]: [{ psgc: barangay, grid: 42, daily_max_tenths_c: days,
			lat: 18, lon: 120, model_m: 12, point_m: 10, km: 0.4, marine_cell: false }],
		"frozen/flood-incidents.json": [{ date: first, location: "Village", psgc: { barangay, city_or_municipality: city },
			observations: [{ date: first, source: "dromic", url: "https://example.org/report", row: 1 }] }],
	};
}

async function writeFixture(files: Record<string, unknown> = fixture()) {
	const dir = await directory();
	const sums = [];
	for (const [name, data] of Object.entries(files)) {
		const path = join(dir, name);
		await mkdir(dirname(path), { recursive: true });
		const bytes = Buffer.isBuffer(data) ? data : Buffer.from(JSON.stringify(data));
		const content = name.endsWith(".gz") ? gzipSync(bytes) : bytes;
		await writeFile(path, content);
		sums.push(createHash("sha256").update(content).digest("hex") + "  " + name);
	}
	await writeFile(join(dir, "checksums.sha256"), sums.join("\n"));
	return dir;
}

it("prepares checked rows in dependency order with separate models, source and flood match", async () => {
	const snapshot = await prepareSnapshot(await writeFixture());
	expect(snapshot.counts).toEqual({ Place: 4, Boundary: 5, WeatherGrid: 1, PlaceWeather: 2, FloodIncident: 1 });
	const batches = await collect(snapshot.batches());
	expect([...new Set(batches.map(b => b.table))]).toEqual(["Place", "Boundary", "WeatherGrid", "PlaceWeather", "FloodIncident"]);
	expect(batches.filter(b => b.table === "PlaceWeather").flatMap(b => b.rows)).toMatchObject([
		{ psgc: city, grid: null, model: "best_match", data: { url } },
		{ psgc: barangay, grid: 42, model: "ecmwf_ifs" },
	]);
	expect(batches.at(-1)?.rows[0]).toMatchObject({ edition: 2026, psgc: barangay, date: first, seq: 1 });
});

it("rejects a consistent local subset as a nationwide release", async () => {
	await expect(prepareRelease(await writeFixture())).rejects.toThrow(/nationwide coverage/);
});

it("requires the four documented weather gaps regardless of order", () => {
	const geography = { provinces: 82, cities: 149, municipalities: 1493, barangays: 42010 };
	const gaps = ["1903617148", "1903617147", "1903617146", "1206317017"].map(psgc => ({ psgc }));
	expect(() => validateReleaseCoverage({ geography, aws: { gaps } })).not.toThrow();
	gaps[0].psgc = barangay;
	expect(() => validateReleaseCoverage({ geography, aws: { gaps } })).toThrow(/weather gaps/);
});

it("allows negative temperatures and fractional city rainfall", async () => {
	const files = fixture();
	files[cityPath].places[0].daily_max_c = days.map(() => -1.5);
	files[cityPath].places[0].daily_rain_mm = days.map(() => 0.1);
	files[gridPath][0].daily_interval_max_c = days.map(() => -2);
	files[barangayPath][0].daily_max_tenths_c = days.map(() => -15);
	await expect(prepareSnapshot(await writeFixture(files))).resolves.toMatchObject({ edition: 2026 });
});

it("rechecks actual file contents against the prepared hashes when writing", async () => {
	const dir = await writeFixture();
	const snapshot = await prepareSnapshot(dir);
	await writeFile(join(dir, gridPath), "changed");
	await expect(collect(snapshot.batches())).rejects.toThrow(/checksum/);
	await expect(prepareSnapshot(dir)).rejects.toThrow(/checksum/);
});

it("rejects missing files and conceals the supplied directory", async () => {
	const dir = await writeFixture();
	await rm(join(dir, "frozen/regions.json"));
	await expect(prepareSnapshot(dir)).rejects.toThrow(/^Cannot read snapshot frozen\/regions.json\.$/);
});

it.each<[string, (files: ReturnType<typeof fixture>) => void]>([
	["edition window", f => { f["manifest.json"].last = "2026-12-18"; }],
	["model", f => { f[cityPath].model = "ecmwf_ifs"; }],
	["coverage", f => { f["coverage.json"].aws.packaged_barangays++; }],
	["parent", f => { f["frozen/cities.json"][0].adm2_psgc = city; }],
	["duplicate place", f => { f["frozen/regions.json"].push(f["frozen/regions.json"][0]); }],
	["grid reference", f => { f[barangayPath][0].grid = 43; }],
	["hour count", f => { f[gridPath][0].hourly_rain_tenths_mm = [1]; }],
	["negative city hourly rainfall", f => { f[cityPath].places[0].hourly_rain_mm = [...hours.slice(1), -0.1]; }],
	["negative city daily rainfall", f => { f[cityPath].places[0].daily_rain_mm = [...days.slice(1), -0.1]; }],
	["negative grid hourly rainfall", f => { f[gridPath][0].hourly_rain_tenths_mm = [...hours.slice(1), -1]; }],
	["negative grid daily rainfall", f => { f[gridPath][0].daily_rain_tenths_mm = [...days.slice(1), -1]; }],
	["numeric values", f => { f[cityPath].places[0].daily_rain_mm = Array(351).fill("1"); }],
	["flood match", f => { f["frozen/flood-incidents.json"][0].psgc.barangay = city; }],
	["observation", f => { f["frozen/flood-incidents.json"][0].observations[0].row = 0; }],
	["city attribution", f => { f["sources.json"].city_weather.attribution = " "; }],
	["grid provider", f => { f["sources.json"].barangay_weather.provider = ""; }],
	["boundary code", f => { f[villageMap].features[0].properties.adm4_psgc = city; }],
	["boundary level", f => { f[villageMap].features[0].properties.geo_level = "Mun"; }],
	["boundary parent", f => { f[villageMap].features[0].properties.adm3_psgc = province; }],
	["duplicate feature", f => { f[villageMap].features.push(f[villageMap].features[0]); }],
	["open ring", f => { f[villageMap].features[0].geometry.coordinates[0][3] = [120, 19]; }],
	["coordinate", f => { f[villageMap].features[0].geometry.coordinates[0][1] = [200, 19]; }],
	["multipolygon nesting", f => { f[villageMap].features[0].geometry.type = "MultiPolygon"; }],
	["boundary", f => { f["frozen/boundaries/country.0.01.json"].features = []; }],
])("rejects a checksummed snapshot with invalid %s", async (_, change) => {
	const files = fixture();
	change(files);
	await expect(prepareSnapshot(await writeFixture(files))).rejects.toThrow(SnapshotError);
});

it("rejects malformed checksummed JSON without echoing its contents", async () => {
	const dir = await writeFixture({ ...fixture(), "manifest.json": Buffer.from("private{") });
	await expect(prepareSnapshot(dir)).rejects.toThrow(/^Cannot decode snapshot manifest\.json\.$/);
});

it("keeps documented gaps without inventing weather or resolving an unmatched report", async () => {
	const files = fixture();
	const psgc = "0102801002";
	const missing = { ...files["frozen/barangays.json"][0], adm4_psgc: psgc, psgc, geom_src: "none" };
	const gaps = [{ psgc, parent: city, reason: "approximate_boundary_only" }];
	const { geography, aws, floods } = files["coverage.json"];
	const report = files["frozen/flood-incidents.json"][0];
	const dir = await writeFixture({
		...files,
		"frozen/barangays.json": [...files["frozen/barangays.json"], missing],
		"frozen/weather/gaps.json": gaps,
		"frozen/flood-incidents.json": [{ ...report, psgc: {} }],
		"coverage.json": {
			...files["coverage.json"],
			geography: { ...geography, barangays: 2, missing_shapes: [missing] },
			aws: { ...aws, gaps },
			floods: { ...floods, barangays: 0 },
		},
	});
	const snapshot = await prepareSnapshot(dir);
	expect(snapshot.counts).toMatchObject({ Place: 5, PlaceWeather: 2 });
	expect(snapshot.coverage).toMatchObject({ aws: { gaps } });
	expect((await collect(snapshot.batches())).at(-1)?.rows[0]).toMatchObject({ psgc: null });
});

it("retains comparison grids separately from the count of cells used by barangays", async () => {
	const files = fixture();
	const dir = await writeFixture({
		...files,
		"frozen/weather/grid-index.json": { 42: "000.json.gz", 43: "000.json.gz" },
		[gridPath]: [...files[gridPath], { ...files[gridPath][0], grid: 43 }],
	});
	expect((await prepareSnapshot(dir)).counts.WeatherGrid).toBe(2);
});
