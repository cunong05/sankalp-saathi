import { onboardingPlan, judgeCheckin, replyFor, recoveryPlan, progressCard, streakSummary } from "./logic.js";

const $ = id => document.getElementById(id);
const state = JSON.parse(localStorage.getItem("sankalp") || '{"history":[]}');
if (!Array.isArray(state.history)) state.history = [];
let target = state.target || null;
let recoveryTimerId = null;
const save = () => localStorage.setItem("sankalp", JSON.stringify(state));
const today = () => new Date().toISOString().slice(0, 10);

async function liveReply(status, lang, text) {
  // Optional live path: serverless proxy holds the key. Any failure = demo reply.
  try {
    const r = await fetch("/api/sarvam", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "checkin", status, lang, text, target }) });
    if (!r.ok) throw new Error("proxy " + r.status);
    const j = await r.json();
    if (j.reply) { $("modeBadge").textContent = "Live mode: Sarvam via secure proxy"; return j.reply; }
    throw new Error("no reply");
  } catch { return replyFor(status, lang); }
}

function showTarget() {
  $("targetTitle").textContent = target.title + " · " + target.minutes + " min";
  $("targetDetail").textContent = target.detail;
  $("step2").classList.remove("hidden");
}

function renderProgress() {
  const s = streakSummary(state.history);
  $("streakLine").textContent = "🌱 " + s.line + (s.recovery ? " Recovery days: " + s.recovery + "." : "");
  const card = progressCard(state);
  $("cardEn").textContent = card.en;
  $("cardHi").textContent = card.hi;
  $("historyLine").textContent = state.history.length + " check-in(s) saved in this browser. Kept days only ever grow.";
  $("historyList").innerHTML = state.history.slice(-7).map(h =>
    `<li class="${h.status}">${h.date.slice(5)} · ${h.status}</li>`).join("");
}

function showRecovery() {
  const p = recoveryPlan(target);
  $("recoveryTitle").textContent = p.title;
  $("recoveryDetail").textContent = p.detail;
  $("recoveryTimer").textContent = "2:00";
  $("startRecovery").disabled = false;
  $("doneRecovery").disabled = false;
  $("recovery").classList.remove("hidden");
}

async function recordCheckin(status, text) {
  state.history.push({ date: today(), status, text }); save();
  $("reply").textContent = await liveReply(status, $("lang").value, text);
  if (status === "missed") showRecovery(); else $("recovery").classList.add("hidden");
  $("speakReply").classList.remove("hidden");
  renderProgress();
  try { // Live Mayura translation when proxy has a key; demo card stays otherwise.
    const r = await fetch("/api/sarvam", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "translate", text: progressCard(state).en }) });
    if (r.ok) { const j = await r.json(); if (j.translated_text) $("cardHi").textContent = j.translated_text; }
  } catch {}
  $("step3").classList.remove("hidden");
}

$("makeTarget").onclick = () => {
  const plan = onboardingPlan($("resolution").value);
  if (!plan) { $("resolution").focus(); return; }
  target = plan.target;
  state.target = target; state.resolution = $("resolution").value.trim(); save();
  showTarget(); renderProgress();
  $("step2").scrollIntoView({ behavior: "smooth" });
};

document.querySelectorAll(".chip").forEach(c => c.onclick = () => { $("resolution").value = c.dataset.example; $("resolution").focus(); });

document.querySelectorAll(".quick").forEach(b => b.onclick = () => {
  $("checkin").value = { done: "Done, I finished it today", partial: "Partly done, a little today", missed: "Missed today, no time" }[b.dataset.status];
});

$("submitCheckin").onclick = () => recordCheckin(judgeCheckin($("checkin").value), $("checkin").value);

// Demo of the hard day: a missed day is recorded, kept days stay, recovery opens.
$("simulateMissed").onclick = () => recordCheckin("missed", "Simulated missed day (demo)");

$("startRecovery").onclick = () => {
  let left = 120;
  $("startRecovery").disabled = true;
  const tick = () => {
    $("recoveryTimer").textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
    if (left <= 0) { clearInterval(recoveryTimerId); $("recoveryTimer").textContent = "Done. Mark it below."; return; }
    left--;
  };
  tick();
  recoveryTimerId = setInterval(tick, 1000);
};

$("doneRecovery").onclick = async () => {
  clearInterval(recoveryTimerId);
  $("doneRecovery").disabled = true;
  state.history.push({ date: today(), status: "recovery", text: "2-minute restart done" }); save();
  $("reply").textContent = replyFor("recovery", $("lang").value);
  $("recoveryTimer").textContent = "✓ Day kept";
  renderProgress();
  $("step3").classList.remove("hidden");
  $("step3").scrollIntoView({ behavior: "smooth" });
};

$("speakReply").onclick = async () => {
  // Live Bulbul TTS via proxy; in demo mode there is no audio, say so plainly.
  try {
    const r = await fetch("/api/sarvam", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "tts", lang: $("lang").value, text: $("reply").textContent }) });
    if (!r.ok) throw new Error("proxy " + r.status);
    const j = await r.json();
    new Audio("data:" + (j.mime || "audio/mpeg") + ";base64," + j.audio_base64).play();
  } catch { $("reply").textContent += " (Voice reply needs live mode.)"; }
};

async function copyShareText() {
  const text = progressCard(state).shareText;
  try { await navigator.clipboard.writeText(text); $("copyFeedback").textContent = "Copied. Paste it anywhere: English, Hindi and the demo link."; }
  catch { $("copyFeedback").textContent = text; }
}
$("copyCard").onclick = copyShareText;
$("shareCard").onclick = async () => {
  const text = progressCard(state).shareText;
  if (navigator.share) { try { await navigator.share({ title: "Sankalp Saathi", text }); return; } catch {} }
  copyShareText();
};

$("voiceBtn").onclick = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { $("voiceHint").textContent = "Voice input is not available in this browser. Typing works, and live mode uses Sarvam Saaras."; return; }
  const rec = new SR();
  rec.lang = $("lang").value === "hi" ? "hi-IN" : "en-IN";
  rec.onresult = e => { $("resolution").value = e.results[0][0].transcript; };
  rec.onerror = () => { $("voiceHint").textContent = "Could not hear that. Please type it instead."; };
  rec.start();
};


// MediaRecorder -> proxy action stt (Saaras). Demo/no proxy: honest hint, typing stays.
async function recordTo(targetId, btn) {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    $("voiceHint").textContent = "Recording is not available in this browser. Typing works.";
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream);
    const chunks = [];
    rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      btn.textContent = btn.dataset.label;
      const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
      const buf = new Uint8Array(await blob.arrayBuffer());
      let bin = ""; buf.forEach(b => bin += String.fromCharCode(b));
      try {
        const r = await fetch("/api/sarvam", { method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "stt", lang: $("lang").value, mime: blob.type, audio_base64: btoa(bin) }) });
        if (!r.ok) throw new Error("proxy " + r.status);
        const j = await r.json();
        if (!j.transcript) throw new Error("empty");
        $(targetId).value = j.transcript;
        $("modeBadge").textContent = "Live mode: Sarvam via secure proxy";
      } catch { $("voiceHint").textContent = "Live transcription needs the proxy key. Demo mode: please type it, typing always works."; }
    };
    btn.dataset.label = btn.textContent;
    btn.textContent = "■ Stop recording";
    btn.onclick = () => { rec.stop(); btn.onclick = () => recordTo(targetId, btn); };
    rec.start();
    setTimeout(() => { if (rec.state === "recording") rec.stop(); }, 30000);
  } catch { $("voiceHint").textContent = "Microphone permission denied. Typing works."; }
}
$("recordBtn").onclick = () => recordTo("resolution", $("recordBtn"));
$("recordCheckin").onclick = () => recordTo("checkin", $("recordCheckin"));

if (target) { showTarget(); renderProgress(); if (state.history.length) $("step3").classList.remove("hidden"); }
