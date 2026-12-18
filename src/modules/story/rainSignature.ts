export const innerRadius = 62;
export const aqua = "#79d9df";

// Shared by the story SVG and the PNG. Compress the range so a single
// downpour doesn't erase the differences between ordinary rainy days.
export function rainSignature(rain: number[]) {
	const peak = Math.log1p(Math.max(1, ...rain));
	return rain.map((mm, i) => ({
		angle: (360 * i) / rain.length,
		wet: mm >= 1,
		radius: mm >= 1 ? 89 + (46 * Math.log1p(mm)) / peak : 80,
	}));
}

export const drop = "M0 -41C-5 -28 -27 -9 -27 8A27 27 0 0 0 27 8C27 -9 5 -28 0 -41Z";
export const wave = "M-27 8C-11 23 2 -8 27 8A27 27 0 0 1 -27 8Z";
export const glint = "M-19 3Q-17 -4 -10 -12";
