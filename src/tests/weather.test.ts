import { expect, test } from "vitest";
import { calculate, citySeries, barangaySeries } from "../modules/weather/calculate";
import type { Place } from "../modules/places/types";

const province: Place = {
	psgc: "0000000000",
	name: "Province",
	parent: null,
	available: true,
	context: "",
	level: "Prov",
};
const days = (n = 0) => Array<number>(351).fill(n);
const hours = () => Array<number>(351 * 24).fill(0);
function town(n: number) {
	const place: Place = {
		...province,
		level: "Mun",
		parent: province.psgc,
		psgc: String(n).padStart(10, "0"),
	};
	return citySeries(place, { returned: [10, n], daily_rain_mm: days(), daily_max_c: days(30) });
}

test("barangay rain and highs in tenths, complete months, streaks and adjacent ties", () => {
	const place: Place = { ...province, level: "Bgy", parent: town(1).place.psgc };
	const rain = days();
	rain.splice(0, 6, 9, 10, 15, 0, 10, 15);
	rain.fill(15, 349);
	const hourly = hours();
	hourly[6] = 9;
	hourly[7] = 1;
	hourly[24 * 2 + 6] = 20; // Saturday
	hourly[24 * 3 + 6] = 20; // Sunday
	hourly[24 * 350 + 22] = 10;
	const series = barangaySeries(place, {
		lat: 10,
		lon: 2,
		daily_max_tenths_c: days(321),
		daily_rain_tenths_mm: rain,
	});
	const result = calculate(place, [series], [hourly], []);
	expect(result.highs[0]).toBe(32.1);
	expect(result.rainyDays).toBe(6);
	expect(result.rainySaturdays).toBe(1);
	expect(result.wetSpell).toEqual({ value: 2, indices: [1, 4, 349] });
	expect(result.drySpell).toEqual({ value: 343, indices: [6] });
	expect(result.january).toBe(5.9);
	expect(result.total).toBe(8.9);
	expect(result.wettestPair).toEqual({ value: 3, indices: [349] });
	expect(result.wettestDay.indices).toEqual([2, 5, 349, 350]);
	expect(result.commute).toEqual({
		5: 1,
		6: 0,
		7: 0,
		8: 0,
		9: 0,
		15: 0,
		16: 0,
		17: 0,
		18: 0,
		19: 0,
		20: 1,
	});
	expect(result.twins).toHaveLength(351);
});

test("provincial mean preserves thresholds, ties and local records", () => {
	const a = town(1),
		b = town(2);
	a.rain.splice(0, 4, 1, 19, 1, 19);
	b.rain.splice(0, 4, 18, 1, 18, 1);
	a.highs[0] = b.highs[1] = 340;
	a.rain[350] = b.rain[350] = 100;
	const hourly = hours();
	hourly[6] = 19;
	hourly[24 + 6] = 20;
	const result = calculate(province, [a, b], [hourly, hours()], []);
	expect(result.rain.slice(0, 4)).toEqual([0.95, 1, 0.95, 1]);
	expect(result.rainyDays).toBe(3);
	expect(result.commute[5]).toBe(1);
	expect(result.hottestDay).toEqual({ value: 32, indices: [0, 1] });
	expect(result.wettestMonth).toEqual({ value: 3.9, indices: [0] });
	expect(result.monthly[11]).toBe(10);
	expect(result.province?.hottestDay.records).toEqual([
		{ place: a.place, indices: [0] },
		{ place: b.place, indices: [1] },
	]);
	expect(result.province?.wettestTotal).toEqual({ value: 14, places: [a.place] });
	expect(result.province?.wettestDay.records).toHaveLength(2);
	expect(() => calculate(province, [a, b], [hourly], [])).toThrow();
});

test("birthday pool excludes parent and shared grid, retains equally near matches and enforces limits", () => {
	const [parent, grid, warm, wet, dry, far, cold] = [1, 2, 3, 4, 5, 6, 7].map(town);
	const place: Place = { ...province, level: "Bgy", parent: parent.place.psgc };
	const own = barangaySeries(place, {
		lat: 10.00001,
		lon: 2,
		daily_max_tenths_c: days(300),
		daily_rain_tenths_mm: days(10),
	});
	parent.rain.fill(10);
	grid.rain.fill(10);
	warm.highs[0] = 320;
	warm.rain[0] = 10;
	wet.rain[0] = 60;
	dry.rain.fill(9);
	far.rain.fill(61);
	cold.rain.fill(10);
	cold.highs.fill(279);
	const result = calculate(place, [own], [hours()], [parent, grid, warm, wet, dry, far, cold]);
	expect(result.twins[0]).toEqual([
		{ place: warm.place, rain: 1, high: 32 },
		{ place: wet.place, rain: 6, high: 30 },
	]);
	expect(result.twins[350]).toEqual([]);
	expect(result.drySpell).toEqual({ value: 0, indices: [] });
	expect(result.wettestPair.indices).toHaveLength(350);
});

test("Best Match uses mm and Celsius, keeps only the closest qualifying other city and ends December 17", () => {
	const place = town(1).place;
	const rain = days();
	rain[58] = 0.3; // February 28
	rain[59] = 0.1; // March 1
	rain[60] = 0.2;
	rain[350] = 0.4;
	const own = citySeries(place, {
		returned: [11, 12],
		daily_rain_mm: rain,
		daily_max_c: days(29.9),
	});
	const nearest = town(2);
	const other = town(3);
	other.highs.fill(310);
	const result = calculate(place, [own], [hours()], [own, other, nearest]);
	expect(result.highs[0]).toBe(29.9);
	expect(result.monthly).toEqual([0, 0.3, 0.3, 0, 0, 0, 0, 0, 0, 0, 0, 0.4]);
	expect(result.wettestMonth).toEqual({ value: 0.3, indices: [1, 2] });
	expect(result.twins[350]).toEqual([{ place: nearest.place, rain: 0, high: 30 }]);
	expect(result.twins[351]).toBeUndefined();
	expect(result.province).toBeNull();
});

test("same grid across decimal rounding boundaries is excluded while distinct centers tie", () => {
	const place: Place = { ...province, level: "Bgy", parent: town(1).place.psgc };
	const own = barangaySeries(place, {
		lat: 10,
		lon: 119.88614654541016,
		daily_max_tenths_c: days(300),
		daily_rain_tenths_mm: days(),
	});
	const candidate = (id: number, lat: number, lon: number) =>
		citySeries(town(id).place, {
			returned: [lat, lon],
			daily_rain_mm: days(),
			daily_max_c: days(30),
		});
	const shared = candidate(2, 10, 119.88615);
	const north = candidate(3, 10.00003, 119.88615);
	const west = candidate(4, 10, 119.88612);
	const result = calculate(place, [own], [hours()], [shared, north, west]);
	expect(result.twins[0].map((twin) => twin.place)).toEqual([north.place, west.place]);
});
