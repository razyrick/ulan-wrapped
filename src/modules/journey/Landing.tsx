import { useState } from "react";
import { mapPrompt, recapAction, MapCredit, type MapProps } from "./Explore";
import { Scene } from "./Artwork";
import { Phone, type Language } from "./Phone";
import { Picker, choiceLabel, placeLabel } from "./Picker";
import { Geography } from "./PlaceMap";
import { cooldownText, usePlaces } from "./usePlaces";
import styles from "./Landing.module.css";

export function WelcomeTitle({ lang }: { lang: Language }) {
	const en = lang === "en";
	return (
		<>
			<div className="edition">{en ? "PHILIPPINES" : "PILIPINAS"} / 2026 PREVIEW</div>
			<h2>
				{en ? "Your year in" : "Isang taon ng"}
				<br />
				<em>{en ? "rain & sun." : "ulan at araw."}</em>
			</h2>
		</>
	);
}

export function Landing({
	area,
	barangay,
	onPick,
	onSearch,
	onStory,
	onExplore,
	onBack,
	...language
}: MapProps & { onExplore: () => void }) {
	const { lang } = language;
	const en = lang === "en";
	const { data, error, retry, retryIn } = usePlaces("map", area?.psgc ?? "PH");
	const [query, setQuery] = useState<string | null>(null);
	const target = barangay ?? area;
	const editing = query !== null;
	const selected = editing
		? undefined
		: data?.items.find((item) => item.path && item.psgc === barangay?.psgc);
	const prompt = mapPrompt(area, en);
	const mapPlace = selected ?? area;
	const pick: MapProps["onPick"] = (place) => {
		setQuery(null);
		onPick(place);
	};
	return (
		<Phone
			{...language}
			landing
			onBack={onBack}
			action={target ? recapAction(target, en) : en ? "Explore the map" : "Tingnan ang mapa"}
			onNext={editing && target ? undefined : (onStory ?? onExplore)}
			credit={<MapCredit place={editing ? undefined : target} />}
		>
			<div className={`welcome ${styles.home}`}>
				<WelcomeTitle lang={lang} />
				<Picker
					key={target?.psgc}
					lang={lang}
					onSelect={onSearch}
					selected={target}
					query={query}
					onEdit={setQuery}
				/>
				<div className={styles.map}>
					{retryIn ? (
						<p role="status" className="detail">
							{cooldownText(lang, retryIn)}
						</p>
					) : error || (data && !data.items.some((item) => item.path)) ? (
						<div role="alert" className="detail">
							{en
								? "Map unavailable. Search by name or try again."
								: "Hindi makuha ang mapa. Hanapin ang lugar o subukan ulit."}
							<br />
							<button onClick={retry}>{en ? "Retry map" : "Subukan ulit"}</button>
						</div>
					) : !data ? (
						<p role="status">{en ? "Loading map…" : "Kinukuha ang mapa…"}</p>
					) : (
						<>
							<div className="map-frame">
								<div className={area ? "maparea " + styles.zoom : "maparea"}>
									<Geography
										map={data}
										label={mapPlace ? placeLabel(mapPlace) : en ? "Philippines" : "Pilipinas"}
										selected={selected}
										onPick={pick}
									/>
								</div>
							</div>
							<select
								aria-label={prompt}
								value={selected?.psgc ?? ""}
								onChange={(event) => {
									const place = data.items.find((item) => item.psgc === event.target.value);
									if (!place) return;
									if (!place.path || !place.available) onSearch(place);
									else pick(place);
								}}
							>
								<option value="" disabled>
									{prompt}
								</option>
								{data.items.map((item) => (
									<option key={item.psgc} value={item.psgc}>
										{choiceLabel(item, lang)}
									</option>
								))}
							</select>
						</>
					)}
				</div>
				<Scene />
			</div>
		</Phone>
	);
}
