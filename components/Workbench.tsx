"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Review } from "@/lib/review";
import { ReviewResult } from "./ReviewResult";
import { SAMPLE_CODE, SAMPLE_LANG } from "@/lib/sample";

const LANGS = ["auto", "JavaScript", "TypeScript", "Python", "Go", "Rust", "Java", "C++", "SQL"];
type Phase = "idle" | "loading" | "done" | "error";
const spring = { type: "spring", stiffness: 400, damping: 22 } as const;

export function Workbench() {
  const [code, setCode] = useState("");
  const [lang, setLang] = useState("auto");
  const [review, setReview] = useState<Review | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  async function run() {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setReview(null);
    setError("");
    setPhase("loading");
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language: lang }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Review failed.");
      setReview(data as Review);
      setPhase("done");
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError((err as Error).message);
      setPhase("error");
    }
  }

  const busy = phase === "loading";
  const tooShort = code.trim().length < 20;
  const lineCount = code ? code.split("\n").length : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* Editor */}
      <div className="panel flex flex-col p-4 md:p-5">
        <div className="mb-2.5 flex items-center justify-between">
          <label htmlFor="code" className="label">Your code</label>
          <button
            onClick={() => { setCode(SAMPLE_CODE); setLang(SAMPLE_LANG); }}
            className="cursor-pointer text-[0.72rem] font-medium text-[var(--color-green)] hover:text-[var(--color-green-deep)]"
          >
            Load sample
          </button>
        </div>
        <div className="relative flex-1">
          <textarea
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste a function, file, or diff…"
            spellCheck={false}
            className="mono h-full min-h-[22rem] w-full resize-y rounded-lg border border-[var(--color-border)] bg-black/30 p-3.5 text-[0.8rem] leading-relaxed text-[var(--color-ink)] outline-none transition-colors placeholder:text-[var(--color-faint)] focus:border-[var(--color-green)]/60"
          />
        </div>
        <div className="mt-3 flex items-center gap-2.5">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            disabled={busy}
            className="mono rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 py-2 text-[0.76rem] text-[var(--color-ink-2)] outline-none"
          >
            {LANGS.map((l) => <option key={l} value={l}>{l === "auto" ? "Auto-detect" : l}</option>)}
          </select>
          <motion.button
            onClick={run}
            disabled={busy || tooShort}
            whileHover={busy || tooShort ? undefined : { scale: 1.02 }}
            whileTap={busy || tooShort ? undefined : { scale: 0.97 }}
            transition={spring}
            className="mono inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--color-green)] px-5 py-2.5 text-[0.82rem] font-semibold text-[#07100b] shadow-[0_8px_20px_-8px_rgba(74,222,128,0.6)] hover:bg-[var(--color-green-deep)] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            {busy ? "Reviewing…" : "Review code"}
          </motion.button>
          <span className="mono ml-auto shrink-0 text-[0.66rem] text-[var(--color-faint)]">{lineCount} lines</span>
        </div>
      </div>

      {/* Results */}
      <div className="panel flex min-h-[26rem] flex-col p-4 md:p-5">
        <p className="label mb-3">Review</p>
        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={error ? "err" : review ? "rev" : phase}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="h-full"
            >
              {error ? (
                <div className="rounded-lg border border-[var(--color-red)]/30 bg-[var(--color-red)]/10 p-3.5 text-[0.82rem] text-[var(--color-red)]">{error}</div>
              ) : review ? (
                <ReviewResult review={review} />
              ) : busy ? (
                <Loading />
              ) : (
                <Empty />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="flex h-full min-h-[20rem] flex-col items-center justify-center gap-4 text-center">
      <motion.span className="block h-7 w-7 rounded-full border-2 border-[var(--color-border-strong)] border-t-[var(--color-green)]" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }} />
      <p className="text-[0.82rem] text-[var(--color-muted)]">Reading it like a senior engineer would…</p>
    </div>
  );
}

function Empty() {
  return (
    <div className="flex h-full min-h-[20rem] flex-col items-center justify-center gap-2 px-6 text-center">
      <p className="text-[0.9rem] font-semibold text-[var(--color-ink-2)]">No review yet</p>
      <p className="max-w-[34ch] text-[0.82rem] leading-relaxed text-[var(--color-faint)]">Paste code (or load the sample) and hit Review. You&rsquo;ll get quality + security scores and findings with concrete fixes.</p>
    </div>
  );
}
