"use client";

import { motion } from "framer-motion";
import HeroDemo from "./HeroDemo";
import { INSTALL_LABEL, INSTALL_URL } from "@/lib/links";

export default function Hero() {
  return (
    <section id="top" className="relative min-h-screen overflow-hidden pt-28 pb-24">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 px-6 pt-12 md:grid-cols-12 md:px-10 md:pt-24">
        {/* LEFT — copy */}
        <div className="md:col-span-5 md:pt-10 lg:col-span-5">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="font-mono text-[11px] uppercase tracking-[0.24em] text-amber-300/70"
          >
            Chrome extension for YouTube
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 font-display text-[clamp(3rem,7vw,6.5rem)] font-light leading-[0.92] tracking-tightest text-cream"
          >
            Know the{" "}
            <span className="italic text-amber-300" style={{ fontVariationSettings: "'opsz' 144" }}>
              gist.
            </span>
            <br />
            Before you click.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 max-w-md text-lg leading-relaxed text-cream/70"
          >
            Click Peek on any YouTube thumbnail and get a short brief: what the
            video covers, and how deeply. Decide whether it&apos;s worth your
            time before you press play.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6"
          >
            <a
              href={INSTALL_URL}
              className="group inline-flex items-center gap-3 rounded-full bg-amber-400 px-7 py-4 text-sm font-semibold text-ink transition hover:bg-amber-300"
            >
              {INSTALL_LABEL}
              <svg
                className="h-3 w-3 transition group-hover:translate-x-0.5"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden
              >
                <path d="M2 6h8M6 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
              </svg>
            </a>
            <div className="text-sm text-cream/50">
              Free. Uses your own Gemini API key.
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.9 }}
            className="mt-16 border-t border-[var(--rule)] pt-6 text-sm text-cream/45"
          >
            Works in Chrome, Edge, Brave, Arc, and Opera.
          </motion.p>
        </div>

        {/* RIGHT — the demo */}
        <div className="relative flex items-start justify-center md:col-span-7 md:pt-4 lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full"
          >
            <HeroDemo size={520} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
