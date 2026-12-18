"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ShareDialog } from "../share/ShareDialog";
import { slideCard, type Metric } from "../share/slideCard";
import { slideArt } from "../share/slideArt";
import { shareCard } from "../share/card";
import { Phone, type LanguageProps } from "../journey/Phone";
import { levelLabel, placeLabel } from "../journey/Picker";
import { cooldownText, usePublicData } from "../journey/usePublicData";
import { PlaceMap } from "../journey/PlaceMap";
import type { Place } from "../places/types";
import type { Recap } from "../weather/types";
import { Calendar, MonthlyRain } from "./Charts";
import { WettestDay, RainPair, WetSpell } from "./RainScenes";
import { DrySpell, HottestDay, Laundry } from "./SunScenes";
import { BirthdayTwin, Commute, birthdayIndex, type Trip } from "./Personal";
import { FloodReports, LocalRecords } from "./Records";
import { Signature } from "./Signature";
import { rainStory } from "./narrative";
import { Summary } from "./Summary";
import { storyText } from "./format";
import transitions from "./Transitions.module.css";

type Props = LanguageProps & { place: Place; onExit: () => void; onRestart: () => void };

export default function Story(props: Props) {
	const { place, lang, onLanguage, onExit, onRestart } = props;
	const { data, error, retry, retryIn } = usePublicData<Recap>("/api/recap/" + place.psgc);
	const en = lang === "en";
	if (data) return <Slides {...props} recap={data} />;
	const missing = error === "missing";
	const canRetry = error === "unavailable";
	return (
		<Phone
			lang={lang}
			onLanguage={onLanguage}
			onBack={onExit}
			action={
				missing
					? en
						? "Find another place"
						: "Maghanap ng ibang lugar"
					: canRetry
						? en
							? "Try again"
							: "Subukan ulit"
						: undefined
			}
			onNext={missing ? onRestart : canRetry ? retry : undefined}
		>
			<div className="heading">{levelLabel(place, lang)}</div>
			<h2 className="placeName">{placeLabel(place)}</h2>
			<div className="detail" role={error === "limited" ? "timer" : "status"}>
				{error === "limited"
					? cooldownText(lang, retryIn)
					: missing
						? en
							? "No weather estimates for this place."
							: "Walang tantiya ng panahon dito."
						: error
							? en
								? "We couldn’t load the weather story."
								: "Hindi makuha ang kuwento ng panahon."
							: en
								? "Loading your weather story…"
								: "Kinukuha ang kuwento ng panahon…"}
			</div>
		</Phone>
	);
}

function Slides({ recap, lang, place, onLanguage, onExit, onRestart }: Props & { recap: Recap }) {
	const [{ step, direction }, setSlide] = useState({ step: 0, direction: "forward" });
	const [artReady, setArtReady] = useState(false);
	function move(direction: "forward" | "back") {
		setArtReady(false);
		setSlide({ step: step + (direction === "forward" ? 1 : -1), direction });
	}
	const [preview, setPreview] = useState(false);
	const [trip, setTrip] = useState<Trip>({});
	const [showTwin, setShowTwin] = useState(false);
	const [selected, setSelected] = useState("");
	const [birthday, setBirthday] = useState({ month: 0, day: 0 });
	const body = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const main = body.current?.parentElement;
		if (main) main.scrollTop = 0;
		body.current?.closest<HTMLElement>(".phone")?.focus({ preventScroll: true });
	}, [step, preview]);
	const { en, days, dates, months, mm, temperature } = storyText(lang);
	const name = placeLabel(place);
	const {
		province,
		wettestDay,
		wettestMonth,
		wettestPair,
		hottestDay,
		wetSpell,
		drySpell,
		rainyDays,
		rainySaturdays,
	} = recap;
	const index = birthdayIndex(birthday);
	const matches = recap.twins[index] ?? [];
	const twin =
		matches.length === 1 ? matches[0] : matches.find(({ place }) => place.psgc === selected);
	const local = matches.length
		? { place, high: recap.highs[index], rain: recap.rain[index] }
		: undefined;
	const shared = { recap, lang };
	const heading = (label: string) => (
		<div className="heading">
			{name} · {label}
		</div>
	);
	function metric(title: string, value: string, copy: string, visual: ReactNode) {
		return {
			metric: { subtitle: title, value, copy },
			content: (
				<>
					{heading(title)}
					<h2 className={value.length > 7 ? "hero compact" : "hero"}>{value}</h2>
					<div className="copy">{copy}</div>
					{visual}
				</>
			),
		};
	}
	const wetMonth = wettestMonth.indices.map((i) => months[i]).join(", ");
	const story = rainStory(recap, lang);
	const total = mm(recap.total);
	const comparison =
		wettestPair.value > recap.january
			? en
				? `More than January’s entire ${mm(recap.january)}.`
				: `Mas marami pa sa ${mm(recap.january)} ng buong Enero.`
			: en
				? `January’s total was ${mm(recap.january)}.`
				: `Sa buong Enero, ${mm(recap.january)} ang ulan.`;
	const slides: {
		scene: string;
		metric?: Metric;
		action: string;
		content: ReactNode;
		texture?: number;
		reported?: boolean;
	}[] = [
		{
			scene: "intro",
			action: en ? "Start the story" : "Simulan ang kuwento",
			texture: 0.75,
			content: (
				<>
					<div className="heading">{levelLabel(place, lang)}</div>
					<h2 className={name.length > 8 ? "placeName" : "hero"}>{name}</h2>
					<div className="copy">{place.context}</div>
					{province && (
						<div className="fine">
							{en
								? `Equal averages across ${province.count} cities and towns.`
								: `Pantay ang timbang ng ${province.count} lungsod at bayan sa pagkuha ng average.`}
						</div>
					)}
					<div className="shape">
						<PlaceMap onReady={setArtReady} place={place} lang={lang} />
					</div>
				</>
			),
		},
		{
			scene: "calendar",
			action: en ? "The rainiest month?" : "Aling buwan ang nanguna?",
			...metric(
				en ? "How many rainy days?" : "Ilang araw ang maulan?",
				rainyDays + (en ? " of " : " sa ") + recap.rain.length,
				rainyDays > recap.rain.length / 2
					? en
						? "Rainy days outnumbered dry ones. Each yellow dot marks at least 1 mm."
						: "Mas marami ang araw na maulan. Bawat dilaw na tuldok, 1 mm o higit pa."
					: en
						? "Count the yellow dots. Each marks a day with at least 1 mm of rain."
						: "Bawat dilaw na tuldok, isang araw na may 1 mm o higit pang ulan.",
				<Calendar {...shared} />,
			),
		},
		{
			scene: "month",
			action: en ? "The wettest day" : "Pinakamaulang araw",
			...metric(
				en ? "Wettest full month" : "Pinakamaulang buong buwan",
				wetMonth,
				story.month,
				<MonthlyRain {...shared} />,
			),
		},
		{
			scene: "storm",
			action: en ? "What about two days?" : "Paano kung dalawang araw?",
			texture: 0.75,
			...metric(
				province
					? en
						? "Wettest day by provincial average"
						: "Pinakamaulang araw sa average ng probinsya"
					: en
						? "Wettest day"
						: "Pinakamaulang araw",
				mm(wettestDay.value),
				story.day,
				<WettestDay {...shared} />,
			),
		},
		{
			scene: "pair",
			action: en ? "Count the streak" : "Ilang araw na sunod-sunod?",
			texture: 0.75,
			...metric(
				en ? "When the rain wouldn’t stop" : "Nang ayaw tumigil ng ulan",
				mm(wettestPair.value),
				dates(wettestPair.indices, 2) +
					(en
						? " · Highest two-day total. "
						: " · Pinakamaraming ulan sa dalawang magkasunod na araw. ") +
					comparison,
				<RainPair {...shared} />,
			),
		},
		{
			scene: "wet",
			action: en ? "And the dry spell?" : "Kailan humina ang ulan?",
			texture: 0.75,
			...metric(
				en ? "Longest rainy streak" : "Pinakamatagal na sunod-sunod ang ulan",
				days(wetSpell.value),
				wetSpell.value
					? dates(wetSpell.indices, wetSpell.value) +
							(en
								? " · At least 1 mm fell every single day."
								: " · Araw-araw, may 1 mm o higit pang ulan.")
					: en
						? "No day reached 1 mm of rain."
						: "Walang araw na umabot sa 1 mm ang ulan.",
				<WetSpell {...shared} />,
			),
		},
		{
			scene: "dry",
			action: en ? "How hot did it get?" : "Gaano kainit?",
			texture: 0.75,
			...metric(
				en ? "Longest dry spell" : "Pinakamatagal na halos walang ulan",
				days(drySpell.value),
				drySpell.value
					? dates(drySpell.indices, drySpell.value) +
							(en
								? " · Less than 1 mm of rain each day."
								: " · Wala pang 1 mm ang ulan sa bawat araw.")
					: en
						? "Every day reached 1 mm of rain."
						: "Umabot sa 1 mm ang ulan araw-araw.",
				<DrySpell {...shared} />,
			),
		},
		{
			scene: "heat",
			action: province
				? en
					? "Local records"
					: "Mga lokal na rekord"
				: en
					? "Laundry day"
					: "Kumusta ang sampay?",
			texture: 0.75,
			...metric(
				province
					? en
						? "Hottest day by provincial average"
						: "Pinakamainit na araw sa average ng probinsya"
					: en
						? "Hottest day"
						: "Pinakamainit na araw",
				temperature(hottestDay.value),
				dates(hottestDay.indices) +
					(en ? " · Remember the heat?" : " · Naalala mo pa ba ang init?"),
				<HottestDay {...shared} />,
			),
		},
	];
	if (province)
		slides.push({
			scene: "province",
			action: en ? "Laundry day" : "Kumusta ang sampay?",
			content: (
				<>
					{heading(en ? "Cities and towns" : "Mga lungsod at bayan")}
					<LocalRecords province={province} lang={lang} />
				</>
			),
		});
	slides.push({
		scene: "laundry",
		action: en ? "My commute" : "Paano ang biyahe?",
		...metric(
			en ? "Rainy Saturdays" : "Mga maulang Sabado",
			rainySaturdays + (en ? " of " : " sa ") + story.saturdays,
			story.laundry,
			<Laundry {...shared} />,
		),
	});
	slides.push({
		scene: "commute",
		action: recap.floods.length
			? en
				? "Flood reports"
				: "Mga ulat ng baha"
			: en
				? "My birthday"
				: "Sa birthday mo?",
		content: <Commute {...shared} trip={trip} setTrip={setTrip} />,
	});
	if (recap.floods.length)
		slides.push({
			reported: true,
			scene: "flood",
			action: en ? "My birthday" : "Sa birthday mo?",
			content: (
				<FloodReports
					onReady={() => setArtReady(true)}
					reports={recap.floods}
					lang={lang}
					name={name}
				/>
			),
		});
	slides.push({
		scene: "birthday",
		action: en ? "See my rain signature" : "Tingnan ang hugis ng ulan",
		content: (
			<BirthdayTwin
				{...shared}
				birthday={birthday}
				setBirthday={(next) => {
					setBirthday(next);
					setSelected("");
					setShowTwin(false);
				}}
			/>
		),
	});
	slides.push({
		scene: "signature",
		action: en ? "See the recap" : "Tingnan ang recap",
		...metric(
			en ? "Your rain signature" : "Ang hugis ng ulan sa inyo",
			total,
			en
				? "One ray per day. Gold means at least 1 mm. Aqua means less. Longer rays mean more rain."
				: "Isang guhit bawat araw. Ginto kung 1 mm pataas, aqua kung mas kaunti. Mas mahaba, mas maraming ulan.",
			<Signature {...shared} />,
		),
	});
	slides.push({
		scene: "recap",
		action: preview
			? en
				? "Back to my recap"
				: "Balikan ang recap"
			: en
				? "Preview share card"
				: "Tingnan ang share card",
		texture: 0,
		content: (
			<Summary
				{...shared}
				preview={preview}
				local={local}
				matches={matches}
				twin={twin}
				showTwin={showTwin}
				setShowTwin={setShowTwin}
				setSelected={setSelected}
				onRestart={onRestart}
			/>
		),
	});
	const summary = step === slides.length - 1;
	const slide = slides[step];
	function cards() {
		if (local && (slide.scene === "birthday" || (summary && showTwin))) {
			const choices = summary && twin ? [twin] : matches;
			return choices.map((match) => shareCard(recap, lang, [local, match]));
		}
		if (summary) return [shareCard(recap, lang)];
		return [
			{ ...slideCard(recap, lang, slide.scene, trip, slide.metric), art: slideArt(body.current) },
		];
	}
	const period = en ? "Jan 1 – Dec 17, 2026" : "Ene 1 – Dis 17, 2026";
	return (
		<Phone
			lang={lang}
			onLanguage={onLanguage}
			total={slides.length}
			share={
				<ShareDialog
					pending={!artReady && (slide.scene === "intro" || slide.scene === "flood")}
					cards={cards}
					lang={lang}
				/>
			}
			step={step + 1}
			onBack={preview ? () => setPreview(false) : step === 0 ? onExit : () => move("back")}
			action={slide.action}
			onNext={
				!summary
					? () => move("forward")
					: !preview && showTwin && !twin
						? undefined
						: () => setPreview(!preview)
			}
			texture={slide.texture}
			credit={
				slide.reported ? (
					<>
						{period} · {name}
						<br />
						{en
							? "Reported sites only · See sources above"
							: "Mga lugar na iniulat lang · Nasa itaas ang mga sanggunian"}
					</>
				) : (
					<>
						{period} · {en ? "Estimates" : "Tantiya"}
						{!summary && " · " + name}
						<br />
						Open-Meteo · {recap.model === "ecmwf_ifs" ? "ECMWF IFS" : "Best Match"} · CC BY 4.0
					</>
				)
			}
		>
			<div
				key={step}
				ref={body}
				aria-live="polite"
				className={`slide ${transitions.slide}`}
				data-direction={direction}
				data-scene={slide.scene}
			>
				{slide.content}
			</div>
		</Phone>
	);
}
