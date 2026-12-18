import type { Language } from "../journey/Phone";

const months = {
	en: "January February March April May June July August September October November December".split(
		" ",
	),
	fil: "Enero Pebrero Marso Abril Mayo Hunyo Hulyo Agosto Setyembre Oktubre Nobyembre Disyembre".split(
		" ",
	),
};

export const dayOfYear = (month: number, day: number) =>
	(Date.UTC(2026, month - 1, day) - Date.UTC(2026, 0, 1)) / 86400000;

export const daysInMonth = (month: number) => new Date(Date.UTC(2026, month, 0)).getUTCDate();

export function storyText(lang: Language) {
	const en = lang === "en";
	const number = new Intl.NumberFormat(en ? "en-PH" : "fil-PH", { maximumFractionDigits: 2 });
	function date(index: number, short = false) {
		const day = new Date(Date.UTC(2026, 0, index + 1));
		const month = months[lang][day.getUTCMonth()];
		return (short ? month.slice(0, 3) : month) + " " + day.getUTCDate();
	}
	function dates(indices: number[], length = 1, short = false) {
		return indices
			.map((i) => {
				if (length === 1) return date(i, short);
				const end = i + length - 1;
				const last = new Date(Date.UTC(2026, 0, end + 1)).getUTCDate();
				return date(i, short) + "–" + (last >= length ? last : date(end, short));
			})
			.join(", ");
	}
	return {
		en,
		dates,
		date,
		months: months[lang],
		days: (n: number) => n + (en ? (n === 1 ? " day" : " days") : " araw"),
		mm: (n: number) => {
			const value = number.format(n);
			return n < 1 && value === "1" ? "<1 mm" : value + " mm";
		},
		temperature: (n: number) => number.format(n) + "°C",
	};
}
