import assert from "node:assert";
import { makeDailyTarget, judgeCheckin, replyFor, recoveryPlan, progressCard } from "../logic.js";

assert.equal(makeDailyTarget(""), null);
assert.match(makeDailyTarget("walk every morning").title, /Move/);
assert.match(makeDailyTarget("read more books").title, /Learn/);
assert.equal(judgeCheckin("Done, finished it"), "done");
assert.equal(judgeCheckin("partly, a little"), "partial");
assert.equal(judgeCheckin("missed today, no time"), "missed");
assert.match(replyFor("missed", "en"), /2-minute recovery/);
assert.match(replyFor("done", "hi"), /Sankalp/);
assert.equal(recoveryPlan({ title: "Move" }).minutes, 2);
const card = progressCard({ history: [{ status: "done" }, { status: "missed" }] });
assert.match(card.en, /1 done/); assert.match(card.hi, /recovery/);
console.log("ALL TESTS PASS (10 assertions)");
