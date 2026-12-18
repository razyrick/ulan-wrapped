import Image from "next/image";
import riverside from "./riverside.png";
import type { Language } from "../journey/Phone";
import { placeLabel } from "../journey/Picker";
import type { Flood, LocalPeak, Recap } from "../weather/types";
import styles from "./FloodReports.module.css";
import { storyText } from "./format";

export function LocalRecords({
	province,
	lang,
}: {
	province: NonNullable<Recap["province"]>;
	lang: Language;
}) {
	const { en, dates, mm, temperature } = storyText(lang);
	function peak(label: string, record: LocalPeak, value: string) {
		return (
			<div className="detail local-record">
				<div>{label}</div>
				<strong>{value}</strong>
				{record.records.map(({ place, indices }) => (
					<div key={place.psgc}>
						{placeLabel(place)} · {dates(indices, 1, true)}
					</div>
				))}
			</div>
		);
	}
	return (
		<>
			<h2>{en ? "Local records" : "Mga rekord sa lugar"}</h2>
			{peak(
				en ? "Highest daily temperature" : "Pinakamataas na temperatura",
				province.hottestDay,
				temperature(province.hottestDay.value),
			)}
			{peak(
				en ? "Most rain in a day" : "Pinakamalakas na ulan sa isang araw",
				province.wettestDay,
				mm(province.wettestDay.value),
			)}
			<div className="detail local-record">
				<div>
					{en ? "Most rain from Jan 1 to Dec 17" : "Pinakamaraming ulan mula Ene 1 hanggang Dis 17"}
				</div>
				<strong>{mm(province.wettestTotal.value)}</strong>
				<div>{province.wettestTotal.places.map(placeLabel).join(", ")}</div>
			</div>
		</>
	);
}

export function FloodReports({
	reports,
	lang,
	name,
	onReady,
}: {
	onReady: () => void;
	reports: Flood[];
	lang: Language;
	name: string;
}) {
	const { en, days } = storyText(lang);
	const dates = new Set(reports.map(({ date }) => date));
	const format = new Intl.DateTimeFormat(en ? "en-PH" : "fil-PH", {
		month: "long",
		day: "numeric",
		year: "numeric",
		timeZone: "Asia/Manila",
	});
	return (
		<>
			<header className={`flood-summary ${styles.summary}`}>
				<div className="heading">{name}</div>
				<h2>{en ? "Flood reports" : "Mga ulat ng baha"}</h2>
				<div className={styles.river} aria-hidden="true">
					<Image
						loading="eager"
						onLoad={onReady}
						onError={onReady}
						src={riverside}
						alt=""
						sizes="(max-width: 560px) 90vw, 440px"
					/>
					<svg viewBox="0 0 400 200" fill="none" strokeLinecap="round">
						{Array.from({ length: 24 }, (_, i) => (
							<path
								key={i}
								d={`M${26 + i * 15} ${20 + ((i * 17) % 80)}l-4 9`}
								stroke={i % 3 ? "#adf9ff" : "#fffbea"}
								strokeWidth={i % 3 ? 1.3 : 2}
								style={{ animationDelay: `${i * 71}ms` }}
							/>
						))}
					</svg>
				</div>
				<div className={styles.count}>
					<div>
						<strong>{days(dates.size)}</strong>{" "}
						{en ? "with reported flooding" : "na may naiulat na baha"}
					</div>
					<div>
						<strong>{reports.length}</strong>{" "}
						{en
							? reports.length === 1
								? "location record"
								: "location records"
							: "tala ng lokasyon"}
					</div>
				</div>
				<p className={styles.callout}>
					{en
						? "Let's not forget flood control!"
						: "Huwag nating kalimutan ang pagkontrol sa baha!"}
				</p>
				<p className={styles.limit}>
					{en
						? "Only listed sites are covered. Reports are incomplete. Rain alone can’t confirm flooding."
						: "Hindi kumpleto ang mga ulat. Sa nakalistang lugar lang ito. Hindi patunay ng baha ang ulan."}
				</p>
			</header>
			<section
				className={`flood-list ${styles.list}`}
				aria-label={en ? "Reported sites and sources" : "Mga lugar at sanggunian ng mga ulat"}
				tabIndex={0}
			>
				{reports.length > 1 && (
					<div className={styles.cue}>
						{en ? "Locations and sources ↓" : "Mga lugar at sanggunian ↓"}
					</div>
				)}
				{reports.map(({ date, location, observations }, i) => (
					<article key={i}>
						<time dateTime={date}>{format.format(new Date(date))}</time>
						<h3>{location}</h3>
						{observations.map(({ source, url, page }, j) => (
							<a
								key={j}
								href={page ? url.split("#")[0] + "#page=" + page : url}
								target="_blank"
								rel="noreferrer"
							>
								{source === "mmda"
									? en
										? "MMDA via news report"
										: "MMDA ayon sa balita"
									: source.toUpperCase()}
								{page ? " · p. " + page : ""} ↗
							</a>
						))}
					</article>
				))}
			</section>
		</>
	);
}
