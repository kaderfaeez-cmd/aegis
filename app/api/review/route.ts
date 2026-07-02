import { coerceReview, extractJson, validateCode } from "@/lib/review";
import { REVIEW_SYSTEM, buildReviewUserMessage } from "@/lib/prompts";
import { rateLimit, clientKey } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 60;

// Soft public-demo guard — also protects the free Gemini quota.
const LIMIT = 10;
const WINDOW_MS = 10 * 60 * 1000;

const GEMINI_URL = (model: string, key: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return Response.json(
      {
        error:
          "Aegis isn't connected to an AI yet. Add GEMINI_API_KEY (free at aistudio.google.com/apikey) and restart.",
      },
      { status: 503 },
    );
  }

  const rl = rateLimit(`review:${clientKey(req.headers)}`, LIMIT, WINDOW_MS);
  if (!rl.allowed) {
    return Response.json(
      { error: `Demo limit reached. Try again in ${Math.ceil(rl.resetInMs / 60000)} min.` },
      { status: 429 },
    );
  }

  let body: { code?: unknown; language?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const code = validateCode(body.code);
  if (!code.ok) return Response.json({ error: code.error }, { status: 400 });
  const language = typeof body.language === "string" ? body.language.slice(0, 24) : "auto";

  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";

  try {
    const res = await fetch(GEMINI_URL(model, key), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: REVIEW_SYSTEM }] },
        contents: [{ role: "user", parts: [{ text: buildReviewUserMessage(code.value, language) }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(50_000),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`[review] gemini ${res.status}:`, detail.slice(0, 400));
      const msg =
        res.status === 429
          ? "The free AI quota is momentarily exhausted — try again in a minute."
          : "The reviewer had trouble with that snippet. Please try again.";
      return Response.json({ error: msg }, { status: 502 });
    }

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    const review = coerceReview(extractJson(text));
    return Response.json(review);
  } catch (err) {
    console.error("[review] error:", err);
    return Response.json(
      { error: "Couldn't review that snippet. Please try again." },
      { status: 502 },
    );
  }
}
