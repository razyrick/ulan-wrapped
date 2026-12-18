import type { SlideCard } from "./slideCard";
import { useId, useRef, useState } from "react";
import type { Language } from "../journey/Phone";
import type { ShareCard } from "./card";
import { Preview } from "./Preview";
import styles from "./ShareDialog.module.css";

type Card = ShareCard | SlideCard;

export function ShareDialog({
	cards,
	lang,
	target,
	pending,
}: {
	pending?: boolean;
	cards: () => Card[];
	lang: Language;
	target?: string;
}) {
	const en = lang === "en";
	const share = en ? "Share" : "Ibahagi";
	const title = useId();
	const trigger = useRef<HTMLButtonElement>(null);
	const dialog = useRef<HTMLDialogElement>(null);
	const [options, setOptions] = useState<Card[]>([]);
	const [selected, setSelected] = useState("");
	const card = options.length === 1 ? options[0] : selected ? options[Number(selected)] : undefined;
	const twin = options.length > 1 || (card && "twin" in card && card.twin);

	return (
		<>
			<button
				type="button"
				ref={trigger}
				disabled={pending}
				aria-busy={pending}
				className={target ? styles.trigger : styles.headerShare}
				aria-haspopup="dialog"
				aria-label={
					target ? `${share} · ${target}` : en ? "Share this slide" : "Ibahagi ang slide na ito"
				}
				onClick={() => {
					dialog.current?.showModal();
					setOptions(cards());
				}}
			>
				<svg
					width="18"
					height="18"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					aria-hidden="true"
				>
					<circle cx="5" cy="12" r="3" />
					<circle cx="19" cy="5" r="3" />
					<circle cx="19" cy="19" r="3" />
					<path d="M8 10.5 16 6.5M8 13.5 16 17.5" />
				</svg>
				<span>{share}</span>
			</button>
			<dialog
				ref={dialog}
				aria-labelledby={title}
				className={styles.dialog}
				onKeyDown={(event) => event.stopPropagation()}
				onClose={() => {
					setOptions([]);
					setSelected("");
					trigger.current?.focus();
				}}
			>
				<header>
					<h3 id={title}>
						{twin
							? en
								? "Share my weather twin"
								: "Ibahagi ang kakambal ko sa panahon"
							: en
								? "Share this slide"
								: "Ibahagi ang slide na ito"}
					</h3>
					<button
						type="button"
						className={styles.close}
						aria-label={en ? "Close" : "Isara"}
						onClick={() => dialog.current?.close()}
					>
						<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
							<path
								d="M4 4l12 12M16 4 4 16"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
							/>
						</svg>
					</button>
				</header>
				{twin && (
					<p>
						{en
							? "Invite friends to find their own weather twin. Your birthday stays off the card."
							: "Yayain ang mga kaibigan mong hanapin ang kakambal nila sa panahon. Wala sa card ang birthday mo."}
					</p>
				)}
				{options.length > 1 && (
					<select
						aria-label={en ? "Choose a weather twin" : "Pumili ng kakambal"}
						value={selected}
						onChange={(e) => setSelected(e.target.value)}
					>
						<option value="">{en ? "Choose a place" : "Pumili ng lugar"}</option>
						{options.map((item, i) => (
							<option key={i} value={i}>
								{"rows" in item && item.rows[1][0]}
							</option>
						))}
					</select>
				)}
				{card && <Preview key={selected} card={card} lang={lang} />}
			</dialog>
		</>
	);
}
