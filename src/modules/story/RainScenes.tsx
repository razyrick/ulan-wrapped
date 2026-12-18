import type { Language } from "../journey/Phone";
import type { Recap } from "../weather/types";
import { storyText } from "./format";
import styles from "./RainScenes.module.css";

type Props = { recap: Recap; lang: Language };

export function Palm({ transform }: { transform: string }) {
	return (
		<g transform={transform} fill="var(--ink)">
			<path d="M-19 97Q-11 61-1 0Q2 48-10 97Z" />
			<path d="M0 1Q-24-30-52-5Q-33-9-23-5L-16-8L-18-4L-4 1Q-43-4-44 31L-31 17L-26 16L-26 12Q-16 6-3 4Q-25 21-14 42L-7 24L-9 20L-6 20L1 4Q25 9 40 32Q43 7 6 0Q30-8 49 5Q34-21 4-5Q10-27-18-34Q-1-19 0 1Z" />
			<circle cx="-4" cy="6" r="5" fill="#105c71" />
			<circle cx="4" cy="8" r="4" fill="#105c71" />
		</g>
	);
}

function House({
	transform,
	roof,
	runoff = false,
}: {
	transform: string;
	roof: string;
	runoff?: boolean;
}) {
	return (
		<g transform={transform}>
			<path d="M0 30L24 4L47 28V76H0Z" fill="#fff2be" />
			<path d="M47 28H111V76H47Z" fill="#70cbb5" />
			<path d="M47 29H111V39H55ZM8 76V44H29V76" fill="#105c71" />
			<path d="M57 44H99V65H57Z" fill="#ffda65" stroke="var(--ink)" strokeWidth="4" />
			<path d="M71 44V65M85 44V65M57 53H99" stroke="var(--ink)" strokeWidth="2" />
			<path
				d="M-5 32L24 0H94L119 32H47L24 8L1 35Z"
				fill={roof}
				stroke="var(--ink)"
				strokeWidth="4"
				strokeLinejoin="round"
			/>
			<path
				d="M35 4L54 28M47 4L66 28M59 4L78 28M71 4L90 28M83 4L102 28"
				stroke="#fffbed"
				strokeOpacity=".42"
				strokeWidth="3"
			/>
			<path d="M-4 32L24 2H93" fill="none" stroke="#fffbed" strokeWidth="3" />
			{runoff && (
				<g fill="none" stroke="#bff5fa" strokeWidth="3" strokeLinecap="round">
					<path d="M87 32H115Q121 32 121 39M-6 37Q-6 32-2 31" />
					<path className={styles.runoff} d="M121 39V73M-6 37V70" strokeDasharray="9 8 3 6" />
				</g>
			)}
		</g>
	);
}

function Shower() {
	return (
		<g strokeLinecap="round" stroke="#c1eeff" strokeWidth="3">
			{Array.from({ length: 6 }, (_, row) => (
				<g key={row} transform={`translate(${row % 2 ? 0 : 17} ${row * 28})`}>
					<path
						className={styles.rain}
						style={{ animationDelay: `${-row * 0.21}s` }}
						d="M34 13l-5 12M85 5l-7 17M141 13l-4 10M197 3l-7 17M243 18l-5 12M286 8l-7 17M326 15l-4 10"
					/>
				</g>
			))}
		</g>
	);
}

export function WettestDay({ recap }: Props) {
	const raining = recap.wettestDay.value > 0;
	return (
		<svg className="shape" viewBox="0 0 360 260" aria-hidden="true">
			<path
				fill="#70cbb5"
				d="M24 180Q46 160 66 164L110 134L182 174L245 148L276 153L320 127L339 188H24Z"
			/>
			<path
				fill="#258388"
				d="M14 191Q41 129 73 177Q85 144 120 178Q188 162 229 175Q290 157 348 194Z"
			/>
			<Palm transform="translate(49 136) scale(.62)" />
			<Palm transform="translate(309 128) scale(-.75 .75)" />
			<House transform="translate(67 164) scale(.43)" roof="#ff8366" />
			<House transform="translate(230 155) scale(.52)" roof="#ffda65" />
			<House transform="translate(283 171) scale(.34)" roof="#ff8366" />
			<path
				d="M8 191Q17 168 43 183Q70 177 79 192Q103 181 134 191T210 188Q221 170 244 189Q257 184 271 190Q296 180 312 187Q332 169 352 191Q324 213 178 211T8 191"
				fill="#105c71"
			/>
			{raining && (
				<>
					<Shower />
					<path
						fill="#79d9df"
						d="M25 203Q62 190 166 197T336 201Q358 208 299 213T288 224Q326 230 248 233Q271 249 172 249T90 238Q127 232 65 228T61 216Q110 210 25 207Z"
					/>
					<path
						d="M77 204H106M120 212H230M133 220H208M148 228H196M257 205H291"
						stroke="var(--gold)"
						strokeWidth="5"
						strokeLinecap="round"
					/>
					<path
						d="M44 204H69M89 218H141M207 228H254M162 239H198M240 213H274"
						stroke="#fffbed"
						strokeWidth="3"
						strokeLinecap="round"
					/>
				</>
			)}
			<g
				transform="rotate(12 180 123)"
				stroke="var(--ink)"
				strokeWidth="5"
				strokeLinejoin="round"
				strokeLinecap="round"
			>
				<path d="M180 29V188a17 17 0 0 1-34 0" strokeWidth="14" fill="none" />
				<path d="M180 36V188a17 17 0 0 1-34 0" strokeWidth="6" stroke="#ffda65" fill="none" />
				<path
					d="M59 139C74 8 286 8 301 139Q277 119 247 139Q215 119 180 139Q143 119 113 139Q85 119 59 139Z"
					fill="#ff8366"
				/>
				<path
					d="M59 139Q73 50 180 41Q125 49 113 139Q85 119 59 139ZM180 41Q235 49 247 139Q215 119 180 139Z"
					fill="var(--gold)"
				/>
				<path
					d="M82 100Q95 77 119 66M195 56Q213 66 222 87"
					stroke="#fff2be"
					fill="none"
					strokeWidth="6"
				/>
				<path d="M174 40V32a6 6 0 0 1 12 0V40Z" fill="#ff8366" />
				{raining && (
					<g fill="none" stroke="#e0f7fb" strokeWidth="4">
						<path className={styles.splash} d="M86 75q-7-11-20-10M97 67q-6-17-15-20M104 61l-2-8" />
						<path
							className={styles.splash}
							style={{ animationDelay: "-.35s" }}
							d="M263 69q3-12 11-17M275 78q7-10 22-9M283 86l9-2"
						/>
					</g>
				)}
			</g>
		</svg>
	);
}

export function RainPair({ recap, lang }: Props) {
	const { date, mm } = storyText(lang);
	const start = recap.wettestPair.indices[0];
	const days = [start, start + 1];
	const maximum = Math.max(...days.map((day) => recap.rain[day]));
	return (
		<svg
			className="shape"
			viewBox="0 0 360 260"
			role="img"
			aria-label={days.map((day) => `${date(day)} · ${mm(recap.rain[day])}`).join(", ")}
		>
			{days.map((day, index) => {
				const amount = recap.rain[day];
				const height = maximum ? (125 * amount) / maximum : 0;
				return (
					<g key={day} transform={`translate(${index ? 258 : 102} 0)`} textAnchor="middle">
						<ellipse cy="202" rx="71" ry="10" fill="var(--ink)" opacity=".66" />
						<path
							d="M-46 53V190Q-46 210 0 210T46 190V53"
							fill="#d7faff"
							fillOpacity=".18"
							stroke="#d7faff"
							strokeWidth="4"
						/>
						{height > 0 && (
							<g className={styles.water}>
								<path d={`M-41 ${191 - height}h82V191Q41 205 0 205T-41 191Z`} fill="#46c3d2" />
								<ellipse cy={191 - height} rx="41" ry="8" fill="#a6f6ed" />
								{height > 35 && (
									<path
										d={`M-30 ${190 - height}q15-6 36-3`}
										stroke="#fffbed"
										strokeWidth="3"
										fill="none"
										strokeLinecap="round"
									/>
								)}
							</g>
						)}
						<path
							d="M-33 71V166M-33 179V183"
							stroke="white"
							strokeOpacity=".6"
							strokeWidth="6"
							strokeLinecap="round"
						/>
						{Array.from({ length: 11 }, (_, tick) => (
							<path
								key={tick}
								d={`M42 ${191 - tick * 12.5}h${tick % 5 ? -11 : -23}`}
								stroke="var(--ink)"
								strokeWidth="3"
							/>
						))}
						<ellipse
							cy="53"
							rx="50"
							ry="10"
							fill="var(--ink)"
							fillOpacity=".53"
							stroke="#d7faff"
							strokeWidth="4"
						/>
						<text
							y="29"
							fill="var(--gold)"
							fontFamily="var(--display)"
							fontSize="23"
							fontWeight="800"
						>
							{mm(amount)}
						</text>
						<text y="242" fill="#fffbed" fontSize="21" fontWeight="700">
							{date(day, true)}
						</text>
					</g>
				);
			})}
		</svg>
	);
}

export function WetSpell({ recap }: Props) {
	const raining = recap.wetSpell.value > 0;
	return (
		<svg className="shape" viewBox="0 0 360 260" aria-hidden="true">
			<path
				d="M15 205Q42 132 77 156L118 128L187 156L248 122L290 154L320 142L346 205Z"
				fill="#70cbb5"
			/>
			<path
				d="M15 214Q20 162 60 179Q64 144 108 164Q137 141 188 172Q205 149 245 162Q287 131 338 194L342 216Z"
				fill="#258388"
			/>
			{raining && <Shower />}
			<path
				className={styles.farCloud}
				fill="#e6f5ed"
				d="M41 72Q18 71 21 52Q25 32 52 36Q61 9 96 18Q132-7 157 29Q193 25 198 48Q221 50 220 72Z"
			/>
			<path
				className={styles.nearCloud}
				fill="#a9c6ff"
				d="M122 91Q99 85 108 64Q113 48 139 51Q150 21 185 33C208-9 276 6 279 46Q315 34 320 65Q352 74 329 91Z"
			/>
			<path
				className={styles.nearCloud}
				fill="#718cee"
				d="M87 92Q62 92 68 74T106 61Q127 37 151 64Q183 61 182 85Q201 84 207 92Z"
			/>
			<Palm transform="translate(58 126) scale(.93)" />
			<Palm transform="translate(304 117) scale(-1.02 1.02)" />
			<House transform="translate(205 151) scale(.87)" roof="#79d9df" runoff={raining} />
			<House transform="translate(57 167) scale(.8)" roof="#ffda65" runoff={raining} />
			<House transform="translate(123 131) scale(1.32)" roof="#ff8366" runoff={raining} />
			<path
				d="M8 215Q20 189 39 203Q42 185 65 206Q84 204 88 221Q116 204 136 223L217 227Q236 203 269 215Q286 192 307 202Q322 171 351 214Q306 247 168 245Q45 241 8 215Z"
				fill="var(--ink)"
			/>
			<path
				d="M14 216Q23 200 42 215Q55 193 72 217M270 226Q281 206 303 217Q320 192 341 211"
				fill="#258388"
			/>
		</svg>
	);
}
