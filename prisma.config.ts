import { defineConfig } from "prisma/config";
import { loadDatabaseEnv, resolveDatabaseUrl } from "./src/modules/_shared/database-env";

loadDatabaseEnv();

export default defineConfig({
	schema: "prisma/schema.prisma",
	migrations: { path: "prisma/migrations" },
	datasource: {
		// Prisma can generate the client before a database has been provisioned.
		url: resolveDatabaseUrl(process.env, { required: false }),
	},
});
