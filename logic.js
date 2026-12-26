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
  },
  bn: {
    move: { title: "10 মিনিট হাঁটুন", detail: "ছোট হাঁটাও গণনা হবে। ছোট আর সম্পন্ন, বড় আর বাদ যাওয়ার চেয়ে ভালো।", minutes: 10 },
    learn: { title: "10 মিনিট শিখুন", detail: "এক পৃষ্ঠা বা এক পাঠ। সহজ লাগতে থাকলেই থামুন।", minutes: 10 },
    save: { title: "আজ ছোট অঙ্ক বাঁচান", detail: "যতটা না থাকলেও চলবে। অভ্যাসটাই জয়।", minutes: 2 },
    call: { title: "এক উষ্ণ খোঁজ নিন", detail: "প্রিয় কাউকে কল বা বার্তা দিন, মাত্র দুই মিনিটের জন্যও।", minutes: 2 },
    genericTitle: resolution => "এক ছোট ধাপ: " + resolution.slice(0, 60),
    genericDetail: "এত ছোট করুন যাতে 10 মিনিট বা তার কম লাগে, তারপর সেটাই করুন।"
  },
  mr: {
    move: { title: "10 मिनिटे चाला", detail: "लहान फेरफटकाही मोजला जाईल. लहान आणि पूर्ण, मोठे आणि चुकलेले यापेक्षा चांगले.", minutes: 10 },
    learn: { title: "10 मिनिटे शिका", detail: "एक पान किंवा एक धडा. सोपे वाटत असतानाच थांबा.", minutes: 10 },
    save: { title: "आज लहान रक्कम वाचवा", detail: "जी रक्कम नसली तरी चालेल. सवय हीच जीत आहे.", minutes: 2 },
    call: { title: "एक प्रेमळ विचारपूस करा", detail: "आपल्या माणसाला कॉल किंवा संदेश करा, फक्त दोन मिनिटांसाठीही.", minutes: 2 },
    genericTitle: resolution => "एक लहान पाऊल: " + resolution.slice(0, 60),
    genericDetail: "ते इतके लहान करा की 10 मिनिटे किंवा त्यापेक्षा कमी लागेल, मग तेच करा."
  }
};

export function makeDailyTarget(resolution, lang = "en") {
  const r = (resolution || "").trim();
  if (!r) return null;
  const copy = TARGET_COPY[lang] || TARGET_COPY.en;
  const lower = r.toLowerCase();
  if (/(walk|run|exercise|fit|gym|yoga|टहल|दौड़|चलना|व्यायाम|হাঁট|দৌড়|ব্যায়াম|चाल|धाव|व्यायाम)/.test(lower)) return { ...copy.move };
  if (/(read|book|learn|study|language|पढ़|किताब|सीख|পড়|বই|শিখ|वाच|पुस्तक|शिक)/.test(lower)) return { ...copy.learn };
  if (/(save|money|budget|spend|बचत|पैसे|बचाना|বাঁচ|টাকা|साठव|पैसे|वाचव)/.test(lower)) return { ...copy.save };
  if (/(family|call|mother|father|parent|friend|माँ|परिवार|कॉल|মা|পরিবার|कुटुंब|आई|कॉल)/.test(lower)) return { ...copy.call };
  return { title: copy.genericTitle(r), detail: copy.genericDetail, minutes: 10 };
}

// 60-second voice onboarding: speak, shrink, confirm. Small target is automatic.
export function onboardingPlan(resolution, lang = "en") {
  const target = makeDailyTarget(resolution, lang);
  if (!target) return null;
  const stepsByLang = {
    hi: [
      { seconds: "0-20s", title: "बोलकर बताइए", detail: "एक वाक्य, हिन्दी या English में। लाइव मोड में Saaras सुनेगा।" },
      { seconds: "20-40s", title: "हम इसे छोटा करेंगे", detail: "आपका बड़ा संकल्प " + target.minutes + " मिनट या उससे कम का एक वादा बनेगा।" },
      { seconds: "40-60s", title: "पहला दिन तय कीजिए", detail: "सिर्फ आज: " + target.title + "। कल साथी फिर नरमी से पूछेगा।" }
    ],
    bn: [
      { seconds: "0-20s", title: "মুখে বলুন", detail: "এক বাক্য, বাংলায় বা English-এ। লাইভ মোডে Saaras শুনবে।" },
      { seconds: "20-40s", title: "আমরা তা ছোট করব", detail: "আপনার বড় সংকল্প " + target.minutes + " মিনিট বা তার কমের এক প্রতিশ্রুতি হবে।" },
      { seconds: "40-60s", title: "প্রথম দিন ঠিক করুন", detail: "শুধু আজ: " + target.title + "। কাল সাথী আবার নরমভাবে জিজ্ঞেস করবে।" }
    ],
    mr: [
      { seconds: "0-20s", title: "बोलून सांगा", detail: "एक वाक्य, मराठीत किंवा English मध्ये. लाइव्ह मोडमध्ये Saaras ऐकेल." },
      { seconds: "20-40s", title: "आम्ही ते लहान करू", detail: "तुमचा मोठा संकल्प " + target.minutes + " मिनिटे किंवा त्यापेक्षा कमीचे एक वचन बनेल." },
      { seconds: "40-60s", title: "पहिला दिवस ठरवा", detail: "फक्त आज: " + target.title + ". उद्या साथी पुन्हा हळुवारपणे विचारेल." }
    ],
    en: [
      { seconds: "0-20s", title: "Say it out loud", detail: "One sentence, in your language. Saaras hears you in live mode." },
      { seconds: "20-40s", title: "We shrink it", detail: "Your big resolution becomes one promise of " + target.minutes + " minutes or less." },
      { seconds: "40-60s", title: "Confirm day one", detail: "Today only: " + target.title + ". Tomorrow, Saathi asks again, gently." }
    ]
  };
  return { totalSeconds: 60, steps: stepsByLang[lang] || stepsByLang.en, target };
}

export function judgeCheckin(text) {
  const t = (text || "").toLowerCase();
  if (/(missed|skipped|could not|couldn't|no time|forgot|bolong|nahi|छूट|समय नहीं|भूल|বাদ গেছে|সময় পাইনি|ভুলে|चुकले|वेळ मिळाला नाही|विसरलो)/.test(t)) return "missed";
  if (/(half|partly|some|a little|thoda|थोड़ा|कुछ किया|কিছুটা|অল্প|थोडे|काही केले)/.test(t)) return "partial";
  if (/(done|did|finished|completed|yes|ho gaya|हो गया|पूरा किया|হয়ে গেছে|শেষ করেছি|झाले|पूर्ण केले)/.test(t)) return "done";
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
  const bn = {
    done: "হয়ে গেছে। সংকল্প এভাবেই টিকে থাকে: এক ছোট প্রতিশ্রুতি, প্রতিদিন রাখা।",
    partial: "কিছুটা হলেও গণনা হবে। কাল তা আরও ছোট আর সহজ করব।",
    missed: "এক দিন বাদ গেলে প্রতিশ্রুতি ভাঙে না। আজকের জন্য 2 মিনিটের রিকভারি রূপ রইল।",
    recovery: "রিকভারি হয়ে গেছে। কঠিন দিনেও প্রতিশ্রুতি টিকে গেছে, আপনিও।"
  };
  const mr = {
    done: "झाले. संकल्प असाच टिकतो: एक लहान वचन, रोज पाळलेले.",
    partial: "थोडे झाले तरी मोजले जाईल. उद्या ते आणखी लहान आणि सोपे करू.",
    missed: "एक दिवस चुकला तर वचन तुटत नाही. आजसाठी 2 मिनिटांचे रिकव्हरी रूप राहिले.",
    recovery: "रिकव्हरी झाली. कठीण दिवशीही वचन टिकले, आणि तुम्हीही."
  };
  return ({ en, hi, bn, mr }[lang] || en)[status] || en.partial;
}

export function recoveryPlan(target, lang = "en") {
  if (lang === "bn") {
    return {
      title: "2 মিনিটের নতুন শুরু: " + (target ? target.title : "আপনার ছোট ধাপ"),
      minutes: 2,
      detail: "এখন সবচেয়ে ছোট রূপটি করুন। কোনো শাস্তি নেই, শূন্য থেকে শুরু নেই। সময় শেষ হলে সম্পন্ন লিখুন আর দিন রাখা বলে গণনা হবে।"
    };
  }
  if (lang === "mr") {
    return {
      title: "2 मिनिटांची नवी सुरुवात: " + (target ? target.title : "तुमचे लहान पाऊल"),
      minutes: 2,
      detail: "आता सर्वात लहान रूप करा. काही शिक्षा नाही, शून्यापासून सुरुवात नाही. वेळ संपल्यावर पूर्ण झाले लिहा आणि दिवस पाळला असे मोजले जाईल."
    };
  }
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
  const promise = target?.title || ({ hi: "आपका छोटा वादा", bn: "আপনার ছোট প্রতিশ্রুতি", mr: "तुमचे लहान वचन" }[lang] || "your small promise");
  let reason = "general";
  if (/(tired|sleep|exhaust|थक|नींद|ক্লান্ত|ঘুম|थकलो|झोप)/.test(lower)) reason = "tired";
  else if (/(time|busy|later|work|समय|व्यस्त|बाद में|काम|সময়|ব্যস্ত|পরে|কাজ|वेळ|नंतर)/.test(lower)) reason = "time";
  else if (/(forgot|remember|भूल|याद|ভুলে|মনে|विसरलो|आठव)/.test(lower)) reason = "forgot";
  else if (/(scared|afraid|hard|difficult|perfect|डर|मुश्किल|कठिन|ভয়|কঠিন|भीती|कठीण)/.test(lower)) reason = "hard";
  else if (/(phone|scroll|video|फ़ोन|फोन|वीडियो|ফোন|ভিডিও|व्हिडिओ)/.test(lower)) reason = "phone";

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
  const bn = {
    tired: `আপনি ক্লান্ত, তাই তা প্রায় অতিরিক্ত সহজ করুন: উঠুন, 2 মিনিটের সময় দিন, আর "${promise}"-এর শুধু প্রথম ছোট অংশ শুরু করুন। সময় শেষ হলেই থামুন।`,
    time: `সময় কম লাগছে, তাই শুধু 2 মিনিট নিন: সময় দিন আর "${promise}"-এর প্রথম দেখা যায় এমন অংশ করুন। তারপর আজ আর কিছু বাকি নেই।`,
    forgot: `ভুলে যাওয়া ইঙ্গিতের সমস্যা, স্বভাবের নয়: "${promise}"-এর জন্য যা লাগবে তা সামনে রাখুন, তারপর পরের 2 মিনিট প্রথম ছোট অংশ করুন।`,
    hard: `কঠিন লাগছে, তাই নিখুঁত রূপ সরান: 2 মিনিট ধরে "${promise}"-এর প্রথম অংশ ইচ্ছে করে সাধারণভাবে করুন। শুরু করাটাই গণনা হবে।`,
    phone: `ফোন টানছে, তাই তা ঘরের দূরে উল্টে রাখুন আর "${promise}"-কে পরের 2 মিনিট দিন। সময় শেষ হলে আবার তুলুন।`,
    general: `এই বাধা আসল, আর প্রতিশ্রুতি ছোট হতে পারে: 2 মিনিটের সময় দিন আর "${promise}"-এর শুধু প্রথম ছোট অংশ করুন। ঘণ্টা বাজলেই থামুন।`
  };
  const mr = {
    tired: `तुम्ही थकला आहात, म्हणून ते खूप सोपे करा: उठा, 2 मिनिटांचा वेळ लावा, आणि "${promise}" चा फक्त पहिला लहान भाग सुरू करा. वेळ संपताच थांबा.`,
    time: `वेळ कमी वाटत आहे, म्हणून फक्त 2 मिनिटे घ्या: वेळ लावा आणि "${promise}" चा पहिला दिसणारा भाग करा. त्यानंतर आज आणखी काही आवश्यक नाही.`,
    forgot: `विसरणे ही खुणेची समस्या आहे, स्वभावाची नाही: "${promise}" साठी जे हवे ते समोर ठेवा, मग पुढची 2 मिनिटे पहिला लहान भाग करा.`,
    hard: `हे कठीण वाटत आहे, म्हणून परिपूर्ण रूप काढा: 2 मिनिटे "${promise}" चा पहिला भाग मुद्दाम साध्या पद्धतीने करा. सुरुवातच मोजली जाईल.`,
    phone: `फोन ओढत आहे, म्हणून तो खोलीत दूर उलटा ठेवा आणि "${promise}" ला पुढची 2 मिनिटे द्या. वेळ संपल्यावर पुन्हा उचला.`,
    general: `हा अडथळा खरा आहे, आणि वचन लहान होऊ शकते: 2 मिनिटांचा वेळ लावा आणि "${promise}" चा फक्त पहिला लहान भाग करा. घंटा वाजताच थांबा.`
  };
  return { minutes: 2, reason, reply: ({ en, hi, bn, mr }[lang] || en)[reason] };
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
    : lang === "bn"
    ? kept + " দিন এখন পর্যন্ত রাখা হয়েছে। বাদ যাওয়া দিন আপনাকে শূন্যে নিয়ে যায় না।"
    : lang === "mr"
    ? kept + " दिवस आतापर्यंत पाळले. चुकलेला दिवस तुम्हाला शून्यावर नेत नाही."
    : kept + (kept === 1 ? " day" : " days") + " kept so far. A missed day never resets you to zero.";
  return { done, partial, missed, recovery, kept, line };
}

export function progressCard(state) {
  const s = streakSummary(state.history);
  const en = `My Sankalp Saathi week: ${s.done} done, ${s.partial} partial, ${s.recovery} recovery, ${s.kept} days kept. One small promise a day. This year, do not promise alone.`;
  const hi = `मेरा संकल्प साथी सप्ताह: ${s.done} पूरे, ${s.partial} आधे, ${s.recovery} रिकवरी, ${s.kept} दिन निभाए। रोज़ एक छोटा वादा। इस साल, अकेले वादा न करें।`;
  return { en, hi, shareText: en + "\n" + hi + "\nhttps://cunong05.github.io/sankalp-saathi/" };
}
