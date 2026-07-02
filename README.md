<div align="center">

# 🛡️ Aegis

### AI code reviewer.

Paste code and Aegis reviews it like a senior engineer — **real bugs, security
vulnerabilities, performance problems, and concrete fixes**, each with a severity
and a quality / security-risk score.

**[▸ Live demo](https://aegis-green-eight.vercel.app)**

![Aegis](docs/screenshot.png)

</div>

---

## What it does

- **Finds real issues** — logic bugs, injection & unsafe input, N+1s and hot-path
  waste, and meaningful style problems. Not generic filler.
- **Scores it** — an animated **code-quality** dial and a **security-risk** dial.
- **Explains + fixes** — every finding has a category, a severity, the line it
  lives on, and a concrete suggested fix.
- One-click **sample** with real vulnerabilities so you can see it work instantly.

## Free to run — no paid API

Aegis uses **Google Gemini's free tier** (no credit card). Get a key in ~30s:

1. Go to **[aistudio.google.com/apikey](https://aistudio.google.com/apikey)** → *Create API key*.
2. Add it locally:
   ```bash
   cp .env.example .env.local     # then paste your key:
   # GEMINI_API_KEY=AIza...
   npm run dev
   ```
3. Deploying? Add `GEMINI_API_KEY` in your host's environment variables.

Without a key the UI still runs — the **Review** button returns a friendly
"not connected" message instead of a review.

## How it works

- `app/api/review/route.ts` calls the Gemini REST API (plain `fetch`, no SDK) with
  a strict JSON schema, then **coerces** the response into a guaranteed-valid shape
  (`lib/review.ts`) so the UI never breaks on model drift.
- The coercion, JSON extraction, validation, and rate-limiting are **pure
  functions with unit tests** (`npm test`).
- A per-IP rate limit protects the public demo (and the free quota).

## Stack

Next.js 15 · React 19 · TypeScript · Tailwind v4 · Motion · Google Gemini · Vitest.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests
npm run build    # production
```

## Notes

- **Privacy:** submitted code is sent to the Gemini API for analysis and is never
  stored by Aegis.

<div align="center"><sub>Built as a portfolio project — real working AI on a free tier.</sub></div>
