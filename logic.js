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
  },
  te: {
    move: { title: "10 నిమిషాలు నడవండి", detail: "చిన్న నడక కూడా లెక్కలోకి వస్తుంది. చిన్నది మరియు పూర్తయినది, పెద్దది మరియు తప్పినదానికంటే మంచిది.", minutes: 10 },
    learn: { title: "10 నిమిషాలు నేర్చుకోండి", detail: "ఒక పేజీ లేదా ఒక పాఠం. సులభంగా అనిపించేటప్పుడే ఆపండి.", minutes: 10 },
    save: { title: "ఈరోజు చిన్న మొత్తం ఆదా చేయండి", detail: "లేకపోయినా పర్వాలేదు అనిపించే మొత్తం. అలవాటే గెలుపు.", minutes: 2 },
    call: { title: "ఒక ఆప్యాయమైన పలకరింపు", detail: "మీ వారికి కాల్ లేదా సందేశం చేయండి, కేవలం రెండు నిమిషాలకైనా.", minutes: 2 },
    genericTitle: resolution => "ఒక చిన్న అడుగు: " + resolution.slice(0, 60),
    genericDetail: "10 నిమిషాలు లేదా తక్కువ పట్టేలా చిన్నది చేయండి, తర్వాత అదే చేయండి."
  },
  ta: {
    move: { title: "10 நிமிடங்கள் நடங்கள்", detail: "சிறிய நடையும் கணக்கில் வரும். சிறியதும் முடிந்ததும், பெரியதும் தவறியதையும் விட நல்லது.", minutes: 10 },
    learn: { title: "10 நிமிடங்கள் கற்றுக்கொள்ளுங்கள்", detail: "ஒரு பக்கம் அல்லது ஒரு பாடம். எளிதாகத் தோன்றும்போதே நிறுத்துங்கள்.", minutes: 10 },
    save: { title: "இன்று சிறிய தொகையைச் சேமியுங்கள்", detail: "இல்லாவிட்டாலும் பரவாயில்லை என்ற தொகை. பழக்கமே வெற்றி.", minutes: 2 },
    call: { title: "ஒரு அன்பான விசாரிப்பு", detail: "உங்கள் அன்புக்குரியவருக்கு அழைப்பு அல்லது செய்தி அனுப்புங்கள், வெறும் இரண்டு நிமிடங்களுக்காகவும்.", minutes: 2 },
    genericTitle: resolution => "ஒரு சிறிய அடி: " + resolution.slice(0, 60),
    genericDetail: "10 நிமிடங்கள் அல்லது குறைவாக எடுக்கும்படி சிறியதாக்குங்கள், பிறகு அதையே செய்யுங்கள்."
  }
};

export function makeDailyTarget(resolution, lang = "en") {
  const r = (resolution || "").trim();
  if (!r) return null;
  const copy = TARGET_COPY[lang] || TARGET_COPY.en;
  const lower = r.toLowerCase();
  if (/(walk|run|exercise|fit|gym|yoga|टहल|दौड़|चलना|व्यायाम|হাঁট|দৌড়|ব্যায়াম|चाल|धाव|व्यायाम|నడవ|పరుగు|వ్యాయామం|நடக்க|ஓட|உடற்பயிற்சி)/.test(lower)) return { ...copy.move };
  if (/(read|book|learn|study|language|पढ़|किताब|सीख|পড়|বই|শিখ|वाच|पुस्तक|शिक|చదవ|పుస్తక|నేర్చు|படிக்க|புத்தக|கற்று)/.test(lower)) return { ...copy.learn };
  if (/(save|money|budget|spend|बचत|पैसे|बचाना|বাঁচ|টাকা|साठव|पैसे|वाचव|ఆదా|డబ్బు|சேமி|பணம்)/.test(lower)) return { ...copy.save };
  if (/(family|call|mother|father|parent|friend|माँ|परिवार|कॉल|মা|পরিবার|कुटुंब|आई|कॉल|కుటుంబ|అమ్మ|కాల్|குடும்ப|அம்மா|அழை)/.test(lower)) return { ...copy.call };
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
    te: [
      { seconds: "0-20s", title: "గట్టిగా చెప్పండి", detail: "ఒక వాక్యం, తెలుగులో లేదా English లో. లైవ్ మోడ్‌లో Saaras వింటుంది." },
      { seconds: "20-40s", title: "మేము దానిని చిన్నది చేస్తాము", detail: "మీ పెద్ద సంకల్పం " + target.minutes + " నిమిషాలు లేదా తక్కువ వాగ్దానంగా మారుతుంది." },
      { seconds: "40-60s", title: "మొదటి రోజు నిర్ణయించండి", detail: "ఈరోజు మాత్రమే: " + target.title + ". రేపు సాథి మళ్లీ మృదువుగా అడుగుతుంది." }
    ],
    ta: [
      { seconds: "0-20s", title: "சத்தமாகச் சொல்லுங்கள்", detail: "ஒரு வாக்கியம், தமிழில் அல்லது English இல். லைவ் பயன்முறையில் Saaras கேட்கும்." },
      { seconds: "20-40s", title: "நாங்கள் அதைச் சிறியதாக்குவோம்", detail: "உங்கள் பெரிய சங்கல்பம் " + target.minutes + " நிமிடங்கள் அல்லது குறைவான வாக்குறுதியாக மாறும்." },
      { seconds: "40-60s", title: "முதல் நாளை முடிவு செய்யுங்கள்", detail: "இன்று மட்டும்: " + target.title + ". நாளை சாதி மீண்டும் மென்மையாகக் கேட்கும்." }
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
  if (/(missed|skipped|could not|couldn't|no time|forgot|bolong|nahi|छूट|समय नहीं|भूल|বাদ গেছে|সময় পাইনি|ভুলে|चुकले|वेळ मिळाला नाही|विसरलो|తప్పింది|సమయం దొరకలేదు|మర్చిపోయాను|தவறியது|நேரம் கிடைக்கவில்லை|மறந்தேன்)/.test(t)) return "missed";
  if (/(half|partly|some|a little|thoda|थोड़ा|कुछ किया|কিছুটা|অল্প|थोडे|काही केले|కొంచెం అయింది|கொஞ்சம் முடிந்தது)/.test(t)) return "partial";
  if (/(done|did|finished|completed|yes|ho gaya|हो गया|पूरा किया|হয়ে গেছে|শেষ করেছি|झाले|पूर्ण केले|అయింది|పూర్తి చేశాను|முடிந்தது|முடித்தேன்)/.test(t)) return "done";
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
  const te = {
    done: "అయింది. సంకల్పం ఇలాగే నిలుస్తుంది: ఒక చిన్న వాగ్దానం, రోజూ నిలబెట్టినది.",
    partial: "కొంచెం అయినా లెక్కలోకి వస్తుంది. రేపు దానిని ఇంకా చిన్నది మరియు సులభం చేస్తాము.",
    missed: "ఒక రోజు తప్పితే వాగ్దానం తెగదు. ఈరోజు కోసం 2 నిమిషాల రికవరీ రూపం ఇది.",
    recovery: "రికవరీ అయింది. కష్టమైన రోజులో కూడా వాగ్దానం నిలిచింది, మీరు కూడా."
  };
  const ta = {
    done: "முடிந்தது. சங்கல்பம் இப்படித்தான் நிலைக்கிறது: ஒரு சிறிய வாக்குறுதி, தினமும் காப்பாற்றியது.",
    partial: "கொஞ்சம் முடிந்தாலும் கணக்கில் வரும். நாளை அதை இன்னும் சிறியதும் எளிதுமாக்குவோம்.",
    missed: "ஒரு நாள் தவறினால் வாக்குறுதி உடையாது. இன்றைக்கான 2 நிமிட மீட்பு வடிவம் இது.",
    recovery: "மீட்பு முடிந்தது. கடினமான நாளிலும் வாக்குறுதி நிலைத்தது, நீங்களும்."
  };
  return ({ en, hi, bn, mr, te, ta }[lang] || en)[status] || en.partial;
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
  if (lang === "te") {
    return {
      title: "2 నిమిషాల కొత్త ప్రారంభం: " + (target ? target.title : "మీ చిన్న అడుగు"),
      minutes: 2,
      detail: "ఇప్పుడు అత్యంత చిన్న రూపం చేయండి. శిక్ష లేదు, సున్నా నుండి ప్రారంభం లేదు. సమయం ముగిసినప్పుడు పూర్తయిందని రాయండి, రోజు నిలబెట్టినట్లు లెక్కిస్తారు."
    };
  }
  if (lang === "ta") {
    return {
      title: "2 நிமிட புதிய தொடக்கம்: " + (target ? target.title : "உங்கள் சிறிய அடி"),
      minutes: 2,
      detail: "இப்போது மிகச் சிறிய வடிவத்தைச் செய்யுங்கள். தண்டனை இல்லை, பூஜ்ஜியத்திலிருந்து தொடக்கம் இல்லை. நேரம் முடிந்ததும் முடிந்தது என்று எழுதுங்கள், நாள் காப்பாற்றியதாகக் கணக்கிடப்படும்."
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
  const promise = target?.title || ({ hi: "आपका छोटा वादा", bn: "আপনার ছোট প্রতিশ্রুতি", mr: "तुमचे लहान वचन", te: "మీ చిన్న వాగ్దానం", ta: "உங்கள் சிறிய வாக்குறுதி" }[lang] || "your small promise");
  let reason = "general";
  if (/(tired|sleep|exhaust|थक|नींद|ক্লান্ত|ঘুম|थकलो|झोप|అలసిపోయాను|నిద్ర|சோர்வு|தூக்கம்)/.test(lower)) reason = "tired";
  else if (/(time|busy|later|work|समय|व्यस्त|बाद में|काम|সময়|ব্যস্ত|পরে|কাজ|वेळ|नंतर|సమయం|తర్వాత|நேரம்|பிறகு)/.test(lower)) reason = "time";
  else if (/(forgot|remember|भूल|याद|ভুলে|মনে|विसरलो|आठव|మర్చిపోయాను|గుర్తు|மறந்தேன்|நினைவு)/.test(lower)) reason = "forgot";
  else if (/(scared|afraid|hard|difficult|perfect|डर|मुश्किल|कठिन|ভয়|কঠিন|भीती|कठीण|భయం|కష్టం|பயம்|கடினம்)/.test(lower)) reason = "hard";
  else if (/(phone|scroll|video|फ़ोन|फोन|वीडियो|ফোন|ভিডিও|व्हिडिओ|ఫోన్|వీడియో|ஃபோன்|வீடியோ)/.test(lower)) reason = "phone";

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
  const te = {
    tired: `మీరు అలసిపోయారు, కాబట్టి దానిని దాదాపు చాలా సులభం చేయండి: లేవండి, 2 నిమిషాల సమయం పెట్టండి, "${promise}" యొక్క మొదటి చిన్న భాగం మాత్రమే మొదలుపెట్టండి. సమయం ముగిసినప్పుడు ఆపండి.`,
    time: `సమయం తక్కువగా అనిపిస్తోంది, కాబట్టి కేవలం 2 నిమిషాలు తీసుకోండి: సమయం పెట్టి "${promise}" యొక్క మొదటి కనిపించే భాగం చేయండి. ఆ తర్వాత ఈరోజు మరేమీ అవసరం లేదు.`,
    forgot: `మర్చిపోవడం సూచన సమస్య, స్వభావ సమస్య కాదు: "${promise}" కోసం కావలసినది కనిపించే చోట పెట్టండి, తర్వాతి 2 నిమిషాలు మొదటి చిన్న భాగం చేయండి.`,
    hard: `కష్టంగా అనిపిస్తోంది, కాబట్టి పరిపూర్ణ రూపం తీసేయండి: 2 నిమిషాలు "${promise}" యొక్క మొదటి భాగం కావాలని సాధారణంగా చేయండి. మొదలుపెట్టడమే లెక్క.`,
    phone: `ఫోన్ లాగుతోంది, కాబట్టి దానిని గదిలో దూరంగా తిరగేసి పెట్టి "${promise}" కు తర్వాతి 2 నిమిషాలు ఇవ్వండి. సమయం ముగిసినప్పుడు మళ్లీ తీసుకోండి.`,
    general: `ఈ అడ్డంకి నిజం, వాగ్దానం చిన్నది కావచ్చు: 2 నిమిషాల సమయం పెట్టి "${promise}" యొక్క మొదటి చిన్న భాగం మాత్రమే చేయండి. గంట మోగినప్పుడు ఆపండి.`
  };
  const ta = {
    tired: `நீங்கள் சோர்வாக இருக்கிறீர்கள், எனவே அதை மிக எளிதாக்குங்கள்: எழுந்திருங்கள், 2 நிமிட நேரம் வையுங்கள், "${promise}" இன் முதல் சிறிய பகுதியை மட்டும் தொடங்குங்கள். நேரம் முடிந்ததும் நிறுத்துங்கள்.`,
    time: `நேரம் குறைவாகத் தோன்றுகிறது, எனவே வெறும் 2 நிமிடங்கள் எடுங்கள்: நேரம் வைத்து "${promise}" இன் முதல் தெரியும் பகுதியைச் செய்யுங்கள். அதன் பிறகு இன்று வேறு எதுவும் தேவையில்லை.`,
    forgot: `மறப்பது குறிப்புப் பிரச்சினை, குணப் பிரச்சினை அல்ல: "${promise}" க்குத் தேவையானதைத் தெரியும் இடத்தில் வையுங்கள், அடுத்த 2 நிமிடங்கள் முதல் சிறிய பகுதியைச் செய்யுங்கள்.`,
    hard: `கடினமாகத் தோன்றுகிறது, எனவே சரியான வடிவத்தை நீக்குங்கள்: 2 நிமிடங்கள் "${promise}" இன் முதல் பகுதியை வேண்டுமென்றே சாதாரணமாகச் செய்யுங்கள். தொடங்குவதே கணக்கு.`,
    phone: `ஃபோன் இழுக்கிறது, எனவே அதை அறையில் தூரத்தில் திருப்பி வைத்து "${promise}" க்கு அடுத்த 2 நிமிடங்களைக் கொடுங்கள். நேரம் முடிந்ததும் மீண்டும் எடுங்கள்.`,
    general: `இந்தத் தடை உண்மை, வாக்குறுதி சிறியதாகலாம்: 2 நிமிட நேரம் வைத்து "${promise}" இன் முதல் சிறிய பகுதியை மட்டும் செய்யுங்கள். மணி அடித்ததும் நிறுத்துங்கள்.`
  };
  return { minutes: 2, reason, reply: ({ en, hi, bn, mr, te, ta }[lang] || en)[reason] };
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
// chance, it never subtracts and never resets anyone to zero. Counts are
// per calendar day: duplicate check-ins on the same date count once, using
// the best status recorded that day (done > recovery > partial > missed).
const STATUS_RANK = { missed: 0, partial: 1, recovery: 2, done: 3 };

export function bestStatusPerDay(history) {
  const byDate = new Map();
  for (const item of history || []) {
    if (!item || !(item.status in STATUS_RANK)) continue;
    // Legacy entries without a date each count as their own day.
    const key = item.date || Symbol();
    const prev = byDate.get(key);
    if (!prev || STATUS_RANK[item.status] > STATUS_RANK[prev]) byDate.set(key, item.status);
  }
  return [...byDate.values()];
}

// One entry per calendar day: a repeat check-in today replaces today's
// entry instead of inflating the streak. Recovery never downgrades a done.
export function upsertHistory(history, entry) {
  const list = [...(history || [])];
  const idx = list.findIndex(item => item.date === entry.date);
  if (idx === -1) { list.push(entry); return list; }
  if (entry.status === "recovery" && list[idx].status === "done") return list;
  list[idx] = entry;
  return list;
}

export function streakSummary(history, lang = "en") {
  const days = bestStatusPerDay(history);
  const done = days.filter(x => x === "done").length;
  const partial = days.filter(x => x === "partial").length;
  const missed = days.filter(x => x === "missed").length;
  const recovery = days.filter(x => x === "recovery").length;
  const kept = done + partial + recovery;
  const line = lang === "hi"
    ? kept + " दिन अब तक निभाए। छूटा हुआ दिन आपको शून्य पर नहीं ले जाता।"
    : lang === "bn"
    ? kept + " দিন এখন পর্যন্ত রাখা হয়েছে। বাদ যাওয়া দিন আপনাকে শূন্যে নিয়ে যায় না।"
    : lang === "mr"
    ? kept + " दिवस आतापर्यंत पाळले. चुकलेला दिवस तुम्हाला शून्यावर नेत नाही."
    : lang === "te"
    ? kept + " రోజులు ఇప్పటివరకు నిలబెట్టారు. తప్పిన రోజు మిమ్మల్ని సున్నాకు తీసుకెళ్లదు."
    : lang === "ta"
    ? kept + " நாட்கள் இதுவரை காப்பாற்றினீர்கள். தவறிய நாள் உங்களைப் பூஜ்ஜியத்திற்குக் கொண்டு செல்லாது."
    : kept + (kept === 1 ? " day" : " days") + " kept so far. A missed day never resets you to zero.";
  return { done, partial, missed, recovery, kept, line };
}

// Proof chips: one chip per proof type, never duplicated. Once any live
// Sarvam proof exists, demo chips disappear so the strip never claims
// demo and live at the same time.
export function nextProofChips(chips, key, live) {
  let next = (chips || []).filter(chip => chip.key !== key);
  if (live) next = next.filter(chip => chip.live);
  if (!live && next.some(chip => chip.live)) return next;
  next.push({ key, live });
  return next.slice(-4);
}

// The mode pill is sticky for the session: once a live Sarvam call has
// succeeded it stays live; a later demo fallback is labelled on its own
// hint, it does not flip the whole page back and forth.
export function proofMode(counts) {
  const c = { ...emptyProofCounts(), ...(counts || {}) };
  return PROOF_TYPES.some(type => c[type] > 0) ? "live" : "demo";
}

// Honest live label per path (tester round 4): a live text reply is not
// a live voice interaction. Voice counts only when Saaras actually heard
// the user or Bulbul audio actually played; understood/translated are
// text-path proof and must not imply the voice path already worked.
export function liveStatus(counts) {
  const c = { ...emptyProofCounts(), ...(counts || {}) };
  if (c.heard > 0 || c.spoken > 0) return "voice";
  if (c.understood > 0 || c.translated > 0) return "text";
  return "demo";
}

// Generated replies must follow the selected UI language even when the
// user typed in English (tester round 4: Hindi UI, English step). The
// server checks the reply script and translates it when it does not
// match, instead of trusting the chat model to obey the prompt alone.
const SCRIPT_RANGES = {
  hi: /[\u0900-\u097F]/g,
  mr: /[\u0900-\u097F]/g,
  bn: /[\u0980-\u09FF]/g,
  te: /[\u0C00-\u0C7F]/g,
  ta: /[\u0B80-\u0BFF]/g
};
export function replyMatchesLanguage(text, lang = "en") {
  const value = String(text || "");
  const letters = value.match(/\p{L}/gu) || [];
  if (!letters.length) return false;
  if (lang === "en" || !SCRIPT_RANGES[lang]) {
    const latin = value.match(/[A-Za-z]/g) || [];
    return latin.length / letters.length >= 0.6;
  }
  const script = value.match(SCRIPT_RANGES[lang]) || [];
  return script.length >= 10 && script.length / letters.length >= 0.35;
}

// Bulbul returns MP3. Reject anything else (including the empty WAV
// placeholder a tester found in the player) before it reaches the
// audio element, so the visible player only ever holds real voice.
export function isMp3Bytes(bytes) {
  if (!bytes || bytes.length < 1024) return false;
  const id3 = bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33;
  const frameSync = bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
  return id3 || frameSync;
}

// Target title line without repeating the duration when the title
// already carries it ("Move for 10 minutes", not "... · 10 min" again).
export function targetTitleLine(target, minutesWord) {
  if (!target) return "";
  if (new RegExp("\\b" + target.minutes + "\\b").test(target.title)) return target.title;
  return target.title + " · " + target.minutes + " " + minutesWord;
}

export const LIVE_URL = "https://sankalp-saathi-cunong.vercel.app/";

// Bilingual progress card in the selected language first, English second
// (Hindi second when English is selected). Local templates keep the card
// stable across language switches; Mayura may replace the primary line
// with a live translation of the same counts.
export function progressCard(state, lang = "en") {
  const s = streakSummary(state.history);
  const cards = {
    en: `My Sankalp Saathi week: ${s.done} done, ${s.partial} partial, ${s.recovery} recovery, ${s.kept} ${s.kept === 1 ? "day" : "days"} kept. One small promise a day. This year, do not promise alone.`,
    hi: `मेरा संकल्प साथी सप्ताह: ${s.done} पूरे, ${s.partial} आधे, ${s.recovery} रिकवरी, ${s.kept} दिन निभाए। रोज़ एक छोटा वादा। इस साल, अकेले वादा न करें।`,
    bn: `আমার সংকল্প সাথী সপ্তাহ: ${s.done} সম্পন্ন, ${s.partial} আংশিক, ${s.recovery} রিকভারি, ${s.kept} দিন রাখা হয়েছে। প্রতিদিন এক ছোট প্রতিশ্রুতি। এই বছর, একা প্রতিশ্রুতি দেবেন না।`,
    mr: `माझा संकल्प साथी आठवडा: ${s.done} पूर्ण, ${s.partial} अर्धे, ${s.recovery} रिकव्हरी, ${s.kept} दिवस पाळले. रोज एक लहान वचन. या वर्षी, एकटे वचन देऊ नका.`,
    te: `నా సంకల్ప సాథి వారం: ${s.done} పూర్తి, ${s.partial} పాక్షికం, ${s.recovery} రికవరీ, ${s.kept} రోజులు నిలబెట్టాను. రోజూ ఒక చిన్న వాగ్దానం. ఈ సంవత్సరం, ఒంటరిగా వాగ్దానం చేయకండి.`,
    ta: `என் சங்கல்ப சாதி வாரம்: ${s.done} முடிந்தது, ${s.partial} பகுதி, ${s.recovery} மீட்பு, ${s.kept} நாட்கள் காப்பாற்றினேன். தினமும் ஒரு சிறிய வாக்குறுதி. இந்த ஆண்டு, தனியாக வாக்குறுதி அளிக்காதீர்கள்.`
  };
  const primaryLang = cards[lang] ? lang : "en";
  const secondaryLang = primaryLang === "en" ? "hi" : "en";
  return {
    primary: cards[primaryLang],
    secondary: cards[secondaryLang],
    primaryLang,
    secondaryLang,
    en: cards.en,
    hi: cards.hi,
    url: LIVE_URL,
    shareText: cards[primaryLang] + "\n" + cards[secondaryLang] + "\n" + LIVE_URL
  };
}
