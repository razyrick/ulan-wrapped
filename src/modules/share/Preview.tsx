import type { SlideCard } from "./slideCard";
import { renderSlide } from "./slideImage";
import { useEffect, useRef, useState } from "react";
import type { Language } from "../journey/Phone";
import type { ShareCard } from "./card";
import { renderImage, shareDomain } from "./image";

type ImageResult = { file: File; url: string; canShare: boolean };

function supportsSharing(file: File) {
	try {
		return (
			typeof navigator.share === "function" && Boolean(navigator.canShare?.({ files: [file] }))
		);
	} catch {
		// Some embedded browsers block the capability probe. Download still works.
		return false;
	}
}

export function Preview({ card, lang }: { card: ShareCard | SlideCard; lang: Language }) {
	const en = lang === "en";
	const container = useRef<HTMLDivElement>(null);
	const [attempt, setAttempt] = useState(0);
	const [result, setResult] = useState<ImageResult | "failed">();
	const [sharing, setSharing] = useState(false);
	const [message, setMessage] = useState("");
	useEffect(() => {
		let active = true;
		let url: string | undefined;
		async function generate() {
			try {
				const styles = getComputedStyle(container.current!);
				const file = await ("scene" in card
					? renderSlide(card, styles)
					: renderImage(card, styles));
				if (!active) return;
				url = URL.createObjectURL(file);
				setResult({ file, url, canShare: supportsSharing(file) });
			} catch {
				if (active) setResult("failed");
			}
		}
		generate();
		return () => {
			active = false;
			if (url) URL.revokeObjectURL(url);
		};
	}, [attempt, card]);

	async function share(file: File) {
		setSharing(true);
		setMessage("");
		try {
			await navigator.share({ files: [file] });
		} catch (error) {
			setMessage(
				error instanceof DOMException && error.name === "AbortError"
					? en
						? "Sharing canceled."
						: "Kinansela ang pagbabahagi."
					: en
						? "Couldn’t share. Download the image instead."
						: "Hindi maibahagi. I-download ang larawan.",
			);
		} finally {
			setSharing(false);
		}
	}

	return (
		<div ref={container}>
			{!result ? (
				<p role="status">{en ? "Preparing your image…" : "Inihahanda ang larawan…"}</p>
			) : result === "failed" ? (
				<>
					<p role="alert">{en ? "Couldn’t create the image." : "Hindi magawa ang larawan."}</p>
					<button
						className="restart"
						onClick={() => {
							setResult(undefined);
							setAttempt(attempt + 1);
						}}
					>
						{en ? "Try again" : "Subukan muli"}
					</button>
				</>
			) : (
				<>
					<img
						src={result.url}
						alt={[
							card.title,
							card.subtitle,
							...("scene" in card
								? [card.value, card.callout, card.copy].filter(Boolean)
								: card.rows.map((row) => row.join(" "))),
							card.model,
							card.period,
							card.credit,
							shareDomain,
						].join(", ")}
					/>
					<div className="choices">
						<button
							onClick={() => {
								const link = document.createElement("a");
								link.download = result.file.name;
								link.href = result.url;
								link.click();
							}}
						>
							{en ? "Download PNG" : "I-download ang PNG"}
						</button>
						{result.canShare && (
							<button disabled={sharing} onClick={() => share(result.file)}>
								{sharing
									? en
										? "Sharing…"
										: "Ibinabahagi…"
									: en
										? "Share image"
										: "Ibahagi ang larawan"}
							</button>
						)}
					</div>
					{message && <p role="status">{message}</p>}
				</>
			)}
		</div>
	);
}
