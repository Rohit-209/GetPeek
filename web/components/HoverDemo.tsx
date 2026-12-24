"use client";

import { motion } from "framer-motion";

/**
 * Mock YouTube grid. On loop the cursor moves onto a thumbnail, a Peek pill
 * appears on it, the cursor clicks it and a stylized GetPeek card slides in.
 */
export default function HoverDemo() {
  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Mock YouTube grid */}
      <div className="absolute inset-0 grid grid-cols-3 gap-3 p-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Thumbnail key={i} highlighted={i === 1} idx={i} />
        ))}
      </div>

      {/* Cursor */}
      <motion.div
        className="pointer-events-none absolute z-20"
        initial={{ left: "10%", top: "70%" }}
        animate={{
          left: ["10%", "40%", "40%", "40%", "10%"],
          top: ["70%", "14%", "14%", "14%", "70%"]
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: [0.4, 0, 0.2, 1],
          times: [0, 0.25, 0.5, 0.75, 1]
        }}
      >
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path
            d="M3 2 L3 17 L7 13 L10 19 L13 18 L10 12 L17 12 Z"
            fill="#fdfbf7"
            stroke="#14110d"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>

      {/* GetPeek floating card */}
      <motion.div
        className="absolute z-10 w-[58%] max-w-[300px] origin-top-left rounded-xl border border-amber-400/30 bg-ink-deep/95 p-4 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.6)] backdrop-blur"
        style={{ left: "44%", top: "32%" }}
        initial={{ opacity: 0, scale: 0.94, y: -4 }}
        animate={{
          opacity: [0, 0, 1, 1, 0],
          scale: [0.94, 0.94, 1, 1, 0.94],
          y: [-4, -4, 0, 0, -4]
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          times: [0, 0.28, 0.42, 0.85, 1],
          ease: "easeOut"
        }}
      >
        <div className="flex items-center justify-between border-b border-amber-400/15 pb-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-amber-300">
              GetPeek
            </span>
          </div>
          <span className="font-mono text-[9px] text-cream/40">12:46</span>
        </div>

        <div className="mt-3 space-y-2">
          <CardLine width="100%" delay={0.3} />
          <CardLine width="86%" delay={0.5} />
          <CardLine width="92%" delay={0.7} />
        </div>

        <div className="mt-3 font-mono text-[8px] uppercase tracking-[0.18em] text-amber-300/70">
          Topics
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Tag>Architecture</Tag>
          <Tag>Trade-offs</Tag>
          <Tag>Benchmarks</Tag>
        </div>
      </motion.div>

      {/* Caption strip */}
      <div className="absolute bottom-0 left-0 right-0 border-t border-[var(--rule)] bg-ink-deep/40 px-5 py-2.5 font-mono text-[9px] uppercase tracking-[0.2em] text-cream/50">
        Hover · click Peek · brief appears
      </div>
    </div>
  );
}

function Thumbnail({ idx, highlighted }: { idx: number; highlighted: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <div
        className={`relative aspect-video w-full overflow-hidden rounded-md border ${
          highlighted ? "border-amber-400/60" : "border-cream/10"
        }`}
        style={{
          background: `linear-gradient(${135 + idx * 22}deg, rgba(245,165,36,${
            highlighted ? 0.22 : 0.08
          }), rgba(20,17,13,1))`
        }}
      >
        {highlighted && (
          <motion.span
            className="absolute left-1.5 top-1.5 z-10 inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-ink-deep/90 px-1.5 py-0.5 text-[8px] font-semibold text-cream"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 1, 1, 0, 0], scale: [1, 1, 1, 0.9, 1, 1] }}
            transition={{
              duration: 7,
              repeat: Infinity,
              times: [0, 0.2, 0.24, 0.36, 0.42, 1]
            }}
          >
            <svg viewBox="0 0 40 40" className="h-2 w-2" aria-hidden>
              <path d="M4 20Q20 4 36 20Q20 36 4 20Z" stroke="#f5a524" strokeWidth="4" fill="none" />
              <circle cx="20" cy="20" r="7" fill="#f5a524" />
            </svg>
            Peek
          </motion.span>
        )}
        {highlighted && (
          <motion.div
            className="absolute inset-0 ring-1 ring-amber-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 1, 1, 0] }}
            transition={{
              duration: 7,
              repeat: Infinity,
              times: [0, 0.28, 0.32, 0.85, 0.9]
            }}
          />
        )}
        <div className="absolute bottom-1 right-1 rounded bg-ink-deep/80 px-1 font-mono text-[7px] text-cream/70">
          {String(8 + idx * 3).padStart(2, "0")}:{String(12 + idx * 7).slice(0, 2)}
        </div>
      </div>
      <div className="space-y-1">
        <div className="h-1.5 w-[90%] rounded bg-cream/15" />
        <div className="h-1.5 w-[60%] rounded bg-cream/10" />
      </div>
    </div>
  );
}

function CardLine({ width, delay }: { width: string; delay: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="h-1 w-1 flex-none rounded-full bg-amber-400" />
      <motion.div
        className="h-1.5 rounded bg-cream/40"
        initial={{ width: 0 }}
        animate={{ width: ["0%", "0%", width, width, "0%"] }}
        transition={{
          duration: 7,
          repeat: Infinity,
          times: [0, 0.35 + delay * 0.04, 0.5, 0.85, 0.92],
          ease: "easeOut"
        }}
        style={{ maxWidth: width }}
      />
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded border border-amber-400/30 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-amber-200">
      {children}
    </span>
  );
}
