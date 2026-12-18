import { openFiles, type Files } from "./files";
import type { Batch, Counts, PreparedSnapshot, Rows, Table } from "./types";
import { geography, type Places } from "./geography";
import { boundaries } from "./boundaries";
import { weather, weatherGrids } from "./weather";
import { incidents } from "./floods";
import { edition, object, records, validateMetadata, validateReleaseCoverage, type Row } from "./validation";

export { SnapshotError } from "./files";

async function* chunks<K extends Table>(
	table: K,
	files: AsyncIterable<Rows[K][]> | Iterable<Rows[K][]>,
	prepare: boolean,
) {
	let rows: Rows[K][] = [];
	let size = 0;
	for await (const group of files) {
		if (prepare) {
			yield { table, rows: group };
			continue;
		}
		for (const row of group) {
			rows.push(row);
			size += Buffer.byteLength(JSON.stringify(row));
			if (size >= 2 << 20) {
				yield { table, rows };
				rows = [];
				size = 0;
			}
		}
	}
	if (rows.length) yield { table, rows };
}

async function* batches(files: Files, coverage: Row, prepare = false): AsyncGenerator<Batch> {
	const places: Places = new Map();
	const grids = new Set<number>();
	const geo = object(coverage.geography);
	yield* chunks("Place", geography(files, places, geo), prepare);
	yield* chunks("Boundary", boundaries(files, places, geo), prepare);
	yield* chunks("WeatherGrid", weatherGrids(files, grids), prepare);
	yield* chunks("PlaceWeather", weather(files, places, coverage, grids), prepare);
	const rows = incidents(await files.json("frozen/flood-incidents.json"), places, object(coverage.floods));
	yield* chunks("FloodIncident", [rows], prepare);
}

export async function prepareSnapshot(directory: string): Promise<PreparedSnapshot> {
	const files = await openFiles(directory);
	const manifest = object(await files.json("manifest.json"));
	const coverage = object(await files.json("coverage.json"));
	const sources = object(await files.json("sources.json"));
	validateMetadata(manifest, sources);
	records(await files.json("frozen/weather/model-checks.json"));
	object(await files.json("frozen/weather/city-model-comparison.json"));
	object(await files.json("frozen/weather/city-high-differences.json"));
	const counts: Counts = { Place: 0, Boundary: 0, WeatherGrid: 0, PlaceWeather: 0, FloodIncident: 0 };
	for await (const { table, rows } of batches(files, coverage, true)) counts[table] += rows.length;
	files.verifyComplete();
	return { edition, digest: files.digest, manifest, coverage, sources, counts, batches: () => batches(files, coverage) };
}

export async function prepareRelease(directory: string): Promise<PreparedSnapshot> {
	const snapshot = await prepareSnapshot(directory);
	validateReleaseCoverage(object(snapshot.coverage));
	return snapshot;
}
