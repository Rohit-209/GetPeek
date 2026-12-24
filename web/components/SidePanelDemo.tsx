"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

type Entry = {
  title: string;
  status: "done" | "loading";
  topics?: string[];
};

const ENTRIES: Entry[] = [
  {
    title: "Why distributed systems fail in subtle ways",
    status: "done",
    topics: ["Consistency", "Partitions", "Failure modes"]
  },
  {
    title: "A 90-minute lecture on type systems",
    status: "done",
    topics: ["HM inference", "Dependent types"]
  },
  {
    title: "The history of bitmap fonts",
    status: "loading"
  },
  {
    title: "Building a compiler in 400 lines",
    status: "done",
    topics: ["Lexing", "Parsing", "Codegen"]
  }
];

export default function SidePanelDemo() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px -15% 0px" });

  return (
    <div ref={ref} className="relative h-full w-full overflow-hidden">
      {/* Faded browser chrome on the left to give context */}
      <div className="absolute inset-y-0 left-0 w-[60%] overflow-hidden">
        <div className="h-full bg-gradient-to-r from-ink-warm/40 to-transparent p-5">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cream/20" />
            <span className="h-2 w-2 rounded-full bg-cream/20" />
            <span className="h-2 w-2 rounded-full bg-cream/20" />
            <div className="ml-3 h-3 flex-1 rounded bg-cream/10" />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-video rounded border border-cream/5 bg-cream/[0.03]"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Side panel */}
      <motion.div
        className="absolute inset-y-0 right-0 w-[58%] border-l border-amber-400/20 bg-ink-deep/95 backdrop-blur"
        initial={{ x: "100%" }}
        animate={inView ? { x: 0 } : {}}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-center justify-between border-b border-[var(--rule)] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300">
              GetPeek — Briefs
            </span>
          </div>
          <span className="font-mono text-[10px] text-cream/40 tabular">
            {ENTRIES.length}
          </span>
        </div>

        <div className="space-y-2.5 p-3">
          {ENTRIES.map((e, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 12 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{
                duration: 0.5,
                delay: 0.6 + i * 0.18,
                ease: [0.22, 1, 0.36, 1]
              }}
              className="rounded-lg border border-cream/5 bg-ink-warm/40 p-3"
            >
              <div className="flex items-start gap-2">
                {e.status === "loading" ? (
                  <motion.span
                    className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-amber-400"
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                  />
                ) : (
                  <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-amber-400" />
                )}
                <div className="font-display text-[13px] leading-snug text-cream">
                  {e.title}
                </div>
              </div>
              {e.topics && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {e.topics.map((t) => (
                    <span
                      key={t}
                      className="rounded bg-amber-400/10 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-amber-200"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
              {e.status === "loading" && (
                <div className="mt-2 font-mono text-[9px] uppercase tracking-[0.18em] text-amber-300/70">
                  ◐ summarizing…
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <div className="absolute bottom-0 left-0 right-0 border-t border-[var(--rule)] px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.2em] text-cream/40">
          Briefs fill in while you browse
        </div>
      </motion.div>
    </div>
  );
}
