// Pure logic, shared by browser and tests. No API key here, ever.
export function makeDailyTarget(resolution) {
  const r = (resolution || "").trim();
  if (!r) return null;
  const lower = r.toLowerCase();
  if (/(walk|run|exercise|fit|gym|yoga)/.test(lower))
    return { title: "Move for 10 minutes", detail: "A short walk counts. Small and done beats big and skipped.", minutes: 10 };
  if (/(read|book|learn|study|language)/.test(lower))
    return { title: "Learn for 10 minutes", detail: "One page or one lesson. Stop while it still feels easy.", minutes: 10 };
  if (/(save|money|budget|spend)/.test(lower))
    return { title: "Save a small amount today", detail: "Any amount you will not miss. The habit is the win.", minutes: 2 };
  if (/(family|call|mother|father|parent|friend)/.test(lower))
    return { title: "One warm check-in", detail: "Call or message one person you love, even for two minutes.", minutes: 2 };
  return { title: "One small step: " + r.slice(0, 60), detail: "Shrink it until it takes 10 minutes or less, then do that.", minutes: 10 };
}

export function judgeCheckin(text) {
  const t = (text || "").toLowerCase();
  if (/(missed|skipped|could not|couldn't|no time|forgot|bolong|nahi)/.test(t)) return "missed";
  if (/(half|partly|some|a little|thoda)/.test(t)) return "partial";
  if (/(done|did|finished|completed|yes|ho gaya)/.test(t)) return "done";
  return "partial";
}

export function replyFor(status, lang) {
  const en = {
    done: "Done. That is exactly how a resolution survives: one small promise, kept.",
    partial: "Partly done still counts. Tomorrow we make it a little smaller and easier.",
    missed: "A missed day is not a broken promise. Here is your 2-minute recovery version for today."
  };
  const hi = {
    done: "Ho gaya. Sankalp aise hi bachta hai: ek chhota vaada, roz nibhaya gaya.",
    partial: "Thoda hua, woh bhi gina jayega. Kal ise aur chhota aur aasan karenge.",
    missed: "Ek din chhoota to vaada toota nahi. Aaj ke liye 2 minute wala recovery version raha."
  };
  return (lang === "hi" ? hi : en)[status];
}

export function recoveryPlan(target) {
  return { title: "2-minute recovery: " + (target ? target.title : "your small step"), minutes: 2,
    detail: "Do the smallest possible version now. No punishment, no streak reset to zero." };
}

export function progressCard(state) {
  const done = state.history.filter(h => h.status === "done").length;
  const partial = state.history.filter(h => h.status === "partial").length;
  const missed = state.history.filter(h => h.status === "missed").length;
  return {
    en: `My Sankalp Saathi week: ${done} done, ${partial} partial, ${missed} recovery days. One small promise a day.`,
    hi: `Mera Sankalp Saathi hafta: ${done} poora, ${partial} aadha, ${missed} recovery din. Roz ek chhota vaada.`
  };
}
