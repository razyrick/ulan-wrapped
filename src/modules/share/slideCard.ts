import type { Language } from "../journey/Phone";
import { placeLabel } from "../journey/Picker";
import type { Trip } from "../story/Personal";
import { storyText } from "../story/format";
import type { Recap } from "../weather/types";

export type Metric = { subtitle: string; value: string; copy: string };
export type SlideCard = Metric & {
	lang: Language;
	scene: string;
	title: string;
	period: string;
	credit: string;
	model: string;
	art?: string;
	callout?: string;
	series?: number[];
};

function floodCredit(floods: Recap["floods"], en: boolean) {
	const reports = floods.flatMap(({ date, observations }) =>
		observations.map(({ source, url, page }) => ({ date, source, url, page })),
	);
	// Prefer a paginated citation. Many sites and pages can share a document.
	const example = reports.find((r) => r.page) ?? reports[0];
	if (!example) return "";
	const { date, source, url, page } = example;
	const agency = source.toUpperCase();
	const dromic = url.match(/-(\d{1,2})-([A-Za-z]{3})[a-z]*-(\d{4})-/);
	const sitrep = url.match(/(\d{4})(\d{2})(\d{2})-.*?_No\.?_(\d+)/);
	let citation = agency;
	if (source === "dromic" && dromic) {
		const number = url.match(/Report-(\d+)-/)?.[1];
		const kind = url.includes("Terminal-Report") ? "Terminal" : "Report";
		citation += " " + (number ? "#" + number : kind);
		citation += ` · ${dromic[1]} ${dromic[2]} ${dromic[3]}`;
	} else if (source === "ndrrmc" && sitrep) {
		citation += ` SitRep #${sitrep[4]} · ${sitrep[1]}-${sitrep[2]}-${sitrep[3]}`;
	} else {
		const host = new URL(url).hostname.replace(/^www\./, "");
		citation += (en ? " via " : " ayon sa ") + host + " · " + date;
	}
	if (page) citation += " · p. " + page;

	const more = new Set(reports.map((r) => r.url)).size - 1;
	if (!more) return citation;
	const agencies = new Set(reports.map((r) => r.source));
	agencies.delete(source);
	const others = [...agencies].map((name) =>
		name === "mmda" ? (en ? "MMDA via news" : "MMDA ayon sa balita") : name.toUpperCase(),
	);
	const count = en ? `+${more} more` : `+${more} pa`;
	return citation + "\n" + [count, ...others].join(" · ");
}

export function slideCard(
	recap: Recap,
	lang: Language,
	scene: string,
	trip: Trip,
	metric?: Metric,
): SlideCard {
	const { en, days, mm, temperature } = storyText(lang);
	const name = placeLabel(recap.place);
	const base = {
		lang,
		scene,
		title: [name, recap.place.context].filter(Boolean).join(", "),
		period: en ? "Jan 1 – Dec 17, 2026" : "Ene 1 – Dis 17, 2026",
		credit: en ? "Estimates by Open-Meteo · CC BY 4.0" : "Tantiya ng Open-Meteo · CC BY 4.0",
		model: recap.model === "ecmwf_ifs" ? "ECMWF IFS" : "Best Match",
	};
	if (metric)
		return {
			...base,
			...metric,
			series:
				scene === "month"
					? recap.monthly
					: scene === "calendar" || scene === "signature"
						? recap.rain
						: undefined,
		};
	if (scene === "flood") {
		const count = recap.floods.length;
		return {
			...base,
			subtitle: en
				? `Reported flooding · ${count} location ${count === 1 ? "record" : "records"}`
				: `Naiulat na baha · ${count} tala ng lokasyon`,
			value: days(new Set(recap.floods.map((r) => r.date)).size),
			callout: en ? "Let's not forget flood control!" : "Huwag kalimutan ang pagkontrol sa baha!",
			copy: en
				? "Reports cover specific sites only. Coverage is incomplete."
				: "Sa mga iniulat na lugar lang ito. Hindi kumpleto ang mga ulat.",
			credit: floodCredit(recap.floods, en),
			model: en ? "Flood reports" : "Mga ulat ng baha",
		};
	}
	if (scene === "commute") {
		const counts = [trip.am, trip.pm]
			.map((hour, i) =>
				hour === undefined
					? ""
					: (i === 0 ? (en ? "Morning" : "Pasok") : en ? "Return" : "Uwi") +
						" · " +
						days(recap.commute[hour]),
			)
			.filter(Boolean);
		return {
			...base,
			subtitle: en ? "Rain on the commute" : "Ulan sa biyahe",
			value:
				counts.join(" / ") ||
				(en ? "How rainy was your commute?" : "Gaano kadalas umulan sa biyahe mo?"),
			copy: en
				? "Rainy trips count weekdays with at least 1 mm of rain in two hours, out of 251 weekdays."
				: "Sa 251 araw mula Lunes hanggang Biyernes, bilangin ang biyaheng may 1 mm o higit pang ulan sa dalawang oras.",
		};
	}
	if (scene === "birthday")
		return {
			...base,
			subtitle: en ? "Birthday weather twin" : "Kakambal sa panahon",
			value: en ? "Where’s your weather twin?" : "Nasaan ang kakambal mo sa panahon?",
			copy: en
				? "Did another city or town have similar heat and rain on your birthday?"
				: "May lungsod o bayan kayang katulad ng init at ulan sa birthday mo?",
		};
	if (scene === "province" && recap.province) {
		const { hottestDay, wettestDay, wettestTotal } = recap.province;
		const leaders = wettestTotal.places.map(placeLabel);
		const where = (peak: typeof hottestDay) =>
			peak.records.map((r) => placeLabel(r.place)).join(", ");
		return {
			...base,
			subtitle: en ? "Most rain across the period" : "Pinakamaraming ulan sa buong panahon",
			value: mm(wettestTotal.value),
			copy: en
				? `${leaders.join(", ")} led in total rain. ${where(hottestDay)} hit ${temperature(hottestDay.value)}. ${where(wettestDay)} had the wettest day at ${mm(wettestDay.value)}.`
				: `Nanguna ang ${leaders.join(", ")} sa ulan. Pinakamainit ang ${where(hottestDay)} sa ${temperature(hottestDay.value)}. Pinakamalakas ang ulan sa ${where(wettestDay)} sa ${mm(wettestDay.value)}.`,
			series: recap.rain,
		};
	}
	return {
		...base,
		credit:
			base.credit +
			(en ? " · Map adapted from " : " · Mapa mula kay ") +
			"James Faeldon · PSA / NAMRIA via OCHA · CC BY 3.0 IGO",
		subtitle: en ? "My 2026 in rain" : "Ang ulan sa amin ngayong 2026",
		value: name,
		copy:
			days(recap.rainyDays) +
			(en ? " with at least 1 mm of rain." : " na may 1 mm o higit pang ulan."),
		series: recap.rain,
	};
}
