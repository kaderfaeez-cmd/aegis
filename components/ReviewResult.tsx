"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, type Variants } from "motion/react";
import type { Review, Category, Severity } from "@/lib/review";

const CAT: Record<Category, { t: string; c: string }> = {
  bug: { t: "Bug", c: "var(--color-orange)" },
  security: { t: "Security", c: "var(--color-red)" },
  performance: { t: "Perf", c: "var(--color-cyan)" },
  style: { t: "Style", c: "var(--color-violet)" },
};
const SEV: Record<Severity, string> = {
  critical: "var(--color-red)",
  major: "var(--color-orange)",
  minor: "var(--color-amber)",
  info: "var(--color-muted)",
};

function Dial({ value, label, invert }: { value: number; label: string; invert?: boolean }) {
  // invert=true → higher is worse (security risk)
  const good = invert ? value <= 25 : value >= 70;
  const mid = invert ? value <= 60 : value >= 45;
  const color = good ? "var(--color-green)" : mid ? "var(--color-amber)" : "var(--color-red)";
  const r = 34, circ = 2 * Math.PI * r;
  const mv = useMotionValue(0);
  const [n, setN] = useState(0);
  useEffect(() => {
    const c = animate(mv, value, { duration: 1, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [value, mv]);
  return (
    <div className="flex items-center gap-3">
      <div className="relative grid h-[86px] w-[86px] place-items-center">
        <svg viewBox="0 0 86 86" className="-rotate-90">
          <circle cx="43" cy="43" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="7" />
          <motion.circle cx="43" cy="43" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - n / 100)} style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
        </svg>
        <span className="mono absolute text-xl font-bold" style={{ color }}>{n}</span>
      </div>
      <div>
        <p className="label">{label}</p>
        <p className="text-[0.8rem]" style={{ color }}>{invert ? (good ? "Low risk" : mid ? "Moderate" : "Serious") : good ? "Solid" : mid ? "Fair" : "Weak"}</p>
      </div>
    </div>
  );
}

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item: Variants = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } } };

export function ReviewResult({ review }: { review: Review }) {
  const counts = review.findings.reduce<Record<string, number>>((m, f) => ((m[f.category] = (m[f.category] || 0) + 1), m), {});
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <Dial value={review.quality} label="Code quality" />
        <Dial value={review.securityRisk} label="Security risk" invert />
        <div className="flex-1">
          <p className="label mb-1">Verdict</p>
          <p className="text-[0.95rem] leading-relaxed text-[var(--color-ink)]">{review.summary}</p>
        </div>
      </motion.div>

      {Object.keys(counts).length > 0 && (
        <motion.div variants={item} className="flex flex-wrap gap-2">
          {(Object.keys(counts) as Category[]).map((c) => (
            <span key={c} className="rounded-full border border-[var(--color-border)] px-2.5 py-1 text-[0.72rem]" style={{ color: CAT[c].c }}>
              {counts[c]} {CAT[c].t.toLowerCase()}
            </span>
          ))}
        </motion.div>
      )}

      <motion.ul variants={container} className="space-y-2.5">
        {review.findings.map((f, i) => (
          <motion.li key={i} variants={item} className="rounded-xl border border-[var(--color-border)] bg-black/20 p-3.5">
            <div className="flex items-start gap-2.5">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ background: SEV[f.severity] }} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[0.9rem] font-semibold text-[var(--color-ink)]">{f.title}</span>
                  <span className="mono rounded px-1.5 py-0.5 text-[0.58rem] font-semibold uppercase" style={{ color: SEV[f.severity], background: `color-mix(in srgb, ${SEV[f.severity]} 15%, transparent)` }}>{f.severity}</span>
                  <span className="mono rounded px-1.5 py-0.5 text-[0.58rem]" style={{ color: CAT[f.category].c, background: `color-mix(in srgb, ${CAT[f.category].c} 12%, transparent)` }}>{CAT[f.category].t}</span>
                  {f.line != null && <span className="mono text-[0.62rem] text-[var(--color-faint)]">line {f.line}</span>}
                </div>
                <p className="mt-1 text-[0.82rem] leading-relaxed text-[var(--color-ink-2)]">{f.detail}</p>
                {f.fix && (
                  <div className="mono mt-2 rounded-md border border-[var(--color-green)]/20 bg-[var(--color-green)]/5 px-2.5 py-1.5 text-[0.74rem] text-[var(--color-green)]">
                    <span className="text-[var(--color-faint)]">fix ▸ </span>{f.fix}
                  </div>
                )}
              </div>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </motion.div>
  );
}
