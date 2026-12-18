import { Palm } from "./RainScenes";
import styles from "./PersonalArt.module.css";

export function Jeepney() {
	return (
		<svg
			className={styles.strip}
			viewBox="0 0 360 136"
			aria-hidden="true"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<circle cx="270" cy="69" r="56" fill="var(--gold)" />
			<path fill="#fffbed" d="M207 42q4-12 18-10q13-20 34 0q13-2 18 10Z" />
			<path fill="#70cbb5" d="M14 108Q54 60 95 85L153 55L245 86Q301 51 346 108Z" />
			<Palm transform="translate(298 40) scale(-.72 .72)" />
			<path
				fill="#258388"
				d="M13 108Q29 89 55 96Q65 76 91 95L263 105Q279 83 305 95Q326 78 347 108Z"
			/>
			<rect x="8" y="108" width="344" height="21" rx="11" fill="#105c71" />
			<path
				className={styles.dashes}
				d="M20 121H340"
				stroke="#fff2be"
				strokeWidth="3"
				strokeDasharray="26 16"
			/>
			<g className={styles.drive}>
				<ellipse cx="175" cy="111" rx="110" ry="6" fill="var(--ink)" />
				<path d="M20 54H58M36 66H61M12 78H52" stroke="#79d9df" strokeWidth="4" />
				<g className={styles.chassis} fill="#ff8366" stroke="var(--ink)" strokeWidth="3">
					<path d="M69 33H206L223 65L265 70Q274 72 274 81V100H69Z" fill="var(--gold)" />
					<path d="M69 66H222L265 70Q274 72 274 81V91H69Z" />
					<path d="M76 41H166V64H76ZM182 41H205L215 64H182Z" fill="#105c71" />
					<path
						d="M79 43H96L79 60ZM119 43H133L115 61H101ZM185 43H201L185 60Z"
						stroke="none"
						fill="#79d9df"
					/>
					<path d="M98 41V64M121 41V64M144 41V64M174 38V91" />
					<path d="M75 26H207Q216 26 222 37H61Q64 26 75 26Z" />
					<path d="M80 24V16H165V24M104 16V24M141 16V24" fill="none" stroke="#fff2be" />
					<path d="M180 25V16Q180 12 184 12H205Q209 12 209 16V25Z" fill="var(--gold)" />
					<path d="M69 73H110L122 83H155L165 73H211" stroke="#fffbed" fill="none" strokeWidth="4" />
					<path d="M190 82L180 75Q180 68 190 72Q200 68 200 75Z" fill="var(--gold)" stroke="none" />
					<path d="M60 92H279V101H60Z" fill="#bff5fa" />
					<path d="M84 101a23 23 0 0 1 46 0ZM212 101a23 23 0 0 1 46 0Z" fill="#70cbb5" />
					<circle cx="270" cy="78" r="7" fill="#fffbed" />
					<path d="M222 64L230 48H235" fill="none" />
					<rect x="232" y="42" width="8" height="12" rx="4" fill="#bff5fa" />
				</g>
				{[107, 235].map((x) => (
					<g key={x} transform={`translate(${x} 99)`}>
						<circle r="16" fill="var(--ink)" />
						<g className={styles.wheel}>
							<circle r="10" fill="#fffbed" />
							<path d="M0-7V7M-7 0H7" stroke="#258388" strokeWidth="3" />
							<circle r="4" fill="#ff8366" />
						</g>
					</g>
				))}
			</g>
		</svg>
	);
}

function WeatherTwin() {
	return (
		<g>
			<circle cy="-9" r="24" fill="var(--gold)" />
			<path
				d="M0-41V-47M-32-9H-38M32-9H38M-23-32L-27-36M23-32L27-36"
				stroke="var(--gold)"
				strokeWidth="5"
			/>
			<path
				fill="#bff5fa"
				d="M-26 26C-52 26-49-7-27-5C-22-31 15-30 20-9Q34-12 36 0C55 3 47 26 32 26Z"
			/>
			<path
				fill="#fffbed"
				d="M-30 20C-51 19-47-8-27-5C-22-31 15-30 20-9Q34-12 36 0Q27-6 17-2Q8-17-7-3Q-18-6-20 5Q-32 5-30 20Z"
			/>
			<path d="M-11 4V7M11 4V7M-4 11Q0 17 4 11" stroke="var(--ink)" strokeWidth="3.5" fill="none" />
			<path d="M-23 11H-20M20 11H23" stroke="#ff8366" strokeWidth="5" />
		</g>
	);
}

export function BirthdayCake() {
	return (
		<svg className={styles.strip} viewBox="0 0 360 136" aria-hidden="true" strokeLinecap="round">
			<g className={styles.confetti} fill="none" strokeWidth="5">
				<path d="M26 61l7 5M56 18l-3 8M305 95l6 6M224 10l-4 5M98 113l-2 7" stroke="#ff8366" />
				<path d="M47 99l4-7M143 13l4 6M300 24l8-5M334 68l-7 1M260 113l7 4" stroke="#79d9df" />
				<path d="M12 97q19-7 10 6t13 3M321 33q-6 16 7 9t9 8" stroke="var(--gold)" strokeWidth="3" />
			</g>
			<g transform="translate(103 57) rotate(-10)">
				<g className={styles.first}>
					<WeatherTwin />
				</g>
			</g>
			<g transform="translate(257 57) rotate(10)">
				<g className={styles.second}>
					<WeatherTwin />
				</g>
			</g>
			<rect x="103" y="120" width="154" height="9" rx="5" fill="#79d9df" />
			<rect x="119" y="76" width="122" height="44" rx="6" fill="#ff8366" />
			<path d="M119 105H241" stroke="#fff2be" strokeWidth="6" strokeLinecap="butt" />
			<path
				fill="#fffbed"
				d="M116 79Q116 68 129 68H231Q244 68 244 79Q244 94 232 89T219 92Q209 102 202 89Q197 82 191 88Q182 96 175 88T160 90Q150 104 143 90Q137 83 130 88Q116 95 116 79Z"
			/>
			<path d="M129 78l5-3M156 79l-5-3M209 79l-5-3M225 78l5-3" stroke="#258388" strokeWidth="4" />
			<path d="M180 39V72" stroke="#fffbed" strokeWidth="11" />
			<path d="M176 47l8-5M176 58l8-5M176 69l8-5" stroke="#ff8366" strokeWidth="4" />
			<g className={styles.flame}>
				<path fill="#ff8366" d="M180 35Q159 31 182 4C178 15 202 29 180 35Z" />
				<path fill="var(--gold)" d="M180 35Q171 33 180 20Q190 32 180 35Z" />
			</g>
		</svg>
	);
}
