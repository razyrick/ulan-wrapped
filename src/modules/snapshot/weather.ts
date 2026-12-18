import { isDeepStrictEqual } from "node:util";
import { check, type Files } from "./files";
import type { Places } from "./geography";
import { code, days, edition, first, hours, last, object, rainSeries, records, series, timezone, url, type Row } from "./validation";

export async function* weatherGrids(files: Files, grids: Set<number>) {
	const index = object(await files.json("frozen/weather/grid-index.json"));
	for (const filename of new Set(Object.values(index))) {
		check(typeof filename === "string" && /^\d{3}\.json\.gz$/.test(filename), "grid filename");
		const rows = records(await files.json(`frozen/weather/grid/${filename}`)).map(data => {
			const grid = data.grid;
			check(typeof grid === "number" && Number.isInteger(grid) && grid >= 0 && grid <= 2147483647 &&
				index[grid] === filename && !grids.has(grid), "grid index");
			grids.add(grid);
			rainSeries(data.hourly_rain_tenths_mm, hours, true);
			rainSeries(data.daily_rain_tenths_mm, days, true);
			series(data.daily_interval_max_c, days);
			series(data.daily_hourly_max_c, days);
			return { edition, grid, data };
		});
		yield rows;
	}
	check(grids.size === Object.keys(index).length, "grid coverage");
}

export async function* weather(files: Files, places: Places, coverage: Row, grids: Set<number>) {
	const aws = object(coverage.aws);
	const geography = object(coverage.geography);
	const cities = object(coverage.cities);
	const gaps = records(await files.json("frozen/weather/gaps.json"));
	const missing = new Set(records(geography.missing_shapes).map(item => code(item.psgc)));
	check(isDeepStrictEqual(gaps, aws.gaps) && missing.size === gaps.length, "weather gaps");
	const seen = new Set<string>();
	for (const gap of gaps) {
		const psgc = code(gap.psgc);
		check(missing.delete(psgc) && places.get(psgc)?.level === "Bgy" &&
			places.get(psgc)?.parent === gap.parent && gap.reason === "approximate_boundary_only", "gap reference");
		seen.add(psgc);
	}

	const cityFiles = files.names.filter(name => /^frozen\/weather\/cities\/\d{3}\.json$/.test(name));
	check(cityFiles.length === cities.batches, "city batches");
	const cityIds: string[] = [];
	for (const name of cityFiles) {
		const { places: points, model, start, end, timezone: zone, url: query } = object(await files.json(name));
		check(model === "best_match" && start === first && end === last && zone === timezone && url(query), "city model");
		const rows = records(points).map(data => {
			const psgc = code(data.psgc);
			const place = places.get(psgc);
			check(!seen.has(psgc) && place && ["City", "Mun"].includes(place.level) &&
				Number.isFinite(data.elevation_m), "city weather");
			seen.add(psgc);
			cityIds.push(psgc);
			series(data.requested, 2);
			series(data.returned, 2);
			series(data.daily_max_c, days);
			rainSeries(data.hourly_rain_mm, hours);
			rainSeries(data.daily_rain_mm, days);
			return { edition, psgc, model, grid: null, data: { ...data, model, start, end, timezone, url: query } };
		});
		yield rows;
	}
	check(cityIds.length === cities.expected && cityIds.length === cities.verified &&
		cityIds.length === Number(geography.cities) + Number(geography.municipalities), "city coverage");

	let points = 0;
	let marine = 0;
	const used = new Set<number>();
	for (const city of cityIds) {
		const rows = records(await files.json(`frozen/weather/barangays/${city}.json.gz`)).map(data => {
			const psgc = code(data.psgc);
			const place = places.get(psgc);
			const grid = data.grid;
			check(!seen.has(psgc) && place?.level === "Bgy" && place.parent === city &&
				typeof grid === "number" && grids.has(grid), "barangay weather reference");
			check([data.lat, data.lon, data.model_m, data.point_m, data.km].every(Number.isFinite) &&
				typeof data.marine_cell === "boolean", "barangay point");
			series(data.daily_max_tenths_c, days, true);
			seen.add(psgc);
			used.add(grid);
			points++;
			if (data.marine_cell) marine++;
			return { edition, psgc, model: "ecmwf_ifs", grid, data };
		});
		yield rows;
	}
	check(points === aws.packaged_barangays && points === aws.barangay_points && points === geography.barangay_shapes &&
		points + gaps.length === geography.barangays && marine === aws.marine_points && used.size === aws.distinct_barangay_cells,
		"barangay coverage");
}
