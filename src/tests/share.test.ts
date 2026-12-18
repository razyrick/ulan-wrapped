import { slideCard } from "../modules/share/slideCard";
import type { Recap } from "../modules/weather/types";
import { expect, test } from "vitest";
import { shareCard } from "../modules/share/card";
import type { Place } from "../modules/places/types";

const place: Place = {
	name: "Sample",
	context: "Example City",
	level: "Bgy",
	psgc: "0000000001",
	parent: null,
	available: true,
};
const recap = {
	place,
	model: "ecmwf_ifs" as const,
	total: 1234.5,
	rain: Array(351).fill(0),
	rainyDays: 122,
	hottestDay: { value: 32, indices: [10, 11] },
	wettestDay: { value: 51.2, indices: [40] },
	wetSpell: { value: 6, indices: [50] },
	commute: { 7: 9876 },
	birthday: "March 23",
	twins: [[{ place: { ...place, name: "Unselected" }, rain: 7, high: 30 }]],
};

test("recap card allows only public statistics, dates and attribution", () => {
	const card = shareCard(recap, "en");
	expect(card).toEqual({
		title: "Sample",
		subtitle: "Example City",
		twin: false,
		signature: expect.any(Array),
		rows: [
			["Total rainfall", "1,234.5 mm"],
			["Rainy days", "122 / 351"],
			["Hottest · Jan 11, Jan 12", "32°C"],
			["Wettest · Feb 10", "51.2 mm"],
			["Rainy streak", "6 days"],
		],
		period: "Jan 1 – Dec 17, 2026",
		credit: "Estimates by Open-Meteo · CC BY 4.0",
		model: "ECMWF IFS",
	});
});

test("Filipino twin card includes only the selected pair, without the birthday or trip", () => {
	const local = { place, high: 30, rain: 6, birthday: "March 23" };
	const selected = {
		place: { ...place, name: "Selected", context: "Example Province" },
		high: 31,
		rain: 7,
	};
	const card = shareCard(recap, "fil", [local, selected]);
	expect(card.signature).toBeNull();
	expect(card.rows).toEqual([
		["Sample, Example City", "30°C · 6 mm"],
		["Selected, Example Province", "31°C · 7 mm"],
	]);
	expect(card.period).toBe("Ene 1 – Dis 17, 2026");
	expect(card.credit).toBe("Tantiya ng Open-Meteo · CC BY 4.0");
	expect(card.model).toBe("ECMWF IFS / Best Match");
	expect(JSON.stringify(card)).not.toMatch(/March 23|9876|Unselected|birthday|commute|0000000001/);
});

test("signature runs clockwise, with a longer ray for each increase in rainy-day rainfall", () => {
	const rain = [0, 0.999, 1, 8, 95, ...Array(346).fill(0)];
	const { signature } = shareCard({ ...recap, rain }, "fil");
	expect(signature).toHaveLength(351);
	if (!signature) throw new Error("Missing signature");
	expect(signature.map((ray) => ray.wet).slice(0, 5)).toEqual([false, false, true, true, true]);
	expect(signature[0].angle).toBe(0);
	expect(signature[350].angle).toBeCloseTo((360 * 350) / 351);
	expect(new Set(signature.map((ray) => ray.angle)).size).toBe(351);
	expect(signature[0].radius).toBe(signature[1].radius);
	for (const i of [2, 3, 4]) expect(signature[i].radius).toBeGreaterThan(signature[i - 1].radius);
	const changed = { ...recap, rain, birthday: "June 5", commute: {} };
	expect(signature).toEqual(shareCard(changed, "en").signature);
});

test("twin comparison distinguishes equal highs, close rainfall and exact matches", () => {
	const a = { place, high: 30.7, rain: 3.4 };
	const b = { place, high: 30.7, rain: 3.5 };
	expect(shareCard(recap, "en", [a, b]).subtitle).toBe(
		"Same high of 30.7°C. Rainfall just 0.1 mm apart.",
	);
	expect(shareCard(recap, "en", [a, a]).subtitle).toBe("Same high. Same rainfall. An exact match.");
	expect(shareCard(recap, "fil", [a, { ...b, high: 31.2 }]).subtitle).toContain("0.5°C");
});

test("provincial averages retain tiny gaps and round half hundredths consistently", () => {
	const town = { place, high: 30, rain: 1 };
	expect(shareCard(recap, "en", [{ ...town, high: 30.025 }, town]).subtitle).toContain("0.03°C");
	expect(shareCard(recap, "fil", [{ ...town, rain: 1.002 }, town]).subtitle).toContain("<0.01 mm");
});

test("commute image reports count without exporting trip hours, birthdays or other matches", () => {
	const data = { ...recap, commute: { 7: 83, 17: 22 } } as unknown as Recap;
	const card = slideCard(data, "en", "commute", { am: 7, pm: 17 });
	expect(card.value).toContain("83");
	expect(card.value).toContain("22");
	expect(JSON.stringify(card)).not.toMatch(/March 23|Unselected|7 AM|5 PM|birthday|commute":|psgc/);
});

test("flood cards highlight site and date records, not days or source observations", () => {
	const data = {
		...recap,
		floods: ["2026-08-01", "2026-08-01", "2026-08-02"].map((date, i) => ({
			date,
			location: i === 1 ? "Market Street" : "Example Road",
			observations: [15, 16].map((page) => ({
				source: "ndrrmc",
				url: "https://example.org/20260807-Situational_Report_No._3_for_TC_SAMPLE.pdf",
				page,
			})),
		})),
	} as unknown as Recap;
	const card = slideCard(data, "en", "flood", {});
	expect(card.value).toBe("3");
	expect(card.subtitle).toBe("Reported flood incidents");
	expect(card.copy).toContain("location and date");
	expect(card.callout).toBe("Let's not forget flood control!");
	const fil = slideCard(data, "fil", "flood", {});
	expect(fil.value).toBe("3");
	expect(fil.subtitle).toBe("Naiulat na pagbaha");
	expect(fil.copy).toContain("lugar at petsa");
	expect(fil.callout).toBe("Huwag kalimutan ang pagkontrol sa baha!");
	expect(fil.copy).toContain("Hindi kumpleto");
	const single = slideCard({ ...data, floods: data.floods.slice(0, 1) }, "en", "flood", {});
	expect(single.value).toBe("1");
	expect(single.subtitle).toBe("Reported flood incident");
	expect(card.credit).toContain("NDRRMC SitRep #3 · 2026-08-07 · p. 15");
	expect(card.credit).not.toContain("+");
	expect(card.copy).toContain("incomplete");
	expect(JSON.stringify(card)).not.toMatch(/Open-Meteo|March 23|Unselected/);
});

test("flood credits retain every agency and count additional reports by URL", () => {
	const news = { source: "mmda", url: "https://www.dzrh.com.ph/post/example" };
	const pdf = {
		source: "dromic",
		url: "https://example.org/DSWD-DROMIC-Report-7-on-Sample-as-of-12-August-2026-6PM.pdf",
		page: 9,
	};
	const data = {
		...recap,
		floods: [{
			date: "2026-08-01",
			location: "Sample",
			observations: [news, pdf, pdf, { source: "ndrrmc", url: "https://example.org/other.pdf" }],
		}],
	} as unknown as Recap;
	const card = slideCard(data, "fil", "flood", {});
	expect(card.credit).toContain("DROMIC #7 · 12 Aug 2026 · p. 9");
	expect(card.credit).toContain("MMDA ayon sa balita");
	expect(card.credit).toContain("NDRRMC");
	expect(card.credit).toContain("+2");
	expect(card.copy).toContain("Hindi kumpleto");
	data.floods[0].observations = [news];
	expect(slideCard(data, "en", "flood", {}).credit).toContain("MMDA via dzrh.com.ph · 2026-08-01");
});

test("May report credits distinguish the publication date from the flood date", () => {
	const data = {
		...recap,
		floods: [{
			date: "2026-03-09",
			location: "Hagonoy",
			observations: [{
				source: "dromic",
				url: "https://example.org/DSWD-DROMIC-Report-2-on-Flooding-as-of-18-May-2026-6PM.pdf",
				page: 1,
			}],
		}],
	} as unknown as Recap;
	expect(slideCard(data, "en", "flood", {}).credit).toBe("DROMIC #2 · 18 May 2026 · p. 1");
});
