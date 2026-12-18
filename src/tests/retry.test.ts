import { expect, it } from "vitest";
import { cooldownText } from "../modules/journey/usePlaces";
import { readPublicResponse, secondsRemaining } from "../modules/journey/usePublicData";

const now = Date.UTC(2026, 11, 17, 5, 30, 0, 250);

it.each([
	["7", 7000],
	["0", 0],
	["Thu, 17 Dec 2026 05:30:05 GMT", 4750],
	["Thu, 17 Dec 2026 05:29:59 GMT", 0],
	[null, 60000],
	["invalid", 60000],
	["-1", 60000],
	["1.5", 60000],
] as const)("handles a 429 with Retry-After %s", async (header, delay) => {
	const headers = new Headers();
	if (header !== null) headers.set("Retry-After", header);
	const response = new Response(null, { status: 429, headers });
	expect(await readPublicResponse(response, now)).toEqual({ error: "unavailable", until: now + delay });
});

it("keeps partial seconds blocked, then permits manual retry", () => {
	const until = now + 4750;
	expect(secondsRemaining(until, now)).toBe(5);
	expect(secondsRemaining(until, until - 1)).toBe(1);
	expect(secondsRemaining(until, until)).toBe(0);
	expect(secondsRemaining(until, until + 5000)).toBe(0);
});

it("keeps missing places distinct from temporary errors and successful responses", async () => {
	expect(await readPublicResponse(new Response(null, { status: 404 }))).toEqual({ error: "missing" });
	expect(await readPublicResponse(new Response(null, { status: 503 }))).toEqual({ error: "unavailable" });
	expect(await readPublicResponse(Response.json([]))).toEqual({ data: [] });
});

it("shows the remaining wait in either language", () => {
	expect(cooldownText("en", 1)).toContain("1 second.");
	expect(cooldownText("en", 2)).toContain("2 seconds.");
	expect(cooldownText("fil", 2)).toContain("2 segundo.");
});
