import { useState } from "react";
import styles from "./Landing.module.css";
import type { Place } from "../places/types";
import { Phone, type LanguageProps } from "./Phone";
import { Picker, placeLabel } from "./Picker";
import { PlaceMap, Geography } from "./PlaceMap";
import { cooldownText, usePlaces } from "./usePlaces";

export type MapProps = LanguageProps & {
	area?: Place;
	barangay?: Place;
	onBack?: () => void;
	onPick: (place: Place) => void;
	onSearch: (place: Place) => void;
	onStory?: () => void;
};
export const source = "PSA / NAMRIA via OCHA · 2026 Q3";
export function MapCredit({ place }: { place?: Place }) {
	return (
		<>
			{place?.context && (
				<>
					{place.context}
					<br />
				</>
			)}
			{source}
		</>
	);
}
export function mapPrompt(area: Place | undefined, en: boolean) {
	if (!area) return en ? "Pick a province or city" : "Pumili ng probinsya o lungsod";
	if (area.level === "Prov") return en ? "Pick a city or town" : "Pumili ng lungsod o bayan";
	return en ? "Pick a barangay" : "Pumili ng barangay";
}
export function recapAction(place: Place, en: boolean) {
	return (en ? "View recap · " : "Recap · ") + placeLabel(place);
}
export function Explore({
	area,
	barangay,
	onBack,
	onPick,
	onSearch,
	onStory,
	...language
}: MapProps) {
	const { lang } = language;
	const en = lang === "en";
	const { data, error, retry, retryIn } = usePlaces("map", area?.psgc ?? "PH");
	const [query, setQuery] = useState<string | null>(null);
	const step = !area ? 1 : area.level === "Prov" ? 2 : 3;
	const target = barangay ?? area;
	const editing = query !== null;
	const selected = editing
		? undefined
		: data?.items.find((item) => item.path && item.psgc === barangay?.psgc);
	const title = area ? placeLabel(area) : en ? "Philippines" : "Pilipinas";
	const prompt = mapPrompt(area, en);
	return (
		<Phone
			{...language}
			step={step}
			total={3}
			onBack={onBack}
			action={target ? recapAction(target, en) : undefined}
			onNext={editing ? undefined : onStory}
			credit={<MapCredit place={editing ? undefined : target} />}
		>
			<div className="map-body">
				<Picker
					key={target?.psgc}
					selected={target}
					query={query}
					onEdit={setQuery}
					lang={lang}
					onSelect={onSearch}
					choices={data?.items}
				/>
				{retryIn ? (
					<p role="status" className="detail">
						{cooldownText(lang, retryIn)}
					</p>
				) : error ? (
					<div role="alert" className="detail">
						{en
							? "Couldn’t load the map. Search by name or try again."
							: "Hindi makuha ang mapa. Hanapin ang lugar o subukan ulit."}
						<br />
						<button onClick={retry}>{en ? "Retry map" : "Subukan ulit"}</button>
					</div>
				) : !data ? (
					<p role="status">{en ? "Loading map…" : "Kinukuha ang mapa…"}</p>
				) : (
					<>
						<div className="small">{prompt}</div>
						<h2 className={title.length > 15 ? "placeName" : undefined}>{title}</h2>
						{data.items.some((item) => item.path) ? (
							<div className="map-frame">
								<div className={area ? "maparea " + styles.zoom : "maparea"}>
									<Geography
										map={data}
										label={selected ? placeLabel(selected) : title}
										selected={selected}
										onPick={(item) => {
											setQuery(null);
											onPick(item);
										}}
									/>
									{selected && (
										<button
											className="pin"
											onClick={onStory}
											style={{
												left: "clamp(29%, " + (selected.center[0] / 332) * 100 + "%, 71%)",
												top: "max(48px, calc(" + (selected.center[1] / 328) * 100 + "% - 12px))",
											}}
										>
											{placeLabel(selected)} ↗
										</button>
									)}
								</div>
							</div>
						) : (
							<p role="status">
								{en
									? "No boundaries here. Search by name."
									: "Walang hangganan dito. Hanapin ang pangalan ng lugar."}
							</p>
						)}
					</>
				)}
			</div>
		</Phone>
	);
}

export function MissingWeather({
	place,
	onBack,
	onStory,
	...language
}: LanguageProps & {
	place: Place;
	onBack: () => void;
	onStory: (place: Place) => void;
}) {
	const { lang } = language;
	const en = lang === "en";
	const { data: parent, error, retry, retryIn } = usePlaces("code", place.parent);
	const target = parent?.available ? parent : undefined;
	return (
		<Phone
			{...language}
			texture={0.08}
			onBack={onBack}
			action={target ? recapAction(target, en) : undefined}
			onNext={target ? () => onStory(target) : undefined}
			credit={source}
		>
			<div className="heading">{place.context}</div>
			<h2 className="placeName">{placeLabel(place)}</h2>
			<div className="locpreview">
				<PlaceMap place={place} lang={lang} />
			</div>
			<div role="status" className="detail">
				{en
					? "Weather estimates are unavailable for this barangay."
					: "Walang tantiya ng panahon para sa barangay na ito."}
				{target && (
					<p>
						{en
							? "You can view the city or town instead."
							: "Puwede mong tingnan ang lungsod o bayan."}
					</p>
				)}
				{retryIn ? (
					<p>{cooldownText(lang, retryIn)}</p>
				) : (
					error && (
						<button onClick={retry}>
							{en ? "Retry city or town" : "Subukan ulit ang lungsod o bayan"}
						</button>
					)
				)}
			</div>
		</Phone>
	);
}
