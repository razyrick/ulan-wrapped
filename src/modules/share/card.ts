import type { Language } from "../journey/Phone";
import { placeLabel } from "../journey/Picker";
import { storyText } from "../story/format";
import { rainSignature } from "../story/rainSignature";
import type { Recap, Twin } from "../weather/types";

type Statistics = Pick<
	Recap,
	"place" | "model" | "rain" | "total" | "rainyDays" | "hottestDay" | "wettestDay" | "wetSpell"
>;

function comparison(a: Twin, b: Twin, lang: Language) {
	const { en, temperature, mm } = storyText(lang);
	// Remove subtraction noise before rounding provincial averages to hundredths.
	const difference = (x: number, y: number) => Number(Math.abs(x - y).toFixed(10));
	const heat = difference(a.high, b.high);
	const rain = difference(a.rain, b.rain);
	if (!heat && !rain)
		return en
			? "Same high. Same rainfall. An exact match."
			: "Parehong init at ulan. Eksaktong tugma!";
	const gap = (n: number, format: (n: number) => string) =>
		n < 0.005 ? "<" + format(0.01) : format(n);
	if (!heat)
		return en
			? `Same high of ${temperature(a.high)}. Rainfall just ${gap(rain, mm)} apart.`
			: `Parehong ${temperature(a.high)}. ${gap(rain, mm)} lang ang agwat sa ulan.`;
	if (!rain)
		return en
			? `Same rainfall of ${mm(a.rain)}. Highs just ${gap(heat, temperature)} apart.`
			: `Parehong ${mm(a.rain)} ang ulan. ${gap(heat, temperature)} lang ang agwat sa init.`;
	return en
		? `Just ${gap(heat, temperature)} and ${gap(rain, mm)} of rain apart.`
		: `${gap(heat, temperature)} at ${gap(rain, mm)} lang ang agwat sa init at ulan.`;
}

// The renderer gets only public text, readings and ray geometry, never the story's input state or match table.
export function shareCard(recap: Statistics, lang: Language, pair?: [Twin, Twin]) {
	const { en, dates, mm, temperature, days } = storyText(lang);
	const { place, hottestDay, wettestDay } = recap;
	const rows = pair
		? pair.map(({ place, high, rain }) => [
				[placeLabel(place), place.context].filter(Boolean).join(", "),
				temperature(high) + " · " + mm(rain),
			])
		: [
				[en ? "Total rainfall" : "Kabuuang ulan", mm(recap.total)],
				[en ? "Rainy days" : "Maulang araw", recap.rainyDays + " / " + recap.rain.length],
				[
					(en ? "Hottest" : "Pinakamainit") + " · " + dates(hottestDay.indices, 1, true),
					temperature(hottestDay.value),
				],
				[
					(en ? "Wettest" : "Pinakamaulan") + " · " + dates(wettestDay.indices, 1, true),
					mm(wettestDay.value),
				],
				[en ? "Rainy streak" : "Sunod-sunod na ulan", days(recap.wetSpell.value)],
			];
	return {
		title: pair ? (en ? "Weather twin" : "Kakambal sa panahon") : placeLabel(place),
		subtitle: pair ? comparison(pair[0], pair[1], lang) : place.context,
		...(pair ? { readings: pair.map(({ high, rain }) => ({ high, rain })) } : {}),
		rows,
		twin: Boolean(pair),
		signature: pair ? null : rainSignature(recap.rain),
		period: en ? "Jan 1 – Dec 17, 2026" : "Ene 1 – Dis 17, 2026",
		credit: en ? "Estimates by Open-Meteo · CC BY 4.0" : "Tantiya ng Open-Meteo · CC BY 4.0",
		model:
			recap.model === "ecmwf_ifs" ? (pair ? "ECMWF IFS / Best Match" : "ECMWF IFS") : "Best Match",
	};
}

export type ShareCard = ReturnType<typeof shareCard>;
