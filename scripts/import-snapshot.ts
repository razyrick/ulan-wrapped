import { parseArgs } from "node:util";
import { loadDatabaseEnv, resolveDatabaseUrl } from "../src/modules/_shared/database-env";
import { ImportError, importSnapshot } from "../src/modules/database/import";
import { SnapshotError, prepareSnapshot } from "../src/modules/snapshot/service";

const defaultDirectory = "../ulan-wrapped-data/2026";
const usage = `Usage: pnpm db:import [--dry-run] [--dir <path>] [--help]
  --dry-run     Validate offline without connecting to PostgreSQL.
  --dir <path>  Read the snapshot from this folder (default: ${defaultDirectory}).
  --help        Show this help and exit.

Without --dry-run, the command imports the validated edition into PostgreSQL.`;

function parseArguments() {
	try {
		const { values } = parseArgs({
			options: {
				"dry-run": { type: "boolean" },
				dir: { type: "string", default: defaultDirectory },
				help: { type: "boolean" },
			},
			strict: true,
			allowPositionals: false,
		});
		if (values.dir.trim()) return values;
	} catch {
		// Parser errors can echo sensitive command-line arguments.
		return undefined;
	}
}

async function main() {
	const values = parseArguments();
	if (!values) {
		console.error(usage);
		process.exitCode = 1;
		return;
	}
	if (values.help) {
		console.log(usage);
		return;
	}

	let failure = "Check the database settings in DIRECT_DATABASE_URL or DATABASE_URL.";
	try {
		let url: string | undefined;
		if (!values["dry-run"]) {
			loadDatabaseEnv();
			url = resolveDatabaseUrl();
		}

		failure = "Snapshot validation failed.";
		const snapshot = await prepareSnapshot(values.dir);
		const { edition, digest, counts } = snapshot;
		failure = "Database import failed.";
		const status = url ? await importSnapshot(url, snapshot) : "dry-run";
		console.log(JSON.stringify({ status, edition, digest, counts }));
	} catch (error) {
		console.error(
			error instanceof SnapshotError || error instanceof ImportError
				? error.message
				: failure,
		);
		process.exitCode = 1;
	}
}

void main();
