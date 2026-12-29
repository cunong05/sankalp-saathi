// Serverless proxy (Vercel-style). The Sarvam key lives ONLY in the
// SARVAM_API_KEY environment variable on the server, never in the browser.
// Endpoints/models verified against https://docs.sarvam.ai on 2026-12-24:
// - Chat: POST https://api.sarvam.ai/v2/chat/completions, model sarvam-105b-conversations
// - Translate: POST https://api.sarvam.ai/translate, model mayura:v1
// - TTS: POST https://api.sarvam.ai/text-to-speech, model bulbul:v3, speaker priya (female, best rated)
// - STT: POST https://api.sarvam.ai/speech-to-text (multipart), model saaras:v4, mode transcribe
// Auth header for all: api-subscription-key. No key configured = 503, client uses demo mode.
import { replyMatchesLanguage, isMp3Bytes } from "../logic.js";

const BASE = "https://api.sarvam.ai";
const LANG_CODES = { en: "en-IN", hi: "hi-IN", bn: "bn-IN", mr: "mr-IN", te: "te-IN", ta: "ta-IN" };
const LANG_NAMES = { en: "English", hi: "Hindi in Devanagari script", bn: "Bengali in Bengali script", mr: "Marathi in Devanagari script", te: "Telugu in Telugu script", ta: "Tamil in Tamil script" };
const langCode = lang => LANG_CODES[lang] || "en-IN";
const langName = lang => LANG_NAMES[lang] || "English";

async function sarvam(key, path, init) {
  const r = await fetch(BASE + path, {
    ...init,
    headers: { "api-subscription-key": key, ...(init.headers || {}) }
  });
  if (!r.ok) throw new Error("sarvam " + r.status);
  return r.json();
}
const postJson = (key, path, body) =>
  sarvam(key, path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

// The chat model does not always obey "reply in Hindi" when the user
// typed English (tester round 4). Verify the script and, on mismatch,
// run the reply through Mayura into the selected language. If that
// still does not match, fail the live call so the client shows its
// localized demo fallback instead of an English "live" reply.
async function ensureReplyLanguage(key, reply, lang) {
  if (replyMatchesLanguage(reply, lang)) return reply;
  const j = await postJson(key, "/translate", {
    input: reply.slice(0, 1000), source_language_code: "en-IN",
    target_language_code: langCode(lang),
    speaker_gender: "Female", model: "mayura:v1", mode: "modern-colloquial"
  });
  const translated = String(j.translated_text || "").trim();
  if (!translated || !replyMatchesLanguage(translated, lang))
    throw new Error("reply language mismatch");
  return translated;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const key = process.env.SARVAM_API_KEY;
  if (!key) return res.status(503).json({ error: "demo mode: no key configured" });
  const { action, status, lang, text, target } = req.body || {};
  try {
    if (action === "checkin") {
      const prompt = [
        "You are Sankalp Saathi, a kind voice-first resolution companion.",
        "Reply entirely in " + langName(lang) + ", even if the user wrote in another language. One or two warm sentences, no punishment for missed days.",
        "Daily promise: " + (target?.title || "one small step") + ". Check-in status: " + status + ". User said: " + String(text || "").slice(0, 500)
      ].join("\n");
      const j = await postJson(key, "/v2/chat/completions", {
        model: process.env.SARVAM_CHAT_MODEL || "sarvam-105b-conversations",
        messages: [{ role: "user", content: prompt }], max_tokens: 160, temperature: 0.6
      });
      const rawReply = j.choices?.[0]?.message?.content?.trim();
      if (!rawReply) return res.status(502).json({ error: "empty reply" });
      const reply = await ensureReplyLanguage(key, rawReply, lang);
      return res.status(200).json({ reply, lang: lang || "en" });
    }
    if (action === "excuse") {
      const prompt = [
        "You are Sankalp Saathi, a kind voice-first resolution companion.",
        "Reply entirely in " + langName(lang) + ", even if the user wrote in another language. Translate the daily promise title too; do not leave English sentences.",
        "The user is procrastinating. Reflect their exact obstacle back in your own words so they feel heard, then give one concrete 2-minute first step tailored to that obstacle, not a generic motivational line.",
        "No shame, no punishment, no long plan. At most three warm sentences. Never start a sentence with 'Your obstacle is'.",
        "Daily promise: " + (target?.title || "one small step") + ". User excuse: " + String(text || "").slice(0, 500)
      ].join("\n");
      const j = await postJson(key, "/v2/chat/completions", {
        model: process.env.SARVAM_CHAT_MODEL || "sarvam-105b-conversations",
        messages: [{ role: "user", content: prompt }], max_tokens: 180, temperature: 0.6
      });
      const rawReply = j.choices?.[0]?.message?.content?.trim();
      if (!rawReply) return res.status(502).json({ error: "empty reply" });
      const reply = await ensureReplyLanguage(key, rawReply, lang);
      return res.status(200).json({ reply, lang: lang || "en" });
    }
    if (action === "translate") {
      const input = String(text || "").slice(0, 1000);
      if (!input) return res.status(400).json({ error: "text required" });
      const j = await postJson(key, "/translate", {
        input, source_language_code: "en-IN",
        target_language_code: lang && lang !== "en" ? langCode(lang) : "hi-IN",
        speaker_gender: "Female", model: "mayura:v1", mode: "modern-colloquial"
      });
      if (!j.translated_text) return res.status(502).json({ error: "empty translation" });
      return res.status(200).json({ translated_text: j.translated_text });
    }
    if (action === "tts") {
      const input = String(text || "").slice(0, 500);
      if (!input) return res.status(400).json({ error: "text required" });
      const j = await postJson(key, "/text-to-speech", {
        text: input, language_code: langCode(lang), model: "bulbul:v3",
        speaker: "priya", output_audio_codec: "mp3"
      });
      if (!j.audios?.[0]) return res.status(502).json({ error: "empty audio" });
      const audioBytes = Buffer.from(String(j.audios[0]), "base64");
      if (!isMp3Bytes(audioBytes)) return res.status(502).json({ error: "invalid audio" });
      return res.status(200).json({ audio_base64: j.audios[0], mime: "audio/mpeg", bytes: audioBytes.length });
    }
    if (action === "stt") {
      const { audio_base64, mime } = req.body || {};
      if (!audio_base64 || String(audio_base64).length > 4000000)
        return res.status(400).json({ error: "audio_base64 required, max about 3 MB" });
      const bytes = Buffer.from(String(audio_base64), "base64");
      const form = new FormData();
      // Android Chrome records as "audio/webm;codecs=opus". Sarvam STT
      // rejects a multipart content type carrying codec parameters
      // (verified live 2026-12-29: 502 with codecs, 200 without), so
      // strip parameters and forward only the bare media type.
      const cleanMime = String(mime || "audio/webm").split(";")[0].trim().toLowerCase() || "audio/webm";
      const ext = cleanMime.includes("mp4") ? "m4a" : cleanMime.includes("mpeg") ? "mp3" : cleanMime.includes("ogg") ? "ogg" : cleanMime.includes("wav") ? "wav" : "webm";
      form.append("file", new Blob([bytes], { type: cleanMime }), "checkin." + ext);
      form.append("model", "saaras:v4");
      form.append("mode", "transcribe");
      form.append("language_code", langCode(lang));
      const j = await sarvam(key, "/speech-to-text", { method: "POST", body: form });
      // Silence is a friendly retry, not a server error and never a
      // fabricated transcript (verified live 2026-12-29: silent audio
      // returns an empty transcript).
      if (!String(j.transcript || "").trim())
        return res.status(200).json({ transcript: "", silence: true });
      return res.status(200).json({ transcript: j.transcript });
    }
    return res.status(400).json({ error: "unknown action" });
  } catch (e) { return res.status(502).json({ error: "proxy failure" }); }
}
