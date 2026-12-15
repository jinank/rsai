"use client";
import { useEffect, useState, useRef } from "react";
import { ArrowRight, Play, Layers, Menu, X, Mic, Calendar } from "lucide-react";
import { plans, paths, titles } from "./catalog";
import { Button } from "./button";
import { Forms } from "./forms";
import { Demo, Gallery, captionFile } from "./demo";
import { track } from "./track";
import Admin from "./admin";
import type { offer as betaOffer } from "./offer";
const nav = ["How it works", "Examples", "Demo", "Pricing", "FAQ"];
const link = (text: string) => (
	<a key={text} href={"/" + text.toLowerCase().replaceAll(" ", "-")}>
		{text}
	</a>
);
const questions = [
	[
		"Can I use AutoReels today?",
		"We’re collecting early access registrations. The previews use finished examples. Live generation and publishing are planned.",
	],
	[
		"Will I be charged?",
		"Joining is free. The plans below are proposals. A paid beta would require a separate checkout.",
	],
	[
		"Can I review before publishing?",
		"We plan to put each short in your review queue by default. Automatic posting would require explicit permission and a supported account.",
	],
	[
		"What does a faceless channel need?",
		"Start with a topic, a recognizable visual style and a voice. You can tell a story without filming yourself.",
	],
];
export default function Site({
	page,
	offer,
	contact,
}: {
	page: string;
	offer: ReturnType<typeof betaOffer>;
	contact: string;
}) {
	const [mounted, ready] = useState(false),
		[b, variant] = useState(false),
		[clip, choose] = useState(0),
		[consent, setConsent] = useState(false),
		[menu, toggle] = useState(false);
	const campaign = paths[page],
		home = !page || !!campaign;
	const internal = ["admin", "unsubscribe"].includes(page);
	useEffect(() => {
		const params = new URLSearchParams(location.search);
		sessionStorage.variant ??=
			Math.random() * 100 < Number(process.env.NEXT_PUBLIC_B_PERCENT || 0)
				? "B"
				: "A";
		variant(sessionStorage.variant === "B");
		ready(true);
		if (internal) return;
		if (params.has("niche")) sessionStorage.niche = params.get("niche");
		choose(
			[1, 2].includes(Number(params.get("clip")))
				? Number(params.get("clip"))
				: 0,
		);
		setConsent(!localStorage.measure);
		track("PageView", "/" + page);
		if (page === "early-access") track("RegistrationStarted");
		if (page === "demo") track("ViewDemo");
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries)
				if (entry.isIntersecting) {
					track("PricingViewed");
					observer.disconnect();
				}
		});
		const node = document.getElementById("pricing");
		if (node) observer.observe(node);
		return () => observer.disconnect();
	}, [page, internal]);
	function ask(open: boolean) {
		setConsent(open);
		requestAnimationFrame(() =>
			document.querySelector("aside")?.scrollIntoView({ block: "center" }),
		);
	}
	function decide(yes: boolean) {
		localStorage.measure = yes ? "yes" : "no";
		if (!yes) {
			for (const k of ["visitor", "first", "last"]) localStorage.removeItem(k);
			location.reload();
			return;
		}
		setConsent(false);
		track("PageView", "/" + page);
		if (page === "pricing") track("PricingViewed");
		if (page === "early-access") track("RegistrationStarted");
		if (page === "demo") track("ViewDemo");
	}
	const preview = useRef<HTMLDialogElement>(null);
	const hero = campaign?.[2] ?? (b ? 1 : 0);
	const join = (
		<Button asChild>
			<a href="/early-access">
				{b ? "Reserve my spot" : "Join Early Access"} <ArrowRight size={18} />
			</a>
		</Button>
	);
	return (
		<>
			<header>
				<a href="/" className="brand">
					<svg
						width="36"
						height="32"
						viewBox="0 0 36 32"
						fill="currentColor"
						aria-hidden="true"
					>
						<path d="M0 30 12 2h6L6 30zm10 0L22 2l14 28h-8l-6-13-5 13z" />
					</svg>
					AutoReels <i>AI</i>
				</a>
				<nav className={menu ? "open" : ""}>{nav.map(link)}</nav>
				{join}
				<button
					className="mobile"
					type="button"
					aria-label="Menu"
					aria-expanded={menu}
					onClick={() => toggle(!menu)}
				>
					{menu ? <X /> : <Menu />}
				</button>
			</header>
			<main>
				{home && (
					<section className="hero split">
						<div>
							<h1>
								{campaign ? (
									campaign[0]
								) : b ? (
									"Your next short, without the shoot."
								) : (
									<>
										Your faceless
										<br />
										content channel.
										<br />
										On autopilot.
									</>
								)}
							</h1>
							<p>
								{campaign
									? campaign[1] +
										(b
											? " Join the founding creator list to shape the workflow."
											: "")
									: "Create original AI-powered short videos for YouTube Shorts, Instagram Reels and TikTok without spending hours editing."}
							</p>
							<div className="actions">
								{join}
								<Button asChild tone="soft">
									<a href="#examples">
										<Play size={16} /> Explore Sample Videos
									</a>
								</Button>
							</div>
							<p className="release">
								Pre-launch by Rethinksoft. Free to join.
							</p>
						</div>
						<div
							className="screen"
							style={{ backgroundImage: "url(/" + hero + ".jpg)" }}
						>
							<button
								type="button"
								className="watch"
								aria-label={"Play " + titles[hero]}
								onClick={() => {
									preview.current?.showModal();
									preview.current?.querySelector("video")?.play();
								}}
							>
								<Play fill="currentColor" />
							</button>
							<div className="credits">
								<strong>{titles[hero]}</strong>
								<span>Sample film / 00:10</span>
							</div>
							<div className="stack">
								{[1, 2, 0].map((offset, j) => {
									const n = (hero + offset) % 3;
									return (
										<a
											key={offset}
											className={"film f" + j}
											style={{ backgroundImage: "url(/" + n + ".jpg)" }}
											aria-label={"Preview " + titles[n]}
											href={"/demo?clip=" + n}
										>
											<span>{titles[n]}</span>
										</a>
									);
								})}
							</div>
						</div>
						<dialog
							ref={preview}
							onClose={() => preview.current?.querySelector("video")?.pause()}
						>
							<button
								type="button"
								aria-label="Close preview"
								onClick={() => preview.current?.close()}
							>
								<X />
							</button>
							<video
								controls
								playsInline
								preload="none"
								poster={"/" + hero + ".jpg"}
								src={"/" + hero + "slt.mp4"}
								onPlay={() => track("VideoPreviewPlayed", "hero-" + hero)}
							>
								<track
									default
									kind="captions"
									srcLang="en"
									src={captionFile(hero, 0)}
								/>
							</video>
						</dialog>
					</section>
				)}
				{consent && (
					<aside>
						<div>
							<strong>Help us measure interest?</strong>
							<p>
								Allow analytics and ad attribution from Google, Meta and
								PostHog. <a href="/privacy">Privacy</a>
							</p>
						</div>
						<Button type="button" tone="soft" onClick={() => decide(false)}>
							Decline
						</Button>
						<Button type="button" onClick={() => decide(true)}>
							Allow
						</Button>
					</aside>
				)}
				{(home || page === "how-it-works") && (
					<section>
						<h2>Plan a weekly series</h2>
						<div className="cards">
							{[Layers, Mic, Calendar].map((Icon, i) => (
								<article key={Icon.displayName}>
									<Icon />
									<h3>
										{
											[
												"Set your direction",
												"Review your short",
												"Keep a rhythm",
											][i]
										}
									</h3>
									<p>
										{
											[
												"Choose a niche, a look and the audience you want to reach.",
												"Check each script, illustration, caption and voiceover before approval.",
												"Choose a posting schedule for connected platforms as integrations become available.",
											][i]
										}
									</p>
								</article>
							))}
						</div>
					</section>
				)}
				{(home || page === "demo") && (
					<Demo key={campaign?.[2] ?? clip} initial={campaign?.[2] ?? clip} />
				)}
				{(home || page === "examples") && <Gallery />}
				{(home || page === "pricing") && (
					<section id="pricing">
						<h2>Proposed monthly plans</h2>
						<p>
							Choose the monthly plan you’d consider. Joining early access is
							free.
						</p>
						<div className="cards">
							{plans.map((plan, i) => (
								<article key={plan} className={i === 1 ? "feature" : ""}>
									<h3>{plan}</h3>
									<strong>${[19, 39, 79][i]}</strong> / month
									<p>
										{
											[
												"One channel for your first series",
												"Three series with flexible scheduling",
												"Multiple channels and priority rendering",
											][i]
										}
									</p>
									<Button asChild tone={b || i === 1 ? "main" : "soft"}>
										<a
											href={"/early-access?plan=" + plan}
											onClick={() => track("PlanSelected", plan)}
										>
											{b ? "Join with " : "Choose "}
											{plan}
										</a>
									</Button>
								</article>
							))}
						</div>
					</section>
				)}
				{(home || page === "faq") && (
					<section>
						<h2>Questions before you join</h2>
						<div className="answers">
							{questions.map(([q, a]) => (
								<details key={q}>
									<summary>{q}</summary>
									<p>{a}</p>
								</details>
							))}
						</div>
						{join}
					</section>
				)}
				{mounted &&
					["early-access", "thank-you", "unsubscribe"].includes(page) && (
						<Forms page={page} b={b} deal={offer} />
					)}
				{page === "admin" && <Admin />}
				{page === "contact" && (
					<section>
						<h1>Contact Rethinksoft</h1>
						<p>
							For early access, privacy requests or feedback about a sample,
							reach our team.
						</p>
						{contact ? (
							<a className="accent" href={"mailto:" + contact}>
								{contact}
							</a>
						) : (
							<a className="accent" href="https://rethinksoft.ai/">
								Visit Rethinksoft ↗
							</a>
						)}
					</section>
				)}
				{page === "privacy" && (
					<section>
						<small>Draft for review</small>
						<h1>Privacy policy</h1>
						<p>
							Rethinksoft uses your email to confirm registration and your
							optional preferences to evaluate demand. Updates require a
							separate opt-in. Use the link in your confirmation to unsubscribe.
						</p>
						<p>
							With permission we store a browser ID, referral domain, campaign
							tags, ad click IDs, country when available and engagement events.
							Google, Meta and PostHog may process these for measurement,
							including a hashed email for Meta matching. You can change your
							choice below. We use a short-lived registration cookie and session
							storage for form continuity and page variations.
						</p>
						<p>
							Hosting, database and email providers process records for us.
							Contact us to request access or deletion. We retain registrations
							while evaluating the launch.
						</p>
						{link("Contact")}
					</section>
				)}
				{page === "terms" && (
					<section>
						<small>Draft for review</small>
						<h1>Terms of service</h1>
						<p>
							AutoReels is a Rethinksoft pre-launch concept. Examples are
							prerecorded. Features, platform access, timing and prices may
							change. Registration creates no subscription, access guarantee or
							payment obligation.
						</p>
						<p>
							Use your own email and submit accurate information. Samples are
							for evaluation only. Separate checkout terms apply to any optional
							paid beta. No audience or income outcome is promised.
						</p>
						{link("Contact")}
					</section>
				)}
			</main>
			<footer>
				{[...nav, "Contact", "Privacy", "Terms"].map(link)}
				{!internal && (
					<button type="button" onClick={() => ask(true)}>
						Cookie preferences
					</button>
				)}
			</footer>
		</>
	);
}
