import { check, type Files } from "./files";
import { specialAreas } from "./boundaries";
import { code, edition, records, text, type Row } from "./validation";

const groups = [
	["regions", 1, ["Reg"]], ["provinces", 2, ["Prov"]], ["districts", 2, ["Dist"]],
	["cities", 3, ["City", "Mun"]], ["submunicipalities", 4, ["SubMun"]], ["barangays", 4, ["Bgy"]],
] as const;

export type Places = Map<string, { level: string; parent: string | null; data: Row }>;

export async function* geography(files: Files, places: Places, coverage: Row) {
	const counts = new Map<string, number>();
	for (const [group, depth, levels] of groups) {
		const rows = records(await files.json(`frozen/${group}.json`)).map(data => {
			const psgc = code(data.psgc);
			const level = data.geo_level;
			const name = data[`adm${depth}_en`];
			check(!places.has(psgc) && psgc === data[`adm${depth}_psgc`] && text(name) &&
				text(level) && levels.some(l => l === level), "place");
			let parent = depth === 1 ? null : code(data[`adm${depth - 1}_psgc`]);
			if (depth === 3 && parent) {
				parent = specialAreas.get(parent) ?? parent;
			}
			if (parent) {
				const ancestor = places.get(parent);
				check(ancestor && ancestor.data.adm1_psgc === data.adm1_psgc &&
					(depth !== 3 || specialAreas.has(String(data.adm2_psgc)) || ["Dist", "Prov"].includes(ancestor.level)) &&
					(depth !== 4 || (["City", "Mun"].includes(ancestor.level) && ancestor.data.adm2_psgc === data.adm2_psgc)) &&
					(depth !== 2 || ancestor.level === "Reg"), "place hierarchy");
			}
			places.set(psgc, { level, parent, data });
			counts.set(level, (counts.get(level) ?? 0) + 1);
			return { edition, psgc, level, name, parent, data };
		});
		yield rows;
	}
	check(counts.has("Reg") && coverage.provinces === (counts.get("Prov") ?? 0) &&
		coverage.cities === (counts.get("City") ?? 0) && coverage.municipalities === (counts.get("Mun") ?? 0) &&
		coverage.barangays === counts.get("Bgy"), "geography coverage");
}
