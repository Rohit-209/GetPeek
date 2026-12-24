"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const STEPS = [
  {
    n: "1",
    title: "Peek",
    body: "Click Peek on a YouTube thumbnail, or hold Shift while hovering one. Prefer it automatic? Turn on hover mode in the settings."
  },
  {
    n: "2",
    title: "Gemini watches it",
    body: "GetPeek sends the video's link to Google Gemini using your own free API key. Gemini looks at the video itself, so it works without captions."
  },
  {
    n: "3",
    title: "Read the brief",
    body: "A short summary, the topics covered, and how deeply each one goes, in the card or in the side panel."
  }
];

export default function HowItWorks() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px -20% 0px" });

  return (
    <section
      id="how"
      ref={ref}
      className="relative border-t border-[var(--rule)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-300/70">
          How it works
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 max-w-3xl font-display text-[clamp(2rem,4vw,3.5rem)] font-light leading-[1.05] tracking-tighter text-cream"
        >
          GetPeek hands the video to Gemini and shows you what it found.
        </motion.h2>

        <div className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[var(--rule)] bg-[var(--rule)] md:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.7,
                delay: 0.2 + i * 0.12,
                ease: [0.22, 1, 0.36, 1]
              }}
              className="bg-ink p-8 md:p-10"
            >
              <div className="font-mono text-sm text-amber-400 tabular">{s.n}</div>
              <h3 className="mt-4 font-display text-2xl text-cream tracking-tight">
                {s.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-cream/60">
                {s.body}
              </p>
            </motion.div>
          ))}
        </div>

        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-cream/45">
          Works on public videos. Private and age-restricted videos can&apos;t be
          summarized. Gemini&apos;s free tier has daily limits per model; the
          settings page shows how much you&apos;ve used.
        </p>
      </div>
    </section>
  );
}
