import { describe, expect, it } from "vitest";
import { render, splitByPipe } from "../src/index.js";

describe("render", () => {
	it.each([
		{
			name: "example",
			template:
				'Hi {{ user.name | upper }}, you have {{ count | default:"0" }} new {{ thing }}.',
			data: { user: { name: "Ada" }, thing: "<b>messages</b>" },
			expected: "Hi ADA, you have 0 new &lt;b&gt;messages&lt;/b&gt;.",
		},
		{
			name: "raw",
			template:
				'Hi {{ user.name | lower }}, you have {{ count | default:"0" }} new {{ thing | raw }}.',
			data: { user: { name: "Ada" }, thing: "<b>messages</b>", count: 5 },
			expected: "Hi ada, you have 5 new <b>messages</b>.",
		},
		{
			name: "filters",
			template:
				'{{ user.title | raw | default:"Mr &" | upper | foo }} {{ {{ user.name.last }} }}, {{ user.name.first }}, how are you doing {{ time }}?',
			data: {
				user: { name: { first: "Sven", last: "Duva" } },
				time: "today",
				count: 5,
			},
			expected: "MR &  Duva, Sven, how are you doing today?",
		},
	])("$name", ({ template, data, expected }) => {
		expect(render(template, data)).toBe(expected);
	});
});

describe("splitByPipe", () => {
	it.each([
		{
			name: "simple",
			value: " usr.name | upper ",
			expected: ["usr.name", "upper"],
		},
		{
			name: "quoted",
			value: ' foobar | default:"foo|bar" ',
			expected: ["foobar", 'default:"foo|bar"'],
		},
	])("$name", ({ value, expected }) => {
		expect(splitByPipe(value)).toStrictEqual(expected);
	});
});
