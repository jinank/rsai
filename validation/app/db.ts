import postgres from "postgres";
import { readFileSync, mkdirSync } from "node:fs";
import type { PGlite } from "@electric-sql/pglite";
export const local = process.env.LOCAL_PREVIEW === "1" && !process.env.VERCEL;
const cache = globalThis as typeof globalThis & {
	embedded?: Promise<PGlite>;
	pool?: ReturnType<typeof postgres>;
};
export function migration() {
	return readFileSync("supabase/migrations/001.sql", "utf8");
}
async function init() {
	mkdirSync(".local", { recursive: true });
	const { PGlite } = await import("@electric-sql/pglite");
	const db = new PGlite(process.env.PREVIEW_DB || ".local/pg");
	await db.exec(migration());
	return db;
}
export async function query<T = Record<string, string>>(
	sql: string,
	args: (string | number | boolean | null)[] = [],
): Promise<T[]> {
	if (local) {
		cache.embedded ??= init();
		const db = await cache.embedded;
		return (await db.query<T>(sql, args)).rows;
	}
	if (!process.env.DATABASE_URL) throw Error("Configure database");
	cache.pool ??= postgres(process.env.DATABASE_URL, {
		prepare: false,
		max: 2,
		ssl: "verify-full",
	});
	return (await cache.pool.unsafe(sql, args)) as unknown as T[];
}
