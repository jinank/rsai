import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import type { Film } from "./schema";
export function connect(path = ".local/data.db") {
	mkdirSync(".local", { recursive: true });
	const db = new DatabaseSync(path);
	db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,salt TEXT,hash TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,email TEXT REFERENCES users,expires INTEGER);
CREATE TABLE IF NOT EXISTS spaces(id TEXT PRIMARY KEY,owner TEXT REFERENCES users,name TEXT);
CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY,space TEXT REFERENCES spaces,manifest TEXT,status TEXT DEFAULT 'Queued',progress INTEGER DEFAULT 0,attempt INTEGER DEFAULT 0,started INTEGER,elapsed INTEGER,bytes INTEGER,provider TEXT DEFAULT 'local-flite',fee INTEGER DEFAULT 0);
CREATE INDEX IF NOT EXISTS byspace ON jobs(space);
CREATE TABLE IF NOT EXISTS ledger(space TEXT REFERENCES spaces,ref TEXT,kind TEXT,amount INTEGER,created INTEGER DEFAULT(unixepoch()),PRIMARY KEY(space,ref,kind));
CREATE TRIGGER IF NOT EXISTS immutable BEFORE UPDATE ON ledger BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER IF NOT EXISTS retain BEFORE DELETE ON ledger BEGIN SELECT RAISE(ABORT,'immutable'); END;`);
	function atomic<T>(fn: () => T) {
		db.exec("BEGIN IMMEDIATE");
		try {
			const v = fn();
			db.exec("COMMIT");
			return v;
		} catch (e) {
			db.exec("ROLLBACK");
			throw e;
		}
	}
	function space(owner: string, name: string) {
		const id = randomUUID();
		db.prepare("INSERT INTO spaces VALUES(?,?,?)").run(id, owner, name);
		db.prepare(
			"INSERT INTO ledger(space,ref,kind,amount) VALUES(?,?,'grant',10)",
		).run(id, id);
		return id;
	}
	function balance(id: string) {
		return Number(
			db.prepare("SELECT sum(amount) n FROM ledger WHERE space=?").get(id)?.n,
		);
	}
	function enqueue(owner: string, s: string, id: string, m: Film) {
		return atomic(() => {
			if (
				!db
					.prepare("SELECT id FROM spaces WHERE owner=? AND id=?")
					.get(owner, s)
			)
				return false;
			if (db.prepare("SELECT id FROM jobs WHERE id=? AND space=?").get(id, s))
				return true;
			if (balance(s) < 1) return false;
			db.prepare("INSERT INTO jobs(id,space,manifest) VALUES(?,?,?)").run(
				id,
				s,
				JSON.stringify(m),
			);
			db.prepare(
				"INSERT INTO ledger(space,ref,kind,amount) VALUES(?,?,'reserve',-1)",
			).run(s, id);
			return true;
		});
	}
	function finish(id: string, attempt: number, bytes: number) {
		atomic(() => {
			const row = db
				.prepare(
					"UPDATE jobs SET status=?,progress=?,bytes=?,elapsed=?-started WHERE id=? AND attempt=? AND status='Rendering' RETURNING space",
				)
				.get(
					bytes ? "Ready" : "Failed",
					bytes ? 100 : 0,
					bytes,
					Date.now(),
					id,
					attempt,
				);
			if (row)
				db.prepare(
					"INSERT INTO ledger(space,ref,kind,amount) VALUES(?,?,?,?)",
				).run(row.space, id, bytes ? "consume" : "release", bytes ? 0 : 1);
		});
	}
	return { db, atomic, space, balance, enqueue, finish };
}
