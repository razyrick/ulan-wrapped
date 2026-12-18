import { geoIdentity, geoPath } from "d3-geo";
import type { MapData, Place } from "./types";

type Geometry =
	| { type: "Polygon"; coordinates: number[][][] }
	| { type: "MultiPolygon"; coordinates: number[][][][] };

export type Boundary = {
	features: { properties: Record<string, string>; geometry: Geometry }[];
};

function simplify(ring: number[][], hole: boolean, project: ReturnType<typeof geoIdentity>) {
	const points: number[][] = [];
	let area = 0;
	for (const [lon, lat] of ring) {
		const [x, y] = project([lon, lat])!;
		const last = points.at(-1);
		if (last && Math.hypot(x - last[0], y - last[1]) < 0.45) continue;
		const point = [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
		if (last) area += last[0] * point[1] - point[0] * last[1];
		points.push(point);
	}
	if (points.length < 3) return [];
	const first = points[0];
	const last = points.at(-1)!;
	area += last[0] * first[1] - first[0] * last[1];
	if (first[0] !== last[0] || first[1] !== last[1]) points.push(first);
	if (Math.abs(area) < 0.01) return [];
	if (area < 0 !== hole) points.reverse();
	return points;
}

export function drawMap(parent: Place | null, children: Place[], boundaries: Boundary[]): MapData {
	const shapes = new Map<string, Geometry>();
	for (const { features } of boundaries) {
		for (const { properties, geometry } of features) {
			const code = properties.adm4_psgc ?? properties.adm3_psgc ?? properties.adm2_psgc;
			shapes.set(code, geometry);
		}
	}
	// Planar projection avoids interpreting the opposite winding as the whole globe.
	const project = geoIdentity()
		.reflectY(true)
		.fitExtent(
			[
				[6, 6],
				[326, 322],
			],
			{
				type: "GeometryCollection",
				geometries: children.flatMap((place) => shapes.get(place.psgc) ?? []),
			},
		);
	const path = geoPath().pointRadius(0.8);
	const items = children.map((place): MapData["items"][number] => {
		const shape = shapes.get(place.psgc);
		if (!shape) return { ...place, path: "", center: [0, 0] };
		const polygons = shape.type === "Polygon" ? [shape.coordinates] : shape.coordinates;
		const coordinates = polygons
			.map((polygon) => polygon.map((ring, i) => simplify(ring, i > 0, project)))
			.filter((polygon) => polygon[0].length)
			.map((polygon) => polygon.filter((ring) => ring.length));
		const projected = { type: "MultiPolygon" as const, coordinates };
		// Preserve a small target for islands narrower than a screen pixel.
		if (!coordinates.length) {
			const center = geoPath(project).centroid(shape);
			return { ...place, center, path: path({ type: "Point", coordinates: center })! };
		}
		return { ...place, center: path.centroid(projected), path: path(projected)! };
	});
	return { parent, items };
}
