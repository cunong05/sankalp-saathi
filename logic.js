// Pure logic, shared by browser and tests. No secret here, ever.

const TARGET_COPY = {
  en: {
    move: { title: "Move for 10 minutes", detail: "A short walk counts. Small and done beats big and skipped.", minutes: 10 },
    learn: { title: "Learn for 10 minutes", detail: "One page or one lesson. Stop while it still feels easy.", minutes: 10 },
    save: { title: "Save a small amount today", detail: "Any amount you will not miss. The habit is the win.", minutes: 2 },
    call: { title: "One warm check-in", detail: "Call or message one person you love, even for two minutes.", minutes: 2 },
    genericTitle: resolution => "One small step: " + resolution.slice(0, 60),
    genericDetail: "Shrink it until it takes 10 minutes or less, then do that."
  },
  hi: {
    move: { title: "10 मिनट चलिए", detail: "छोटी सैर भी गिनी जाएगी। छोटा और पूरा, बड़े और छूटे हुए से बेहतर है।", minutes: 10 },
    learn: { title: "10 मिनट सीखिए", detail: "एक पन्ना या एक पाठ। जब आसान लगे, वहीं रुकिए।", minutes: 10 },
    save: { title: "आज छोटी रकम बचाइए", detail: "उतनी रकम जो आपको खले नहीं। आदत ही जीत है।", minutes: 2 },
    call: { title: "एक प्यार भरा हाल पूछिए", detail: "किसी अपने को कॉल या संदेश कीजिए, सिर्फ दो मिनट के लिए भी।", minutes: 2 },
    genericTitle: resolution => "एक छोटा कदम: " + resolution.slice(0, 60),
    genericDetail: "इसे इतना छोटा कीजिए कि 10 मिनट या उससे कम लगे, फिर वही कीजिए।"
  }
};

export function makeDailyTarget(resolution, lang = "en") {
  const r = (resolution || "").trim();
  if (!r) return null;
  const copy = TARGET_COPY[lang] || TARGET_COPY.en;
  const lower = r.toLowerCase();
  if (/(walk|run|exercise|fit|gym|yoga|टहल|दौड़|चलना|व्यायाम)/.test(lower)) return { ...copy.move };
  if (/(read|book|learn|study|language|पढ़|किताब|सीख)/.test(lower)) return { ...copy.learn };
  if (/(save|money|budget|spend|बचत|पैसे|बचाना)/.test(lower)) return { ...copy.save };
  if (/(family|call|mother|father|parent|friend|माँ|परिवार|कॉल)/.test(lower)) return { ...copy.call };
  return { title: copy.genericTitle(r), detail: copy.genericDetail, minutes: 10 };
}

// 60-second voice onboarding: speak, shrink, confirm. Small target is automatic.
export function onboardingPlan(resolution, lang = "en") {
  const target = makeDailyTarget(resolution, lang);
  if (!target) return null;
  const hi = lang === "hi";
  return {
    totalSeconds: 60,
    steps: hi ? [
      { seconds: "0-20s", title: "बोलकर बताइए", detail: "एक वाक्य, हिन्दी या English में। लाइव मोड में Saaras सुनेगा।" },
      { seconds: "20-40s", title: "हम इसे छोटा करेंगे", detail: "आपका बड़ा संकल्प " + target.minutes + " मिनट या उससे कम का एक वादा बनेगा।" },
      { seconds: "40-60s", title: "पहला दिन तय कीजिए", detail: "सिर्फ आज: " + target.title + "। कल साथी फिर नरमी से पूछेगा।" }
    ] : [
      { seconds: "0-20s", title: "Say it out loud", detail: "One sentence, Hindi or English. Saaras hears you in live mode." },
      { seconds: "20-40s", title: "We shrink it", detail: "Your big resolution becomes one promise of " + target.minutes + " minutes or less." },
      { seconds: "40-60s", title: "Confirm day one", detail: "Today only: " + target.title + ". Tomorrow, Saathi asks again, gently." }
    ],
    target
  };
}

export function judgeCheckin(text) {
  const t = (text || "").toLowerCase();
  if (/(missed|skipped|could not|couldn't|no time|forgot|bolong|nahi|छूट|समय नहीं|भूल)/.test(t)) return "missed";
  if (/(half|partly|some|a little|thoda|थोड़ा|कुछ किया)/.test(t)) return "partial";
  if (/(done|did|finished|completed|yes|ho gaya|हो गया|पूरा किया)/.test(t)) return "done";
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
    done: "हो गया। संकल्प ऐसे ही बचता है: एक छोटा वादा, रोज़ निभाया गया।",
    partial: "थोड़ा हुआ, वह भी गिना जाएगा। कल इसे और छोटा और आसान करेंगे।",
    missed: "एक दिन छूटा तो वादा टूटा नहीं। आज के लिए 2 मिनट वाला रिकवरी रूप रहा।",
    recovery: "रिकवरी हो गया। मुश्किल दिन में भी वादा बच गया, और आप भी।"
  };
  return (lang === "hi" ? hi : en)[status] || en.partial;
}

export function recoveryPlan(target, lang = "en") {
  if (lang === "hi") {
    return {
      title: "2 मिनट की नई शुरुआत: " + (target ? target.title : "आपका छोटा कदम"),
      minutes: 2,
      detail: "अभी सबसे छोटा रूप कीजिए। कोई सज़ा नहीं, कोई शून्य से शुरुआत नहीं। समय पूरा हो तो पूरा हुआ लिखिए और दिन निभा माना जाएगा।"
    };
  }
  return { title: "2-minute recovery: " + (target ? target.title : "your small step"), minutes: 2,
    detail: "Do the smallest possible version now. No punishment, no streak reset to zero. When the timer ends, mark it done and the day counts as kept." };
}

// Demo fallback for Excuse-to-Action. It answers the named obstacle with a
// concrete two-minute start. Live mode replaces this text with Sarvam 105B.
export function excusePlan(excuse, target, lang = "en") {
  const text = (excuse || "").trim();
  if (!text) return null;
  const lower = text.toLowerCase();
  const promise = target?.title || (lang === "hi" ? "आपका छोटा वादा" : "your small promise");
  let reason = "general";
  if (/(tired|sleep|exhaust|थक|नींद)/.test(lower)) reason = "tired";
  else if (/(time|busy|later|work|समय|व्यस्त|बाद में|काम)/.test(lower)) reason = "time";
  else if (/(forgot|remember|भूल|याद)/.test(lower)) reason = "forgot";
  else if (/(scared|afraid|hard|difficult|perfect|डर|मुश्किल|कठिन)/.test(lower)) reason = "hard";
  else if (/(phone|scroll|video|फ़ोन|फोन|वीडियो)/.test(lower)) reason = "phone";

  const en = {
    tired: `You are tired, so make it almost too easy: stand up, set a 2-minute timer, and begin only the first tiny part of "${promise}". Stop when the timer ends.`,
    time: `Time feels tight, so borrow only 2 minutes: set the timer and do the first visible part of "${promise}". Nothing after that is owed today.`,
    forgot: `Forgetting is a cue problem, not a character problem: put what you need for "${promise}" where you can see it, then use the next 2 minutes for the first tiny part.`,
    hard: `It feels hard, so remove the perfect version: for 2 minutes, do the rough first part of "${promise}" badly on purpose. Starting counts.`,
    phone: `The phone is pulling you, so put it face down across the room and give "${promise}" the next 2 minutes. Pick it up again when the timer ends.`,
    general: `That obstacle is real, and the promise can get smaller: set a 2-minute timer and do only the first tiny part of "${promise}". Stop when it rings.`
  };
  const hi = {
    tired: `आप थके हैं, इसलिए इसे बहुत आसान बनाइए: उठिए, 2 मिनट का समय लगाइए, और "${promise}" का सिर्फ पहला छोटा हिस्सा शुरू कीजिए। समय पूरा होते ही रुक जाइए।`,
    time: `समय कम लग रहा है, इसलिए सिर्फ 2 मिनट लीजिए: समय लगाइए और "${promise}" का पहला दिखने वाला हिस्सा कीजिए। उसके बाद आज कुछ और ज़रूरी नहीं है।`,
    forgot: `भूलना संकेत की समस्या है, स्वभाव की नहीं: "${promise}" के लिए जो चाहिए उसे सामने रखिए, फिर अगले 2 मिनट पहला छोटा हिस्सा कीजिए।`,
    hard: `यह मुश्किल लग रहा है, इसलिए सही रूप हटाइए: 2 मिनट तक "${promise}" का पहला हिस्सा जानबूझकर साधारण तरीके से कीजिए। शुरुआत ही गिनी जाएगी।`,
    phone: `फ़ोन खींच रहा है, इसलिए उसे कमरे में दूर उल्टा रखिए और "${promise}" को अगले 2 मिनट दीजिए। समय पूरा हो तब फिर उठाइए।`,
    general: `यह रुकावट असली है, और वादा छोटा हो सकता है: 2 मिनट का समय लगाइए और "${promise}" का सिर्फ पहला छोटा हिस्सा कीजिए। घंटी बजते ही रुक जाइए।`
  };
  return { minutes: 2, reason, reply: (lang === "hi" ? hi : en)[reason] };
}

export const PROOF_TYPES = ["heard", "understood", "spoken", "translated"];

export function emptyProofCounts() {
  return { heard: 0, understood: 0, spoken: 0, translated: 0 };
}

// Counts move only after a successful live call. Demo fallbacks and unknown
// proof types return the same counts, which keeps the session strip honest.
export function recordProof(counts, type, liveSuccess) {
  const next = { ...emptyProofCounts(), ...(counts || {}) };
  if (liveSuccess && PROOF_TYPES.includes(type)) next[type] += 1;
  return next;
}

// Gentle streak: kept days only ever grow. A missed day adds a recovery
// chance, it never subtracts and never resets anyone to zero.
export function streakSummary(history, lang = "en") {
  const h = history || [];
  const done = h.filter(x => x.status === "done").length;
  const partial = h.filter(x => x.status === "partial").length;
  const missed = h.filter(x => x.status === "missed").length;
  const recovery = h.filter(x => x.status === "recovery").length;
  const kept = done + partial + recovery;
  const line = lang === "hi"
    ? kept + " दिन अब तक निभाए। छूटा हुआ दिन आपको शून्य पर नहीं ले जाता।"
    : kept + (kept === 1 ? " day" : " days") + " kept so far. A missed day never resets you to zero.";
  return { done, partial, missed, recovery, kept, line };
}

export function progressCard(state) {
  const s = streakSummary(state.history);
  const en = `My Sankalp Saathi week: ${s.done} done, ${s.partial} partial, ${s.recovery} recovery, ${s.kept} days kept. One small promise a day. This year, do not promise alone.`;
  const hi = `मेरा संकल्प साथी सप्ताह: ${s.done} पूरे, ${s.partial} आधे, ${s.recovery} रिकवरी, ${s.kept} दिन निभाए। रोज़ एक छोटा वादा। इस साल, अकेले वादा न करें।`;
  return { en, hi, shareText: en + "\n" + hi + "\nhttps://cunong05.github.io/sankalp-saathi/" };
}
