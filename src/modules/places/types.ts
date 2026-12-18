export type Place = {
	psgc: string;
	name: string;
	level: "Prov" | "City" | "Mun" | "Bgy";
	parent: string | null;
	context: string;
	available: boolean;
};

export type MapData = {
	parent: Place | null;
	items: (Place & { path: string; center: [number, number] })[];
};
