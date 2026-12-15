import { chromium } from "playwright";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
const phase = process.argv[2];
const dir = ".local/review/";
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
	for (const width of [1440, 390]) {
		const page = await browser.newPage({
			viewport: { width, height: width === 390 ? 844 : 900 },
			reducedMotion: "reduce",
		});
		await page.addInitScript(() => {
			localStorage.measure = "no";
			sessionStorage.variant = "A";
		});
		for (const path of ["", "pricing", "early-access", "demo"]) {
			await page.goto(
				"http://127.0.0.1:" + (process.argv[3] || 3200) + "/" + path,
			);
			await page.waitForSelector("main section");
			await page.evaluate(() => document.fonts.ready);
			const file = dir + phase + "-" + width + "-" + (path || "home");
			if (!path) {
				await page
					.getByRole("button", { name: "Play The last eclipse" })
					.click();
				await page.waitForFunction(
					() => document.querySelector("dialog video").currentTime > 0,
				);
				await page.keyboard.press("Escape");
				if (width === 390) {
					await page.getByRole("button", { name: "Menu" }).click();
					await page.locator("nav").waitFor();
					await page.getByRole("button", { name: "Menu" }).click();
				}
				await page.mouse.move(0, 0);
			}
			if (await page.evaluate(() => document.body.scrollWidth > innerWidth))
				throw Error("Overflow");

			await sharp(
				await page.screenshot({ path: file + ".png", timeout: 90000 }),
			)
				.resize(width === 390 ? 270 : 700)
				.png()
				.toFile(file + "-small.png");
			console.log(
				path,
				width,
				await page.evaluate(() => document.body.scrollWidth),
			);
		}
		await page.close();
	}
} finally {
	await browser.close();
}
