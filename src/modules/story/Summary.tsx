import { contours } from "../share/contours";
import styles from "./Twins.module.css";
import type { Language } from "../journey/Phone";
import { placeLabel } from "../journey/Picker";
import type { Recap, Twin } from "../weather/types";
import { shareCard } from "../share/card";
import { Preview } from "../share/Preview";

type Props = {
	recap: Recap;
	preview: boolean;
	lang: Language;
	matches: Twin[];
	twin: Twin | undefined;
	showTwin: boolean;
	setShowTwin: (show: boolean) => void;
	setSelected: (psgc: string) => void;
	local: Twin | undefined;
	onRestart: () => void;
};

export function Summary({
	recap,
	lang,
	matches,
	local,
	twin,
	showTwin,
	setShowTwin,
	setSelected,
	preview,
	onRestart,
}: Props) {
	const en = lang === "en";
	const card = showTwin
		? local && twin && shareCard(recap, lang, [local, twin])
		: shareCard(recap, lang);
	return (
		<div className="finish" data-twins={showTwin || undefined}>
			<h2>
				{preview
					? en
						? "Your share card"
						: "Share card mo"
					: showTwin
						? en
							? "Two places. One sky."
							: "Dalawang lugar. Iisang langit."
						: en
							? "Your 2026"
							: "Ang 2026 mo"}
			</h2>
			{matches.length > 0 && (
				<div className="choices">
					<button aria-pressed={!showTwin} onClick={() => setShowTwin(false)}>
						{en ? "My recap" : "Recap ko"}
					</button>
					<button aria-pressed={showTwin} onClick={() => setShowTwin(true)}>
						{en ? "Weather twin" : "Kakambal"}
					</button>
				</div>
			)}
			{showTwin && matches.length > 1 && (
				<div className="form">
					<select
						aria-label={en ? "Choose a tied weather twin" : "Pumili ng kakambal sa mga tabla"}
						autoComplete="off"
						value={twin?.place.psgc ?? ""}
						onChange={(event) => setSelected(event.target.value)}
					>
						<option value="">{en ? "Choose a place" : "Pumili ng lugar"}</option>
						{matches.map(({ place }) => (
							<option key={place.psgc} value={place.psgc}>
								{placeLabel(place)} · {place.context}
							</option>
						))}
					</select>
				</div>
			)}
			<div className="outcome" aria-live="polite">
				{!card ? (
					<div className="note">
						{en
							? "Several places tied. Choose one for your weather twin card."
							: "May mga lugar na tabla. Pumili ng isa para sa card ng kakambal mo."}
					</div>
				) : preview ? (
					<Preview key={lang + (showTwin ? twin?.place.psgc : "recap")} card={card} lang={lang} />
				) : (
					<>
						{card.readings && twin ? (
							<div className={styles.poster}>
								<svg viewBox="0 0 360 174" aria-hidden="true">
									{contours(card.readings).map(({ path, color }, i) => (
										<path
											key={i}
											d={path}
											fill="none"
											stroke={color}
											strokeWidth="1.25"
											style={{ animationDelay: (i % 24) * 30 + "ms" }}
										/>
									))}
								</svg>
								<div>{en ? "Your weather twin is in" : "Ang kakambal mo sa panahon ay nasa"}</div>
								<h3>
									{placeLabel(twin.place)}
									{twin.place.context && ", " + twin.place.context}
								</h3>
							</div>
						) : (
							<div className="resultTitle">{card.title}</div>
						)}
						<div className="fine">{card.subtitle}</div>
						<div className="summary">
							{card.rows.map(([label, value], i) => (
								<div className="line" key={i}>
									<span>{label}</span>
									<b style={{ whiteSpace: "nowrap" }}>{value}</b>
								</div>
							))}
						</div>
						{card.twin && (
							<div className="note">
								{en
									? "Your birthday stays off the card."
									: "Hindi kasama ang petsa ng kapanganakan mo."}
							</div>
						)}
					</>
				)}
			</div>
			<button className="restart" hidden={preview} onClick={onRestart}>
				{en ? "Find another place" : "Maghanap ng ibang lugar"}
			</button>
		</div>
	);
}
