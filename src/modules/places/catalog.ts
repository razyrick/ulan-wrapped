import type { Place } from "./types";

export type PlaceRow = Pick<Place, "name" | "psgc" | "parent" | "available"> & {
	level: Place["level"] | "Reg" | "Dist";
	district: string | null;
};

function fold(text: string) {
	return text
		.normalize("NFD")
		.replace(/\p{M}/gu, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, " ")
		.trim();
}

function shortName(text: string) {
	return text.replace(/\bcity of /g, "").replace(/ city\b/g, "");
}

function matchesContext(term: string, alias: string, context: string) {
	if (!term.startsWith(alias + " ")) return false;
	// A province can disambiguate a barangay even when its city was omitted.
	return term
		.slice(alias.length + 1)
		.split(" ")
		.every((word) => context.includes(" " + word));
}

const order = { Prov: 0, City: 1, Mun: 1, Bgy: 2 };

export function createCatalog(rows: PlaceRow[]) {
	const raw = new Map(rows.map((row) => [row.psgc, row]));
	const places = new Map<string, Place>();
	const groups = new Map<string | null, Place[]>();
	const national = new Set<string>();
	for (const row of rows) {
		const { psgc, name, level, available } = row;
		if (level === "Reg" || level === "Dist") continue;
		const ancestor = raw.get(row.parent!);
		const parent =
			ancestor && ancestor.level !== "Reg" && ancestor.level !== "Dist" ? ancestor.psgc : null;
		const names = [];
		let current = ancestor;
		while (current) {
			if (current.level === "Reg") {
				if (!names.length && level !== "Prov") names.push(current.name);
				break;
			}
			if (current.level !== "Dist") names.push(current.name);
			current = raw.get(current.parent!);
		}
		if (!parent) {
			national.add(
				level === "Prov"
					? `provdists-region-${Number(row.parent)}.0.01.json`
					: `municities-provdist-${Number(row.district)}.0.01.json`,
			);
		}
		const place = { psgc, name, level, parent, context: names.join(", "), available };
		places.set(psgc, place);
		if (!groups.has(parent)) groups.set(parent, []);
		groups.get(parent)!.push(place);
	}

	const byName = (a: Place, b: Place) =>
		a.name.localeCompare(b.name, "en") ||
		a.context.localeCompare(b.context, "en") ||
		a.psgc.localeCompare(b.psgc);
	for (const group of groups.values()) group.sort(byName);
	const entries = [...places.values()].map((place) => {
		const name = fold(place.name);
		const alias = place.level === "City" ? shortName(name) : name;
		const context = " " + shortName(fold(place.context));
		return { place, name, alias, context };
	});

	return {
		get: (code: string) => places.get(code) ?? null,
		children: (code: string | null) => groups.get(code) ?? [],
		filenames(code: string | null) {
			if (!code) return [...national];
			const base =
				places.get(code)?.level === "Prov" ? "municities-provdist" : "bgysubmuns-municity";
			return [`${base}-${Number(code)}.0.01.json`];
		},
		search(input: string) {
			const term = fold(input);
			if (!term) return [];
			const short = shortName(term) || term;
			const matches = [];
			for (const { place, name, alias, context } of entries) {
				const score =
					name === term || (place.level === "City" && alias === short)
						? 0
						: alias.startsWith(short + " ") || matchesContext(short, alias, context)
							? 1
							: name.startsWith(term) || alias.startsWith(short)
								? 2
								: name.includes(term)
									? 3
									: -1;
				if (score >= 0) matches.push({ place, score });
			}
			return matches
				.sort(
					(a, b) =>
						a.score - b.score ||
						order[a.place.level] - order[b.place.level] ||
						byName(a.place, b.place),
				)
				.slice(0, 30)
				.map((match) => match.place);
		},
	};
}
