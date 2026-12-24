"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

type Row = { topic: string; depth: "shallow" | "moderate" | "deep" };

const ROWS: Row[] = [
  { topic: "Architecture overview", depth: "deep" },
  { topic: "Setup and install", depth: "moderate" },
  { topic: "Trade-off analysis", depth: "deep" },
  { topic: "Benchmarks", depth: "moderate" },
  { topic: "Marketing aside", depth: "shallow" }
];

// GetPeek rates depth in three tiers, so the bar fills one, two or three thirds.
const DEPTH_WIDTH: Record<Row["depth"], string> = {
  shallow: "33.3%",
  moderate: "66.6%",
  deep: "100%"
};

const DEPTH_LABEL: Record<Row["depth"], string> = {
  shallow: "shallow",
  moderate: "moderate",
  deep: "deep"
};

export default function DepthDemo() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px -15% 0px" });

  return (
    <div ref={ref} className="relative h-full w-full p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--rule)] pb-3">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300">
          How deep each topic goes
        </div>
        <div className="flex gap-4 font-mono text-[9px] uppercase tracking-[0.18em] text-cream/40">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-amber-700/70" />
            shallow
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-amber-500" />
            moderate
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-amber-300" />
            deep
          </span>
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {ROWS.map((row, i) => (
          <DepthRow key={row.topic} row={row} delay={i * 0.12} inView={inView} />
        ))}
      </div>
    </div>
  );
}

function DepthRow({
  row,
  delay,
  inView
}: {
  row: Row;
  delay: number;
  inView: boolean;
}) {
  const color =
    row.depth === "deep"
      ? "bg-amber-300"
      : row.depth === "moderate"
        ? "bg-amber-500"
        : "bg-amber-700/70";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mb-1.5 flex items-baseline justify-between">
        <div className="font-display text-base text-cream tracking-tight">
          {row.topic}
        </div>
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-amber-300/80">
          {DEPTH_LABEL[row.depth]}
        </div>
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-cream/5">
        <motion.div
          className={`absolute inset-y-0 left-0 ${color} rounded-full`}
          initial={{ width: 0 }}
          animate={inView ? { width: DEPTH_WIDTH[row.depth] } : {}}
          transition={{
            duration: 1.1,
            delay: delay + 0.2,
            ease: [0.22, 1, 0.36, 1]
          }}
        />
        {/* Tick marks at 33% / 66% */}
        <div className="pointer-events-none absolute inset-y-0 left-[33%] w-px bg-ink-deep/60" />
        <div className="pointer-events-none absolute inset-y-0 left-[66%] w-px bg-ink-deep/60" />
      </div>
    </motion.div>
  );
}
