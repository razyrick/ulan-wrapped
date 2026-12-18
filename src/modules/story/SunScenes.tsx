import type { Language } from "../journey/Phone";
import type { Recap } from "../weather/types";
import { storyText } from "./format";
import styles from "./SunScenes.module.css";

type Props = { recap: Recap; lang: Language };

function Rice() {
	return (
		<g>
			<path
				d="M0 0Q-8-46 22-75Q7-49 0 0M0 0Q-28-16-27-41Q-9-22 0 0M0 0Q9-36 34-42Z"
				fill="#70cbb5"
			/>
			<path d="M0 0Q-2-101-46-79" fill="none" stroke="var(--gold)" strokeWidth="3" />
			{[
				[-11, -56, -38],
				[-16, -67, -45],
				[-24, -75, -64],
				[-34, -79, -84],
				[-45, -78, -112],
			].map(([x, y, a]) => (
				<g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>
					<ellipse cx="-5" cy="-3" rx="3.5" ry="7" transform="rotate(-38 -5 -3)" fill="#ffb449" />
					<ellipse cx="5" cy="-3" rx="3.5" ry="7" transform="rotate(38 5 -3)" fill="var(--gold)" />
				</g>
			))}
		</g>
	);
}

export function DrySpell(_props: Props) {
	return (
		<svg className="shape" viewBox="0 0 360 260" aria-hidden="true" strokeLinecap="round">
			<circle cx="105" cy="88" r="54" fill="var(--gold)" />
			<path
				d="M12 92Q14 74 33 76C38 47 78 50 82 75Q108 68 115 92ZM164 72Q168 60 181 61Q193 38 213 61Q234 59 236 72Z"
				fill="#e6f5ed"
			/>
			<path d="M13 134L77 96L95 101L146 72L164 76L220 113L269 96L347 134V179H13Z" fill="#70cbb5" />
			<path
				d="M13 134L76 110L113 119L166 90L152 114L178 106L214 128L293 101L347 134V196H13Z"
				fill="#258388"
			/>
			<path
				d="M13 132C83 109 108 159 189 132S292 114 347 129V205Q347 235 317 235H43Q13 235 13 205Z"
				fill="#105c71"
			/>
			<path
				d="M13 139C96 120 118 168 217 134Q277 114 347 137V144Q288 122 218 144C128 179 83 128 13 151Z"
				fill="#9bd773"
			/>
			<path
				d="M13 163C96 140 138 198 235 155Q288 133 347 157V167Q268 143 222 173C145 211 71 157 13 177Z"
				fill="var(--gold)"
			/>
			<path
				d="M13 193C114 172 148 231 236 185Q282 163 347 181V198Q292 178 245 201C138 245 108 185 13 211Z"
				fill="#ffb449"
			/>
			<path
				d="M13 194C114 173 148 232 236 186Q282 164 347 182"
				stroke="var(--gold)"
				strokeWidth="6"
				fill="none"
			/>
			<path d="M105 128V109H142V134Z" fill="#ffe7a4" />
			<path d="M94 111L108 94H139L153 111ZM119 130V117H129V132Z" fill="var(--ink)" />
			<path d="M256 223L246 78" stroke="#ffe7a4" strokeWidth="6" />
			<g transform="translate(246 78)">
				<g className={styles.spinner}>
					{["#ff6f54", "var(--gold)", "#79d9df", "#fffbed"].map((color, i) => (
						<g key={color} transform={`rotate(${i * 90})`}>
							<path d="M0 0L-12-57Q-12-63-6-61L39-44Q30-9 0 0Z" fill={color} />
							<path d="M0 0L-12-57Q7-45 0 0" fill="var(--ink)" opacity=".22" />
						</g>
					))}
					<circle r="10" fill="var(--ink)" />
					<circle r="5" fill="#fffbed" />
				</g>
			</g>
			<path
				d="M10 203Q54 181 105 215T247 216Q323 187 350 208Q346 243 292 243H68Q13 243 10 203Z"
				fill="var(--ink)"
			/>
			<g transform="translate(61 225)">
				<Rice />
			</g>
			<g transform="translate(82 235) rotate(23) scale(.84)">
				<Rice />
			</g>
			<g transform="translate(293 234) scale(-1 1)">
				<Rice />
			</g>
			<g transform="translate(267 237) rotate(-25) scale(-.72 .72)">
				<Rice />
			</g>
		</svg>
	);
}

export function HottestDay(_props: Props) {
	return (
		<svg className="shape" viewBox="0 0 360 260" aria-hidden="true" strokeLinecap="round">
			<g transform="translate(139 126) rotate(-9)">
				{Array.from({ length: 16 }, (_, i) => (
					<path
						key={i}
						transform={`rotate(${i * 22.5})`}
						d="M-13-79Q-8-91-3-111Q0-119 4-111L14-79Z"
						fill={i % 2 ? "#ff9c42" : "var(--gold)"}
					/>
				))}
				<circle r="84" fill="#ff9c42" />
				<circle cy="-5" r="79" fill="var(--gold)" />
				<path d="M-55-43Q-32-71 0-68" fill="none" stroke="#fff3ba" strokeWidth="7" />
				<path
					d="M-73-24H73V-13L65-11C62 35 10 31 6-5Q0-11-6-5C-10 31-62 35-65-11L-73-13Z"
					fill="var(--ink)"
				/>
				<path d="M-51 0L-38-14M-40 3L-32-6M21 0L34-14M32 3L40-6" stroke="#79d9df" strokeWidth="5" />
				<path d="M-25 31Q0 38 29 26C27 62-14 67-25 31Z" fill="var(--ink)" />
				<path d="M-10 51Q-1 39 15 49Q5 59-10 51Z" fill="#ff7362" />
				<path d="M-53 29h11M44 29h10" stroke="#ff9256" strokeWidth="9" />
			</g>
			<g stroke="#fff3ba" fill="none" strokeWidth="4">
				<path className={styles.heat} d="M22 89c14-19-14-22 0-42M44 60c13-18-12-21 0-39" />
				<path className={styles.heat} d="M320 203c15-24-14-29 0-50M340 181c14-21-14-28 0-49" />
			</g>
			<g transform="translate(239 204) rotate(14)">
				<path
					d="M-25-28V-160A25 25 0 0 1 25-160V-28A39 39 0 1 1-25-28Z"
					fill="#fffbed"
					stroke="var(--ink)"
					strokeWidth="6"
				/>
				<path d="M-5 0V-158" stroke="#b3e3e1" strokeWidth="18" />
				<path className={styles.mercury} d="M-5 0V-146" stroke="#ef493b" strokeWidth="15" />
				<path d="M9-149H17M9-125H14M9-101H17M9-77H14M9-53H17" stroke="var(--ink)" strokeWidth="4" />
				<circle r="28" fill="#ef493b" />
				<path d="M-18 1Q-17-11-9-13" stroke="#ffb693" fill="none" strokeWidth="6" />
			</g>
		</svg>
	);
}

function Pegs({ span }: { span: number }) {
	return (
		<g strokeWidth="7" strokeLinecap="round">
			<path d={`M${-span} -8v16M${span} -8v16`} stroke="var(--ink)" />
			<path d={`M${-span} -10v16M${span} -10v16`} stroke="#ffbd70" />
		</g>
	);
}

function Shirt({ color }: { color: string }) {
	return (
		<>
			<g className={styles.breeze}>
				<path
					d="M-29-2H-12Q0 12 12-2H29L47 23L31 35L26 28V79Q0 85-26 79V28L-31 35L-47 23Z"
					fill={color}
				/>
				<path d="M-26 28V79L-17 81ZM26 28V79L13 81Z" fill="var(--ink)" opacity=".16" />
				<path
					d="M-12 0Q0 16 12 0M-44 20L-29 31M44 20L29 31"
					stroke="#fffbed"
					strokeWidth="4"
					fill="none"
				/>
				<path d="M4 25H20V38L12 42L4 38Z" fill="#fffbed" />
				<path d="M4 29H20" stroke={color} strokeWidth="2" />
			</g>
			<Pegs span={23} />
		</>
	);
}

function Towel({ color }: { color: string }) {
	return (
		<>
			<g className={styles.breeze}>
				<path d="M-26-3H26V89Q13 84 0 89T-26 89Z" fill="#fffbed" />
				<path d="M-26 13H26M-26 32H26M-26 51H26M-26 70H26" stroke={color} strokeWidth="12" />
				<path d="M18-3H26V89L14 86Z" fill="var(--ink)" opacity=".16" />
				<path
					d="M-23 89V95M-14 91V97M-5 91V97M4 89V95M13 88V94M22 89V95"
					stroke="#fffbed"
					strokeWidth="4"
				/>
			</g>
			<Pegs span={19} />
		</>
	);
}

function Leaves() {
	return (
		<g>
			<path d="M16 185Q-8 157 7 104Q34 114 29 161Q36 126 69 130Q59 166 16 185Z" fill="#70cbb5" />
			<path d="M10 184Q23 172 51 167Q70 149 100 160Q70 193 10 184Z" fill="#258388" />
			<path d="M18 182L12 134M20 179L50 144" stroke="#105c71" strokeWidth="3" fill="none" />
		</g>
	);
}

export function Laundry({ recap, lang }: Props) {
	const { en, date, dates, mm } = storyText(lang);
	const saturdays = recap.rain.flatMap((rain, i) =>
		new Date(Date.UTC(2026, 0, i + 1)).getUTCDay() === 6 ? [{ rain, i }] : [],
	);
	const wet = saturdays.filter(({ rain }) => rain >= 1).map(({ i }) => i);
	const label = [en ? "Rainy Saturdays" : "Mga maulang Sabado", wet.length, dates(wet)].join(" · ");
	return (
		<svg className="shape" viewBox="0 0 360 260" role="img" aria-label={label}>
			<path
				d="M74 32Q78 17 94 20C101-2 133-1 140 20Q159 13 166 32ZM215 32Q219 21 232 22Q250-2 266 22Q284 18 290 32Z"
				fill="#e6f5ed"
			/>
			<path d="M12 177V19M348 177V19" stroke="#ffbd70" strokeWidth="9" strokeLinecap="round" />
			<Leaves />
			<g transform="translate(360 0) scale(-1 1)">
				<Leaves />
			</g>
			<path d="M6 29Q180 111 354 29" fill="none" stroke="#fffbed" strokeWidth="4" />
			<g transform="translate(69 53) rotate(17)">
				<Shirt color="#ff735f" />
			</g>
			<g transform="translate(148 69) rotate(5)">
				<Towel color="#79d9df" />
			</g>
			<g transform="translate(224 67) rotate(-7)">
				<Shirt color="var(--gold)" />
			</g>
			<g transform="translate(301 50) rotate(-18)">
				<Towel color="#ff735f" />
			</g>
			<rect x="5" y="180" width="350" height="76" rx="24" fill="var(--ink)" />
			{saturdays.map(({ i, rain }, index) => (
				<g
					key={i}
					transform={`translate(${24 + 13 * (index % 25)} ${197 + 17 * Math.floor(index / 25)})`}
				>
					<title>
						{date(i)} · {mm(rain)}
					</title>
					{rain >= 1 ? (
						<path d="M0-7Q-10 6 0 6Q10 6 0-7" fill="var(--gold)" />
					) : (
						<circle r="3.5" stroke="#a89fff" strokeWidth="1.5" fill="none" />
					)}
				</g>
			))}
			<text x="180" y="243" textAnchor="middle" fill="#fffbed" fontSize="15" fontWeight="700">
				{en ? "Yellow · At least 1 mm of rain" : "Dilaw · 1 mm o higit pang ulan"}
			</text>
		</svg>
	);
}
