import { useId } from "react";
import type { Language } from "../journey/Phone";
import type { Recap } from "../weather/types";
import { dayOfYear, storyText } from "./format";
import { RainGem } from "./RainGem";
import { aqua, innerRadius, rainSignature } from "./rainSignature";
import styles from "./Signature.module.css";

export function Signature({ recap, lang }: { recap: Recap; lang: Language }) {
	const { en, months } = storyText(lang);
	const rays = rainSignature(recap.rain);
	const halo = useId();
	const label = en
		? `Daily rainfall clockwise from January 1 to December 17. ${recap.rainyDays} days with at least 1 mm in gold. Longer rays mean more rain. Aqua means below 1 mm.`
		: `Ulan bawat araw mula Enero 1 hanggang Disyembre 17, paikot na parang orasan. Ginto ang ${recap.rainyDays} araw na may hindi bababa sa 1 mm. Mas mahaba ang guhit kapag mas malakas ang ulan. Asul ang kulang sa 1 mm.`;
	return (
		<svg
			className="shape"
			viewBox="-180 -180 360 360"
			role="img"
			aria-label={label}
			strokeLinecap="round"
		>
			<defs>
				<radialGradient id={halo}>
					<stop stopColor="var(--sky)" />
					<stop offset=".31" stopColor="var(--ink)" />
					<stop offset=".45" stopColor={aqua} stopOpacity=".2" />
					<stop offset=".8" stopColor="var(--ink)" />
				</radialGradient>
			</defs>
			<circle r="178" fill="var(--ink)" />
			<circle r="178" fill={`url(#${halo})`} />
			<g fill="none" stroke={aqua} strokeOpacity=".35">
				<circle r="53" />
				<circle r="102" strokeDasharray="1 5" />
				<circle r="140" />
			</g>
			{months.map((month, i) => {
				const angle = rays[dayOfYear(i + 1, 1)].angle;
				return (
					<g key={month} transform={`rotate(${angle})`}>
						<path d="M0 -136V-143" stroke="#fffdf0" strokeWidth="2" />
						<text
							transform={`translate(0 -157) rotate(${-angle})`}
							fill="#fffdf0"
							textAnchor="middle"
							dy=".35em"
							fontSize="14"
							fontWeight="700"
						>
							{month.slice(0, 3)}
						</text>
					</g>
				);
			})}
			{rays.map(({ angle, wet, radius }) => (
				<line
					key={angle}
					transform={`rotate(${angle})`}
					y1={-innerRadius}
					y2={-radius}
					stroke={wet ? "var(--gold)" : aqua}
					strokeWidth="1.04"
					className={styles.ray}
					style={{ animationDelay: `${angle * 8}ms` }}
				/>
			))}
			<RainGem />
		</svg>
	);
}
