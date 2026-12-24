// Pure logic, shared by browser and tests. No API key here, ever.
export function makeDailyTarget(resolution) {
  const r = (resolution || "").trim();
  if (!r) return null;
  const lower = r.toLowerCase();
  if (/(walk|run|exercise|fit|gym|yoga|टहल|दौड़)/.test(lower))
    return { title: "Move for 10 minutes", detail: "A short walk counts. Small and done beats big and skipped.", minutes: 10 };
  if (/(read|book|learn|study|language|पढ़)/.test(lower))
    return { title: "Learn for 10 minutes", detail: "One page or one lesson. Stop while it still feels easy.", minutes: 10 };
  if (/(save|money|budget|spend|बचत)/.test(lower))
    return { title: "Save a small amount today", detail: "Any amount you will not miss. The habit is the win.", minutes: 2 };
  if (/(family|call|mother|father|parent|friend|माँ|परिवार)/.test(lower))
    return { title: "One warm check-in", detail: "Call or message one person you love, even for two minutes.", minutes: 2 };
  return { title: "One small step: " + r.slice(0, 60), detail: "Shrink it until it takes 10 minutes or less, then do that.", minutes: 10 };
}

// 60-second voice onboarding: speak, shrink, confirm. Small target is automatic.
export function onboardingPlan(resolution) {
  const target = makeDailyTarget(resolution);
  if (!target) return null;
  return {
    totalSeconds: 60,
    steps: [
      { seconds: "0-20s", title: "Say it out loud", detail: "One sentence, Hindi or English. Saaras hears you in live mode." },
      { seconds: "20-40s", title: "We shrink it", detail: "Your big resolution becomes one promise of " + target.minutes + " minutes or less." },
      { seconds: "40-60s", title: "Confirm day one", detail: "Today only: " + target.title + ". Tomorrow, Saathi asks again, gently." }
    ],
    target
  };
}

export function judgeCheckin(text) {
  const t = (text || "").toLowerCase();
  if (/(missed|skipped|could not|couldn't|no time|forgot|bolong|nahi|छूट)/.test(t)) return "missed";
  if (/(half|partly|some|a little|thoda|थोड़ा)/.test(t)) return "partial";
  if (/(done|did|finished|completed|yes|ho gaya|हो गया)/.test(t)) return "done";
  return "partial";
}

export function replyFor(status, lang) {
  const en = {
    done: "Done. That is exactly how a resolution survives: one small promise, kept.",
    partial: "Partly done still counts. Tomorrow we make it a little smaller and easier.",
    missed: "A missed day is not a broken promise. Here is your 2-minute recovery version for today.",
    recovery: "Recovery done. The promise survived the hard day, and so did you."
  };
  const hi = {
    done: "Ho gaya. Sankalp aise hi bachta hai: ek chhota vaada, roz nibhaya gaya.",
    partial: "Thoda hua, woh bhi gina jayega. Kal ise aur chhota aur aasan karenge.",
    missed: "Ek din chhoota to vaada toota nahi. Aaj ke liye 2 minute wala recovery version raha.",
    recovery: "Recovery ho gaya. Mushkil din mein bhi vaada bach gaya."
  };
  return (lang === "hi" ? hi : en)[status] || en.partial;
}

export function recoveryPlan(target) {
  return { title: "2-minute recovery: " + (target ? target.title : "your small step"), minutes: 2,
    detail: "Do the smallest possible version now. No punishment, no streak reset to zero. When the timer ends, mark it done and the day counts as kept." };
}

// Gentle streak: kept days only ever grow. A missed day adds a recovery
// chance, it never subtracts and never resets anyone to zero.
export function streakSummary(history) {
  const h = history || [];
  const done = h.filter(x => x.status === "done").length;
  const partial = h.filter(x => x.status === "partial").length;
  const missed = h.filter(x => x.status === "missed").length;
  const recovery = h.filter(x => x.status === "recovery").length;
  const kept = done + partial + recovery;
  return { done, partial, missed, recovery, kept,
    line: kept + (kept === 1 ? " day" : " days") + " kept so far. A missed day never resets you to zero." };
}

export function progressCard(state) {
  const s = streakSummary(state.history);
  const en = `My Sankalp Saathi week: ${s.done} done, ${s.partial} partial, ${s.recovery} recovery, ${s.kept} days kept. One small promise a day. This year, do not promise alone.`;
  const hi = `मेरा संकल्प साथी सप्ताह: ${s.done} पूरे, ${s.partial} आधे, ${s.recovery} रिकवरी, ${s.kept} दिन निभाए। रोज़ एक छोटा वादा। इस साल, अकेले वादा न करें।`;
  return { en, hi, shareText: en + "\n" + hi + "\nhttps://cunong05.github.io/sankalp-saathi/" };
}
