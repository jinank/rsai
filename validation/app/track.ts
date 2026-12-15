import { names } from "./catalog";
export async function post(data: object) {
	const res = await fetch("/api", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(data),
		keepalive: true,
	});
	if (!res.ok)
		throw Error(
			res.status === 429
				? "Too many requests. Please try later."
				: "Unable to save. Check your connection and try again.",
		);
	return res.json();
}
export function context() {
	const variant = sessionStorage.variant || "A";
	if (localStorage.measure !== "yes") return { variant };
	localStorage.visitor ??= crypto.randomUUID();
	const visitor = localStorage.visitor;
	const params = new URLSearchParams(location.search);
	const touch: Record<string, string> = {
		landing: location.pathname,
		referrer: document.referrer ? new URL(document.referrer).hostname : "",
	};
	for (const k of [
		"utm_source",
		"utm_medium",
		"utm_campaign",
		"utm_content",
		"utm_term",
		"gclid",
		"gbraid",
		"wbraid",
		"fbclid",
	]) {
		const v = params.get(k);
		if (v) touch[k] = v.slice(0, 220);
	}
	localStorage.first ??= JSON.stringify(touch);
	if (
		!localStorage.last ||
		Object.keys(touch).length > 2 ||
		(touch.referrer &&
			touch.referrer !== location.hostname &&
			!sessionStorage.arrived)
	)
		localStorage.last = JSON.stringify(touch);
	sessionStorage.arrived = "1";
	return {
		variant,
		visitor,
		first: JSON.parse(localStorage.first),
		last: JSON.parse(localStorage.last),
	};
}
type Global = Window & {
	fbq?: ((...args: unknown[]) => void) & {
		queue?: unknown[][];
		callMethod?: (...args: unknown[]) => void;
		loaded?: boolean;
		version?: string;
	};
	gtag?: (...args: unknown[]) => void;
	dataLayer?: unknown[];
};
function load(src: string) {
	const s = document.createElement("script");
	s.async = true;
	s.src = src;
	document.head.append(s);
}
let ph: Promise<typeof import("posthog-js").default> | undefined;
export function track(
	kind: string,
	detail = "",
	id = crypto.randomUUID() as string,
) {
	const c = context();
	if (!c.visitor) return;
	if (names.some((k) => k === kind))
		post({ ...c, action: "event", kind, detail, id }).catch(() =>
			console.warn("Event unavailable"),
		);
	const g = window as Global;
	const ga = process.env.NEXT_PUBLIC_GA_ID,
		ads = process.env.NEXT_PUBLIC_ADS_ID,
		pixel = process.env.NEXT_PUBLIC_META_PIXEL,
		key = process.env.NEXT_PUBLIC_POSTHOG;
	if ((ga || ads) && !g.gtag) {
		g.dataLayer = [];
		g.gtag = function () {
			g.dataLayer?.push(arguments);
		};
		g.gtag("js", new Date());
		for (const code of [ga, ads])
			if (code) g.gtag("config", code, { send_page_view: false });
		load("https://www.googletagmanager.com/gtag/js?id=" + (ga || ads));
	}
	const props = { event_id: id, detail, variant: c.variant };
	if (ga)
		g.gtag?.(
			"event",
			kind === "PageView"
				? "page_view"
				: kind === "Lead"
					? "generate_lead"
					: kind,
			{ ...props, send_to: ga },
		);
	if (kind === "Lead" && ads && process.env.NEXT_PUBLIC_ADS_LABEL)
		g.gtag?.("event", "conversion", {
			send_to: ads + "/" + process.env.NEXT_PUBLIC_ADS_LABEL,
			transaction_id: id,
		});
	if (pixel && !g.fbq) {
		const q: NonNullable<Global["fbq"]> = (...args) => {
			if (q.callMethod) q.callMethod(...args);
			else q.queue?.push(args);
		};
		q.queue = [];
		q.loaded = true;
		q.version = "2.0";
		g.fbq = q;
		q("init", pixel);
		load("https://connect.facebook.net/en_US/fbevents.js");
	}
	g.fbq?.(
		["PageView", "Lead"].includes(kind) ? "track" : "trackCustom",
		kind,
		{ detail, variant: c.variant },
		{ eventID: id },
	);
	if (key) {
		ph ??= import("posthog-js").then(({ default: p }) => {
			p.init(key, {
				api_host:
					process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
				capture_pageview: false,
				autocapture: false,
				disable_session_recording: true,
				persistence: "memory",
			});
			return p;
		});
		ph.then((p) => p.capture(kind, { ...props, $insert_id: id }));
	}
}
