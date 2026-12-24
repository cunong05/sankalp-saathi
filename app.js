import { makeDailyTarget, judgeCheckin, replyFor, recoveryPlan, progressCard } from "./logic.js";

const $ = id => document.getElementById(id);
const state = JSON.parse(localStorage.getItem("sankalp") || '{"history":[]}');
let target = state.target || null;
const save = () => localStorage.setItem("sankalp", JSON.stringify(state));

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

$("makeTarget").onclick = () => {
  target = makeDailyTarget($("resolution").value);
  if (!target) { $("resolution").focus(); return; }
  state.target = target; save();
  $("targetTitle").textContent = target.title + " · " + target.minutes + " min";
  $("targetDetail").textContent = target.detail;
  $("step2").classList.remove("hidden");
  $("step2").scrollIntoView({ behavior: "smooth" });
};

document.querySelectorAll(".quick").forEach(b => b.onclick = () => {
  $("checkin").value = { done: "Done, I finished it today", partial: "Partly done, a little today", missed: "Missed today, no time" }[b.dataset.status];
});

$("submitCheckin").onclick = async () => {
  const lang = $("lang").value, text = $("checkin").value;
  const status = judgeCheckin(text);
  state.history.push({ date: new Date().toISOString().slice(0, 10), status, text }); save();
  $("reply").textContent = await liveReply(status, lang, text);
  if (status === "missed") {
    const p = recoveryPlan(target);
    $("recovery").innerHTML = "<strong>" + p.title + "</strong><br>" + p.detail;
    $("recovery").classList.remove("hidden");
  } else $("recovery").classList.add("hidden");
  $("speakReply").classList.remove("hidden");
  const card = progressCard(state);
  $("cardEn").textContent = card.en; $("cardHi").textContent = card.hi;
  try { // Live Mayura translation when proxy has a key; demo card stays otherwise.
    const r = await fetch("/api/sarvam", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "translate", text: card.en }) });
    if (r.ok) { const j = await r.json(); if (j.translated_text) $("cardHi").textContent = j.translated_text; }
  } catch {}
  $("historyLine").textContent = state.history.length + " check-in(s) saved in this browser.";
  $("step3").classList.remove("hidden");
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

$("copyCard").onclick = () => navigator.clipboard?.writeText($("cardEn").textContent + "\n" + $("cardHi").textContent);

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

if (target) { $("resolution").value = ""; $("targetTitle").textContent = target.title; $("targetDetail").textContent = target.detail; $("step2").classList.remove("hidden"); }
