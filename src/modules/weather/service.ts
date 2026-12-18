import { query } from "../database/read";
import { getPlace } from "../places/service";
import type { Place } from "../places/types";
import {
	barangaySeries,
	calculate,
	citySeries,
	tenths,
	type Series,
	type CityData,
	type BarangayData,
} from "./calculate";
import type { Flood, Recap } from "./types";

let national: Promise<Series[]> | undefined;

async function dailyPool() {
	const rows = await query<CityData & { psgc: string }>(
		`SELECT p.psgc, w.data->'returned' AS returned,
		        w.data->'daily_rain_mm' AS daily_rain_mm, w.data->'daily_max_c' AS daily_max_c
		 FROM "Place" p LEFT JOIN "PlaceWeather" w
		   ON p.edition = w.edition AND p.psgc = w.psgc AND w.model = 'best_match'
		 WHERE p.edition = 2026 AND p.level IN ('City','Mun') ORDER BY p.psgc`,
	);
	if (rows.length !== 1642) throw new Error("Incomplete national pool.");
	return Promise.all(
		rows.map(async (row) => {
			const place = await getPlace(row.psgc);
			if (!place || row.daily_rain_mm?.length !== 351 || row.daily_max_c?.length !== 351) {
				throw new Error("Incomplete city data.");
			}
			return citySeries(place, row);
		}),
	);
}

async function selectedWeather(place: Place, members: Series[], cityCodes: string[]) {
	if (place.level === "Bgy") {
		const [row] = await query<BarangayData & { hourly: number[] }>(
			`SELECT w.data->'lat' AS lat, w.data->'lon' AS lon,
			        w.data->'daily_max_tenths_c' AS daily_max_tenths_c,
			        g.data->'daily_rain_tenths_mm' AS daily_rain_tenths_mm,
			        g.data->'hourly_rain_tenths_mm' AS hourly
			 FROM "PlaceWeather" w JOIN "WeatherGrid" g USING (edition, grid)
			 WHERE w.edition = 2026 AND w.model = 'ecmwf_ifs' AND w.psgc = $1`,
			[place.psgc],
		);
		if (!row) throw new Error("Missing barangay weather.");
		return { members: [barangaySeries(place, row)], hourly: [row.hourly] };
	}
	const rows = await query<{ hourly: number[] }>(
		`SELECT data->'hourly_rain_mm' AS hourly FROM "PlaceWeather"
		 WHERE edition = 2026 AND model = 'best_match' AND psgc = ANY($1::text[])`,
		[cityCodes],
	);
	return { members, hourly: rows.map((row) => row.hourly.map(tenths)) };
}

async function floodReports(code: string, cityCodes: string[]): Promise<Flood[]> {
	// A city report may omit the province. Use the same city membership as
	// the weather recap, plus the report's most specific code for direct hits.
	const rows = await query<Flood>(
		`SELECT data->>'date' AS date, location, data->'observations' AS observations
		 FROM "FloodIncident"
		 WHERE edition = 2026 AND (psgc = $1 OR data->'psgc'->>'city_or_municipality' = ANY($2::text[]))
		 ORDER BY date, seq`,
		[code, cityCodes],
	);
	return rows.map(({ date, location, observations }) => ({
		date,
		location,
		observations: observations.map(({ source, url, page, status, details }) => ({
			source,
			url,
			page,
			status,
			details,
		})),
	}));
}

export async function getRecap(place: Place): Promise<Recap> {
	// Only the immutable national daily pool is cached. Hourly data is scoped to this request.
	const pool = await (national ??= dailyPool().catch((error) => {
		national = undefined;
		throw error;
	}));
	const cities = place.level === "Bgy" ? [] : pool.filter((m) =>
		place.level === "Prov" ? m.place.parent === place.psgc : m.place.psgc === place.psgc,
	);
	const cityCodes = cities.map((m) => m.place.psgc);
	const [{ members, hourly }, floods] = await Promise.all([
		selectedWeather(place, cities, cityCodes),
		floodReports(place.psgc, cityCodes),
	]);
	return { ...calculate(place, members, hourly, pool), floods };
}
