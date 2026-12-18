import { Pool, type QueryResultRow } from "pg";
import { resolveDatabaseUrl, schemaFromUrl } from "../_shared/database-env";

function openDatabase() {
	const connectionString = resolveDatabaseUrl();
	const schema = schemaFromUrl(connectionString);
	const pool = new Pool({ connectionString, max: 5, connectionTimeoutMillis: 10_000 });
	// pg removes broken idle connections. Avoid leaking driver diagnostics.
	pool.on("error", () => {});
	return { pool, schema };
}

let database: ReturnType<typeof openDatabase> | undefined;

export async function query<T extends QueryResultRow>(
	sql: string,
	values?: unknown[],
): Promise<T[]> {
	const { pool, schema } = (database ??= openDatabase());
	const client = await pool.connect();
	try {
		await client.query("BEGIN READ ONLY");
		await client.query(
			"SELECT pg_catalog.set_config('search_path', pg_catalog.quote_ident($1), true)",
			[schema],
		);
		const active = await client.query("SELECT pg_catalog.current_schema() AS schema");
		if (active.rows[0].schema !== schema) throw new Error("Database schema unavailable.");
		const result = await client.query<T>(sql, values);
		await client.query("COMMIT");
		return result.rows;
	} catch (error) {
		await client.query("ROLLBACK").catch(() => {});
		throw error;
	} finally {
		client.release();
	}
}
