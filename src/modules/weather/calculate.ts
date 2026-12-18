import type { Place } from "../places/types";
import type { Peak, Recap, Twin, LocalPeak } from "./types";

const days = 351;
const monthLengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 17];
const starts = [5, 6, 7, 8, 9, 15, 16, 17, 18, 19, 20];
const weekday = (index: number) => (index + 4) % 7; // Thursday, January 1

// Both sources have tenth-unit precision. Keep integer sums until presentation.
type Center = [lat: number, lon: number];
export type Series = { place: Place; center: Center; rain: number[]; highs: number[] };

// The same center can straddle a rounding boundary across the two sources.
function sameGrid(a: Center, b: Center) {
	const tolerance = 0.00002;
	return Math.abs(a[0] - b[0]) <= tolerance && Math.abs(a[1] - b[1]) <= tolerance;
}

export const tenths = (value: number) => Math.round(value * 10);

export type CityData = { returned: number[]; daily_rain_mm: number[]; daily_max_c: number[] };
export type BarangayData = {
	lat: number;
	lon: number;
	daily_rain_tenths_mm: number[];
	daily_max_tenths_c: number[];
};

export function citySeries(place: Place, data: CityData): Series {
	return {
		place,
		center: [data.returned[0], data.returned[1]],
		rain: data.daily_rain_mm.map(tenths),
		highs: data.daily_max_c.map(tenths),
	};
}

export function barangaySeries(place: Place, data: BarangayData): Series {
	return {
		place,
		center: [data.lat, data.lon],
		rain: data.daily_rain_tenths_mm,
		highs: data.daily_max_tenths_c,
	};
}

function sum(values: number[]) {
	return values.reduce((a, b) => a + b, 0);
}

function peak(values: number[], scale: number): Peak {
	const max = Math.max(...values);
	return { value: max / scale, indices: values.flatMap((v, i) => (v === max ? [i] : [])) };
}

function spell(rainy: boolean[], wet: boolean): Peak {
	const best: Peak = { value: 0, indices: [] };
	let length = 0;
	for (const [day, status] of rainy.entries()) {
		if (status !== wet) {
			length = 0;
			continue;
		}
		length++;
		if (length > best.value) {
			best.value = length;
			best.indices = [];
		}
		if (length === best.value) best.indices.push(day - length + 1);
	}
	return best;
}

function localPeak(members: Series[], key: "rain" | "highs"): LocalPeak {
	const peaks = members.map((member) => peak(member[key], 10));
	const value = Math.max(...peaks.map((p) => p.value));
	return {
		value,
		records: peaks.flatMap((p, i) =>
			p.value === value ? [{ place: members[i].place, indices: p.indices }] : [],
		),
	};
}

function localRecords(members: Series[]) {
	const total = peak(
		members.map((m) => sum(m.rain)),
		10,
	);
	return {
		count: members.length,
		hottestDay: localPeak(members, "highs"),
		wettestDay: localPeak(members, "rain"),
		wettestTotal: { value: total.value, places: total.indices.map((i) => members[i].place) },
	};
}

function matches(
	place: Place,
	members: Series[],
	pool: Series[],
	rain: number[],
	highs: number[],
): Twin[][] {
	const n = members.length;
	const own = place.level === "Bgy" ? place.parent : place.psgc;
	const grid = place.level === "Prov" ? null : members[0].center;
	const candidates = pool.filter(
		(s) => s.place.psgc !== own && (grid === null || !sameGrid(s.center, grid)),
	);
	return rain.map((amount, day) => {
		let best = Infinity;
		let ties: Twin[] = [];
		for (const candidate of candidates) {
			const r = candidate.rain[day],
				h = candidate.highs[day];
			if (r >= 10 !== amount >= 10 * n) continue;
			const dr = r * n - amount,
				dh = h * n - highs[day];
			if (Math.abs(dr) > 50 * n || Math.abs(dh) > 20 * n) continue;
			// Equivalent to squared distances scaled by 5 mm and 2 °C,
			// multiplied through by a common denominator to preserve ties.
			const score = (dr * 2) ** 2 + (dh * 5) ** 2;
			if (score > best) continue;
			if (score < best) {
				best = score;
				ties = [];
			}
			ties.push({ place: candidate.place, rain: r / 10, high: h / 10 });
		}
		return ties;
	});
}

export function calculate(
	place: Place,
	members: Series[],
	hourly: number[][],
	pool: Series[],
): Omit<Recap, "floods"> {
	const n = members.length;
	if (
		!n ||
		hourly.length !== n ||
		hourly.some((row) => row.length !== days * 24) ||
		members.some((m) => m.rain.length !== days || m.highs.length !== days)
	)
		throw new Error("Incomplete weather series.");
	const scale = n * 10;
	const mean = (total: number) => total / scale;
	const rain = Array<number>(days).fill(0);
	const highs = Array<number>(days).fill(0);
	for (const member of members) {
		for (let day = 0; day < days; day++) {
			rain[day] += member.rain[day];
			highs[day] += member.highs[day];
		}
	}
	const rainy = rain.map((r) => r >= scale);
	let offset = 0;
	const monthly = monthLengths.map((length) => {
		const start = offset;
		offset += length;
		return sum(rain.slice(start, offset));
	});
	const commute: Record<number, number> = {};
	for (const start of starts) {
		let count = 0;
		for (let day = 0; day < days; day++) {
			if (weekday(day) === 0 || weekday(day) === 6) continue;
			// Each timestamp measures the preceding hour.
			const i = day * 24 + start + 1;
			if (hourly.reduce((s, row) => s + row[i] + row[i + 1], 0) >= scale) count++;
		}
		commute[start] = count;
	}
	return {
		place,
		model: place.level === "Bgy" ? "ecmwf_ifs" : "best_match",
		rain: rain.map(mean),
		highs: highs.map(mean),
		total: mean(sum(rain)),
		rainyDays: rainy.filter(Boolean).length,
		rainySaturdays: rainy.filter((wet, i) => wet && weekday(i) === 6).length,
		wettestDay: peak(rain, scale),
		hottestDay: peak(highs, scale),
		wettestMonth: peak(monthly.slice(0, 11), scale),
		wettestPair: peak(
			rain.slice(1).map((r, i) => r + rain[i]),
			scale,
		),
		january: mean(monthly[0]),
		monthly: monthly.map(mean),
		wetSpell: spell(rainy, true),
		drySpell: spell(rainy, false),
		commute,
		twins: matches(place, members, pool, rain, highs),
		province: place.level === "Prov" ? localRecords(members) : null,
	};
}
