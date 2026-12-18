import { editionResponse, uncachedResponse } from "../responses";
import { getMap, getPlace, searchPlaces } from "@/modules/places/service";

export async function GET(request: Request) {
	const params = new URL(request.url).searchParams;
	const q = params.get("q");
	const map = params.get("map");
	const code = params.get("code");
	if (params.size !== 1 || (q === null && map === null && code === null) || (q && q.length > 200)) {
		return uncachedResponse({ error: "invalid_request" }, 400);
	}
	try {
		const result =
			q !== null ? await searchPlaces(q) : map !== null ? await getMap(map) : await getPlace(code!);
		return result === null
			? uncachedResponse({ error: "not_found" }, 404)
			: q !== null
				? uncachedResponse(result)
				: editionResponse(result);
	} catch {
		return uncachedResponse({ error: "places_unavailable" }, 503);
	}
}
