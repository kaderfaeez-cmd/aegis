import { describe, it, expect } from "vitest";
import { coerceReview, extractJson, clamp100, validateCode } from "../review";

describe("clamp100", () => {
  it("rounds and clamps to 0–100", () => {
    expect(clamp100(87.6)).toBe(88);
    expect(clamp100(-5)).toBe(0);
    expect(clamp100(140)).toBe(100);
    expect(clamp100("x")).toBe(0);
    expect(clamp100(NaN)).toBe(0);
  });
});

describe("extractJson", () => {
  it("parses a bare JSON object", () => {
    expect(extractJson('{"a":1}')).toEqual({ a: 1 });
  });

  it("strips markdown fences and prose around the object", () => {
    const text = 'Here you go:\n```json\n{"quality": 70}\n```\nHope that helps!';
    expect(extractJson(text)).toEqual({ quality: 70 });
  });

  it("throws when no object exists", () => {
    expect(() => extractJson("no json here")).toThrow();
  });
});

describe("coerceReview", () => {
  it("returns safe defaults on garbage", () => {
    const r = coerceReview(null);
    expect(r.quality).toBe(0);
    expect(r.securityRisk).toBe(0);
    expect(r.findings).toEqual([]);
    expect(typeof r.summary).toBe("string");
  });

  it("keeps valid findings, defaults bad enums, drops titleless ones", () => {
    const r = coerceReview({
      quality: 62,
      securityRisk: 80,
      summary: "Risky.",
      findings: [
        { title: "SQL injection", detail: "String-built query.", category: "security", severity: "critical", line: 12, fix: "Use params." },
        { title: "Weird enum", detail: "x", category: "nonsense", severity: "wat", line: -3, fix: "" },
        { detail: "no title — dropped", category: "bug", severity: "major" },
      ],
    });
    expect(r.findings).toHaveLength(2);
    expect(r.findings[0].severity).toBe("critical");
    // invalid enums fall back
    const weird = r.findings.find((f) => f.title === "Weird enum")!;
    expect(weird.category).toBe("style");
    expect(weird.severity).toBe("info");
    expect(weird.line).toBeNull();
  });

  it("sorts findings most-severe first and caps at 20", () => {
    const findings = [
      { title: "a", detail: "", category: "style", severity: "info" },
      { title: "b", detail: "", category: "bug", severity: "critical" },
      { title: "c", detail: "", category: "bug", severity: "minor" },
      ...Array.from({ length: 25 }, (_, i) => ({ title: `x${i}`, detail: "", category: "style", severity: "info" })),
    ];
    const r = coerceReview({ findings });
    expect(r.findings[0].severity).toBe("critical");
    expect(r.findings.length).toBeLessThanOrEqual(20);
  });
});

describe("validateCode", () => {
  it("rejects non-strings and too-short snippets", () => {
    expect(validateCode(5).ok).toBe(false);
    expect(validateCode("tiny").ok).toBe(false);
  });

  it("accepts a real snippet and normalizes CRLF", () => {
    const r = validateCode("function add(a, b) {\r\n  return a + b;\r\n}");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).not.toContain("\r");
  });

  it("rejects oversized input", () => {
    expect(validateCode("x".repeat(25_000)).ok).toBe(false);
  });
});
