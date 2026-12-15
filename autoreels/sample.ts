import { mkdirSync } from "node:fs";
import { styles } from "./packages/schema";
import { landscape } from "./packages/art";
import { render } from "./packages/render";
async function sample() {
	mkdirSync("public", { recursive: true });
	mkdirSync(".local", { recursive: true });
	for (const [i, s] of styles.entries())
		await landscape(i, "public/" + s + ".jpg");
	await render(
		{
			title: "The last eclipse",
			style: "Eclipse",
			voice: "slt",
			scenes: [
				"The last eclipse began at midnight.",
				"At dawn the sun rose twice.",
				"One for Earth. One for the world behind it.",
			],
		},
		"public/eclipse.mp4",
		console.log,
	);
}
sample();
