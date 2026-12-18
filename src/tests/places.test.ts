import { expect, it } from "vitest";
import { createCatalog, type PlaceRow } from "../modules/places/catalog";

function row(
	psgc: string,
	name: string,
	level: PlaceRow["level"],
	parent: string | null,
	available = true,
): PlaceRow {
	return { psgc, name, level, parent, available, district: null };
}

const catalog = createCatalog([
	row("0100000000", "Example Region", "Reg", null),
	row("0101000000", "Laguna", "Prov", "0100000000"),
	row("0101001000", "Los Baños", "Mun", "0101000000"),
	row("0101001001", "San José", "Bgy", "0101001000", false),
	row("0101002000", "City of Biñan", "City", "0101000000"),
	row("0101002001", "San Jose", "Bgy", "0101002000"),
	row("0102000000", "District", "Dist", "0100000000"),
	{ ...row("0102001000", "City of Manila", "City", "0102000000"), district: "0102000000" },
	{ ...row("0103001000", "Island", "Mun", "0100000000"), district: "0103000000" },
]);

it("folds accents and ranks the actual place before any descendants", () => {
	expect(catalog.search("los banos")[0].name).toBe("Los Baños");
	expect(catalog.search("binan city")[0].name).toBe("City of Biñan");
	expect(catalog.search("City of Manila")[0].name).toBe("City of Manila");
	expect(catalog.search("   ")).toEqual([]);
});

it("retains duplicate names with selectable parent context and searchable qualifiers", () => {
	expect(
		catalog
			.search("san jose")
			.map((p) => p.context)
			.sort(),
	).toEqual(["City of Biñan, Laguna", "Los Baños, Laguna"]);
	expect(catalog.search("San José, Los Banos")).toMatchObject([
		{
			psgc: "0101001001",
			available: false,
			parent: "0101001000",
		},
	]);
});

it("skips districts and regions but includes their direct cities and special areas", () => {
	expect(catalog.get("0102000000")).toBeNull();
	expect(
		catalog
			.children(null)
			.map((p) => p.name)
			.sort(),
	).toEqual(["City of Manila", "Island", "Laguna"]);
	expect(catalog.children("0101001000")).toMatchObject([{ available: false }]);
	expect(catalog.filenames(null).sort()).toEqual([
		"municities-provdist-102000000.0.01.json",
		"municities-provdist-103000000.0.01.json",
		"provdists-region-100000000.0.01.json",
	]);
});

it("fits either ring direction into the SVG and keeps missing shapes in the list", async () => {
	const { drawMap } = await import("../modules/places/map");
	const ring = [
		[120, 14],
		[121, 14],
		[121, 15],
		[120, 15],
		[120, 14],
	];
	const items = catalog.children("0101000000");
	const gap = catalog.children("0101001000")[0];
	const data = drawMap(
		null,
		[...items, gap],
		[
			{
				features: items.map((place, index) => ({
					properties: { adm3_psgc: place.psgc },
					geometry: { type: "Polygon", coordinates: [index ? ring.toReversed() : ring] },
				})),
			},
		],
	);
	for (const item of data.items.slice(0, 2)) {
		expect(item.path).toMatch(/^M.*Z$/);
		expect(item.center[0]).toBeCloseTo(166);
		expect(item.center[1]).toBeCloseTo(164);
	}
	expect(data.items[2]).toMatchObject({ available: false, path: "" });
});

it("prioritizes an explicit city over a province of the same name", () => {
	const places = createCatalog([
		row("0100000000", "Example", "Reg", null),
		row("0101000000", "Isabela", "Prov", "0100000000"),
		{ ...row("0102001000", "City of Isabela", "City", "0100000000"), district: "0102000000" },
	]);
	expect(places.search("Isabela City")[0].level).toBe("City");
	expect(places.search("Isabela")[0].level).toBe("Prov");
});

it("finds barangays by province alone or by independently supplied parent names", () => {
	expect(catalog.search("San José Laguna")).toEqual(catalog.search("San Jose"));
	expect(catalog.search("San Jose Laguna Los Baños")).toMatchObject([{ psgc: "0101001001" }]);
	expect(catalog.search("San Jose Biñan City, Laguna")).toMatchObject([{ psgc: "0101002001" }]);
	expect(catalog.search("San Jose, City of Binan, Laguna")).toMatchObject([{ psgc: "0101002001" }]);
	expect(catalog.search("San Jose, Biñan, Quezon")).toEqual([]);
});

it("matches either city label with a province qualifier", () => {
	expect(catalog.search("Biñan City, Laguna")).toMatchObject([{ psgc: "0101002000" }]);
	expect(catalog.search("City of Binan Laguna")).toMatchObject([{ psgc: "0101002000" }]);
});
