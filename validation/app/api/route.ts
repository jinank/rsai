import { NextRequest, NextResponse } from "next/server";
import {
	randomUUID,
	createHmac,
	timingSafeEqual,
	createHash,
} from "node:crypto";
import { writeFileSync } from "node:fs";
import { Resend } from "resend";
import Stripe from "stripe";
import { z } from "zod";
import { query, local } from "../db";
import { names, plans, fields } from "../catalog";
import { offer } from "../offer";
const env = process.env;
const origin = env.SITE_URL || (local ? "http://127.0.0.1:3200" : "");
const secret = env.SIGNING_SECRET || (local ? "local-preview-only" : "");
const sign = (s: string) =>
	createHmac("sha256", secret).update(s).digest("hex");
const fail = (status = 400) =>
	NextResponse.json({ error: "Request unavailable" }, { status });
const json = NextResponse.json;
const touch = z.object({
	landing: z
		.string()
		.regex(/^\/[a-z0-9-]*$/)
		.max(100),
	referrer: z.string().max(200),
	...Object.fromEntries(
		[
			"utm_source",
			"utm_medium",
			"utm_campaign",
			"utm_content",
			"utm_term",
			"gclid",
			"gbraid",
			"wbraid",
			"fbclid",
		].map((k) => [k, z.string().max(220).optional()]),
	),
});
const base = z.object({
	variant: z.enum(["A", "B"]),
	visitor: z.uuid().optional(),
	first: touch.optional(),
	last: touch.optional(),
});
const profile = z.object({
	name: z.string().trim().max(80),
	...Object.fromEntries(
		Object.entries(fields).map(([key, opts]) => [key, z.enum(["", ...opts])]),
	),
});
async function mail(id: string, email: string) {
	const url = origin + "/unsubscribe#" + id + "." + sign("unsubscribe" + id);
	const text =
		"You’re on the AutoReels early access list. No payment was taken. Manage updates or unsubscribe at " +
		url;
	if (local) writeFileSync(".local/" + id + ".txt", text);
	else {
		const { error } = await new Resend(env.RESEND_API_KEY).emails.send(
			{
				from: env.FROM_EMAIL!,
				to: email,
				subject: "AutoReels early access confirmation",
				text,
			},
			{ idempotencyKey: id },
		);
		if (error) throw Error("Delivery failed");
	}
	await query("update marketing.leads set sent=true where id=$1", [id]);
}
async function meta(
	kind: string,
	id: string,
	email: string,
	r: NextRequest,
	click?: string,
) {
	if (
		!env.META_TOKEN ||
		!env.META_VERSION ||
		!env.NEXT_PUBLIC_META_PIXEL ||
		local
	)
		return;
	const response = await fetch(
		"https://graph.facebook.com/" +
			env.META_VERSION +
			"/" +
			env.NEXT_PUBLIC_META_PIXEL +
			"/events",
		{
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				access_token: env.META_TOKEN,
				data: [
					{
						event_name: kind,
						event_id: id,
						event_time: Math.floor(Date.now() / 1000),
						action_source: "website",
						event_source_url: origin + "/early-access",
						user_data: {
							em: [createHash("sha256").update(email).digest("hex")],
							client_user_agent: r.headers.get("user-agent"),
							fbc: click ? "fb.1." + Date.now() + "." + click : undefined,
						},
					},
				],
			}),
			signal: AbortSignal.timeout(4000),
		},
	);
	if (!response.ok) console.error("Meta delivery", response.status);
}
async function handle(r: NextRequest) {
	if (!secret || !origin) return fail(503);
	const raw = await r.text();
	if (r.headers.has("stripe-signature")) {
		if (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET) return fail(403);
		const stripe = new Stripe(env.STRIPE_SECRET_KEY);
		let event: Stripe.Event;
		try {
			event = stripe.webhooks.constructEvent(
				raw,
				r.headers.get("stripe-signature")!,
				env.STRIPE_WEBHOOK_SECRET,
			);
		} catch {
			return fail();
		}
		if (
			event.type === "checkout.session.completed" ||
			event.type === "checkout.session.async_payment_succeeded"
		) {
			const s = event.data.object;
			if (
				s.metadata?.product === "autoreels-beta" &&
				s.payment_status === "paid" &&
				s.currency === "usd" &&
				s.amount_total &&
				s.amount_total === Number(s.metadata.cents) &&
				s.client_reference_id
			)
				await query(
					"insert into marketing.sales(id,lead,cents) values($1,$2,$3) on conflict do nothing",
					[s.id, s.client_reference_id, s.amount_total],
				);
		}
		return json({ ok: true });
	}
	if (
		r.headers.get("origin") !== origin ||
		!r.headers.get("content-type")?.startsWith("application/json") ||
		raw.length > 12000
	)
		return fail(403);
	const b = JSON.parse(raw);
	const ip = env.VERCEL
		? r.headers.get("x-forwarded-for")?.split(",")[0]
		: "local";
	const bucket = sign(
		ip +
			":" +
			Math.floor(Date.now() / 3600000) +
			":" +
			(["join", "admin", "spend", "contact"].includes(b.action)
				? b.action
				: "event"),
	);
	const [limit] = await query(
		"insert into marketing.limits values($1,1,now()+interval '1 hour') on conflict(bucket) do update set hits=marketing.limits.hits+1 returning hits",
		[bucket],
	);
	if (
		Number(limit.hits) >
		(["join", "admin", "spend", "contact"].includes(b.action) ? 20 : 500)
	)
		return fail(429);
	if (b.action === "admin" || b.action === "spend") {
		if (
			!env.ADMIN_PASSWORD ||
			!timingSafeEqual(
				Buffer.from(sign(String(b.key))),
				Buffer.from(sign(env.ADMIN_PASSWORD)),
			)
		)
			return fail(403);
		if (b.action === "spend") {
			const c = z
				.object({
					id: z.uuid(),
					campaign: z.string().trim().min(1).max(220),
					cents: z.int().nonnegative(),
					clicks: z.int().nonnegative(),
				})
				.parse(b);
			await query(
				"insert into marketing.costs(id,campaign,cents,clicks) values($1,$2,$3,$4) on conflict do nothing",
				[c.id, c.campaign, c.cents, c.clicks],
			);
		}
		const leads = await query(
			"select created,email,plan,updates,variant,country,profile,first_touch,last_touch,sent,visitor is not null as tracked from marketing.leads order by created desc",
		);
		const events = await query(
			"select kind,detail,variant,count(*) as n,count(distinct visitor) as visitors from marketing.events group by kind,detail,variant",
		);
		const [total] = await query(
			"select count(distinct visitor) as visitors from marketing.events",
		);
		const costs = await query(
			"select id,campaign,cents,clicks from marketing.costs",
		);
		const [sales] = await query(
			"select count(*) as purchases,count(distinct lead) as buyers,sum(cents) as revenue from marketing.sales",
		);
		return json({ leads, events, costs, ...total, ...sales });
	}
	if (b.action === "unsubscribe") {
		const [id, mac] = String(b.token).split(".");
		if (mac !== sign("unsubscribe" + id)) return fail();
		await query(
			"update marketing.leads set updates=false,unsubscribed=now() where id=$1",
			[id],
		);
		return json({ ok: true });
	}
	if (b.action === "event") {
		const e = base
			.extend({
				id: z.uuid(),
				visitor: z.uuid(),
				kind: z.enum(names),
				detail: z
					.string()
					.max(100)
					.regex(/^[\w /-]*$/),
			})
			.parse(b);
		await query(
			"insert into marketing.events(id,visitor,kind,detail,variant) values($1,$2,$3,$4,$5) on conflict do nothing",
			[e.id, e.visitor, e.kind, e.detail, e.variant],
		);
		return json({ ok: true });
	}
	if (b.action === "join") {
		const v = base
			.extend({
				email: z.email().max(254),
				plan: z.enum(plans),
				updates: z.boolean(),
				website: z.literal(""),
			})
			.parse(b);
		const email = v.email.toLowerCase(),
			id = randomUUID();
		const [row] = await query(
			"insert into marketing.leads(id,email,plan,updates,variant,visitor,first_touch,last_touch,country) values($1,$2,$3,$4,$5,$6,$7,$8,$9) on conflict(email) do nothing returning id",
			[
				id,
				email,
				v.plan,
				v.updates,
				v.variant,
				v.visitor ?? null,
				v.visitor ? JSON.stringify(v.first ?? null) : null,
				v.visitor ? JSON.stringify(v.last ?? null) : null,
				v.visitor && env.VERCEL ? r.headers.get("x-vercel-ip-country") : null,
			],
		);
		if (!row) return json({ existing: true });
		await mail(id, email).catch(() => console.error("Unsent confirmation", id));
		if (v.visitor)
			await meta("Lead", id, email, r, b.last?.fbclid).catch(() =>
				console.error("Meta unavailable"),
			);
		const res = json({ lead: id });
		const exp = Date.now() + 3600000;
		res.cookies.set("registration", id + "." + exp + "." + sign(id + exp), {
			httpOnly: true,
			secure: !local,
			sameSite: "strict",
			maxAge: 3600,
			path: "/",
		});
		return res;
	}
	const [id, exp, mac] = (r.cookies.get("registration")?.value || "").split(
		".",
	);
	if (mac !== sign(id + exp) || Number(exp) < Date.now()) return fail(403);
	if (b.action === "profile") {
		const data = profile.parse(b.profile) as Record<string, string>;
		const [lead] = await query(
			"update marketing.leads set profile=$1 where id=$2 and profile is null returning email,visitor",
			[JSON.stringify(data), id],
		);
		if (!lead) return fail(409);
		const events: string[] = [];
		if (data.niche && data.platform && data.experience)
			events.push("QualifiedLead");
		if (data.beta === "Yes") events.push("PaidBetaInterest");
		if (b.consent && lead.visitor)
			for (const kind of events)
				await meta(kind, id + kind, lead.email, r).catch(() =>
					console.error("Meta unavailable"),
				);
		return json({ events, id });
	}
	const o = offer();
	if (b.action === "checkout" && o) {
		const session = await new Stripe(
			env.STRIPE_SECRET_KEY!,
		).checkout.sessions.create(
			{
				mode: "payment",
				client_reference_id: id,
				metadata: { product: "autoreels-beta", cents: String(o.amount) },
				line_items: [
					{
						quantity: 1,
						price_data: {
							currency: "usd",
							unit_amount: o.amount,
							product_data: {
								name: "AutoReels paid beta",
								description: o.included,
							},
						},
					},
				],
				success_url: origin + "/thank-you",
				cancel_url: origin + "/thank-you",
			},
			{ idempotencyKey: "beta-" + id },
		);
		return json({ url: session.url });
	}
	return fail();
}
export async function POST(r: NextRequest) {
	try {
		return await handle(r);
	} catch (e) {
		if (e instanceof z.ZodError || e instanceof SyntaxError) return fail();
		console.error(
			"Marketing request failed",
			e instanceof Error ? e.name : "unknown",
		);
		return fail(503);
	}
}
