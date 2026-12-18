import { check } from "./files";

export type Row = Record<string, unknown>;
export const edition = 2026;
export const first = "2026-01-01";
export const last = "2026-12-17";
export const timezone = "Asia/Manila";
export const days = 351;
export const hours = days * 24;

export function object(data: unknown): Row {
	check(data && typeof data === "object" && !Array.isArray(data), "object");
	return data as Row;
}

export function records(data: unknown) {
	check(Array.isArray(data), "records");
	return data.map(object);
}

export function code(value: unknown): string {
	check(typeof value === "string" && /^\d{10}$/.test(value), "place code");
	return value;
}

export function text(value: unknown): value is string {
	return typeof value === "string" && value.trim().length > 0;
}

export function url(value: unknown) {
	return text(value) && /^https?:\/\//.test(value) && URL.canParse(value);
}

export function series(values: unknown, length: number, integer = false) {
	check(Array.isArray(values) && values.length === length &&
		values.every(integer ? Number.isSafeInteger : Number.isFinite), "weather series");
}

export function validateMetadata(manifest: Row, sources: Row) {
	check(manifest.edition === edition && manifest.timezone === timezone &&
		manifest.first === first && manifest.last === last && manifest.days === days && manifest.hours === hours &&
		manifest.status === "frozen_with_documented_gaps" && manifest.coverage === "coverage.json" &&
		manifest.sources === "sources.json", "manifest");
	for (const product of [object(sources.city_weather), object(sources.barangay_weather)]) {
		check(text(product.provider) && text(product.attribution), "weather attribution");
	}
	check(object(sources.city_weather).model === "Best Match" &&
		object(sources.barangay_weather).model === "ecmwf_ifs" &&
		text(object(sources.geography).attribution) && text(object(sources.reported_flooding).scope), "sources");
}
