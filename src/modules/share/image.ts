import { contours } from "./contours";
import { aqua, drop, glint, innerRadius, wave } from "../story/rainSignature";
import type { ShareCard } from "./card";

export const shareDomain = "ulan-wrapped.jcharlie.dev";

export function drawCardHeader(ctx: CanvasRenderingContext2D, styles: CSSStyleDeclaration) {
	const face = styles.getPropertyValue("--face");
	ctx.save();
	ctx.textBaseline = "middle";
	ctx.textAlign = "left";
	ctx.fillStyle = "#fff9e9";
	ctx.font = "600 18px " + face;
	ctx.fillText("Ulan Wrapped", 24, 31, 132);
	ctx.textAlign = "right";
	ctx.fillStyle = styles.getPropertyValue("--gold");
	ctx.font = "700 14px " + face;
	ctx.fillText(shareDomain, 336, 31, 168);
	ctx.restore();
}

export function renderImage(card: ShareCard, styles: CSSStyleDeclaration) {
	const canvas = document.createElement("canvas");
	canvas.width = 1080;
	canvas.height = 1920;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Canvas unavailable");
	const gold = styles.getPropertyValue("--gold");
	const white = "#fff9e9";
	const display = styles.getPropertyValue("--display");
	ctx.scale(3, 3);
	ctx.fillStyle = card.twin ? "#41288e" : styles.getPropertyValue("--sky");
	ctx.fillRect(0, 0, 360, 640);

	const text = (
		value: string,
		x: number,
		y: number,
		size: number,
		color = white,
		align: CanvasTextAlign = "left",
		width = 310,
		heading = false,
	) => {
		ctx.fillStyle = color;
		ctx.textAlign = align;
		ctx.font = heading ? size + "px " + display : "600 " + size + 'px "Avenir Next", sans-serif';
		ctx.fillText(value, x, y, width);
	};
	const circle = (x: number, y: number, radius: number) => {
		ctx.beginPath();
		ctx.arc(x, y, radius, 0, Math.PI * 2);
		ctx.fill();
	};
	drawCardHeader(ctx, styles);
	ctx.fillStyle = styles.getPropertyValue("--ink");
	ctx.beginPath();
	ctx.moveTo(0, 197);
	ctx.bezierCurveTo(120, 149, 210, 246, 360, 193);
	ctx.lineTo(360, 640);
	ctx.lineTo(0, 640);
	ctx.fill();
	if (card.readings) {
		ctx.save();
		ctx.translate(0, 45);
		ctx.lineWidth = 1.25;
		for (const { path, color } of contours(card.readings)) {
			ctx.strokeStyle = color;
			ctx.stroke(new Path2D(path));
		}
		ctx.restore();
	}
	if (card.signature) {
		ctx.save();
		ctx.translate(180, 129);
		ctx.scale(0.56, 0.56);
		circle(0, 0, 148);
		drawSignature(ctx, card.signature, gold);
		ctx.restore();
	}
	if (card.title.length > 22) {
		const middle = Math.floor(card.title.length / 2);
		const split = card.title.lastIndexOf(" ", middle + 4);
		const cut = split > middle - 6 ? split : middle;
		text(card.title.slice(0, cut), 180, 239, 26, gold, "center", 318, true);
		text(card.title.slice(cut).trim(), 180, 266, 26, gold, "center", 318, true);
	} else {
		text(card.title, 180, 263, card.twin ? 41 : 54, gold, "center", 318, true);
	}
	text(card.subtitle, 180, 292, 14, white, "center");
	const stacked = card.twin;
	card.rows.forEach(([label, value], i) => {
		const y = 342 + i * (stacked ? 98 : 45);
		if (stacked) {
			if (label.length > 36) {
				const comma = label.indexOf(", ");
				const cut = comma > 0 ? comma + 1 : Math.ceil(label.length / 2);
				text(label.slice(0, cut), 180, y - 12, 15, white, "center");
				text(label.slice(cut).trim(), 180, y + 6, 14, white, "center");
			} else {
				text(label, 180, y, 16, white, "center");
			}
			text(value, 180, y + 30, 20, gold, "center");
		} else {
			text(label, 23, y, 14, white, "left", card.twin ? 123 : 171);
			text(value, 337, y, card.twin ? 17 : 19, gold, "right", card.twin ? 179 : 134);
		}
		ctx.fillStyle = "#ffffff44";
		ctx.fillRect(23, y + (stacked ? 48 : 13), 314, 1);
	});
	text(card.model, 180, 564, 12, white, "center");
	text(card.period, 180, 586, 13, white, "center");
	text(card.credit, 180, 608, 12, white, "center");

	return new Promise<File>((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (!blob) return reject(new Error("PNG unavailable"));
			resolve(
				new File([blob], card.twin ? "ulan-wrapped-twin.png" : "ulan-wrapped.png", {
					type: "image/png",
				}),
			);
		}, "image/png");
	});
}

export function drawSignature(
	ctx: CanvasRenderingContext2D,
	signature: NonNullable<ShareCard["signature"]>,
	gold: string,
) {
	ctx.lineCap = "round";
	ctx.lineWidth = 1.04;
	for (const { angle, wet, radius } of signature) {
		const radians = (angle * Math.PI) / 180;
		const x = Math.sin(radians);
		const y = -Math.cos(radians);
		ctx.strokeStyle = wet ? gold : aqua;
		ctx.beginPath();
		ctx.moveTo(innerRadius * x, innerRadius * y);
		ctx.lineTo(radius * x, radius * y);
		ctx.stroke();
	}
	ctx.fillStyle = aqua;
	ctx.fill(new Path2D(drop));
	ctx.fillStyle = gold;
	ctx.fill(new Path2D(wave));
	ctx.strokeStyle = "#fff9e9";
	ctx.lineWidth = 5;
	ctx.stroke(new Path2D(glint));
}
