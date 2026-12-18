// Decorative paired contours. The same high and rainfall produce the same silhouette.
export function contours(readings: { high: number; rain: number }[]) {
	return readings.flatMap(({ high, rain }, side) =>
		Array.from({ length: 24 }, (_, i) => {
			const r = 18 + i * 2.1;
			const phase = high * 0.42;
			const ripple = Math.min(0.19, 0.055 + Math.log1p(rain) * 0.028);
			const points = Array.from({ length: 120 }, (_, j) => {
				const a = (j * Math.PI) / 60;
				const radius =
					r * (1 + ripple * Math.sin(3 * a + phase + i * 0.056) + 0.065 * Math.cos(5 * a - phase));
				const x = side ? 228 : 132;
				return (
					(x + radius * 1.17 * Math.cos(a)).toFixed(1) +
					"," +
					(87 + radius * Math.sin(a)).toFixed(1)
				);
			});
			return { path: "M" + points.join("L") + "Z", color: side ? "#66f6db" : "#ffcd50" };
		}),
	);
}
