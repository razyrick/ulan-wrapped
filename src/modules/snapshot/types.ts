type BaseRow = { edition: number; data: Record<string, unknown> };
export type Rows = {
	Place: BaseRow & { psgc: string; level: string; name: string; parent: string | null };
	Boundary: BaseRow & { filename: string };
	WeatherGrid: BaseRow & { grid: number };
	PlaceWeather: BaseRow & { psgc: string; model: string; grid: number | null };
	FloodIncident: BaseRow & { seq: number; date: string; location: string; psgc: string | null };
};

export type Table = keyof Rows;
export type Counts = Record<Table, number>;
export type Batch = { [K in Table]: { table: K; rows: Rows[K][] } }[Table];
export type PreparedSnapshot = {
	edition: number;
	digest: string;
	manifest: unknown;
	coverage: unknown;
	sources: unknown;
	counts: Counts;
	batches: () => AsyncIterable<Batch>;
};
