import { check } from "./files";
import type { Places } from "./geography";
import { code, edition, first, last, object, records, text, url, type Row } from "./validation";

export function incidents(input: unknown, places: Places, coverage: Row) {
	const dates = new Set<string>();
	const barangays = new Set<string>();
	const observations = new Map<string, number>();
	const rows = records(input).map((data, i) => {
		const { date, location } = data;
		check(text(date) && date >= first && date <= last && /^\d{4}-\d\d-\d\d$/.test(date) &&
			Number.isFinite(Date.parse(date)) && new Date(date).toISOString().startsWith(date) && text(location), "flood date or location");
		dates.add(date);
		const match = object(data.psgc);
		const { barangay, city_or_municipality: city, province } = match;
		check(Object.keys(match).every(k => ["barangay", "city_or_municipality", "province"].includes(k)), "flood keys");
		if (province !== undefined) check(places.get(code(province))?.level === "Prov", "flood province");
		if (city !== undefined) {
			const place = places.get(code(city));
			check(place && ["Mun", "City"].includes(place.level) &&
				(!province || place.parent === province), "flood city");
		}
		if (barangay !== undefined) {
			const place = places.get(code(barangay));
			check(place?.level === "Bgy" && place.parent === city, "flood barangay");
			barangays.add(code(barangay));
		}
		const reports = records(data.observations);
		check(reports.length, "flood observations");
		for (const report of reports) {
			const { source, row } = report;
			check(text(source) && ["ndrrmc", "dromic", "mmda"].includes(source) && report.date === date &&
				url(report.url) && typeof row === "number" && Number.isSafeInteger(row) && row > 0, "flood observation");
			observations.set(source, (observations.get(source) ?? 0) + 1);
		}
		const matchCode = barangay ?? city ?? province;
		const psgc = matchCode === undefined ? null : code(matchCode);
		return { edition, seq: i + 1, date, location, psgc, data };
	});
	const expected = object(coverage.observations);
	check(coverage.coverage === "partial" && coverage.groups === rows.length && coverage.distinct_dates === dates.size &&
		coverage.barangays === barangays.size && observations.size === Object.keys(expected).length &&
		[...observations].every(([source, count]) => expected[source] === count), "flood coverage");
	return rows;
}
