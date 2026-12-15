import { chromium } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
async function check() {
	const browser = await chromium.launch({ channel: "chrome" });
	try {
		const baseURL = "http://127.0.0.1:3101";
		const p = await browser.newPage({ baseURL });
		p.on("pageerror", console.error);
		await p.goto("/");
		await p.waitForTimeout(900);
		await sharp(await p.screenshot())
			.resize(680)
			.png()
			.toFile(".local/home.png");
		await p.setViewportSize({ width: 390, height: 844 });
		assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
		const click = (name: string) =>
			p.getByText(name, { exact: true }).first().click();
		await click("Create your first video");
		const email = crypto.randomUUID() + "@example.test";
		const auth = async () => {
			await p.getByLabel("Email").fill(email);
			await p.getByLabel("Password").fill("Localtest12345");
		};
		await auth();
		await p.getByLabel("Workspace name").fill("Stories");
		await click("Create workspace");
		await p.getByLabel("Story title").fill("Beyond the stars");
		await click("Boreal");
		await p.locator("select").selectOption("rms");
		await click("Review script");
		await p.getByLabel("Scene 2").fill("An ocean of stars waited.");
		await click("Generate video");
		await p.getByText("9 credits").waitFor();
		await p.getByText("Download MP4").waitFor({ timeout: 350000 });
		await p.locator("video").evaluate(async (v: HTMLVideoElement) => {
			v.muted = true;
			await v.play();
		});
		const url = await p.locator("video").getAttribute("src");
		const d = p.waitForEvent("download");
		await click("Download MP4");
		await (await d).saveAs(".local/download.mp4");
		await click("Sign out");
		await click("Sign in");
		await auth();
		await p.getByRole("button", { name: "Sign in" }).click();
		await p.getByText("Beyond the stars").waitFor();
		const other = await browser.newContext({ baseURL });
		assert.equal((await other.request.get(url!)).status(), 401);
		assert.ok(
			(
				await other.request.post("/api", {
					headers: { Origin: baseURL },
					data: {
						action: "signup",
						email: "other" + email,
						password: "Testing12345",
						name: "Other",
					},
				})
			).ok(),
		);
		assert.equal((await other.request.get(url!)).status(), 404);
		console.log("Passed browser workflow");
	} finally {
		await browser.close();
	}
}
check();

