import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { GITHUB_URL } from "@/lib/links";

// Keep in sync with PRIVACY.md at the repo root.

export const metadata: Metadata = {
  title: "Privacy Policy — GetPeek",
  description: "What the GetPeek extension reads, sends, and stores."
};

const STORED = [
  ["Your Gemini API key and settings", "To make requests and remember your choices", "Until you change them or uninstall"],
  ["Generated summaries", "So repeat views are instant", "7 days"],
  ["Side panel history (video link, title, summary)", "To show briefs in the side panel", "The most recent 50"],
  ["Daily request counts per model", "To show your free-tier usage", "Reset daily"]
];

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-14 font-display text-2xl text-cream tracking-tight">{children}</h2>;
}

function A({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="editorial-link text-amber-300">
      {children}
    </a>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded bg-cream/5 px-1.5 py-0.5 font-mono text-[0.85em] text-cream/80">{children}</code>;
}

export default function PrivacyPage() {
  return (
    <main className="relative">
      <Nav />
      <article className="mx-auto max-w-2xl px-6 pt-36 pb-24 text-[15px] leading-relaxed text-cream/70 md:px-10">
        <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-light leading-tight tracking-tighter text-cream">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-cream/45">Last updated: December 25, 2026</p>

        <p className="mt-10">
          GetPeek is a browser extension that summarizes YouTube videos. It has
          no servers of its own and no accounts. Nothing is sent to the
          developer.
        </p>

        <H2>What GetPeek reads</H2>
        <p className="mt-4">
          On youtube.com, GetPeek reads the link and title of the video
          thumbnail you ask it to summarize (by clicking Peek, holding Shift, or
          hovering when auto-hover is on). It does not read your YouTube
          account, watch history, comments, or anything else on the page.
        </p>

        <H2>What GetPeek sends, and to whom</H2>
        <p className="mt-4">
          When you ask for a summary, GetPeek sends a request to Google&apos;s
          Gemini API (<Code>generativelanguage.googleapis.com</Code>) containing:
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>the video&apos;s public YouTube link</li>
          <li>the instructions for writing the summary</li>
          <li>your Gemini API key, which identifies your Google project to Google</li>
        </ul>
        <p className="mt-4">
          The video title is not sent. The settings page also uses your API key
          to ask Google which models your key can use.
        </p>
        <p className="mt-4">
          How Google handles these requests is governed by Google&apos;s terms,
          not by GetPeek. Under the{" "}
          <A href="https://ai.google.dev/gemini-api/terms">Gemini API Additional Terms of Service</A>,
          when you use a free-tier key, Google may use requests and responses to
          improve its products, and human reviewers may read them after they
          are disconnected from your account and API key. With billing enabled
          on your Google project, Google does not use them for that purpose.
        </p>
        <p className="mt-4">
          The side panel shows video thumbnails, which load from YouTube&apos;s
          image server (<Code>i.ytimg.com</Code>), as they would on YouTube itself.
        </p>
        <p className="mt-4">
          GetPeek does not use analytics, tracking, advertising, or cookies, and
          does not sell or share any data.
        </p>
        <p className="mt-4">
          GetPeek&apos;s use of this data complies with the{" "}
          <A href="https://developer.chrome.com/docs/webstore/program-policies/">Chrome Web Store User Data Policy</A>,
          including the Limited Use requirements.
        </p>

        <H2>What GetPeek stores, and where</H2>
        <p className="mt-4">
          Everything is stored locally in your browser&apos;s extension
          storage, on your device.
        </p>
        <div className="mt-6 overflow-x-auto rounded-xl border border-[var(--rule)]">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="text-cream/45">
              <tr>
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Purpose</th>
                <th className="px-4 py-3 font-medium">Kept for</th>
              </tr>
            </thead>
            <tbody>
              {STORED.map(([data, purpose, kept]) => (
                <tr key={data} className="border-t border-[var(--rule)]">
                  <td className="px-4 py-3 text-cream/85">{data}</td>
                  <td className="px-4 py-3">{purpose}</td>
                  <td className="px-4 py-3">{kept}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <H2>How to delete your data</H2>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li><strong className="text-cream/85">Summaries:</strong> Options → Clear Cache</li>
          <li><strong className="text-cream/85">Side panel history:</strong> the Clear button in the side panel, or remove entries one at a time</li>
          <li><strong className="text-cream/85">API key:</strong> clear the field in Options and click Save Settings</li>
          <li><strong className="text-cream/85">Everything:</strong> uninstall GetPeek. The browser deletes all of its stored data.</li>
        </ul>

        <H2>Affiliation</H2>
        <p className="mt-4">
          GetPeek is an independent project. It is not affiliated with,
          endorsed by, or sponsored by YouTube or Google.
        </p>

        <H2>Changes</H2>
        <p className="mt-4">
          If this policy changes, the updated version will be published here
          with a new date.
        </p>

        <H2>Contact</H2>
        <p className="mt-4">
          Questions or concerns: open an issue at{" "}
          <A href={`${GITHUB_URL}/issues`}>github.com/Rohit-209/GetPeek/issues</A>.
        </p>
      </article>
      <Footer />
    </main>
  );
}
