export function Waves({ texture }: { texture: number }) {
	return (
		<svg className="waves" viewBox="0 0 374 632" preserveAspectRatio="none" aria-hidden="true">
			<defs>
				<pattern
					id="uw26drops"
					width="45"
					height="56"
					patternTransform="rotate(25)"
					patternUnits="userSpaceOnUse"
				>
					<path d="M8 4Q-2 25 8 25Q18 25 8 4" fill="#8980ff" />
					<path d="M31 35v11" stroke="#aca3ff" strokeWidth="3" strokeLinecap="round" />
				</pattern>
			</defs>
			<path
				className="texture"
				style={{ opacity: texture }}
				d="M-15 277Q80 254 110 382T390 395V640H-15Z"
				fill="url(#uw26drops)"
			/>
			<path d="M-5 462C85 378 147 548 389 435V640H-5Z" fill="#16125e" />
			<path d="M-5 474C85 390 147 560 389 447" stroke="#a89fff" strokeWidth="2" fill="none" />
		</svg>
	);
}
export function Scene() {
	return (
		<svg className="scene" aria-hidden="true" viewBox="0 0 380 255" preserveAspectRatio="none">
			<g className="sunrise" fill="#ffda65">
				<circle cx="255" cy="109" r="61" />
				<g stroke="#ffda65" strokeLinecap="round" strokeWidth="4">
					<path d="M255 34V18M290 43l9-15m15 36 15-10m-115-7-9-13m-13 38-17-8m154 32 18-3" />
				</g>
			</g>
			<g className="clouds" fill="#e6f5ed">
				<path d="M-4 106Q-3 85 21 88Q28 57 61 66C68 20 137 29 139 68Q172 63 173 92Q195 88 205 106Z" />
				<path d="M265 128Q274 110 294 114Q310 79 337 98Q359 63 387 81V128Z" />
			</g>
			<path
				d="M-2 181L32 152 51 145 76 128 105 131 139 104 154 109 186 95 211 118 235 127 271 159 308 150 327 158 383 133V255H-2Z"
				fill="#70cbb5"
			/>
			<path
				d="M0 161Q44 180 96 158L147 126 174 112 165 144 198 133 225 151 264 168 298 151 338 144 382 154V256H0Z"
				fill="#258388"
			/>
			<path
				d="M-2 148Q45 145 94 172L138 186 210 182Q257 167 303 174L380 141V255H-2Z"
				fill="#105c71"
			/>
			<path d="M-3 189Q43 181 97 187T185 186T338 185L385 177V257H-3Z" fill="#79d9df" />
			<path
				className="ripples"
				d="M12 211h77m17-14h43m-62 26h82m104-20h61m-108 31h72m-257-6h25m237-12h30"
				stroke="#e0f7db"
				strokeLinecap="round"
				strokeWidth="3"
			/>
			<path
				className="reflection"
				d="M223 190h62m-38 7h22m-39 9h66m-58 8h36m-56 8h27"
				stroke="#ffdc79"
				strokeLinecap="round"
				strokeWidth="4"
			/>
			<g className="flock" fill="none" stroke="#112c55" strokeWidth="2.5" strokeLinecap="round">
				<path d="M132 82q8-2 13 6 3-8 12-9m8-22q8 0 13 6 3-8 12-10m-82 18q5 0 8 4 3-6 9-7" />
			</g>
			<path d="M0 184Q21 190 62 222T155 244Q252 251 304 223T382 200V256H0Z" fill="var(--ink)" />
			<g stroke="var(--ink)" fill="var(--ink)" strokeLinejoin="round">
				<path d="M37 219Q36 172 29 146Q45 165 46 220ZM28 148Q-2 150 0 173Q13 160 28 148Q16 165 27 181Q28 160 31 147Q61 154 66 175Q69 152 31 145Q51 131 71 147Q57 122 30 144Q30 123 9 118Q24 132 28 145Q6 127-5 143Z" />
				<path d="M338 231Q343 192 356 161Q347 198 347 232ZM355 163Q335 135 311 158Q334 150 354 165Q320 161 319 185Q338 168 355 166Q349 181 362 193L358 165Q375 168 384 179Q380 160 359 162Q375 143 385 149Q370 134 355 163Z" />
			</g>
		</svg>
	);
}
