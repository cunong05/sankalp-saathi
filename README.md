# Sankalp Saathi

A voice-first resolution companion that helps you keep one small promise every day, in your own language.

Built for the Sarvam Year-End Hackathon (Dec 25-30, 2026).

## The problem

New Year resolutions rarely fail from lack of intent. They fail because daily check-ins feel heavy, habit apps speak only English, and one missed day makes people quit entirely.

## What it does

1. **Voice onboarding (60 seconds):** say your resolution in English, Hindi, Bengali, Marathi, Telugu, or Tamil; it becomes one small, measurable daily promise.
2. **Daily voice check-in:** report briefly; the reply encourages you in the same language.
3. **No-punishment missed-day mode:** a missed day triggers a 2-minute recovery version, not a broken streak. This is the core difference from ordinary habit apps.
4. **Excuse-to-Action:** tap "I will do it later", name the obstacle by voice or typing, and get one kind 2-minute first step that answers that excuse.
5. **Bilingual progress card:** a weekly Hindi + English summary you can share.
6. **Safe demo mode:** the full flow runs offline with local logic when no API key is configured, so judges can always try it.

## Sarvam products (live mode)

- **Saaras** speech-to-text for onboarding, excuses, and check-ins
- **Sarvam 105B chat** to answer excuses and judge check-ins kindly
- **Bulbul** text-to-speech for replies in the user's language
- **Mayura** translation for the bilingual progress card

Live calls go through `api/sarvam.js`, a serverless proxy. The key is read from the `SARVAM_API_KEY` environment variable on the server only and never ships to the browser or this repo.

> Verified against https://docs.sarvam.ai on Dec 24, 2026: chat `POST /v2/chat/completions` model `sarvam-105b-conversations`, translate `POST /translate` model `mayura:v1`, text-to-speech `POST /text-to-speech` model `bulbul:v3`, speech-to-text `POST /speech-to-text` (multipart) model `saaras:v4`. Live calls verified Dec 24, 2026: translate 200 (English to Hindi), chat 200 (sarvam-105b-conversations, 58 tokens), text-to-speech 200 (bulbul:v3, 56 characters, 3.66s MP3), speech-to-text 200 (saaras:v4 transcribed that MP3 back exactly). Estimated credit for those four calls: about Rs 0.14 of the Rs 100 free signup credit. Indonesian is not a supported Sarvam language; the demo UI now runs in English, Hindi, Bengali, Marathi, Telugu, and Tamil.

## Run locally

```bash
cd sankalp-saathi
python3 -m http.server 8000
# open http://127.0.0.1:8000
node tests/logic.test.mjs
```

No key, no account, no payment needed for demo mode.

## Credit guardrails

Free signup credit is finite. Live mode caps reply length, caches nothing sensitive, stores history only in the browser, and falls back to demo replies on any proxy error.

## Demo

Live app: https://sankalp-saathi-cunong.vercel.app/

The live deployment runs the serverless proxy in `api/sarvam.js` with `SARVAM_API_KEY` set in the hosting environment; the key is never in this repo or the browser. The status pill on the page always shows whether you are seeing live Sarvam calls or demo sample replies. Without a key the full flow still runs offline in demo mode, so judges can always try it.

## Day 2 update (Dec 24, 2026)

- Missed-day recovery is now a full flow: simulate a missed day, start a real 2-minute restart timer, mark it done, and the day counts as a recovery day. Kept days only ever grow; a missed day never resets anyone to zero. History persists in localStorage with a visible last-7-days strip.
- The bilingual progress card (English + Devanagari Hindi) can be copied or shared as ready-to-paste text with the demo link.
- Onboarding now shows the 60-second voice flow step by step (say it, we shrink it, confirm day one) with example chips and an automatic small daily target.
- Tests: 24 assertions in `tests/logic.test.mjs`.

## Stage 1 update (Dec 25, 2026)

- The first screen is shorter, keeps the warm light storytelling style, and shows Hindi in Devanagari immediately.
- A sticky status pill always says either "Live with Sarvam" or "Demo mode, sample replies". Proof chips name the product that just worked, and the session strip counts heard, understood, spoken, and translated only after successful live calls. Demo fallbacks change the pill and chip back to demo.
- Recording has one clear path, "Record with Saaras". Typing is the second path. Technical setup language stays in this README, not on the consumer page.
- Excuse-to-Action is live-ready through the same proxy pattern as check-in and Bulbul speech. Without a live deployment it uses a clearly labelled demo plan, a real 2-minute timer, and a completion report.
- The UI dictionary architecture is prepared for six common languages: English, Hindi, Bengali, Marathi, Telugu, and Tamil. Stage 1 activates only English and Hindi in the selector, with the full interface following the selected language and the choice saved in the browser. The other four are added in later stages only when their full UI copy is ready.
- No live Sarvam call was made for this stage 1 code change. Tests: 56 assertions in `tests/logic.test.mjs`.

## Stage 2 update (Dec 26, 2026)

- Bengali (বাংলা) and Marathi (मराठी) are now fully active in the language selector, joining English and Hindi. Each has a complete UI dictionary with the same keys as English, so no screen falls back to a half-translated mix. Telugu and Tamil stay out of the selector until their full dictionaries land in the next stage.
- The demo logic speaks Bengali and Marathi too: daily targets, 60-second onboarding steps, check-in replies, the 2-minute missed-day recovery, Excuse-to-Action answers, and the gentle streak line all answer in the selected language, and check-in/excuse keyword detection understands Bengali and Marathi phrases.
- The serverless proxy now maps bn to bn-IN and mr to mr-IN for Saaras speech-to-text and Bulbul text-to-speech, and asks Sarvam 105B to reply in Bengali or Marathi script in live mode. The key still lives only in the server environment.
- No live Sarvam call was made for this stage 2 code change. Bengali and Marathi copy still needs a native-speaker proofread, the same open note as Hindi. Tests: 83 assertions in `tests/logic.test.mjs`.

## Stage 3 update (Dec 27, 2026)

- Telugu (తెలుగు) and Tamil (தமிழ்) are now fully active in the language selector, completing all six locked languages: English, Hindi, Bengali, Marathi, Telugu, and Tamil. Each has a complete UI dictionary with the same keys as English, so no screen falls back to a half-translated mix.
- The demo logic speaks Telugu and Tamil too: daily targets, 60-second onboarding steps, check-in replies, the 2-minute missed-day recovery, Excuse-to-Action answers, and the gentle streak line all answer in the selected language, and check-in/excuse keyword detection understands Telugu and Tamil phrases.
- The serverless proxy now maps te to te-IN and ta to ta-IN for Saaras speech-to-text and Bulbul text-to-speech, and asks Sarvam 105B to reply in Telugu or Tamil script in live mode. The key still lives only in the server environment.
- No live Sarvam call was made for this stage 3 code change. Telugu and Tamil copy still needs a native-speaker proofread, the same open note as the other languages. Tests: 110 assertions in `tests/logic.test.mjs`.

## Day 4 update (Dec 28, 2026)

- Stranger test lesson: a first-time tester used the app unaided, but voice recording failed them. The mobile recording feedback and audio format were fixed on Dec 27, and recording now shows a visible 30-second countdown so the auto-stop is never a surprise.
- All six languages stay live: English, Hindi, Bengali, Marathi, Telugu, and Tamil. Native-speaker proofread is still the open note for every language except English.
- Consumer QA fixes before the Day 4 freeze: the bilingual progress card now follows the selected language (English second, Hindi second for English) and Mayura translates into the selected language; same-day check-ins count once per day with a loading/disabled submit; quick outcome chips never overwrite typed text; proof chips never duplicate or mix demo with live and the status pill stays live once a live call succeeds; stale reply/check-in text clears or re-renders on language switch; the promise title no longer repeats its duration; the secondary tagline follows the selected language pair.
- Tests: 268 assertions in `tests/logic.test.mjs`.

## Day 5 freeze (Dec 29, 2026)

- Feature freeze for the final submission: no new features today, only final QA across all six live languages (English, Hindi, Bengali, Marathi, Telugu, Tamil) and judge-facing documentation.
- The Demo section above now points judges at the live Vercel deployment instead of the older demo-mode hosting note.
- Honest limits stay on record: native-speaker proofread is still open for the non-English UI copy, and the phone-browser microphone smoke test after the Dec 27 recording fix is still unconfirmed.
- Tests: 268 assertions in `tests/logic.test.mjs`, all passing.

## Day 5 fixes after phone test (Dec 29, 2026)

- Phone microphone fixed: Android recorder mime `audio/webm;codecs=opus` is cleaned server-side before Saaras STT, verified live on the phone.
- Hear buttons lock during TTS loading and playback with a speaking status, so double taps no longer double the voice.
- Bottom feedback section: star rating plus text, delivered to the maker's inbox through `/api/feedback` with the destination hidden server-side, local backup in the browser, GitHub issue as a second route.
- Progress card Share uses the phone share sheet with the live Vercel URL (copy fallback), and Download card image saves a PNG of the bilingual card drawn on canvas. Old github.io link removed everywhere.
- Tests: 360 assertions in `tests/logic.test.mjs`, all passing.

## Tester round 2 fixes (Dec 29, 2026)

- Demo/live honesty is now explained on the page: samples until the first real Sarvam reply, then the pill switches to Live for the session. It never claims live before a live call succeeds.
- Onboarding names all six languages (English, हिन्दी, বাংলা, मराठी, తెలుగు, தமிழ்); voice in and voice out follow the selected language.
- Recording feedback at every stage: microphone permission request, pulsing recording button with elapsed duration against the 30s cap, processing state, clear denial message, and a friendly "I did not hear anything" retry for silence instead of a fabricated transcript.
- The 2-minute step is the visual centerpiece after a reply: highlighted card, smooth scroll to center, Hear Saathi before Start the 2 minutes.
- Excuse replies are prompted to reflect the user's exact obstacle and tailor the step, verified live on four tester scenarios.
- Tests: 440 assertions in `tests/logic.test.mjs`, all passing.

## Tester round 3 fixes (Dec 29, 2026)

- Hear buttons now play through a real audio element in the page, unlocked inside the tap before the TTS fetch, with visible controls as a tap-to-play fallback if autoplay is refused after the fetch. Live TTS verified returning valid MP3 audio in English and Hindi.
- Blank-reload hardening: corrupt or blocked browser storage can no longer kill the app script, a boot watchdog shows a reload path if the module fails to load, a noscript note is present, and the index page is served no-store.
- Grammar: "1 day kept" and "1 check-in saved" singular, plurals otherwise, in the card and history line.
- Section numbering is 1, 2, 3, 4 in the static page and all six languages, identical before and after a promise is made.
- The week card carries its own six-language switcher and names its two card languages, so all six languages are visible and selectable where the card is. Telugu and Tamil copy still has no native proofread.
- Tests: 521 assertions in `tests/logic.test.mjs`, all passing.

## Tester round 4 fixes (Dec 29, 2026)

- Generated steps and check-in replies now follow the selected UI language even when the excuse is typed in English: the server verifies the reply script for all six languages and runs a mismatched reply through Mayura into the selected language, instead of trusting the chat prompt alone.
- The voice player no longer holds an empty silent-WAV placeholder while TTS loads. The player is cleared before fetching and only receives a validated MP3 whose loaded metadata duration is greater than zero; autoplay refusal or a hanging play call leaves the ready MP3 in visible controls with a tap-play hint.
- The status pill separates Live text from Live voice in all six languages: a live text reply with zero heard and zero spoken no longer implies the voice path worked. Voice counts only after Saaras hears the user or Bulbul audio actually plays.
- The missing favicon (the one 404 in the tester console) is now served as `favicon.svg` and linked from the page.
- Tests: 573 assertions in `tests/logic.test.mjs`, all passing.

## Tester round 5 fixes (Dec 29, 2026)

- Voice status now lives only on the hear button label: preparing, speaking, tap-play ready, and failure all show on the button itself, and the duplicate status line under both hear buttons is removed in all six languages. The visible audio player controls stay as the tap-to-play fallback. TTS logic, spoken counter, and the Live text / Live voice label are unchanged.
- Tests: 588 assertions in `tests/logic.test.mjs`, all passing.

## Tester round 6 fixes (Dec 29, 2026)

- Check-in history is now a detailed recent-check-ins list, newest first: each entry names it as a check-in, shows a readable localized date (with Today/Yesterday when relevant), a status icon and color, a clear Done / Partly done / Missed today / Recovery restart label, and a short explanation of what that status means, in all six languages. Storage and kept-day counting are unchanged.
- A small Reset session button in the footer asks for confirmation, then clears saved check-ins and session counters in all six languages. The promise and selected language stay.
- Tests: 699 assertions in `tests/logic.test.mjs`, all passing.
