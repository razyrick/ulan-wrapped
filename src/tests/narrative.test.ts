import { expect, test } from "vitest";
import { storyText } from "../modules/story/format";
import { rainStory } from "../modules/story/narrative";

const recap = {
	total: 1500,
	wettestMonth: { value: 400, indices: [6] },
	wettestDay: { value: 64.25, indices: [34] },
	rainySaturdays: 32,
};

test("the month share uses all rainfall and a millimetre is a litre per square metre", () => {
	const story = rainStory(recap, "en");
	expect(story.month).toContain("27%");
	expect(story.month).toContain("400 mm");
	expect(story.day).toContain("64.25 L");
	expect(story.laundry).toContain("18");
});

test("tied months each get their own share and tied dates stay visible", () => {
	const story = rainStory(
		{
			...recap,
			wettestMonth: { value: 300, indices: [5, 6] },
			wettestDay: { value: 90, indices: [34, 35] },
		},
		"fil",
	);
	expect(story.month).toContain("20%");
	expect(story.month).toContain("bawat");
	expect(story.day).toContain("Pebrero 4, Pebrero 5");
	expect(story.day).toContain("90 L");
});

test("a rainless edition has no percentage and every Saturday stays below 1 mm", () => {
	const story = rainStory(
		{
			total: 0,
			wettestMonth: { value: 0, indices: [0, 1] },
			wettestDay: { value: 0, indices: [0, 1] },
			rainySaturdays: 0,
		},
		"en",
	);
	expect(story.month).not.toContain("%");
	expect(story.month).toContain("0 mm");
	expect(story.laundry).toContain("50");
});

test.each(["en", "fil"] as const)("dry days never round up to the wet threshold in %s", (lang) => {
	const { mm } = storyText(lang);
	expect(mm(0.994)).toBe("0.99 mm");
	expect(mm(0.99545)).toBe("<1 mm");
	expect(mm(1)).toBe("1 mm");
	expect(mm(1.01)).toBe("1.01 mm");
});
