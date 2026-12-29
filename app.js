import {
  onboardingPlan, judgeCheckin, replyFor, recoveryPlan, progressCard,
  streakSummary, excusePlan, emptyProofCounts, recordProof, makeDailyTarget,
  upsertHistory, nextProofChips, proofMode, liveStatus, isMp3Bytes, targetTitleLine, LIVE_URL
} from "./logic.js?v=20261229-12";
import { UI_STRINGS, activeUiLanguages, normalizeUiLanguage, uiText } from "./i18n.js?v=20261229-12";

const $ = id => document.getElementById(id);
const readStored = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
let state = { history: [] };
try { state = JSON.parse(readStored("sankalp") || '{"history":[]}'); } catch { state = { history: [] }; }
if (!state || typeof state !== "object") state = { history: [] };
if (!Array.isArray(state.history)) state.history = [];
let target = state.target || null;
// Shareable language link: ?lang=bn or ?lang=mr opens straight in that language.
const urlLang = new URLSearchParams(location.search).get("lang");
let lang = normalizeUiLanguage(urlLang || readStored("sankalp-lang") || state.lang || "en");
let proofCounts = emptyProofCounts();
let proofChips = [{ key: "proofDemo", live: false }];
let lastExcuse = "";
let lastExcuseLive = false;
let lastReply = null; // { status, live } so language switches can re-render or clear it
let checkinInFlight = false;
let speakInFlight = false;
let currentAudio = null;

const save = () => {
  state.lang = lang;
  try {
    localStorage.setItem("sankalp", JSON.stringify(state));
    localStorage.setItem("sankalp-lang", lang);
  } catch { /* storage blocked/full: the session still works in memory */ }
};
const today = () => new Date().toISOString().slice(0, 10);
const t = (key, vars) => uiText(lang, key, vars);

function renderProof() {
  $("sessionStrip").textContent =
    `${t("sessionLabel")}: ${proofCounts.heard} ${t("heard")} · ` +
    `${proofCounts.understood} ${t("understood")} · ` +
    `${proofCounts.spoken} ${t("spoken")} · ` +
    `${proofCounts.translated} ${t("translated")}`;
  $("proofChips").innerHTML = proofChips.slice(-4).map(chip =>
    `<span class="proofchip ${chip.live ? "live" : "demo"}">${chip.live ? "✓" : "○"} ${t(chip.key)}</span>`
  ).join("");
}

function setMode() {
  // Text-live and voice-live are separate claims (tester round 4): a
  // live text step with 0 heard / 0 spoken must not read as a working
  // voice interaction.
  const status = liveStatus(proofCounts);
  const pill = $("modeBadge");
  pill.textContent = t(status === "voice" ? "liveVoicePill" : status === "text" ? "liveTextPill" : "demoPill");
  pill.classList.toggle("live", status !== "demo");
  pill.classList.toggle("demo", status === "demo");
  const note = $("modeNote");
  if (note) note.textContent = t(status === "voice" ? "liveVoiceNote" : status === "text" ? "liveTextNote" : "demoNote");
}

function liveProof(type, key) {
  proofCounts = recordProof(proofCounts, type, true);
  proofChips = nextProofChips(proofChips, key, true);
  setMode();
  renderProof();
}

function demoProof(key = "proofDemo") {
  // Demo fallback never downgrades a session that already proved live,
  // and never sits next to a live chip claiming the opposite.
  proofChips = nextProofChips(proofChips, key, false);
  setMode();
  renderProof();
}

async function postSarvam(body, timeoutMs = 30000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetch("/api/sarvam", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal
    });
  } finally { clearTimeout(timer); }
  if (!response.ok) throw new Error("live unavailable");
  return response.json();
}

async function liveReply(status, text) {
  try {
    const json = await postSarvam({ action: "checkin", status, lang, text, target });
    if (!json.reply) throw new Error("empty reply");
    liveProof("understood", "proofUnderstood");
    return { text: json.reply, live: true };
  } catch {
    demoProof();
    return { text: replyFor(status, lang), live: false };
  }
}

async function liveExcuseReply(excuse) {
  try {
    const json = await postSarvam({ action: "excuse", lang, text: excuse, target });
    if (!json.reply) throw new Error("empty reply");
    liveProof("understood", "proofUnderstood");
    return { text: json.reply, live: true };
  } catch {
    demoProof();
    return { text: excusePlan(excuse, target, lang).reply, live: false };
  }
}

function showTarget() {
  if (!target) return;
  $("targetTitle").textContent = targetTitleLine(target, t("minutes"));
  $("targetDetail").textContent = target.detail;
  $("step2").classList.remove("hidden");
}

function formatHistoryDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
  if (!match) return String(value || "");
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);
  const locale = (activeUiLanguages().find(language => language.code === lang) || {}).apiCode || "en-IN";
  let formatted;
  try {
    formatted = new Intl.DateTimeFormat(locale, {
      weekday: "short", day: "numeric", month: "short", year: "numeric"
    }).format(date);
  } catch { formatted = value; }
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (value === today()) return `${t("historyToday")} · ${formatted}`;
  if (value === yesterday) return `${t("historyYesterday")} · ${formatted}`;
  return formatted;
}

function renderProgress() {
  const summary = streakSummary(state.history, lang);
  $("streakLine").textContent = "🌱 " + summary.line +
    (summary.recovery ? " " + t("recoveryDays", { count: summary.recovery }) : "");
  const card = progressCard(state, lang);
  $("cardEn").textContent = card.primary;
  $("cardEn").lang = card.primaryLang;
  $("cardHi").textContent = card.secondary;
  $("cardHi").lang = card.secondaryLang;
  const checkinCount = summary.done + summary.partial + summary.missed + summary.recovery;
  $("historyLine").textContent = checkinCount === 1
    ? t("historyLineOne")
    : t("historyLine", { count: checkinCount });
  const langLabel = code => {
    const found = activeUiLanguages().find(language => language.code === code);
    return found ? found.nativeLabel + (code === "en" ? "" : " (" + found.label + ")") : code;
  };
  $("cardLangLine").textContent = t("cardLanguages", {
    primary: langLabel(card.primaryLang),
    secondary: langLabel(card.secondaryLang)
  });
  document.querySelectorAll("#cardLangChips .chip").forEach(chip => {
    const active = chip.dataset.lang === lang;
    chip.classList.toggle("active", active);
    chip.setAttribute("aria-pressed", active ? "true" : "false");
  });
  const recentHistory = state.history.slice(-7).reverse();
  $("historyTitle").classList.toggle("hidden", recentHistory.length === 0);
  $("historyList").innerHTML = recentHistory.map(item => {
    const status = ["done", "partial", "missed", "recovery"].includes(item.status) ? item.status : "partial";
    const statusKey = "status" + status[0].toUpperCase() + status.slice(1);
    const detailKey = "history" + status[0].toUpperCase() + status.slice(1) + "Detail";
    const icon = { done: "✓", partial: "◐", missed: "○", recovery: "↻" }[status];
    const dateLabel = formatHistoryDate(item.date)
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    return `<li class="history-item ${status}">
      <span class="history-icon" aria-hidden="true">${icon}</span>
      <span class="history-main">
        <span class="history-meta">${t("historyCheckinLabel")} · ${dateLabel}</span>
        <span class="history-detail">${t(detailKey)}</span>
      </span>
      <span class="history-status">${t(statusKey)}</span>
    </li>`;
  }).join("");
}

function showRecovery() {
  const plan = recoveryPlan(target, lang);
  $("recoveryTitle").textContent = plan.title;
  $("recoveryDetail").textContent = plan.detail;
  $("recoveryTimer").textContent = "2:00";
  $("startRecovery").disabled = false;
  $("doneRecovery").disabled = false;
  $("recovery").classList.remove("hidden");
}

async function translateProgressCard() {
  const requestLang = lang;
  const card = progressCard(state, requestLang);
  try {
    const json = await postSarvam({ action: "translate", lang: card.primaryLang, text: card.en });
    if (!json.translated_text) throw new Error("empty translation");
    // Ignore a late response if the user already switched language:
    // renderProgress has already drawn the stable local card.
    if (lang !== requestLang) return;
    $("cardEn").textContent = json.translated_text;
    liveProof("translated", "proofTranslated");
  } catch {
    if (lang === requestLang) demoProof("proofDemoTranslation");
  }
}

async function recordCheckin(status, text) {
  if (checkinInFlight) return;
  checkinInFlight = true;
  const button = $("submitCheckin");
  button.disabled = true;
  button.textContent = t("checkinSaving");
  document.querySelectorAll(".quick").forEach(b => b.disabled = true);
  $("simulateMissed").disabled = true;
  try {
    state.history = upsertHistory(state.history, { date: today(), status, text });
    save();
    const result = await liveReply(status, text);
    lastReply = { status, live: result.live };
    $("reply").textContent = result.text;
    $("speakReply").textContent = t("hearReply");
    if (status === "missed") showRecovery();
    else $("recovery").classList.add("hidden");
    $("speakReply").classList.remove("hidden");
    renderProgress();
    $("step3").classList.remove("hidden");
    await translateProgressCard();
  } finally {
    checkinInFlight = false;
    button.disabled = false;
    button.textContent = t("checkinButton");
    document.querySelectorAll(".quick").forEach(b => b.disabled = false);
    $("simulateMissed").disabled = false;
  }
}

function applyLanguage(nextLang) {
  lang = normalizeUiLanguage(nextLang);
  document.documentElement.lang = lang;
  document.title = t("pageTitle");
  $("lang").value = lang;
  document.querySelectorAll("[data-i18n]").forEach(element => {
    const value = t(element.dataset.i18n);
    if (value && value !== element.dataset.i18n) element.textContent = value;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  $("voiceHint").textContent = t("voiceHint");
  $("checkinHint").textContent = t("checkinHint");
  $("excuseHint").textContent = t("excuseHint");
  if (state.resolution) {
    target = makeDailyTarget(state.resolution, lang);
    state.target = target;
  }
  save();
  setMode();
  renderProof();
  // No stale text from the previous language: a demo reply re-renders in
  // the new language, a live reply (which we cannot re-translate here)
  // clears, and a quick-template check-in clears with it.
  if (lastReply && !lastReply.live) {
    $("reply").textContent = replyFor(lastReply.status, lang);
  }
  // A live reply stays visible across a language switch: wiping the
  // generated step, timer and hear button was a tester-reported loss.
  if (isQuickTemplate($("checkin").value)) $("checkin").value = "";
  $("copyFeedback").textContent = "";
  $("resetSessionHint").textContent = "";
  if (target) showTarget();
  renderProgress();
  if (!$("recovery").classList.contains("hidden")) {
    const plan = recoveryPlan(target, lang);
    $("recoveryTitle").textContent = plan.title;
    $("recoveryDetail").textContent = plan.detail;
  }
  if (lastExcuse && !$("excusePlan").classList.contains("hidden")) {
    if (!lastExcuseLive) {
      $("excuseReply").textContent = excusePlan(lastExcuse, target, lang).reply;
    }
    // Live step, its timer and hear button survive the switch as-is.
  }
}

function populateLanguages() {
  $("lang").innerHTML = activeUiLanguages().map(language =>
    `<option value="${language.code}">${language.nativeLabel}${language.code === "en" ? "" : " · " + language.label}</option>`
  ).join("");
  // The week card carries its own six-language switcher so the claim is
  // visible where the card is, not only in the onboarding select.
  $("cardLangChips").innerHTML = activeUiLanguages().map(language =>
    `<button class="chip" type="button" data-lang="${language.code}" aria-pressed="false">${language.nativeLabel}</button>`
  ).join("");
  document.querySelectorAll("#cardLangChips .chip").forEach(chip => {
    chip.onclick = () => applyLanguage(chip.dataset.lang);
  });
}

$("lang").onchange = () => applyLanguage($("lang").value);

$("makeTarget").onclick = () => {
  const resolution = $("resolution").value.trim();
  const plan = onboardingPlan(resolution, lang);
  if (!plan) {
    $("voiceHint").textContent = t("resolutionNeedText");
    $("resolution").focus();
    return;
  }
  target = plan.target;
  state.target = target;
  state.resolution = resolution;
  save();
  demoProof("proofLocal");
  showTarget();
  renderProgress();
  $("step2").scrollIntoView({ behavior: "smooth" });
};

document.querySelectorAll(".chip").forEach(chip => chip.onclick = () => {
  $("resolution").value = t(chip.dataset.exampleKey);
  $("resolution").focus();
});

function isQuickTemplate(value) {
  const text = (value || "").trim();
  if (!text) return true;
  return Object.values(UI_STRINGS).some(strings =>
    [strings.quickDoneText, strings.quickPartialText, strings.quickMissedText].includes(text));
}

document.querySelectorAll(".quick").forEach(button => button.onclick = () => {
  const key = {
    done: "quickDoneText",
    partial: "quickPartialText",
    missed: "quickMissedText"
  }[button.dataset.status];
  if (!isQuickTemplate($("checkin").value)) {
    $("checkinHint").textContent = t("quickKeptText");
    $("checkin").focus();
    return;
  }
  $("checkin").value = t(key);
  $("checkinHint").textContent = t("checkinHint");
});

$("submitCheckin").onclick = () => recordCheckin(judgeCheckin($("checkin").value), $("checkin").value);
$("simulateMissed").onclick = () => recordCheckin("missed", "Simulated missed day (demo)");

// 2-minute timers with pause/resume and reset (tester asked for both).
function makeTimer(displayId, startId, pauseId, resetId, doneKey) {
  const timer = { id: null, left: 120, running: false };
  const draw = () => {
    $(displayId).textContent = Math.floor(timer.left / 60) + ":" + String(timer.left % 60).padStart(2, "0");
  };
  const stop = () => { clearInterval(timer.id); timer.id = null; timer.running = false; };
  timer.start = () => {
    if (timer.running) return;
    if (timer.left <= 0) timer.left = 120;
    timer.running = true;
    $(startId).disabled = true;
    $(pauseId).textContent = t("timerPause");
    draw();
    timer.id = setInterval(() => {
      timer.left--;
      if (timer.left <= 0) {
        stop();
        timer.left = 0;
        $(displayId).textContent = t(doneKey);
        $(startId).disabled = false;
        return;
      }
      draw();
    }, 1000);
  };
  timer.pauseToggle = () => {
    if (timer.running) {
      stop();
      $(pauseId).textContent = t("timerResume");
      $(startId).disabled = false;
    } else if (timer.left > 0 && timer.left < 120) {
      timer.start();
    }
  };
  timer.reset = () => {
    stop();
    timer.left = 120;
    draw();
    $(startId).disabled = false;
    $(pauseId).textContent = t("timerPause");
  };
  timer.stop = stop;
  $(startId).onclick = timer.start;
  $(pauseId).onclick = timer.pauseToggle;
  $(resetId).onclick = timer.reset;
  return timer;
}
const recoveryTimer = makeTimer("recoveryTimer", "startRecovery", "pauseRecoveryTimer", "resetRecoveryTimer", "timerDone");
const excuseTimer = makeTimer("excuseTimer", "startExcuseTimer", "pauseExcuseTimer", "resetExcuseTimer", "excuseTimerDone");

$("doneRecovery").onclick = () => {
  recoveryTimer.stop();
  $("doneRecovery").disabled = true;
  state.history = upsertHistory(state.history, { date: today(), status: "recovery", text: "2-minute restart done" });
  save();
  lastReply = { status: "recovery", live: false };
  $("reply").textContent = replyFor("recovery", lang);
  $("recoveryTimer").textContent = t("dayKept");
  renderProgress();
  $("step3").classList.remove("hidden");
  $("step3").scrollIntoView({ behavior: "smooth" });
};

$("openExcuse").onclick = () => {
  $("excusePanel").classList.toggle("hidden");
  if (!$("excusePanel").classList.contains("hidden")) $("excuseText").focus();
};

$("makeExcuseStep").onclick = async () => {
  const excuse = $("excuseText").value.trim();
  if (!excuse) {
    $("excuseHint").textContent = t("excuseNeedText");
    $("excuseText").focus();
    return;
  }
  $("makeExcuseStep").disabled = true;
  $("makeExcuseStep").textContent = t("excuseWorking");
  try {
    const result = await liveExcuseReply(excuse);
    lastExcuse = excuse;
    lastExcuseLive = result.live;
    $("excuseReply").textContent = result.text;
    $("excuseTimer").textContent = "2:00";
    $("startExcuseTimer").disabled = false;
    $("doneExcuse").disabled = false;
    $("speakExcuse").textContent = t("excuseHear");
    $("excuseHint").textContent = t("excuseHint");
    $("excusePlan").classList.remove("hidden");
    // The 2-minute step is the centerpiece: highlight it, bring it to
    // the middle of the screen, and land focus on Hear Saathi so the
    // sequence Record, Understand, Hear, Start needs no hunting.
    $("excusePlan").classList.remove("spotlight");
    void $("excusePlan").offsetWidth;
    $("excusePlan").classList.add("spotlight");
    $("excusePlan").scrollIntoView({ behavior: "smooth", block: "center" });
    $("speakExcuse").focus({ preventScroll: true });
  } finally {
    $("makeExcuseStep").disabled = false;
    $("makeExcuseStep").textContent = t("excuseMake");
  }
};

$("doneExcuse").onclick = () => {
  excuseTimer.stop();
  $("doneExcuse").disabled = true;
  state.history = upsertHistory(state.history, {
    date: today(),
    status: "recovery",
    text: "Excuse-to-Action 2-minute step done"
  });
  save();
  $("excuseTimer").textContent = t("dayKept");
  $("excuseHint").textContent = t("excuseComplete");
  renderProgress();
  $("step3").classList.remove("hidden");
};

// One voice playback at a time, through a real <audio> element in the
// DOM. Tester round 4 found the player holding an empty 0-second WAV
// while status said preparing: the round-3 unlock wrote a silent WAV
// into the visible element before the TTS fetch, so any slow or failed
// fetch left that placeholder as the apparent result. Now the visible
// element is cleared before fetching and only ever receives a validated
// MP3 blob whose metadata duration is greater than zero; unlock happens
// through AudioContext inside the tap, never through the player src.
// Autoplay refusal, abort, or a hanging play() in headless browsers
// leaves the ready MP3 in visible controls with a tap-play hint, and
// spoken proof counts only when playback actually starts.
let currentAudioUrl = null;

function clearAudioPlayer(audio, state) {
  try { audio.pause(); } catch { /* already stopped */ }
  audio.removeAttribute("src");
  try { audio.load(); } catch { /* no source to reset */ }
  audio.classList.add("hidden");
  audio.dataset.state = state;
  delete audio.dataset.duration;
}

async function speakText(text, button, audioId) {
  if (speakInFlight || !text.trim()) return;
  speakInFlight = true;
  const hearButtons = [$("speakReply"), $("speakExcuse")];
  hearButtons.forEach(b => { b.disabled = true; });
  button.textContent = t("voicePreparing");
  const audio = $(audioId);
  if (currentAudio && currentAudio !== audio) {
    try { currentAudio.pause(); } catch { /* already stopped */ }
  }
  currentAudio = audio;
  clearAudioPlayer(audio, "preparing");
  // Unlock audio output synchronously inside the tap gesture.
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) { const ctx = new Ctx(); if (ctx.resume) ctx.resume(); }
  } catch { /* visible controls below are the fallback */ }
  let voiceReady = false;
  let spokenCounted = false;
  // Terminal status (tap-play ready, failure) stays on the button
  // label after re-enabling; there is no status line under the button.
  let buttonStatus = null;
  try {
    const json = await postSarvam({ action: "tts", lang, text: text.trim().slice(0, 400) }, 20000);
    if (!json.audio_base64) throw new Error("empty audio");
    const bytes = Uint8Array.from(atob(json.audio_base64), c => c.charCodeAt(0));
    if (!isMp3Bytes(bytes)) throw new Error("invalid audio");
    if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl);
    currentAudioUrl = URL.createObjectURL(new Blob([bytes], { type: json.mime || "audio/mpeg" }));
    audio.src = currentAudioUrl;
    audio.classList.remove("hidden");
    audio.dataset.state = "loading";
    // Prove the player holds playable voice before claiming ready:
    // metadata must load with a finite duration greater than zero.
    const duration = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("metadata timeout")), 8000);
      const done = fn => value => { clearTimeout(timer); fn(value); };
      audio.onloadedmetadata = done(() => resolve(audio.duration));
      audio.onerror = done(() => reject(new Error("audio error")));
      try { audio.load(); } catch (e) { clearTimeout(timer); reject(e); }
    });
    if (!Number.isFinite(duration) || duration <= 0) throw new Error("empty audio duration");
    voiceReady = true;
    audio.dataset.state = "ready";
    audio.dataset.duration = duration.toFixed(2);
    // Spoken proof only when playback truly starts, including a later
    // manual tap on the controls after an autoplay refusal.
    audio.onplaying = () => {
      if (spokenCounted) return;
      spokenCounted = true;
      audio.dataset.state = "playing";
      liveProof("spoken", "proofSpoken");
    };
    const finished = new Promise(resolve => {
      audio.onended = () => resolve("ended");
    });
    try {
      // play() can hang in headless/no-device browsers; never leave the
      // buttons locked forever waiting for it to settle.
      await Promise.race([
        audio.play(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("play timeout")), 8000))
      ]);
    } catch (playError) {
      // The voice itself is ready in the visible player; one tap plays
      // it. Not a failure of the live call, not counted as spoken yet.
      if (playError && (playError.name === "NotAllowedError" ||
          playError.name === "AbortError" || playError.message === "play timeout")) {
        try { audio.pause(); audio.currentTime = 0; } catch { /* keep ready player */ }
        audio.dataset.state = "ready";
        buttonStatus = t("voiceTapPlay");
        audio.focus({ preventScroll: true });
        return;
      }
      throw playError;
    }
    button.textContent = t("voiceSpeaking");
    await Promise.race([
      finished,
      new Promise(resolve => setTimeout(resolve, duration * 1000 + 10000))
    ]);
    audio.dataset.state = "ended";
  } catch {
    if (!voiceReady) clearAudioPlayer(audio, "failed");
    buttonStatus = t("voiceFailedRetry");
    // No demoProof here: a failed live TTS call is an error with a
    // retry, not a demo sample, and must not contradict the live pill.
  } finally {
    speakInFlight = false;
    hearButtons.forEach(b => {
      b.disabled = false;
      b.textContent = t(b.dataset.i18n);
    });
    if (buttonStatus) button.textContent = buttonStatus;
  }
}

$("speakReply").onclick = () => speakText($("reply").textContent, $("speakReply"), "replyAudio");
$("speakExcuse").onclick = () => speakText($("excuseReply").textContent, $("speakExcuse"), "excuseAudio");

async function copyShareText() {
  const text = progressCard(state, lang).shareText;
  try {
    await navigator.clipboard.writeText(text);
    $("copyFeedback").textContent = t("copied");
  } catch {
    $("copyFeedback").textContent = text;
  }
}
$("copyCard").onclick = copyShareText;

// Share goes to the phone share sheet (Web Share API) with the live URL;
// where that is unavailable the card text is copied instead, with a clear
// copied status. Guards stop double taps from stacking shares/downloads.
let shareInFlight = false;
$("shareCard").onclick = async () => {
  if (shareInFlight) return;
  shareInFlight = true;
  $("shareCard").disabled = true;
  try {
    const card = progressCard(state, lang);
    const text = card.primary + "\n" + card.secondary;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Sankalp Saathi", text, url: LIVE_URL });
        $("copyFeedback").textContent = t("cardShared");
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return; // user closed the sheet
      }
    }
    await copyShareText();
  } finally {
    shareInFlight = false;
    $("shareCard").disabled = false;
  }
};

function wrapCardLines(ctx, text, maxWidth) {
  const lines = [];
  let line = "";
  for (const word of String(text).split(/\s+/)) {
    const trial = line ? line + " " + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

// PNG progress card drawn on canvas from the same bilingual data, sized to
// the wrapped text so nothing is clipped.
function drawCardImage(card) {
  const W = 1080, pad = 72, inner = W - pad * 2;
  const measure = document.createElement("canvas").getContext("2d");
  measure.font = "600 46px system-ui, sans-serif";
  const primaryLines = wrapCardLines(measure, card.primary, inner);
  measure.font = "500 42px system-ui, sans-serif";
  const secondaryLines = wrapCardLines(measure, card.secondary, inner - 56);
  const lineH = 64, secLineH = 60;
  const H = pad + 70 + 36 + primaryLines.length * lineH + 44 +
    secondaryLines.length * secLineH + 56 + 44 + 54 + pad;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff7ea"; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#e8a558"; ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, W - 48, H - 48);
  let y = pad + 52;
  ctx.fillStyle = "#b85c14";
  ctx.font = "700 52px system-ui, sans-serif";
  ctx.fillText("Sankalp Saathi \u00b7 \u0938\u0902\u0915\u0932\u094d\u092a \u0938\u093e\u0925\u0940", pad, y);
  y += 36;
  ctx.fillStyle = "#2b2118";
  ctx.font = "600 46px system-ui, sans-serif";
  for (const line of primaryLines) { y += lineH; ctx.fillText(line, pad, y); }
  y += 44;
  const boxY = y - 8, boxH = secondaryLines.length * secLineH + 48;
  ctx.fillStyle = "#ffe9dd";
  ctx.beginPath(); ctx.roundRect(pad, boxY, inner, boxH, 24); ctx.fill();
  ctx.fillStyle = "#2b2118";
  ctx.font = "500 42px system-ui, sans-serif";
  let sy = boxY + 24;
  for (const line of secondaryLines) { sy += secLineH; ctx.fillText(line, pad + 28, sy - 14); }
  y = boxY + boxH + 44;
  ctx.fillStyle = "#b85c14";
  ctx.font = "600 36px system-ui, sans-serif";
  ctx.fillText(LIVE_URL, pad, y + 36);
  return canvas;
}

let downloadInFlight = false;
$("downloadCard").onclick = async () => {
  if (downloadInFlight) return;
  downloadInFlight = true;
  $("downloadCard").disabled = true;
  try {
    const canvas = drawCardImage(progressCard(state, lang));
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("png failed");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sankalp-saathi-progress.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    $("copyFeedback").textContent = t("cardDownloaded");
  } catch {
    $("copyFeedback").textContent = t("cardDownloadFailed");
  } finally {
    downloadInFlight = false;
    $("downloadCard").disabled = false;
  }
};

// One voice path everywhere: record, send to Saaras in live mode, and fall
// back honestly to typing plus a demo label when live voice is unavailable.
// Feedback at every stage (tester round 2): permission request, pulsing
// recording indicator with elapsed duration, processing state, and a
// friendly silence message instead of a fabricated reply.
async function recordTo(targetId, button, hintId) {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    $(hintId).textContent = t("recordingUnavailable");
    demoProof();
    return;
  }
  const restoreButton = () => {
    button.disabled = false;
    button.classList.remove("recording", "processing");
    button.textContent = t(button.dataset.i18n || "recordSaaras");
    button.onclick = () => recordTo(targetId, button, hintId);
  };
  try {
    $(hintId).textContent = t("micRequesting");
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data?.size) chunks.push(event.data); };
    let ticker = null;
    const startedAt = Date.now();
    recorder.onstop = async () => {
      if (ticker) clearInterval(ticker);
      stream.getTracks().forEach(track => track.stop());
      button.classList.remove("recording");
      button.classList.add("processing");
      button.disabled = true;
      button.textContent = t("transcribing");
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      const seconds = (Date.now() - startedAt) / 1000;
      // Silence or a tap too short to hold speech: say so kindly and
      // never invent a transcript or downgrade a live session.
      if (!blob.size || seconds < 0.8) {
        $(hintId).textContent = t("silenceHint");
        restoreButton();
        return;
      }
      $(hintId).textContent = t("transcribing");
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let binary = "";
      bytes.forEach(byte => binary += String.fromCharCode(byte));
      try {
        const json = await postSarvam({
          action: "stt",
          lang,
          mime: blob.type,
          audio_base64: btoa(binary)
        });
        if (json.silence || !String(json.transcript || "").trim()) {
          $(hintId).textContent = t("silenceHint");
          restoreButton();
          return;
        }
        $(targetId).value = json.transcript;
        $(hintId).textContent = "";
        liveProof("heard", "proofHeard");
      } catch {
        $(hintId).textContent = t("transcriptionDemo");
        demoProof();
      }
      restoreButton();
    };
    button.textContent = t("stopRecording");
    button.classList.add("recording");
    // Elapsed duration ticking up against the 30s cap, so the user can
    // see the recording is alive and how long they have spoken.
    const showElapsed = () => {
      const elapsed = Math.min(30, Math.floor((Date.now() - startedAt) / 1000));
      $(hintId).textContent = `● ${t("recordingNow")} 0:${String(elapsed).padStart(2, "0")} / 0:30`;
    };
    showElapsed();
    ticker = setInterval(showElapsed, 250);
    button.onclick = () => { if (recorder.state === "recording") recorder.stop(); };
    recorder.start(250);
    setTimeout(() => {
      if (recorder.state === "recording") recorder.stop();
    }, 30000);
  } catch {
    $(hintId).textContent = t("microphoneDenied");
    demoProof();
  }
}

$("recordBtn").onclick = () => recordTo("resolution", $("recordBtn"), "voiceHint");
$("recordCheckin").onclick = () => recordTo("checkin", $("recordCheckin"), "checkinHint");
$("recordExcuse").onclick = () => recordTo("excuseText", $("recordExcuse"), "excuseHint");

// Feedback (bottom section): sent to the maker's inbox through
// /api/feedback (destination hidden server-side), saved locally as a
// backup, plus a prefilled GitHub issue link as a second route.
let feedbackRating = 0;
let feedbackInFlight = false;
const starButtons = [...document.querySelectorAll(".star")];
starButtons.forEach(btn => {
  btn.onclick = () => {
    feedbackRating = Number(btn.dataset.rating);
    starButtons.forEach(b => {
      const on = Number(b.dataset.rating) <= feedbackRating;
      b.classList.toggle("selected", on);
      b.textContent = on ? "★" : "☆";
      b.setAttribute("aria-checked", Number(b.dataset.rating) === feedbackRating ? "true" : "false");
    });
  };
});
$("sendFeedback").onclick = async () => {
  if (feedbackInFlight) return;
  const text = $("feedbackText").value.trim();
  if (!feedbackRating && !text) {
    $("feedbackHint").textContent = t("feedbackNeedInput");
    return;
  }
  feedbackInFlight = true;
  const sendBtn = $("sendFeedback");
  sendBtn.disabled = true;
  starButtons.forEach(b => { b.disabled = true; });
  try {
    const saved = JSON.parse(localStorage.getItem("sankalp-feedback") || "[]");
    saved.push({ rating: feedbackRating, text, lang, at: new Date().toISOString() });
    localStorage.setItem("sankalp-feedback", JSON.stringify(saved));
  } catch { /* storage full/blocked: still offer the GitHub route below */ }
  const title = encodeURIComponent(`Feedback: ${feedbackRating ? feedbackRating + "/5" : "no rating"}`);
  const body = encodeURIComponent(`Rating: ${feedbackRating || "-"}/5\nLanguage: ${lang}\n\n${text}`);
  const link = $("feedbackGithub");
  link.href = `https://github.com/cunong05/sankalp-saathi/issues/new?title=${title}&body=${body}`;
  link.classList.remove("hidden");
  $("feedbackHint").textContent = t("feedbackSending");
  let sent = false;
  try {
    const resp = await fetch("/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ rating: feedbackRating, text, lang, website: $("feedbackWebsite").value })
    });
    sent = resp.ok;
  } catch { sent = false; }
  $("feedbackHint").textContent = t(sent ? "feedbackThanks" : "feedbackFailed");
  if (!sent) { sendBtn.disabled = false; starButtons.forEach(b => { b.disabled = false; }); }
  feedbackInFlight = false;
};

const resetDialog = $("resetDialog");
$("resetSession").onclick = () => {
  if (typeof resetDialog.showModal === "function") {
    resetDialog.showModal();
    $("resetCancel").focus();
  }
};
$("resetCancel").onclick = () => resetDialog.close();
resetDialog.addEventListener("click", (event) => {
  if (event.target === resetDialog) resetDialog.close();
});
$("resetConfirm").onclick = () => {
  resetDialog.close();
  state.history = [];
  proofCounts = emptyProofCounts();
  proofChips = [{ key: "proofDemo", live: false }];
  lastReply = null;
  $("checkin").value = "";
  $("reply").textContent = "";
  $("speakReply").classList.add("hidden");
  clearAudioPlayer($("replyAudio"), "reset");
  clearAudioPlayer($("excuseAudio"), "reset");
  $("replyAudio").onplaying = null;
  $("excuseAudio").onplaying = null;
  if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl);
  currentAudioUrl = null;
  currentAudio = null;
  $("recovery").classList.add("hidden");
  $("step3").classList.add("hidden");
  save();
  setMode();
  renderProof();
  renderProgress();
  $("resetSessionHint").textContent = t("resetSessionDone");
};

populateLanguages();
applyLanguage(lang);
if (target) {
  showTarget();
  renderProgress();
  if (state.history.length) $("step3").classList.remove("hidden");
}
window.__saathiBooted = true;
