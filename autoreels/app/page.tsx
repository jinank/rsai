"use client";
import { useState, useEffect, useRef } from "react";
import {
	ArrowUpRight,
	ArrowRight,
	Play,
	Layers,
	Plus,
	Download,
	Clapperboard,
	AudioLines,
	Film as Reel,
} from "lucide-react";
import { styles, draft, type Space, type Film } from "../packages/schema";
function Brand() {
	return (
		<a className="brand" href="/">
			<span>
				<Clapperboard size={21} />
			</span>
			AutoReels <small>AI</small>
		</a>
	);
}
const sections = [
	[
		"Features",
		"Write a three-scene story, choose a narrator and export a vertical MP4. Your workspace keeps every version for review.",
	],
	[
		"How it works",
		"01   Give your short a title.",
		"02   Pick a look and voice, then edit each scene.",
		"03   Render, review and download your film.",
	],
	[
		"Video templates",
		"Eclipse opens under a violet sky. Afterglow starts at sunset. Boreal leads with a turquoise moon. Each template cycles through all three landscapes.",
	],
	[
		"Use cases",
		"Try a fictional mystery, a bedtime story or a motivational vignette. Separate workspaces keep client drafts apart.",
	],
	[
		"Pricing",
		"The local preview includes 10 test credits per workspace. Each completed video uses one credit. Paid plans are coming soon.",
	],
	[
		"Blog",
		"Writing for a small screen",
		"Start with a question. Give your second scene a detail that changes the answer. End with one image the viewer can remember. Read each line aloud in under ten seconds.",
	],
	["Contact", "Reach the Rethinksoft team through our company website."],
	[
		"Privacy policy",
		"Draft for review · Account details, scripts and videos stay on this machine. Session cookies expire after one day.",
	],
	[
		"Terms of service",
		"Draft for review · Use original material you have rights to. Review each film for accuracy and permissions before sharing.",
	],
	[
		"Refund policy",
		"Draft for review · This preview accepts no payments. Failed renders return the reserved credit.",
	],
];
function go(v: string) {
	location.hash = v;
}
export default function Page() {
	const [view, set] = useState(""),
		[spaces, save] = useState<Space[]>([]),
		[index, pick] = useState(0),
		[error, warn] = useState(""),
		[busy, lock] = useState(false);
	const [m, edit] = useState<Film>({
		title: "",
		scenes: [],
		style: "Eclipse",
		voice: "slt",
	});
	const dialog = useRef<HTMLDialogElement>(null),
		request = useRef("");
	const s = spaces[index];

	useEffect(() => {
		function route() {
			set(location.hash.slice(1));
			warn("");
			window.scrollTo(0, 0);
		}
		route();
		window.addEventListener("hashchange", route);
		return () => window.removeEventListener("hashchange", route);
	}, []);
	const privateView = ["studio", "create", "review", "space"].includes(view);
	useEffect(() => {
		if (!privateView) return;
		let active = true;
		async function refresh() {
			try {
				const r = await fetch("/api");
				if (!active) return;
				if (r.status === 401) return go("login");
				if (!r.ok) throw Error();
				const data = await r.json();
				if (active) save(data.spaces);
			} catch {
				warn("Workspace unavailable. Retrying…");
			}
		}
		refresh();
		const timer = setInterval(refresh, 2000);
		return () => {
			active = false;
			clearInterval(timer);
		};
	}, [privateView]);
	async function send(action: string, data: object = {}) {
		lock(true);
		warn("");
		try {
			const r = await fetch("/api", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ action, ...data }),
			});
			if (!r.ok) return warn((await r.json()).message);
			if (action === "logout") {
				save([]);
				pick(0);
				go("");
				return;
			}
			if (action !== "render") pick(0);
			save((await (await fetch("/api")).json()).spaces);
			go(action === "signup" ? "create" : "studio");
		} catch {
			warn("Could not reach the studio. Try again.");
		} finally {
			lock(false);
		}
	}
	const section = sections.find(
		(a) => a[0].toLowerCase().replaceAll(" ", "-") === view,
	);
	const links = sections.map(([title]) => (
		<a key={title} href={"#" + title.toLowerCase().replaceAll(" ", "-")}>
			{title}
		</a>
	));
	const cta = (
		<a className="primary" href="#signup">
			Create your first video <ArrowRight />
		</a>
	);
	const gallery = (
		<div className="looks">
			{styles.map((style) => (
				<div key={style} style={{ backgroundImage: "url(/" + style + ".jpg)" }}>
					{style}
				</div>
			))}
		</div>
	);
	return (
		<>
			<header>
				<Brand />
				{privateView ? (
					<>
						<a href="#studio">My videos</a>
						<button type="button" onClick={() => send("logout")}>
							Sign out
						</button>
					</>
				) : (
					<>
						<nav>
							{links.slice(0, 3)}
							{links[4]}
						</nav>
						<div className="row">
							<a href="#login">Sign in</a>
							<a className="primary" href="#signup">
								Get started <ArrowUpRight />
							</a>
						</div>
					</>
				)}
			</header>
			{error && <p role="alert">{error}</p>}
			{["login", "signup", "space"].includes(view) ? (
				<form
					className="panel"
					onSubmit={(e) => {
						e.preventDefault();
						send(view, Object.fromEntries(new FormData(e.currentTarget)));
					}}
				>
					<small>AutoReels • Local preview</small>
					<h2>
						{view === "login"
							? "Welcome back"
							: view === "space"
								? "New workspace"
								: "Create your account"}
					</h2>
					{view !== "space" && (
						<>
							<label>
								Email
								<input required name="email" type="email" />
							</label>
							<label>
								Password
								<input
									name="password"
									required
									minLength={10}
									maxLength={128}
									type="password"
									placeholder="10 characters or more"
								/>
							</label>
						</>
					)}
					{view !== "login" && (
						<label>
							Workspace name
							<input
								name="name"
								required
								maxLength={60}
								placeholder="My channel"
							/>
						</label>
					)}
					<button type="submit" disabled={busy} className="primary">
						{view === "login" ? "Sign in" : "Create workspace"}
						<ArrowRight />
					</button>
					<a
						href={
							view === "login"
								? "#signup"
								: view === "space"
									? "#studio"
									: "#login"
						}
					>
						{view === "login"
							? "Create an account"
							: view === "space"
								? "Back"
								: "Already registered? Sign in"}
					</a>
				</form>
			) : privateView ? (
				!s ? (
					<main>Loading workspace…</main>
				) : view === "studio" ? (
					<main>
						<div className="row">
							<select
								aria-label="Workspace"
								value={index}
								onChange={(e) => pick(+e.target.value)}
							>
								{spaces.map((a, i) => (
									<option key={a.id} value={i}>
										{a.name}
									</option>
								))}
							</select>
							<a href="#space">+ Workspace</a>
							<small>{s.balance} credits</small>
						</div>
						<h2>My videos</h2>
						<p>Development mode · Local narration and illustrated templates</p>
						<button
							type="button"
							className="primary"
							onClick={() => {
								edit({ ...m, title: "", scenes: [] });
								go("create");
							}}
						>
							<Plus /> Create video
						</button>
						{!s.jobs.length && <p>Your first short will appear here.</p>}
						<div className="grid">
							{s.jobs.map((j) => {
								const item: Film = JSON.parse(j.manifest),
									url = "/api?id=" + j.id;
								return (
									<article key={j.id}>
										<h3>{item.title}</h3>
										{j.status === "Ready" ? (
											<>
												<video controls playsInline src={url}>
													<track kind="captions" src={captions(item.scenes)} />
												</video>
												<a
													download="autoreels.mp4"
													className="primary"
													href={url}
												>
													<Download />
													Download MP4
												</a>
											</>
										) : j.status === "Failed" ? (
											<p>Render failed. Credit returned.</p>
										) : (
											<p>
												{j.status} · {j.progress}%
												<progress value={j.progress} max={100} />
											</p>
										)}
										<button
											type="button"
											onClick={() => {
												edit(item);
												request.current = crypto.randomUUID();
												go("review");
											}}
										>
											Edit scenes
										</button>
									</article>
								);
							})}
						</div>
					</main>
				) : (
					<form
						className="panel wide"
						onSubmit={(e) => {
							e.preventDefault();
							if (view === "create") {
								edit({ ...m, scenes: draft(m.title) });
								request.current = crypto.randomUUID();
								go("review");
							} else send("render", { ...m, id: request.current, space: s.id });
						}}
					>
						<small>
							{s.name} · {s.balance} credits
						</small>
						{view === "create" ? (
							<>
								<h2>Create a short</h2>
								<label>
									Story title
									<input
										required
										maxLength={65}
										value={m.title}
										onChange={(e) => edit({ ...m, title: e.target.value })}
										placeholder="The last eclipse"
									/>
								</label>
								Opening scene
								<div className="looks">
									{styles.map((style) => (
										<button
											type="button"
											aria-pressed={style === m.style}
											key={style}
											style={{ backgroundImage: "url(/" + style + ".jpg)" }}
											onClick={() => edit({ ...m, style })}
										>
											{style}
										</button>
									))}
								</div>
								<label>
									English narrator
									<select
										value={m.voice}
										onChange={(e) =>
											edit({ ...m, voice: e.target.value as Film["voice"] })
										}
									>
										<option value="slt">Storyteller</option>
										<option value="rms">Documentary</option>
									</select>
								</label>
							</>
						) : (
							<>
								<h2>Review scenes</h2>
								{m.scenes.map((line, i) => (
									<label key={["opening", "middle", "ending"][i]}>
										Scene {i + 1} · 10 seconds
										<input
											required
											maxLength={65}
											value={line}
											onChange={(e) =>
												edit({
													...m,
													scenes: m.scenes.map((v, k) =>
														k === i ? e.target.value : v,
													),
												})
											}
										/>
									</label>
								))}
								<a href="#create">Change style or voice</a>
							</>
						)}
						<p>
							Development sample · Fiction template · 9:16 · 30s
							<br />
							Local speech with scene captions · 1 test credit
						</p>
						<button
							type="submit"
							className="primary"
							disabled={busy || !s.balance}
						>
							{view === "create" ? "Review script" : "Generate video"}
							<ArrowRight />
						</button>
					</form>
				)
			) : section ? (
				<main>
					<h1>{section[0]}</h1>
					{section.slice(1).map((t) => (
						<p key={t}>{t}</p>
					))}
					{view === "video-templates" && gallery}
					{view === "contact" ? (
						<a href="https://rethinksoft.ai">Rethinksoft ↗</a>
					) : (
						cta
					)}
				</main>
			) : (
				<>
					<div className="hero">
						<div>
							<small className="tag">
								<AudioLines /> A Rethinksoft product
							</small>
							<h1>
								Your faceless
								<br />
								content channel.
								<br />
								<em>On autopilot.</em>
							</h1>
							<p>
								Turn a story into a narrated short with cinematic visuals and
								captions. Preview it, refine it and download in full HD.
							</p>
							<div className="row">
								{cta}
								<a className="secondary" href="#how-it-works">
									<Play /> See how it works
								</a>
							</div>
						</div>
						<div className="stage">
							<div className="poster left" />
							<div className="poster right" />
							<button
								type="button"
								className="poster center"
								aria-label="Play sample"
								onClick={() => {
									dialog.current?.showModal();
									dialog.current?.querySelector("video")?.play();
								}}
							>
								<span>
									<Play fill="white" />
								</span>
								<b>The last eclipse</b>
								<sub>FICTION　 /　 00:30</sub>
							</button>
						</div>
					</div>
					<dialog
						ref={dialog}
						onClose={() => dialog.current?.querySelector("video")?.pause()}
					>
						<button type="button" onClick={() => dialog.current?.close()}>
							Close ×
						</button>
						<video controls playsInline src="/eclipse.mp4">
							<track
								kind="captions"
								src={captions([
									"The last eclipse began at midnight.",
									"At dawn the sun rose twice.",
									"One for Earth. One for the world behind it.",
								])}
							/>
						</video>
					</dialog>
					<div className="strip">
						<small>Publishing coming soon</small> YouTube Shorts　 •　 Instagram
						Reels　 •　 TikTok　 •　 Facebook Reels
					</div>
					<main>
						<h2>How it works</h2>
						<div className="grid">
							{[Layers, AudioLines, Reel].map((Icon, i) => (
								<article key={sections[1][i + 1]}>
									<Icon />
									<p>{sections[1][i + 1]}</p>
								</article>
							))}
						</div>
						<h2>Choose your opening scene</h2>
						{gallery}
						<h2>From one story to a series</h2>
						<p>
							{sections[3][1]} AI research, recurring series and automatic
							scheduling are coming soon.
						</p>
						<h2>Pricing</h2>
						<p>{sections[4][1]}</p>
						<details>
							<summary>Can I publish directly?</summary>
							<p>
								Download your film and upload it manually. Social connections
								are coming soon.
							</p>
						</details>
						<details>
							<summary>How are samples created?</summary>
							<p>
								The development studio uses written templates, original
								illustrations and local text-to-speech.
							</p>
						</details>
						{cta}
					</main>
				</>
			)}
			<footer>{links}</footer>
		</>
	);
}

function captions(lines: string[]) {
	return (
		"data:text/vtt;charset=utf-8," +
		encodeURIComponent(
			"WEBVTT\n\n" +
				lines
					.map(
						(line, i) =>
							"00:00:" + i + "0.000 --> 00:00:" + (i + 1) + "0.000\n" + line,
					)
					.join("\n\n"),
		)
	);
}
