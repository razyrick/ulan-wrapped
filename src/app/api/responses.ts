// Only successful reads of the frozen edition are identical for every visitor.
export function editionResponse(data: unknown) {
	return Response.json(data, { headers: { "Cache-Control": "public, max-age=0, s-maxage=86400" } });
}

export function uncachedResponse(data: unknown, status = 200) {
	return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}
