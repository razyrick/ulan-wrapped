import type { MapData, Place } from "../places/types";
import { usePublicData } from "./usePublicData";

export { cooldownText } from "./usePublicData";

type Responses = { code: Place; q: Place[]; map: MapData };

export function usePlaces<K extends keyof Responses>(key: K, value: string | null) {
	const url = value === null ? null : "/api/places?" + new URLSearchParams({ [key]: value });
	return usePublicData<Responses[K]>(url, key === "q" ? 160 : 0);
}
