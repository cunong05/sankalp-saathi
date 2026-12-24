# Sankalp Saathi

A voice-first resolution companion that helps you keep one small promise every day, in your own language.

Built for the Sarvam Year-End Hackathon (Dec 25–30, 2026).

## The problem

New Year resolutions rarely fail from lack of intent. They fail because daily check-ins feel heavy, habit apps speak only English, and one missed day makes people quit entirely.

## What it does

1. **Voice onboarding (60 seconds):** say your resolution in Hindi or English; it becomes one small, measurable daily promise.
2. **Daily voice check-in:** report briefly; the reply encourages you in the same language.
3. **No-punishment missed-day mode:** a missed day triggers a 2-minute recovery version, not a broken streak. This is the core difference from ordinary habit apps.
4. **Bilingual progress card:** a weekly Hindi + English summary you can share.
5. **Safe demo mode:** the full flow runs offline with local logic when no API key is configured, so judges can always try it.

## Sarvam products (live mode)

- **Saaras** speech-to-text for onboarding and check-ins
- **Sarvam chat** to shrink goals and judge check-ins kindly
- **Bulbul** text-to-speech for replies in the user's language
- **Mayura** translation for the bilingual progress card

Live calls go through `api/sarvam.js`, a serverless proxy. The key is read from the `SARVAM_API_KEY` environment variable on the server only and never ships to the browser or this repo.

> Verified against https://docs.sarvam.ai on Dec 24, 2026: chat `POST /v2/chat/completions` model `sarvam-105b-conversations`, translate `POST /translate` model `mayura:v1`, text-to-speech `POST /text-to-speech` model `bulbul:v3`, speech-to-text `POST /speech-to-text` (multipart) model `saaras:v4`. Live calls verified Dec 24, 2026: translate 200 (English to Hindi), chat 200 (sarvam-105b-conversations, 58 tokens), text-to-speech 200 (bulbul:v3, 56 characters, 3.66s MP3), speech-to-text 200 (saaras:v4 transcribed that MP3 back exactly). Estimated credit for those three calls: about Rs 0.14 of the Rs 100 free signup credit. Indonesian is not a supported Sarvam language; the demo uses Hindi and English and claims nothing else.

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

GitHub Pages serves this repo in demo mode (full flow, offline logic). Live Sarvam calls need the serverless proxy in `api/sarvam.js` deployed with `SARVAM_API_KEY` set in the hosting environment; the key is never in this repo or the browser.

## Day 2 update (Dec 24, 2026)

- Missed-day recovery is now a full flow: simulate a missed day, start a real 2-minute restart timer, mark it done, and the day counts as a recovery day. Kept days only ever grow; a missed day never resets anyone to zero. History persists in localStorage with a visible last-7-days strip.
- The bilingual progress card (English + Devanagari Hindi) can be copied or shared as ready-to-paste text with the demo link.
- Onboarding now shows the 60-second voice flow step by step (say it, we shrink it, confirm day one) with example chips and an automatic small daily target.
- Tests: 24 assertions in `tests/logic.test.mjs`.
