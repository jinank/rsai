import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, renameSync } from "node:fs";
import { resolve } from "node:path";
import sharp from "sharp";
import { styles, type Film } from "./schema";
export async function render(
	m: Film,
	out: string,
	progress: (n: number) => void,
) {
	const cwd = mkdtempSync(".local/render-");
	function run(cmd: string, ...args: string[]) {
		return execFileSync(cmd, ["-v", "error", ...args], {
			cwd,
			timeout: 90000,
			windowsHide: true,
			encoding: "utf8",
		});
	}
	try {
		for (const [i, line] of m.scenes.entries()) {
			writeFileSync(cwd + "/speech.txt", line);
			const words = line.split(/ +/).flatMap((w) => w.match(/.{1,15}/g) ?? []);
			const rows = [""];
			for (const w of words) {
				if (rows.at(-1)!.length + w.length > 16) rows.push("");
				rows[rows.length - 1] += w + " ";
			}
			const svg = `<svg width="900" height="1600" xmlns="http://www.w3.org/2000/svg"><g font-family="Arial, sans-serif" font-size="58" font-weight="bold" text-anchor="middle">${rows.map((s, j) => `<text x="450" y="${1300 - (rows.length - 1 - j) * 70}" fill="${j === 0 ? "#ffdc86" : "white"}" stroke="#090919" stroke-width="7" paint-order="stroke">${s}</text>`).join("")}</g></svg>`;
			await sharp(
				"public/" + styles[(styles.indexOf(m.style) + i) % 3] + ".jpg",
			)
				.composite([{ input: Buffer.from(svg) }])
				.png()
				.toFile(cwd + "/frame.png");
			run(
				"ffmpeg",
				"-y",
				"-i",
				"frame.png",
				"-f",
				"lavfi",
				"-i",
				"flite=textfile=speech.txt:voice=" + m.voice,
				"-vf",
				"scale=2160:-1,zoompan=z='1+on*0.00055':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=300:s=1080x1920:fps=30,fade=in:0:12,fade=out:285:15",
				"-af",
				"adelay=600:all=1,apad",
				"-t",
				"10",
				"-c:v",
				"libx264",
				"-threads",
				"4",
				"-preset",
				"ultrafast",
				"-crf",
				"21",
				"-pix_fmt",
				"yuv420p",
				"-c:a",
				"aac",
				"-ar",
				"44100",
				i + ".mp4",
			);
			progress(30 * (i + 1));
		}
		writeFileSync(cwd + "/list", "file 0.mp4\nfile 1.mp4\nfile 2.mp4");
		run(
			"ffmpeg",
			"-f",
			"concat",
			"-i",
			"list",
			"-c",
			"copy",
			"-movflags",
			"+faststart",
			"film.mp4",
		);
		const probe = JSON.parse(
			run("ffprobe", "-show_streams", "-of", "json", "film.mp4"),
		);
		const [v, a] = probe.streams;
		if (
			v.width !== 1080 ||
			v.height !== 1920 ||
			v.codec_name !== "h264" ||
			a.codec_name !== "aac" ||
			!(Number(v.duration) >= 29.9)
		)
			throw Error("Invalid export");
		renameSync(cwd + "/film.mp4", resolve(out));
	} finally {
		rmSync(cwd, { recursive: true, force: true });
	}
}
