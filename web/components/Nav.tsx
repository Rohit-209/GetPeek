"use client";

import BrandMark from "./BrandMark";
import { GITHUB_URL, INSTALL_URL } from "@/lib/links";

export default function Nav() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--rule)] bg-[var(--bg)]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-4 md:px-10">
        <a href="/#top" className="flex items-center gap-3">
          <BrandMark size={26} />
          <span className="font-display text-lg leading-none tracking-tight">
            GetPeek
          </span>
        </a>

        <div className="flex items-center gap-6 md:gap-8">
          <a href="/#features" className="hidden text-sm text-cream/70 hover:text-amber-300 md:inline-block">
            Features
          </a>
          <a href="/#how" className="hidden text-sm text-cream/70 hover:text-amber-300 md:inline-block">
            How it works
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-sm text-cream/70 hover:text-amber-300 md:inline-block"
          >
            GitHub
          </a>
          <a
            href={INSTALL_URL}
            className="inline-flex items-center rounded-full border border-amber-400/40 px-4 py-2 text-sm font-medium text-amber-300 transition hover:border-amber-400 hover:bg-amber-400/10"
          >
            Install
          </a>
        </div>
      </div>
    </nav>
  );
}
