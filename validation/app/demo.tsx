import { useState, useRef } from "react";
import { Play, ArrowRight } from "lucide-react";
import { niches, titles, lines } from "./catalog";
import { track } from "./track";
export function captionFile(i: number, language: number) {
	const subtitles =
		"WEBVTT\n\n" +
		lines[language][i]
			.map(
				(line, j) =>
					"00:00:0" +
					j * 5 +
					".000 --> 00:00:" +
					((j + 1) * 5 + "").padStart(2, "0") +
					".000\n" +
					line,
			)
			.join("\n\n");
	return "data:text/vtt;charset=utf-8," + encodeURIComponent(subtitles);
}
export function Demo({ initial }: { initial: number }) {
	const [i, set] = useState(initial),
		[voice, speak] = useState(0),
		[language, lang] = useState(0),
		[length, time] = useState(1),
		[style, look] = useState(0),
		[frequency, schedule] = useState(0);
	const player = useRef<HTMLVideoElement>(null);
	const key = [i, voice, language, length, style].join("-");
	function select(
		name: string,
		options: readonly string[],
		value: number,
		change: (n: number) => void,
	) {
		return (
			<label>
				{name}
				<select
					value={value}
					onChange={(e) => {
						change(+e.target.value);
						track("ViewDemo", name);
					}}
				>
					{options.map((o, j) => (
						<option key={o} value={j}>
							{o}
						</option>
					))}
				</select>
			</label>
		);
	}
	return (
		<section id="demo">
			<div className="split">
				<div>
					<h2>Try the channel demo</h2>
					<p>
						Prerecorded examples with English narration. Try different captions,
						voices and looks. Nothing is generated or posted live.
					</p>
					<div className="grid sm:grid-cols-2 gap-x-4">
						{select("Content niche", niches, i, set)}
						{select(
							"Visual style",
							["Cinematic", "Noir", "Vintage"],
							style,
							look,
						)}
						{select("Caption language", ["English", "Spanish"], language, lang)}
						{select("Voice", ["Storyteller", "Documentary"], voice, speak)}
						{select(
							"Video duration",
							["5 seconds", "10 seconds"],
							length,
							time,
						)}
						{select(
							"Publishing frequency",
							["Daily", "Three per week", "Weekly"],
							frequency,
							schedule,
						)}
					</div>
					<p>
						Sample schedule /{" "}
						{["Every day", "Mon, Wed, Fri", "Friday"][frequency]} at 6 PM
					</p>
					<a className="accent" href={"/early-access?niche=" + niches[i]}>
						Join Early Access <ArrowRight />
					</a>
				</div>
				<video
					key={key}
					ref={player}
					controls
					playsInline
					preload="none"
					style={{ filter: ["none", "grayscale(1)", "sepia(.65)"][style] }}
					poster={"/" + i + ".jpg"}
					src={
						"/" + i + (voice ? "rms" : "slt") + ".mp4#t=0," + (length ? 10 : 5)
					}
					onPlay={() => {
						track("VideoPreviewPlayed", key);
						track("ViewDemo", niches[i]);
					}}
					onTimeUpdate={(e) => {
						const v = e.currentTarget;
						if (!length && v.currentTime >= 5) {
							v.pause();
							v.currentTime = 0;
						}
					}}
				>
					<track
						default
						kind="captions"
						srcLang={language ? "es" : "en"}
						src={captionFile(i, language)}
					/>
				</video>
			</div>
		</section>
	);
}
export function Gallery() {
	return (
		<section id="examples">
			<h2>Prerecorded sample films</h2>
			<div className="cards">
				{niches.map((n, i) => (
					<a
						href={"/demo?clip=" + i}
						className="poster"
						key={n}
						style={{ backgroundImage: "url(/" + i + ".jpg)" }}
					>
						<Play />
						<strong>{titles[i]}</strong>
						<span>{n} / 00:10</span>
					</a>
				))}
			</div>
		</section>
	);
}
