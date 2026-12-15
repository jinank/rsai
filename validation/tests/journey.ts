import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { readFileSync, mkdirSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import sharp from "sharp";
import { setTimeout as pause } from "node:timers/promises";
async function run() {
	const key = crypto.randomUUID(),
		baseURL = "http://127.0.0.1:3287";
	mkdirSync(".local", { recursive: true });
	const server = spawn(
		process.execPath,
		[
			"node_modules/next/dist/bin/next",
			"start",
			"-H",
			"127.0.0.1",
			"-p",
			"3287",
		],
		{
			stdio: "inherit",
			env: {
				...process.env,
				LOCAL_PREVIEW: "1",
				PREVIEW_DB: ".local/test-" + key,
				SITE_URL: baseURL,
				ADMIN_PASSWORD: key,
				BETA_ENABLED: "false",
			},
		},
	);
	try {
		for (let n = 0; n < 20; n++) {
			if (server.exitCode !== null) throw Error("Server exited");
			if (
				await fetch(baseURL)
					.then((r) => r.ok)
					.catch(e=>{console.log(String(e.cause));return false})
			)
				break;
			await pause(500);
		}
		const browser = await chromium.launch({ channel: "chrome" });
		try {
			const p = await browser.newPage({ baseURL });
			p.setDefaultTimeout(60000);p.on('console',m=>console.log(m.text().slice(0,120)));
			p.on("pageerror", console.error);
			p.on("response", (r) => {
				if (r.status() >= 400) console.log(r.status(), r.url());
			});
			const click = (name: string) =>
				p.getByText(name, { exact: true }).first().click();
			const api = (data: object) =>
				p.request.post("/api", { headers: { Origin: baseURL }, data });
			await p.goto(
				"/ai-youtube-shorts-generator?utm_source=meta&utm_campaign=first&fbclid=abc",
			);
			console.log(p.url(),(await p.locator('body').innerText()).slice(0,350));await click("Allow");
			await p.goto("/");
			await p.waitForTimeout(700);
			await sharp(await p.screenshot())
				.resize(720)
				.png()
				.toFile(".local/home.png");
			await p.setViewportSize({ width: 390, height: 844 });
			assert.ok(
				await p.evaluate(() => document.body.scrollWidth <= innerWidth),
			);
			await p.goto("/demo?clip=2");
			await p.getByLabel("Caption language").selectOption("1");
			await p.locator("video").evaluate(async (v: HTMLVideoElement) => {
				v.muted = true;
				await v.play();
			});
			await p.goto("/pricing?utm_source=google&utm_campaign=second&gclid=test");
			await p.waitForTimeout(500);
			await click("Choose Creator");
			await p.getByLabel("Email address").fill("test@example.test");
			const before = new Set(readdirSync(".local"));
			await p.getByRole("checkbox").check();
			await p.getByRole("button", { name: "Join Early Access" }).click();
			await p.waitForURL("**/thank-you");
			for (const label of [
				"Preferred niche",
				"Preferred platform",
				"Creator experience",
				"Interested in a paid beta?",
			])
				await p.getByLabel(label).selectOption({ index: 1 });
			await click("Save preferences");
			await p.getByText("Preferences saved.", { exact: false }).waitFor();
			assert.equal(
				(await api({ action: "admin", key: "wrong" })).status(),
				403,
			);
			assert.equal(
				(
					await api({
						action: "event",
						kind: "PaidBetaPurchase",
						id: key,
						visitor: key,
						variant: "A",
						detail: "",
					})
				).status(),
				400,
			);
			assert.equal((await api({ action: "checkout" })).status(), 400);
			const duplicate = {
				action: "join",
				email: "TEST@example.test",
				plan: "Starter",
				website: "",
				updates: false,
				variant: "A",
			};
			assert.ok((await (await api(duplicate)).json()).existing);
			assert.equal((await api({ ...duplicate, website: "bot" })).status(), 400);
			await p.goto("/admin");
			await p.getByLabel("Administrator password").fill(key);
			await click("View report");
			await p.getByText("second · 1").waitFor();
			await p.getByLabel("campaign").fill("second");
			await p.getByLabel("clicks").fill("5");
			await p.getByLabel("amount").fill("10");
			await click("Add spend");
			await p.getByText("$2.00", { exact: true }).waitFor();
			const file = p.waitForEvent("download");
			await click("Export CSV");
			assert.match(
				readFileSync(await (await file).path(), "utf8"),
				/test@example.test/,
			);
			const report = async () => (await api({ action: "admin", key })).json();
			const d = await report();
			assert.equal(d.leads.length, 1);
			const [l] = d.leads;
			assert.equal(l.first_touch.utm_campaign, "first");
			assert.equal(l.first_touch.fbclid, "abc");
			assert.equal(l.last_touch.utm_campaign, "second");
			assert.equal(l.last_touch.gclid, "test");
			assert.equal(l.plan, "Creator");
			assert.equal(l.profile.beta, "Yes");
			assert.ok(l.sent && l.updates);
			assert.equal(+d.visitors, 1);
			assert.equal(+d.purchases, 0);
			const lead = readdirSync(".local").find(f=>f.endsWith(".txt")&&!before.has(f))?.slice(0,-4);assert.ok(lead);
			const token = readFileSync(".local/" + lead + ".txt", "utf8").split(
				"#",
			)[1];
			await p.goto("/unsubscribe#" + token);
			await p.getByRole("button", { name: "Unsubscribe" }).click();
			await p.getByText("You’ve unsubscribed from updates.").waitFor();
			assert.equal((await report()).leads[0].updates, false);
			await p.goto("/early-access");
			await click("Cookie preferences");
			await click("Decline");
			await p.waitForFunction(() => localStorage.measure === "no");
			await p.getByLabel("Email address").fill("private@example.test");
			await p.getByLabel("Preferred plan").selectOption("Pro");
			await p.getByRole("button", { name: "Join Early Access" }).click();
			await p.waitForURL("**/thank-you");
			assert.equal((await report()).leads[0].first_touch, null);
			console.log("Journey passed");
		} finally {
			await browser.close();
		}
	} finally {
		server.kill();
	}
}
run();


