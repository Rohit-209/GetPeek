"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { GITHUB_URL, INSTALL_LABEL, INSTALL_URL } from "@/lib/links";

export default function FinalCTA() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px -15% 0px" });

  return (
    <section
      id="install"
      ref={ref}
      className="relative border-t border-[var(--rule)] py-32 md:py-40"
    >
      <div className="mx-auto max-w-[1200px] px-6 text-center md:px-10">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[clamp(2.5rem,6vw,5.5rem)] font-light leading-[0.96] tracking-tightest text-cream"
        >
          Know what you&apos;re{" "}
          <span className="italic text-amber-300">about to watch.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-cream/65"
        >
          GetPeek is free. It runs on your own Gemini API key, which Google
          gives out for free. Setup takes about two minutes.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-12 flex flex-col items-center justify-center gap-5 sm:flex-row"
        >
          <a
            href={INSTALL_URL}
            className="group inline-flex items-center gap-3 rounded-full bg-amber-400 px-8 py-4 text-sm font-semibold text-ink transition hover:bg-amber-300"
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
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link text-sm text-amber-300"
          >
            View the source on GitHub
          </a>
        </motion.div>
      </div>
    </section>
  );
}
