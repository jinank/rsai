import { useState } from "react";
import { post } from "./track";
import { Button } from "./button";
type Lead = {
	email: string;
	created: string;
	plan: string;
	variant: string;
	profile?: Record<string, string>;
	country?: string;
	first_touch?: Record<string, string>;
	last_touch?: Record<string, string>;
	updates: boolean;
	sent: boolean;
	tracked: boolean;
};
type Report = {
	leads: Lead[];
	costs: { id: string; campaign: string; cents: number; clicks: number }[];
	events: { kind: string; detail: string; variant: string; n: string }[];
	visitors: string;
	buyers: string;
	purchases: string;
	revenue: string | null;
};
function csv(leads: Lead[]) {
	const rows = leads.map((l) => [
		l.email,
		l.created,
		l.plan,
		l.variant,
		l.updates,
		l.sent,
		l.country,
		l.profile?.name,
		l.profile?.platform,
		l.profile?.experience,
		l.profile?.niche,
		l.profile?.beta,
		JSON.stringify(l.first_touch),
		JSON.stringify(l.last_touch),
	]);
	const text = [
		"Email,Created,Plan,Variant,Updates,Sent,Country,Name,Platform,Experience,Niche,Beta,First,Last",
		...rows.map((row) =>
			row
				.map(
					(v) =>
						'"' +
						String(v ?? "")
							.replace(/^([\s=+@-])/, "'$1")
							.replaceAll('"', '""') +
						'"',
				)
				.join(","),
		),
	].join("\r\n");
	const a = document.createElement("a");
	a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
	a.download = "registrations.csv";
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export default function Admin() {
	const [key, set] = useState(""),
		[d, show] = useState<Report>(),
		[error, warn] = useState(""),
		[busy, lock] = useState(false);
	async function refresh(extra: object = {}) {
		lock(true);
		warn("");
		try {
			show(await post({ action: "admin", key, ...extra }));
			return true;
		} catch {
			warn("Check admin credentials or request limits.");
			return false;
		} finally {
			lock(false);
		}
	}
	const leads = d?.leads || [],
		spend = d?.costs.reduce((s, c) => s + c.cents, 0) || 0,
		clicks = d?.costs.reduce((s, c) => s + c.clicks, 0) || 0;
	const dollars = (n: number) => "$" + (n / 100).toFixed(2);
	const groups: Record<string, (l: Lead) => string | undefined> = {
		"First campaign": (l) => l.first_touch?.utm_campaign,
		"Last campaign": (l) => l.last_touch?.utm_campaign,
		"Landing page": (l) => l.first_touch?.landing,
		Country: (l) => l.country,
		Plan: (l) => l.plan,
		Niche: (l) => l.profile?.niche,
		Variant: (l) => l.variant,
	};
	return (
		<section>
			<h1>Campaign report</h1>
			{error && <p role="alert">{error}</p>}
			{!d ? (
				<form
					onSubmit={(e) => {
						e.preventDefault();
						refresh();
					}}
				>
					<label>
						Administrator password
						<input
							type="password"
							value={key}
							onChange={(e) => set(e.target.value)}
							required
						/>
					</label>
					<Button type="submit" disabled={busy}>
						View report
					</Button>
				</form>
			) : (
				<>
					<p>
						All time in USD. Visitor counts require consent. Costs use total
						manual spend across campaigns. Revenue is gross captured beta
						payments.
					</p>
					<Button type="button" onClick={() => csv(leads)}>
						Export CSV
					</Button>{" "}
					<Button type="button" tone="soft" onClick={() => location.reload()}>
						Lock
					</Button>
					<div className="cards">
						{Object.entries({
							Visitors: d.visitors,
							"Unique registrations": leads.length,
							"Conversion rate": +d.visitors
								? (
										(100 * leads.filter((l) => l.tracked).length) /
										+d.visitors
									).toFixed(1) + "%"
								: "—",
							"Qualified leads": leads.filter(
								({ profile: p }) => p?.niche && p.platform && p.experience,
							).length,
							"Paid beta interest": leads.filter(
								(l) => l.profile?.beta === "Yes",
							).length,
							PaidBetaPurchase: d.purchases,
							Revenue: dollars(Number(d.revenue)),
							Spend: d.costs.length ? dollars(spend) : "—",
							Clicks: d.costs.length ? clicks : "—",
							CPC: clicks ? dollars(spend / clicks) : "—",
							CPL:
								d.costs.length && leads.length
									? dollars(spend / leads.length)
									: "—",
							CAC:
								d.costs.length && +d.buyers ? dollars(spend / +d.buyers) : "—",
							ROAS: spend ? (Number(d.revenue) / spend).toFixed(2) + "×" : "—",
						}).map(([k, v]) => (
							<article key={k}>
								{k}
								<h3>{v}</h3>
							</article>
						))}
					</div>
					<h2>Record ad spend</h2>
					<form
						onSubmit={async (e) => {
							e.preventDefault();
							const f = e.currentTarget,
								a = new FormData(f);
							if (
								await refresh({
									action: "spend",
									id: crypto.randomUUID(),
									campaign: a.get("campaign"),
									clicks: Number(a.get("clicks")),
									cents: Math.round(Number(a.get("amount")) * 100),
								})
							)
								f.reset();
						}}
					>
						{["campaign", "clicks", "amount"].map((k) => (
							<label key={k}>
								{k}
								<input
									name={k}
									type={k === "campaign" ? "text" : "number"}
									step={k === "amount" ? 0.01 : 1}
									min="0"
									required
								/>
							</label>
						))}
						<Button type="submit" disabled={busy}>
							Add spend
						</Button>
					</form>
					{d.costs.map((c) => (
						<p key={c.id}>
							{c.campaign} · {c.clicks} clicks · {dollars(c.cents)}
						</p>
					))}
					<div className="cards">
						{Object.entries(groups).map(([k, get]) => {
							const counts = new Map<string, number>();
							for (const lead of leads) {
								const name = get(lead) || "Unavailable";
								counts.set(name, (counts.get(name) || 0) + 1);
							}
							return (
								<article key={k}>
									<h3>{k}</h3>
									{Array.from(counts, ([name, n]) => (
										<p key={name}>
											{name} · {n}
										</p>
									))}
								</article>
							);
						})}
					</div>
					<h2>Tracked events</h2>
					{d.events.map((e) => (
						<p key={JSON.stringify(e)}>
							{e.kind} · {e.detail} · {e.variant} · {e.n}
						</p>
					))}
				</>
			)}
		</section>
	);
}
