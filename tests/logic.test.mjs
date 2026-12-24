import assert from "node:assert";
import { makeDailyTarget, onboardingPlan, judgeCheckin, replyFor, recoveryPlan, streakSummary, progressCard } from "../logic.js";

let n = 0; const eq = (a, b) => { assert.equal(a, b); n++; };
const match = (a, b) => { assert.match(a, b); n++; };

eq(makeDailyTarget(""), null);
match(makeDailyTarget("walk every morning").title, /Move/);
match(makeDailyTarget("read more books").title, /Learn/);
match(makeDailyTarget("call my mother").title, /warm check-in/);
eq(judgeCheckin("Done, finished it"), "done");
eq(judgeCheckin("partly, a little"), "partial");
eq(judgeCheckin("missed today, no time"), "missed");
match(replyFor("missed", "en"), /2-minute recovery/);
match(replyFor("done", "hi"), /Sankalp/);
match(replyFor("recovery", "en"), /survived the hard day/);
eq(recoveryPlan({ title: "Move" }).minutes, 2);

// 60-second onboarding: 3 steps, small target automatic
const plan = onboardingPlan("I want to walk every morning");
eq(plan.totalSeconds, 60);
eq(plan.steps.length, 3);
eq(plan.target.minutes, 10);
eq(onboardingPlan(""), null);

// Gentle streak: missed never subtracts, recovery counts as kept
const s = streakSummary([{ status: "done" }, { status: "missed" }, { status: "recovery" }, { status: "partial" }]);
eq(s.kept, 3);
eq(s.missed, 1);
match(s.line, /never resets you to zero/);
eq(streakSummary([]).kept, 0);

// Bilingual card: English + Devanagari Hindi + share text with link
const card = progressCard({ history: [{ status: "done" }, { status: "missed" }, { status: "recovery" }] });
match(card.en, /1 done/);
match(card.en, /2 days kept/);
match(card.hi, /संकल्प साथी/);
match(card.hi, /अकेले वादा न करें/);
match(card.shareText, /cunong05\.github\.io\/sankalp-saathi/);

console.log(`ALL TESTS PASS (${n} assertions)`);
