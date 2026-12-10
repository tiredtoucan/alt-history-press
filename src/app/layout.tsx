import type { Metadata } from "next";
import {
  IBM_Plex_Mono,
  Newsreader,
  Playfair_Display,
  UnifrakturMaguntia,
} from "next/font/google";
import "./globals.css";

const unifrakturMaguntia = UnifrakturMaguntia({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-blackletter",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  weight: ["600", "700", "800", "900"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-headline",
  display: "swap",
});

const newsreader = Newsreader({
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_TITLE = "The Alternate Press — Alternate-History Branching Newspaper";
const SITE_DESCRIPTION =
  "Pick any date in history, change one event, and read the newspaper front page of the timeline that results. Click any headline to branch deeper into unwritten futures.";

export const metadata: Metadata = {
  metadataBase: process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
    : new URL("https://alt-history-press.vercel.app"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    siteName: "The Alternate Press",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-era="midcentury"
      className={`${unifrakturMaguntia.variable} ${playfairDisplay.variable} ${newsreader.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--paper-canvas)] text-[var(--ink-primary)] font-body selection:bg-[var(--accent)] selection:text-[var(--paper-bg)]">
        {children}
      </body>
    </html>
  );
}
