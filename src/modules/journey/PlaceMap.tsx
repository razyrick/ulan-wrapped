import { useRef, useEffect, type PointerEvent } from "react";
import type { MapData, Place } from "../places/types";
import type { Language } from "./Phone";
import { cooldownText, usePlaces } from "./usePlaces";

import { placeLabel } from "./Picker";
import styles from "./Landing.module.css";

type Item = MapData["items"][number];

export function Geography({
	map,
	label,
	selected,
	onPick,
}: {
	map: MapData;
	label: string;
	selected: Item | undefined;
	onPick?: (item: Item) => void;
}) {
	const tooltip = useRef<HTMLSpanElement>(null);
	function hover(event: PointerEvent<SVGPathElement>, item: Item) {
		const tip = tooltip.current;
		if (!tip || event.pointerType === "touch") return;
		const frame = tip.parentElement!.getBoundingClientRect();
		const name = placeLabel(item);
		if (tip.textContent !== name) tip.textContent = name;
		tip.hidden = false;
		const x = event.clientX - frame.left,
			y = event.clientY - frame.top;
		tip.style.left =
			Math.max(0, Math.min(x - tip.offsetWidth / 2, frame.width - tip.offsetWidth)) + "px";
		tip.style.top = (y > tip.offsetHeight + 14 ? y - tip.offsetHeight - 14 : y + 14) + "px";
	}
	function hide() {
		if (tooltip.current) tooltip.current.hidden = true;
	}
	return (
		<>
			<svg className="geo" viewBox="0 0 332 328" role="img" aria-label={label}>
				<g stroke="#191471" strokeWidth={map.parent ? 1.35 : 0.58} strokeLinejoin="round">
					{map.items.map(
						(item) =>
							item.path && (
								<path
									key={item.psgc}
									d={item.path}
									fill={item.psgc === selected?.psgc ? "#ffed63" : "#9289ff"}
									aria-label={item.name}
									onPointerMove={onPick ? (event) => hover(event, item) : undefined}
									onPointerLeave={onPick ? hide : undefined}
									onClick={
										onPick
											? () => {
													hide();
													onPick(item);
												}
											: undefined
									}
								>
									{!onPick && <title>{item.name}</title>}
								</path>
							),
					)}
				</g>
				{selected && (
					<circle
						cx={selected.center[0]}
						cy={selected.center[1]}
						r="5"
						fill="#17135b"
						stroke="#fffced"
						strokeWidth="2.6"
					/>
				)}
			</svg>
			{onPick && <span role="tooltip" hidden ref={tooltip} className={styles.tooltip} />}
		</>
	);
}

export function PlaceMap({
	place,
	lang,
	onReady,
}: {
	place: Place;
	lang: Language;
	onReady?: (ready: boolean) => void;
}) {
	const { data, error, retry, retryIn } = usePlaces("map", place.parent ?? "PH");
	useEffect(() => {
		onReady?.(Boolean(data || error));
	}, [data, error, onReady]);
	const selected = data?.items.find((item) => item.psgc === place.psgc);
	if (data && selected?.path)
		return <Geography map={data} label={selected.name} selected={selected} />;
	return (
		<div className="fine" role="status">
			{retryIn ? (
				<p>{cooldownText(lang, retryIn)}</p>
			) : error ? (
				<button onClick={retry}>{lang === "en" ? "Retry map" : "Subukan muli ang mapa"}</button>
			) : data ? (
				lang === "en" ? (
					"No boundary available."
				) : (
					"Walang hangganan sa mapa."
				)
			) : lang === "en" ? (
				"Loading map…"
			) : (
				"Kinukuha ang mapa…"
			)}
		</div>
	);
}
