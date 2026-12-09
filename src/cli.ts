import { render } from "./index.js";

async function main(): Promise<void> {
	const template =
		'Hi {{ user.name | upper }}, you have {{ count | default:"0" }} new {{ thing }}.';
	const data = { user: { name: "Ada" }, thing: "<b>messages</b>" };

	const output = render(template, data);
	process.stdout.write(`${output}\n`);
}

main().catch((err: unknown) => {
	console.error(err instanceof Error ? err.message : err);
	process.exit(1);
});
