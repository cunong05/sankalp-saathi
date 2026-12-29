import assert from "node:assert";
import { readFileSync } from "node:fs";
import {
  makeDailyTarget, onboardingPlan, judgeCheckin, replyFor, recoveryPlan,
  streakSummary, progressCard, excusePlan, emptyProofCounts, recordProof,
  upsertHistory, nextProofChips, proofMode, liveStatus, replyMatchesLanguage, isMp3Bytes, targetTitleLine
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

// Six-language architecture: stage 3 activates Telugu and Tamil too,
// completing all six locked languages.
eq(UI_LANGUAGES.length, 6);
deepEq(UI_LANGUAGES.map(language => language.code), ["en", "hi", "bn", "mr", "te", "ta"]);
deepEq(activeUiLanguages().map(language => language.code), ["en", "hi", "bn", "mr", "te", "ta"]);
eq(normalizeUiLanguage("hi"), "hi");
eq(normalizeUiLanguage("bn"), "bn");
eq(normalizeUiLanguage("mr"), "mr");
eq(normalizeUiLanguage("te"), "te");
eq(normalizeUiLanguage("ta"), "ta");
eq(normalizeUiLanguage("unknown"), "en");
for (const code of ["hi", "bn", "mr", "te", "ta"]) {
  deepEq(Object.keys(UI_STRINGS[code]).sort(), Object.keys(UI_STRINGS.en).sort());
}
eq(uiText("hi", "demoPill"), "○ पहला लाइव जवाब आने तक डेमो नमूने");
eq(uiText("bn", "demoPill"), "○ প্রথম লাইভ উত্তরের আগে ডেমো নমুনা");
eq(uiText("mr", "demoPill"), "○ पहिल्या लाइव्ह उत्तरापर्यंत डेमो नमुने");
eq(uiText("te", "demoPill"), "○ మొదటి లైవ్ సమాధానం వరకు డెమో నమూనాలు");
eq(uiText("ta", "demoPill"), "○ முதல் லைவ் பதில் வரும் வரை டெமோ மாதிரிகள்");
match(uiText("en", "historyLine", { count: 3 }), /3 check-in/);
match(uiText("hi", "historyLine", { count: 3 }), /3 चेक-इन/);
match(uiText("bn", "historyLine", { count: 3 }), /3টি চেক-ইন/);
match(uiText("mr", "historyLine", { count: 3 }), /3 चेक-इन/);
match(uiText("te", "historyLine", { count: 3 }), /3 చెక్-ఇన్/);
match(uiText("ta", "historyLine", { count: 3 }), /3 செக்-இன்கள்/);

// Bengali and Marathi logic: targets, replies, recovery, excuses, streak
match(makeDailyTarget("আমি প্রতিদিন সকালে হাঁটতে চাই", "bn").title, /10 মিনিট/);
match(makeDailyTarget("मला रोज सकाळी चालायचे आहे", "mr").title, /10 मिनिटे/);
match(makeDailyTarget("আমি আরও বই পড়তে চাই", "bn").title, /শিখুন/);
match(makeDailyTarget("मला जास्त पुस्तके वाचायची आहेत", "mr").title, /शिका/);
eq(judgeCheckin("হয়ে গেছে, আমি আজ শেষ করেছি"), "done");
eq(judgeCheckin("আজ বাদ গেছে, সময় পাইনি"), "missed");
eq(judgeCheckin("झाले, मी आज पूर्ण केले"), "done");
eq(judgeCheckin("आज चुकले, वेळ मिळाला नाही"), "missed");
match(replyFor("done", "bn"), /সংকল্প/);
match(replyFor("missed", "mr"), /वचन तुटत नाही/);
match(recoveryPlan({ title: "10 মিনিট হাঁটুন" }, "bn").title, /নতুন শুরু/);
match(recoveryPlan({ title: "10 मिनिटे चाला" }, "mr").title, /नवी सुरुवात/);
match(onboardingPlan("আমি হাঁটতে চাই", "bn").steps[0].title, /মুখে বলুন/);
match(onboardingPlan("मला चालायचे आहे", "mr").steps[0].title, /बोलून सांगा/);
const bengaliExcuse = excusePlan("আজ সময় নেই", { title: "10 মিনিট হাঁটুন" }, "bn");
eq(bengaliExcuse.reason, "time");
match(bengaliExcuse.reply, /শুধু 2 মিনিট/);
const marathiExcuse = excusePlan("आज वेळ नाही", { title: "10 मिनिटे चाला" }, "mr");
eq(marathiExcuse.reason, "time");
match(marathiExcuse.reply, /फक्त 2 मिनिटे/);
match(streakSummary([{ status: "recovery" }], "bn").line, /শূন্যে/);
match(streakSummary([{ status: "recovery" }], "mr").line, /शून्यावर/);

// Telugu and Tamil logic: targets, replies, recovery, excuses, streak
match(makeDailyTarget("నేను ప్రతిరోజూ ఉదయం నడవాలనుకుంటున్నాను", "te").title, /10 నిమిషాలు/);
match(makeDailyTarget("நான் தினமும் காலையில் நடக்க விரும்புகிறேன்", "ta").title, /10 நிமிடங்கள்/);
match(makeDailyTarget("నేను ఎక్కువ పుస్తకాలు చదవాలనుకుంటున్నాను", "te").title, /నేర్చుకోండి/);
match(makeDailyTarget("நான் அதிக புத்தகங்கள் படிக்க விரும்புகிறேன்", "ta").title, /கற்றுக்கொள்ளுங்கள்/);
eq(judgeCheckin("అయింది, నేను ఈరోజు పూర్తి చేశాను"), "done");
eq(judgeCheckin("ఈరోజు తప్పింది, సమయం దొరకలేదు"), "missed");
eq(judgeCheckin("முடிந்தது, நான் இன்று முடித்தேன்"), "done");
eq(judgeCheckin("இன்று தவறியது, நேரம் கிடைக்கவில்லை"), "missed");
match(replyFor("done", "te"), /సంకల్పం/);
match(replyFor("missed", "ta"), /வாக்குறுதி உடையாது/);
match(recoveryPlan({ title: "10 నిమిషాలు నడవండి" }, "te").title, /కొత్త ప్రారంభం/);
match(recoveryPlan({ title: "10 நிமிடங்கள் நடங்கள்" }, "ta").title, /புதிய தொடக்கம்/);
match(onboardingPlan("నేను నడవాలనుకుంటున్నాను", "te").steps[0].title, /గట్టిగా చెప్పండి/);
match(onboardingPlan("நான் நடக்க விரும்புகிறேன்", "ta").steps[0].title, /சத்தமாகச் சொல்லுங்கள்/);
const teluguExcuse = excusePlan("ఈరోజు సమయం లేదు", { title: "10 నిమిషాలు నడవండి" }, "te");
eq(teluguExcuse.reason, "time");
match(teluguExcuse.reply, /కేవలం 2 నిమిషాలు/);
const tamilExcuse = excusePlan("இன்று நேரம் இல்லை", { title: "10 நிமிடங்கள் நடங்கள்" }, "ta");
eq(tamilExcuse.reason, "time");
match(tamilExcuse.reply, /வெறும் 2 நிமிடங்கள்/);
match(streakSummary([{ status: "recovery" }], "te").line, /సున్నాకు/);
match(streakSummary([{ status: "recovery" }], "ta").line, /பூஜ்ஜியத்திற்கு/);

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
match(card.shareText, /sankalp-saathi-cunong\.vercel\.app/);
eq(card.shareText.includes("github.io"), false);


// QA Day 4 regressions: duplicate same-day check-ins count once
const dupDay = streakSummary([
  { date: "2026-12-28", status: "done" },
  { date: "2026-12-28", status: "done" },
  { date: "2026-12-28", status: "done" }
]);
eq(dupDay.kept, 1);
eq(dupDay.done, 1);
match(dupDay.line, /1 day kept/);
const upgradedDay = streakSummary([
  { date: "2026-12-28", status: "missed" },
  { date: "2026-12-28", status: "recovery" },
  { date: "2026-12-27", status: "done" }
]);
eq(upgradedDay.kept, 2);
eq(upgradedDay.missed, 0);
let hist = upsertHistory([], { date: "2026-12-28", status: "missed", text: "a" });
hist = upsertHistory(hist, { date: "2026-12-28", status: "done", text: "b" });
eq(hist.length, 1);
eq(hist[0].status, "done");
hist = upsertHistory(hist, { date: "2026-12-28", status: "recovery", text: "c" });
eq(hist[0].status, "done");

// QA Day 4: card follows the selected language, English second
const teCard = progressCard({ history: [{ date: "2026-12-28", status: "done" }] }, "te");
eq(teCard.primaryLang, "te");
match(teCard.primary, /సంకల్ప సాథి/);
eq(teCard.secondaryLang, "en");
match(teCard.secondary, /1 done/);
const taCard = progressCard({ history: [] }, "ta");
match(taCard.primary, /சங்கல்ப சாதி/);
const bnCard = progressCard({ history: [] }, "bn");
match(bnCard.primary, /সংকল্প সাথী/);
const enCard = progressCard({ history: [] }, "en");
eq(enCard.secondaryLang, "hi");
match(enCard.secondary, /संकल्प साथी/);
match(teCard.shareText, /sankalp-saathi-cunong\.vercel\.app/);

// QA Day 4: proof chips never duplicate and never mix demo with live
let chips = [{ key: "proofDemo", live: false }];
chips = nextProofChips(chips, "proofDemo", false);
eq(chips.length, 1);
chips = nextProofChips(chips, "proofUnderstood", true);
deepEq(chips, [{ key: "proofUnderstood", live: true }]);
chips = nextProofChips(chips, "proofDemo", false);
deepEq(chips, [{ key: "proofUnderstood", live: true }]);
chips = nextProofChips(chips, "proofHeard", true);
chips = nextProofChips(chips, "proofHeard", true);
eq(chips.length, 2);
eq(proofMode(emptyProofCounts()), "demo");
eq(proofMode(recordProof(emptyProofCounts(), "spoken", true)), "live");
eq(proofMode(recordProof(emptyProofCounts(), "spoken", false)), "demo");

// QA Day 4: duration is not repeated in the promise title line
eq(targetTitleLine({ title: "Move for 10 minutes", minutes: 10 }, "min"), "Move for 10 minutes");
eq(targetTitleLine({ title: "Save a small amount today", minutes: 2 }, "min"), "Save a small amount today · 2 min");

// Tester 29 Dec: brand tagline is Hindi in every language, no English subtitle left
eq(uiText("bn", "heroHindi"), UI_STRINGS.en.heroHindi);
eq(uiText("te", "heroHindi"), UI_STRINGS.en.heroHindi);
eq(uiText("ta", "heroHindi"), UI_STRINGS.en.heroHindi);
eq(uiText("en", "heroHindi"), "रोज़ एक छोटा वादा। मुश्किल दिन में भी।");
match(uiText("hi", "quickMissedText"), /समय नहीं मिला/);
match(uiText("te", "checkinSaving"), /చెక్-ఇన్/);
match(uiText("ta", "quickKeptText"), /செக்-இன்/);

// Hear-button double-tap guard: status text exists in all six languages,
// and app.js locks playback so repeat taps cannot spam TTS or audio.
for (const code of ["en", "hi", "bn", "mr", "te", "ta"]) {
  eq(typeof uiText(code, "voicePreparing"), "string");
  eq(uiText(code, "voicePreparing") === "voicePreparing", false);
  eq(uiText(code, "voiceSpeaking").includes("🔊"), true);
}
const appSource = readFileSync(new URL("../app.js", import.meta.url), "utf8");
match(appSource, /if \(speakInFlight \|\| !text\.trim\(\)\) return;/);
match(appSource, /hearButtons\.forEach\(b => \{ b\.disabled = true; \}\);/);
match(appSource, /audio\.onended = \(\) => resolve\("ended"\);/);
match(appSource, /speakInFlight = false;/);

// Feedback section: strings in all six languages, double-tap guard,
// hidden-email route via /api/feedback, local backup, GitHub second route.
for (const code of ["en", "hi", "bn", "mr", "te", "ta"]) {
  for (const key of ["feedbackTitle", "feedbackIntro", "feedbackRatingLabel", "feedbackPlaceholder", "feedbackSend", "feedbackThanks", "feedbackGithub", "feedbackNeedInput", "feedbackSending", "feedbackFailed"]) {
    eq(typeof uiText(code, key), "string");
    eq(uiText(code, key) === key, false);
  }
}
match(appSource, /if \(feedbackInFlight\) return;/);
match(appSource, /sendBtn\.disabled = true;/);
match(appSource, /sankalp-feedback/);
match(appSource, /github\.com\/cunong05\/sankalp-saathi\/issues\/new/);
const indexSource = readFileSync(new URL("../index.html", import.meta.url), "utf8");
match(indexSource, /id="feedbackCard"/);
eq(indexSource.indexOf('id="feedbackCard"') > indexSource.indexOf('class="story"'), true);
eq((indexSource.match(/class="star"/g) || []).length, 5);


match(appSource, /fetch\("\/api\/feedback"/);
const feedbackApi = readFileSync(new URL("../api/feedback.js", import.meta.url), "utf8");
match(feedbackApi, /process\.env\.FEEDBACK_EMAIL/);
eq(feedbackApi.includes("@gmail"), false);
eq(appSource.includes("@gmail"), false);
eq(indexSource.includes("@gmail"), false);
match(feedbackApi, /rateLimited/);

// Progress card share/download: Web Share with live URL, PNG canvas, guards
match(appSource, /navigator\.share\(\{ title: "Sankalp Saathi", text, url: LIVE_URL \}\)/);
match(appSource, /if \(shareInFlight\) return;/);
match(appSource, /if \(downloadInFlight\) return;/);
match(appSource, /canvas\.toBlob\(resolve, "image\/png"\)/);
match(appSource, /sankalp-saathi-progress\.png/);
match(indexSource, /id="downloadCard"/);
eq(appSource.includes("github.io"), false);
eq(indexSource.includes("github.io"), false);
const logicSource = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
eq(logicSource.includes("github.io"), false);
match(logicSource, /LIVE_URL = "https:\/\/sankalp-saathi-cunong\.vercel\.app\/"/);
const i18nSource = readFileSync(new URL("../i18n.js", import.meta.url), "utf8");
eq((i18nSource.match(/downloadCard:/g) || []).length, 6);
eq((i18nSource.match(/cardDownloaded:/g) || []).length, 6);

// Tester fixes 29 Dec: voice timeout/retry, language-switch state,
// complete dynamic i18n, sequential numbering, contextual record labels,
// timer pause/reset, slim mobile status bar, working labels.
match(appSource, /postSarvam\(\{ action: "tts"[^}]*\}, 20000\)/);
match(appSource, /voiceFailedRetry/);
eq(appSource.includes('t("voiceNeedsLive")'), false);
eq(appSource.includes('$("excusePlan").classList.add("hidden");\n      lastExcuse = ""'), false);
match(appSource, /renderProgress\(\);\n  if \(!\$\("recovery"\)/);
for (const key of ["voiceFailedRetry","recordResolution","recordExcuseLabel","recordCheckinLabel","timerPause","timerResume","timerReset","excuseWorking"]) {
  eq((i18nSource.match(new RegExp(key + ":", "g")) || []).length, 6);
}
for (const code of ["en","hi","bn","mr","te","ta"]) {
  match(UI_STRINGS[code].excuseTitle, /^2\. /);
  match(UI_STRINGS[code].todayTitle, /^3\. /);
  match(UI_STRINGS[code].weekTitle, /^4\. /);
  eq(UI_STRINGS[code].heroHindi, UI_STRINGS.en.heroHindi);
}
match(indexSource, /id="recordBtn"[^>]*data-i18n="recordResolution"/);
match(indexSource, /id="recordExcuse"[^>]*data-i18n="recordExcuseLabel"/);
match(indexSource, /id="recordCheckin"[^>]*data-i18n="recordCheckinLabel"/);
match(indexSource, /id="pauseExcuseTimer"/);
match(indexSource, /id="resetExcuseTimer"/);
match(indexSource, /id="pauseRecoveryTimer"/);
match(indexSource, /id="resetRecoveryTimer"/);
match(appSource, /timer\.pauseToggle/);
match(appSource, /timer\.reset/);
match(appSource, /excuseWorking/);
const cssSource = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
match(cssSource, /\.statusbar\{justify-content:flex-start;flex-wrap:nowrap/);
match(indexSource, /20261229-12/);

// Tester round 2 (29 Dec): honest demo/live explanation, six-language
// onboarding, recording feedback, step centerpiece, silence handling.
for (const key of ["languageHint","demoNote","liveNote","micRequesting","silenceHint","flowSteps"]) {
  eq((i18nSource.match(new RegExp(key + ":", "g")) || []).length, 6);
}
for (const code of ["en","hi","bn","mr","te","ta"]) {
  for (const name of ["English","हिन्दी","বাংলা","मराठी","తెలుగు","தமிழ்"]) {
    eq(UI_STRINGS[code].stepSayDetail.includes(name), true);
  }
  eq(UI_STRINGS[code].demoPill.startsWith("○"), true);
  eq(UI_STRINGS[code].flowSteps.includes("2"), true);
}
eq(activeUiLanguages().length, 6);
match(indexSource, /id="modeNote"/);
match(indexSource, /data-i18n="languageHint"/);
match(indexSource, /data-i18n="flowSteps"/);
eq(indexSource.indexOf('id="speakExcuse"') < indexSource.indexOf('id="startExcuseTimer"'), true);
match(appSource, /micRequesting/);
match(appSource, /classList\.add\("recording"\)/);
match(appSource, /0:30/);
match(appSource, /classList\.add\("processing"\)/);
match(appSource, /silenceHint/);
match(appSource, /json\.silence/);
match(appSource, /spotlight/);
match(appSource, /block: "center"/);
match(appSource, /liveTextNote/);
match(cssSource, /@keyframes recpulse/);
match(cssSource, /\.excuse-plan\.spotlight/);
const apiSource = readFileSync(new URL("../api/sarvam.js", import.meta.url), "utf8");
match(apiSource, /silence: true/);
match(apiSource, /tailored to that obstacle/);
for (const code of ["en-IN","hi-IN","bn-IN","mr-IN","te-IN","ta-IN"]) {
  eq(apiSource.includes(code), true);
}
match(apiSource, /language_code: langCode\(lang\)/);
match(apiSource, /form\.append\("language_code", langCode\(lang\)\)/);

// Tester round 3 (29 Dec): hear buttons use a real DOM audio element with
// tap-gesture unlock and tap-to-play fallback, never a detached Audio().
match(indexSource, /<audio id="replyAudio" class="voiceplayer hidden" controls/);
match(indexSource, /<audio id="excuseAudio" class="voiceplayer hidden" controls/);
eq(appSource.includes("audio.src = SILENT_WAV"), false);
match(appSource, /createObjectURL\(new Blob/);
match(appSource, /NotAllowedError/);
match(appSource, /voiceTapPlay/);
eq(appSource.includes("new Audio("), false);
for (const code of ["en", "hi", "bn", "mr", "te", "ta"]) {
  eq(uiText(code, "voiceTapPlay") === "voiceTapPlay", false);
  eq(uiText(code, "cardLanguages", { primary: "A", secondary: "B" }).includes("A + B"), true);
  eq(uiText(code, "historyLineOne").includes("1"), true);
}
// Grammar: singular day/check-in, plural otherwise, no "(s)" anywhere.
const oneDay = progressCard({ history: [{ date: "2026-12-29", status: "done" }] }, "en");
match(oneDay.primary, /1 day kept/);
eq(oneDay.primary.includes("1 days"), false);
const twoDays = progressCard({ history: [
  { date: "2026-12-28", status: "done" }, { date: "2026-12-29", status: "done" }
] }, "en");
match(twoDays.primary, /2 days kept/);
eq(uiText("en", "historyLineOne").startsWith("1 check-in saved"), true);
eq(uiText("en", "historyLine", { count: 3 }).startsWith("3 check-ins saved"), true);
eq(JSON.stringify(UI_STRINGS).includes("(s)"), false);
match(appSource, /checkinCount === 1/);
// Section numbering identical in static HTML and i18n: 1, 2, 3, 4.
match(indexSource, /data-i18n="onboardTitle">1\./);
match(indexSource, /data-i18n="excuseTitle">2\./);
match(indexSource, /data-i18n="todayTitle">3\./);
match(indexSource, /data-i18n="weekTitle">4\./);
for (const code of ["en", "hi", "bn", "mr", "te", "ta"]) {
  eq(uiText(code, "onboardTitle").startsWith("1."), true);
  eq(uiText(code, "excuseTitle").startsWith("2."), true);
  eq(uiText(code, "todayTitle").startsWith("3."), true);
  eq(uiText(code, "weekTitle").startsWith("4."), true);
}
// Week card: all six languages selectable on the card, primary follows.
for (const code of ["en", "hi", "bn", "mr", "te", "ta"]) {
  const card = progressCard({ history: [{ date: "2026-12-29", status: "done" }] }, code);
  eq(card.primaryLang, code);
  eq(card.secondaryLang, code === "en" ? "hi" : "en");
}
match(indexSource, /id="cardLangChips"/);
match(indexSource, /id="cardLangLine"/);
match(appSource, /cardLangChips/);
match(appSource, /chip\.onclick = \(\) => applyLanguage\(chip\.dataset\.lang\);/);
// Blank-page hardening: corrupt storage cannot kill the module, boot
// watchdog and noscript present, index served no-store.
match(appSource, /readStored/);
match(appSource, /__saathiBooted = true/);
match(indexSource, /__saathiBooted/);
match(indexSource, /<noscript>/);
const vercelSource = readFileSync(new URL("../vercel.json", import.meta.url), "utf8");
match(vercelSource, /no-store/);


// Tester round 4 (29 Dec): reply language follows the selected UI
// language, honest text-live vs voice-live label, no empty-WAV player,
// favicon 404 fixed.
eq(replyMatchesLanguage("Put your shoes on and stand outside for two minutes.", "hi"), false);
eq(replyMatchesLanguage("जूते पहनकर दो मिनट बाहर खड़े हो जाइए।", "hi"), true);
eq(replyMatchesLanguage("জুতা পরে দুই মিনিট বাইরে দাঁড়ান।", "bn"), true);
eq(replyMatchesLanguage("Put your shoes on and stand outside.", "bn"), false);
eq(replyMatchesLanguage("बूट घालून दोन मिनिटे बाहेर उभे राहा.", "mr"), true);
eq(replyMatchesLanguage("బూట్లు వేసుకుని రెండు నిమిషాలు బయట నిలబడండి.", "te"), true);
eq(replyMatchesLanguage("காலணி அணிந்து இரண்டு நிமிடங்கள் வெளியே நில்லுங்கள்.", "ta"), true);
eq(replyMatchesLanguage("जूते पहनकर दो मिनट बाहर खड़े हो जाइए।", "en"), false);
eq(replyMatchesLanguage("Put your shoes on for two minutes.", "en"), true);
match(apiSource, /ensureReplyLanguage/);
match(apiSource, /replyMatchesLanguage\(reply, lang\)/);
match(apiSource, /target_language_code: langCode\(lang\)/);
match(apiSource, /even if the user wrote in another language/);
eq(liveStatus(emptyProofCounts()), "demo");
eq(liveStatus({ heard: 0, understood: 1, spoken: 0, translated: 0 }), "text");
eq(liveStatus({ heard: 0, understood: 0, spoken: 0, translated: 1 }), "text");
eq(liveStatus({ heard: 1, understood: 1, spoken: 0, translated: 0 }), "voice");
eq(liveStatus({ heard: 0, understood: 1, spoken: 1, translated: 0 }), "voice");
for (const key of ["liveTextPill", "liveVoicePill", "liveTextNote", "liveVoiceNote"]) {
  eq((i18nSource.match(new RegExp(key + ":", "g")) || []).length, 6);
}
for (const code of ["en", "hi", "bn", "mr", "te", "ta"]) {
  eq(uiText(code, "liveTextPill") === uiText(code, "liveVoicePill"), false);
  eq(uiText(code, "liveTextNote") === "liveTextNote", false);
}
match(appSource, /liveStatus\(proofCounts\)/);
match(appSource, /liveTextPill/);
match(appSource, /liveVoicePill/);
eq(isMp3Bytes(new Uint8Array(2048).fill(0)), false);
const mp3Frame = new Uint8Array(2048); mp3Frame[0] = 0xff; mp3Frame[1] = 0xf3;
eq(isMp3Bytes(mp3Frame), true);
const id3 = new Uint8Array(2048); id3.set([0x49, 0x44, 0x33]);
eq(isMp3Bytes(id3), true);
const wav = new Uint8Array(2048); wav.set([0x52, 0x49, 0x46, 0x46]);
eq(isMp3Bytes(wav), false);
eq(isMp3Bytes(new Uint8Array([0xff, 0xf3])), false);
match(appSource, /isMp3Bytes\(bytes\)/);
match(appSource, /clearAudioPlayer\(audio, "preparing"\)/);
match(appSource, /audio\.onloadedmetadata/);
match(appSource, /duration <= 0/);
match(appSource, /audio\.dataset\.duration = duration\.toFixed\(2\)/);
match(appSource, /audio\.onplaying/);
match(appSource, /play timeout/);
match(apiSource, /isMp3Bytes\(audioBytes\)/);
match(indexSource, /rel="icon" type="image\/svg\+xml" href="favicon\.svg/);
const faviconSource = readFileSync(new URL("../favicon.svg", import.meta.url), "utf8");
match(faviconSource, /<svg/);

// Tester round 5 (29 Dec): voice status lives only on the hear button
// label. No duplicate status line under either hear button, in any
// language; the audio player controls stay visible as the fallback.
eq(indexSource.includes("replyVoiceHint"), false);
eq(indexSource.includes("excuseVoiceHint"), false);
eq(appSource.includes("VoiceHint"), false);
match(appSource, /async function speakText\(text, button, audioId\)/);
match(appSource, /button\.textContent = t\("voicePreparing"\)/);
match(appSource, /button\.textContent = t\("voiceSpeaking"\)/);
match(appSource, /buttonStatus = t\("voiceTapPlay"\)/);
match(appSource, /buttonStatus = t\("voiceFailedRetry"\)/);
match(appSource, /if \(buttonStatus\) button\.textContent = buttonStatus;/);
match(indexSource, /<audio id="replyAudio" class="voiceplayer hidden" controls/);
match(indexSource, /<audio id="excuseAudio" class="voiceplayer hidden" controls/);
for (const key of ["voicePreparing", "voiceSpeaking", "voiceTapPlay", "voiceFailedRetry"]) {
  eq((i18nSource.match(new RegExp(key + ":", "g")) || []).length, 6);
}


// Tester round 6 (29 Dec): check-in history is detailed and readable,
// and the footer reset clears saved check-ins plus session counters only
// after confirmation, in all six languages.
for (const key of [
  "historyRecentTitle", "historyCheckinLabel", "historyToday", "historyYesterday",
  "historyDoneDetail", "historyPartialDetail", "historyMissedDetail",
  "historyRecoveryDetail", "resetSession", "resetSessionConfirm", "resetSessionDone", "resetCancel"
]) {
  eq((i18nSource.match(new RegExp(key + ":", "g")) || []).length, 6);
}
for (const code of ["en", "hi", "bn", "mr", "te", "ta"]) {
  for (const key of ["statusDone", "statusPartial", "statusMissed", "statusRecovery"]) {
    eq(uiText(code, key) === key, false);
    eq(uiText(code, key).length > 2, true);
  }
  eq(uiText(code, "historyPartialDetail").includes("2"), false);
  eq(uiText(code, "historyRecoveryDetail").includes("2"), true);
  eq(uiText(code, "resetSessionConfirm").length > 20, true);
}
eq(uiText("en", "statusPartial"), "Partly done");
match(indexSource, /id="historyTitle"[^>]*data-i18n="historyRecentTitle"/);
match(indexSource, /id="historyList" aria-labelledby="historyTitle"/);
match(indexSource, /<footer>[\s\S]*data-i18n="footer"[\s\S]*id="resetSession"[^>]*data-i18n="resetSession"[\s\S]*id="resetSessionHint"[\s\S]*<\/footer>/);
match(appSource, /state\.history\.slice\(-7\)\.reverse\(\)/);
match(appSource, /class="history-item \$\{status\}"/);
match(appSource, /class="history-icon" aria-hidden="true"/);
match(appSource, /historyCheckinLabel/);
match(appSource, /formatHistoryDate\(item\.date\)/);
match(appSource, /Intl\.DateTimeFormat\(locale/);
match(appSource, /weekday: "short", day: "numeric", month: "short", year: "numeric"/);
match(appSource, /historyToday/);
match(appSource, /historyYesterday/);
for (const icon of ["✓", "◐", "○", "↻"]) eq(appSource.includes(icon), true);
match(cssSource, /\.history-item\.partial\{/);
match(cssSource, /\.history-item\.done\{/);
match(cssSource, /\.history-item\.missed\{/);
match(cssSource, /\.history-item\.recovery\{/);
match(cssSource, /button\.reset-session\{/);
match(appSource, /\$\("resetSession"\)\.onclick/);
match(indexSource, /<dialog id="resetDialog"[^>]*aria-labelledby="resetDialogTitle"/);
match(indexSource, /id="resetCancel"[^>]*data-i18n="resetCancel"/);
match(indexSource, /id="resetConfirm"[^>]*data-i18n="resetSession"/);
match(appSource, /resetDialog\.showModal\(\)/);
match(appSource, /\$\("resetCancel"\)\.onclick/);
match(appSource, /\$\("resetConfirm"\)\.onclick/);
eq(appSource.includes("window.confirm"), false);
match(cssSource, /\.reset-dialog::backdrop\{/);
match(appSource, /state\.history = \[\];/);
match(appSource, /proofCounts = emptyProofCounts\(\);/);
match(appSource, /proofChips = \[\{ key: "proofDemo", live: false \}\];/);
match(appSource, /\$\("step3"\)\.classList\.add\("hidden"\)/);
match(appSource, /resetSessionDone/);
match(appSource, /clearAudioPlayer\(\$\("replyAudio"\), "reset"\)/);
match(appSource, /clearAudioPlayer\(\$\("excuseAudio"\), "reset"\)/);
match(appSource, /resetSessionHint"\).textContent = "";/);
eq(appSource.includes('localStorage.removeItem("sankalp-lang")'), false);
match(indexSource, /20261229-12/);

console.log(`ALL TESTS PASS (${n} assertions)`);
