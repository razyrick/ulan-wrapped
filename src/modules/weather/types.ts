import type { Place } from "../places/types";

// Day and month indices start at zero. Pairs and spells list start days.
export type Peak = { value: number; indices: number[] };
export type Twin = { place: Place; rain: number; high: number };
export type LocalPeak = { value: number; records: { place: Place; indices: number[] }[] };
export type Flood = {
	date: string;
	location: string;
	observations: {
		source: string;
		url: string;
		page?: number;
		status?: string;
		details?: string;
	}[];
};

export type Recap = {
	place: Place;
	model: "best_match" | "ecmwf_ifs";
	rain: number[];
	highs: number[];
	total: number;
	rainyDays: number;
	rainySaturdays: number;
	wettestDay: Peak;
	hottestDay: Peak;
	wettestMonth: Peak;
	wettestPair: Peak;
	january: number;
	monthly: number[];
	wetSpell: Peak;
	drySpell: Peak;
	commute: Record<number, number>;
	twins: Twin[][];
	floods: Flood[];
	province: {
		count: number;
		wettestDay: LocalPeak;
		hottestDay: LocalPeak;
		wettestTotal: { value: number; places: Place[] };
	} | null;
};
