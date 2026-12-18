import { shareCard } from "../share/card";
import { ShareDialog } from "../share/ShareDialog";
import styles from "./Twins.module.css";
import { placeLabel } from "../journey/Picker";
import type { Language } from "../journey/Phone";
import type { Recap } from "../weather/types";
import { dayOfYear, daysInMonth, storyText } from "./format";
import { BirthdayCake, Jeepney } from "./PersonalArt";

type Props = { recap: Recap; lang: Language };
export type Trip = { am?: number; pm?: number };
export type Birthday = { month: number; day: number };

export function Commute({
	recap,
	lang,
	trip,
	setTrip,
}: Props & { trip: Trip; setTrip: (state: Trip) => void }) {
	const { en, days } = storyText(lang);
	const out = en ? "Morning" : "Papasok";
	const home = en ? "Return" : "Pauwi";
	const hours = Object.keys(recap.commute).map(Number);
	function comparison() {
		if (trip.am === undefined || trip.pm === undefined) return null;
		const difference = recap.commute[trip.pm] - recap.commute[trip.am];
		if (!difference)
			return en
				? "A tie! Both trips had the same number of rainy days."
				: "Tabla! Pareho ang bilang ng araw na maulan.";
		const extra = Math.abs(difference);
		if (en)
			return `It rained on ${extra} more ${extra === 1 ? "day" : "days"} ${difference > 0 ? "going home" : "going out"}.`;
		return `Mas madalas umulan ${difference > 0 ? "pauwi" : "papasok"}. Lamang ng ${days(extra)}.`;
	}
	function timePicker(key: keyof Trip, label: string) {
		const morning = key === "am";
		return (
			<select
				autoComplete="off"
				aria-label={label}
				value={trip[key] ?? ""}
				onChange={(e) => {
					const value = e.target.value;
					setTrip({ ...trip, [key]: value ? Number(value) : undefined });
				}}
			>
				<option value="">{label}</option>
				{hours
					.filter((hour) => hour < 12 === morning)
					.map((hour) => (
						<option key={hour} value={hour}>
							{hour % 12 || 12}–{(hour + 2) % 12 || 12} {morning ? "AM" : "PM"}
						</option>
					))}
			</select>
		);
	}
	return (
		<>
			<div className="heading">
				{placeLabel(recap.place)} · {en ? "Weekdays" : "Lunes–Biyernes"}
			</div>
			<h2>
				{en ? "How often did it rain on your commute?" : "Gaano kadalas umulan sa biyahe mo?"}
			</h2>
			<div className="copy">
				{en
					? "Choose when you leave, when you head home, or both."
					: "Piliin ang oras ng pagpasok, pag-uwi, o pareho."}
			</div>
			<div className="form">
				{timePicker("am", out)}
				{timePicker("pm", home)}
			</div>
			<div className="detail" aria-live="polite">
				<div hidden={trip.am !== undefined || trip.pm !== undefined} data-commute-art>
					<Jeepney />
				</div>
				{trip.am !== undefined && (
					<div className="line">
						<span>{out}</span>
						<strong>{days(recap.commute[trip.am])}</strong>
					</div>
				)}
				{trip.pm !== undefined && (
					<div className="line">
						<span>{home}</span>
						<strong>{days(recap.commute[trip.pm])}</strong>
					</div>
				)}
				{comparison()}
				<div className="note">
					{en
						? "Out of 251 weekdays, we count those with at least 1 mm of rain during your trip."
						: "Sa 251 araw na ito, ilan ang may 1 mm o higit pang ulan sa oras ng biyahe?"}
				</div>
			</div>
		</>
	);
}

export function birthdayIndex({ month, day }: Birthday) {
	return month && day && day <= daysInMonth(month) ? dayOfYear(month, day) : -1;
}

export function BirthdayTwin({
	recap,
	lang,
	birthday,
	setBirthday,
}: Props & { birthday: Birthday; setBirthday: (state: Birthday) => void }) {
	const { en, months, date, mm, temperature } = storyText(lang);
	const { month, day } = birthday;
	const index = birthdayIndex(birthday);
	const matches = recap.twins[index];
	const monthLabel = en ? "Month" : "Buwan";
	const dayLabel = en ? "Day" : "Araw";
	const length = month === 2 ? 29 : month ? daysInMonth(month) : 31;
	function result() {
		if (!month || !day)
			return en
				? "Find a Philippine city or town with nearly the same heat and rain on your birthday. Pick a date or skip ahead."
				: "Saang lungsod o bayan sa Pilipinas halos pareho ang init at ulan? Pumili ng petsa o laktawan ito.";
		if (index < 0)
			return en
				? "There’s no February 29 in 2026. Pick another date or skip this step."
				: "Walang Pebrero 29 sa 2026. Pumili ng ibang petsa o laktawan ito.";
		if (index >= recap.rain.length)
			return en
				? "Estimates end on December 17, 2026. Pick an earlier date or skip this step."
				: "Hanggang Disyembre 17, 2026 lang ang datos. Pumili ng mas maagang petsa o laktawan ito.";
		const local = { place: recap.place, high: recap.highs[index], rain: recap.rain[index] };
		return (
			<>
				{matches.length > 0 && (
					<h3 className={styles.reveal}>
						{matches.length === 1
							? en
								? "Your weather twin is in…"
								: "Nasa lugar na ito ang kakambal mo sa panahon…"
							: en
								? `You have ${matches.length} weather twins!`
								: `May ${matches.length} kang kakambal sa panahon!`}
					</h3>
				)}
				{matches.map((twin) => {
					const card = shareCard(recap, lang, [local, twin]);
					return (
						<div className={styles.match} key={index + "-" + twin.place.psgc}>
							<div>
								<h4>{placeLabel(twin.place)}</h4>
								<div>{twin.place.context}</div>
								<b>
									{temperature(twin.high)} · {mm(twin.rain)}
								</b>
							</div>
							<ShareDialog cards={() => [card]} target={card.rows[1][0]} lang={lang} />
							{matches.length === 1 && <p>{card.subtitle}</p>}
						</div>
					);
				})}
				{!matches.length && (
					<p>
						{en
							? "No close match in the Philippines on this date."
							: "Walang malapit na tugma sa Pilipinas sa araw na ito."}
					</p>
				)}
				<div className={styles.local}>
					{date(index)}, 2026 · {placeLabel(recap.place)} · {temperature(local.high)} ·{" "}
					{mm(local.rain)}
				</div>
				{matches.length > 0 && (
					<p className={styles.invite}>
						{en
							? "Share your match and challenge a friend to find theirs."
							: "Ibahagi ang tugma mo at hamunin ang kaibigan mong hanapin ang sa kanya."}
					</p>
				)}
				<div className="note">
					{en
						? "Closest cities and towns within 2°C and 5 mm, on the same side of the 1 mm rain threshold."
						: "Pinakamalapit na lungsod at bayan sa loob ng 2°C at 5 mm. Parehong umabot sa 1 mm ang ulan o parehong kulang."}{" "}
					{recap.model === "ecmwf_ifs"
						? en
							? "Barangay · ECMWF IFS. Matches · Best Match."
							: "Barangay · ECMWF IFS. Mga tugma · Best Match."
						: "Open-Meteo Best Match."}
				</div>
			</>
		);
	}
	return (
		<>
			<div className="heading">
				{placeLabel(recap.place)} · {en ? "Optional" : "Opsyonal"}
			</div>
			<h2>
				{en ? "Birthday" : "Kakambal"}
				<br />
				{en ? "weather twin" : "sa panahon?"}
			</h2>
			<div className="copy">
				{en
					? "Your birthday stays on this device. Just the month and day."
					: "Kailan ang birthday mo? Dito lang sa device mo ang buwan at araw."}
			</div>
			<div className="form">
				<select
					aria-label={monthLabel}
					autoComplete="off"
					value={month}
					onChange={(e) => {
						const next = Number(e.target.value);
						setBirthday({
							month: next,
							day: next && day > daysInMonth(next) && !(next === 2 && day === 29) ? 0 : day,
						});
					}}
				>
					<option value={0}>{monthLabel}</option>
					{months.map((name, i) => (
						<option key={name} value={i + 1}>
							{name.slice(0, 3)}
						</option>
					))}
				</select>
				<select
					aria-label={dayLabel}
					autoComplete="off"
					value={day}
					onChange={(e) => setBirthday({ month, day: Number(e.target.value) })}
				>
					<option value={0}>{dayLabel}</option>
					{Array.from({ length }, (_, i) => (
						<option key={i} value={i + 1}>
							{i + 1}
						</option>
					))}
				</select>
			</div>
			<div key={index} className="detail birthday" aria-live="polite" tabIndex={0}>
				{(!month || !day) && <BirthdayCake />}
				{result()}
			</div>
		</>
	);
}
