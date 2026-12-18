import { dayOfYear, daysInMonth, storyText } from "../story/format";
import { rainSignature } from "../story/rainSignature";
import { drawCardHeader, drawSignature } from "./image";
import type { SlideCard } from "./slideCard";

const skies: Record<string, string> = {
	calendar: "#203c99",
	month: "#203c99",
	storm: "#30227d",
	pair: "#30227d",
	wet: "#124e82",
	commute: "#124e82",
	dry: "#065b59",
	laundry: "#065b59",
	heat: "#8b284a",
	flood: "#192d63",
	birthday: "#5926b8",
	signature: "#111b4b",
};

const cream = "#fff9e9";

async function illustration(ctx: CanvasRenderingContext2D, url?: string) {
	if (!url?.startsWith("data:image/") && !url?.startsWith("blob:")) return false;
	const image = new Image();
	image.src = url;
	try {
		await image.decode();
		const scale = Math.min(336 / image.naturalWidth, 210 / image.naturalHeight);
		const width = image.naturalWidth * scale;
		const height = image.naturalHeight * scale;
		ctx.drawImage(image, 180 - width / 2, 155 - height / 2, width, height);
		return true;
	} catch {
		return false;
	}
}

function chart(ctx: CanvasRenderingContext2D, card: SlideCard, gold: string) {
	const series = card.series;
	if (!series) return false;
	const { months, en } = storyText(card.lang);
	if (card.scene === "calendar") {
		months.forEach((month, m) => {
			const y = 67 + m * 14;
			ctx.fillStyle = cream;
			ctx.fillText(month.slice(0, 3), 35, y);
			const start = dayOfYear(m + 1, 1);
			const days = series.slice(start, start + daysInMonth(m + 1));
			days.forEach((mm, d) => {
				ctx.fillStyle = mm >= 1 ? gold : "#7085c8";
				ctx.beginPath();
				ctx.arc(55 + d * 9.25, y, 3.45, 0, 2 * Math.PI);
				ctx.fill();
			});
		});
		ctx.fillStyle = cream;
		ctx.fillText(
			en ? "Yellow · At least 1 mm of rain" : "Dilaw · 1 mm o higit pang ulan",
			180,
			247,
		);
		return true;
	}
	if (card.scene === "month") {
		const scale = Math.max(1, ...series);
		const peak = Math.max(...series.slice(0, 11));
		series.forEach((mm, i) => {
			const x = 37 + i * 26;
			const height = (mm / scale) * 133;
			ctx.fillStyle = i === 11 ? "#958cff99" : mm === peak ? gold : "#958cff";
			ctx.beginPath();
			ctx.roundRect(x - 10, 198 - height, 20, height, [9, 9, 0, 0]);
			ctx.fill();
			ctx.fillStyle = cream;
			ctx.fillText(months[i][0] + (i === 11 ? "*" : ""), x, 212);
		});
		ctx.fillText(
			en
				? "Rain in mm · Ranked Jan–Nov · *Dec 1–17 only"
				: "Ulan sa mm · Enero–Nobyembre ang ranggo · *Dis 1–17 lang",
			180,
			239,
			316,
		);
		return true;
	}
	return false;
}

export async function renderSlide(card: SlideCard, styles: CSSStyleDeclaration): Promise<File> {
	const canvas = document.createElement("canvas");
	canvas.width = 1080;
	canvas.height = 1920;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Canvas unavailable");
	const gold = styles.getPropertyValue("--gold");
	const face = styles.getPropertyValue("--face");
	const display = styles.getPropertyValue("--display");

	ctx.scale(3, 3);
	ctx.fillStyle = skies[card.scene] ?? styles.getPropertyValue("--sky");
	ctx.fillRect(0, 0, 360, 640);
	ctx.fillStyle = styles.getPropertyValue("--ink");
	ctx.beginPath();
	ctx.moveTo(0, 268);
	ctx.bezierCurveTo(120, 220, 210, 317, 360, 264);
	ctx.lineTo(360, 640);
	ctx.lineTo(0, 640);
	ctx.fill();

	drawCardHeader(ctx, styles);
	ctx.textBaseline = "middle";
	ctx.textAlign = "center";
	ctx.font = "600 11px " + face;
	if (!(await illustration(ctx, card.art)) && !chart(ctx, card, gold)) {
		const rays = rainSignature(card.series ?? []);
		ctx.save();
		ctx.translate(180, 155);
		const scale = rays.length ? 0.76 : 1.8;
		ctx.scale(scale, scale);
		drawSignature(ctx, rays, gold);
		ctx.restore();
	}

	// Fit each block to its own vertical budget so long place names and
	// translated sentences never push the attribution off the image.
	const block = (text: string, center: number, height: number, size: number, heading = false) => {
		if (!text) return;
		const words = text.trim().split(/\s+/);
		const width = 316;
		for (; size > 0; size--) {
			ctx.font = heading ? "700 " + size + "px " + display : "600 " + size + "px " + face;
			const lines: string[] = [];
			let line = "";
			for (const word of words) {
				const next = line ? line + " " + word : word;
				if (line && ctx.measureText(next).width > width) {
					lines.push(line);
					line = word;
				} else line = next;
			}
			lines.push(line);
			const step = size * (heading ? 1.08 : 1.26);
			if (step * lines.length > height || lines.some((s) => ctx.measureText(s).width > width))
				continue;
			lines.forEach((s, i) => ctx.fillText(s, 180, center + (i - (lines.length - 1) / 2) * step));
			break;
		}
	};

	ctx.fillStyle = cream;
	block(card.subtitle, 322, 48, 20);
	ctx.fillStyle = gold;
	block(card.value, 394, 88, 58, true);
	if (card.callout) {
		block(card.callout, 461, 45, 20, true);
		ctx.fillStyle = cream;
		block(card.copy, 509, 40, 14);
	} else {
		ctx.fillStyle = cream;
		block(card.copy, 486, 86, 16);
	}
	ctx.fillStyle = "#ffffff44";
	ctx.fillRect(22, 539, 316, 1);
	ctx.fillStyle = cream;
	block(card.title, 564, 40, 15);
	block([card.period, card.model].filter(Boolean).join(" · "), 596, 20, 12);
	const credits = card.credit.split("\n");
	if (credits.length === 2) {
		block(credits[0], 612, 16, 12);
		block(credits[1], 628, 16, 12);
	} else block(card.credit, 621, 30, 12);

	return new Promise<File>((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (!blob) return reject(new Error("PNG unavailable"));
			resolve(new File([blob], "ulan-wrapped-" + card.scene + ".png", { type: "image/png" }));
		}, "image/png");
	});
}
