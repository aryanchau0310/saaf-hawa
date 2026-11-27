# Saaf Hawa – Urban Air Quality Assistant (Challenge 6)

A Gemini-powered assistant that helps families and communities get through severe winter smog.
It builds low-emission daily routines, indoor air-quality fixes and sustainable swaps for the user's
city, household and lifestyle, and explains the direct impact of every choice.

## Gen AI usage (Google Gemini)
| Feature | Where | How |
|---|---|---|
| Personalized plan | `POST /api/plan` | Gemini (`gemini-2.5-flash`) with a system instruction and `responseMimeType: application/json`; returns routine, indoor fixes, swaps, warning signs, each with *why* and *impact* |
| Coach chat | `POST /api/chat` | Multi-turn Gemini chat, grounded in the household profile |

A rule-based engine (in `public/index.html`) gives an instant baseline plan and the commute CO₂ estimate,
so the app still works if Gemini is unavailable.

## Architecture
Browser (HTML/CSS/vanilla JS) → Express API (Node 20) → Gemini API. Deployed on Google Cloud Run.

```
public/index.html   UI, AQI hero, rules engine, impact calculator
src/server.js       Express routes, rate limit, Gemini calls
src/prompts.js      System prompts and JSON schema
src/validate.js     Input sanitising and JSON parsing
test/               node:test unit tests
Dockerfile          Cloud Run image
```

## Run locally
```bash
npm install
cp .env.example .env   # add your key; or: export GEMINI_API_KEY=...
GEMINI_API_KEY=your-key npm start    # http://localhost:8080
npm test
```

## Deploy to Cloud Run
```bash
gcloud run deploy saaf-hawa --source . --region asia-south1 \
  --allow-unauthenticated --set-env-vars GEMINI_API_KEY=your-key
```
(For production, store the key in Secret Manager with `--set-secrets`.)

## Safety and privacy
Inputs are validated and clamped, requests are rate-limited, nothing is stored, the key stays server-side,
and the app gives general guidance, not medical advice.
