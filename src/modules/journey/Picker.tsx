import { useState, useRef } from "react";
import type { Place } from "../places/types";
import type { Language } from "./Phone";
import { cooldownText, usePlaces } from "./usePlaces";

export function placeLabel(place: Place) {
	return place.name === "City of Manila"
		? "Manila"
		: place.name.replace(/^City of (.*)$/, "$1 City");
}

export function choiceLabel(place: Place, lang: Language) {
	const name = placeLabel(place);
	if (place.available) return name;
	return lang === "en" ? name + " · Weather unavailable" : name + " · Walang datos ng panahon";
}

export function levelLabel(place: Place, lang: Language) {
	const en = lang === "en";
	return {
		Prov: en ? "Province" : "Probinsya",
		City: en ? "City" : "Lungsod",
		Mun: en ? "Municipality" : "Bayan",
		Bgy: "Barangay",
	}[place.level];
}

type Props = {
	lang: Language;
	onSelect: (place: Place) => void;
	choices?: Place[];
	selected?: Place;
	query: string | null;
	onEdit: (query: string | null) => void;
};

export function Picker({ lang, onSelect, choices, selected, query, onEdit }: Props) {
	const en = lang === "en";
	const input = useRef<HTMLInputElement>(null);
	const [open, setOpen] = useState(false);
	const term = query?.trim() ?? "";
	const { data, error, retry, retryIn } = usePlaces("q", open && term ? term : null);
	const list = term ? data : choices;
	const label = en ? "City, town or barangay" : "Lungsod, bayan o barangay";
	const visible = open && Boolean(term || choices?.length);
	return (
		<div
			className="picker"
			onBlur={(event) => {
				if (event.currentTarget.contains(event.relatedTarget)) return;
				setOpen(false);
				if (!term) onEdit(null);
			}}
			onKeyDown={(event) => {
				const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
				const index = buttons.indexOf(event.target as HTMLButtonElement);
				if (event.key === "Escape") {
					event.preventDefault();
					input.current?.focus();
					onEdit(null);
					setOpen(false);
				} else if (event.key === "Enter" && event.target === input.current) {
					event.preventDefault();
					if (query === null && selected) onSelect(selected);
					else if (visible && term) buttons[0]?.click();
					else setOpen(true);
				} else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
					event.preventDefault();
					setOpen(true);
					if (event.key === "ArrowUp" && index <= 0) input.current?.focus();
					else
						buttons[
							Math.min(index + (event.key === "ArrowDown" ? 1 : -1), buttons.length - 1)
						]?.focus();
				}
			}}
		>
			<label className="lookup">
				<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
					<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
					<path stroke="currentColor" strokeWidth="2" d="m15 15 6 6" />
				</svg>
				<input
					ref={input}
					type="search"
					autoComplete="off"
					maxLength={200}
					aria-label={label}
					placeholder={label}
					value={query ?? (selected ? placeLabel(selected) : "")}
					onFocus={() => setOpen(true)}
					onClick={() => setOpen(true)}
					onChange={(event) => {
						onEdit(event.target.value);
						setOpen(true);
					}}
				/>
			</label>
			{visible && (
				<div className="results" aria-live="polite" onMouseDown={(event) => event.preventDefault()}>
					{retryIn ? (
						<p>{cooldownText(lang, retryIn)}</p>
					) : error ? (
						<>
							<p>{en ? "Search is unavailable." : "Hindi gumagana ang paghahanap."}</p>
							<button onClick={retry}>{en ? "Try again" : "Subukan ulit"}</button>
						</>
					) : !list ? (
						<p>{en ? "Searching…" : "Naghahanap…"}</p>
					) : !list.length ? (
						<p>
							{en
								? "No matches. Try a province, city or town."
								: "Walang tugma. Subukan ang probinsya, lungsod o bayan."}
						</p>
					) : (
						list.map((place) => (
							<button key={place.psgc} onClick={() => onSelect(place)}>
								{choiceLabel(place, lang)}
								<small>
									{levelLabel(place, lang)}
									{place.context && " · " + place.context}
								</small>
							</button>
						))
					)}
					{term && list?.length === 30 && (
						<div className="more">
							{en
								? "Add a city or province to narrow results."
								: "Idagdag ang lungsod o probinsya."}
						</div>
					)}
				</div>
			)}
		</div>
	);
}
