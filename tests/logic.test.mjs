import assert from "node:assert";
import {
  makeDailyTarget, onboardingPlan, judgeCheckin, replyFor, recoveryPlan,
  streakSummary, progressCard, excusePlan, emptyProofCounts, recordProof
} from "../logic.js";
import { UI_LANGUAGES, UI_STRINGS, activeUiLanguages, normalizeUiLanguage, uiText } from "../i18n.js";

let n = 0; const eq = (a, b) => { assert.equal(a, b); n++; };
const match = (a, b) => { assert.match(a, b); n++; };
const deepEq = (a, b) => { assert.deepEqual(a, b); n++; };

eq(makeDailyTarget(""), null);
match(makeDailyTarget("walk every morning").title, /Move/);
match(makeDailyTarget("read more books").title, /Learn/);
match(makeDailyTarget("call my mother").title, /warm check-in/);
match(makeDailyTarget("मैं हर सुबह टहलना चाहता हूँ", "hi").title, /10 मिनट/);
eq(judgeCheckin("Done, finished it"), "done");
eq(judgeCheckin("partly, a little"), "partial");
eq(judgeCheckin("missed today, no time"), "missed");
eq(judgeCheckin("हो गया, मैंने आज पूरा किया"), "done");
eq(judgeCheckin("आज छूट गया, समय नहीं मिला"), "missed");
match(replyFor("missed", "en"), /2-minute recovery/);
match(replyFor("done", "hi"), /संकल्प/);
match(replyFor("recovery", "en"), /survived the hard day/);
eq(recoveryPlan({ title: "Move" }).minutes, 2);
match(recoveryPlan({ title: "10 मिनट चलिए" }, "hi").title, /नई शुरुआत/);

// 60-second onboarding: 3 steps, small target automatic
const plan = onboardingPlan("I want to walk every morning");
eq(plan.totalSeconds, 60);
eq(plan.steps.length, 3);
eq(plan.target.minutes, 10);
eq(onboardingPlan(""), null);
match(onboardingPlan("मैं हर सुबह टहलना चाहता हूँ", "hi").steps[0].title, /बोलकर/);

// Excuse-to-Action demo fallback answers the obstacle in both active languages
eq(excusePlan("", null, "en"), null);
const tiredPlan = excusePlan("I am too tired today", { title: "Move for 10 minutes" }, "en");
eq(tiredPlan.minutes, 2);
eq(tiredPlan.reason, "tired");
match(tiredPlan.reply, /almost too easy/);
match(tiredPlan.reply, /Move for 10 minutes/);
const hindiExcuse = excusePlan("आज समय नहीं है", { title: "10 मिनट चलिए" }, "hi");
eq(hindiExcuse.reason, "time");
match(hindiExcuse.reply, /सिर्फ 2 मिनट/);
match(excusePlan("I keep scrolling on my phone", null, "en").reply, /face down/);

// Session proof counts move only on successful live calls
const zeroProof = emptyProofCounts();
deepEq(zeroProof, { heard: 0, understood: 0, spoken: 0, translated: 0 });
deepEq(recordProof(zeroProof, "heard", false), zeroProof);
eq(recordProof(zeroProof, "heard", true).heard, 1);
eq(recordProof(zeroProof, "understood", true).understood, 1);
eq(recordProof(zeroProof, "spoken", true).spoken, 1);
eq(recordProof(zeroProof, "translated", true).translated, 1);
deepEq(recordProof(zeroProof, "unknown", true), zeroProof);

// Six-language architecture, only English and Hindi active in stage 1
eq(UI_LANGUAGES.length, 6);
deepEq(UI_LANGUAGES.map(language => language.code), ["en", "hi", "bn", "mr", "te", "ta"]);
deepEq(activeUiLanguages().map(language => language.code), ["en", "hi"]);
eq(normalizeUiLanguage("hi"), "hi");
eq(normalizeUiLanguage("bn"), "en");
eq(normalizeUiLanguage("unknown"), "en");
deepEq(Object.keys(UI_STRINGS.hi).sort(), Object.keys(UI_STRINGS.en).sort());
eq(uiText("hi", "demoPill"), "● डेमो मोड, नमूना जवाब");
eq(uiText("bn", "demoPill"), "● Demo mode, sample replies");
match(uiText("en", "historyLine", { count: 3 }), /3 check-in/);
match(uiText("hi", "historyLine", { count: 3 }), /3 चेक-इन/);

// Gentle streak: missed never subtracts, recovery counts as kept
const s = streakSummary([{ status: "done" }, { status: "missed" }, { status: "recovery" }, { status: "partial" }]);
eq(s.kept, 3);
eq(s.missed, 1);
match(s.line, /never resets you to zero/);
match(streakSummary([{ status: "recovery" }], "hi").line, /शून्य/);
eq(streakSummary([]).kept, 0);

// Bilingual card: English + Devanagari Hindi + share text with link
const card = progressCard({ history: [{ status: "done" }, { status: "missed" }, { status: "recovery" }] });
match(card.en, /1 done/);
match(card.en, /2 days kept/);
match(card.hi, /संकल्प साथी/);
match(card.hi, /अकेले वादा न करें/);
match(card.shareText, /cunong05\.github\.io\/sankalp-saathi/);

console.log(`ALL TESTS PASS (${n} assertions)`);
