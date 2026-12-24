import BrandMark from "./BrandMark";
import { GITHUB_URL, INSTALL_URL } from "@/lib/links";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--rule)] bg-ink-deep py-12">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-6 md:flex-row md:items-center md:justify-between md:px-10">
        <div>
          <div className="flex items-center gap-3">
            <BrandMark size={22} />
            <span className="font-display text-lg text-cream tracking-tight">
              GetPeek
            </span>
          </div>
          <p className="mt-3 text-sm text-cream/45">
            © {new Date().getFullYear()} GetPeek · MIT licensed
          </p>
        </div>

        <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
          <a href="/#features" className="text-cream/60 hover:text-amber-300">
            Features
          </a>
          <a href="/#how" className="text-cream/60 hover:text-amber-300">
            How it works
          </a>
          <a href={INSTALL_URL} className="text-cream/60 hover:text-amber-300">
            Install
          </a>
          <a href="/privacy" className="text-cream/60 hover:text-amber-300">
            Privacy
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cream/60 hover:text-amber-300"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
