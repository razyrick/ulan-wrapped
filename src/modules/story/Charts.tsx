import type { Language } from "../journey/Phone";
import type { Recap } from "../weather/types";
import { dayOfYear, daysInMonth, storyText } from "./format";

type Props = { recap: Recap; lang: Language };
export function Calendar({ recap, lang }: Props) {
	const { en, months, mm } = storyText(lang);
	const label = en ? "rainy days" : "maulang araw";
	return (
		<div className="chart">
			{months.map((month, m) => {
				const start = dayOfYear(m + 1, 1);
				const length = daysInMonth(m + 1);
				const wet: number[] = [];
				const dots = Array.from({ length: 31 }, (_, d) => {
					const i = start + d;
					const rain = recap.rain[i];
					if (d >= length || rain === undefined) return <i key={d} className="empty" />;
					if (rain >= 1) wet.push(d + 1);
					return (
						<i
							key={d}
							title={month + " " + (d + 1) + " · " + mm(rain)}
							className={rain >= 1 ? "wet" : ""}
						/>
					);
				});
				return (
					<div
						className="month"
						key={m}
						role="img"
						aria-label={month + " · " + wet.length + " " + label + " · " + wet.join(", ")}
					>
						<span>{month.slice(0, 3)}</span>
						<div>{dots}</div>
					</div>
				);
			})}
			<div className="note">
				{en ? "Yellow · At least 1 mm of rain" : "Dilaw · 1 mm o higit pang ulan"}
			</div>
		</div>
	);
}

export function MonthlyRain({ recap, lang }: Props) {
	const { en, months, mm } = storyText(lang);
	const scale = Math.max(1, ...recap.monthly);
	return (
		<div className="chart">
			<div className="bars">
				{recap.monthly.map((value, i) => {
					const label = months[i] + " · " + mm(value);
					return (
						<div key={i} role="img" aria-label={label} title={label}>
							<b
								className={recap.wettestMonth.indices.includes(i) ? "peak" : ""}
								style={{ height: (value / scale) * 126, opacity: i === 11 ? 0.6 : 1 }}
							/>
							{months[i][0]}
							{i === 11 ? "*" : ""}
						</div>
					);
				})}
			</div>
			<div className="note">
				{en
					? "Rain in mm · Ranked Jan–Nov · *Dec 1–17 only"
					: "Ulan sa mm · Enero–Nobyembre ang ranggo · *Dis 1–17 lang"}
			</div>
		</div>
	);
}
