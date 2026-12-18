import { editionResponse, uncachedResponse } from "../../responses";
import { getPlace } from "@/modules/places/service";
import { getRecap } from "@/modules/weather/service";

export async function GET(request: Request, { params }: { params: Promise<{ psgc: string }> }) {
	try {
		if (new URL(request.url).search) return uncachedResponse({ error: "invalid_request" }, 400);
		const { psgc } = await params;
		const place = await getPlace(psgc);
		if (!place) return uncachedResponse({ error: "not_found" }, 404);
		if (!place.available) return uncachedResponse({ error: "weather_gap" }, 422);
		return editionResponse(await getRecap(place));
	} catch {
		return uncachedResponse({ error: "weather_unavailable" }, 503);
	}
}
