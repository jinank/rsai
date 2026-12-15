import { connect } from "./packages/db";
import { film } from "./packages/schema";
import { render } from "./packages/render";
import { statSync } from "node:fs";
const { db, finish } = connect();
async function tick() {
	const stale = Date.now() - 450000;
	for (const r of db
		.prepare(
			"SELECT id,attempt FROM jobs WHERE status='Rendering' AND attempt>=2 AND started<?",
		)
		.all(stale))
		finish(String(r.id), 2, 0);
	const job = db
		.prepare(
			"UPDATE jobs SET status='Rendering',progress=5,started=?,attempt=attempt+1 WHERE id=(SELECT id FROM jobs WHERE status='Queued' OR (status='Rendering' AND started<? AND attempt<2) ORDER BY rowid LIMIT 1) RETURNING *",
		)
		.get(Date.now(), stale);
	if (!job) return;
	const id = String(job.id),
		file = ".local/" + id + ".mp4";
	try {
		await render(film.parse(JSON.parse(String(job.manifest))), file, (n) =>
			db
				.prepare("UPDATE jobs SET progress=? WHERE id=? AND attempt=?")
				.run(n, id, job.attempt),
		);
		finish(id, Number(job.attempt), statSync(file).size);
	} catch (e) {
		console.error(id, e);
		finish(id, Number(job.attempt), 0);
	}
}
async function loop() {
	await tick();
	setTimeout(loop, 750);
}
loop();
