import { useState } from "react";
import { Button } from "./button";
import { plans, fields } from "./catalog";
import { context, post, track } from "./track";
import type { offer } from "./offer";
export function Forms({
	page,
	b,
	deal,
}: {
	page: string;
	b: boolean;
	deal: ReturnType<typeof offer>;
}) {
	const [error, warn] = useState(""),
		[busy, lock] = useState(false),
		[done, finish] = useState(false);
	const params = new URLSearchParams(
		typeof window === "undefined" ? "" : location.search,
	);
	const signup = page === "early-access",
		unsubscribe = page === "unsubscribe";
	const existing = page === "thank-you" && params.has("existing");
	async function submit(data: FormData) {
		lock(true);
		warn("");
		try {
			if (unsubscribe) {
				await post({ action: "unsubscribe", token: location.hash.slice(1) });
				finish(true);
			} else if (signup) {
				const res = await post({
					...context(),
					action: "join",
					email: String(data.get("email")).trim(),
					plan: data.get("plan"),
					website: data.get("website"),
					updates: data.has("updates"),
				});
				if (res.lead) track("Lead", String(data.get("plan")), res.lead);
				location.assign("/thank-you" + (res.existing ? "?existing=1" : ""));
			} else {
				const res = await post({
					action: "profile",
					profile: Object.fromEntries(data),
					consent: localStorage.measure === "yes",
				});
				for (const event of res.events) track(event, "", res.id + event);
				finish(true);
			}
		} catch (e) {
			warn(e instanceof Error ? e.message : "Try again");
		} finally {
			lock(false);
		}
	}
	const email = (
		<label>
			Email address
			<input
				name="email"
				type="email"
				required
				autoComplete="email"
				maxLength={254}
			/>
		</label>
	);
	return (
		<section className="narrow">
			<h1>
				{signup
					? "Join Early Access"
					: unsubscribe
						? "Email preferences"
						: existing
							? "Already registered"
							: "You’re on the list."}
			</h1>
			{signup ? (
				<p>
					Join Rethinksoft’s pre-launch waitlist. Plans are proposed, and
					there’s no charge or commitment.
				</p>
			) : unsubscribe ? null : (
				<p>
					No payment is required.{" "}
					{existing
						? "We kept your original registration."
						: "Help us shape the beta with a few optional details."}
				</p>
			)}
			{error && <p role="alert">{error}</p>}
			{done ? (
				<h3>
					{unsubscribe
						? "You’ve unsubscribed from updates."
						: "Preferences saved. Thank you!"}
				</h3>
			) : (
				!existing && (
					<form
						onSubmit={(e) => {
							e.preventDefault();
							submit(new FormData(e.currentTarget));
						}}
					>
						{signup ? (
							<>
								{!b && email}
								<label>
									Preferred plan
									<select
										name="plan"
										defaultValue={params.get("plan") || ""}
										required
										onChange={(e) => track("PlanSelected", e.target.value)}
									>
										<option disabled value="">
											Choose a plan
										</option>
										{plans.map((p, i) => (
											<option value={p} key={p}>
												{p} / ${[19, 39, 79][i]}/month
											</option>
										))}
									</select>
								</label>
								{b && email}
								<input hidden tabIndex={-1} autoComplete="off" name="website" />
								<label className="check">
									<input type="checkbox" name="updates" /> Send me launch news
									and product updates. I can unsubscribe at any time.
								</label>
								<p>
									We’ll send a registration confirmation. See our{" "}
									<a href="/privacy">privacy policy</a> and{" "}
									<a href="/terms">terms</a>.
								</p>
							</>
						) : (
							!unsubscribe && (
								<>
									<label>
										Name (optional)
										<input name="name" maxLength={80} />
									</label>
									{Object.entries(fields).map(([key, values], i) => (
										<label key={key}>
											{
												[
													"Preferred niche",
													"Preferred platform",
													"Creator experience",
													"Interested in a paid beta?",
												][i]
											}
											<select
												name={key}
												defaultValue={
													key === "niche"
														? sessionStorage.getItem("niche") || ""
														: ""
												}
											>
												<option value="">Skip</option>
												{values.map((v) => (
													<option key={v}>{v}</option>
												))}
											</select>
										</label>
									))}
								</>
							)
						)}
						<Button type="submit" disabled={busy}>
							{busy
								? "Saving…"
								: signup
									? "Join Early Access"
									: unsubscribe
										? "Unsubscribe"
										: "Save preferences"}
						</Button>
					</form>
				)
			)}
			{!signup && !unsubscribe && deal && !existing && (
				<article>
					<h3>Optional paid beta · ${deal.amount / 100} one time</h3>
					<p>{deal.included}</p>
					<p>Manual fulfillment · {deal.manual}</p>
					<p>Delivery by {deal.delivery}</p>
					<p>Refund terms · {deal.refund}</p>
					<Button
						type="button"
						onClick={async () => {
							try {
								location.assign((await post({ action: "checkout" })).url);
							} catch {
								warn("Checkout unavailable");
							}
						}}
					>
						Continue to Stripe
					</Button>
				</article>
			)}
			{!signup && <a href="/">Return home</a>}
		</section>
	);
}
