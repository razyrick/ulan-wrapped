import { check, type Files } from "./files";
import { code, edition, object, records, text, type Row } from "./validation";
import type { Places } from "./geography";

function validateGeometry(value: unknown) {
	const { type, coordinates } = object(value);
	check(type === "Polygon" || type === "MultiPolygon", "boundary geometry");
	const polygons = type === "Polygon" ? [coordinates] : coordinates;
	check(Array.isArray(polygons) && polygons.length, "boundary polygons");
	for (const polygon of polygons) {
		check(Array.isArray(polygon) && polygon.length, "boundary rings");
		for (const ring of polygon) {
			check(Array.isArray(ring) && ring.length >= 4, "boundary ring length");
			for (const point of ring) {
				check(Array.isArray(point) && point.length === 2 && point.every(Number.isFinite) &&
					Math.abs(point[0]) <= 180 && Math.abs(point[1]) <= 90, "boundary coordinates");
			}
			const last = ring[ring.length - 1];
			check(ring[0][0] === last[0] && ring[0][1] === last[1], "boundary ring closure");
		}
	}
}

export const specialAreas = new Map([["0990100000", "0900000000"], ["1999900000", "1900000000"]]);

// Manila North Cemetery and Tutuban Mall have geometry but no barangay code.
const manilaSites = new Set(["1303901906", "1303901907"]);

export async function* boundaries(files: Files, places: Places, coverage: Row) {
	const maps = new Map<string, number>([["country", 1], ["islandgroups", 0]]);
	for (const [psgc, place] of places) {
		if (place.level === "Reg") maps.set(`provdists-region-${Number(psgc)}`, 2);
		if (place.level === "Mun" || place.level === "City") {
			maps.set(`municities-provdist-${Number(place.data.adm2_psgc)}`, 3);
			maps.set(`bgysubmuns-municity-${Number(psgc)}`, 4);
		}
	}

	const expected = new Set(places.keys());
	for (const gap of records(coverage.missing_shapes)) {
		check(expected.delete(code(gap.psgc)), "missing shape");
	}
	const seen = new Set<string>();
	for (const [base, depth] of maps) {
		const filename = `${base}.0.01.json`;
		const data = object(await files.json(`frozen/boundaries/${filename}`));
		const features = records(data.features);
		check(data.type === "FeatureCollection" && features.length > 0, "boundary collection");
		for (const feature of features) {
			check(feature.type === "Feature", "boundary feature");
			validateGeometry(feature.geometry);
			const props = object(feature.properties);
			if (depth === 0) {
				check(text(props.island_group) && ["Luzon", "Visayas", "Mindanao"].includes(props.island_group) &&
					!seen.has(props.island_group), "island group");
				seen.add(props.island_group);
				continue;
			}
			const psgc = code(props[`adm${depth}_psgc`]);
			check(!seen.has(psgc), "duplicate boundary");
			seen.add(psgc);
			if (depth > 1) {
				const parent = code(props[`adm${depth - 1}_psgc`]);
				check(base.endsWith(`-${Number(parent)}`), "boundary parent");
			}
			if (depth === 2 && specialAreas.has(psgc)) {
				check(props.geo_level === null && props.adm1_psgc === specialAreas.get(psgc), "special area");
				continue;
			}
			if (depth === 4 && manilaSites.has(psgc)) {
				check(props.geo_level === null && props.adm3_psgc === "1380600000" &&
					props.adm2_psgc === "1303900000" && props.adm1_psgc === "1300000000", "Manila site");
				continue;
			}
			const place = places.get(psgc);
			check(place && expected.delete(psgc) && props.geo_level === place.level, "boundary place");
			for (let i = 1; i <= depth; i++) {
				const key = `adm${i}_psgc`;
				check(props[key] === place.data[key], "boundary hierarchy");
			}
		}
		yield [{ edition, filename, data }];
	}
	check(!expected.size, "boundary coverage");
}
