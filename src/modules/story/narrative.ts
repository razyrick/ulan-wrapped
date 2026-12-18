import type { Language } from "../journey/Phone";
import type { Recap } from "../weather/types";
import { storyText } from "./format";

type RainFacts = Pick<Recap, "total" | "wettestMonth" | "wettestDay" | "rainySaturdays">;

export function rainStory(
	{ total, wettestMonth, wettestDay, rainySaturdays }: RainFacts,
	lang: Language,
) {
	const { en, mm, dates } = storyText(lang);
	const amount = mm(wettestMonth.value);
	const share = total ? Math.round((100 * wettestMonth.value) / total) : 0;
	const tied = wettestMonth.indices.length > 1;
	const month = !total
		? en
			? "0 mm of rain across the whole period."
			: "0 mm ang ulan sa buong panahon."
		: tied
			? en
				? `${amount} each. That’s about ${share}% of the total per month.`
				: `${amount} bawat buwan. Mga ${share}% ng kabuuang ulan ang bawat isa.`
			: en
				? `${amount} in one month. That’s about ${share}% of all the rain since January 1.`
				: `${amount} sa isang buwan lang. Mga ${share}% ’yan ng lahat ng ulan mula Enero 1.`;

	// One millimetre spread over a square metre is one litre.
	const litres = wettestDay.value.toLocaleString(en ? "en-PH" : "fil-PH", {
		maximumFractionDigits: 2,
	});
	const day =
		dates(wettestDay.indices) +
		(en
			? ` · That’s ${litres} L of water per square metre in a day.`
			: ` · Katumbas ’yan ng ${litres} L ng tubig kada metro kuwadrado sa isang araw.`);

	// The January 1–December 17 edition covers 50 Saturdays.
	const saturdays = 50;
	const dry = saturdays - rainySaturdays;
	const laundry = en
		? `Did you hang the laundry out? ${dry} ${dry === 1 ? "Saturday had" : "Saturdays had"} less than 1 mm of rain.`
		: `Nakapagsampay ka ba? Wala pang 1 mm ang ulan sa ${dry} Sabado.`;
	return { month, day, saturdays, laundry };
}
