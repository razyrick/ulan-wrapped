"use client";

import { useEffect, useState, useRef } from "react";
import type { Place } from "../places/types";
import { Phone, type Language } from "./Phone";
import { Scene } from "./Artwork";
import { Landing, WelcomeTitle } from "./Landing";
import { Explore, MissingWeather } from "./Explore";
import { Sources } from "./Sources";
import { cooldownText, usePlaces } from "./usePlaces";
import Story from "../story/Story";

const key = "ulan.language";
function readLanguage() {
	let persistent = true;
	for (const storage of ["localStorage", "sessionStorage"] as const) {
		try {
			const value = window[storage].getItem(key);
			if (value === "en" || value === "fil") return { value, persistent };
		} catch {
			persistent = false;
		}
	}
	return { value: null, persistent };
}

function remember(lang: Language) {
	for (const storage of ["localStorage", "sessionStorage"] as const) {
		try {
			window[storage].setItem(key, lang);
			return;
		} catch {
			/* Retain the choice in React if both stores are blocked. */
		}
	}
}

type Screen =
	| { kind: "home"; area?: Place; barangay?: Place }
	| { kind: "map"; area?: Place; barangay?: Place }
	| { kind: "link"; code: string }
	| { kind: "story"; place: Place };

// Map items extend Place with SVG paths and coordinates. Keep those out of history.
function publicPlace({ psgc, name, level, parent, context, available }: Place): Place {
	return { psgc, name, level, parent, context, available };
}

function readScreen(): Screen {
	const code = new URLSearchParams(location.search).get("place");
	const saved: Screen | undefined = history.state?.ulan;
	if (code !== null) {
		return saved?.kind === "story" && saved.place.psgc === code ? saved : { kind: "link", code };
	}
	return saved?.kind === "home" || saved?.kind === "map" ? saved : { kind: "home" };
}

export default function Journey() {
	const [lang, setLang] = useState<Language>("en");
	const [persistent, setPersistent] = useState(true);
	const [choosing, setChoosing] = useState(true);
	const [current, setCurrent] = useState<Screen>({ kind: "home" });
	const root = useRef<HTMLElement>(null);
	const en = lang === "en";
	const { data, error, retry, retryIn } = usePlaces(
		"code",
		!choosing && current.kind === "link" ? current.code : null,
	);
	useEffect(() => {
		const saved = readLanguage();
		setPersistent(saved.persistent);
		if (saved.value === "en" || saved.value === "fil") {
			setLang(saved.value);
			setChoosing(false);
		}
		const restore = () => setCurrent(readScreen());
		restore();
		window.addEventListener("popstate", restore);
		return () => window.removeEventListener("popstate", restore);
	}, []);
	useEffect(() => {
		document.documentElement.lang = lang;
	}, [lang]);
	useEffect(() => {
		if (choosing) return;
		root.current?.querySelector<HTMLElement>(".phone")?.focus({ preventScroll: true });
	}, [current, choosing]);
	function confirm(language: Language) {
		setLang(language);
		remember(language);
		setChoosing(false);
	}
	const language = { lang, onLanguage: () => confirm(en ? "fil" : "en") };
	function go(next: Exclude<Screen, { kind: "link" }>, replace = false) {
		const url = new URL(location.href);
		if (next.kind === "story") url.searchParams.set("place", next.place.psgc);
		else url.searchParams.delete("place");
		const state = { ulan: next };
		if (replace) history.replaceState(state, "", url);
		else history.pushState(state, "", url);
		setCurrent(next);
	}
	function restart() {
		go({ kind: "home" }, true);
	}
	function back() {
		// A direct link has no preceding in-app screen.
		if (current.kind === "link") restart();
		else history.back();
	}
	function start(place: Place) {
		go({ kind: "story", place: publicPlace(place) });
	}
	function screen() {
		if (choosing)
			return (
				<Phone
					landing
					lang={lang}
					action={en ? "Continue" : "Magpatuloy"}
					onNext={() => confirm(lang)}
					credit={
						!persistent
							? en
								? "Your choice applies to this visit."
								: "Para sa pagbisitang ito ang pinili mo."
							: en
								? "This browser will remember your choice."
								: "Tatandaan ng browser ang pinili mo."
					}
				>
					<div className="welcome">
						<WelcomeTitle lang={lang} />
						<div className="fine">{en ? "Choose your language" : "Piliin ang wika mo"}</div>
						<div className="picklang">
							<button lang="en" aria-pressed={en} onClick={() => setLang("en")}>
								English
							</button>
							<button lang="fil" aria-pressed={!en} onClick={() => setLang("fil")}>
								Filipino
							</button>
						</div>
						<Scene />
					</div>
				</Phone>
			);
		if (current.kind === "home" || current.kind === "map") {
			const { area, barangay } = current;
			const target = barangay ?? area;
			const pick = (place: Place) => {
				if (place.level === "Bgy") {
					go({ kind: current.kind, area, barangay: publicPlace(place) }, true);
				} else {
					go({ kind: current.kind, area: publicPlace(place) });
				}
			};
			const props = {
				...language,
				area,
				barangay,
				onPick: pick,
				onSearch: (place: Place) =>
					place.level === "Bgy" || place.psgc === area?.psgc ? start(place) : pick(place),
				onStory: target ? () => start(target) : undefined,
			};
			return current.kind === "home" ? (
				<Landing
					key={area?.psgc ?? "PH"}
					{...props}
					onBack={area ? back : undefined}
					onExplore={() => go({ kind: "map" })}
				/>
			) : (
				<Explore key={area?.psgc ?? "PH"} {...props} onBack={back} />
			);
		}
		const place = "place" in current ? current.place : data;
		if (!place)
			return (
				<Phone
					{...language}
					onBack={back}
					action={
						error === "unavailable" || retryIn > 0
							? en
								? "Try again"
								: "Subukan ulit"
							: en
								? "Find another place"
								: "Maghanap ng ibang lugar"
					}
					onNext={retryIn ? undefined : error === "unavailable" ? retry : restart}
				>
					<div role="status" className="detail">
						{retryIn
							? cooldownText(lang, retryIn)
							: error === "missing"
								? en
									? "We couldn’t find that place."
									: "Hindi nahanap ang lugar na ito."
								: error
									? en
										? "We couldn’t load that place."
										: "Hindi makuha ang datos ng lugar."
									: en
										? "Finding your place…"
										: "Hinahanap ang lugar…"}
					</div>
				</Phone>
			);
		if (!place.available)
			return <MissingWeather {...language} place={place} onBack={back} onStory={start} />;
		return <Story key={place.psgc} {...language} place={place} onExit={back} onRestart={restart} />;
	}
	return (
		<main id="uwjourney" lang={lang} ref={root}>
			{screen()}
			<Sources lang={lang} />
		</main>
	);
}
