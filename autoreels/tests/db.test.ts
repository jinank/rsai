import { test } from "node:test";
import assert from "node:assert/strict";
import { connect } from "../packages/db";
import { film, draft } from "../packages/schema";
test("migration, ownership, replay, failure release and settlement", () => {
	const { db, space, balance, finish, enqueue } = connect(":memory:");
	db.exec("INSERT INTO users VALUES('a','s','h')");
	const id = space("a", "test"),
		m = film.parse({
			title: "Test",
			scenes: draft("Test"),
			style: "Eclipse",
			voice: "slt",
		});
	assert.equal(enqueue("b", id, "1", m), false);
	for (const i of ["1", "1", "2"]) assert.ok(enqueue("a", id, i, m));
	assert.equal(balance(id), 8);
	db.exec("UPDATE jobs SET status='Rendering'");
	finish("1", 0, 0);
	finish("1", 0, 0);
	finish("2", 0, 500);
	assert.equal(balance(id), 9);
	assert.throws(() => db.exec("DELETE FROM ledger"));
	assert.equal(
		db.prepare("PRAGMA integrity_check").get()?.integrity_check,
		"ok",
	);
});
