import { NextRequest, NextResponse } from "next/server";
import {
	createHash,
	randomUUID,
	scryptSync,
	timingSafeEqual,
} from "node:crypto";
import { readFileSync } from "node:fs";
import { z } from "zod";
import { film } from "../../packages/schema";
import { connect } from "../../packages/db";
const store = connect(),
	{ db } = store;
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
function session(r: NextRequest) {
	return db
		.prepare("SELECT email FROM sessions WHERE token=? AND expires>?")
		.get(digest(r.cookies.get("sid")?.value || ""), Date.now())?.email as
		| string
		| undefined;
}
const error = (message: string, status = 400) =>
	NextResponse.json({ message }, { status });
export function GET(r: NextRequest) {
	const email = session(r);
	if (!email) return error("Sign in first", 401);
	const id = r.nextUrl.searchParams.get("id");
	if (id) {
		if (
			!z.uuid().safeParse(id).success ||
			!db
				.prepare(
					"SELECT jobs.id FROM jobs JOIN spaces ON jobs.space=spaces.id WHERE jobs.id=? AND owner=? AND status='Ready'",
				)
				.get(id, email)
		)
			return error("Unavailable", 404);
		return new Response(readFileSync(".local/" + id + ".mp4"), {
			headers: {
				"Content-Type": "video/mp4",
				"Cache-Control": "private,no-store",
			},
		});
	}
	const spaces = db
		.prepare("SELECT id,name FROM spaces WHERE owner=? ORDER BY rowid DESC")
		.all(email)
		.map(({ id, name }) => ({
			id,
			name,
			balance: store.balance(String(id)),
			jobs: db
				.prepare(
					"SELECT id,manifest,status,progress FROM jobs WHERE space=? ORDER BY rowid DESC",
				)
				.all(id),
		}));
	return NextResponse.json(
		{ email, spaces },
		{ headers: { "Cache-Control": "no-store" } },
	);
}
export async function POST(r: NextRequest) {
	if (
		!["127.0.0.1", "localhost"].includes(r.nextUrl.hostname) ||
		r.headers.get("origin") !== "http://" + r.headers.get("host") ||
		!r.headers.get("content-type")?.startsWith("application/json")
	)
		return error("Local access only", 403);
	const b = await r.json().catch(() => null);
	if (!b) return error("Invalid request");
	const ok = NextResponse.json({ ok: true });
	const name = z.string().trim().min(1).max(60);
	try {
		if (["signup", "login"].includes(b.action)) {
			const email = z.email().max(254).parse(b.email).toLowerCase(),
				password = z.string().min(10).max(128).parse(b.password);
			const user = db.prepare("SELECT * FROM users WHERE email=?").get(email);
			const salt = String(user?.salt || randomUUID()),
				key = scryptSync(password, salt, 64);
			if (b.action === "signup") {
				if (user) return error("Email already registered");
				store.atomic(() => {
					db.prepare("INSERT INTO users VALUES(?,?,?)").run(
						email,
						salt,
						key.toString("hex"),
					);
					store.space(email, name.parse(b.name));
				});
			} else if (
				!user ||
				!timingSafeEqual(key, Buffer.from(String(user.hash), "hex"))
			)
				return error("Check your email and password");
			const sid = randomUUID();
			db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
				digest(sid),
				email,
				Date.now() + 86400000,
			);
			ok.cookies.set("sid", sid, {
				httpOnly: true,
				sameSite: "strict",
				path: "/",
				maxAge: 86400,
			});
			return ok;
		}
		const owner = session(r);
		if (!owner) return error("Session expired", 401);
		if (b.action === "logout") {
			db.prepare("DELETE FROM sessions WHERE token=?").run(
				digest(r.cookies.get("sid")?.value || ""),
			);
			ok.cookies.delete("sid");
		} else if (b.action === "space")
			store.atomic(() => store.space(owner, name.parse(b.name)));
		else if (b.action === "render") {
			if (
				!store.enqueue(
					owner,
					z.uuid().parse(b.space),
					z.uuid().parse(b.id),
					film.parse(b),
				)
			)
				return error("Check workspace and credits", 403);
		} else return error("Unknown action");
		return ok;
	} catch (e) {
		if (e instanceof z.ZodError)
			return error(
				"Check your fields. Use English letters and simple punctuation for scenes.",
			);
		console.error(e);
		return error("Could not save request", 500);
	}
}
