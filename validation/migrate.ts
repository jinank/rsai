import postgres from "postgres";
import { migration } from "./app/db";
async function main() {
	if (!process.env.DATABASE_URL) throw Error("DATABASE_URL required");
	const db = postgres(process.env.DATABASE_URL, {
		ssl: "verify-full",
		prepare: false,
	});
	try {
		await db.unsafe(migration());
	} finally {
		await db.end();
	}
}
main();
