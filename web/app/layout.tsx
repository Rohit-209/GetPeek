import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  axes: ["opsz", "SOFT"],
  display: "swap"
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap"
});

export const metadata: Metadata = {
  title: "GetPeek — Know the gist. Before you click.",
  description:
    "A Chrome extension that tells you what a YouTube video covers, and how deeply, before you watch it.",
  metadataBase: new URL("https://getpeek.app"),
  openGraph: {
    title: "GetPeek — Know the gist. Before you click.",
    description:
      "Click Peek on any YouTube thumbnail to see a short summary, the topics covered, and how deeply each one goes.",
    type: "website"
  }
};

export const viewport: Viewport = {
  themeColor: "#14110d"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${instrumentSans.variable} ${jetbrains.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
