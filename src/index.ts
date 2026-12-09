enum Tag {
	None,
	Start,
	End,
}

export function render(
	template: string,
	data: Record<string, unknown>,
): string {
	let pos = 0;
	let output = "";
	do {
		const nextTag = getNextTag(template, pos);

		// Return if no tag is found.
		if (nextTag.pos == -1) {
			output += template.substring(pos);
			return output;
		}

		switch (nextTag.tag) {
			case Tag.Start:
				// Start
				output += template.substring(pos, nextTag.pos);
				break;
			case Tag.End:
				output += parse(template.substring(pos, nextTag.pos), data);
				// End
				break;
		}
		pos = nextTag.pos + 2;
	} while (pos < template.length);

	return output;
}

function parse(str: string, data: Record<string, unknown>): string {
	const parts = splitByPipe(str);
	const name = parts.shift();

	if (name === undefined) {
		return "";
	}

	const filtered = filter(getValue(name, data), parts);

	if (filtered.raw) {
		return filtered.value;
	}

	return escapeHtml(filtered.value);
}

function escapeHtml(str: string) {
	const htmlChars: Record<string, string> = {
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		'"': "&quot;",
		"'": "&#39;",
	};
	for (const key in htmlChars) {
		str = str.replaceAll(key, htmlChars[key]);
	}
	return str;
}

function getValue(name: string, data: Record<string, unknown>): string {
	const nameParts = name.split(".");

	return String(getNextValue(nameParts, data));
}

function filter(
	value: string,
	filters: string[],
): { value: string; raw: boolean } {
	let raw = false;
	if (filter.length === 0) {
		return { value, raw };
	}
	for (const filterPart of filters) {
		const filter = filterPart.toLowerCase().trim();
		switch (filter) {
			case "upper":
				value = value.toLocaleUpperCase();
				break;
			case "lower":
				value = value.toLocaleLowerCase();
				break;
			case "raw":
				raw = true;
				break;
			default:
				if (filter.startsWith("default:") && !value) {
					let str = filter.substring(8).trim();
					if (
						(str.startsWith('"') && str.endsWith('"')) ||
						(str.startsWith("'") && str.endsWith("'"))
					) {
						value = str.substring(1, str.length - 1);
					} else {
						value = str;
					}
				}
		}
	}

	return { value, raw };
}

export function splitByPipe(str: string): string[] {
	const parts: string[] = [];

	let last: number = 0;
	let quoted: boolean = false;
	for (let i = 0; i < str.length; i++) {
		const ch = str[i];
		if (ch == '"' || ch == "'") {
			quoted = !quoted;
		} else if (ch == "|" && !quoted) {
			parts.push(str.substring(last, i).trim());
			last = i + 1;
		}
	}
	parts.push(str.substring(last).trim());

	return parts;
}

function getNextValue(
	nameParts: string[],
	data: Record<string, unknown>,
): unknown {
	const key = nameParts.shift();
	if (typeof key === "string" && data.hasOwnProperty(key)) {
		const newData = data[key];
		if (nameParts.length === 0) {
			return newData;
		}
		if (newData !== null && typeof newData === "object") {
			return getNextValue(nameParts, newData as Record<string, unknown>);
		}
	}
	return "";
}

function getNextTag(template: string, pos: number): { pos: number; tag: Tag } {
	const start = template.indexOf("{{", pos);
	const end = template.indexOf("}}", pos);
	let nextPos: number = -1;
	let tag: Tag = Tag.None;
	if (start > -1 || end > -1) {
		if (start < end) {
			if (start > -1) {
				nextPos = start;
				tag = Tag.Start;
			} else {
				nextPos = end;
				tag = Tag.End;
			}
		} else {
			if (end > -1) {
				nextPos = end;
				tag = Tag.End;
			} else {
				nextPos = start;
				tag = Tag.Start;
			}
		}
	}
	return { pos: nextPos, tag };
}
