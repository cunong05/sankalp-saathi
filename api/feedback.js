// Feedback proxy. The destination address lives ONLY in the
// FEEDBACK_EMAIL environment variable on the server; the browser
// talks to /api/feedback and never sees where feedback goes.
// Delivery uses FormSubmit's free ajax endpoint from the server side.
// No env configured = 503, client keeps its local copy and says so.
const LANGS = ["en", "hi", "bn", "mr", "te", "ta"];
const hits = new Map(); // ip -> [timestamps], simple in-memory rate limit

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const dest = process.env.FEEDBACK_EMAIL;
  if (!dest) return res.status(503).json({ error: "feedback delivery not configured" });
  const { rating, text, lang, website } = req.body || {};
  if (website) return res.status(200).json({ ok: true }); // honeypot: silently drop
  const r = Number(rating) || 0;
  const body = String(text || "").trim().slice(0, 1000);
  if ((r < 0 || r > 5 || !Number.isInteger(r)) || (!r && !body))
    return res.status(400).json({ error: "rating 1-5 or text required" });
  const ip = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  if (rateLimited(ip)) return res.status(429).json({ error: "too many feedback submissions" });
  try {
    const resp = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(dest), {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json", origin: "https://sankalp-saathi-cunong.vercel.app", referer: "https://sankalp-saathi-cunong.vercel.app/", "user-agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36" },
      body: JSON.stringify({
        _subject: `Sankalp Saathi feedback: ${r ? r + "/5" : "no rating"}`,
        rating: r ? r + "/5" : "-",
        language: LANGS.includes(lang) ? lang : "en",
        message: body || "(rating only)",
        _template: "table"
      })
    });
    const j = await resp.json().catch(() => ({}));
    if (!resp.ok || String(j.success) !== "true")
      return res.status(502).json({ error: "delivery not accepted", detail: String(j.message || resp.status).slice(0, 200) });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: "delivery failed" });
  }
}
