"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

type Props = {
  kicker: string;
  title: React.ReactNode;
  body: React.ReactNode;
  meta?: { label: string; value: string }[];
  visual: React.ReactNode;
  flip?: boolean;
};

export default function FeatureSection({
  kicker,
  title,
  body,
  meta,
  visual,
  flip
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px -20% 0px" });

  return (
    <section
      ref={ref}
      className="relative border-t border-[var(--rule)] py-24 md:py-32"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 px-6 md:grid-cols-12 md:gap-16 md:px-10">
        {/* Copy column */}
        <div
          className={`md:col-span-5 ${flip ? "md:order-2 md:col-start-8" : ""}`}
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-300/70">
              {kicker}
            </div>

            <h2 className="mt-6 font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-light leading-[1.02] tracking-tighter text-cream">
              {title}
            </h2>

            <div className="mt-8 max-w-md text-base leading-relaxed text-cream/70">
              {body}
            </div>

            {meta && meta.length > 0 && (
              <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-[var(--rule)] pt-6">
                {meta.map((m) => (
                  <div key={m.label}>
                    <dt className="text-xs text-cream/45">{m.label}</dt>
                    <dd className="mt-2 font-display text-xl text-amber-300 tabular">
                      {m.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </motion.div>
        </div>

        {/* Visual column */}
        <div
          className={`relative md:col-span-6 ${flip ? "md:order-1 md:col-start-1" : "md:col-start-7"}`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
            className="relative aspect-[5/4] w-full overflow-hidden rounded-2xl border border-amber-400/15 bg-ink-warm/40"
          >
            {visual}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
