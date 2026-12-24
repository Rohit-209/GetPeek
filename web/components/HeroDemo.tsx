"use client";

import { motion } from "framer-motion";

/**
 * HeroDemo — the literal product demonstration.
 *
 * Loop (13s):
 *   0.0 - 2.5s  YouTube card fully visible
 *   2.5 - 5.0s  Card slowly dissolves (opacity + scale + blur, 2.5s)
 *   4.0 - 6.0s  Brief text content rises into place from beneath
 *   6.0 - 8.0s  Border traces clockwise from top-left, merging back to origin
 *   8.0 - 10.5s Hold the complete brief
 *   10.5 - 12.5s Brief fades · YouTube card returns
 *
 * Intentional: no cursor, no caption. The choreography stands on its own.
 */
const LOOP = 13;
const t = (s: number) => s / LOOP;

export default function HeroDemo({ size = 520 }: { size?: number }) {
  return (
    // Scales down on narrow screens; the cards are absolutely positioned, so
    // the box reserves their height explicitly.
    <div
      className="relative mx-auto w-full"
      style={{ maxWidth: size, height: `clamp(360px, 90vw, ${Math.round(size * 0.8)}px)` }}
    >
      {/* Card stack — anchored to top of container */}
      <div className="absolute inset-x-0 top-0 flex justify-center">
        <div className="relative w-[92%] max-w-[480px]">
          <BriefShell />
          <YouTubeCard />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* YouTube card                                                     */
/* ---------------------------------------------------------------- */
function YouTubeCard() {
  return (
    <motion.div
      className="absolute inset-x-0 top-0 z-20"
      animate={{
        opacity: [1, 1, 0, 0, 0, 0, 1, 1],
        scale: [1, 1, 0.97, 0.97, 0.97, 0.97, 1, 1],
        filter: [
          "blur(0px)",
          "blur(0px)",
          "blur(6px)",
          "blur(6px)",
          "blur(6px)",
          "blur(6px)",
          "blur(0px)",
          "blur(0px)"
        ]
      }}
      transition={{
        duration: LOOP,
        repeat: Infinity,
        ease: [0.4, 0, 0.2, 1],
        times: [0, t(2.5), t(5.0), t(8.0), t(10.5), t(12.0), t(12.8), 1]
      }}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-cream/10 bg-ink-warm">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, #2a1e0e 0%, #1a1308 40%, #0a0704 100%)"
          }}
        />
        <div
          className="absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(ellipse 40% 60% at 32% 65%, rgba(20,17,13,0.9) 0%, transparent 50%), radial-gradient(ellipse 30% 50% at 70% 55%, rgba(245,165,36,0.18) 0%, transparent 60%)"
          }}
        />
        <svg
          className="absolute inset-0 h-full w-full opacity-25"
          viewBox="0 0 400 225"
        >
          <line x1="200" y1="40" x2="350" y2="40" stroke="#fdfbf7" strokeWidth="1" />
          <line x1="200" y1="55" x2="320" y2="55" stroke="#fdfbf7" strokeWidth="1" />
          <line x1="200" y1="70" x2="340" y2="70" stroke="#fdfbf7" strokeWidth="1" />
          <rect x="210" y="90" width="60" height="40" stroke="#fdfbf7" strokeWidth="1" fill="none" />
          <path d="M 280 110 L 340 110 M 320 100 L 340 110 L 320 120" stroke="#fdfbf7" strokeWidth="1" fill="none" />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ink/80 ring-1 ring-cream/20 backdrop-blur-sm">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M6 4 L16 10 L6 16 Z" fill="#fdfbf7" />
            </svg>
          </div>
        </div>

        <div className="absolute bottom-2 right-2 rounded bg-ink/85 px-1.5 py-0.5 font-mono text-[10px] text-cream">
          42:18
        </div>
      </div>

      <div className="mt-3 flex gap-3">
        <div className="h-8 w-8 flex-none rounded-full bg-gradient-to-br from-amber-400 to-amber-600" />
        <div className="flex-1 space-y-1.5">
          <div className="font-sans text-[15px] font-medium leading-snug text-cream">
            Why distributed systems fail in subtle ways
          </div>
          <div className="font-mono text-[11px] text-cream/45">
            Systems Lectures · 184K views · 2 weeks ago
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ---------------------------------------------------------------- */
/* Brief shell — text rises in, then border traces around it        */
/* ---------------------------------------------------------------- */
function BriefShell() {
  return (
    <div className="absolute inset-x-0 top-0 z-10">
      {/* Inner padding wraps content */}
      <div className="relative p-5">
        <BriefHeader />
        <SummarySection />
        <TopicsSection />
        <DepthSection />
      </div>

      {/* Subtle background sits BENEATH content (negative z), fades in late */}
      <motion.div
        className="absolute inset-0 -z-10 rounded-xl bg-ink-deep/90"
        animate={{ opacity: [0, 0, 0.4, 1, 1, 0, 0] }}
        transition={{
          duration: LOOP,
          repeat: Infinity,
          ease: "easeInOut",
          times: [0, t(5.5), t(7.0), t(8.0), t(10.5), t(11.5), 1]
        }}
      />

      {/* Border that traces clockwise from top-left */}
      <BorderTrace />
    </div>
  );
}

function BorderTrace() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      fill="none"
      aria-hidden
    >
      <motion.rect
        x="0.75"
        y="0.75"
        width="calc(100% - 1.5px)"
        height="calc(100% - 1.5px)"
        rx="12"
        ry="12"
        stroke="rgba(245,165,36,0.65)"
        strokeWidth="1.5"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        style={{ filter: "drop-shadow(0 0 6px rgba(245,165,36,0.35))" }}
        animate={{
          strokeDashoffset: [1, 1, 1, 1, 1, 0, 0, 0, 1, 1],
          opacity: [0, 0, 0, 0, 1, 1, 1, 1, 0, 0]
        }}
        transition={{
          duration: LOOP,
          repeat: Infinity,
          ease: [0.65, 0, 0.35, 1],
          times: [0, t(2.5), t(4.5), t(6.0), t(6.05), t(8.0), t(10.0), t(10.5), t(11.5), 1]
        }}
      />
    </svg>
  );
}

/* ---------------------------------------------------------------- */
/* Brief content — each element rises in from beneath               */
/* ---------------------------------------------------------------- */

// Shared fade-in animation for text elements.
// Each item appears at delaySec, holds, then fades when card resets.
// NOTE: opacity-only + no custom ease — those combinations trigger
// a framer-motion paint glitch in this stack.
const riseAnim = (delaySec: number) => ({
  animate: { opacity: [0, 0, 1, 1, 0, 0] },
  transition: {
    duration: LOOP,
    repeat: Infinity,
    times: [
      0,
      t(delaySec - 0.3),
      t(delaySec + 0.4),
      t(10.5),
      t(11.2),
      1
    ]
  }
});

function BriefHeader() {
  return (
    <motion.div
      className="flex items-center justify-between border-b border-amber-400/15 pb-2.5"
      {...riseAnim(4.2)}
    >
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-amber-400" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300">
          GetPeek · Brief
        </span>
      </div>
      <span className="font-mono text-[10px] text-cream/40">42:18 → 11s</span>
    </motion.div>
  );
}

function SummarySection() {
  return (
    <div className="mt-3">
      <motion.div
        className="font-mono text-[9px] uppercase tracking-[0.2em] text-amber-300/70"
        {...riseAnim(4.4)}
      >
        Summary
      </motion.div>
      <div className="mt-1.5 space-y-1.5">
        <SummaryLine width="98%" delaySec={4.6} />
        <SummaryLine width="88%" delaySec={4.8} />
        <SummaryLine width="94%" delaySec={5.0} />
      </div>
    </div>
  );
}

function SummaryLine({ width, delaySec }: { width: string; delaySec: number }) {
  return (
    <motion.div className="flex items-center gap-2" {...riseAnim(delaySec)}>
      <span className="h-1 w-1 flex-none rounded-full bg-amber-400" />
      <div className="h-1.5 rounded-full bg-cream/45" style={{ width }} />
    </motion.div>
  );
}

function TopicsSection() {
  return (
    <div className="mt-3.5">
      <motion.div
        className="font-mono text-[9px] uppercase tracking-[0.2em] text-amber-300/70"
        {...riseAnim(5.2)}
      >
        Topics
      </motion.div>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        <Chip delaySec={5.4}>Consistency models</Chip>
        <Chip delaySec={5.55}>Failure modes</Chip>
        <Chip delaySec={5.7}>CAP trade-offs</Chip>
        <Chip delaySec={5.85}>Real-world cases</Chip>
      </div>
    </div>
  );
}

function Chip({
  children,
  delaySec
}: {
  children: React.ReactNode;
  delaySec: number;
}) {
  return (
    <motion.span
      className="rounded border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-amber-200"
      {...riseAnim(delaySec)}
    >
      {children}
    </motion.span>
  );
}

function DepthSection() {
  return (
    <div className="mt-3.5">
      <motion.div
        className="font-mono text-[9px] uppercase tracking-[0.2em] text-amber-300/70"
        {...riseAnim(6.1)}
      >
        Depth
      </motion.div>
      <div className="mt-1.5 space-y-1.5">
        <DepthRow topic="Consistency models" depth="deep" delaySec={6.3} />
        <DepthRow topic="Failure modes" depth="moderate" delaySec={6.5} />
        <DepthRow topic="Real-world cases" depth="shallow" delaySec={6.7} />
      </div>
    </div>
  );
}

// Three depth tiers → the bar fills one, two or three thirds.
const TIER_PCT = { shallow: 33.3, moderate: 66.6, deep: 100 } as const;

function DepthRow({
  topic,
  depth,
  delaySec
}: {
  topic: string;
  depth: "shallow" | "moderate" | "deep";
  delaySec: number;
}) {
  const pct = TIER_PCT[depth];
  const color =
    depth === "deep"
      ? "bg-amber-300"
      : depth === "moderate"
        ? "bg-amber-500"
        : "bg-amber-700/70";
  return (
    <motion.div className="space-y-0.5" {...riseAnim(delaySec)}>
      <div className="flex items-baseline justify-between text-[10px]">
        <span className="font-sans text-cream/80">{topic}</span>
        <span className="font-mono uppercase tracking-[0.16em] text-amber-300/80">
          {depth}
        </span>
      </div>
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-cream/5">
        <motion.div
          className={`absolute inset-y-0 left-0 ${color} rounded-full`}
          initial={{ width: "0%" }}
          animate={{
            width: ["0%", "0%", `${pct}%`, `${pct}%`, "0%", "0%"]
          }}
          transition={{
            duration: LOOP,
            repeat: Infinity,
            ease: [0.22, 1, 0.36, 1],
            times: [
              0,
              t(delaySec - 0.3),
              t(delaySec + 0.7),
              t(10.5),
              t(11.2),
              1
            ]
          }}
        />
      </div>
    </motion.div>
  );
}
