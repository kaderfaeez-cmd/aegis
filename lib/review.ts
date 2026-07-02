/**
 * The shape of a code review and the coercion that turns arbitrary model JSON
 * into a guaranteed-valid object. Pure + unit-tested — the UI can never crash
 * on model drift.
 */

export type Category = "bug" | "security" | "performance" | "style";
export type Severity = "critical" | "major" | "minor" | "info";

export type Finding = {
  title: string;
  detail: string;
  category: Category;
  severity: Severity;
  /** 1-indexed line in the submitted snippet, when the model can point to one. */
  line: number | null;
  /** A concrete suggested fix (short code or prose). */
  fix: string;
};

export type Review = {
  /** 0–100: overall code quality. */
  quality: number;
  /** 0–100: security risk — higher is WORSE. */
  securityRisk: number;
  /** One-sentence verdict. */
  summary: string;
  findings: Finding[];
};

const CATEGORIES: Category[] = ["bug", "security", "performance", "style"];
const SEVERITIES: Severity[] = ["critical", "major", "minor", "info"];

export function clamp100(v: unknown): number {
  const n = typeof v === "number" && Number.isFinite(v) ? v : 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v.trim() : fallback;
}

export function coerceReview(raw: unknown): Review {
  const o = (raw ?? {}) as Record<string, unknown>;

  const findings: Finding[] = Array.isArray(o.findings)
    ? o.findings
        .map((f) => {
          const r = (f ?? {}) as Record<string, unknown>;
          const line =
            typeof r.line === "number" && Number.isFinite(r.line) && r.line >= 1
              ? Math.round(r.line)
              : null;
          return {
            title: asString(r.title),
            detail: asString(r.detail),
            category: (CATEGORIES as string[]).includes(r.category as string)
              ? (r.category as Category)
              : "style",
            severity: (SEVERITIES as string[]).includes(r.severity as string)
              ? (r.severity as Severity)
              : "info",
            line,
            fix: asString(r.fix),
          };
        })
        .filter((f) => f.title.length > 0)
        .slice(0, 20)
    : [];

  // most severe first
  const rank: Record<Severity, number> = { critical: 0, major: 1, minor: 2, info: 3 };
  findings.sort((a, b) => rank[a.severity] - rank[b.severity]);

  return {
    quality: clamp100(o.quality),
    securityRisk: clamp100(o.securityRisk),
    summary: asString(o.summary, "Review complete."),
    findings,
  };
}

/** Pull the first balanced JSON object out of model text (handles code fences). */
export function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object found in model output.");
  }
  return JSON.parse(text.slice(start, end + 1));
}

export const MAX_CODE_CHARS = 24_000;

export type CodeValidation = { ok: true; value: string } | { ok: false; error: string };

export function validateCode(raw: unknown): CodeValidation {
  if (typeof raw !== "string") return { ok: false, error: "Code must be text." };
  const value = raw.replace(/\r\n/g, "\n").trimEnd();
  if (value.trim().length < 20) {
    return { ok: false, error: "That's too short to review — paste a real snippet." };
  }
  if (value.length > MAX_CODE_CHARS) {
    return { ok: false, error: `Snippet too long (${MAX_CODE_CHARS.toLocaleString()} char max).` };
  }
  return { ok: true, value };
}
