import { expect, it } from "vitest";
import { resolveDatabaseUrl } from "../modules/_shared/database-env";

it("prefers the trimmed direct URL over regular and pooled connections", () => {
	expect(resolveDatabaseUrl({
		DIRECT_DATABASE_URL: "  postgresql://localhost/direct  ",
		DATABASE_URL: "postgres://localhost/regular",
		DATABASE_URL_POOLED: "postgres://localhost/pooled",
	})).toBe("postgresql://localhost/direct");
});

it("skips blank URLs and uses the pooled URL last", () => {
	const env = {
		DIRECT_DATABASE_URL: " ",
		DATABASE_URL: " postgres://localhost/regular ",
		DATABASE_URL_POOLED: " postgres://localhost/pooled ",
	};
	expect(resolveDatabaseUrl(env)).toBe("postgres://localhost/regular");
	expect(resolveDatabaseUrl({ ...env, DATABASE_URL: "" })).toBe("postgres://localhost/pooled");
});

it("requires a database URL for imports", () => {
	expect(() => resolveDatabaseUrl({})).toThrow("Database URL is missing");
});

it("allows Prisma client generation without a configured database", () => {
	expect(resolveDatabaseUrl({}, { required: false })).toBe("");
});

it.each(["prisma+postgres://user:secret@localhost/db", "postgresql://", "secret"])(
	"rejects invalid or unsupported URLs without revealing credentials",
	(url) => {
		expect(() => resolveDatabaseUrl({
			DIRECT_DATABASE_URL: url,
			DATABASE_URL: "postgres://localhost/fallback",
		})).toThrow(/^Expected a PostgreSQL connection URL\.$/);
	},
);
