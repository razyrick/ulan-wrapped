import { Client } from "pg";
import type { PreparedSnapshot, Table } from "../snapshot/types";

export class ImportError extends Error {
	override name = "ImportError";
}

// SQL identifiers cannot be bound as parameters. Only interpolate these names.
const tables = {
	Place: '"Place"',
	Boundary: '"Boundary"',
	WeatherGrid: '"WeatherGrid"',
	PlaceWeather: '"PlaceWeather"',
	FloodIncident: '"FloodIncident"',
} satisfies Record<Table, string>;

type ImportResult = "imported" | "unchanged";

function schemaFromUrl(url: string): string {
	const schemas = new URL(url).searchParams.getAll("schema");
	const schema = schemas[0] ?? "public";
	if (
		schemas.length > 1 ||
		!schema.trim() ||
		schema.includes("\0") ||
		Buffer.byteLength(schema) > 63 ||
		schema === "$user" ||
		schema.startsWith("pg_")
	) {
		throw new ImportError("Invalid database schema in the connection URL.");
	}
	return schema;
}

async function writeSnapshot(client: Client, snapshot: PreparedSnapshot): Promise<ImportResult> {
	const { edition, digest, manifest, coverage, sources, counts } = snapshot;
	const inserted = await client.query(
		`INSERT INTO "Snapshot" (edition, digest, manifest, coverage, sources)
		 VALUES ($1, $2, $3, $4, $5)
		 ON CONFLICT (edition) DO NOTHING`,
		[
			edition,
			digest,
			JSON.stringify(manifest),
			JSON.stringify(coverage),
			JSON.stringify(sources),
		],
	);

	if (inserted.rowCount === 1) {
		for await (const { table, rows } of snapshot.batches()) {
			if (!Object.hasOwn(tables, table) || rows.some((row) => row.edition !== edition)) {
				throw new ImportError("Invalid snapshot batch.");
			}
			const name = tables[table];
			await client.query(
				`INSERT INTO ${name} SELECT * FROM jsonb_populate_recordset(NULL::${name}, $1::jsonb)`,
				[JSON.stringify(rows)],
			);
		}
	} else {
		// A concurrent insert may have committed while ON CONFLICT was waiting.
		const stored = await client.query<{ digest: string; matches: boolean }>(
			`SELECT digest, coverage = $2::jsonb AS matches
			 FROM "Snapshot" WHERE edition = $1 FOR SHARE`,
			[edition, JSON.stringify(coverage)],
		);
		if (stored.rows[0]?.digest !== digest) {
			throw new ImportError("A different snapshot already exists for this edition.");
		}
		if (!stored.rows[0].matches) {
			throw new ImportError("Stored coverage differs from the snapshot.");
		}
	}

	for (const table of Object.keys(tables) as Table[]) {
		const result = await client.query<{ count: number }>(
			`SELECT count(*)::int AS count FROM ${tables[table]} WHERE edition = $1`,
			[edition],
		);
		if (result.rows[0].count !== counts[table]) {
			throw new ImportError(`Stored ${table} count differs from the snapshot.`);
		}
	}
	return inserted.rowCount === 1 ? "imported" : "unchanged";
}

export async function importSnapshot(
	url: string,
	snapshot: PreparedSnapshot,
): Promise<ImportResult> {
	let client: Client | undefined;
	let inTransaction = false;
	try {
		const schema = schemaFromUrl(url);
		client = new Client({ connectionString: url });
		// pg also emits idle connection errors between batches. The next query
		// rejects on the closed connection, keeping raw driver details private.
		client.on("error", () => {});
		await client.connect();
		await client.query("BEGIN");
		inTransaction = true;
		// pg does not apply Prisma's schema URL parameter. Never fall back to
		// another schema when the selected one is missing or inaccessible.
		await client.query(
			"SELECT pg_catalog.set_config('search_path', pg_catalog.quote_ident($1), true)",
			[schema],
		);
		const active = await client.query<{ schema: string | null }>(
			"SELECT pg_catalog.current_schema() AS schema",
		);
		if (active.rows[0].schema !== schema) {
			throw new ImportError("The selected database schema is unavailable.");
		}
		const result = await writeSnapshot(client, snapshot);
		await client.query("COMMIT");
		return result;
	} catch (error) {
		if (inTransaction) await client?.query("ROLLBACK").catch(() => {});
		if (error instanceof ImportError) throw error;
		throw new ImportError(
			"Snapshot import failed. Check the database connection, migrations and input files.",
		);
	} finally {
		await client?.end().catch(() => {});
	}
}
