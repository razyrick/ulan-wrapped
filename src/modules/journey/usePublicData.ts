import { useEffect, useRef, useState } from "react";
import type { Language } from "./Phone";

type Result<T> =
	| { data: T; error?: never; until?: never }
	| { data?: never; error: "missing" | "unavailable"; until?: number };

export function cooldownText(lang: Language, seconds: number) {
	return lang === "en"
		? `Too many requests. Try again in ${seconds} ${seconds === 1 ? "second" : "seconds"}.`
		: `Maraming kahilingan. Subukan ulit pagkalipas ng ${seconds} segundo.`;
}

export function secondsRemaining(until: number, now = Date.now()) {
	return Math.max(0, Math.ceil((until - now) / 1000));
}

function retryDeadline(header: string | null, now: number) {
	if (header && /^\d+$/.test(header)) {
		const deadline = now + Number(header) * 1000;
		if (Number.isSafeInteger(deadline)) return deadline;
	}
	// Date.parse also treats malformed delays like "-1" as calendar dates.
	if (header && /^[A-Za-z]{3,9},? /.test(header)) {
		const deadline = Date.parse(header);
		if (Number.isFinite(deadline)) return Math.max(now, deadline);
	}
	return now + 60_000;
}

export async function readPublicResponse<T>(
	response: Response,
	now = Date.now(),
): Promise<Result<T>> {
	if (response.status === 429) {
		return { error: "unavailable", until: retryDeadline(response.headers.get("Retry-After"), now) };
	}
	if (!response.ok) return { error: response.status === 404 ? "missing" : "unavailable" };
	return { data: await response.json() };
}

// Keep a server cooldown across Back/Forward without retaining search terms.
// Only 429 responses add entries, and these never leave this browser tab.
const cooldowns = new Map<string, number>();
function cooldownKey(url: string) {
	return url.startsWith("/api/places?q=") ? "/api/places?q" : url;
}

export function usePublicData<T>(url: string | null, delay = 0) {
	const [result, setResult] = useState<Result<T> & { url: string }>();
	const [attempt, setAttempt] = useState(0);
	const [retryIn, setRetryIn] = useState(0);
	const deadline = useRef(0);
	const limited = retryIn > 0;

	// The countdown survives query edits. Its expiry never starts a request.
	useEffect(() => {
		if (!limited) return;
		const timer = setInterval(() => setRetryIn(secondsRemaining(deadline.current)), 1000);
		return () => clearInterval(timer);
	}, [limited]);

	useEffect(() => {
		if (!url) return;
		const key = cooldownKey(url);
		const now = Date.now();
		for (const [endpoint, until] of cooldowns) {
			if (until <= now) cooldowns.delete(endpoint);
		}
		deadline.current = cooldowns.get(key) ?? 0;
		const remaining = secondsRemaining(deadline.current, now);
		setRetryIn(remaining);
		if (remaining) {
			setResult({ url, error: "unavailable" });
			return;
		}
		const request = new AbortController();
		async function load(endpoint: string) {
			try {
				const response = await fetch(endpoint, { signal: request.signal });
				if (request.signal.aborted) return;
				const next = await readPublicResponse<T>(response);
				if (request.signal.aborted) return;
				setResult({ url: endpoint, ...next });
				deadline.current = next.until ?? 0;
				if (next.until && next.until > Date.now()) cooldowns.set(key, next.until);
				setRetryIn(secondsRemaining(deadline.current));
			} catch {
				if (!request.signal.aborted) setResult({ url: endpoint, error: "unavailable" });
			}
		}
		const timer = setTimeout(() => load(url), delay);
		return () => {
			clearTimeout(timer);
			request.abort();
		};
	}, [url, delay, attempt]);

	const current = result?.url === url ? result : undefined;
	return {
		data: current?.data,
		error: url && limited ? ("limited" as const) : current?.error,
		retryIn: url ? retryIn : 0,
		retry() {
			if (secondsRemaining(deadline.current)) return;
			setResult(undefined);
			setAttempt((i) => i + 1);
		},
	};
}
