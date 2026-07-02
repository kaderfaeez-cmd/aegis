"use client";

import { motion } from "motion/react";
import { Workbench } from "@/components/Workbench";

const FEATURES = [
  { t: "Real bugs", d: "Logic errors, edge cases, and crashes — with the line and a fix." },
  { t: "Security", d: "Injection, unsafe input, auth gaps, and risky patterns, risk-scored." },
  { t: "Performance", d: "N+1s, needless work, and hot-path smells worth fixing." },
  { t: "Concrete fixes", d: "Every finding comes with a suggested correction, not just a complaint." },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-[80rem] px-5 pb-20 md:px-8">
      <header className="flex items-center justify-between py-6">
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--color-green)]/15 text-[var(--color-green)]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5l-8-3Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" /><path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <span className="text-[1.05rem] font-semibold tracking-tight">Aegis</span>
        </div>
        <span className="mono flex items-center gap-2 rounded-full border border-[var(--color-border)] px-3 py-1.5 text-[0.7rem] text-[var(--color-muted)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-green)]" /> free AI · Gemini
        </span>
      </header>

      <section className="py-8 text-center md:py-12">
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="mx-auto max-w-[18ch] text-[clamp(2rem,5vw,3.4rem)] font-bold leading-[1.05] tracking-tight">
          Ship code that survives{" "}
          <span className="text-[var(--color-green)]">review.</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }} className="mx-auto mt-5 max-w-[52ch] text-[1rem] leading-relaxed text-[var(--color-muted)]">
          Paste any snippet and Aegis reviews it like a senior engineer — real bugs, security
          vulnerabilities, and performance issues, each with a concrete fix and a severity.
        </motion.p>
      </section>

      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
        <Workbench />
      </motion.section>

      <section className="mt-16 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f, i) => (
          <motion.div key={f.t} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.06 }} className="panel p-4">
            <h3 className="text-[0.9rem] font-semibold text-[var(--color-ink)]">{f.t}</h3>
            <p className="mt-1.5 text-[0.8rem] leading-relaxed text-[var(--color-muted)]">{f.d}</p>
          </motion.div>
        ))}
      </section>

      <footer className="mt-16 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-6 text-[0.72rem] text-[var(--color-faint)]">
        <span>Aegis — AI code reviewer. Your code is sent to the Gemini API for analysis and never stored.</span>
        <span className="mono">powered by Google Gemini (free tier)</span>
      </footer>
    </main>
  );
}
