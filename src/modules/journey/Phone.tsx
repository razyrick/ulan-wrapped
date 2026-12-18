import type { ReactNode } from "react";
import { Waves } from "./Artwork";

export type Language = "en" | "fil";
export type LanguageProps = { lang: Language; onLanguage: () => void };

type Props = {
	lang: Language;
	onLanguage?: () => void;
	children: ReactNode;
	action?: ReactNode;
	onNext?: () => void;
	onBack?: () => void;
	credit?: ReactNode;
	share?: ReactNode;
	step?: number;
	total?: number;
	texture?: number;
	landing?: boolean;
};

export function Phone({
	lang,
	onLanguage,
	children,
	action,
	onNext,
	onBack,
	credit,
	share,
	step = 0,
	total = 0,
	texture = 0.12,
	landing,
}: Props) {
	const en = lang === "en";
	return (
		<section
			tabIndex={-1}
			className={landing ? "phone landing" : "phone"}
			aria-label="Ulan Wrapped"
			onKeyDown={(event) => {
				if (
					event.defaultPrevented ||
					event.altKey ||
					event.ctrlKey ||
					event.metaKey ||
					(event.target as HTMLElement).closest("input,select,textarea,.picker")
				)
					return;
				if (event.key === "ArrowRight") onNext?.();
				if (event.key === "ArrowLeft") onBack?.();
			}}
		>
			{!landing && <Waves texture={texture} />}
			<div className="shell">
				<div className="status" aria-hidden="true">
					{Array.from({ length: total }, (_, i) => (
						<i className={i < step ? "on" : ""} key={i} />
					))}
				</div>
				<div className="line">
					<span className="brand">Ulan Wrapped</span>
					{share}
					{onLanguage && (
						<button
							className="lang"
							aria-label={en ? "Change language" : "Palitan ang wika"}
							onClick={onLanguage}
						>
							{en ? "English" : "Filipino"} ⌄
						</button>
					)}
				</div>
				<div className="main">{children}</div>
				<div className="base">
					<div className="line">
						{onBack && (
							<button
								className="back"
								aria-label={en ? "Previous screen" : "Bumalik"}
								onClick={onBack}
							>
								←
							</button>
						)}
						{action && (
							<button className="action" disabled={!onNext} onClick={onNext}>
								<span>{action}</span>
								<svg width="22" height="18" viewBox="0 0 24 18" aria-hidden="true">
									<path
										d="M1 9h20m-8-7 8 7-8 7"
										stroke="currentColor"
										strokeWidth="2.2"
										fill="none"
									/>
								</svg>
							</button>
						)}
					</div>
					{credit && <div className="credit">{credit}</div>}
				</div>
			</div>
		</section>
	);
}
