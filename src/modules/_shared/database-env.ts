import { config } from "dotenv";

export function loadDatabaseEnv(): void {
	config({ path: [".env.local", ".env"], quiet: true });
}

export function resolveDatabaseUrl(
	env = process.env,
	{ required = true } = {},
): string {
	const url =
		env.DIRECT_DATABASE_URL?.trim() ||
		env.DATABASE_URL?.trim() ||
		env.DATABASE_URL_POOLED?.trim();

	if (!url) {
		if (!required) return "";
		throw new Error("Database URL is missing. Set DIRECT_DATABASE_URL or DATABASE_URL.");
	}

	const parsed = URL.parse(url);
	if (!parsed?.hostname || !["postgres:", "postgresql:"].includes(parsed.protocol)) {
		throw new Error("Expected a PostgreSQL connection URL.");
	}
	return url;
}
