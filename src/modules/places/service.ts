import { query } from "../database/read";
import { createCatalog, type PlaceRow } from "./catalog";
import { drawMap, type Boundary } from "./map";
import type { MapData, Place } from "./types";

let catalog: Promise<ReturnType<typeof createCatalog>> | undefined;

function loadCatalog() {
	// The edition is immutable. Read only place metadata, never weather series.
	return (catalog ??= query<PlaceRow>(
		`SELECT p.psgc, p.name, p.level, p.parent, p.data->>'adm2_psgc' AS district,
		        (p.level = 'Prov' OR w.psgc IS NOT NULL) AS available
		 FROM "Place" p LEFT JOIN "PlaceWeather" w USING (edition, psgc)
		 WHERE p.edition = 2026 AND p.level IN ('Reg', 'Dist', 'Prov', 'City', 'Mun', 'Bgy')`,
	)
		.then((rows) => {
			if (!rows.length) throw new Error("Missing place catalog.");
			return createCatalog(rows);
		})
		.catch((error) => {
			catalog = undefined;
			throw error;
		}));
}

export async function getPlace(code: string): Promise<Place | null> {
	if (!/^\d{10}$/.test(code)) return null;
	return (await loadCatalog()).get(code);
}

export async function searchPlaces(term: string): Promise<Place[]> {
	if (!term.trim()) return [];
	return (await loadCatalog()).search(term);
}

const maps = new Map<string, Promise<MapData>>();

export async function getMap(code: string): Promise<MapData | null> {
	const parent = code === "PH" ? null : await getPlace(code);
	if (code !== "PH" && (!parent || parent.level === "Bgy")) return null;
	const directory = await loadCatalog();
	const cached = maps.get(code);
	if (cached) return cached;
	const key = parent?.psgc ?? null;
	const filenames = directory.filenames(key);
	const result = query<{ data: Boundary }>(
		'SELECT data FROM "Boundary" WHERE edition = 2026 AND filename = ANY($1::text[])',
		[filenames],
	)
		.then((rows) => {
			if (rows.length !== filenames.length) throw new Error("Missing boundaries.");
			return drawMap(
				parent,
				directory.children(key),
				rows.map((row) => row.data),
			);
		})
		.catch((error) => {
			if (maps.get(code) === result) maps.delete(code);
			throw error;
		});
	if (maps.size >= 32) maps.delete(maps.keys().next().value!);
	maps.set(code, result);
	return result;
}
